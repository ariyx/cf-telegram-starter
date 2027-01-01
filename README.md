# cf-telegram-starter

A small, production-oriented Cloudflare Workers serverless starter built with TypeScript.
It provides an explicit HTTP application structure, safe defaults for serverless execution,
and a minimal optional Telegram webhook bot example.

This is not a Telegram Serverless runtime template. Telegram is one isolated webhook
integration example; the generic HTTP, scheduled-job, and queue examples work without it.

## Platform

- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- TypeScript
- Wrangler
- Native Web Platform APIs
- npm and Vitest

## Features

- Explicit `GET /`, `GET /health`, and `POST /api/example` routes
- JSON request validation, stable error codes, request IDs, and structured logging
- Strict TypeScript, ESLint, Prettier, Vitest, and coverage thresholds
- Scheduled-job and queue-consumer examples
- Optional Telegram webhook example using native `fetch` and the Telegram Bot API
- No runtime dependencies, database, framework, or provider abstraction

## Prerequisites

- Node.js 22 or later
- npm 11 or later
- A Cloudflare account only for deployment or Cloudflare resource configuration

## Quick start

```text
npm ci
npm run dev
```

The generic starter needs no local secrets. Wrangler prints the local address when the development
server starts.

## Tests and quality checks

```text
npm run check
npm run test:coverage
```

The example API accepts JSON request bodies up to 8 KiB and counts message length in Unicode code
points (maximum 200). Oversized bodies return `PAYLOAD_TOO_LARGE` (HTTP 413).

## Deployment

Authenticate with Cloudflare, review the generated deployment, then deploy:

```text
npx wrangler login
npx wrangler deploy --dry-run
npm run deploy
```

The Worker name is `cf-telegram-starter`, configured in `wrangler.jsonc`. See
[Deployment](docs/DEPLOYMENT.md) before deploying or enabling optional platform resources.

## Secrets

Production secrets belong in Cloudflare Workers secrets; local-only values belong in an ignored
`.dev.vars` file. The generic starter does not require secrets. The optional Telegram example needs
`TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET`; see [Telegram](docs/TELEGRAM.md).

```text
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
```

## Optional Telegram webhook example

`POST /webhooks/telegram` is registered as a discoverable example. With its two optional secrets
configured, it replies to `/start`, echoes ordinary text, verifies Telegram's webhook secret header,
and ignores unsupported updates safely. Without configuration, only this route returns a clear
`TELEGRAM_BOT_NOT_CONFIGURED` error; unrelated routes continue to work.

The example is deliberately small: it uses native `fetch`, has no database or persistent
idempotency store, and therefore has at-least-once delivery semantics. It is not a claim of
exactly-once processing.

## Repository tour

```text
src/
  app.ts                     HTTP lifecycle and error boundary
  routes/                    Generic HTTP routes and explicit router
  services/                  Generic business behavior
  middleware/                Request context and error mapping
  lib/                       Configuration, logging, HTTP, and request-ID primitives
  jobs/                      Scheduled-handler example
  queues/                    Queue-consumer example
  examples/telegram-bot/     Optional Telegram integration
test/
  examples/                  Optional example behavior tests
docs/                        Architecture and operational guides
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development](docs/DEVELOPMENT.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Serverless principles](docs/SERVERLESS.md)
- [Telegram optional integration](docs/TELEGRAM.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)

## Security

Do not commit credentials, `.dev.vars`, or production payloads. Validate input at transport
boundaries, avoid logging sensitive headers or request bodies, and treat external delivery as
retryable. See [SECURITY.md](SECURITY.md) for reporting and maintenance guidance.

## License

[MIT](LICENSE)
