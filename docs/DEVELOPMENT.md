# Development

## Prerequisites

- Node.js 22 or later
- npm 11 or later

Cloudflare authentication is not required for generic local development.

## Install and run

```text
npm ci
npm run dev
```

Wrangler prints the local Worker address when it starts. The generic routes and tests do not need
Telegram or any other optional integration secrets.

## Commands

| Command                 | Purpose                                                      |
| ----------------------- | ------------------------------------------------------------ |
| `npm run dev`           | Start the local Worker with scheduled-event testing enabled. |
| `npm run typecheck`     | Run strict TypeScript checking.                              |
| `npm run lint`          | Run ESLint.                                                  |
| `npm run format`        | Apply Prettier formatting.                                   |
| `npm run format:check`  | Verify formatting.                                           |
| `npm test`              | Run tests once.                                              |
| `npm run test:coverage` | Run tests with coverage thresholds.                          |
| `npm run check`         | Run type checking, linting, formatting, and tests.           |
| `npm run types`         | Generate Cloudflare binding declarations when needed.        |

## Local secrets

Create an ignored `.dev.vars` file manually only when an optional integration needs local secrets.
Keep non-secret defaults in `wrangler.jsonc`; never add `.dev.vars` to version control.

The optional Telegram integration and its local testing expectations are documented in
[Telegram](TELEGRAM.md).

## Scheduled and queue examples

`npm run dev` enables Wrangler's local scheduled-event testing. Use the local trigger URL printed
by Wrangler to invoke the scheduled handler. The queue consumer is a wiring example; configure a
Cloudflare Queue only when a project needs it.

## Before opening a pull request

```text
npm run check
npm run test:coverage
```
