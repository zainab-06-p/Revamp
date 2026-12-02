import type { ApiEvent, ApiResponse } from './http';

export async function handler(event: ApiEvent): Promise<ApiResponse> {
  const origin = event.headers?.origin ?? event.headers?.Origin;
  if (!origin || origin !== process.env.BUILDER_ORIGIN) {
    return { statusCode: 403, headers: {}, body: '' };
  }
  return {
    statusCode: 204,
    headers: {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-max-age': '600',
      vary: 'Origin',
    },
    body: '',
  };
}
