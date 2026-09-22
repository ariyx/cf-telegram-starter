import { AppError } from '../../lib/errors';
import { json } from '../../lib/http';
import type { RequestContext } from '../../types';
import { processTelegramUpdate } from './service';
import type { TelegramBotEnv } from './types';

const TELEGRAM_WEBHOOK_SECRET_HEADER = 'x-telegram-bot-api-secret-token';

interface TelegramBotConfig {
  botToken: string;
  webhookSecret: string;
}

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

function readTelegramBotConfig(env: unknown): TelegramBotConfig {
  const telegramEnv = env as TelegramBotEnv;
  const botToken = telegramEnv.TELEGRAM_BOT_TOKEN?.trim();
  const webhookSecret = telegramEnv.TELEGRAM_WEBHOOK_SECRET?.trim();

  if (
    botToken === undefined ||
    botToken.length === 0 ||
    webhookSecret === undefined ||
    webhookSecret.length === 0
  ) {
    throw new AppError(
      503,
      'TELEGRAM_BOT_NOT_CONFIGURED',
      'The optional Telegram bot example is not configured.',
    );
  }

  return { botToken, webhookSecret };
}

function verifyWebhookSecret(request: Request, config: TelegramBotConfig): void {
  const receivedSecret = request.headers.get(TELEGRAM_WEBHOOK_SECRET_HEADER);

  if (receivedSecret !== config.webhookSecret) {
    throw new AppError(401, 'TELEGRAM_WEBHOOK_UNAUTHORIZED', 'Invalid Telegram webhook secret.');
  }
}

export async function telegramWebhookExampleRoute(context: RequestContext): Promise<Response> {
  const config = readTelegramBotConfig(context.env);

  verifyWebhookSecret(context.request, config);

  if (!hasJsonContentType(context.request)) {
    throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.');
  }

  const result = await processTelegramUpdate(config.botToken, await parseBody(context.request));

  return json({
    data: {
      ok: true,
      ...(result.handled ? {} : { ignored: true }),
    },
    meta: {
      requestId: context.requestId,
    },
  });
}
