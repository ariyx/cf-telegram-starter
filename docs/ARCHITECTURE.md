# Architecture

## Purpose

`cf-telegram-starter` is a readable Cloudflare Workers reference application. It favors explicit
functions and Web Platform APIs over framework conventions or generic abstractions.

## Request flow

```mermaid
flowchart LR
  A[Cloudflare fetch event] --> B[src/index.ts]
  B --> C[src/app.ts]
  C --> D[Request context and error boundary]
  D --> E[Explicit router]
  E --> F[Route handler]
  F --> G[Service or optional example]
  G --> H[JSON response with request ID]
```

Scheduled events enter through `src/index.ts` and delegate to `src/jobs/`. Queue events delegate
to `src/queues/`. Platform entrypoints do not contain business rules.

## Boundaries

- `src/index.ts`: Cloudflare module handlers only.
- `src/app.ts`: request lifecycle, logging, routing, and error normalization.
- `src/routes/`: generic HTTP transport concerns and exact route registration.
- `src/services/`: generic business behavior using ordinary values.
- `src/middleware/`: request context and centralized error handling.
- `src/lib/`: small shared primitives with clear ownership.
- `src/jobs/` and `src/queues/`: event-handler examples with their own retry semantics.
- `src/examples/`: isolated opt-in integrations that do not make generic routes require their configuration.

## Optional examples

The Telegram bot lives in `src/examples/telegram-bot/`. Its route is registered explicitly so it
can be discovered, while its types, API client, tests, and operations guide stay within the example
boundary. When its secrets are absent, only the Telegram route returns a configuration error.

Generic core modules must not depend on an example's behavior. An example may use generic library
primitives and types, but must not introduce a provider abstraction or a required runtime binding.

## HTTP contracts

Successful application responses use `data` and request metadata:

```json
{
  "data": {},
  "meta": { "requestId": "..." }
}
```

Expected failures use `AppError` and preserve a machine-readable code:

```json
{
  "error": {
    "code": "STABLE_MACHINE_CODE",
    "message": "Human-readable message"
  },
  "meta": { "requestId": "..." }
}
```

Unexpected failures are mapped to `INTERNAL_ERROR`; implementation details remain out of responses.

## Extending the starter

1. Put generic business behavior in a service.
2. Keep route handlers focused on HTTP parsing, validation, and response mapping.
3. Register exact paths in `src/routes/router.ts`.
4. Add behavior-focused tests and update public documentation.
5. Keep storage, retry, and concurrency semantics explicit before adding side effects.
