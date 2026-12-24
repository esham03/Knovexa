# KnowSphere — Local Development Guide (Windows PowerShell)

**Document ID:** `KS-P2-006`  
**Phase:** Phase 2 — Project Architecture & Environment Setup  
**Status:** Active Baseline  
**Last Updated:** 2026-12-24  

---

## 1. Prerequisites

- **Windows PowerShell 5.1+**
- **Node.js 20+** and **npm 10+** (`node -v`, `npm -v`)
- **Python 3.11+** (`python --version`; tested with `3.11.9`)
- **Git**
- **Neon PostgreSQL account/credentials** (needed for DB migrations and Phase 7+ development)

---

## 2. Running the Frontend

```powershell
cd C:\KnowSphere\frontend
Copy-Item .env.example .env    # first time only
npm install                    # installs dependencies from package-lock.json
npm run dev                    # starts Vite dev server at http://localhost:5173
```

Other frontend scripts:
```powershell
npm run lint     # runs oxlint
npm run build    # compiles production bundle into dist/
npm run preview  # previews built dist/ bundle locally
```

---

## 3. Running the Backend

```powershell
cd C:\KnowSphere\backend
.\.venv\Scripts\Activate.ps1
python manage.py check
python manage.py runserver
```

If `.venv` is missing on a fresh clone:
```powershell
cd C:\KnowSphere\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

> **Note on PowerShell Execution Policy:** If `Activate.ps1` is blocked, run directly using `.\.venv\Scripts\python.exe manage.py ...` or allow local scripts for your user session (`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`).

---

## 4. Verifying the API Health Endpoint

With the Django server running on `http://127.0.0.1:8000`:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/v1/health/"
```

Expected response:
```json
{
  "status": "ok",
  "application": "KnowSphere"
}
```

With both frontend (`localhost:5173`) and backend (`127.0.0.1:8000`) running, open `http://localhost:5173` — the startup status screen will display **Connected — KnowSphere (ok)**.

---

## 5. Working With or Without Neon PostgreSQL

### With Neon Credentials (Recommended)
1. Update `C:\KnowSphere\backend\.env` with real `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT=5432`, `DB_SSLMODE=require`.
2. Run built-in Django framework checks/migrations:
   ```powershell
   python manage.py check --database default
   python manage.py migrate
   ```

### Offline Framework Check (Before Neon Credentials Exist)
Set temporarily in your local untracked `backend\.env` (or current PowerShell session):
```powershell
$env:USE_SQLITE_FOR_LOCAL_SETUP="True"
python manage.py check
python manage.py runserver
```
Remove `USE_SQLITE_FOR_LOCAL_SETUP` once your Neon database credentials are configured.

---

## 6. Troubleshooting

| Issue | Likely Cause | Fix |
| --- | --- | --- |
| Frontend shows "Backend server not reachable yet" | Django server isn't running or wrong port | Start `python manage.py runserver` on port `8000` and verify `VITE_API_BASE_URL` |
| CORS error in browser console | Frontend accessed via unexpected origin | Check `CORS_ALLOWED_ORIGINS` in `backend\.env` includes your exact browser origin (e.g., `http://localhost:5173`) |
| `psycopg.OperationalError` on `migrate` | Placeholder Neon credentials or firewall/SSL | Verify `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_SSLMODE=require` |
| `python3` command fails on Windows | Windows Store alias | Use `python` (verified `3.11.9`) or `.\.venv\Scripts\python.exe` |
