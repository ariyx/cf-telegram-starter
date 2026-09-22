import { AppError } from './errors';
import type { AppConfig, AppEnv, AppEnvironment, LogLevel } from '../types';

const APP_ENVIRONMENTS = new Set<AppEnvironment>(['development', 'staging', 'production']);
const LOG_LEVELS = new Set<LogLevel>(['debug', 'info', 'warn', 'error']);

export function readConfig(env: AppEnv): AppConfig {
  const appName = env.APP_NAME.trim();

  if (appName.length === 0) {
    throw new AppError(500, 'INVALID_CONFIGURATION', 'APP_NAME must not be empty.');
  }

  if (!APP_ENVIRONMENTS.has(env.APP_ENV as AppEnvironment)) {
    throw new AppError(500, 'INVALID_CONFIGURATION', 'APP_ENV is invalid.');
  }

  if (!LOG_LEVELS.has(env.LOG_LEVEL as LogLevel)) {
    throw new AppError(500, 'INVALID_CONFIGURATION', 'LOG_LEVEL is invalid.');
  }

  return {
    appName,
    appEnv: env.APP_ENV as AppEnvironment,
    logLevel: env.LOG_LEVEL as LogLevel,
  };
}
