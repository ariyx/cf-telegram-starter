import { json } from '../lib/http';
import type { RequestContext } from '../types';

export function homeRoute(context: RequestContext): Response {
  return json({
    data: {
      name: context.config.appName,
      version: '0.1.0',
      environment: context.config.appEnv,
      endpoints: {
        health: 'GET /health',
        example: 'POST /api/example',
      },
      examples: {
        telegramBotWebhook: 'POST /webhooks/telegram',
      },
    },
    meta: {
      requestId: context.requestId,
    },
  });
}
