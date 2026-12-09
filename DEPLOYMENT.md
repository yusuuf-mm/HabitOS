# 🚀 HabitOS Production Deployment Guide

This guide explains how to run HabitOS with the unified production container on
any Docker host you control.

> **Status:** the managed target is Railway Free (backend), Vercel (frontend),
> and Supabase Postgres. Live deployment is blocked until the Railway workspace
> is switched from the expired Trial to the Free plan and Vercel is logged in.
> See [README.md](./README.md#-deployment) and
> [docs/adr/0004-hosting.md](./docs/adr/0004-hosting.md). The notes below are
> generic self-hosting instructions for the retained single-container image.

## Supabase Postgres option

A Supabase project can replace the `habitos-db-prod` container. The app still
uses its own JWT auth; Supabase Auth and `service_role` keys are not used.

Use **Project Settings → Database → Connection strings → Connect → Session
pooler** (port `5432`) and copy the exact host from that dialog. Put the real
values only in the ignored `.env.production` / backend env file:

```bash
DATABASE_URL=postgresql+asyncpg://postgres.<PROJECT-REF>:<URL-ENCODED-PASSWORD>@<POOLER-HOST>:5432/postgres
SUPABASE_URL=https://<PROJECT-REF>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
DATABASE_DISABLE_PREPARED_STATEMENTS=False
```

URL-encode the password (`@` → `%40`, `%` → `%25`, etc.). The migration env
escapes `%XX` internally, so the URL in the env file stays human-readable.
Only placeholders belong in `.env.example` / `backend/.env.example`.

For a fresh database, run migrations before starting the API:

```bash
cd backend
uv sync
uv run alembic upgrade head
uv run alembic check
uv run python scripts/seed_data.py   # destructive; fresh DB only
uv run python scripts/supabase_smoke.py
uv run python scripts/supabase_rls_check.py
```

`e6f7a8b9c0d1` enables RLS on every `public` table with no policies. Anon REST
reads return HTTP `200` and `[]`; the backend's owner connection still works
because `FORCE ROW LEVEL SECURITY` is off. Do not switch the app to the anon key
or add a policy in this deployment.

If you switch to the shared **transaction** pooler on port `6543`, set
`DATABASE_DISABLE_PREPARED_STATEMENTS=True` and re-run all verification steps.
That mode was not part of the recorded proof. See [docs/SUPABASE.md](./docs/SUPABASE.md)
for the new-machine procedure and secret-handling rules.

## 📋 Prerequisites

- Docker Engine 20.10+
- Docker Compose V2
- At least 2GB free RAM
- At least 10GB free disk space

## 🔧 Setup Instructions

### 1. Configure Environment Variables

Create a production environment file:

```bash
cp .env.production.template .env.production
```

Edit `.env.production` and set the following **critical** values:

```bash
# Generate secure random strings for these:
SECRET_KEY=<use: openssl rand -hex 32>
JWT_SECRET_KEY=<use: openssl rand -hex 32>
DB_PASSWORD=<strong-database-password>

# Update with your actual domain:
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 2. Build the Production Container

Build the unified container image:

```bash
docker build -f Dockerfile.production -t habitos-production:latest .
```

This will:
- Build the React frontend
- Package the FastAPI backend
- Configure Nginx and Supervisord
- Create a single deployable image

**Build time**: Approximately 3-5 minutes depending on your machine.

### 3. Start the Production Stack

Using the production compose file:

```bash
docker-compose -f docker-compose.production.yml --env-file .env.production up -d
```

This starts:
- `habitos-app-prod`: The unified web application container
- `habitos-db-prod`: PostgreSQL database

### 4. Run Database Migrations

Initialize the database schema:

```bash
docker-compose -f docker-compose.production.yml exec app alembic upgrade head
```

> [!IMPORTANT]
> If you have just pulled new code (including new migration files), you MUST rebuild the container first:
> `docker-compose -f docker-compose.production.yml build app`


### 5. (Optional) Seed the Database

If you want to populate with sample data:

```bash
docker-compose -f docker-compose.production.yml exec app python scripts/seed_data.py
```

### 6. Verify Deployment

Check that all services are running:

```bash
docker-compose -f docker-compose.production.yml ps
```

All services should show status `Up`.

Test the application:

```bash
# Test frontend
curl -I http://localhost:80

# Test backend API
curl http://localhost:80/api/health
```

Open your browser to `http://localhost:80` (or your configured domain).

## 📊 Monitoring

### View Container Logs

All services:
```bash
docker-compose -f docker-compose.production.yml logs -f
```

Just the app container:
```bash
docker-compose -f docker-compose.production.yml logs -f app
```

Nginx logs specifically:
```bash
docker-compose -f docker-compose.production.yml exec app tail -f /var/log/supervisor/nginx.out.log
```

Backend logs specifically:
```bash
docker-compose -f docker-compose.production.yml exec app tail -f /var/log/supervisor/uvicorn.out.log
```

### Check Resource Usage

```bash
docker stats
```

## 🔄 Updates and Maintenance

### Update the Application

1. Pull latest code
2. Rebuild the container:
   ```bash
   docker-compose -f docker-compose.production.yml build app
   ```
3. Restart services:
   ```bash
   docker-compose -f docker-compose.production.yml up -d
   ```
4. Run any new migrations:
   ```bash
   docker-compose -f docker-compose.production.yml exec app alembic upgrade head
   ```

### Backup Database

```bash
docker-compose -f docker-compose.production.yml exec postgres pg_dump -U habituser habitdb > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore Database

```bash
cat backup_file.sql | docker-compose -f docker-compose.production.yml exec -T postgres psql -U habituser habitdb
```

## 🛑 Stopping the Application

```bash
docker-compose -f docker-compose.production.yml down
```

To also remove volumes (⚠️ this deletes all data):
```bash
docker-compose -f docker-compose.production.yml down -v
```

## 🌐 Production Deployment Notes

### Using a Reverse Proxy (Recommended)

For production with HTTPS, place the HabitOS container behind a reverse proxy like:
- **Nginx** on the host
- **Caddy** (automatic HTTPS)
- **Traefik**

Example Nginx configuration snippet:

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Scaling Considerations

The current setup uses:
- 2 Uvicorn workers for the backend
- Single Nginx instance

For higher traffic:
1. Increase Uvicorn workers in `supervisord.conf`
2. Consider using Docker Swarm or Kubernetes for horizontal scaling
3. Set up database connection pooling

### Week planning request timeout

`POST /api/v1/optimization/week/preview` and `POST /api/v1/optimization/week/apply`
solve up to seven days in one request. The browser gives those two endpoints a
90-second client timeout; all other API calls keep the 30-second default. The
dialog says `Planning N days...` while the request is in flight and does not
show a fake progress bar.

**Host limit risk:** a reverse proxy, load balancer or serverless host may end
the request earlier than 90 seconds. A preview timeout leaves no writes; an
apply timeout is less certain because the server may have committed before the
client gave up. Refresh the week before retrying an apply, and watch the backend
logs for the run ids. Raise the host/proxy timeout to at least 90 seconds if
these endpoints are exposed; a lower limit will cut off a legitimate solve.

**Follow-up:** move week preview/apply to a background job with a job id and
polling, so a browser or proxy disconnect cannot abandon a running solve and the
UI can report real per-day progress. Until that exists, the synchronous path is
the supported one and the 90-second ceiling is a deliberate limit, not a
guarantee that every week completes.

### Security Hardening

- [ ] Change all default passwords
- [ ] Use strong SECRET_KEY and JWT_SECRET_KEY
- [ ] Configure firewall rules (only expose port 80/443)
- [ ] Regular security updates for base images
- [ ] Enable PostgreSQL SSL connections
- [ ] Consider removing `/docs` endpoint in production (edit `nginx.production.conf`)

## 🐛 Troubleshooting

### Container won't start

Check logs:
```bash
docker-compose -f docker-compose.production.yml logs app
```

### Frontend loads but API fails

1. Check if Uvicorn is running:
   ```bash
   docker-compose -f docker-compose.production.yml exec app supervisorctl status
   ```

2. Verify database connection:
   ```bash
   docker-compose -f docker-compose.production.yml exec app python -c "from app.core.database import engine; print('DB OK')"
   ```

### Permission errors

Ensure proper ownership:
```bash
docker-compose -f docker-compose.production.yml exec app chown -R www-data:www-data /var/www/html
```

## 📞 Support

For issues and support, please check:
- [GitHub Issues](https://github.com/yusuuf-mm/HabitOS/issues)
- Documentation in `/docs`
