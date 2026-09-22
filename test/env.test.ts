import { describe, expect, it } from 'vitest';
import { readConfig } from '../src/lib/env';

describe('readConfig', () => {
  it('normalizes valid bindings', () => {
    expect(readConfig({ APP_ENV: 'staging', APP_NAME: ' example ', LOG_LEVEL: 'warn' })).toEqual({
      appEnv: 'staging',
      appName: 'example',
      logLevel: 'warn',
    });
  });

  it.each([
    { APP_ENV: 'development', APP_NAME: ' ', LOG_LEVEL: 'info' },
    { APP_ENV: 'preview', APP_NAME: 'app', LOG_LEVEL: 'info' },
    { APP_ENV: 'development', APP_NAME: 'app', LOG_LEVEL: 'verbose' },
  ])('rejects invalid configuration %#', (invalidEnv) => {
    expect(() => readConfig(invalidEnv)).toThrowError();
  });
});
