# ADR 0004: Host HabitOS on Railway Free, Vercel, and Supabase

- **Status:** Accepted and deployed 2026-12-09. Live instances:
  frontend <https://habitos-psi-one.vercel.app> (Vercel project `habitos`),
  backend <https://backend-production-a103055f.up.railway.app> (Railway
  project `habitos-live`, service `backend`, Free plan), database Supabase
  project `HabitOS` via the shared session pooler. See `PHASE_REPORT.md`
  Phase 9 for the verification evidence and operational notes (Free project
  limit, Supabase pause/restore).
- **Date:** 2026-12-09
- **Supersedes:** the previous single-container managed-PaaS deployment.

## Context

HabitOS needs a public demo link that can be stood up without a credit card.
The application is split into:

- a FastAPI backend that runs a PuLP-based solver and needs a persistent
  Python process,
- a Vite/React single-page frontend,
- a managed PostgreSQL database already hosted on Supabase.

The backend cannot be reduced to short stateless functions without changing the
solver and its process pool. The frontend is a static build and can be served
from a CDN. The database already exists and uses Supabase's IPv4 shared session
pooler at `aws-0-us-east-1.pooler.supabase.com:5432`.

## Decision

### Backend: Railway Free, one Dockerfile

- Deploy `backend/Dockerfile` as a Dockerfile service on Railway Free.
- Run one Uvicorn worker, bind to the injected `$PORT`, and run as the non-root
  `appuser`.
- Set the Railway service root directory to `/backend` so the repository root
  still carries `railway.json` while the build context is the backend.
- Run `alembic upgrade head` as Railway's **pre-deploy command**, not from the
  container start command. A failed migration must stop the release instead of
  repeating on every restart.
- Use `/health` for Railway's health check. It returns immediately and does not
  touch the database. `/health/ready` (and the legacy `/api/health`) runs
  `SELECT 1` and returns `503` when the database is unavailable.
- Refuse to start in production when `DATABASE_URL`, `SECRET_KEY`,
  `NVIDIA_API_KEY`, or `CORS_ORIGINS` is missing or still a development default.
  Error messages name the missing variables but never print their values.
- Keep the existing model split unchanged:
  `[NVIDIA_MODEL_FAST, NVIDIA_MODEL_FAST, NVIDIA_MODEL_STRONG]`.

### Frontend: Vercel static SPA

- Build the Vite app on Vercel and serve `dist/`.
- Rewrite unknown paths to `index.html` so client-side routes survive a refresh.
- Set `VITE_API_URL` to the Railway origin (not `/api/v1`); the frontend adds
  `/api/v1` itself. A full URL ending in `/api/v1` is also accepted.
- On load, call `/health`. If the call is still pending after two seconds, show
  exactly: `Waking the server, this can take about 30 seconds`. Clear it as soon
  as `/health` answers. On failure, show a retry state. Do not show fake
  progress.

### Database: Supabase session pooler

- Keep `DATABASE_DISABLE_PREPARED_STATEMENTS=False` for the session pooler on
  port `5432`.
- Do not use Supabase Auth or a `service_role` key. HabitOS still issues its own
  JWTs.
- Do not run destructive seed scripts against the production database. The live
  demo account, if created, is explicitly throwaway and documented as such.

### CORS

- Allow only the exact Vercel origin(s) listed in `CORS_ORIGINS`.
- Strip trailing slashes at startup and reject `*` during configuration loading.
- Never enable wildcard CORS for the credentialed API.

## Consequences

- Railway Free has 1 project, 3 services, 0.5 GB RAM, and 1 vCPU per service.
  Services sleep after 5–10 minutes without outbound traffic. The first request
  after sleep can take roughly 30 seconds, which is why the wake-up UX exists.
- A single Uvicorn worker is required to stay inside the Free memory cap. The
  solver uses its own process pool.
- The Free plan supports one project. The workspace currently has older projects;
  they must be removed or one must be explicitly reused before a new project is
  created.
- Vercel and Railway are separate origins, so CORS must be updated to the actual
  Vercel domain after the frontend deployment and the backend redeployed.
- No custom domain, no always-on service, and no Railway background workers are
  part of this decision.
- Migrations are coupled to releases through the pre-deploy command. A release
  with a failing migration does not start.
- Secrets exist only in Railway/Vercel environment variables and local ignored
  env files. They must not appear in git, logs, screenshots, or pull requests.

## Alternatives considered

- **Railway Hobby:** always-on and larger, but it requires a payment card. The
  requirement is no card.
- **Single production container:** `Dockerfile.production` plus Nginx and
  Supervisord is retained for self-hosting but is not the managed hosting target.
- **Vercel serverless backend:** rejected because the solver and its process pool
  need a persistent process, and long solves are a poor fit for short function
  timeouts.
- **Other free PaaS backends:** possible fallbacks, but the requested target is
  Railway Free. Switching hosts would require a new ADR and fresh live evidence.

## References

- Railway pricing and Free plan: <https://railway.com/pricing>
- Railway config-as-code: <https://docs.railway.com/reference/config-as-code>
- Railway serverless/sleep behavior: <https://docs.railway.com/deployments/serverless>
- Supabase connection modes: <https://supabase.com/docs/guides/database/connecting-to-postgres>
