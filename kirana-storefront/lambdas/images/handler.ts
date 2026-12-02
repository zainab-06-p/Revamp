import { randomUUID } from 'node:crypto';
import { ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { GetCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

const schema = z.object({ contentType: z.enum(['image/png', 'image/jpeg', 'image/webp']), fileName: z.string().max(120).optional() }).strict();
const s3 = new S3Client({});
const extensionFor: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  const slug = event.pathParameters?.slug;
  try {
    const { ownerId } = claims(event);
    log('info', 'shop image upload-url request received', { requestId: event.requestContext?.requestId, siteId: slug, ownerId });
    if (!slug || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(slug)) return response(400, { error: 'Invalid shop slug' });
    const input = schema.parse(parseBody(event));
    const lookup = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `SLUG#${slug}`, sk: 'SHOP' } }));
    if (lookup.Item?.ownerId !== ownerId) return response(404, { error: 'Shop not found' });
    const uploads = await s3.send(new ListObjectsV2Command({ Bucket: process.env.ASSETS_BUCKET_NAME!, Prefix: `${slug}/`, MaxKeys: 7 }));
    if ((uploads.Contents?.length ?? 0) >= 6) return response(400, { error: 'A shop can have at most 6 images' });

    const key = `${slug}/${randomUUID()}.${extensionFor[input.contentType]}`;
    const upload = await createPresignedPost(s3, {
      Bucket: process.env.ASSETS_BUCKET_NAME!, Key: key, Expires: 300,
      Fields: { 'Content-Type': input.contentType },
      Conditions: [['content-length-range', 1, 5 * 1024 * 1024], ['eq', '$Content-Type', input.contentType]],
    });
    const cloudfrontUrl = `${process.env.ASSETS_CDN_URL!.replace(/\/$/, '')}/${key}`;
    return response(200, { uploadUrl: upload.url, fields: upload.fields, key, cloudfrontUrl });
  } catch (error) {
    return errorResponse(error, event, slug);
  }
}
