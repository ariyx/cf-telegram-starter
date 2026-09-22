export type AppEnvironment = 'development' | 'staging' | 'production';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface AppEnv {
  APP_ENV: string;
  APP_NAME: string;
  LOG_LEVEL: string;
}

export interface AppConfig {
  appEnv: AppEnvironment;
  appName: string;
  logLevel: LogLevel;
}

export interface RuntimeContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export interface RequestContext {
  request: Request;
  env: AppEnv;
  runtime: RuntimeContext;
  config: AppConfig;
  requestId: string;
}

export interface ExampleQueueMessage {
  id: string;
  type: 'example.created';
  payload: {
    message: string;
  };
}
