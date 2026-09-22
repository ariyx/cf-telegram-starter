# Contributing

Thanks for improving `cf-telegram-starter`. Contributions should preserve its small, explicit
Cloudflare Workers design and keep optional integrations isolated from the generic core.

## Local workflow

```text
npm ci
npm run dev
npm run check
npm run test:coverage
```

## Pull requests

Keep changes focused. Explain the problem, observable behavior, serverless retry or concurrency
implications, tests, documentation changes, and any dependency decision.

Discuss a new runtime dependency, architectural layer, or Cloudflare resource before implementing
it. Do not combine unrelated reformatting with functional changes.

## Style and maintenance

- Prefer functions, ordinary data, and native Web APIs.
- Validate at transport boundaries and use stable error codes for expected failures.
- Keep route handlers thin and side effects explicit.
- Do not log credentials, authorization headers, or raw sensitive payloads.
- Design external calls, scheduled work, and queue consumption for retries and duplicates.
- Keep optional examples self-contained and ensure generic routes work without their configuration.

See [Architecture](docs/ARCHITECTURE.md), [Serverless principles](docs/SERVERLESS.md), and
[Security](SECURITY.md) for the repository's operating constraints.
