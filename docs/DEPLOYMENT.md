# Deployment

## Worker configuration

`wrangler.jsonc` is the source of truth for the Worker entrypoint, non-secret configuration, and
Worker name. This repository is configured to deploy a Worker named `cf-telegram-starter` from
`src/index.ts`.

Changing a Worker name creates or targets a different Cloudflare Worker on the next deployment.
Review the name before deploying.

## Deploy

```text
npx wrangler login
npx wrangler deploy --dry-run
npm run deploy
```

Use the current [Wrangler documentation](https://developers.cloudflare.com/workers/wrangler/) for
authentication and command details that may change.

## Secrets

Use Workers secrets for credentials and `.dev.vars` for local-only values. Do not put secrets in
`wrangler.jsonc`, source files, CI output, or committed environment files.

```text
npx wrangler secret put SECRET_NAME
npx wrangler secret delete SECRET_NAME
```

The generic starter does not require secrets. The optional Telegram example's secrets and webhook
lifecycle are documented in [Telegram](TELEGRAM.md). See Cloudflare's
[Workers secrets documentation](https://developers.cloudflare.com/workers/configuration/secrets/)
for current behavior.

## Optional platform resources

Cron Triggers and Queues are intentionally not configured by default. Add them only after defining
their retry, idempotency, and ownership expectations. Refer to the
[Cron Trigger documentation](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
and [Cloudflare Queues documentation](https://developers.cloudflare.com/queues/).

## Verification and rollback

After a real deployment, verify the intended Worker version and logs in the Cloudflare dashboard.
Use Cloudflare's deployment-management and rollback tooling when necessary. A rollback does not
undo external side effects or data migrations.
