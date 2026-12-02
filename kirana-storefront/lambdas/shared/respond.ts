import type { ApiEvent, ApiResponse } from './http';
import { json } from './http';
import { log } from './log';
import { ZodError } from 'zod';

export function response(statusCode: number, body: unknown): ApiResponse {
  return json(statusCode, body);
}

export function errorResponse(error: unknown, event: ApiEvent, siteId?: string): ApiResponse {
  const requestId = event.requestContext?.requestId;
  if (error instanceof Error && error.message === 'Unauthorized') {
    return response(401, { message: 'Unauthorized' });
  }
  const message = error instanceof Error ? error.message : 'Internal server error';
  const statusCode = message === 'Not found' ? 404 : error instanceof ZodError || message.startsWith('Invalid') ? 400 : 500;
  const ownerId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  log(statusCode === 500 ? 'error' : 'warn', message, { requestId, siteId, ownerId });
  return response(statusCode, { message: statusCode === 500 ? 'Internal server error' : message });
}
