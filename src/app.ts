import { withRequestId } from './lib/http';
import { logger } from './lib/logger';
import { getRequestId } from './lib/request-id';
import { handleError } from './middleware/error-handler';
import { createRequestContext } from './middleware/request-context';
import { routeRequest } from './routes/router';
import type { AppEnv, RuntimeContext } from './types';

export async function handleRequest(
  request: Request,
  env: AppEnv,
  runtime: RuntimeContext,
): Promise<Response> {
  const startedAt = Date.now();
  const requestId = getRequestId(request);

  try {
    const context = createRequestContext(request, env, runtime, requestId);

    logger.info(
      'Request started.',
      {
        requestId,
        method: request.method,
        path: new URL(request.url).pathname,
      },
      context.config.logLevel,
    );

    const response = await routeRequest(context);
    const finalResponse = withRequestId(response, requestId);

    logger.info(
      'Request completed.',
      {
        requestId,
        method: request.method,
        path: new URL(request.url).pathname,
        status: response.status,
        durationMs: Date.now() - startedAt,
      },
      context.config.logLevel,
    );

    return finalResponse;
  } catch (error) {
    return withRequestId(handleError(error, requestId), requestId);
  }
}
