export interface ApiEvent {
  body?: string | null;
  headers?: Record<string, string | undefined>;
  pathParameters?: Record<string, string | undefined> | null;
  queryStringParameters?: Record<string, string | undefined> | null;
  requestContext?: {
    requestId?: string;
    authorizer?: {
      jwt?: { claims?: Record<string, string | undefined> };
    };
  };
}

export interface ApiResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export function json(statusCode: number, data: unknown): ApiResponse {
  const origin = process.env.BUILDER_ORIGIN;
  return {
    statusCode,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...(origin ? {
        'access-control-allow-origin': origin,
        'access-control-allow-headers': 'authorization,content-type',
        'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
        vary: 'Origin',
      } : {}),
    },
    body: JSON.stringify(data),
  };
}

export function parseBody(event: ApiEvent): unknown {
  if (!event.body) return {};
  try {
    return JSON.parse(event.body) as unknown;
  } catch {
    throw new Error('Invalid JSON body');
  }
}

export function claims(event: ApiEvent): { ownerId: string; email?: string } {
  const values = event.requestContext?.authorizer?.jwt?.claims;
  const ownerId = values?.sub;
  if (!ownerId) throw new Error('Unauthorized');
  return { ownerId, email: values.email };
}
