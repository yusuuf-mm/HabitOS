# 🎯 HabitOS: Constraint-Based Daily Planner

<div align="center">

<!-- Dashboard Preview -->
<svg width="800" height="400" viewBox="0 0 800 400" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" rx="12" fill="#0A0A0A"/>
  <rect x="20" y="20" width="760" height="50" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <circle cx="48" cy="45" r="8" fill="#333333"/>
  <text x="68" y="49" font-family="monospace" font-size="13" fill="#666666">HabitOS</text>
  <rect x="200" y="32" width="120" height="26" rx="6" fill="#1A1A1A"/>
  <text x="215" y="49" font-family="monospace" font-size="10" fill="#444444">dashboard</text>
  <rect x="20" y="90" width="180" height="120" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <text x="36" y="120" font-family="monospace" font-size="10" fill="#555555">TOTAL BEHAVIORS</text>
  <text x="36" y="155" font-family="monospace" font-size="28" fill="#AAC8AA">12</text>
  <rect x="220" y="90" width="180" height="120" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <text x="236" y="120" font-family="monospace" font-size="10" fill="#555555">COMPLETION RATE</text>
  <text x="236" y="155" font-family="monospace" font-size="28" fill="#AAC8AA">87%</text>
  <rect x="420" y="90" width="180" height="120" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <text x="436" y="120" font-family="monospace" font-size="10" fill="#555555">STREAK</text>
  <text x="436" y="155" font-family="monospace" font-size="28" fill="#AA825A">14 days</text>
  <rect x="620" y="90" width="160" height="120" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <text x="636" y="120" font-family="monospace" font-size="10" fill="#555555">OPTIMIZATION</text>
  <text x="636" y="155" font-family="monospace" font-size="28" fill="#AAC8AA">23</text>
  <rect x="20" y="230" width="480" height="150" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <text x="36" y="260" font-family="monospace" font-size="10" fill="#555555">TODAY'S SCHEDULE</text>
  <rect x="36" y="275" width="100" height="32" rx="6" fill="#1A2A1A" stroke="#2A3A2A" stroke-width="1"/>
  <text x="46" y="295" font-family="monospace" font-size="9" fill="#6A8A6A">06:00 Run</text>
  <rect x="146" y="275" width="140" height="32" rx="6" fill="#1A1A2A" stroke="#2A2A3A" stroke-width="1"/>
  <text x="156" y="295" font-family="monospace" font-size="9" fill="#6A6A8A">08:00 Deep Work</text>
  <rect x="296" y="275" width="120" height="32" rx="6" fill="#2A2A1A" stroke="#3A3A2A" stroke-width="1"/>
  <text x="306" y="295" font-family="monospace" font-size="9" fill="#8A8A6A">12:00 Read</text>
  <rect x="36" y="320" width="80" height="32" rx="6" fill="#1A1A1A" stroke="#2A2A2A" stroke-width="1"/>
  <text x="46" y="340" font-family="monospace" font-size="9" fill="#555555">14:00 Gym</text>
  <rect x="520" y="230" width="260" height="150" rx="8" fill="#111111" stroke="#222222" stroke-width="1"/>
  <text x="536" y="260" font-family="monospace" font-size="10" fill="#555555">OBJECTIVE PROGRESS</text>
  <text x="536" y="290" font-family="monospace" font-size="10" fill="#666666">Health</text>
  <rect x="620" y="280" width="140" height="8" rx="4" fill="#1A1A1A"/>
  <rect x="620" y="280" width="105" height="8" rx="4" fill="#AAC8AA"/>
  <text x="536" y="320" font-family="monospace" font-size="10" fill="#666666">Productivity</text>
  <rect x="620" y="310" width="140" height="8" rx="4" fill="#1A1A1A"/>
  <rect x="620" y="310" width="120" height="8" rx="4" fill="#AA825A"/>
  <text x="536" y="350" font-family="monospace" font-size="10" fill="#666666">Learning</text>
  <rect x="620" y="340" width="140" height="8" rx="4" fill="#1A1A1A"/>
  <rect x="620" y="340" width="70" height="8" rx="4" fill="#6A8A8A"/>
</svg>

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)

**A constraint-based daily planner with partial-day re-optimization: life goals and habits in, a mathematically optimized daily schedule out**

[📖 Documentation](./docs) • [🐛 Report Bug](https://github.com/yusuuf-mm/HabitOS/issues) • [📋 OpenAPI Spec](./openapi.yaml)

</div>

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
- [Testing](#-testing)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Deployment](#-deployment)
- [API Documentation](#-api-documentation)
- [Mathematical Foundation](#-mathematical-foundation)
- [Contributing](#-contributing)

---

## 🎯 Problem Statement

### The Challenge

Modern professionals face a critical challenge: **How do you transform abstract life goals into concrete, actionable daily schedules while managing limited time and energy?**

Traditional habit trackers fail to solve this problem because they:
- ❌ Don't quantify how individual actions contribute to broader life objectives
- ❌ Ignore resource constraints (time, energy, preferences)
- ❌ Provide no optimization framework for prioritizing activities
- ❌ Lack mathematical rigor in scheduling recommendations

### The Solution: HabitOS

**HabitOS is a full-stack decision support system** that leverages Operations Research (specifically Mixed-Integer Linear Programming) to solve the **Daily Schedule Optimization Problem (DSOP)**. 

#### What HabitOS Does

1. **Objective Modeling** - Users define life goals (e.g., "Health", "Career Growth", "Financial Security") with priority weights
2. **Behavior Mapping** - Each habit/behavior is quantified with:
   - Impact scores on each objective (-1 to 1)
   - Energy cost and time duration requirements
   - Preferred time slots and frequency constraints
3. **Mathematical Optimization** - The system formulates and solves a Linear Programming problem to maximize total life value while respecting all constraints
4. **Schedule Generation** - Outputs an optimal daily schedule with scheduled behaviors, time allocations, and objective contribution breakdowns

#### Key Capabilities

- 🧠 **Dynamic Scheduling**: Automatically generates optimal daily routines based on weighted life objectives
- ⚡ **Resource-Aware**: Models energy costs, time budgets, and preference constraints for every behavior
- 📊 **Impact Modeling**: Quantifies how specific habits contribute to broad life goals (e.g., "Morning Jog" → Health: +0.8, Mindfulness: +0.3)
- 🔒 **Enterprise-Ready**: JWT authentication, role-based access, comprehensive validation, and production deployment
- 📈 **Analytics Dashboard**: Tracks completion rates, objective progress, energy usage trends, and behavioral patterns

---

## 🏗️ System Architecture

HabitOS follows a **modern decoupled microservices architecture** with clear separation of concerns.

<!-- TODO: Add architecture diagram here -->
<!-- Suggested location: docs/images/architecture-diagram.png -->

```mermaid
graph TB
    subgraph "Client Layer"
        User([User Browser])
    end
    
    subgraph "Frontend - React SPA"
        UI[React 18 + TypeScript]
        Router[React Router]
        State[Zustand State Management]
        Query[TanStack Query - Data Fetching]
        UI --> Router
        Router --> State
        State --> Query
    end
    
    subgraph "API Gateway"
        Nginx[Nginx Reverse Proxy]
        CORS[CORS Handler]
        Nginx --> CORS
    end
    
    subgraph "Backend - FastAPI"
        API[FastAPI v0.100+]
        Auth[JWT Authentication]
        BehaviorEngine[Behavior Service]
        OptEngine[Optimization Engine]
        Analytics[Analytics Service]
        Schedule[Schedule Service]
        
        API --> Auth
        API --> BehaviorEngine
        API --> OptEngine
        API --> Analytics
        API --> Schedule
    end
    
    subgraph "Optimization Layer"
        Solver[PuLP + CBC Solver]
        MILP[Mixed-Integer LP Model]
        Solver --> MILP
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL 15)]
        Migrations[Alembic Migrations]
        
        DB --> Migrations
    end
    
    User --> UI
    Query -.HTTP/REST.-> Nginx
    Nginx -.Proxy /api/*.-> API
    
    BehaviorEngine --> DB
    OptEngine --> Solver
    OptEngine --> DB
    Analytics --> DB
    Schedule --> DB
```

### Architecture Layers Explained

#### 1. **Frontend Layer (React SPA)**
- **Framework**: React 18 with TypeScript for type safety
- **Styling**: Tailwind CSS + Radix UI components for modern, accessible UI
- **State Management**: 
  - Zustand for global auth and user state
  - TanStack Query for server state caching and synchronization
- **Routing**: React Router v6 with protected routes
- **API Communication**: Centralized in `src/lib/api.ts` - all backend calls go through a single Axios instance with interceptors for auth headers

#### 2. **API Gateway (Nginx)**
- Reverse proxy handling all HTTP traffic
- Routes `/api/*` to FastAPI backend (port 8000)
- Serves static frontend assets from `/var/www/html`
- CORS configuration for cross-origin requests
- Production setup includes caching, compression, and security headers

#### 3. **Backend Layer (FastAPI)**
- **Framework**: FastAPI with async/await for high-performance I/O
- **Validation**: Pydantic v2 models with strict type checking
- **Architecture**: Service layer pattern separating business logic from routes
- **Security**: 
  - JWT tokens (access + refresh) with HS256 signing
  - Bcrypt password hashing
  - Dependency injection for auth verification
- **Database Access**: SQLAlchemy 2.0 async ORM with repository pattern

#### 4. **Optimization Engine**
- **Solver**: PuLP framework with CBC (COIN-OR Branch and Cut)
- **Algorithm**: Mixed-Integer Linear Programming (MILP)
- **Performance**: Solves typical daily schedules in <500ms
- **Constraints**: Time budgets, energy limits, time slot preferences, behavior exclusivity

#### 5. **Data Layer**
- **Production Database**: PostgreSQL 15 with async driver (asyncpg), locally or through Supabase's session pooler
- **Development Database**: SQLite with aiosqlite for local development
- **Migrations**: Alembic for version-controlled schema changes, including RLS enablement on every `public` table
- **Multi-Environment Support**: Automatic switching between SQLite (dev) and PostgreSQL (prod) via environment variables
- **Access model**: HabitOS keeps its own JWT auth; Supabase Auth and `service_role` are not used by the app

---

## 🛠️ Technology Stack

### Frontend Technologies

| Technology | Purpose | Version |
|:---------|:--------|:--------|
| **React** | UI framework | 18.3+ |
| **TypeScript** | Type-safe JavaScript | 5.8+ |
| **Vite** | Build tool and dev server | 7.3+ |
| **Tailwind CSS** | Utility-first styling | 3.4+ |
| **Radix UI** | Accessible component primitives | Latest |
| **TanStack Query** | Server state management | 5.83+ |
| **Zustand** | Global state management | 5.0+ |
| **React Router** | Client-side routing | 6.30+ |
| **Recharts** | Data visualization | 2.15+ |
| **Zod** | Runtime type validation | 3.25+ |
| **React Hook Form** | Form state management | 7.61+ |
| **Lucide React** | Icon library | Latest |
| **Vitest** | Unit testing framework | 3.2+ |
| **Testing Library** | Component testing | 16.0+ |

### Backend Technologies

| Technology | Purpose | Version |
|:---------|:--------|:--------|
| **Python** | Programming language | 3.11+ |
| **FastAPI** | Web framework | 0.100+ |
| **Pydantic** | Data validation | 2.0+ |
| **SQLAlchemy** | ORM and database toolkit | 2.0+ |
| **Alembic** | Database migrations | 1.13+ |
| **asyncpg** | PostgreSQL async driver | 0.29+ |
| **aiosqlite** | SQLite async driver | 0.20+ |
| **PuLP** | Linear programming library | 2.8+ |
| **python-jose** | JWT token handling | 3.3+ |
| **passlib** | Password hashing (bcrypt) | 1.7+ |
| **Uvicorn** | ASGI server | 0.30+ |
| **pytest** | Testing framework | 8.0+ |
| **pytest-asyncio** | Async test support | 0.23+ |

### Database & Storage

| Technology | Purpose | Environment |
|:---------|:--------|:------------|
| **PostgreSQL** | Primary relational database | Production |
| **SQLite** | Development database | Local |
| **Alembic** | Schema version control | All |

### DevOps & Deployment

| Technology | Purpose | Configuration |
|:---------|:--------|:--------------|
| **Docker** | Containerization | Multi-stage builds |
| **Docker Compose** | Orchestration | Dev + Production setups |
| **Nginx** | Reverse proxy & static files | Production container |
| **Supervisord** | Process manager | Manages Nginx + Uvicorn |
| **GitHub Actions** | CI/CD | Automated testing + deployment |

### Development Tools

| Tool | Purpose |
|:-----|:--------|
| **uv** | Fast Python package manager |
| **Make** | Task automation (Makefile) |
| **Ruff** | Python linting |
| **Black** | Python code formatting |
| **ESLint** | JavaScript linting |
| **Concurrently** | Run frontend + backend simultaneously |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Docker** 20.10+ and Docker Compose V2 (for containerized setup)
- **PostgreSQL** 15+ (if running outside Docker)

### Option 1: Quick Start (Recommended)

Run both frontend and backend from the root directory:

```bash
# Clone the repository
git clone https://github.com/yusuuf-mm/HabitOS.git
cd HabitOS

# Install dependencies
npm install

# Run full stack (frontend on :8080, backend on :8000)
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### Option 2: Docker Compose (Production-Like)

Run the entire stack with Docker:

```bash
# Start all services (PostgreSQL, Backend, Frontend)
docker-compose up -d

# Run database migrations
docker-compose exec backend alembic upgrade head

# (Optional) Seed with sample data
docker-compose exec backend python scripts/seed_data.py

# View logs
docker-compose logs -f
```

Access at: http://localhost (Nginx serves frontend on port 80)

### Option 3: Manual Setup (Development)

#### Backend Setup

```bash
cd backend

# Install dependencies
make install dev

# Copy environment file
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
make db-upgrade

# Start backend server
make run
```

Backend runs at http://localhost:8000

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at http://localhost:8080 (proxies API requests to backend)

### Environment Variables

Key environment variables to configure:

**Backend (.env)**
```bash
# Database
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/behaviordb
# Or for development: sqlite+aiosqlite:///./habit_os.db

# Security
SECRET_KEY=<generate-with: openssl rand -hex 32>
JWT_SECRET_KEY=<generate-with: openssl rand -hex 32>
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS
CORS_ORIGINS=http://localhost:8080,http://localhost:3000

# Environment
ENVIRONMENT=development
DEBUG=True
```

**Frontend (.env)**
```bash
VITE_API_URL=http://localhost:8000/api/v1
```

### Supabase Postgres (managed database)

HabitOS keeps its own JWT auth. Supabase supplies only Postgres; no Supabase
Auth user or `service_role` key is used by the app. CI and local development
can keep using a plain Postgres URL.

1. Create or select the Supabase project, then open
   **Project Settings → Database → Connection strings → Connect** and choose
   **Session pooler** (port `5432`). Copy the exact pooler host from that
   dialog — it is not derived from the region.
2. Copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`.
   Only the examples are committed; both real env files are gitignored. Fill
   in placeholders like this (never commit the real password or a
   `service_role` key):

   ```bash
   DATABASE_URL=postgresql+asyncpg://postgres.<PROJECT-REF>:<URL-ENCODED-PASSWORD>@<POOLER-HOST>:5432/postgres
   SUPABASE_URL=https://<PROJECT-REF>.supabase.co
   SUPABASE_ANON_KEY=<anon-key>
   DATABASE_DISABLE_PREPARED_STATEMENTS=False
   ```

   URL-encode the database password (`@` → `%40`, `%` → `%25`, etc.). The
   shared **transaction** pooler on port `6543` does not support prepared
   statements; if you switch to it, set
   `DATABASE_DISABLE_PREPARED_STATEMENTS=True` and re-run the checks below.
   It is not the connection mode used by this branch.
3. From `backend/`, set up a **fresh** database:

   ```bash
   uv sync
   uv run alembic upgrade head
   uv run alembic check
   uv run python scripts/seed_data.py   # destructive: use only on a fresh DB
   ```

4. Verify the live database:

   ```bash
   uv run python scripts/supabase_smoke.py       # register, login, create, solve, week preview
   uv run python scripts/supabase_rls_check.py   # anon REST cannot read any public table
   ```

The RLS migration enables row-level security on every `public` table and adds
no policies. PostgREST therefore returns an empty array to the anon key (HTTP
200), while the application's owner connection still works because `FORCE ROW
LEVEL SECURITY` is deliberately off. The examples in `docs/SUPABASE.md`
contain placeholders only.

### Database Migrations

```bash
cd backend

# Create a new migration (after model changes)
make db-migrate msg="Add new table"

# Apply migrations
make db-upgrade

# Rollback last migration
make db-downgrade

# Reset database (caution: deletes all data)
make db-reset
```

### Seed Sample Data

```bash
cd backend
python scripts/seed_data.py
```

This creates:
- Sample user accounts
- Diverse behaviors across all categories
- Objectives with varying priorities
- Historical completion logs
- Pre-generated schedules

---

## 🧪 Testing

HabitOS maintains high code quality through comprehensive testing at multiple levels.

### Frontend Tests

**Test Coverage**: Unit and component tests using Vitest + Testing Library

```bash
cd frontend

# Run all tests
npm test

# Run tests in watch mode (for TDD)
npm run test:watch

# Generate coverage report
npm run test -- --coverage
```

**Test Files**:
- `src/test/App.test.tsx` - Main app routing and auth flow
- `src/test/Dashboard.test.tsx` - Dashboard component logic
- `src/test/Login.test.tsx` - Authentication forms
- `src/test/example.test.ts` - Sample test demonstrating patterns

**Key Test Areas**:
- ✅ Component rendering and user interactions
- ✅ Form validation and submission
- ✅ API error handling and loading states
- ✅ Routing and navigation
- ✅ Authentication state management

### Backend Tests

#### Unit Tests

Test individual modules and business logic:

```bash
cd backend

# Run all unit tests with coverage
make test

# Run specific test file
pytest tests/test_optimization_engine.py -v

# Fast test run (no coverage)
make test-fast
```

**Test Coverage**: Core optimization logic, utility functions, model validation

#### Integration Tests

Test real API flows against a live database:

```bash
cd backend

# Run integration tests
pytest tests_integration/ -v

# Run specific integration test module
pytest tests_integration/test_auth.py -v
```

**Integration Test Files**:
- `test_auth.py` - Registration, login, token refresh, logout flows
- `test_behaviors.py` - CRUD operations for behaviors and objectives
- `test_optimization.py` - Optimization solver API endpoints
- `test_schedule.py` - Schedule generation and retrieval
- `test_analytics.py` - Dashboard stats and analytics queries
- `test_objectives.py` - Objective management

**Key Integration Test Areas**:
- ✅ Full request-response cycles
- ✅ Database transactions and rollbacks
- ✅ JWT authentication middleware
- ✅ Multi-user data isolation
- ✅ Constraint validation (time conflicts, energy budgets)
- ✅ Error handling and edge cases

**Test Database**: Integration tests use an isolated SQLite database created per test session

### Test Infrastructure

**Setup** (`conftest.py`):
- Async test fixtures for database sessions
- Test client with automatic auth headers
- Database cleanup between tests
- Factory functions for test data

**CI Status**: Fully automated via GitHub Actions (Frontend + Backend Unit/Integration Tests)

---

## � CI/CD Pipeline

The project uses a comprehensive GitHub Actions pipeline for continuous integration and deployment.

### Pipeline Stages
1. **Frontend Verification**: Linting, Type Checking, Unit Tests, Build Verification
2. **Backend Verification**: Code Quality (Ruff), Unit Tests (Pytest)
3. **Integration Testing**: Full API tests running against isolated PostgreSQL container

For detailed setup instructions, see the [CI/CD Setup Guide](.github/CI_CD_SETUP.md).

---

## 🚀 Deployment

> **Live link:** <https://habitos-psi-one.vercel.app>
> (frontend on Vercel; backend API on Railway Free at
> <https://backend-production-a103055f.up.railway.app>; database on Supabase
> Postgres). Deployed 2026-12-09; see [Phase 9](PHASE_REPORT.md) for the live
> verification evidence.

### Architecture (live)

```text
Browser
  ├── Vercel static SPA (React/Vite)
  │     └── VITE_API_URL ──► Railway backend origin
  └── Railway Free (FastAPI/Uvicorn, one worker, non-root)
        └── DATABASE_URL ──► Supabase Postgres
                              (shared session pooler, port 5432)
```

Live instances:

- Frontend: <https://habitos-psi-one.vercel.app> (Vercel project `habitos`)
- Backend: <https://backend-production-a103055f.up.railway.app> (Railway
  project `habitos-live`, service `backend`)
- Database: Supabase project `HabitOS` via the shared session pooler

- **Backend:** `backend/Dockerfile`, one Uvicorn worker, binds to `$PORT`.
  Railway's pre-deploy command runs `alembic upgrade head`; the container start
  command does not migrate.
- **Frontend:** `frontend/vercel.json` builds `dist/` and rewrites unknown paths
  to `index.html`.
- **Database:** Supabase Postgres through the IPv4 shared session pooler.
  HabitOS keeps its own JWT auth; Supabase Auth and `service_role` keys are not
  used.
- **CORS:** only the exact Vercel origin(s) in `CORS_ORIGINS`. Wildcards are
  rejected at startup.

### Health endpoints

| Endpoint | Checks the database? | Use |
|:---------|:---------------------|:----|
| `GET /health` | No | Railway liveness and frontend wake-up check |
| `GET /health/ready` | Yes (`SELECT 1`) | Readiness; returns `503` if the DB is down |
| `GET /api/health` | Yes (`SELECT 1`) | Legacy compatibility alias |

### Required production environment variables

Backend (Railway):

```bash
DATABASE_URL=postgresql+asyncpg://postgres.<PROJECT-REF>:<PASSWORD>@<POOLER-HOST>:5432/postgres
SECRET_KEY=<at-least-32-random-characters>
NVIDIA_API_KEY=<server-side key>
CORS_ORIGINS=https://habitos-psi-one.vercel.app
ENVIRONMENT=production
DATABASE_DISABLE_PREPARED_STATEMENTS=False
```

Also set `NVIDIA_MODEL_FAST` and `NVIDIA_MODEL_STRONG` if overriding the
documented split. The split stays `[FAST, FAST, STRONG]`.

Frontend (Vercel):

```bash
VITE_API_URL=https://backend-production-a103055f.up.railway.app
```

`VITE_API_URL` is the origin only. The app appends `/api/v1`; a value already
ending in `/api/v1` is also accepted.

The backend refuses to start in production if `DATABASE_URL`, `SECRET_KEY`,
`NVIDIA_API_KEY`, or `CORS_ORIGINS` is missing or still a development default.
The error names the variable but never prints its value.

### Redeploy

Backend:

```bash
railway up --service backend
```

The Railway pre-deploy command runs `alembic upgrade head` before the new
container starts. If the Vercel frontend origin ever changes, update
`CORS_ORIGINS` on Railway to the new exact origin and redeploy (setting the
variable triggers a redeploy).

Frontend (the Vercel project's Root Directory is `frontend`; Git pushes also
deploy automatically — Preview per branch/PR, Production from `main`):

```bash
npx --yes vercel@latest deploy --prod --yes --project habitos
```

Run the manual deploy from the repository root. Do not deploy from inside
`frontend/` with this project configuration.

`VITE_API_URL` is a build-time variable, so it must be set on the Vercel
project (Production environment) before deploying.

### Demo account (throwaway)

A throwaway demo account is seeded in the live database so anyone can sign in
without registering:

```text
Email:    demo@habitos.live
Password: DemoUser2026!
```

This account is explicitly disposable demo data. The login page also shows
this hint. Do not reuse this password anywhere else.

For a local container check:

```bash
docker build -t habitos-backend -f backend/Dockerfile backend
docker run --rm -p 8123:8123 \
  -e PORT=8123 \
  -e DATABASE_URL="<local-or-Supabase URL>" \
  -e SECRET_KEY="<local-only strong key>" \
  -e NVIDIA_API_KEY="<local-only key>" \
  -e CORS_ORIGINS="http://localhost:8080" \
  -e ENVIRONMENT=production \
  habitos-backend
```

### Known limits

- Railway Free services sleep after 5–10 minutes without outbound traffic. The
  first request can take about 30 seconds; the frontend shows
  `Waking the server, this can take about 30 seconds` while that happens.
- Free is limited to 1 project, 3 services, 1 vCPU, and 0.5 GB RAM per service.
  The backend runs one Uvicorn worker. The workspace's single project slot is
  used by `habitos-live` (service `backend`).
- The Supabase free project pauses after inactivity. While paused, its DNS
  names do not resolve and the pooler reports
  `tenant/user postgres.<ref> not found`, which fails the pre-deploy migration.
  Restore the project (Supabase dashboard or Management API), wait until it is
  `ACTIVE_HEALTHY`, then redeploy the backend.
- No custom domain, always-on service, background worker, or Supabase Auth is
  part of this deployment.
- The Supabase shared session pooler is IPv4. If you switch to the transaction
  pooler on port `6543`, set `DATABASE_DISABLE_PREPARED_STATEMENTS=True` and
  re-run verification.

### Self-hosting alternative

`Dockerfile.production`, `nginx.production.conf`, `supervisord.conf`, and
`docker-compose.production.yml` still build one image that serves the frontend
and proxies to Uvicorn. `DEPLOYMENT.md` keeps the generic self-hosting notes.
CI does not deploy anything.


---
## 📋 API Documentation

### OpenAPI Specification

**📄 Full Spec**: `openapi.yaml` (991 lines, contract-first design)

**Interactive Docs**:
- **Swagger UI**: `/docs` on a running instance
- **ReDoc**: `/redoc` on a running instance

### API Contract as Source of Truth

The API development follows **contract-first design**:

1. **OpenAPI spec** is the single source of truth for API contracts
2. **Backend** Pydantic models implement the spec exactly
3. **Frontend** TypeScript types are generated from the spec
4. **All three** are kept in perfect sync via continuous validation

### API Endpoints Overview

#### Authentication (`/api/v1/auth`)

| Endpoint | Method | Description | Auth Required |
|:---------|:-------|:------------|:--------------|
| `/auth/register` | POST | Create new user account | No |
| `/auth/login` | POST | Login and receive JWT tokens | No |
| `/auth/refresh` | POST | Refresh access token | No |
| `/auth/logout` | POST | Invalidate refresh token | Yes |

**Example Request**:
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "securepassword"}'
```

**Response**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "bearer",
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2026-02-01T10:00:00Z"
  }
}
```

#### Behaviors (`/api/v1/behaviors`)

| Endpoint | Method | Description | Auth Required |
|:---------|:-------|:------------|:--------------|
| `/behaviors` | GET | List user's behaviors | Yes |
| `/behaviors` | POST | Create new behavior | Yes |
| `/behaviors/{id}` | GET | Get behavior details | Yes |
| `/behaviors/{id}` | PUT | Update behavior | Yes |
| `/behaviors/{id}` | DELETE | Delete behavior | Yes |
| `/behaviors/objectives` | GET | List user's objectives | Yes |

**Behavior Schema**:
```typescript
{
  "id": "uuid",
  "name": "Morning Jog",
  "description": "30min jog around the park",
  "category": "health", // health, productivity, learning, social, financial, creativity, mindfulness, wellness
  "energyCost": 7, // 1-10 scale
  "durationMin": 20,
  "durationMax": 45,
  "preferredTimeSlots": ["early_morning", "morning"],
  "objectiveImpacts": [
    {"objectiveId": "uuid", "objectiveName": "Health", "impactScore": 0.9},
    {"objectiveId": "uuid", "objectiveName": "Energy", "impactScore": 0.6}
  ],
  "isActive": true,
  "frequency": "daily" // daily, weekly, custom
}
```

#### Optimization (`/api/v1/optimization`)

| Endpoint | Method | Description | Auth Required |
|:---------|:-------|:------------|:--------------|
| `/optimization/solve` | POST | Run optimization for a date | Yes |
| `/optimization/runs` | GET | List past optimization runs | Yes |
| `/optimization/runs/{id}` | GET | Get run details | Yes |

**Optimization Request**:
```json
{
  "targetDate": "2026-02-07",
  "includeInactiveBehaviors": false,
  "maxExecutionTimeMs": 5000
}
```

**Optimization Response**:
```json
{
  "run": {
    "id": "uuid",
    "status": "completed",
    "solverStatus": "optimal",
    "totalScore": 42.5,
    "executionTimeMs": 324,
    "constraintsSatisfied": 0, // deprecated, always 0
    "constraintsTotal": 0, // deprecated, always 0
    "scheduledBehaviors": [...],
    "objectiveContributions": [...]
  },
  "schedule": {
    "id": "uuid",
    "date": "2026-02-07",
    "totalDuration": 480, // minutes
    "totalEnergySpent": 35,
    "scheduledBehaviors": [...]
  }
}
```

#### Analytics (`/api/v1/analytics`)

| Endpoint | Method | Description | Auth Required |
|:---------|:-------|:------------|:--------------|
| `/analytics/dashboard` | GET | Get dashboard summary | Yes |
| `/analytics/data` | GET | Get detailed analytics | Yes |

**Dashboard Response**:
```json
{
  "stats": {
    "totalBehaviors": 12,
    "activeBehaviors": 10,
    "totalOptimizationRuns": 45,
    "completionRate": 0.78,
    "averageScore": 38.2,
    "streakDays": 7
  },
  "recentOptimizations": [...],
  "recentBehaviors": [...],
  "todaySchedule": [...]
}
```

### Frontend API Integration

All backend communication is centralized in `frontend/src/lib/api.ts`:

```typescript
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor - attach auth token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default api;
```

**Benefits**:
- ✅ Single source of truth for API base URL
- ✅ Automatic auth header injection
- ✅ Centralized error handling
- ✅ Easy to mock for testing
- ✅ Type-safe with TypeScript

---

## 🧠 Mathematical Foundation

### The Daily Schedule Optimization Problem (DSOP)

HabitOS solves an NP-complete optimization problem using Mixed-Integer Linear Programming (MILP).

#### Problem Formulation

**Sets**:
- $B$ = Set of all behaviors
- $O$ = Set of all objectives
- $T$ = Set of time slots (early_morning, morning, midday, afternoon, evening, night)

**Decision Variables**:
- $x_{b,t} \in \{0,1\}$ - Binary variable: 1 if behavior $b$ is scheduled in time slot $t$
- $d_{b,t} \in [dur_{min,b}, dur_{max,b}]$ - Continuous variable: duration of behavior $b$ in slot $t$ (minutes)

**Parameters**:
- $w_o$ - Weight/priority of objective $o$ (1-10 scale)
- $impact_{b,o}$ - Impact score of behavior $b$ on objective $o$ (-1 to 1)
- $energy_b$ - Energy cost of behavior $b$ (1-10 scale)
- $dur_{min,b}, dur_{max,b}$ - Min/max duration for behavior $b$
- $E_{budget}$ - Daily energy budget (default: 100)
- $T_{budget}$ - Total available time (default: 1440 minutes = 24 hours)

**Objective Function**:

Maximize Total Life Value (TLV):

$$
\max \sum_{b \in B} \sum_{t \in T} \left( \sum_{o \in O} w_o \cdot impact_{b,o} \right) \cdot d_{b,t}
$$

**Constraints**:

1. **Time Budget Constraint**:
   $$\sum_{b \in B} \sum_{t \in T} d_{b,t} \leq T_{budget}$$

2. **Energy Budget Constraint**:
   $$\sum_{b \in B} \sum_{t \in T} energy_b \cdot d_{b,t} \leq E_{budget}$$

3. **Duration Linking Constraint** (if scheduled, respect duration bounds):
   $$x_{b,t} \cdot dur_{min,b} \leq d_{b,t} \leq x_{b,t} \cdot dur_{max,b} \quad \forall b \in B, t \in T$$

4. **Time Slot Exclusivity** (only one behavior per time slot):
   $$\sum_{b \in B} x_{b,t} \leq 1 \quad \forall t \in T$$

5. **Preference Constraints** (only schedule in preferred slots):
   $$x_{b,t} = 0 \quad \text{if } t \notin PreferredSlots_b$$

6. **Frequency Constraints** (daily/weekly limits):
   $$\sum_{t \in T} x_{b,t} \leq freq\_limit_b \quad \forall b \in B$$

### Algorithm Implementation

**Solver**: CBC (COIN-OR Branch and Cut) via PuLP library

**Code Location**: `backend/app/services/optimization_engine.py`

**Performance**:
- Typical solve time: **200-500ms** for 10-15 behaviors
- Solver status: `Optimal` (global optimum found) or `Feasible` (best solution within time limit)
- Scales to ~50 behaviors with <2s solve time

**Example Output**:
```
Optimization Status: Optimal
Total Score: 42.5
Execution Time: 324ms
Constraints Satisfied: 15/15

Scheduled Behaviors:
  07:00 - 07:45  Morning Jog (45 min, Energy: 7)
  08:00 - 08:30  Meditation (30 min, Energy: 3)
  09:00 - 10:30  Deep Work Session (90 min, Energy: 8)
  ...

Objective Contributions:
  Health: 15.2 (36%)
  Productivity: 12.8 (30%)
  Learning: 8.5 (20%)
  Mindfulness: 6.0 (14%)
```

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Development Workflow

1. **Fork** the repository
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make changes** and test thoroughly
4. **Commit** with descriptive messages: `git commit -m "Add amazing feature"`
5. **Push** to your fork: `git push origin feature/amazing-feature`
6. **Open a Pull Request** with a clear description

### Code Standards

- **Python**: Follow PEP 8, use type hints, format with Black
- **TypeScript**: Follow Airbnb style guide, use strict mode
- **Commits**: Use conventional commits format (`feat:`, `fix:`, `docs:`, etc.)
- **Tests**: All new features require tests (unit + integration)

### Running Quality Checks

```bash
# Backend
cd backend
make lint      # Check code quality
make format    # Auto-format code
make test      # Run all tests

# Frontend
cd frontend
npm run lint   # Check code quality
npm test       # Run all tests
```

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- **FastAPI** - Modern Python web framework
- **PuLP** - Python LP modeling library
- **React** - UI library
- **Shadcn/UI** - Component library
- **COIN-OR CBC** - Open-source LP solver

---

<div align="center">

**Built with ❤️**

[⬆ Back to Top](#-habitos-constraint-based-daily-planner)

</div>
