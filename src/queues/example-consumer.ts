import { readConfig } from '../lib/env';
import { logger } from '../lib/logger';
import type { AppEnv, ExampleQueueMessage } from '../types';

function isExampleMessage(value: unknown): value is ExampleQueueMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<ExampleQueueMessage>;
  return (
    typeof candidate.id === 'string' &&
    candidate.type === 'example.created' &&
    typeof candidate.payload?.message === 'string'
  );
}

export async function consumeExampleMessages(
  batch: MessageBatch<unknown>,
  env: AppEnv,
): Promise<void> {
  const config = readConfig(env);

  for (const message of batch.messages) {
    if (!isExampleMessage(message.body)) {
      logger.warn(
        'Discarding invalid queue message.',
        { queueMessageId: message.id },
        config.logLevel,
      );
      message.ack();
      continue;
    }

    try {
      // Make real side effects idempotent using message.body.id as the key.
      logger.info(
        'Processed queue message.',
        {
          queueMessageId: message.id,
          eventId: message.body.id,
          eventType: message.body.type,
        },
        config.logLevel,
      );
      message.ack();
    } catch (error) {
      logger.error(
        'Queue message processing failed.',
        {
          queueMessageId: message.id,
          error: error instanceof Error ? error.message : String(error),
        },
        config.logLevel,
      );
      message.retry();
    }
  }

  await Promise.resolve();
}
