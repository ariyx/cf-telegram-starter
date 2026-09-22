import { readConfig } from '../lib/env';
import { logger } from '../lib/logger';
import type { AppEnv } from '../types';

export async function runScheduledJob(controller: ScheduledController, env: AppEnv): Promise<void> {
  const config = readConfig(env);

  logger.info(
    'Scheduled job started.',
    {
      cron: controller.cron,
      scheduledTime: controller.scheduledTime,
      service: config.appName,
    },
    config.logLevel,
  );

  // Replace this with an idempotent operation. If the job writes data, use a
  // persistent idempotency key derived from the schedule and operation.
  await Promise.resolve();

  logger.info(
    'Scheduled job completed.',
    { cron: controller.cron, service: config.appName },
    config.logLevel,
  );
}
