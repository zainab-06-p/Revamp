# ReVamPp storefront — AWS integration

This repository keeps the original ReVamPp/Kirana Storefront React app, its existing routes, multi-page `site_pages` model, `WebsitePreview`, and themes. AWS integration is wired into those existing flows; there is no separate replacement builder UI. The CDK stack is in `infra/`, Lambda handlers are in `lambdas/`, and the Vite app is in `frontend/`.

## Current integration

- **Cognito:** owner email/password signup, email verification, login, and protected builder flows. Runtime pool configuration is fetched from `/config.json`.
- **API Gateway HTTP API + Lambda:** the original app's `/api/shops` contract is used for generation, owner edits, publishing, records, image URLs, and voice transcription. Owner endpoints require a Cognito JWT; public storefront reads and registration do not.
- **Groq:** the shop-generation Lambda reads the SecureString `/sitebuilder/groq-api-key` from SSM; the key is not in source, CDK context, or Lambda environment values. It calls Groq Chat Completions with JSON mode and validates content with zod, retrying once and using safe text defaults if needed. Prompts are capped at 500 characters. Groq may have separate usage charges.
- **Pexels:** the original AWS shop-generation Lambda optionally reads a SecureString named `/sitebuilder/pexels-api-key` and uses the Pexels API to select a business-relevant hero photo. Without that parameter or if Pexels is unavailable, the existing theme gradient is used; the key is never logged. Pexels may have separate terms and rate limits.
- **DynamoDB:** the on-demand `SiteBuilder` table stores the full original `shop` data, slug lookups, and registration records. Existing owner templates and page structures are preserved.
- **Amplify Hosting:** publish bundles the existing `frontend/dist` app (including its SPA routes) and deploys that bundle per shop. A shop's Amplify app/URL is reused for republishing.
- **S3 + CloudFront:** private image and audio buckets; image objects are served through the assets CloudFront distribution. Builder image uploads use presigned POSTs, accept PNG/JPG/WebP up to 5 MB, and allow six per shop. Voice files expire after one day.
- **Transcribe:** the existing voice input offers AWS batch transcription for `en-IN` and `hi-IN`; the browser speech input and typed input remain available alternatives.
- **SNS:** public requests create fixed-field records in DynamoDB and publish notifications to the shop owner's topic. **The owner must confirm the SNS email subscription before notification email delivery begins.**
- **CloudWatch / Budgets:** Lambda logs have seven-day retention; alarms, dashboard, ops SNS topic, and a $10/month budget are in the stack. Pass `alertEmail` as CDK context so ops and budget notifications are configured.

The stack has no VPC, NAT, EC2, RDS, OpenSearch, or Bedrock. This is cost-conscious, not guaranteed free; the budget alerts do not cap usage and billing data may be delayed.

> **Deployment status:** the Amplify rewrite and Pexels changes in this update are local and have not been deployed. The AWS stack continues running the prior code until the reviewed change is deployed.

## Prerequisites and configuration

- Node.js 22+, npm, AWS CLI v2, CDK v2, and credentials authorized in `ap-south-1`.
- CDK bootstrap for the account/region if it has not already been done.
- The Groq key stored in Parameter Store as a SecureString named `/sitebuilder/groq-api-key` in `ap-south-1`. To enable Pexels-backed hero images, also store the Pexels API key as a SecureString named `/sitebuilder/pexels-api-key` in `ap-south-1`.
- The notification email passed as `alertEmail` CDK context. In this workspace it is `zainabpirjade@gmail.com`.

Never read the SSM value into a terminal command, log, or committed file.

## Install and validate locally

From `kirana-storefront/`:

```sh
npm install
npm run typecheck
npm test
cd frontend
npm ci
npm run typecheck
npm run build
cd ../infra
npm install
npm run build
npx cdk synth -c alertEmail=zainabpirjade@gmail.com
npx cdk diff -c alertEmail=zainabpirjade@gmail.com
```

The stack's builder S3 deployment takes its files from `frontend/dist`, so rebuild the frontend after frontend changes and before synth/deploy. The frontend currently reports a Vite large-chunk advisory; the build still succeeds.

## Review and deploy

Review the complete CDK diff. The integration update replaces the old `/sites/*` and `/public/sites/*` routes with the original app's `/api/shops/*` routes, adds Lambda functions/permissions, updates the builder UI objects, and changes the publish worker to package the existing frontend. It should not delete the DynamoDB table or Cognito pool. The existing legacy Lambda resources are intentionally retained but are no longer routed by the updated stack, avoiding their deletion as part of this migration.

Only after explicit approval:

```sh
cd infra
npx cdk deploy -c alertEmail=zainabpirjade@gmail.com
```

Record the stack outputs `BuilderUrl`, `ApiUrl`, `UserPoolId`, `ClientId`, `Region`, and `AssetsUrl`. CloudFront distributions may take several minutes to finish deploying.

## Use the original app

1. Open `BuilderUrl`, sign up with email and password, and enter the Cognito verification code.
2. Open the existing builder and describe the business by typing or speaking. The AWS Transcribe button supports English (India) and Hindi (India); the existing browser voice input and typing remain usable.
3. Edit the original preview, choose an existing theme, and optionally upload up to six PNG/JPG/WebP photos (5 MB maximum each).
4. Publish. The UI polls the authenticated publish-status endpoint; success returns an Amplify storefront link, QR code, and sharing actions. After deploying the Amplify rewrite fix, republish existing sites once so their assets and `/config.json` are refreshed. For an existing site without a hero image, open it in the builder and save its edits once after the Pexels parameter is configured, then publish again; the AWS edit handler will fill a missing hero image.
5. Check the owner inbox for an SNS subscription confirmation email and confirm it. Registration notification emails will not arrive until this is confirmed.
6. Visit the live link and submit the existing appointment/request form. It is saved as a registration record and the owner receives SNS email after confirmation. The signed-in owner can review, add, update status, or delete records from the existing success/results page.

## API routes

All `/api/shops/*` owner routes below require a Cognito JWT:

- `POST /api/shops` — generate a draft using `{ transcript, language, features }`.
- `GET /api/shops`, `GET /api/shops/{slug}`, `PUT /api/shops/{slug}` — list/read/update owned shops.
- `POST|GET /api/shops/{slug}/publish` — start and poll asynchronous Amplify publishing.
- `POST /api/shops/{slug}/images/upload-url` — request a presigned image upload.
- `GET|POST /api/shops/{slug}/records`, `PUT|DELETE /api/shops/{slug}/records/{recordId}` — owner record management.
- `POST /api/voice/upload-url`, `POST /api/voice/start`, `GET /api/voice/{jobName}` — private audio upload and transcription polling.

Public routes do not require a JWT:

- `GET /api/public/shops/{slug}` — fetch a published storefront's original shop data.
- `POST /api/public/shops/{slug}/register` — accepts `{ name, info, website }`; `website` is a honeypot and must be empty. API Gateway throttles this route.

## End-to-end smoke test

After deployment, `node scripts/aws-e2e-smoke.mjs` exercises the deployed stack from a Cognito JWT through generation, S3 image/audio uploads, Amplify publication, public registration, owner records, SNS publish, and Transcribe. It creates a unique smoke Cognito user, shop, Amplify app, SNS topic, image/audio objects, and registration records. **It does not clean them up**; review the test outputs and cost impact before running it. To resume a live smoke shop without publishing another Amplify deployment, pass its smoke email and slug followed by `--resume-live`.

The test creates a random password in memory and never prints it. To take over a smoke identity later, use Cognito's password reset. The SNS confirmation email goes to the smoke email address; confirm it before expecting notification delivery.

## Cleanup and cost control

The Amplify cleanup script defaults to a dry run. `--apply` permanently deletes every Amplify app tagged `project=sitebuilder` and breaks those live links; do not use it without approval and a backup/review:

```sh
npm run cleanup:amplify
npm run cleanup:amplify -- --apply
```

Do not run `cdk destroy` or remove AWS resources without explicit approval. For a planned long pause, first review/backup registrations and estimate costs, then—with approval—run:

```sh
cd infra
npx cdk destroy -c alertEmail=zainabpirjade@gmail.com
```
