# Roadmap

`cf-telegram-starter` evolves through small, verifiable improvements that preserve a readable
Cloudflare Workers core.

## Principles

- Prefer Cloudflare and Web Platform primitives over custom frameworks.
- Keep handlers stateless and operations safe under retries.
- Keep generic core behavior independent from optional integrations.
- Avoid dependencies and provider abstractions without a present requirement.
- Keep examples small, focused, and removable.

## v0.1 — Foundation

Status: implemented.

- [x] Cloudflare Workers, TypeScript, Wrangler, npm, and Vitest
- [x] Explicit HTTP routing with generic health and validation examples
- [x] Centralized JSON errors, request IDs, and structured logging
- [x] Scheduled-job and queue-consumer examples
- [x] Strict type checking, linting, formatting, tests, coverage, and CI
- [x] Architecture, development, deployment, serverless, security, and contribution guidance

## v0.2 — Optional integration patterns

- [x] Isolated Telegram webhook example with secret verification and native `fetch`
- [x] Telegram example that does not make generic configuration mandatory
- [ ] Durable webhook idempotency example
- [ ] Queue-backed asynchronous webhook processing example
- [ ] Workers runtime integration-test example

## Future candidates

- Opt-in Cloudflare D1 or KV examples with clear storage trade-offs
- Deployment environments and rollback guidance
- Security-header and rate-limiting examples

## Non-goals

- Web framework
- ORM
- Dependency-injection framework
- Multi-cloud SDK
- Full SaaS boilerplate
