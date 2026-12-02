import { randomUUID } from 'node:crypto';
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent, ApiResponse } from '../shared/http';
import { parseBody } from '../shared/http';
import { docClient, tableName } from '../shared/db';
import { log } from '../shared/log';

const registrationSchema = z.object({
  name: z.string().trim().min(1).max(100),
  info: z.string().trim().max(500).default(''),
  website: z.string().max(0).optional().default(''),
}).strict();
const sns = new SNSClient({});
const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
  'content-type': 'application/json; charset=utf-8',
};
const result = (statusCode: number, body: unknown): ApiResponse => ({ statusCode, headers: corsHeaders, body: JSON.stringify(body) });

export async function handler(event: ApiEvent): Promise<ApiResponse> {
  const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
  if (method === 'OPTIONS') return { statusCode: 204, headers: corsHeaders, body: '' };
  const slug = event.pathParameters?.slug;
  log('info', 'public shop registration request received', { requestId: event.requestContext?.requestId, siteId: slug });
  if (!slug || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(slug)) return result(400, { error: 'Invalid shop slug' });
  try {
    const input = registrationSchema.parse(parseBody(event));
    if (input.website) return result(202, { accepted: true });
    const lookup = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `SLUG#${slug}`, sk: 'SHOP' } }));
    const ownerId = lookup.Item?.ownerId as string | undefined;
    if (!ownerId) return result(404, { error: 'Shop not found' });
    const item = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `OWNER#${ownerId}`, sk: `SHOP#${slug}` } }));
    if (!item.Item || item.Item.status !== 'live' || typeof item.Item.snsTopicArn !== 'string') return result(404, { error: 'Shop not found' });
    const id = randomUUID();
    const now = new Date().toISOString();
    const shop = item.Item.shop as Record<string, unknown>;
    const statuses = Array.isArray(shop.status_options) ? shop.status_options : ['new', 'active', 'closed'];
    const record = { pk: `SHOP#${slug}`, sk: `REC#${id}`, id, name: input.name, status: String(statuses[0] ?? 'new'), info: input.info, createdAt: now, updatedAt: now };
    await docClient.send(new PutCommand({ TableName: tableName, Item: record, ConditionExpression: 'attribute_not_exists(pk)' }));
    await sns.send(new PublishCommand({
      TopicArn: String(item.Item.snsTopicArn),
      Subject: 'New website registration',
      Message: `A new registration was submitted for ${String(shop.shop_name ?? slug)}.\nName: ${input.name}\nDetails: ${input.info || '(none provided)'}`,
    }));
    log('info', 'public registration saved', { requestId: event.requestContext?.requestId, siteId: slug, ownerId });
    return result(201, { id, message: 'Registration received' });
  } catch (error) {
    if (error instanceof z.ZodError || (error instanceof Error && error.message === 'Invalid JSON body')) return result(400, { error: 'Please check the registration details and try again.' });
    log('error', 'public registration failed', { requestId: event.requestContext?.requestId, siteId: slug });
    return result(500, { error: 'Registration could not be saved' });
  }
}
