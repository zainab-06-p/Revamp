export interface LogContext {
  requestId?: string;
  siteId?: string;
  ownerId?: string;
}

export function log(level: 'info' | 'warn' | 'error', message: string, context: LogContext = {}): void {
  console[level](JSON.stringify({
    level,
    message,
    requestId: context.requestId ?? null,
    siteId: context.siteId ?? null,
    ownerId: context.ownerId ?? null,
    timestamp: new Date().toISOString(),
  }));
}
