import { handleRequest } from './app';
import { runScheduledJob } from './jobs/scheduled';
import { consumeExampleMessages } from './queues/example-consumer';
import type { AppEnv, ExampleQueueMessage } from './types';

export default {
  fetch(request, env, context): Promise<Response> {
    return handleRequest(request, env, context);
  },

  async scheduled(controller, env): Promise<void> {
    await runScheduledJob(controller, env);
  },

  async queue(batch, env): Promise<void> {
    await consumeExampleMessages(batch, env);
  },
} satisfies ExportedHandler<AppEnv, ExampleQueueMessage>;
