# Neon PostgreSQL Setup Guide

## 1. Create the Neon Project & Connection String
1. Sign in at `https://console.neon.tech` and click **New Project** (name: `knowsphere`, PostgreSQL `16`, region nearest your Render service).
2. In the Neon Dashboard → **Connection Details**, copy the **Pooled** or **Direct** connection string:
   ```text
   postgresql://<user>:<password>@<ep-host>.neon.tech/<dbname>?sslmode=require
   ```
3. Ensure `sslmode=require` is present (enforced by `backend/config/settings/production.py`).

## 2. Enable Required PostgreSQL Extensions (Neon SQL Editor)
Before running search-heavy queries or adding trigram indexes, run in the Neon **SQL Editor**:
```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```
- **Note on Full-Text Search:** `config/search.py` already uses `django.contrib.postgres.search.SearchVector`, `SearchQuery`, and `SearchRank` automatically when connected to PostgreSQL.
- **Note on `pg_trgm` Migrations:** No Django `TrigramExtension` or `GinIndex` migration is currently committed in `apps/*/migrations/`; `pg_trgm` can be enabled safely via the SQL above without blocking `manage.py migrate`.

## 3. Run Django Migrations Safely (Render Shell)
```bash
python manage.py showmigrations
python manage.py migrate
python manage.py setup_editorial_groups
```

## 4. Seed Initial Categories & Curated Corpus (Optional)
```bash
# Dry-run validation first
python manage.py import_gk_corpus --dry-run

# Import into IN_REVIEW (never auto-marks PUBLISHED/verified)
python manage.py import_gk_corpus
```
Review and publish approved items in Django Admin (`/admin/`).

## 5. Backup & Restore Notes
- Use Neon **Branches** / Point-in-Time Restore before major migrations.
- For manual logical backups:
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --no-owner --file=knowsphere_backup.dump
  ```
