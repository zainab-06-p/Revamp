import { randomUUID } from 'node:crypto';
import { DeleteCommand, GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { sitePk, siteSk, recordPk, recordSk } from '../shared/models';
import type { Site } from '../shared/models';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

const createSchema = z.object({ name: z.string().trim().min(1).max(100), info: z.string().trim().max(500).default('') }).strict();
const updateSchema = z.object({ name: z.string().trim().min(1).max(100).optional(), status: z.string().min(1).max(40).optional(), info: z.string().trim().max(500).optional() }).strict().refine((value) => Object.keys(value).length > 0);

async function getOwnedSite(ownerId: string, siteId: string): Promise<Site | undefined> {
  const result = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: sitePk(ownerId), sk: siteSk(siteId) } }));
  return result.Item as Site | undefined;
}

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  const siteId = event.pathParameters?.siteId;
  const recordId = event.pathParameters?.recordId;
  try {
    const { ownerId } = claims(event);
    log('info', 'record request received', { requestId: event.requestContext?.requestId, siteId, ownerId });
    if (!siteId) return response(400, { message: 'Invalid siteId' });
    const site = await getOwnedSite(ownerId, siteId);
    if (!site) return response(404, { message: 'Not found' });
    const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;

    if (method === 'GET' && !recordId) {
      const result = await docClient.send(new QueryCommand({
        TableName: tableName, KeyConditionExpression: 'pk = :pk AND begins_with(sk, :prefix)',
        ExpressionAttributeValues: { ':pk': recordPk(siteId), ':prefix': 'REC#' }, ScanIndexForward: false,
      }));
      return response(200, { records: result.Items ?? [] });
    }
    if (method === 'POST' && !recordId) {
      const input = createSchema.parse(parseBody(event));
      const now = new Date().toISOString();
      const recordIdNew = randomUUID();
      const record = { pk: recordPk(siteId), sk: recordSk(recordIdNew), id: recordIdNew, ...input, status: site.statusOptions[0], createdAt: now, updatedAt: now };
      await docClient.send(new PutCommand({ TableName: tableName, Item: record, ConditionExpression: 'attribute_not_exists(pk)' }));
      log('info', 'record created by owner', { requestId: event.requestContext?.requestId, siteId, ownerId });
      return response(201, record);
    }
    if (!recordId) return response(400, { message: 'Invalid recordId' });
    const key = { pk: recordPk(siteId), sk: recordSk(recordId) };
    if (method === 'PUT') {
      const input = updateSchema.parse(parseBody(event));
      if (input.status && !site.statusOptions.includes(input.status)) return response(400, { message: 'Invalid status' });
      const attrs = Object.entries(input);
      const names = Object.fromEntries(attrs.map(([name], index) => [`#f${index}`, name]));
      const values = Object.fromEntries(attrs.map(([, value], index) => [`:v${index}`, value]));
      const assignments = attrs.map(([,], index) => `#f${index} = :v${index}`);
      names['#updatedAt'] = 'updatedAt';
      values[':updatedAt'] = new Date().toISOString();
      const updated = await docClient.send(new UpdateCommand({
        TableName: tableName, Key: key, UpdateExpression: `SET ${assignments.join(', ')}, #updatedAt = :updatedAt`,
        ExpressionAttributeNames: names, ExpressionAttributeValues: values,
        ConditionExpression: 'attribute_exists(pk)', ReturnValues: 'ALL_NEW',
      }));
      log('info', 'record updated', { requestId: event.requestContext?.requestId, siteId, ownerId });
      return response(200, updated.Attributes);
    }
    if (method === 'DELETE') {
      const existing = await docClient.send(new GetCommand({ TableName: tableName, Key: key }));
      if (!existing.Item) return response(404, { message: 'Not found' });
      await docClient.send(new DeleteCommand({ TableName: tableName, Key: key, ConditionExpression: 'attribute_exists(pk)' }));
      log('info', 'record deleted', { requestId: event.requestContext?.requestId, siteId, ownerId });
      return response(204, {});
    }
    return response(405, { message: 'Method not allowed' });
  } catch (error) {
    return errorResponse(error, event, siteId);
  }
}
