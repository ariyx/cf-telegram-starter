# Serverless principles

## Stateless execution

A Worker isolate can be reused, replaced, or run concurrently. Do not treat module memory as
authoritative state for sessions, locks, progress, or cross-request coordination.

## Retries and duplicate delivery

HTTP clients, schedulers, queues, and external services can retry. Treat side effects as
at-least-once unless durable idempotency is enforced with a platform storage primitive.

Useful strategies include stable event IDs, uniqueness constraints, conditional writes, and
explicit state transitions. Logging an event ID does not make an operation idempotent.

## Bounded work

Bound request bodies, lists, external-call duration, retry count, and memory-heavy transforms.
Use timeouts for external APIs and avoid unbounded background work.

## Background and event work

Use `ExecutionContext.waitUntil()` only for short non-critical work tied to a request. Use Queues,
Cron Triggers, or Workflows when the platform needs to own delivery and retries.

Scheduled and queue handlers must tolerate duplicate and overlapping execution. The included
examples are intentionally side-effect free or wiring-only.

## Optional Telegram example

The Telegram webhook is an optional direct external API example. It validates a secret header,
awaits a bounded Telegram API call, and can send duplicate replies if Telegram retries after a
lost acknowledgment. It does not claim exactly-once delivery.

## Security and observability

Use Workers secrets for credentials. Do not log authorization headers, tokens, cookies, or raw
sensitive payloads. Include stable request or event identifiers in structured logs.

## References

- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Workers best practices](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/)
- [Cloudflare Queues](https://developers.cloudflare.com/queues/)
- [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
- [Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
