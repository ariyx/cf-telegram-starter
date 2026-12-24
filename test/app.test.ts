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

  it('accepts 200 Unicode code points and reports their normalized length', async () => {
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: '😀'.repeat(200) }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: { length: 200 } });
  });

  it('counts normalized Unicode characters rather than UTF-16 units', async () => {
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: '  😀 hello  ' }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: { normalized: '😀 hello', length: 7 } });
  });

  it('rejects more than 200 Unicode code points', async () => {
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: '😀'.repeat(201) }),
    });

    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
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

  it.each(['application/jsonp', 'text/plain; note=application/json'])(
    'rejects misleading media type %s',
    async (contentType) => {
      const response = await request('/api/example', {
        method: 'POST',
        headers: { 'content-type': contentType },
        body: JSON.stringify({ message: 'hello' }),
      });

      expect(response.status).toBe(415);
      expect(await response.json()).toMatchObject({ error: { code: 'UNSUPPORTED_MEDIA_TYPE' } });
    },
  );

  it('rejects oversized JSON even if Content-Length claims it is small', async () => {
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': '1' },
      body: JSON.stringify({ message: 'x'.repeat(9_000) }),
    });

    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ error: { code: 'PAYLOAD_TOO_LARGE' } });
    expect(response.headers.get('x-request-id')).toBeTruthy();
  });

  it('accepts JSON at the exact byte limit', async () => {
    const empty = JSON.stringify({ message: 'ok', padding: '' });
    const body = JSON.stringify({ message: 'ok', padding: 'x'.repeat(8 * 1024 - empty.length) });
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });

    expect(new TextEncoder().encode(body).byteLength).toBe(8 * 1024);
    expect(response.status).toBe(200);
  });

  it('stops reading a chunked request at the body limit', async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(4_096));
        controller.enqueue(new Uint8Array(4_097));
      },
      cancel() {
        cancelled = true;
      },
    });
    const response = await handleRequest(
      new Request('https://example.test/api/example', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: stream,
        duplex: 'half',
      } as RequestInit & { duplex: 'half' }),
      env,
      runtime,
    );

    expect(response.status).toBe(413);
    expect(cancelled).toBe(true);
  });

  it('copies short stream views before a reused backing buffer changes', async () => {
    const backing = new Uint8Array(2 * 1024 * 1024);
    const parts = ['{"message":', '"hello"}'];
    let index = 0;
    const stream = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          const part = parts[index++];
          if (part === undefined) {
            controller.close();
            return;
          }
          const encoded = new TextEncoder().encode(part);
          backing.set(encoded);
          controller.enqueue(backing.subarray(0, encoded.length));
        },
      },
      { highWaterMark: 0 },
    );
    const response = await handleRequest(
      new Request('https://example.test/api/example', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: stream,
        duplex: 'half',
      } as RequestInit & { duplex: 'half' }),
      env,
      runtime,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: { normalized: 'hello' } });
  });

  it('accepts JSON with a charset parameter', async () => {
    const response = await request('/api/example', {
      method: 'POST',
      headers: { 'content-type': 'Application/JSON; charset=utf-8' },
      body: JSON.stringify({ message: 'hello' }),
    });
    expect(response.status).toBe(200);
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
