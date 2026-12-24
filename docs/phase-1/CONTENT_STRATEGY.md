# KnowSphere — Content Strategy & Editorial Governance

**Document ID:** `KS-P1-010`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Content Vision & Core Mandate

General Knowledge platforms succeed or fail on **trust**. KnowSphere treats educational accuracy as a first-class engineering and editorial requirement:

- **Every published claim must be traceable** to a credible primary or authoritative secondary source.
- **No AI-generated educational fact is ever treated as verified automatically.** AI tools may assist with formatting, outlining, or readability editing, but every fact, date, name, statistic, and MCQ answer key must be independently confirmed against authoritative references by a human editor before publication (`BR-010`).

---

## 2. Initial Launch Content Targets

| Content Type | Launch Target | Distribution Guidance | Quality Gate |
| --- | --- | --- | --- |
| **Major Categories** | **10–12 populated** *(all 16 schema slots defined — `UD-001`)* | Prioritize Tier-1 core exam subjects first; expand Tier-2 immediately post-launch | Descriptions, icons, ≥ 2 subcategories per category |
| **Verified MCQs** | **500 MCQs** | ~40–45 per Tier-1 category; target split ~40% Easy, ~40% Medium, ~20% Hard | 4 clear options, exactly 1 correct, explanation + source, duplicate hash check passed |
| **Educational Articles** | **50 Articles** | 4–5 foundational articles per Tier-1 category (600–1,200 words each; 3–6 min read) | Structured headings, summary, cover image alt/attribution, ≥ 1 source reference |
| **Interesting Facts** | **100 Facts** | ~20 each across `HISTORICAL`, `SCIENTIFIC`, `INDIAN`, `WORLD`, `GENERAL` | 1–3 crisp sentences, zero clickbait exaggeration, ≥ 1 verified source |
| **Current Affairs Entries** | **30 Entries** | Balanced across `NATIONAL`, `INTERNATIONAL`, `SCIENCE_TECH`, `SPORTS`, `AWARDS_APPOINTMENTS`, `GOVERNMENT_SCHEMES` | Mandatory `published_date` + ≥ 1 primary source (`BR-002`) |
| **Curated Quizzes** | **25–35 Quizzes** *(derived from the 500 MCQs)* | Category quizzes, topic drills, and initial Daily Quiz seed queue | ≥ 10 questions/quiz (or 5 for quick drills), balanced difficulty |

---

## 3. Approved Authoritative Source Hierarchy

Editors prioritize sources strictly from top to bottom:

| Tier | Source Type | Examples (India & Global) | Permitted Usage |
| --- | --- | --- | --- |
| **Tier 1 (Primary)** | Official Government, Constitutional, & International Bodies | Constitution of India (`legislative.gov.in`), Press Information Bureau (PIB), ISRO, RBI, Ministry portals, Census of India, UN, WHO, IMF, World Bank, Nobel Prize official site, IOC | Preferred for Polity, Economy, Schemes, Space, Current Affairs, Awards |
| **Tier 2 (Authoritative Academic / Reference)** | Textbooks, Encyclopedias, Peer-Reviewed Institutions | NCERT textbooks, Encyclopaedia Britannica, NASA, Smithsonian, National Geographic, standard university history/geography references | Preferred for Static GK (History, Geography, Science, Ecology, Culture) |
| **Tier 3 (Reputable News — Current Affairs)** | Established Editorial Press | The Hindu, Indian Express, BBC News, Reuters, AP News *(cross-checked with Tier 1 wherever possible)* | Acceptable for breaking current-affairs summaries; corroborate official notifications |
| **Disallowed as Sole Source** | Unverified / User-Edited / AI Outputs | Anonymous blogs, social media posts, scraped quiz sites, unverified LLM outputs, Wikipedia alone *(Wikipedia may be used only to discover primary citations)* | **Blocked** from direct citation |

---

## 4. Editorial Production & Publication Workflow

```mermaid
flowchart LR
    Research["1. Research & Outline"] --> Draft["2. DRAFT (Created)"]
    Draft --> FactCheck["3. Source Fact-Checking"]
    FactCheck --> Review["4. IN_REVIEW (Peer / Editor Check)"]
    Review -->|"Issues Found"| Draft
    Review -->|"Approved"| Publish["5. PUBLISHED (Live)"]
    Publish --> Periodic["6. Scheduled Staleness Review"]
    Periodic -->|"Updated"| Publish
    Periodic -->|"Obsolete"| Archive["7. ARCHIVED"]
```

### Stage Checklist Before Moving `IN_REVIEW → PUBLISHED`
- [ ] Facts, dates, spellings, and official titles verified against Tier 1/2 source.
- [ ] At least one `ContentSource` linked (mandatory hard validation for `CurrentAffair` — `BR-002`).
- [ ] `published_date` accurately set for current affairs; `last_verified_at` populated.
- [ ] Neutral, student-friendly, non-partisan educational tone.
- [ ] Original paraphrasing used (no copy-paste plagiarism from textbooks/news sites).
- [ ] Images verified for license/attribution (`UD-006`) and accompanied by descriptive `alt` text.
- [ ] Category, SubCategory, and Topic accurately assigned (avoid catch-all *General Knowledge* if a specific category fits).
- [ ] For MCQs: unambiguous stem, plausible distractors (avoid "All/None of the above" overuse), exactly 1 defensible correct answer, clear explanation, and duplicate check passed.

---

## 5. Categorization & Tagging Rules

1. **Specificity First:** Always classify into the most specific applicable `Category → SubCategory → Topic`. For example, *Chandrayaan-3* belongs under **Space and Astronomy → Indian Space Missions**, not *General Knowledge*.
2. **Primary Category Ownership:** Every article/question/quiz has one primary `Category` (and ideally one `Topic`). Cross-domain topics (e.g., *Paris Climate Agreement*) pick the dominant learning category (*Environment and Ecology*) with keywords indexed for search.
3. **Consistent Nomenclature:** Reuse canonical entity names and acronyms with full form on first mention in articles (e.g., *Indian Space Research Organisation (ISRO)*).

---

## 6. Duplicate Question Prevention Protocol (`FR-061`)

1. **Automated Normalization & Hashing:** On save, backend computes `normalized_hash = SHA256(lowercase + stripped punctuation + collapsed whitespace)` of `question_text` and flags exact matches within the database.
2. **Pre-Entry Search:** Editors search existing topic questions before authoring new MCQs to avoid paraphrased duplicates (e.g., asking the same capital/amendment fact identically twice).
3. **Conceptual Diversity:** When covering a high-yield topic (e.g., *Fundamental Rights*), vary angles (article number, purpose, landmark case, application) rather than repeating near-identical recall stems.
4. **Periodic Deduplication Audit:** Run a quarterly similarity review report across each category before bulk quiz assembly.

---

## 7. Staleness & Outdated Information Review Policy (`FR-062`)

GK content ages at different speeds. Every article, fact, and question carries `last_verified_at` and `next_review_date` according to its volatility class:

| Volatility Class | Examples | Review Interval (`next_review_date`) |
| --- | --- | --- |
| **Static / Low Volatility** | Ancient/Modern History, World Continents, Classical Physics, Classic Books | Every **12–24 months** |
| **Semi-Dynamic** | Constitutional Amendments, Protected Areas/UNESCO sites, Economic basics, Sports records | Every **6 months** |
| **High Volatility** | Current office-holders, Rankings/Indices, Government Schemes, Active Space Missions, Awards | Every **1–3 months** (or immediately upon major news event) |

- **Current Affairs Entries:** Never silently rewritten to change historical facts; corrections include an explicit editorial update note and refreshed `updated_at` / `last_verified_at`. Monthly summaries freeze cleanly as dated archives (`YYYY-MM`).
- **Reporting Broken/Incorrect Facts:** Post-MVP feature candidate ("Suggest a Correction" link on article/question review views) routed to Editors.

---

## 8. Content Formatting & Accessibility Standards

- **Articles:** Markdown (`UD-012`), clear `H2`/`H3` hierarchy (never skip heading levels; title is the single `H1`), bullet points, concise comparison tables, and a "Key Takeaways" box at the end for exam revision.
- **MCQs:** Concise stem (1–3 sentences), grammatically parallel options, avoid negative double-phrasing ("Which is NOT incorrect...") unless bolded and educationally justified.
- **Visuals:** Clean diagrams, maps, or properly licensed photos stored in external CDN storage (`UD-004`), optimized WebP/SVG formats, mandatory alt text.

---

## 9. Risk Mitigation Against Content Errors

| Risk | Impact | Mitigation |
| --- | --- | --- |
| AI hallucination slips into DB | High (loss of trust) | Strictly forbid auto-publishing; mandatory human verification + Tier 1/2 source (`BR-010`) |
| Outdated current affairs/ranks presented as current | High | `next_review_date` filter in Django Admin + explicit `published_date` on every brief |
| Copyright / image licensing infringement | High | Paraphrase text originally; track `license_note` & attribution on every image/source (`UD-006`) |
| Ambiguous or disputed MCQ keys | Medium | Peer review before publish; allow instant `ARCHIVED` rollback if contested |
