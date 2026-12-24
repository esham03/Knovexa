# KnowSphere — Database Configuration (Neon PostgreSQL)

**Document ID:** `KS-P2-004`  
**Phase:** Phase 2 — Project Architecture & Environment Setup  
**Status:** Active Baseline  
**Last Updated:** 2026-12-24  

---

## 1. Selected Database Platform

- **Engine:** PostgreSQL (managed by **Neon** — `UD-002` resolved).
- **Driver:** `psycopg[binary]` (psycopg v3, native Django 5.2 PostgreSQL backend).
- **Transport Security:** TLS enforced (`DB_SSLMODE=require`).

---

## 2. Environment Variable Configuration

Django reads all database credentials via `python-decouple` from environment variables (or local untracked `backend/.env`):

| Variable | Default (`base.py`) | Required in Prod? | Description |
| --- | --- | :---: | --- |
| `DB_NAME` | `knowsphere` | Recommended | Target PostgreSQL database name |
| `DB_USER` | `""` | **Yes** | Neon database role username |
| `DB_PASSWORD` | `""` | **Yes** | Neon database role password |
| `DB_HOST` | `""` | **Yes** | Neon endpoint hostname (e.g., `ep-xxx.region.aws.neon.tech`) |
| `DB_PORT` | `5432` | No | PostgreSQL port |
| `DB_SSLMODE` | `require` | Yes (`require`) | Enforces encrypted TLS connection to Neon |
| `DB_CONN_MAX_AGE` | `60` | No | Persistent connection reuse window (seconds) |

### Local Placeholder (`backend/.env.example`)
```env
DB_NAME=knowsphere
DB_USER=your_neon_user
DB_PASSWORD=your_neon_password
DB_HOST=your_neon_host
DB_PORT=5432
DB_SSLMODE=require
```

---

## 3. Offline Local Setup Behavior

During initial Phase 2 setup before Neon credentials are provided:
- **`config/settings/base.py`** and **`config/settings/production.py`** always configure **PostgreSQL** (`django.db.backends.postgresql`) with `sslmode=require`.
- **`config/settings/development.py`** includes an **opt-in** guard (`USE_SQLITE_FOR_LOCAL_SETUP=True`) solely so developers can run local framework checks offline prior to supplying Neon credentials.
- Production settings **never** permit SQLite fallback and fail fast if `DB_HOST`, `DB_USER`, or `DB_PASSWORD` are missing.

> [!IMPORTANT]
> **Phase 2 Connectivity Status:** Live Neon PostgreSQL connectivity is **not verified** during Phase 2 unless valid Neon credentials are added to an untracked `backend\.env`. No business database models or migrations were created in Phase 2.

---

## 4. Connecting Your Neon Database (Manual Setup Steps)

1. Sign in to [Neon Console](https://neon.tech/) and create a project (e.g., `knowsphere`).
2. Create or verify the database named `knowsphere`.
3. Copy the direct or pooled connection parameters into your local `C:\KnowSphere\backend\.env` (never commit `.env`).
4. Keep `DB_SSLMODE=require`.
5. Test connectivity and apply Django's built-in framework migrations (deferred until Neon is configured):
   ```powershell
   cd C:\KnowSphere\backend
   .\.venv\Scripts\Activate.ps1
   python manage.py check --database default
   python manage.py migrate
   ```

---

## 5. Notes for Future Phases (Phase 7)

- Custom `User` model (`apps.accounts`) **must** be created before running the first permanent migration on production/shared databases.
- Neon supports PostgreSQL extensions including `pg_trgm` for search suggestions (`FR-057`) — verify extension enablement in Neon during Phase 7/12.
- Configure pooled Neon endpoint on Render to avoid exhausting connections under concurrent traffic.
