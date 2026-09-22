import { readConfig } from '../lib/env';
import type { AppEnv, RequestContext, RuntimeContext } from '../types';

export function createRequestContext(
  request: Request,
  env: AppEnv,
  runtime: RuntimeContext,
  requestId: string,
): RequestContext {
  return {
    request,
    env,
    runtime,
    requestId,
    config: readConfig(env),
  };
}
