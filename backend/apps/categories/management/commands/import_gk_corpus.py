"""Idempotent, validated GK corpus importer with duplicate detection and target reporting."""

import json
import re
from datetime import date
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.text import slugify

from apps.articles.models import Article, ContentSource, ContentStatus, Fact, FactType, ReliabilityTier, SourceType
from apps.categories.models import Category, SubCategory, Topic
from apps.current_affairs.models import CurrentAffair, CurrentAffairSection
from apps.questions.models import Difficulty, Question, QuestionOption, compute_question_hash
from apps.quizzes.models import Quiz, QuizDifficulty, QuizQuestion, QuizType


LAUNCH_TARGETS = {
    "categories": 16,
    "articles": 50,
    "facts": 100,
    "questions": 500,
    "quizzes": 25,
    "current_affairs": 30,
}


def _normalize_text(value):
    cleaned = re.sub(r"[^a-z0-9\s]", "", (value or "").lower())
    return re.sub(r"\s+", " ", cleaned).strip()


class Command(BaseCommand):
    help = "Validate and import structured GK corpus JSON idempotently without auto-verifying AI-assisted entries."

    def add_arguments(self, parser):
        default_file = Path(__file__).resolve().parents[2] / "data" / "gk_corpus_expansion.json"
        parser.add_argument(
            "--file",
            type=str,
            default=str(default_file),
            help="Path to the corpus JSON file.",
        )
        parser.add_argument(
            "--status",
            type=str,
            choices=[ContentStatus.DRAFT, ContentStatus.IN_REVIEW],
            default=ContentStatus.IN_REVIEW,
            help="Initial workflow status for newly imported items (never auto-marks PUBLISHED/verified).",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Validate records and report duplicates/errors without writing to the database.",
        )
        parser.add_argument(
            "--report-only",
            action="store_true",
            help="Print current database content counts vs launch targets without importing.",
        )

    def handle(self, *args, **options):
        if options["report_only"]:
            self._print_report()
            return

        file_path = Path(options["file"])
        if not file_path.exists():
            raise CommandError(f"Corpus file not found: {file_path}")

        try:
            payload = json.loads(file_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            raise CommandError(f"Invalid JSON in {file_path}: {exc}") from exc

        initial_status = options["status"]
        dry_run = options["dry_run"]
        stats = {
            "created": 0,
            "skipped_duplicate": 0,
            "rejected": 0,
        }
        rejections = []

        def reject(entity, label, reason):
            stats["rejected"] += 1
            rejections.append(f"[{entity}] {label}: {reason}")

        with transaction.atomic():
            # 1. Sources
            source_map = {s.title.lower(): s for s in ContentSource.objects.all()}
            for item in payload.get("sources", []):
                title = (item.get("title") or "").strip()
                publisher = (item.get("publisher") or "").strip()
                if not title or not publisher:
                    reject("ContentSource", title or "<missing>", "title and publisher are required")
                    continue
                if title.lower() in source_map:
                    stats["skipped_duplicate"] += 1
                    continue
                src = ContentSource.objects.create(
                    title=title,
                    publisher=publisher,
                    source_type=item.get("source_type", SourceType.GOVERNMENT),
                    url=item.get("url", ""),
                    reliability_tier=item.get("reliability_tier", ReliabilityTier.PRIMARY),
                    license_note=item.get("license_note", ""),
                )
                source_map[title.lower()] = src
                stats["created"] += 1

            # 2. SubCategories
            cat_map = {c.slug: c for c in Category.objects.all()}
            sub_map = {s.slug: s for s in SubCategory.objects.all()}
            for item in payload.get("subcategories", []):
                cat = cat_map.get(item.get("category_slug"))
                name = (item.get("name") or "").strip()
                slug = (item.get("slug") or slugify(name)).strip()
                if not cat or not name or not slug:
                    reject("SubCategory", name or slug or "<missing>", "valid category_slug, name, and slug required")
                    continue
                if slug in sub_map:
                    stats["skipped_duplicate"] += 1
                    continue
                sub = SubCategory.objects.create(
                    category=cat,
                    name=name,
                    slug=slug,
                    description=item.get("description", ""),
                    display_order=item.get("display_order", 10),
                    is_active=True,
                )
                sub_map[slug] = sub
                stats["created"] += 1

            # 3. Topics
            topic_map = {t.slug: t for t in Topic.objects.all()}
            for item in payload.get("topics", []):
                sub = sub_map.get(item.get("subcategory_slug"))
                name = (item.get("name") or "").strip()
                slug = (item.get("slug") or slugify(name)).strip()
                if not sub or not name or not slug:
                    reject("Topic", name or slug or "<missing>", "valid subcategory_slug, name, and slug required")
                    continue
                if slug in topic_map:
                    stats["skipped_duplicate"] += 1
                    continue
                topic = Topic.objects.create(
                    subcategory=sub,
                    name=name,
                    slug=slug,
                    description=item.get("summary") or item.get("description", ""),
                    is_active=True,
                )
                topic_map[slug] = topic
                stats["created"] += 1

            # 4. Articles
            existing_article_slugs = set(Article.objects.values_list("slug", flat=True))
            for item in payload.get("articles", []):
                title = (item.get("title") or "").strip()
                slug = (item.get("slug") or slugify(title)).strip()
                cat = cat_map.get(item.get("category_slug"))
                summary = (item.get("summary") or "").strip()
                body = (item.get("content_markdown") or "").strip()
                src_titles = item.get("sources") or []
                resolved_sources = [source_map[s.lower()] for s in src_titles if s.lower() in source_map]
                if not title or not slug or not cat or not summary or not body or not resolved_sources:
                    reject("Article", title or slug or "<missing>", "missing required fields or valid ContentSource")
                    continue
                if slug in existing_article_slugs:
                    stats["skipped_duplicate"] += 1
                    continue
                article = Article.objects.create(
                    category=cat,
                    topic=topic_map.get(item.get("topic_slug")),
                    title=title,
                    slug=slug,
                    summary=summary,
                    content_markdown=body,
                    status=initial_status,
                    is_featured=bool(item.get("is_featured", False)),
                )
                article.sources.add(*resolved_sources)
                existing_article_slugs.add(slug)
                stats["created"] += 1

            # 5. Facts
            existing_fact_hashes = {_normalize_text(c) for c in Fact.objects.values_list("content", flat=True)}
            for item in payload.get("facts", []):
                content = (item.get("content") or "").strip()
                cat = cat_map.get(item.get("category_slug"))
                src_title = (item.get("source") or "").strip()
                src = source_map.get(src_title.lower())
                if not content or not cat or not src:
                    reject("Fact", item.get("title") or content[:40] or "<missing>", "content, category_slug, and valid source required")
                    continue
                norm = _normalize_text(content)
                if norm in existing_fact_hashes:
                    stats["skipped_duplicate"] += 1
                    continue
                Fact.objects.create(
                    category=cat,
                    topic=topic_map.get(item.get("topic_slug")),
                    source=src,
                    title=(item.get("title") or "").strip(),
                    content=content,
                    fact_type=item.get("fact_type", FactType.GENERAL),
                    status=initial_status,
                )
                existing_fact_hashes.add(norm)
                stats["created"] += 1

            # 6. Questions (MCQs)
            existing_q_hashes = set(Question.objects.values_list("normalized_hash", flat=True))
            q_hash_map = {q.normalized_hash: q for q in Question.objects.all()}
            for item in payload.get("questions", []):
                q_text = (item.get("question_text") or "").strip()
                cat = cat_map.get(item.get("category_slug"))
                src = source_map.get((item.get("source") or "").strip().lower())
                options_data = item.get("options") or []
                correct_count = sum(1 for opt in options_data if opt.get("is_correct"))
                if not q_text or not cat or not src or len(options_data) != 4 or correct_count != 1:
                    reject(
                        "Question",
                        q_text[:50] or "<missing>",
                        "requires question_text, category_slug, valid source, 4 options, and exactly 1 correct option",
                    )
                    continue
                q_hash = compute_question_hash(q_text)
                if q_hash in existing_q_hashes:
                    stats["skipped_duplicate"] += 1
                    continue
                question = Question.objects.create(
                    category=cat,
                    topic=topic_map.get(item.get("topic_slug")),
                    source=src,
                    question_text=q_text,
                    difficulty=item.get("difficulty", Difficulty.MEDIUM),
                    explanation=(item.get("explanation") or "").strip(),
                    status=initial_status,
                    is_active=True,
                )
                for idx, opt in enumerate(options_data, start=1):
                    QuestionOption.objects.create(
                        question=question,
                        option_label=opt.get("option_label") or chr(64 + idx),
                        option_text=(opt.get("option_text") or "").strip(),
                        is_correct=bool(opt.get("is_correct", False)),
                        display_order=idx,
                    )
                existing_q_hashes.add(q_hash)
                q_hash_map[q_hash] = question
                stats["created"] += 1

            # 7. Quizzes (referencing existing Questions)
            existing_quiz_slugs = set(Quiz.objects.values_list("slug", flat=True))
            for item in payload.get("quizzes", []):
                title = (item.get("title") or "").strip()
                slug = (item.get("slug") or slugify(title)).strip()
                cat = cat_map.get(item.get("category_slug"))
                q_texts = item.get("question_texts") or []
                matched_questions = []
                for qt in q_texts:
                    qh = compute_question_hash(qt)
                    if qh in q_hash_map:
                        matched_questions.append(q_hash_map[qh])
                if not title or not slug or not cat or not matched_questions:
                    reject("Quiz", title or slug or "<missing>", "requires title, slug, category_slug, and >=1 matching question")
                    continue
                if slug in existing_quiz_slugs:
                    stats["skipped_duplicate"] += 1
                    continue
                quiz = Quiz.objects.create(
                    category=cat,
                    topic=topic_map.get(item.get("topic_slug")),
                    title=title,
                    slug=slug,
                    description=(item.get("description") or "").strip(),
                    quiz_type=item.get("quiz_type", QuizType.CATEGORY),
                    difficulty=item.get("difficulty", QuizDifficulty.MIXED),
                    is_timed=bool(item.get("is_timed", False)),
                    time_limit_seconds=item.get("time_limit_seconds"),
                    status=initial_status,
                )
                for order_idx, question in enumerate(matched_questions, start=1):
                    QuizQuestion.objects.create(quiz=quiz, question=question, display_order=order_idx)
                existing_quiz_slugs.add(slug)
                stats["created"] += 1

            # 8. Current Affairs (BR-002 enforced)
            existing_ca_slugs = set(CurrentAffair.objects.values_list("slug", flat=True))
            for item in payload.get("current_affairs", []):
                headline = (item.get("headline") or "").strip()
                slug = (item.get("slug") or slugify(headline)).strip()
                summary = (item.get("summary") or "").strip()
                body = (item.get("content_markdown") or "").strip()
                pub_date_raw = item.get("published_date")
                try:
                    pub_date = date.fromisoformat(pub_date_raw) if isinstance(pub_date_raw, str) else pub_date_raw
                except ValueError:
                    pub_date = None
                section = item.get("section", CurrentAffairSection.NATIONAL)
                src_titles = item.get("sources") or []
                resolved_sources = [source_map[s.lower()] for s in src_titles if s.lower() in source_map]
                if not headline or not slug or not summary or not body or not pub_date or not resolved_sources:
                    reject("CurrentAffair", headline or slug or "<missing>", "BR-002 requires headline, summary, body, published_date, and >=1 ContentSource")
                    continue
                if slug in existing_ca_slugs:
                    stats["skipped_duplicate"] += 1
                    continue
                ca = CurrentAffair.objects.create(
                    category=cat_map.get(item.get("category_slug")),
                    headline=headline,
                    slug=slug,
                    summary=summary,
                    content_markdown=body,
                    section=section,
                    published_date=pub_date,
                    scheme_metadata=item.get("scheme_metadata"),
                    status=initial_status,
                )
                ca.sources.add(*resolved_sources)
                existing_ca_slugs.add(slug)
                stats["created"] += 1

            if dry_run:
                transaction.set_rollback(True)

        mode_label = "DRY RUN (rolled back)" if dry_run else "COMMITTED"
        self.stdout.write(
            self.style.SUCCESS(
                f"Import complete [{mode_label}] -> created={stats['created']}, "
                f"skipped_duplicate={stats['skipped_duplicate']}, rejected={stats['rejected']}"
            )
        )
        for msg in rejections:
            self.stdout.write(self.style.WARNING(f"  REJECTED: {msg}"))

        self._print_report()

    def _print_report(self):
        rows = [
            ("Categories", Category.objects.filter(is_active=True).count(), Category.objects.filter(is_active=True).count(), LAUNCH_TARGETS["categories"]),
            ("Articles", Article.objects.count(), Article.objects.filter(status=ContentStatus.PUBLISHED).count(), LAUNCH_TARGETS["articles"]),
            ("Facts", Fact.objects.count(), Fact.objects.filter(status=ContentStatus.PUBLISHED).count(), LAUNCH_TARGETS["facts"]),
            ("MCQs", Question.objects.count(), Question.objects.filter(status=ContentStatus.PUBLISHED).count(), LAUNCH_TARGETS["questions"]),
            ("Quizzes", Quiz.objects.count(), Quiz.objects.filter(status=ContentStatus.PUBLISHED).count(), LAUNCH_TARGETS["quizzes"]),
            ("Current Affairs", CurrentAffair.objects.count(), CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED).count(), LAUNCH_TARGETS["current_affairs"]),
        ]
        self.stdout.write("\n=== KnowSphere Content Corpus Report ===")
        for label, total, published, target in rows:
            gap = max(0, target - total)
            self.stdout.write(
                f"- {label:<16} total={total:<4} published={published:<4} target={target:<4} remaining_gap={gap}"
            )
