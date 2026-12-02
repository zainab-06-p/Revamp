import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { ApiEvent, ApiResponse } from '../shared/http';
import { docClient, tableName } from '../shared/db';
import { log } from '../shared/log';

function publicResponse(statusCode: number, body: unknown): ApiResponse {
  return {
    statusCode,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,OPTIONS',
      'access-control-allow-headers': 'content-type',
    },
    body: JSON.stringify(body),
  };
}

export async function handler(event: ApiEvent): Promise<ApiResponse> {
  const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
  if (method === 'OPTIONS') return { ...publicResponse(204, {}), body: '' };
  const slug = event.pathParameters?.slug;
  if (!slug || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(slug)) return publicResponse(400, { error: 'Invalid shop slug' });
  try {
    const lookup = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `SLUG#${slug}`, sk: 'SHOP' } }));
    const ownerId = lookup.Item?.ownerId as string | undefined;
    if (!ownerId) return publicResponse(404, { error: 'Shop not found' });
    const item = await docClient.send(new GetCommand({ TableName: tableName, Key: { pk: `OWNER#${ownerId}`, sk: `SHOP#${slug}` } }));
    if (!item.Item || item.Item.status !== 'live') return publicResponse(404, { error: 'Shop not found' });
    const storedShop = item.Item.shop as Record<string, unknown>;
    const publicShop = Object.fromEntries(Object.entries(storedShop).filter(([key]) => key !== 'raw_transcript'));
    return publicResponse(200, publicShop);
  } catch {
    log('error', 'public shop lookup failed', { requestId: event.requestContext?.requestId });
    return publicResponse(500, { error: 'Shop could not be loaded' });
  }
}
