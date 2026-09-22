import { isAppError } from '../lib/errors';
import { errorJson } from '../lib/http';
import { logger } from '../lib/logger';

export function handleError(error: unknown, requestId: string): Response {
  if (isAppError(error)) {
    const fields = {
      requestId,
      code: error.code,
      status: error.status,
    };

    if (error.status >= 500) {
      logger.error(error.message, fields);
    } else {
      logger.warn(error.message, fields);
    }

    return errorJson(error.status, error.code, error.message, requestId, error.details);
  }

  logger.error('Unhandled application error.', {
    requestId,
    error: error instanceof Error ? error.message : String(error),
  });

  return errorJson(500, 'INTERNAL_ERROR', 'An unexpected error occurred.', requestId);
}
