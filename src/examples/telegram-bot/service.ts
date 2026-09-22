import { AppError } from '../../lib/errors';
import type { TelegramMessage, TelegramProcessResult, TelegramUpdate } from './types';

const TELEGRAM_API_TIMEOUT_MS = 5_000;
const START_MESSAGE = 'Welcome! Send me a message and I will echo it back.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTelegramMessage(value: unknown): value is TelegramMessage {
  if (!isRecord(value) || !isRecord(value.chat)) {
    return false;
  }

  return (
    typeof value.chat.id === 'number' &&
    Number.isSafeInteger(value.chat.id) &&
    typeof value.text === 'string'
  );
}

function isTelegramUpdate(value: unknown): value is TelegramUpdate {
  if (!isRecord(value)) {
    return false;
  }

  return value.message === undefined || isTelegramMessage(value.message);
}

function getTelegramMessage(update: unknown): TelegramMessage | undefined {
  if (!isTelegramUpdate(update)) {
    return undefined;
  }

  return update.message;
}

async function sendTelegramMessage(token: string, message: TelegramMessage): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: message.chat.id,
        text: message.text === '/start' ? START_MESSAGE : message.text,
      }),
      signal: AbortSignal.timeout(TELEGRAM_API_TIMEOUT_MS),
    });
  } catch {
    throw new AppError(502, 'TELEGRAM_API_ERROR', 'Telegram API request failed.');
  }

  if (!response.ok) {
    throw new AppError(502, 'TELEGRAM_API_ERROR', 'Telegram API request failed.');
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    throw new AppError(502, 'TELEGRAM_API_ERROR', 'Telegram API request failed.');
  }

  if (!isRecord(result) || result.ok !== true) {
    throw new AppError(502, 'TELEGRAM_API_ERROR', 'Telegram API request failed.');
  }
}

export async function processTelegramUpdate(
  token: string,
  update: unknown,
): Promise<TelegramProcessResult> {
  const message = getTelegramMessage(update);

  if (message === undefined) {
    return { handled: false };
  }

  await sendTelegramMessage(token, message);

  return { handled: true };
}
