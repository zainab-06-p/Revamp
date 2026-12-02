import { AmplifyClient, DeleteAppCommand, ListAppsCommand, ListTagsForResourceCommand } from '@aws-sdk/client-amplify';

const client = new AmplifyClient({ region: process.env.AWS_REGION ?? 'ap-south-1' });
const apply = process.argv.includes('--apply');

async function main(): Promise<void> {
  let nextToken: string | undefined;
  const matches: Array<{ appId: string; name?: string; arn: string }> = [];
  do {
    const page = await client.send(new ListAppsCommand({ nextToken, maxResults: 50 }));
    for (const app of page.apps ?? []) {
      if (!app.appId || !app.appArn) continue;
      const tags = await client.send(new ListTagsForResourceCommand({ resourceArn: app.appArn }));
      if (tags.tags?.project === 'sitebuilder') matches.push({ appId: app.appId, name: app.name, arn: app.appArn });
    }
    nextToken = page.nextToken;
  } while (nextToken);

  if (matches.length === 0) {
    console.info('No Amplify apps tagged project=sitebuilder were found.');
    return;
  }
  for (const app of matches) console.info(`${apply ? 'Deleting' : 'Would delete'} ${app.name ?? '(unnamed)'} (${app.appId})`);
  if (!apply) {
    console.info('Dry run only. Re-run with --apply to delete these apps.');
    return;
  }
  for (const app of matches) await client.send(new DeleteAppCommand({ appId: app.appId }));
  console.info(`Deleted ${matches.length} tagged Amplify app(s).`);
}

main().catch(() => {
  console.error('Amplify cleanup failed. Check AWS credentials and permissions.');
  process.exitCode = 1;
});
