# Optional Telegram webhook example

This repository remains a general-purpose Cloudflare Workers starter. The Telegram bot is a small
opt-in example under `src/examples/telegram-bot/`; generic routes, tests, and deployment do not
require Telegram configuration.

## What the example does

- Replies to `/start` with a short welcome message.
- Echoes ordinary text messages.
- Ignores unsupported updates safely.
- Verifies `X-Telegram-Bot-Api-Secret-Token`.
- Uses native `fetch` with the Telegram Bot API; no SDK or runtime dependency is added.

Before configuration, `POST /webhooks/telegram` returns `TELEGRAM_BOT_NOT_CONFIGURED` with HTTP 503. Other application routes are unaffected.

## Prerequisites

- A bot token from [BotFather](https://t.me/BotFather).
- A public HTTPS endpoint after deployment.
- A random webhook secret shared only between Telegram and the Worker.

## Request flow

```mermaid
sequenceDiagram
  participant T as Telegram
  participant W as Cloudflare Worker
  participant A as Telegram Bot API
  T->>W: POST update + secret header
  W->>W: Verify secret and read text message
  alt Supported text
    W->>A: sendMessage
    A-->>W: API result
  end
  W-->>T: JSON acknowledgement
```

## Configure secrets

Store the optional values as Cloudflare Workers secrets. Wrangler prompts for each value, so they
do not need to appear in a command line or source file.

```text
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
```

For local development, create an ignored `.dev.vars` file manually and add the same two names.
Do not commit that file. `.dev.vars.example` contains names only, not values.

Use a cryptographically random secret. Telegram limits `secret_token` characters; a random
alphanumeric token is a practical choice. Consult the
[Telegram Bot API reference](https://core.telegram.org/bots/api#setwebhook) for current limits.

## Register and inspect a webhook

Deploy the Worker before registering the webhook:

```text
npx wrangler deploy --dry-run
npm run deploy
```

Call Telegram's [`setWebhook`](https://core.telegram.org/bots/api#setwebhook) method with the
deployed Worker URL plus `/webhooks/telegram` and the same `secret_token` stored in the Worker.
Use [`getWebhookInfo`](https://core.telegram.org/bots/api#getwebhookinfo) to inspect the configured
URL, pending updates, and the most recent delivery error.

For an HTTP client, the `setWebhook` request body has this shape:

```json
{
  "url": "deployed Worker URL followed by /webhooks/telegram",
  "secret_token": "the configured webhook secret"
}
```

Keep the bot token and webhook secret out of request history, logs, source control, and issue
reports.

## Local testing

The generic test suite does not need Telegram secrets. The Telegram example tests mock `fetch` and
cover configuration absence, secret rejection, `/start`, text echo, unsupported updates, and API
failure.

To manually test the real integration locally, provide both values in `.dev.vars`, start
`npm run dev`, and use an HTTP client to send a JSON Telegram update with the matching
`X-Telegram-Bot-Api-Secret-Token` header. Use only a chat where sending a reply is intended.

## Security and delivery expectations

- Never log the bot token, webhook secret, authorization headers, or raw Telegram update.
- Validate the webhook secret before parsing the request body.
- Webhook JSON bodies over 1 MiB return `PAYLOAD_TOO_LARGE` (HTTP 413) before parsing or calling Telegram.
- Telegram webhook delivery is at least once. A timeout or lost acknowledgement can duplicate a
  reply until persistent update-id deduplication is added.
- The example bounds its direct Telegram API call with a timeout and does not start detached work.

## Troubleshooting and removal

Check `getWebhookInfo` for delivery errors, verify the deployed Worker name and URL, and confirm
the two secret values match the `setWebhook` configuration.

To remove the example from a derived project:

1. Call Telegram's [`deleteWebhook`](https://core.telegram.org/bots/api#deletewebhook) method.
2. Remove the route registration and `src/examples/telegram-bot/` directory.
3. Remove the optional secrets:

   ```text
   npx wrangler secret delete TELEGRAM_BOT_TOKEN
   npx wrangler secret delete TELEGRAM_WEBHOOK_SECRET
   ```
