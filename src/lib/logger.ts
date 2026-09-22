import type { LogLevel } from '../types';

interface LogFields {
  [key: string]: unknown;
}

const PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function write(level: LogLevel, message: string, fields: LogFields, minimum: LogLevel): void {
  if (PRIORITY[level] < PRIORITY[minimum]) {
    return;
  }

  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...fields,
  });

  if (level === 'error') {
    console.error(entry);
    return;
  }

  if (level === 'warn') {
    console.warn(entry);
    return;
  }

  console.log(entry);
}

export const logger = {
  debug(message: string, fields: LogFields = {}, minimum: LogLevel = 'debug'): void {
    write('debug', message, fields, minimum);
  },
  info(message: string, fields: LogFields = {}, minimum: LogLevel = 'debug'): void {
    write('info', message, fields, minimum);
  },
  warn(message: string, fields: LogFields = {}, minimum: LogLevel = 'debug'): void {
    write('warn', message, fields, minimum);
  },
  error(message: string, fields: LogFields = {}, minimum: LogLevel = 'debug'): void {
    write('error', message, fields, minimum);
  },
};
