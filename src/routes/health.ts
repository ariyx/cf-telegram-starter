import { json } from '../lib/http';
import type { RequestContext } from '../types';

export function healthRoute(context: RequestContext): Response {
  return json({
    data: {
      status: 'ok',
      service: context.config.appName,
      environment: context.config.appEnv,
    },
    meta: {
      requestId: context.requestId,
    },
  });
}
