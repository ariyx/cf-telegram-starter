# Security policy

## Supported versions

Until version 1.0, security fixes are applied to the latest revision of the default branch.
Older tags may not receive patches.

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Use GitHub private vulnerability reporting
when it is enabled for the repository. Otherwise, contact the repository maintainer through the
private security contact listed on the repository profile.

Include the affected revision, impact, realistic attack scenario, reproduction details, and any
known mitigation. Maintainers should acknowledge complete reports promptly and coordinate disclosure
after a fix is available.

## Security expectations

- Never commit `.dev.vars`, credentials, API tokens, or production payloads.
- Use least-privilege Cloudflare and CI credentials.
- Validate untrusted input before expensive processing.
- Do not log authorization headers, cookies, tokens, or unnecessary personal data.
- Treat webhooks, queues, and schedules as retryable and potentially duplicated.
- Use durable coordination or atomic operations for concurrent state changes.
- Review dependency and lockfile changes carefully.
- Implement provider-specific webhook verification and idempotency before relying on them in production.

The optional Telegram example verifies its configured secret header but does not provide persistent
idempotency. Applications with stronger security, authentication, authorization, rate limiting, or
data-protection requirements must add and test those controls.
