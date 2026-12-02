import { randomUUID } from 'node:crypto';
import { DeleteCommand, GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

const createSchema = z.object({ name: z.string().trim().min(1).max(100), info: z.string().trim().max(500).default('') }).strict();
const updateSchema = z.object({ name: z.string().trim().min(1).max(100).optional(), status: z.string().trim().min(1).max(40).optional(), info: z.string().trim().max(500).optional() }).strict()
  .refine((value) => Object.keys(value).length > 0);

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  const slug = event.pathParameters?.slug;
  const recordId = event.pathParameters?.recordId;
  try {
    const { ownerId } = claims(event);
    if (!slug || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(slug)) return response(400, { error: 'Invalid shop slug' });
    const lookup = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `SLUG#${slug}`, sk: 'SHOP' } }));
    if (lookup.Item?.ownerId !== ownerId) return response(404, { error: 'Shop not found' });
    const shopResult = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `OWNER#${ownerId}`, sk: `SHOP#${slug}` } }));
    if (!shopResult.Item) return response(404, { error: 'Shop not found' });
    const shop = shopResult.Item.shop as Record<string, unknown>;
    const statuses = Array.isArray(shop.status_options) ? shop.status_options.map(String) : ['new', 'active', 'closed'];
    const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
    const requestId = event.requestContext?.requestId;
    log('info', 'shop records request received', { requestId, siteId: slug, ownerId });

    if (method === 'GET' && !recordId) {
      const found = await docClient.send(new QueryCommand({ TableName: tableName, KeyConditionExpression: 'pk = :pk AND begins_with(sk, :prefix)', ExpressionAttributeValues: { ':pk': `SHOP#${slug}`, ':prefix': 'REC#' } }));
      return response(200, { records: found.Items ?? [] });
    }
    if (method === 'POST' && !recordId) {
      const input = createSchema.parse(parseBody(event));
      const id = randomUUID();
      const now = new Date().toISOString();
      const record = { pk: `SHOP#${slug}`, sk: `REC#${id}`, id, name: input.name, status: statuses[0] ?? 'new', info: input.info, createdAt: now, updatedAt: now };
      await docClient.send(new PutCommand({ TableName: tableName, Item: record, ConditionExpression: 'attribute_not_exists(pk)' }));
      return response(201, record);
    }
    if (!recordId || !/^[0-9a-f-]{36}$/i.test(recordId)) return response(400, { error: 'Invalid record id' });
    const key = { pk: `SHOP#${slug}`, sk: `REC#${recordId}` };
    if (method === 'PUT') {
      const input = updateSchema.parse(parseBody(event));
      if (input.status !== undefined && !statuses.includes(input.status)) return response(400, { error: 'Invalid status option' });
      const values: Record<string, unknown> = { ':updatedAt': new Date().toISOString() };
      const names: Record<string, string> = { '#updatedAt': 'updatedAt' };
      const assignments = ['#updatedAt = :updatedAt'];
      for (const field of ['name', 'status', 'info'] as const) {
        if (input[field] !== undefined) {
          values[`:${field}`] = input[field];
          names[`#${field}`] = field;
          assignments.push(`#${field} = :${field}`);
        }
      }
      const updated = await docClient.send(new UpdateCommand({ TableName: tableName, Key: key, UpdateExpression: `SET ${assignments.join(', ')}`, ExpressionAttributeNames: names, ExpressionAttributeValues: values, ConditionExpression: 'attribute_exists(pk)', ReturnValues: 'ALL_NEW' }));
      return response(200, updated.Attributes);
    }
    if (method === 'DELETE') {
      await docClient.send(new DeleteCommand({ TableName: tableName, Key: key, ConditionExpression: 'attribute_exists(pk)' }));
      return response(200, { deleted: true });
    }
    return response(405, { error: 'Method not allowed' });
  } catch (error) {
    return errorResponse(error, event, slug);
  }
}
