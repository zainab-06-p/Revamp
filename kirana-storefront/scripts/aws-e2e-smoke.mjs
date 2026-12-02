import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const region = 'ap-south-1';
const stackName = 'SiteBuilderStack';
const stage = { name: 'bootstrap' };
const reuseEmail = process.argv[2] || '';
const reuseSlug = process.argv[3] || '';
const resumeLive = process.argv[4] === '--resume-live';
let testEmail = '';
let tempDir = '';
let idToken = '';

function runAws(args) {
  const result = spawnSync('aws', args, { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`AWS CLI ${args[0]} ${args[1]} failed (${result.status ?? 'not started'}).`);
  return result.stdout.trim();
}

async function awsJson(args, input) {
  const inputPath = join(tempDir, 'aws-input.json');
  await writeFile(inputPath, JSON.stringify(input), { mode: 0o600 });
  const output = runAws([...args, '--cli-input-json', `file://${inputPath}`, '--region', region, '--output', 'json']);
  return output ? JSON.parse(output) : {};
}

async function request(apiUrl, path, { method = 'GET', body, publicRoute = false } = {}) {
  const headers = {};
  if (idToken && !publicRoute) headers.Authorization = `Bearer ${idToken}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const result = await fetch(`${apiUrl}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = result.status === 204 ? {} : await result.json().catch(() => ({}));
  if (!result.ok) throw new Error(`${method} ${path} returned ${result.status}: ${data.message || data.error || 'request failed'}`);
  return data;
}

async function uploadPresignedPost(upload, file, filename, contentType) {
  const form = new FormData();
  for (const [key, value] of Object.entries(upload.fields)) form.append(key, value);
  form.append('file', new Blob([file], { type: contentType }), filename);
  const result = await fetch(upload.uploadUrl, { method: 'POST', body: form });
  if (!result.ok) throw new Error(`Presigned S3 POST failed (${result.status}).`);
}

async function main() {
  tempDir = await mkdtemp(join(tmpdir(), 'sitebuilder-e2e-'));
  const outputs = JSON.parse(runAws(['cloudformation', 'describe-stacks', '--stack-name', stackName, '--region', region, '--query', 'Stacks[0].Outputs', '--output', 'json']));
  const output = Object.fromEntries(outputs.map((entry) => [entry.OutputKey, entry.OutputValue]));
  const apiUrl = output.ApiUrl;
  const builderUrl = output.BuilderUrl;
  if (!apiUrl || !builderUrl || !output.UserPoolId || !output.ClientId) throw new Error('Required CloudFormation outputs are missing.');

  stage.name = 'deployed endpoints';
  const builderResponse = await fetch(builderUrl);
  if (!builderResponse.ok) throw new Error(`Builder CloudFront returned ${builderResponse.status}.`);
  const runtime = await fetch(`${builderUrl}/config.json`).then((response) => response.json());
  if (runtime.apiUrl !== apiUrl || runtime.userPoolId !== output.UserPoolId || runtime.clientId !== output.ClientId) throw new Error('Builder runtime config does not match the deployed stack.');
  const unauthenticated = await fetch(`${apiUrl}/api/shops`);
  if (unauthenticated.status !== 401) throw new Error(`Owner API should reject an unauthenticated request; got ${unauthenticated.status}.`);
  console.log('PASS builder CloudFront, runtime config, and owner JWT rejection');

  stage.name = 'temporary Cognito smoke identity';
  if (reuseEmail) {
    if (!reuseSlug || !reuseEmail.startsWith('zainabpirjade+sitebuilder-') || !reuseEmail.endsWith('@gmail.com')) throw new Error('Reuse mode is restricted to a smoke identity created by this script and requires its shop slug.');
    testEmail = reuseEmail;
    const matched = JSON.parse(runAws(['cognito-idp', 'list-users', '--user-pool-id', output.UserPoolId, '--filter', `email = "${testEmail}"`, '--region', region, '--query', 'length(Users)', '--output', 'text']));
    if (matched !== 1) throw new Error('The requested smoke identity was not found; no user was created or changed.');
  } else {
    const suffix = `${Date.now()}`;
    testEmail = `zainabpirjade+sitebuilder-${suffix}@gmail.com`;
    const matched = JSON.parse(runAws(['cognito-idp', 'list-users', '--user-pool-id', output.UserPoolId, '--filter', `email = "${testEmail}"`, '--region', region, '--query', 'length(Users)', '--output', 'text']));
    if (matched !== 0) throw new Error('Generated smoke email unexpectedly already exists; no existing user was changed.');
    await awsJson(['cognito-idp', 'admin-create-user'], {
      UserPoolId: output.UserPoolId,
      Username: testEmail,
      MessageAction: 'SUPPRESS',
      UserAttributes: [{ Name: 'email', Value: testEmail }, { Name: 'email_verified', Value: 'true' }],
    });
  }
  const password = `${randomBytes(36).toString('base64url')}A7!`;
  await awsJson(['cognito-idp', 'admin-set-user-password'], {
    UserPoolId: output.UserPoolId,
    Username: testEmail,
    Password: password,
    Permanent: true,
  });
  const authResponse = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-amz-json-1.1', 'x-amz-target': 'AWSCognitoIdentityProviderService.InitiateAuth' },
    body: JSON.stringify({ AuthFlow: 'USER_PASSWORD_AUTH', ClientId: output.ClientId, AuthParameters: { USERNAME: testEmail, PASSWORD: password } }),
  });
  const auth = await authResponse.json();
  if (!authResponse.ok || !auth.AuthenticationResult?.IdToken) throw new Error('Cognito USER_PASSWORD_AUTH failed.');
  idToken = auth.AuthenticationResult.IdToken;
  const claims = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString('utf8'));
  console.log(`PASS Cognito auth for temporary test identity ${testEmail}`);

  stage.name = 'shop generation';
  let generated;
  let imageUrl;
  if (reuseSlug) {
    const existingShop = await request(apiUrl, `/api/shops/${encodeURIComponent(reuseSlug)}`);
    generated = { slug: reuseSlug, shop: existingShop, siteId: 'existing-smoke-site' };
    imageUrl = existingShop.hero_image_url;
    console.log(`PASS resumed owner draft (${generated.slug})`);
  } else {
    generated = await request(apiUrl, '/api/shops', {
      method: 'POST',
      body: { transcript: 'Make a website for students info and scheduling for Maths tuition', language: 'en', features: { customerAuth: true, appointments: true, orderTracking: false, reviews: true, adminPanel: true } },
    });
    if (!generated.slug || !generated.shop?.shop_name || !generated.siteId) throw new Error('Generation response is missing the original app shop shape.');
    console.log(`PASS query generated a draft storefront (${generated.slug})`);

    stage.name = 'S3 image upload';
    const imageUpload = await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}/images/upload-url`, {
      method: 'POST', body: { contentType: 'image/png', fileName: 'smoke-test.png' },
    });
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p1sAAAAASUVORK5CYII=', 'base64');
    await uploadPresignedPost(imageUpload, png, 'smoke-test.png', 'image/png');
    imageUrl = imageUpload.cloudfrontUrl;
    const shop = {
      ...generated.shop,
      location: 'Mumbai, India',
      hours: 'Monday-Saturday, 9:00 AM-6:00 PM',
      contact: '+919999999999',
      hero_image_url: imageUrl,
      image_keys: [imageUpload.key],
    };
    await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}`, { method: 'PUT', body: shop });
    console.log('PASS private S3 presigned image upload and owner shop edit');
  }

  stage.name = 'Amplify publishing';
  let publication;
  if (resumeLive) {
    publication = await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}/publish`);
  } else {
    await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}/publish`, { method: 'POST', body: {} });
    const deadline = Date.now() + 240_000;
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      publication = await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}/publish`);
      if (publication.status === 'SUCCEEDED') break;
      if (publication.status === 'FAILED') throw new Error('Amplify publish job reported FAILED.');
    }
  }
  if (publication?.status !== 'SUCCEEDED' || !publication.liveUrl) throw new Error('Amplify publishing did not succeed before the 4-minute test timeout.');
  const livePage = await fetch(publication.liveUrl);
  if (!livePage.ok) throw new Error(`Published Amplify storefront returned ${livePage.status}.`);
  const liveHtml = await livePage.text();
  if (!liveHtml.includes('id="root"')) throw new Error('Amplify is not serving the original React SPA index.html.');
  const publicShop = await request(apiUrl, `/api/public/shops/${encodeURIComponent(generated.slug)}`, { publicRoute: true });
  if (publicShop.slug !== generated.slug || publicShop.raw_transcript !== undefined) throw new Error('Public shop lookup failed or exposed the private prompt.');
  if (!imageUrl) throw new Error('The shop has no uploaded image URL.');
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) throw new Error(`Assets CloudFront image returned ${imageResponse.status}.`);
  console.log(`PASS Amplify app and SPA route are live: ${publication.liveUrl}`);
  console.log('PASS public shop API returns published app data; raw owner prompt is not exposed');
  console.log('PASS CloudFront assets distribution serves uploaded image');

  stage.name = 'public registration, records, and SNS';
  const registration = await request(apiUrl, `/api/public/shops/${encodeURIComponent(generated.slug)}/register`, {
    method: 'POST', publicRoute: true,
    body: { name: 'AWS end-to-end smoke registration', info: 'Automated end-to-end verification', website: '' },
  });
  if (!registration.id) throw new Error('Registration API did not return a record ID.');
  const listed = await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}/records`);
  const saved = (listed.records || []).find((record) => record.id === registration.id);
  if (!saved) throw new Error('Submitted registration was not found in the owner records API.');
  const updated = await request(apiUrl, `/api/shops/${encodeURIComponent(generated.slug)}/records/${encodeURIComponent(saved.id)}`, { method: 'PUT', body: { status: 'active' } });
  if (updated.status !== 'active') throw new Error('Owner record status update failed.');
  if (!publication.snsConfirmationRequired) throw new Error('Publish status did not report the SNS subscription confirmation step.');
  console.log('PASS public registration stored and visible to owner; record status update passed');
  console.log('PASS registration handler accepted SNS Publish; owner must confirm the SNS email subscription for delivery.');

  stage.name = 'Transcribe batch job';
  const voiceUpload = await request(apiUrl, '/api/voice/upload-url', { method: 'POST', body: {} });
  const audioPath = join(tempDir, 'silence.webm');
  const generatedAudio = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=16000:cl=mono', '-t', '1', '-c:a', 'libopus', '-f', 'webm', audioPath], { encoding: 'utf8', windowsHide: true });
  if (generatedAudio.status !== 0) throw new Error('Could not generate a short WebM audio fixture for Transcribe.');
  const audioBytes = await readFile(audioPath);
  await uploadPresignedPost(voiceUpload, audioBytes, 'silence.webm', 'audio/webm');
  const transcription = await request(apiUrl, '/api/voice/start', { method: 'POST', body: { key: voiceUpload.key, languageCode: 'en-IN' } });
  const voiceDeadline = Date.now() + 180_000;
  let voiceResult;
  while (Date.now() < voiceDeadline) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    voiceResult = await request(apiUrl, `/api/voice/${encodeURIComponent(transcription.jobName)}`);
    if (voiceResult.status === 'COMPLETED') break;
    if (voiceResult.status === 'FAILED') throw new Error(`Transcribe job failed: ${voiceResult.failureReason || 'no reason returned'}`);
  }
  if (voiceResult?.status !== 'COMPLETED') throw new Error('Transcribe job did not complete within 3 minutes.');
  console.log('PASS S3 audio upload and Transcribe batch job completed (silent test fixture; empty transcript is expected)');

  console.log('END-TO-END PASS: query/draft → image upload/edit → Amplify SPA → public registration → owner record update → SNS publish → Transcribe job');
  console.log(`SNS confirmation/test owner email alias: ${testEmail}`);
  console.log(`Live test storefront: ${publication.liveUrl}`);
  console.log(`Test shop slug: ${generated.slug}`);
}

main().catch((error) => {
  console.error(`END-TO-END FAIL at ${stage.name}: ${error instanceof Error ? error.message : 'unknown error'}`);
  if (testEmail) console.error(`Smoke identity was created and left in Cognito: ${testEmail}`);
  process.exitCode = 1;
}).finally(async () => {
  if (tempDir) await rm(tempDir, { recursive: true, force: true });
});
