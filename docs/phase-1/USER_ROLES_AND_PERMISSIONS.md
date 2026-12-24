# KnowSphere — User Roles and Permissions

**Document ID:** `KS-P1-005`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Access Control Model

KnowSphere implements **Role-Based Access Control (RBAC)** combined with **object-level ownership checks** enforced server-side by Django REST Framework (DRF) permission classes and Django Admin groups.

- **Principle of Least Privilege:** Every role receives only the minimum permissions necessary to fulfill its responsibilities.
- **Deny by Default:** Unlisted endpoints default to authenticated-only or `ADMIN`-only access; public read endpoints explicitly declare `AllowAny` and filter to `PUBLISHED` records.
- **No Client-Side Trust:** Hiding UI buttons improves UX only; authorization is always enforced on the Django API and Admin tiers.

---

## 2. Role Definitions

### 2.1 Guest User (Unauthenticated)
- **System Representation:** Anonymous request (`request.user.is_authenticated == False`).
- **Description:** Visitors exploring KnowSphere before creating an account.
- **Responsibilities & Scope:**
  - Browse homepage, published categories, subcategories, topics, articles, facts, current affairs, and monthly summaries.
  - Search published content.
  - Attempt the **Daily GK Question** and optionally short public preview quizzes without persisted history (final scope governed by `UD-008`).
  - Register a new student account or log in.
- **Restrictions:** Cannot bookmark items, save quiz history, track streaks/dashboard metrics, manage profiles, or view draft/archived content.

### 2.2 Registered Student (`role = "STUDENT"`)
- **System Representation:** Authenticated `User` with `role = "STUDENT"`, `is_staff = False`, `is_superuser = False`.
- **Description:** Primary learner persona (school/college students, exam aspirants, enthusiasts).
- **Responsibilities & Scope:**
  - All Guest capabilities, plus:
  - Start, save incremental answers for, submit, review, and retake all published quizzes (including timed, daily, and random quizzes).
  - View own quiz attempt history, dashboard analytics, streaks, learning progress, and earned achievements.
  - Bookmark/unbookmark articles, MCQs, facts, and current affairs.
  - Manage own profile, learning preferences, and password; deactivate own account.
- **Restrictions:** Cannot access Django Admin or editorial APIs; cannot view other users' profiles, attempts, or bookmarks; cannot view unpublished drafts or pre-submission quiz answer keys.

### 2.3 Content Editor (`role = "EDITOR"`)
- **System Representation:** Authenticated `User` with `role = "EDITOR"`, `is_staff = True`, `is_superuser = False`, assigned to the Django `"Content Editors"` permission group.
- **Description:** Subject-matter contributor, researcher, or reviewer maintaining educational accuracy.
- **Responsibilities & Scope:**
  - All Registered Student capabilities (optional personal learning).
  - Create, edit, and verify `Article`, `Fact`, `CurrentAffair`, `Question`, `QuestionOption`, `Quiz`, `QuizQuestion`, and `ContentSource` records.
  - Transition content between `DRAFT` and `IN_REVIEW` (and `PUBLISHED` only if granted the optional publish permission flag by Admin — default recommended: editors submit for review, senior editors/admins publish).
  - Flag stale or duplicate questions and maintain source citations.
  - Access read-only content-level admin analytics (draft queue, verification status, stale items).
- **Restrictions:** Cannot manage user accounts, change roles, modify system settings, delete categories containing published items, or view private student password hashes/tokens.

### 2.4 Administrator (`role = "ADMIN"`)
- **System Representation:** Authenticated `User` with `role = "ADMIN"`, `is_staff = True`, `is_superuser = True` (or elevated Admin group for non-infrastructure admins).
- **Description:** Platform owner/operator responsible for governance, security, final publishing authority, and platform health.
- **Responsibilities & Scope:**
  - Full access to all modules, analytics, user/role management, taxonomy (`Category`, `SubCategory`, `Topic`), achievements configuration, publication approvals, archival, and soft-deactivation controls.
  - Override/approve editorial workflows and audit content verification logs.
  - Manage platform-wide configurations via Django Admin and `/api/v1/admin/*` endpoints.
- **Restrictions:** Protected against self-lockout/deactivation of the last active superuser (`FR-060`); passwords are always hashed and never readable by Admins.

---

## 3. Role-Permission Matrix

Legend:
- **✓** = Allowed (all records)
- **Own** = Allowed strictly for the user's own records
- **Pub** = Allowed strictly for `PUBLISHED` / active public records
- **Draft/Rev** = Create/edit `DRAFT` & submit `IN_REVIEW`; final `PUBLISHED` approval controlled by Admin policy
- **RO** = Read-only
- **✗** = Denied (HTTP `401` if unauthenticated, `403` if authenticated without permission)

| Capability / Resource | Guest | Student | Content Editor | Administrator |
| --- | :---: | :---: | :---: | :---: |
| **Browse Homepage & Public Pages** | Pub | Pub | ✓ | ✓ |
| **Browse Categories / SubCategories / Topics** | Pub | Pub | ✓ | ✓ |
| **Read Educational Articles** | Pub | Pub | ✓ | ✓ |
| **Browse / Random Interesting Facts** | Pub | Pub | ✓ | ✓ |
| **Browse Current Affairs & Monthly Summaries** | Pub | Pub | ✓ | ✓ |
| **Global Search** | Pub | Pub | ✓ | ✓ |
| **Register Account / Request Password Reset** | ✓ | ✗ *(use profile)* | ✗ *(use profile)* | ✗ *(use Admin)* |
| **Login / Refresh JWT / Logout** | ✓ *(login)* | ✓ | ✓ | ✓ |
| **View & Edit Own Profile / Preferences** | ✗ | Own | Own | Own |
| **Change Own Password / Deactivate Account** | ✗ | Own | Own | Own *(guard last admin)* |
| **Attempt Daily GK Question** | ✓ | ✓ | ✓ | ✓ |
| **Attempt Published Quizzes (Timed/Random/Std)** | Policy* | ✓ | ✓ | ✓ |
| **View Pre-Submission Answer Keys / Explanations** | ✗ | ✗ | ✓ *(editor API/Admin)* | ✓ *(editor API/Admin)* |
| **View Quiz Results & Post-Submit Review** | Policy* | Own | Own | ✓ |
| **View Quiz Attempt History** | ✗ | Own | Own | ✓ |
| **Manage Bookmarks & Saved Questions** | ✗ | Own | Own | Own |
| **View Student Dashboard & Streaks** | ✗ | Own | Own | Own / Aggregate |
| **View Earned & Locked Achievements** | ✗ | Own | Own | ✓ |
| **Create / Edit `ContentSource`** | ✗ | ✗ | ✓ | ✓ |
| **Create / Edit `Article`, `Fact`, `CurrentAffair`** | ✗ | ✗ | Draft/Rev | ✓ |
| **Create / Edit `Question`, `QuestionOption`, `Quiz`** | ✗ | ✗ | Draft/Rev | ✓ |
| **Publish / Archive Content** | ✗ | ✗ | Conditional† | ✓ |
| **Hard Delete Published Content** | ✗ | ✗ | ✗ | ✓ *(discouraged; prefer archive)* |
| **Create / Edit / Deactivate Categories & Topics** | ✗ | ✗ | RO *(suggest only)* | ✓ |
| **Configure `Achievement` Definitions** | ✗ | ✗ | RO | ✓ |
| **View Admin Content Analytics** | ✗ | ✗ | RO *(content only)* | ✓ |
| **View User Analytics & Manage Users/Roles** | ✗ | ✗ | ✗ | ✓ |
| **Access Django Admin (`/admin/`)** | ✗ | ✗ | ✓ *(scoped)* | ✓ |

*\*Policy governed by `UD-008`: Recommended default allows Guests to check the Daily GK Question and optionally take short preview quizzes without persistent DB history, while requiring Student login for timed exams, history, and dashboard stats.*  
*†Conditional: By default, Content Editors move content to `IN_REVIEW`; Administrators approve `PUBLISHED`. Admins may grant a dedicated `can_publish_content` group permission to trusted senior editors.*

---

## 4. Implementation Rules for Authorization

1. **DRF Permission Classes (Planned):**
   - `AllowAny` — public catalog, search, health check, login/register/reset.
   - `IsAuthenticated` — profile, preferences, bookmarks, dashboard, quiz history.
   - `IsOwnerOrAdmin` — object-level guard on `QuizAttempt`, `AttemptAnswer`, `Bookmark`, `StudentProfile`, `UserPreference`.
   - `IsEditorOrAdmin` — `/api/v1/admin/content/*` editorial management endpoints.
   - `IsAdminRole` — `/api/v1/admin/users/*`, taxonomy mutations, achievement definitions, system analytics.
2. **Role Tampering Prevention:** `role`, `is_staff`, `is_superuser`, and `is_active` are strictly excluded from writable fields in registration and self-profile serializers.
3. **Admin Route Protection:** Django Admin URL should be configurable via environment variable in production (e.g., non-obvious admin path) alongside strong password policy and rate limiting.
4. **Object-Level Enumeration Prevention:** Attempting to access another user's private resource (e.g., `GET /api/v1/attempts/<other_id>/`) returns `404 Not Found` (preferable over `403` to avoid ID enumeration) or `403 Forbidden` uniformly as standardized in `API_SPECIFICATION.md`.

---

## 5. Escalation & Account Governance

- **New Staff Onboarding:** Only an existing `ADMIN` can promote an account to `EDITOR` or `ADMIN`; no self-service role escalation endpoint exists.
- **Offboarding:** Revoke `is_staff` and `is_active`, blacklist refresh tokens, and retain historical `created_by` / `verified_by` attribution on published content (`SET_NULL` or protected inactive user reference so editorial history stays auditable).
- **Suspicious Activity:** Admins can deactivate abusive accounts immediately, which blocks new token issuance and rejects subsequent protected API requests.
