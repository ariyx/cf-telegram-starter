import { AppError } from '../lib/errors';
import { json } from '../lib/http';
import { parseJsonBody } from '../lib/json-body';
import { processExample } from '../services/example-service';
import type { RequestContext } from '../types';

const MAX_MESSAGE_LENGTH = 200;

function readMessage(body: unknown): string {
  if (typeof body !== 'object' || body === null || !('message' in body)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'The message field is required.');
  }

  const message = (body as { message?: unknown }).message;

  if (typeof message !== 'string' || message.trim().length === 0) {
    throw new AppError(422, 'VALIDATION_ERROR', 'The message field must be a non-empty string.');
  }

  if (Array.from(message).length > MAX_MESSAGE_LENGTH) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      `The message field must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
    );
  }

  return message;
}

export async function exampleRoute(context: RequestContext): Promise<Response> {
  const body = await parseJsonBody(context.request, 8 * 1024);
  const result = processExample(readMessage(body));

  return json({
    data: result,
    meta: {
      requestId: context.requestId,
    },
  });
}
