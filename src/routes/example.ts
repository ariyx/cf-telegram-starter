import { AppError } from '../lib/errors';
import { json } from '../lib/http';
import { processExample } from '../services/example-service';
import type { RequestContext } from '../types';

const MAX_MESSAGE_LENGTH = 200;

function hasJsonContentType(request: Request): boolean {
  const contentType = request.headers.get('content-type');
  return contentType?.toLowerCase().includes('application/json') ?? false;
}

async function parseBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, 'INVALID_JSON', 'Request body must contain valid JSON.');
  }
}

function readMessage(body: unknown): string {
  if (typeof body !== 'object' || body === null || !('message' in body)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'The message field is required.');
  }

  const message = (body as { message?: unknown }).message;

  if (typeof message !== 'string' || message.trim().length === 0) {
    throw new AppError(422, 'VALIDATION_ERROR', 'The message field must be a non-empty string.');
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      `The message field must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
    );
  }

  return message;
}

export async function exampleRoute(context: RequestContext): Promise<Response> {
  if (!hasJsonContentType(context.request)) {
    throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.');
  }

  const body = await parseBody(context.request);
  const result = processExample(readMessage(body));

  return json({
    data: result,
    meta: {
      requestId: context.requestId,
    },
  });
}
