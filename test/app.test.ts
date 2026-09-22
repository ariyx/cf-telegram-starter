import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../src/app';
import type { AppEnv, RuntimeContext } from '../src/types';

const env: AppEnv = {
  APP_ENV: 'development',
  APP_NAME: 'test-service',
  LOG_LEVEL: 'error',
};

const runtime: RuntimeContext = {
  waitUntil: vi.fn(),
  passThroughOnException: vi.fn(),
};

async function request(path: string, init?: RequestInit): Promise<Response> {
  return handleRequest(new Request(`https://example.test${path}`, init), env, runtime);
}

describe('HTTP application', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns service metadata from the home route', async () => {
    const response = await request('/');
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(response.headers.get('x-request-id')).toBeTruthy();
    expect(body).toMatchObject({
      data: {
        name: 'test-service',
        version: '0.1.0',
      },
    });
  });

  it('returns health information', async () => {
    const response = await request('/health', {
      headers: { 'x-request-id': 'test-request-123' },
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('x-request-id')).toBe('test-request-123');
    expect(body).toEqual({
      data: {
        status: 'ok',
        service: 'test-service',
        environment: 'development',
      },
      meta: { requestId: 'test-request-123' },
    });
  });

  it('processes a valid example request', async () => {
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: '  hello serverless  ' }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      data: {
        original: '  hello serverless  ',
        normalized: 'hello serverless',
        length: 16,
      },
    });
  });

  it.each([
    {
      name: 'missing JSON content type',
      init: { method: 'POST', body: '{}' },
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
    },
    {
      name: 'invalid JSON',
      init: {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      },
      status: 400,
      code: 'INVALID_JSON',
    },
    {
      name: 'missing message',
      init: {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      },
      status: 422,
      code: 'VALIDATION_ERROR',
    },
    {
      name: 'empty message',
      init: {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: ' ' }),
      },
      status: 422,
      code: 'VALIDATION_ERROR',
    },
    {
      name: 'oversized message',
      init: {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: 'x'.repeat(201) }),
      },
      status: 422,
      code: 'VALIDATION_ERROR',
    },
  ])('returns a structured error for $name', async ({ init, status, code }) => {
    const response = await request('/api/example', init);
    const body = await response.json<{
      error: { code: string };
      meta: { requestId: string };
    }>();

    expect(response.status).toBe(status);
    expect(body).toMatchObject({ error: { code } });
    expect(body.meta.requestId).toBe(response.headers.get('x-request-id'));
  });

  it('distinguishes unknown routes from unsupported methods', async () => {
    const missing = await request('/missing');
    const wrongMethod = await request('/health', { method: 'POST' });

    expect(missing.status).toBe(404);
    expect(await missing.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
    expect(wrongMethod.status).toBe(405);
    expect(await wrongMethod.json()).toMatchObject({ error: { code: 'METHOD_NOT_ALLOWED' } });
  });

  it('rejects malformed caller-supplied request IDs', async () => {
    const response = await request('/health', {
      headers: { 'x-request-id': '<script>' },
    });

    expect(response.headers.get('x-request-id')).not.toBe('<script>');
  });

  it('fails safely when runtime configuration is invalid', async () => {
    const response = await handleRequest(
      new Request('https://example.test/health'),
      { ...env, APP_ENV: 'invalid' },
      runtime,
    );
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toMatchObject({ error: { code: 'INVALID_CONFIGURATION' } });
  });
});
