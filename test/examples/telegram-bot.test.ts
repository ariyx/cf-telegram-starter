import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../../src/app';
import type { TelegramBotEnv } from '../../src/examples/telegram-bot/types';
import type { AppEnv, RuntimeContext } from '../../src/types';

const BOT_TOKEN = 'test-token-never-real';
const WEBHOOK_SECRET = 'test-webhook-secret';

const genericEnv: AppEnv = {
  APP_ENV: 'development',
  APP_NAME: 'test-service',
  LOG_LEVEL: 'error',
};

const telegramEnv: AppEnv & TelegramBotEnv = {
  ...genericEnv,
  TELEGRAM_BOT_TOKEN: BOT_TOKEN,
  TELEGRAM_WEBHOOK_SECRET: WEBHOOK_SECRET,
};

const runtime: RuntimeContext = {
  waitUntil: vi.fn(),
  passThroughOnException: vi.fn(),
};

const telegramFetch = vi.fn<typeof fetch>();

function webhookRequest(body: string, secret?: string): Request {
  const headers = new Headers({ 'content-type': 'application/json' });

  if (secret !== undefined) {
    headers.set('x-telegram-bot-api-secret-token', secret);
  }

  return new Request('https://example.test/webhooks/telegram', {
    method: 'POST',
    headers,
    body,
  });
}

async function request(
  body: string,
  secret: string | undefined,
  env = telegramEnv,
): Promise<Response> {
  return handleRequest(webhookRequest(body, secret), env, runtime);
}

describe('optional Telegram bot example', () => {
  beforeEach(() => {
    telegramFetch.mockReset();
    telegramFetch.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', telegramFetch);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns a configuration error when the optional example is not configured', async () => {
    const response = await request(
      JSON.stringify({ message: { chat: { id: 1 }, text: '/start' } }),
      WEBHOOK_SECRET,
      genericEnv,
    );
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toMatchObject({
      error: {
        code: 'TELEGRAM_BOT_NOT_CONFIGURED',
      },
    });
    expect(telegramFetch).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'an invalid secret', secret: 'wrong-secret' },
    { name: 'a missing secret', secret: undefined },
  ])('rejects requests with $name', async ({ secret }) => {
    const response = await request(
      JSON.stringify({ message: { chat: { id: 1 }, text: '/start' } }),
      secret,
    );
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body).toMatchObject({
      error: {
        code: 'TELEGRAM_WEBHOOK_UNAUTHORIZED',
      },
    });
    expect(telegramFetch).not.toHaveBeenCalled();
  });

  it('rejects a JSON-like content type before calling Telegram', async () => {
    const webhook = webhookRequest(
      JSON.stringify({ message: { chat: { id: 1 }, text: 'hi' } }),
      WEBHOOK_SECRET,
    );
    webhook.headers.set('content-type', 'application/jsonp');
    const response = await handleRequest(webhook, telegramEnv, runtime);

    expect(response.status).toBe(415);
    expect(await response.json()).toMatchObject({ error: { code: 'UNSUPPORTED_MEDIA_TYPE' } });
    expect(telegramFetch).not.toHaveBeenCalled();
  });

  it('rejects oversized webhook updates without calling Telegram', async () => {
    const response = await request(
      JSON.stringify({ padding: 'x'.repeat(1024 * 1024) }),
      WEBHOOK_SECRET,
    );

    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ error: { code: 'PAYLOAD_TOO_LARGE' } });
    expect(telegramFetch).not.toHaveBeenCalled();
  });

  it('sends the welcome message for /start', async () => {
    const response = await request(
      JSON.stringify({
        message: {
          chat: { id: 42 },
          text: '/start',
        },
      }),
      WEBHOOK_SECRET,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      data: { ok: true },
    });
    expect(telegramFetch).toHaveBeenCalledOnce();

    const call = telegramFetch.mock.calls[0];
    expect(call).toBeDefined();

    const [url, init] = call!;
    expect(url).toBe('https://api.telegram.org/bottest-token-never-real/sendMessage');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body as string)).toEqual({
      chat_id: 42,
      text: 'Welcome! Send me a message and I will echo it back.',
    });
  });

  it('echoes ordinary text messages', async () => {
    const response = await request(
      JSON.stringify({
        message: {
          chat: { id: 7 },
          text: 'hello from Telegram',
        },
      }),
      WEBHOOK_SECRET,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      data: { ok: true },
    });

    const call = telegramFetch.mock.calls[0];
    expect(call).toBeDefined();
    expect(JSON.parse(call![1]?.body as string)).toMatchObject({
      chat_id: 7,
      text: 'hello from Telegram',
    });
  });

  it('acknowledges an update without a text message without calling Telegram', async () => {
    const response = await request(
      JSON.stringify({
        message: {
          chat: { id: 9 },
          photo: [{ file_id: 'photo-id' }],
        },
      }),
      WEBHOOK_SECRET,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      data: { ok: true, ignored: true },
    });
    expect(telegramFetch).not.toHaveBeenCalled();
  });

  it('returns a stable error when Telegram API processing fails', async () => {
    telegramFetch.mockRejectedValueOnce(new Error('network failure'));

    const response = await request(
      JSON.stringify({
        message: {
          chat: { id: 42 },
          text: 'hello',
        },
      }),
      WEBHOOK_SECRET,
    );
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body).toMatchObject({
      error: {
        code: 'TELEGRAM_API_ERROR',
      },
    });
  });
});
