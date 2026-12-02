import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { GetCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { siteContentSchema } from '../shared/content';
import { sitePk, siteSk } from '../shared/models';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

const updateSchema = z.object({
  content: siteContentSchema.optional(),
  imageKeys: z.array(z.string().min(1).max(100)).max(6).optional(),
}).strict().refine((value) => value.content !== undefined || value.imageKeys !== undefined)
  .refine((value) => value.imageKeys === undefined || new Set(value.imageKeys).size === value.imageKeys.length);
const s3 = new S3Client({});

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  let siteId: string | undefined;
  try {
    const { ownerId } = claims(event);
    siteId = event.pathParameters?.siteId;
    log('info', 'site request received', { requestId: event.requestContext?.requestId, siteId, ownerId });
    const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
    if (method === 'GET' && !siteId) {
      const result = await docClient.send(new QueryCommand({
        TableName: tableName, KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sitePrefix)',
        ExpressionAttributeValues: { ':pk': sitePk(ownerId), ':sitePrefix': 'SITE#' },
      }));
      return response(200, { sites: result.Items ?? [] });
    }
    if (!siteId) return response(400, { message: 'Invalid siteId' });
    const key = { pk: sitePk(ownerId), sk: siteSk(siteId) };
    if (method === 'GET') {
      const result = await docClient.send(new GetCommand({ TableName: tableName, Key: key }));
      return result.Item ? response(200, result.Item) : response(404, { message: 'Not found' });
    }
    if (method === 'PUT') {
      const input = updateSchema.parse(parseBody(event));
      if (input.imageKeys) {
        for (const imageKey of input.imageKeys) {
          const filename = imageKey.slice(siteId.length + 1);
          if (!imageKey.startsWith(`${siteId}/`) || !/^[0-9a-f-]{36}\.(png|jpg|webp)$/.test(filename)) {
            return response(400, { message: 'Invalid image key' });
          }
          const image = await s3.send(new HeadObjectCommand({ Bucket: process.env.ASSETS_BUCKET_NAME, Key: imageKey }));
          if (!image.ContentLength || image.ContentLength > 5 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(image.ContentType ?? '')) {
            return response(400, { message: 'Image must be PNG, JPG, or WebP and no larger than 5 MB' });
          }
        }
      }
      const now = new Date().toISOString();
      const values: Record<string, any> = { ':updatedAt': now };
      const names: Record<string, string> = { '#updatedAt': 'updatedAt' };
      const updates = ['#updatedAt = :updatedAt'];
      if (input.content) {
        values[':content'] = input.content;
        values[':title'] = input.content.title;
        names['#content'] = 'content';
        names['#title'] = 'title';
        updates.push('#content = :content', '#title = :title');
      }
      if (input.imageKeys) {
        values[':imageKeys'] = input.imageKeys;
        names['#imageKeys'] = 'imageKeys';
        updates.push('#imageKeys = :imageKeys');
      }
      const result = await docClient.send(new UpdateCommand({
        TableName: tableName, Key: key,
        UpdateExpression: `SET ${updates.join(', ')}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ConditionExpression: 'attribute_exists(pk)', ReturnValues: 'ALL_NEW',
      }));
      log('info', 'site updated', { requestId: event.requestContext?.requestId, siteId, ownerId });
      return response(200, result.Attributes);
    }
    return response(405, { message: 'Method not allowed' });
  } catch (error) {
    return errorResponse(error, event, siteId);
  }
}
