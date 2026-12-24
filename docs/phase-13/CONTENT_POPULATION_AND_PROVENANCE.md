# Phase 13 — Educational Content Population & Provenance

## 1. Idempotent Importer (`import_gk_corpus`)
- **Command:** `python manage.py import_gk_corpus [--file ...] [--status DRAFT|IN_REVIEW] [--dry-run] [--report-only]`
- **Location:** `backend/apps/categories/management/commands/import_gk_corpus.py`
- **Safeguards:**
  - Validates required fields, `ContentSource` attribution, 4-option single-correct MCQ structure, and `BR-002` (`published_date` + source) for Current Affairs.
  - Deduplicates via `normalized_hash` (MCQs), normalized text (Facts), and slugs (Categories, SubCategories, Topics, Articles, Quizzes, Current Affairs).
  - Never auto-marks imported records as `PUBLISHED` or human-verified (`verified_by` remains `None`, default status `IN_REVIEW`).
  - Reports created, skipped duplicate, and rejected counts alongside a live corpus gap report.

## 2. Launch Corpus Status (Observed)
After importing `backend/apps/categories/data/gk_corpus_expansion.json`:

| Content Type | Total in DB | Published | Phase 13 Target | Remaining Gap |
|---|---:|---:|---:|---:|
| Categories | 16 | 16 | 16 | 0 |
| Articles | 12 | 6 | 50 | 38 |
| Facts | 18 | 8 | 100 | 82 |
| MCQs | 35 | 20 | 500 | 465 |
| Quizzes | 8 | 5 | 25 | 17 |
| Current Affairs | 6 | 4 | 30 | 24 |

> **Provenance Honesty (`BR-010`):** Newly imported expansion records remain in `IN_REVIEW` pending editorial human review before publication.
