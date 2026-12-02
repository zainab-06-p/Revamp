import { randomUUID } from 'node:crypto';
import JSZip from 'jszip';
import { AmplifyClient, CreateAppCommand, CreateBranchCommand, CreateDeploymentCommand, GetAppCommand, GetJobCommand, StartDeploymentCommand, UpdateAppCommand } from '@aws-sdk/client-amplify';
import { CreateTopicCommand, SNSClient, SubscribeCommand } from '@aws-sdk/client-sns';
import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';
import { GetObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';
import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

interface PublishEvent extends ApiEvent {
  asyncExecution?: boolean; slug?: string; ownerId?: string; ownerEmail?: string; jobId?: string; asyncRequestId?: string;
}
const amplify = new AmplifyClient({});
const sns = new SNSClient({});
const lambda = new LambdaClient({});
const s3 = new S3Client({});
const emptyBody = z.object({}).strict();
const spaRewriteRules = [{
  source: '</^[^.]+$|\\.(?!(css|gif|ico|jpg|jpeg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|avif|html)$)([^.]+$)/>',
  target: '/index.html',
  status: '200',
}];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const shopKey = (ownerId: string, slug: string) => ({ pk: `OWNER#${ownerId}`, sk: `SHOP#${slug}` });

async function readObject(bucket: string, key: string): Promise<Buffer> {
  const result = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!result.Body) throw new Error(`Frontend asset is empty: ${key}`);
  return Buffer.from(await result.Body.transformToByteArray());
}

async function startPublish(event: PublishEvent, slug: string): Promise<ReturnType<typeof response>> {
  const owner = claims(event);
  if (!owner.email) return response(400, { error: 'The signed-in Cognito account has no email claim.' });
  const item = await docClient.send(new GetCommand({ TableName: tableName, Key: shopKey(owner.ownerId, slug) }));
  if (!item.Item) return response(404, { error: 'Shop not found' });
  const jobId = randomUUID();
  await docClient.send(new UpdateCommand({
    TableName: tableName, Key: shopKey(owner.ownerId, slug),
    UpdateExpression: 'SET publishStatus = :running, publishJobId = :jobId, updatedAt = :now',
    ExpressionAttributeValues: { ':running': 'IN_PROGRESS', ':jobId': jobId, ':now': new Date().toISOString() },
  }));
  try {
    const result = await lambda.send(new InvokeCommand({
      FunctionName: process.env.PUBLISH_FUNCTION_NAME,
      InvocationType: 'Event',
      Payload: Buffer.from(JSON.stringify({ asyncExecution: true, slug, ownerId: owner.ownerId, ownerEmail: owner.email, jobId, asyncRequestId: event.requestContext?.requestId })),
    }));
    if (result.StatusCode !== 202) throw new Error('Could not queue the Amplify publish job');
  } catch (error) {
    await docClient.send(new UpdateCommand({
      TableName: tableName, Key: shopKey(owner.ownerId, slug),
      UpdateExpression: 'SET publishStatus = :failed, updatedAt = :now',
      ExpressionAttributeValues: { ':failed': 'FAILED', ':now': new Date().toISOString() },
    }));
    throw error;
  }
  return response(202, { jobId, status: 'IN_PROGRESS' });
}

async function publishWorker(event: PublishEvent): Promise<void> {
  const { slug, ownerId, ownerEmail, jobId } = event;
  if (!slug || !ownerId || !ownerEmail || !jobId) throw new Error('Invalid publish worker event');
  const context = { requestId: event.asyncRequestId, ownerId };
  log('info', 'original app publish worker started', { ...context, siteId: slug });
  try {
    const result = await docClient.send(new GetCommand({ TableName: tableName, Key: shopKey(ownerId, slug) }));
    const item = result.Item;
    if (!item) throw new Error('Shop not found');
    const shop = item.shop as Record<string, unknown>;
    const zip = new JSZip();
    const bucket = process.env.BUILDER_BUCKET_NAME;
    if (!bucket) throw new Error('Builder asset bucket is not configured');
    let continuationToken: string | undefined;
    do {
      const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: continuationToken }));
      for (const object of page.Contents ?? []) {
        const key = object.Key;
        if (!key || key.endsWith('/') || key === 'config.json') continue;
        zip.file(key, await readObject(bucket, key));
      }
      continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (continuationToken);
    zip.file('config.json', JSON.stringify({
      apiUrl: process.env.API_BASE_URL,
      userPoolId: process.env.USER_POOL_ID,
      clientId: process.env.USER_POOL_CLIENT_ID,
      region: process.env.AWS_REGION,
    }));
    const artifact = Buffer.from(await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' }));

    let appId = item.amplifyAppId as string | undefined;
    if (!appId) {
      const created = await amplify.send(new CreateAppCommand({
        name: `revampp-${slug.slice(0, 30)}`,
        description: `ReVamPp storefront ${slug}`,
        platform: 'WEB',
        customRules: spaRewriteRules,
        tags: { project: 'sitebuilder', slug },
      }));
      appId = created.app?.appId;
      if (!appId) throw new Error('Amplify did not return an app id');
      await amplify.send(new CreateBranchCommand({ appId, branchName: 'main', stage: 'PRODUCTION', enableAutoBuild: false }));
      await docClient.send(new UpdateCommand({
        TableName: tableName, Key: shopKey(ownerId, slug),
        UpdateExpression: 'SET amplifyAppId = :appId', ExpressionAttributeValues: { ':appId': appId },
      }));
    }
    await amplify.send(new UpdateAppCommand({
      appId,
      customRules: spaRewriteRules,
    }));
    const deployment = await amplify.send(new CreateDeploymentCommand({ appId, branchName: 'main' }));
    if (!deployment.zipUploadUrl || !deployment.jobId) throw new Error('Amplify did not provide deployment upload details');
    const uploaded = await fetch(deployment.zipUploadUrl, { method: 'PUT', headers: { 'content-type': 'application/zip' }, body: artifact, signal: AbortSignal.timeout(25000) });
    if (!uploaded.ok) throw new Error(`Amplify artifact upload failed (${uploaded.status})`);
    await amplify.send(new StartDeploymentCommand({ appId, branchName: 'main', jobId: deployment.jobId }));
    const deadline = Date.now() + 60_000;
    let status: string | undefined;
    while (Date.now() < deadline) {
      await wait(2500);
      const job = await amplify.send(new GetJobCommand({ appId, branchName: 'main', jobId: deployment.jobId }));
      status = job.job?.summary?.status;
      if (status === 'SUCCEED') break;
      if (status === 'FAILED' || status === 'CANCELLED') throw new Error(`Amplify deployment ${status.toLowerCase()}`);
    }
    if (status !== 'SUCCEED') throw new Error('Amplify deployment timed out after 60 seconds');
    const appInfo = await amplify.send(new GetAppCommand({ appId }));
    if (!appInfo.app?.defaultDomain) throw new Error('Amplify default domain is missing');
    const liveUrl = `https://main.${appInfo.app.defaultDomain}/shop/${slug}`;
    let snsTopicArn = item.snsTopicArn as string | undefined;
    if (!snsTopicArn) {
      const topic = await sns.send(new CreateTopicCommand({ Name: `site-${item.siteId}`, Tags: [{ Key: 'project', Value: 'sitebuilder' }, { Key: 'slug', Value: slug }] }));
      snsTopicArn = topic.TopicArn;
      if (!snsTopicArn) throw new Error('SNS did not return the topic ARN');
      await sns.send(new SubscribeCommand({ TopicArn: snsTopicArn, Protocol: 'email', Endpoint: ownerEmail }));
    }
    const now = new Date().toISOString();
    const publishedShop = { ...shop, live_url: liveUrl, updated_at: now };
    await docClient.send(new UpdateCommand({
      TableName: tableName, Key: shopKey(ownerId, slug),
      UpdateExpression: 'SET shop = :shop, #status = :live, liveUrl = :url, snsTopicArn = :topic, publishStatus = :succeeded, updatedAt = :now',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':shop': publishedShop, ':live': 'live', ':url': liveUrl, ':topic': snsTopicArn, ':succeeded': 'SUCCEEDED', ':now': now, ':jobId': jobId },
      ConditionExpression: 'publishJobId = :jobId',
    }));
    log('info', 'original app published successfully', { ...context, siteId: slug });
  } catch (error) {
    await docClient.send(new UpdateCommand({
      TableName: tableName, Key: shopKey(ownerId, slug),
      UpdateExpression: 'SET publishStatus = :failed, updatedAt = :now',
      ExpressionAttributeValues: { ':failed': 'FAILED', ':now': new Date().toISOString(), ':jobId': jobId },
      ConditionExpression: 'publishJobId = :jobId',
    }));
    log('error', `publish failed: ${error instanceof Error ? error.message : 'unknown error'}`, { ...context, siteId: slug });
    // This is an asynchronous Lambda invocation. The failure is persisted above;
    // rethrowing would make Lambda retry the entire billable publish workflow.
  }
}

export async function handler(rawEvent: ApiEvent): Promise<ReturnType<typeof response> | void> {
  const event = rawEvent as PublishEvent;
  if (event.asyncExecution) return publishWorker(event);
  const slug = event.pathParameters?.slug;
  const method = (event as PublishEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
  try {
    if (!slug) return response(400, { error: 'Invalid shop slug' });
    const owner = claims(event);
    const item = await docClient.send(new GetCommand({ TableName: tableName, Key: shopKey(owner.ownerId, slug) }));
    if (!item.Item) return response(404, { error: 'Shop not found' });
    if (method === 'POST') {
      emptyBody.parse(parseBody(event));
      return startPublish(event, slug);
    }
    if (method === 'GET') return response(200, { status: item.Item.publishStatus ?? 'NOT_STARTED', liveUrl: item.Item.liveUrl, snsConfirmationRequired: Boolean(item.Item.snsTopicArn) });
    return response(405, { error: 'Method not allowed' });
  } catch (error) {
    return errorResponse(error, event, slug);
  }
}
