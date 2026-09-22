import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runScheduledJob } from '../src/jobs/scheduled';
import { consumeExampleMessages } from '../src/queues/example-consumer';
import type { AppEnv } from '../src/types';

const env: AppEnv = {
  APP_ENV: 'development',
  APP_NAME: 'test-service',
  LOG_LEVEL: 'debug',
};

describe('event handlers', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs the scheduled job', async () => {
    const controller = {
      cron: '0 * * * *',
      scheduledTime: 1_700_000_000_000,
      noRetry: vi.fn(),
    } as unknown as ScheduledController;

    await expect(runScheduledJob(controller, env)).resolves.toBeUndefined();
    expect(console.log).toHaveBeenCalledTimes(2);
  });

  it('acknowledges valid and invalid queue messages', async () => {
    const validAck = vi.fn();
    const invalidAck = vi.fn();
    const retry = vi.fn();
    const batch = {
      queue: 'example-events',
      ackAll: vi.fn(),
      retryAll: vi.fn(),
      messages: [
        {
          id: 'queue-1',
          timestamp: new Date(),
          attempts: 1,
          body: {
            id: 'event-1',
            type: 'example.created',
            payload: { message: 'hello' },
          },
          ack: validAck,
          retry,
        },
        {
          id: 'queue-2',
          timestamp: new Date(),
          attempts: 1,
          body: { unexpected: true },
          ack: invalidAck,
          retry,
        },
      ],
    } as unknown as MessageBatch<unknown>;

    await consumeExampleMessages(batch, env);

    expect(validAck).toHaveBeenCalledOnce();
    expect(invalidAck).toHaveBeenCalledOnce();
    expect(retry).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledOnce();
  });
});
