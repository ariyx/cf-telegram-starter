import { telegramWebhookExampleRoute } from '../examples/telegram-bot/route';
import { AppError } from '../lib/errors';
import { exampleRoute } from './example';
import { healthRoute } from './health';
import { homeRoute } from './home';
import type { RequestContext } from '../types';

type RouteHandler = (context: RequestContext) => Response | Promise<Response>;

interface Route {
  method: string;
  path: string;
  handler: RouteHandler;
}

const routes: readonly Route[] = [
  { method: 'GET', path: '/', handler: homeRoute },
  { method: 'GET', path: '/health', handler: healthRoute },
  { method: 'POST', path: '/api/example', handler: exampleRoute },
  { method: 'POST', path: '/webhooks/telegram', handler: telegramWebhookExampleRoute },
];

export async function routeRequest(context: RequestContext): Promise<Response> {
  const url = new URL(context.request.url);
  const route = routes.find(
    (candidate) => candidate.method === context.request.method && candidate.path === url.pathname,
  );

  if (route === undefined) {
    const pathExists = routes.some((candidate) => candidate.path === url.pathname);

    if (pathExists) {
      throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
    }

    throw new AppError(404, 'NOT_FOUND', 'Route not found.');
  }

  return route.handler(context);
}
