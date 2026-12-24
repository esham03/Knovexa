"""Additional remediation tests for KnowSphere Phases 11-15 (auth, content, dashboard, search, media, importer)."""

import io
import json
import tempfile
from datetime import date, timedelta
from pathlib import Path

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError
from django.core.files.storage import default_storage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from PIL import Image
from rest_framework.test import APIClient

from apps.achievements.models import Achievement, AchievementCriteriaType
from apps.analytics.models import DailyActivity
from apps.articles.admin import ArticleAdmin
from apps.articles.admin_filters import ReviewStatusFilter
from apps.articles.models import Article, ContentSource, ContentStatus, Fact, FactType
from apps.bookmarks.models import Bookmark
from apps.categories.models import Category, SubCategory, Topic
from apps.current_affairs.models import CurrentAffair, CurrentAffairSection
from apps.questions.models import Difficulty, Question, QuestionOption
from apps.quizzes.models import Quiz, QuizQuestion
from apps.results.models import QuizAttempt

User = get_user_model()


class Phase11To15Tests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.student = User.objects.create_user(
            username="student_p11",
            email="student_p11@example.com",
            full_name="Student P11",
            password="StrongPassword123!",
            role="STUDENT",
        )
        self.editor = User.objects.create_user(
            username="editor_p11",
            email="editor_p11@example.com",
            full_name="Editor P11",
            password="StrongPassword123!",
            role="CONTENT_EDITOR",
            is_staff=True,
        )
        self.admin_user = User.objects.create_user(
            username="admin_p11",
            email="admin_p11@example.com",
            full_name="Admin P11",
            password="StrongPassword123!",
            role="ADMIN",
            is_staff=True,
        )

        self.cat = Category.objects.create(name="Polity", slug="polity-test", is_active=True)
        self.sub = SubCategory.objects.create(
            category=self.cat, name="Constitution", slug="constitution-test", is_active=True
        )
        self.topic = Topic.objects.create(
            subcategory=self.sub, name="Fundamental Rights", slug="fundamental-rights-test", is_active=True
        )
        self.source = ContentSource.objects.create(
            title="Constitution of India",
            publisher="Ministry of Law",
        )

        self.pub_article = Article.objects.create(
            category=self.cat,
            topic=self.topic,
            title="Published Polity Guide",
            slug="published-polity-guide",
            summary="Summary",
            content_markdown="Body text for Fundamental Rights.",
            status=ContentStatus.PUBLISHED,
            next_review_date=date.today() - timedelta(days=5),
        )
        self.pub_article.sources.add(self.source)

        self.draft_article = Article.objects.create(
            category=self.cat,
            title="Secret Draft Article",
            slug="secret-draft-article",
            summary="Draft summary",
            content_markdown="Secret draft content.",
            status=ContentStatus.DRAFT,
            next_review_date=date.today() + timedelta(days=10),
        )

        self.fact_pub = Fact.objects.create(
            category=self.cat,
            topic=self.topic,
            source=self.source,
            title="Published Polity Fact",
            content="Article 14 guarantees equality before the law.",
            fact_type=FactType.INDIAN,
            status=ContentStatus.PUBLISHED,
            featured_date=date.today(),
        )

        self.ca_pub = CurrentAffair.objects.create(
            category=self.cat,
            headline="ISRO Public Milestone",
            slug="isro-public-milestone",
            summary="Public summary",
            content_markdown="Detailed public brief.",
            section=CurrentAffairSection.SCIENCE_TECH,
            published_date=date(2025, 5, 14),
            status=ContentStatus.PUBLISHED,
        )
        self.ca_pub.sources.add(self.source)

        self.ca_draft = CurrentAffair.objects.create(
            category=self.cat,
            headline="Hidden Draft Current Affair",
            slug="hidden-draft-ca",
            summary="Draft",
            content_markdown="Draft body",
            section=CurrentAffairSection.NATIONAL,
            published_date=date(2025, 5, 15),
            status=ContentStatus.DRAFT,
        )

        self.q1 = Question.objects.create(
            category=self.cat,
            source=self.source,
            question_text="Which Article guarantees Equality before Law?",
            difficulty=Difficulty.EASY,
            status=ContentStatus.PUBLISHED,
            is_active=True,
        )
        QuestionOption.objects.create(question=self.q1, option_label="A", option_text="Article 14", is_correct=True, display_order=1)
        QuestionOption.objects.create(question=self.q1, option_label="B", option_text="Article 19", is_correct=False, display_order=2)
        QuestionOption.objects.create(question=self.q1, option_label="C", option_text="Article 21", is_correct=False, display_order=3)
        QuestionOption.objects.create(question=self.q1, option_label="D", option_text="Article 32", is_correct=False, display_order=4)

        self.quiz = Quiz.objects.create(
            category=self.cat,
            title="Polity Quick Quiz",
            slug="polity-quick-quiz",
            status=ContentStatus.PUBLISHED,
        )
        QuizQuestion.objects.create(quiz=self.quiz, question=self.q1, display_order=1)

    def test_phase11_admin_registrations_filters_and_editorial_group(self):
        for model in [
            User, Category, SubCategory, Topic, ContentSource, Article, Fact,
            Question, Quiz, QuizAttempt, Bookmark, CurrentAffair, Achievement, DailyActivity,
        ]:
            self.assertTrue(admin.site.is_registered(model), f"{model.__name__} not registered in Django Admin")

        call_command("setup_editorial_groups")
        group = Group.objects.get(name="Content Editors")
        self.assertEqual(group.permissions.count(), 27)

        # Verify ReviewStatusFilter branches (overdue, upcoming_30, unverified)
        model_admin = ArticleAdmin(Article, admin.site)
        for key in ["overdue", "upcoming_30", "unverified"]:
            flt = ReviewStatusFilter(None, {"review_status": key}, Article, model_admin)
            qs = flt.queryset(None, Article.objects.all())
            self.assertIsNotNone(qs)

        # Verify BR-002 & BR-007 backend model validation
        ca_no_src = CurrentAffair.objects.create(
            headline="No Source CA",
            slug="no-source-ca",
            summary="Summary",
            content_markdown="Body",
            section=CurrentAffairSection.NATIONAL,
            published_date=date(2025, 5, 1),
            status=ContentStatus.PUBLISHED,
        )
        with self.assertRaises(ValidationError):
            ca_no_src.clean()

        empty_quiz = Quiz.objects.create(
            title="Empty Quiz",
            slug="empty-quiz-br007",
            status=ContentStatus.PUBLISHED,
        )
        with self.assertRaises(ValidationError):
            empty_quiz.clean()

    def test_phase11_admin_analytics_rbac(self):
        res_anon = self.client.get("/api/v1/admin/analytics/overview/")
        self.assertEqual(res_anon.status_code, 401)

        self.client.force_authenticate(user=self.student)
        res_student = self.client.get("/api/v1/admin/analytics/overview/")
        self.assertEqual(res_student.status_code, 403)

        self.client.force_authenticate(user=self.editor)
        res_editor = self.client.get("/api/v1/admin/analytics/overview/")
        self.assertEqual(res_editor.status_code, 200)
        self.assertIn("content", res_editor.data)
        self.assertIn("articles", res_editor.data["content"])
        self.assertNotIn("platform", res_editor.data)

        self.client.force_authenticate(user=self.admin_user)
        res_admin = self.client.get("/api/v1/admin/analytics/overview/")
        self.assertEqual(res_admin.status_code, 200)
        self.assertIn("platform", res_admin.data)

    def test_phase12_current_affairs_filters_and_monthly_digest(self):
        res_date = self.client.get("/api/v1/current-affairs/?date=2025-05-14")
        self.assertEqual(res_date.status_code, 200)
        self.assertEqual(len(res_date.data["results"]), 1)
        self.assertEqual(res_date.data["results"][0]["slug"], "isro-public-milestone")

        res_month = self.client.get("/api/v1/current-affairs/?month=2025-05")
        self.assertEqual(res_month.status_code, 200)
        self.assertEqual(len(res_month.data["results"]), 1)

        res_months = self.client.get("/api/v1/current-affairs/months/")
        self.assertEqual(res_months.status_code, 200)
        self.assertTrue(any(m["month"] == "2025-05" for m in res_months.data))

        res_digest = self.client.get("/api/v1/current-affairs/monthly/2025-05/")
        self.assertEqual(res_digest.status_code, 200)
        self.assertEqual(res_digest.data["total_entries"], 1)

        res_detail = self.client.get("/api/v1/current-affairs/isro-public-milestone/")
        self.assertEqual(res_detail.status_code, 200)
        self.assertEqual(res_detail.data["headline"], "ISRO Public Milestone")

        res_draft_detail = self.client.get("/api/v1/current-affairs/hidden-draft-ca/")
        self.assertEqual(res_draft_detail.status_code, 404)

    def test_phase12_search_and_suggestions_edge_cases(self):
        res_empty = self.client.get("/api/v1/search/?q=")
        self.assertEqual(res_empty.status_code, 200)
        self.assertEqual(sum(res_empty.data["counts"].values()), 0)

        res_pub = self.client.get("/api/v1/search/?q=Polity&category=polity-test")
        self.assertEqual(res_pub.status_code, 200)
        self.assertGreaterEqual(res_pub.data["counts"]["articles"], 1)

        res_draft = self.client.get("/api/v1/search/?q=Secret")
        self.assertEqual(res_draft.status_code, 200)
        self.assertEqual(res_draft.data["counts"]["articles"], 0)

        res_short = self.client.get("/api/v1/search/suggestions/?q=a")
        self.assertEqual(res_short.status_code, 200)
        self.assertEqual(res_short.data["suggestions"], [])

        res_suggest = self.client.get("/api/v1/search/suggestions/?q=Polity")
        self.assertEqual(res_suggest.status_code, 200)
        titles = [s["title"] for s in res_suggest.data["suggestions"]]
        self.assertIn("Published Polity Guide", titles)
        self.assertNotIn("Secret Draft Article", titles)

    def test_phase13_import_gk_corpus_full_entities_and_report_only(self):
        payload = {
            "sources": [{"title": "NCERT Test Source", "publisher": "NCERT"}],
            "subcategories": [{"category_slug": "polity-test", "name": "Parliament", "slug": "parliament-test"}],
            "topics": [{"subcategory_slug": "parliament-test", "name": "Lok Sabha", "slug": "lok-sabha-test"}],
            "articles": [
                {
                    "title": "Imported Polity Note",
                    "slug": "imported-polity-note",
                    "category_slug": "polity-test",
                    "topic_slug": "lok-sabha-test",
                    "summary": "Concise summary",
                    "content_markdown": "Body content",
                    "sources": ["NCERT Test Source"],
                },
                {
                    "title": "Invalid Article Missing Source",
                    "slug": "invalid-article-no-src",
                    "category_slug": "polity-test",
                    "summary": "Summary",
                    "content_markdown": "Body",
                    "sources": [],
                },
            ],
            "facts": [
                {
                    "title": "Imported Fact",
                    "content": "The Lok Sabha is the lower house of India's Parliament.",
                    "category_slug": "polity-test",
                    "source": "NCERT Test Source",
                }
            ],
            "questions": [
                {
                    "question_text": "What is the minimum age to be a Lok Sabha MP?",
                    "category_slug": "polity-test",
                    "difficulty": "EASY",
                    "source": "NCERT Test Source",
                    "options": [
                        {"option_text": "21 years", "is_correct": False},
                        {"option_text": "25 years", "is_correct": True},
                        {"option_text": "30 years", "is_correct": False},
                        {"option_text": "35 years", "is_correct": False},
                    ],
                }
            ],
            "quizzes": [
                {
                    "title": "Lok Sabha Drill",
                    "slug": "lok-sabha-drill",
                    "category_slug": "polity-test",
                    "question_texts": ["What is the minimum age to be a Lok Sabha MP?"],
                }
            ],
            "current_affairs": [
                {
                    "headline": "Parliament Winter Session Overview",
                    "slug": "parliament-winter-session-overview",
                    "category_slug": "polity-test",
                    "section": "NATIONAL",
                    "published_date": "2024-12-01",
                    "summary": "Session summary.",
                    "content_markdown": "Detailed session notes.",
                    "sources": ["NCERT Test Source"],
                }
            ],
        }
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as tmp:
            json.dump(payload, tmp)
            tmp_path = tmp.name

        try:
            call_command("import_gk_corpus", report_only=True)
            call_command("import_gk_corpus", file=tmp_path, dry_run=True)
            self.assertFalse(Article.objects.filter(slug="imported-polity-note").exists())

            call_command("import_gk_corpus", file=tmp_path)
            imported = Article.objects.get(slug="imported-polity-note")
            self.assertEqual(imported.status, ContentStatus.IN_REVIEW)
            self.assertIsNone(imported.verified_by)
            self.assertTrue(Fact.objects.filter(title="Imported Fact", status=ContentStatus.IN_REVIEW).exists())
            self.assertTrue(Quiz.objects.filter(slug="lok-sabha-drill", status=ContentStatus.IN_REVIEW).exists())
            self.assertTrue(CurrentAffair.objects.filter(slug="parliament-winter-session-overview").exists())

            # Second run must skip all duplicates cleanly
            call_command("import_gk_corpus", file=tmp_path)
            self.assertEqual(Article.objects.filter(slug="imported-polity-note").count(), 1)
        finally:
            Path(tmp_path).unlink(missing_ok=True)

    def test_phase14_openapi_schema_and_media_upload_validation(self):
        res_schema = self.client.get("/api/v1/schema/")
        self.assertEqual(res_schema.status_code, 200)

        self.client.force_authenticate(user=self.student)
        res_forbidden = self.client.post("/api/v1/admin/media/upload/", {}, format="multipart")
        self.assertEqual(res_forbidden.status_code, 403)

        self.client.force_authenticate(user=self.editor)
        res_missing = self.client.post("/api/v1/admin/media/upload/", {}, format="multipart")
        self.assertEqual(res_missing.status_code, 400)

        bad_file = SimpleUploadedFile("bad.txt", b"not an image", content_type="text/plain")
        res_bad = self.client.post("/api/v1/admin/media/upload/", {"file": bad_file}, format="multipart")
        self.assertEqual(res_bad.status_code, 400)

        corrupt_png = SimpleUploadedFile("corrupt.png", b"\x89PNG\r\n\x1a\ncorrupt", content_type="image/png")
        res_corrupt = self.client.post("/api/v1/admin/media/upload/", {"file": corrupt_png}, format="multipart")
        self.assertEqual(res_corrupt.status_code, 400)

        buf = io.BytesIO()
        Image.new("RGB", (10, 10), color="navy").save(buf, format="PNG")
        buf.seek(0)
        good_file = SimpleUploadedFile("test.png", buf.read(), content_type="image/png")
        res_ok = self.client.post("/api/v1/admin/media/upload/", {"file": good_file}, format="multipart")
        self.assertEqual(res_ok.status_code, 201)
        if res_ok.data.get("filename"):
            default_storage.delete(res_ok.data["filename"])

    def test_phase15_sitemap_and_public_article_fact_dashboard_flows(self):
        res = self.client.get("/sitemap.xml")
        self.assertEqual(res.status_code, 200)
        self.assertIn("application/xml", res["Content-Type"])
        body = res.content.decode("utf-8")
        self.assertIn("/articles/published-polity-guide", body)
        self.assertNotIn("/articles/secret-draft-article", body)
        self.assertIn("/current-affairs/isro-public-milestone", body)
        self.assertNotIn("/current-affairs/hidden-draft-ca", body)

        # Public article & fact endpoints
        self.assertEqual(self.client.get("/api/v1/articles/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/articles/published-polity-guide/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/articles/published-polity-guide/related/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/facts/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/facts/daily/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/facts/random/").status_code, 200)

        # Auth + Dashboard endpoints
        res_reg = self.client.post(
            "/api/v1/auth/register/",
            {
                "username": "new_student_p15",
                "email": "new_student_p15@example.com",
                "full_name": "New Student",
                "password": "StrongPassword123!",
                "password_confirm": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(res_reg.status_code, 201)
        access = res_reg.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        self.assertEqual(self.client.get("/api/v1/users/me/").status_code, 200)
        self.assertEqual(
            self.client.post("/api/v1/articles/published-polity-guide/mark-read/").status_code,
            200,
        )
        Achievement.objects.create(
            code="first-quiz",
            name="First Quiz",
            description="Complete a quiz",
            criteria_type=AchievementCriteriaType.QUIZZES_COMPLETED,
            criteria_threshold=1,
        )
        self.assertEqual(self.client.get("/api/v1/dashboard/summary/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/dashboard/analytics/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/dashboard/activity/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/dashboard/progress/").status_code, 200)
        self.assertEqual(self.client.get("/api/v1/dashboard/achievements/").status_code, 200)

        # Logout returns 204 No Content
        res_logout = self.client.post("/api/v1/auth/logout/", format="json")
        self.assertEqual(res_logout.status_code, 204)
