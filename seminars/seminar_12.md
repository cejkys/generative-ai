# XII. Operations, security, and DevOps: hardening what you built

Your app runs -- but "running" is not the same as "operable". This seminar turns it into something you can trust in production: **structured logging**, **error monitoring and alerts**, a real **test and vulnerability-scanning** suite, a **security analysis** (swept with the fast **Fable** model), **maintenance scripts**, a **CI/CD pipeline** from GitHub to your VPS, and **documentation**. Every step is a prompt you paste into **Claude Code**, which reads your `CLAUDE.md` files, **analyses the current state first**, and makes small, auditable changes -- writing what it did to a `report.md`.

> Prerequisites:
> - Your app deployed at `https://<surname>.aibr.cz` ([seminar 5](seminar_5.md) / [seminar 6](seminar_6.md)): one repository with `frontend/` and `backend/`, Docker containers behind Traefik on the course VPS.
> - **Claude Code** installed and authenticated, connected to the server over VS Code Remote-SSH ([seminar 3](seminar_3.md)).
> - Your project's **`CLAUDE.md` files** (root, `frontend/`, `backend/`, and the home `~/CLAUDE.md`) -- they steer every prompt below.

By the end you will have:

- **Structured JSON logging** across frontend and backend, with request IDs and secret redaction.
- **Error monitoring** (Sentry or a lighter alternative) wired to your app, with alerts that reach a channel you actually read.
- **Unit, e2e, and vulnerability tests** that run in CI and block a broken deploy.
- A **security `report.md`** produced by a Fable-driven sweep, with findings ranked by severity.
- **Backup and maintenance scripts**, a **GitHub → VPS deploy pipeline**, and refreshed **README / API docs / runbook**.

---

## 1) Quick check

Connect to the server over Remote-SSH and confirm the ground is in place:

```bash
cd ~/<repo>
claude --version
docker ps                            # traefik + your app containers running
curl -I https://<surname>.aibr.cz    # HTTP/2 200 over HTTPS
ls CLAUDE.md frontend/CLAUDE.md backend/CLAUDE.md   # context files present
```

> If the app is not deployed, finish [seminar 5](seminar_5.md) first. This seminar hardens a working app; it does not build one.

---

## 2) How this seminar works

Each section below is one prompt for Claude Code. They share a discipline worth stating once:

- **Analyse before changing.** Some logging, tests, or CI may already exist. Every prompt tells the agent to read the current state first and *not* blindly overwrite working setup.
- **Small, auditable changes.** Prefer minimal diffs over big rewrites, and never touch production config without a backup.
- **Everything lands in `report.md`.** Each task records what it found, what it changed, and what risks remain -- so you (and the next agent) have a trail.
- **One repo, layered context.** Unlike a two-repo setup, your `frontend/` and `backend/` live in one repository. Claude Code loads the root `CLAUDE.md` plus the nested `frontend/CLAUDE.md` / `backend/CLAUDE.md` automatically, and `~/CLAUDE.md` holds the server/deployment notes.

> **Mind the course VPS.** It is small (~2 vCPU, ~3.7 GB RAM -- see [seminar 7](seminar_7.md)) and already runs your app, n8n, and maybe more. Heavy self-hosted tooling (a full Sentry, Grafana stack) can starve it. Where a step could, the prompt is told to prefer a hosted free tier or a lighter tool and to stop and report if resources are too tight.

---

## 3) Structured logging

Logging is your first diagnostic layer: what happened, when, to which request and user, and in which part of the system. Production logging is not `console.log()` -- it is **structured** (machine-readable JSON), **levelled**, **correlated** (a request ID threaded through), and **safe** (no secrets or personal data).

| Area | Recommendation |
|---|---|
| Format | JSON in production, pretty output in dev |
| Levels | `trace`, `debug`, `info`, `warn`, `error`, `fatal`, gated by `LOG_LEVEL` |
| Sensitive data | Mask `Authorization`, cookies, passwords, tokens, API keys, personal data |
| Correlation | A `requestId` per request, echoed to the response and downstream calls |
| Retention | Docker log rotation (`max-size`, `max-file`) plus app-level limits |

In Claude Code, in your repository:

```text
Read CLAUDE.md, backend/CLAUDE.md, frontend/CLAUDE.md. Set up production-grade
structured logging across the whole app.

1. Detect the frontend and backend stack, build/deploy, and any existing logging.
   If logging already exists, evaluate it against best practice and make minimal
   safe improvements -- do not duplicate it.
2. Backend: structured JSON logging via a standard library for the stack (Node:
   pino or winston, + pino-http for requests; Python: structlog/loguru or stdlib
   logging with a JSON formatter). Levels gated by LOG_LEVEL.
3. Add a requestId/correlationId to every HTTP request, echo it in the response
   header, and include it in all related logs.
4. Redact sensitive values everywhere: Authorization, Cookie/Set-Cookie,
   passwords, tokens, API keys, refresh tokens, session IDs, personal data. Do
   not log full request/response bodies unless redacted.
5. Log key events: startup, non-secret config, errors/exceptions, HTTP requests,
   slow requests, failed logins, security-relevant events.
6. Set a sensible Docker logging driver with rotation (max-size, max-file) if it
   fits the current deployment.
7. Add tests for the requestId middleware, redaction, and error logging. Run the
   test suite and build; fix or document failures.
8. Document log levels, env vars, format, and troubleshooting in the README (or
   docs/operations.md). Summarise everything in report.md.

Never commit secrets. Do not change production config without a backup. Prefer
small, auditable changes.
```

---

## 4) Monitoring and error tracking

Logs answer *"what happened?"*. **Monitoring** answers *"is something wrong right now, and who do we tell?"* The default here is **Sentry** (error tracking, performance, release tracking, source maps, alerts), but on the small course VPS a **hosted free tier** or a lighter tool is often the smarter call.

| Tool | Good for | Watch out |
|---|---|---|
| **Sentry (SaaS free tier)** | error + performance tracking with almost no server load | data leaves your VPS; free-tier quotas |
| **Sentry (self-hosted)** | full control, data stays on your server | heavy -- many containers; can starve a small VPS |
| **GlitchTip** | Sentry-compatible, much lighter self-host | fewer features than Sentry |
| **Uptime Kuma** | simple self-hosted uptime/endpoint checks | not an error tracker |
| **Grafana + Prometheus / Loki** | metrics, dashboards, centralised logs | more moving parts; add only when you need depth |

> **Pragmatic combo for this VPS:** hosted **Sentry free tier** (or **GlitchTip** if you must self-host) for errors, **Uptime Kuma** for availability, and the Docker log rotation from section 3. Add Grafana/Prometheus only when you genuinely need deeper observability.

First, stand up monitoring. In Claude Code:

```text
Read CLAUDE.md and ~/CLAUDE.md. Set up error/performance monitoring for this app.

1. Map the server: docker compose projects, Traefik config, networks, domains,
   and free CPU/RAM/disk. Check whether monitoring already runs -- if so,
   document it and do not duplicate.
2. Choose the approach by resources: default to hosted Sentry (free tier, no
   server load). Only self-host (Sentry or the lighter GlitchTip) if there is
   clearly enough RAM/disk; if not, STOP and recommend the hosted option in
   report.md with the numbers.
3. If self-hosting: put it in its own directory (e.g. ~/sentry), join the
   existing Traefik network, route HTTPS at sentry.<surname>.aibr.cz via the same
   Let's Encrypt resolver, use named volumes, keep secrets in a server .env
   outside Git, and add healthchecks + log limits.
4. Also deploy Uptime Kuma (small) to watch the app's public health endpoints,
   unless something equivalent already exists.
5. Verify over HTTPS, then record in report.md and ~/CLAUDE.md: what runs where,
   the Traefik wiring, env vars needed, and how to restart/update/back it up.

Do not expose anything without HTTPS. Never commit secrets. Do not overwrite
Traefik config without a backup.
```

Then wire the SDK, releases, and alerts into the app:

```text
Read the CLAUDE.md files. Integrate the monitoring SDK into frontend and backend
and connect it to logging, releases, and alerts.

1. Add the SDK to backend (catch unhandled exceptions, HTTP errors, key domain
   errors) and frontend (runtime errors, unhandled rejections, route context).
2. Configure via env: SENTRY_DSN, SENTRY_ENVIRONMENT, SENTRY_RELEASE,
   SENTRY_TRACES_SAMPLE_RATE. The app MUST start fine with the DSN unset.
3. Link logging and monitoring: put requestId/correlationId into the event scope
   so a monitoring issue can be traced back to the request logs.
4. Redact sensitive data before it is sent (Authorization, cookies, passwords,
   tokens, session and personal data).
5. Upload frontend source maps on the production build; keep them non-public.
6. Set SENTRY_RELEASE from the Git commit SHA in both apps.
7. Propose alert rules: new production error, critical backend error, elevated
   error rate, repeat error after a release, slow-endpoint threshold. Route them
   to a channel with a clear owner (email / Slack / Telegram / webhook) -- never
   commit tokens.
8. Run tests and build. Record integration, env vars, alert rules, and residual
   risks in report.md.

Alerts must not spam -- set sensible thresholds and dedup. It must all work
through the Docker/Traefik deployment.
```

---

## 5) Tests: unit, e2e, and vulnerability scans

Tests protect the project from regressions; vulnerability scans protect it from known-bad dependencies and misconfigured infrastructure. A healthy minimum:

```text
<repo>/
├── frontend/
│   ├── tests/{unit,e2e}/
│   └── playwright.config.*
├── backend/
│   └── tests/{unit,integration,security}/
├── infrastructure/checkov/
├── .github/workflows/{test.yml,deploy.yml}
└── report.md
```

| Area | Tools | Purpose |
|---|---|---|
| Frontend unit | Vitest / Jest + Testing Library | components, hooks, utils |
| Backend unit | Vitest / Jest / pytest | domain logic, validation, error handling |
| Backend integration | Supertest / pytest + client / testcontainers | endpoints, DB, auth |
| E2E | Playwright / Cypress | real user flows in a browser |
| Dependencies | `npm/pnpm audit`, `pip-audit`, `osv-scanner` | vulnerable packages |
| Containers | Trivy / Grype | vulnerable images and base layers |
| SAST | Semgrep | insecure code patterns |
| Secrets | gitleaks / trufflehog | secrets committed by accident |
| IaC | Checkov | Dockerfile, compose, IaC misconfig |

In Claude Code:

```text
Read the CLAUDE.md files. Set up (or complete) a test + vulnerability-scan suite
that runs in CI and blocks a broken deploy.

1. Analyse the current state: existing test frameworks, package scripts, CI
   workflows, Dockerfile/compose. Keep working tests; unify structure, don't
   rewrite without reason.
2. Frontend: a unit runner (Vitest/Jest) with smoke tests for key components, and
   Playwright e2e smoke tests. Add a test script.
3. Backend: unit tests for domain/service logic and integration tests for API
   endpoints (use a test DB / testcontainers, never production data).
4. Vulnerability + IaC scanning: dependency audit for the stack (npm/pnpm audit,
   pip-audit, or osv-scanner), Trivy or Grype for images, Semgrep for SAST,
   gitleaks for secrets, and Checkov over Dockerfile/compose. For false
   positives, add a documented per-rule exception -- never a blanket disable.
5. Unified commands: test:unit, test:integration, test:e2e, test:security,
   test:all.
6. Add/extend .github/workflows/test.yml so push/PR runs: install, lint, unit,
   integration, e2e smoke, dependency + image scan, Semgrep, gitleaks, Checkov,
   and the Docker build. A failing critical check must block deploy.
7. If there is no health endpoint, add a safe /health (no sensitive info).
8. Run everything, fix failures, and record before/after state, tools added,
   commands, results, and open issues in report.md.

Tests must be deterministic. No production DB in tests. No secrets in the repo.
```

---

## 6) Security analysis (swept with Fable)

A security analysis hunts for weak spots in the app, its infrastructure, and its operation -- not only CVEs in dependencies, but bad auth, CORS, cookies, missing rate limits, absent headers, leaked secrets, over-broad DB rights, and an unsafe deploy. The output is a `report.md` with findings ranked **Critical / High / Medium / Low / Info**.

Areas to cover: authentication/authorization and sessions; CORS, CSRF, cookies, security headers; input validation, SQL/NoSQL/command injection, path traversal; rate limiting on auth endpoints; secrets in the repo/env/images/history; DB rights, backups, network exposure; Docker (root user, ports, volumes, isolation); Traefik (public routes, HTTPS/HSTS, exposed admin/dashboards); dependency CVEs and supply-chain risk.

> **Use Fable for the sweep.** In Claude Code, run `/model` and pick **`claude-fable-5`** (Fable 5) -- a fast model well-suited to scanning a large codebase broadly and cheaply. Do the wide first pass with Fable to surface candidates, then switch back to a stronger model (`/model` → Opus) to **confirm** each finding and write fixes. Cheap-broad-then-strong-confirm keeps cost down without trusting a single pass.

> **Also use the built-in review.** For ongoing work, Claude Code's `/security-review` audits the pending diff on your branch -- run it before merging. The full sweep below is the periodic deep pass; `/security-review` is the per-change guard.

With Fable selected, in Claude Code:

```text
Read the CLAUDE.md files. Perform a security analysis of the app and write every
finding to report.md. Prefer static analysis and configuration review; do NOT run
aggressive penetration tests against production.

1. Map the architecture: frontend, backend, database, external services, Docker
   containers, Traefik routing, env vars (without printing any secret values).
2. Auth & sessions: login/logout, token/session handling, refresh tokens, roles,
   protection of admin endpoints.
3. HTTP layer: CORS, CSRF, cookie flags (HttpOnly/Secure/SameSite), CSP, HSTS,
   frame-ancestors/X-Frame-Options, rate limiting.
4. Input & DB: SQL/NoSQL injection, ORM query patterns, request validation, file
   upload, path traversal, command injection.
5. Secrets: .env files, Git history (safe methods only), Docker build args, CI
   secrets, logs/reports.
6. Run scanners for the stack: dependency audit (npm/pnpm audit, pip-audit,
   osv-scanner), Trivy/Grype for images, Semgrep for SAST, gitleaks for secrets,
   Checkov for Dockerfile/compose.
7. Docker & server: containers running as root, open ports, volumes, network
   isolation, restart policy, healthchecks, log rotation.
8. Traefik: public routes, HTTPS, middleware, dashboard exposure, basic auth,
   accidentally exposed internal services.
9. Write report.md with: Executive summary, Scope, Architecture overview,
   Findings table, Detailed findings, Recommended fixes, Immediate actions,
   Residual risks. Each finding: id, severity (Critical/High/Medium/Low/Info),
   affected component, description, impact, evidence (no secrets), recommended
   remediation, status (open/fixed/accepted).
10. For any Critical, propose an immediate mitigation. Do not make destructive
    changes without a clear reason and a backup.

Never print secrets into the report. Back every conclusion with concrete code,
config, or tool output. When you have fixed something, re-run tests and mark it
fixed.
```

---

## 7) Maintenance scripts

Maintenance scripts automate the boring, easy-to-forget operational chores -- database backups, log/temp cleanup, disk checks, health checks -- so provisioning debt does not pile up silently. Not every app needs many; decide from what it actually stores and how fast the disk grows.

| Script | Purpose | Note |
|---|---|---|
| `backup-db.sh` | timestamped DB dump | needs retention + ideally an offsite copy |
| `restore-db.sh` | safe restore from a backup | must never overwrite prod without confirmation |
| `cleanup-old-logs.sh` | prune old logs | prefer Docker log rotation where possible |
| `check-disk-space.sh` | warn on low disk | can trigger an email/webhook |
| `healthcheck.sh` | ping frontend/backend endpoints | good for cron or external monitoring |

In Claude Code:

```text
Read CLAUDE.md and ~/CLAUDE.md. Decide which maintenance scripts this app really
needs, then implement, document, and schedule the useful ones. Do not add
automation for its own sake.

1. Assess needs: database type and data volume, uploads, cache, logs, temp files,
   background jobs, existing backups. Check the server: disk usage, Docker
   volumes, log sizes, existing cron/systemd timers, backup dirs.
2. At minimum weigh: DB backups + retention, a restore script, disk-space check,
   healthcheck, temp cleanup, image updates.
3. Implement safely: bash strict mode (set -euo pipefail), safe env loading, no
   secrets in code, progress logging, idempotence, a dry-run mode where sensible.
4. The backup script must make a verified timestamped dump, enforce retention,
   never overwrite older backups, optionally compress, and document the restore
   path.
5. Schedule via cron or systemd timers (match the server's style; document the
   choice). Capture each run's log, exit code, and an optional failure alert.
6. Test safely: run a restore only against a test DB or a local copy, never
   destructively against production.
7. Record scripts, locations, how to run them, how to check results, and the
   restore procedure in report.md and docs/operations.md.

No script may delete production data without explicit protection. No production
container update without a rollback plan.
```

---

## 8) DevOps: CI/CD from GitHub to your VPS

In [seminar 5](seminar_5.md) you deployed by pushing *from* the server -- fine for the course, wrong for real life. The mature shape: a developer pushes to GitHub, **GitHub Actions** runs lint, tests, and security scans, and only if everything passes does a **deploy job** ship to the VPS. Reproducible, auditable, rollback-able.

The target flow:

1. Change locally → push a branch / open a PR.
2. Actions runs lint, tests, vulnerability scans, and build.
3. On merge to the main branch, a deploy job runs.
4. It connects to the VPS (SSH or a self-hosted runner), pulls the new version, builds/pulls images, runs migrations, restarts containers, and checks health.
5. On failure it stops -- and ideally rolls back.

GitHub settings to set: branch protection on main, required passing checks, secrets in **Actions Secrets** (never the repo), a restricted deploy key, separate staging/production, and a GitHub Environment with manual approval if the project is critical.

In Claude Code:

```text
Read the CLAUDE.md files. Set up CI/CD so a push runs checks and, on success,
safely deploys to the VPS.

1. Map the current state: Git remote, branch strategy, existing workflows,
   Dockerfile/compose, deploy scripts, .env/secrets, and how deploys happen now.
2. Create/extend .github/workflows/test.yml: checkout, setup runtime, cache deps,
   install, lint, unit + integration + e2e smoke, vulnerability + Checkov scans,
   Docker build.
3. Create/extend .github/workflows/deploy.yml: run ONLY after tests pass and only
   from the main branch; use GitHub Secrets (SSH_HOST, SSH_USER, SSH_PRIVATE_KEY,
   DEPLOY_PATH, plus runtime secrets); never leak secrets to logs; deploy over SSH
   or a self-hosted runner (pick the safer option for this server).
4. On the server, add a safe deploy script: fetch the target ref, build/pull
   images, run migrations idempotently, docker compose up -d, healthcheck
   frontend + backend, and roll back (or at least stop) on failure.
5. Add .env.example documenting every variable; production .env stays out of Git.
6. Set SENTRY_RELEASE / image tag from the Git SHA. Recommend branch protection:
   require PRs, require status checks, block force-push.
7. Confirm deploy does NOT run when tests fail; run a healthcheck after deploy.
8. Record the flow, workflow files, required GitHub Secrets, server steps, and
   the rollback procedure in report.md.

Never commit SSH keys, tokens, or a real .env. The deploy user needs only minimal
privileges. Production deploys must be auditable from the Actions logs.
```

> **One repo, one pipeline.** Because `frontend/` and `backend/` share a repository, a single pair of workflows covers both -- build and test each folder, deploy them together. (A two-repo project would need to decide between per-repo workflows and an orchestration repo.)

---

## 9) Kubernetes: why it is not here

**Kubernetes** orchestrates containers across many servers: scheduling, self-healing, scaling, rolling updates, service discovery, secrets, load balancing. For a handful of containers on one VPS it is usually *overkill* -- it adds a cluster, networking, storage, an ingress controller, RBAC, and upgrades to babysit, for little real benefit. That is why this seminar has **no Kubernetes prompt**: Docker Compose + Traefik + good CI/CD is simpler and more robust at this scale.

The vocabulary, mapped to what you already run:

| Kubernetes term | Meaning | Your Docker Compose equivalent |
|---|---|---|
| Cluster | group of servers running workloads | one (or a few) VPS, no central orchestration |
| Node | one server in the cluster | your VPS |
| Pod | smallest run unit (a container or tight group) | one service container in compose |
| Deployment | desired replicas + update strategy | `docker compose up -d` + restart logic |
| Service | stable network endpoint over pods | Docker network alias / service name |
| Ingress | HTTP(S) routing from the internet | Traefik labels and routers |
| ConfigMap / Secret | non-secret config / sensitive values | `.env` files, Docker/GitHub secrets |
| Horizontal Pod Autoscaler | auto-scale replicas by metrics | usually manual, or not at all |

Kubernetes starts to pay off with multiple servers, high availability, real horizontal scaling, many services and environments, and DevOps capacity to run a cluster. Until then, stay on Compose.

---

## 10) Documentation

Documentation is operational insurance: it cuts bus-factor, speeds onboarding and debugging, and gives both people and AI agents the context to avoid destructive or duplicate changes. It should be current, structured, and -- ideally -- partly generated from code so it does not drift.

| Document | Contents | Tools |
|---|---|---|
| **README.md** | purpose, stack, local run, tests, build, env vars, deploy | Markdown, markdownlint |
| **API docs** | endpoints, request/response schemas, auth, errors, examples | OpenAPI/Swagger, Scalar, Redoc, FastAPI/NestJS docs |
| **Architecture** | components, data flows, containers, DB, trust boundaries | Mermaid, C4 |
| **Runbook** (`docs/operations.md`) | deploy, rollback, backup/restore, monitoring, incidents | Markdown, MkDocs |
| **Database** | schema, migrations, relations, retention | Mermaid ER, SchemaSpy, ORM introspection |

In Claude Code:

```text
Read the CLAUDE.md files. Audit the docs, improve the README to best practice,
and produce mostly auto-generated docs -- especially the backend API.

1. Map current docs: README (root and/or per app), the CLAUDE.md files, docs/,
   any OpenAPI/Swagger, deploy docs, env examples, test and security notes. Keep
   useful docs; find what is stale, duplicated, or missing.
2. Improve the README: short purpose, stack, frontend/backend/DB architecture,
   local run, an env-var table (safe placeholders, no secrets), test/lint/build/
   security-scan commands, Docker run, deploy (or link to the runbook), and
   troubleshooting. Keep it a signpost, not a dump.
3. Create docs/operations.md (runbook): where it runs, deploy, restart, rollback,
   where logs are, monitoring/alerts, backup/restore, maintenance scripts, and
   what to do in an incident.
4. Create docs/architecture.md: components, data flows, external services, DB,
   Docker/Traefik topology, a Mermaid diagram, and trust boundaries.
5. Generate backend API docs from the stack (swagger-jsdoc / zod-to-openapi /
   @nestjs/swagger / FastAPI's built-in OpenAPI / drf-spectacular). Prefer
   generating OpenAPI from validation schemas over hand-writing it. Export to
   docs/openapi.json (or .yaml). Public API docs must not reveal unprotected
   admin/internal endpoints.
6. Add scripts (docs:generate, docs:validate, docs:lint) and CI checks
   (markdownlint, OpenAPI validation).
7. Ensure no secrets, tokens, private keys, internal IPs, or personal data leak
   into any doc. Record before/after, tools added, and how to regenerate/validate
   in report.md.

Docs must match the real code, not an ideal. Prefer generation from code/schemas.
README is a signpost; operational detail lives in docs/operations.md.
```

---

## 11) Final operations checklist

You have basic operational hygiene when:

- [ ] Frontend and backend have structured logging; logs carry a `requestId` and never leak secrets.
- [ ] Error monitoring collects exceptions and performance; frontend source maps are uploaded safely; alerts have a channel and an owner.
- [ ] Unit, integration, e2e, and security scans run in CI; a failing critical check blocks the deploy.
- [ ] A Fable-driven security `report.md` exists, with findings ranked by severity and the criticals fixed or explicitly accepted.
- [ ] Database backups exist with a documented restore, and maintenance scripts are scheduled and safe.
- [ ] A GitHub → VPS pipeline deploys only after tests pass, with a documented rollback; no secrets are in the repo.
- [ ] Containers have healthchecks and a sane restart policy; Traefik exposes no internal service unprotected.
- [ ] README, API docs, and `docs/operations.md` match the running system.

> **The pragmatic ideal for a small-to-mid project:** Docker Compose, Traefik, hosted Sentry, basic uptime monitoring, tests in GitHub Actions, a safe deploy script, backups, and a clear incident runbook. Reach for Kubernetes only when that simple model provably hits its limits.

You have taken an app that merely *ran* and made it observable, tested, secured, backed up, continuously deployed, and documented -- the difference between a demo and something you can operate.
