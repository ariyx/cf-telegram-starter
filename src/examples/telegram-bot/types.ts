export interface TelegramBotEnv {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_WEBHOOK_SECRET?: string;
}

export interface TelegramMessage {
  chat: {
    id: number;
  };
  text: string;
}

export interface TelegramUpdate {
  message?: TelegramMessage;
}

export interface TelegramProcessResult {
  handled: boolean;
}
