"""
Comprehensive backend test suite for KnowSphere Phases 7-10:
- Model constraints & integrity (BR-001..BR-008)
- JWT Auth lifecycle, HttpOnly cookie refresh rotation, logout blacklist, role tampering guard
- Strict zero pre-submission quiz answer leakage audit
- Atomic grading, double-submit 409 conflict, timer expiry, owner isolation
- Bookmarks, DailyActivity, streaks, achievements, dashboard analytics
"""

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.achievements.models import Achievement, AchievementCriteriaType
from apps.articles.models import Article, ContentSource, ContentStatus, Fact, FactType
from apps.bookmarks.models import Bookmark, BookmarkTargetType
from apps.categories.models import Category, SubCategory, Topic
from apps.current_affairs.models import CurrentAffair, CurrentAffairSection
from apps.questions.models import Difficulty, Question, QuestionOption
from apps.quizzes.models import Quiz, QuizDifficulty, QuizQuestion, QuizType
from apps.results.models import AttemptStatus, QuizAttempt

User = get_user_model()


def _assert_no_answer_leak(testcase, obj, path="root"):
    forbidden = {"is_correct", "explanation", "correct_option_id"}
    if isinstance(obj, dict):
        for k, v in obj.items():
            testcase.assertNotIn(
                k, forbidden, f"SECURITY LEAK: key '{k}' exposed pre-submission at {path}"
            )
            _assert_no_answer_leak(testcase, v, f"{path}.{k}")
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            _assert_no_answer_leak(testcase, item, f"{path}[{i}]")


class KnowSphereBackendTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.source = ContentSource.objects.create(
            title="Constitution of India",
            publisher="Legislative Department",
            url="https://legislative.gov.in",
        )
        self.category = Category.objects.create(
            name="Indian Polity", slug="indian-polity", is_featured=True, is_active=True
        )
        self.sub = SubCategory.objects.create(
            category=self.category, name="Framework", slug="framework"
        )
        self.topic = Topic.objects.create(
            subcategory=self.sub, name="Rights", slug="rights"
        )
        self.article = Article.objects.create(
            category=self.category,
            topic=self.topic,
            title="Fundamental Rights",
            slug="fundamental-rights",
            summary="Summary text",
            content_markdown="## Heading\n\nBody text with twenty words " * 2,
            status=ContentStatus.PUBLISHED,
            is_featured=True,
            published_at=timezone.now(),
        )
        self.article.sources.add(self.source)
        self.draft_article = Article.objects.create(
            category=self.category,
            title="Secret Draft",
            slug="secret-draft",
            summary="Draft summary",
            content_markdown="Draft body",
            status=ContentStatus.DRAFT,
        )
        self.fact = Fact.objects.create(
            category=self.category,
            source=self.source,
            title="Fact 1",
            content="Article 17 abolishes untouchability.",
            fact_type=FactType.INDIAN,
            featured_date=timezone.now().date(),
            status=ContentStatus.PUBLISHED,
        )
        self.q1 = Question.objects.create(
            category=self.category,
            topic=self.topic,
            source=self.source,
            question_text="Which article abolishes untouchability?",
            difficulty=Difficulty.EASY,
            explanation="Article 17 abolishes untouchability.",
            status=ContentStatus.PUBLISHED,
            daily_featured_date=timezone.now().date(),
        )
        self.q1_a = QuestionOption.objects.create(question=self.q1, option_label="A", option_text="14", is_correct=False, display_order=1)
        self.q1_b = QuestionOption.objects.create(question=self.q1, option_label="B", option_text="17", is_correct=True, display_order=2)

        self.q2 = Question.objects.create(
            category=self.category,
            topic=self.topic,
            source=self.source,
            question_text="Which article covers constitutional remedies?",
            difficulty=Difficulty.EASY,
            explanation="Article 32 guarantees remedies.",
            status=ContentStatus.PUBLISHED,
        )
        self.q2_a = QuestionOption.objects.create(question=self.q2, option_label="A", option_text="32", is_correct=True, display_order=1)
        self.q2_b = QuestionOption.objects.create(question=self.q2, option_label="B", option_text="44", is_correct=False, display_order=2)

        self.quiz = Quiz.objects.create(
            category=self.category,
            title="Polity Quick Quiz",
            slug="polity-quick-quiz",
            quiz_type=QuizType.DAILY,
            difficulty=QuizDifficulty.EASY,
            is_timed=True,
            time_limit_seconds=120,
            daily_date=timezone.now().date(),
            status=ContentStatus.PUBLISHED,
            published_at=timezone.now(),
        )
        QuizQuestion.objects.create(quiz=self.quiz, question=self.q1, display_order=1, marks=1)
        QuizQuestion.objects.create(quiz=self.quiz, question=self.q2, display_order=2, marks=1)

        Achievement.objects.create(
            code="FIRST_QUIZ",
            name="First Steps",
            description="Complete 1 quiz",
            criteria_type=AchievementCriteriaType.QUIZZES_COMPLETED,
            criteria_threshold=1,
            points=10,
        )

    def _register_and_auth(self, username="student1", email="student1@example.com"):
        res = self.client.post(
            "/api/v1/auth/register/",
            {
                "full_name": "Test Student",
                "username": username,
                "email": email,
                "password": "StrongPassword!99",
                "password_confirm": "StrongPassword!99",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201, res.data)
        token = res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return res.data

    def test_health_and_public_read_isolation(self):
        health = self.client.get("/api/v1/health/")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.data["database"], "connected")

        articles = self.client.get("/api/v1/articles/")
        self.assertEqual(articles.status_code, 200)
        slugs = [a["slug"] for a in articles.data["results"]]
        self.assertIn("fundamental-rights", slugs)
        self.assertNotIn("secret-draft", slugs)

        draft_res = self.client.get("/api/v1/articles/secret-draft/")
        self.assertEqual(draft_res.status_code, 404)

    def test_model_integrity_constraints(self):
        # Single correct option per question
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                QuestionOption.objects.create(
                    question=self.q1, option_label="C", option_text="19", is_correct=True
                )

        # Duplicate question hash consistency
        q_dup = Question.objects.create(
            category=self.category,
            question_text="  Which article abolishes UNTOUCHABILITY?! ",
            status=ContentStatus.DRAFT,
        )
        self.assertEqual(q_dup.normalized_hash, self.q1.normalized_hash)

        # CurrentAffair BR-002 requires source before publish
        ca = CurrentAffair.objects.create(
            headline="No Source Test",
            slug="no-source-test",
            summary="Sum",
            content_markdown="Body",
            section=CurrentAffairSection.NATIONAL,
            published_date=timezone.now().date(),
            status=ContentStatus.PUBLISHED,
        )
        with self.assertRaises(ValidationError):
            ca.clean()

        # Bookmark single target CHECK constraint
        user = User.objects.create_user("u@x.com", "ux", "User X", "StrongPass!123")
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Bookmark.objects.create(
                    user=user,
                    target_type=BookmarkTargetType.ARTICLE,
                    article=self.article,
                    fact=self.fact,
                )

    def test_auth_lifecycle_cookie_and_role_tampering(self):
        data = self._register_and_auth()
        self.assertEqual(data["user"]["role"], "STUDENT")
        self.assertIn("ks_refresh_token", self.client.cookies)

        # Attempt role tampering via PATCH /users/me/
        patch_res = self.client.patch(
            "/api/v1/users/me/",
            {"full_name": "Updated Name", "role": "ADMIN", "is_staff": True, "is_superuser": True},
            format="json",
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data["role"], "STUDENT")
        self.assertEqual(patch_res.data["full_name"], "Updated Name")

        # Refresh rotates token via cookie
        self.client.credentials()
        ref_res = self.client.post("/api/v1/auth/token/refresh/")
        self.assertEqual(ref_res.status_code, 200)
        self.assertIn("access", ref_res.data)

        # Logout clears & blacklists
        out_res = self.client.post("/api/v1/auth/logout/")
        self.assertEqual(out_res.status_code, 204)

    def test_quiz_zero_answer_leakage_grading_and_double_submit(self):
        # Daily GK Question pre-submit check
        dq = self.client.get("/api/v1/quizzes/daily-question/")
        self.assertEqual(dq.status_code, 200)
        _assert_no_answer_leak(self, dq.data, "daily-question")

        # Daily GK Question evaluate after submit
        chk = self.client.post(
            "/api/v1/quizzes/daily-question/check/",
            {"question_id": self.q1.id, "selected_option_id": self.q1_b.id},
            format="json",
        )
        self.assertEqual(chk.status_code, 200)
        self.assertTrue(chk.data["is_correct"])
        self.assertEqual(chk.data["correct_option_id"], self.q1_b.id)

        # Auth required to start full quiz
        unauth_start = self.client.post(f"/api/v1/quizzes/{self.quiz.slug}/start/")
        self.assertEqual(unauth_start.status_code, 401)

        self._register_and_auth("quizuser", "quiz@example.com")
        start_res = self.client.post(f"/api/v1/quizzes/{self.quiz.slug}/start/")
        self.assertEqual(start_res.status_code, 201)
        _assert_no_answer_leak(self, start_res.data, "quiz-start")

        attempt_id = start_res.data["attempt_id"]

        # Incremental save returns zero correctness info
        save_res = self.client.post(
            f"/api/v1/attempts/{attempt_id}/answers/",
            {"question_id": self.q1.id, "selected_option_id": self.q1_b.id},
            format="json",
        )
        self.assertEqual(save_res.status_code, 200)
        _assert_no_answer_leak(self, save_res.data, "save-answer")

        # Viewing result before submit returns 409
        premature = self.client.get(f"/api/v1/attempts/{attempt_id}/result/")
        self.assertEqual(premature.status_code, 409)

        # Submit (1 right, 1 wrong -> 50%)
        sub_res = self.client.post(
            f"/api/v1/attempts/{attempt_id}/submit/",
            {"answers": [{"question_id": self.q2.id, "selected_option_id": self.q2_b.id}]},
            format="json",
        )
        self.assertEqual(sub_res.status_code, 200)
        self.assertEqual(sub_res.data["correct_count"], 1)
        self.assertEqual(sub_res.data["incorrect_count"], 1)
        self.assertEqual(float(sub_res.data["percentage"]), 50.0)
        self.assertTrue(len(sub_res.data["newly_unlocked_achievements"]) >= 1)

        # Double submit blocked with 409
        dup_sub = self.client.post(f"/api/v1/attempts/{attempt_id}/submit/", {}, format="json")
        self.assertEqual(dup_sub.status_code, 409)

        # Owner isolation: another student cannot read this attempt result
        other_client = APIClient()
        other_reg = other_client.post(
            "/api/v1/auth/register/",
            {
                "full_name": "Other Student",
                "username": "other1",
                "email": "other1@example.com",
                "password": "StrongPassword!99",
                "password_confirm": "StrongPassword!99",
            },
            format="json",
        )
        other_client.credentials(HTTP_AUTHORIZATION=f"Bearer {other_reg.data['access']}")
        forbidden = other_client.get(f"/api/v1/attempts/{attempt_id}/result/")
        self.assertEqual(forbidden.status_code, 404)

        # Dashboard summary reflects attempt & streak
        summary = self.client.get("/api/v1/dashboard/summary/")
        self.assertEqual(summary.status_code, 200)
        self.assertEqual(summary.data["total_quizzes_attempted"], 1)
        self.assertEqual(summary.data["overall_accuracy"], 50.0)
        self.assertEqual(summary.data["current_streak"], 1)

    def test_timer_expiry_and_bookmarks_and_reading_log(self):
        self._register_and_auth("learner2", "learner2@example.com")

        # Expired timed attempt
        start = self.client.post(f"/api/v1/quizzes/{self.quiz.slug}/start/")
        att = QuizAttempt.objects.get(pk=start.data["attempt_id"])
        att.expires_at = timezone.now() - timedelta(minutes=5)
        att.save(update_fields=["expires_at"])
        sub = self.client.post(f"/api/v1/attempts/{att.id}/submit/", {}, format="json")
        self.assertEqual(sub.status_code, 200)
        self.assertEqual(sub.data["status"], AttemptStatus.EXPIRED)

        # Bookmark toggle on article
        t1 = self.client.post(
            "/api/v1/bookmarks/toggle/",
            {"target_type": "ARTICLE", "target_id": self.article.id},
            format="json",
        )
        self.assertEqual(t1.status_code, 200)
        self.assertTrue(t1.data["is_bookmarked"])

        bm_list = self.client.get("/api/v1/bookmarks/?type=ARTICLE")
        self.assertEqual(bm_list.data["count"], 1)

        t2 = self.client.post(
            "/api/v1/bookmarks/toggle/",
            {"target_type": "ARTICLE", "target_id": self.article.id},
            format="json",
        )
        self.assertFalse(t2.data["is_bookmarked"])

        # Mark article read increments DailyActivity
        mr = self.client.post(f"/api/v1/articles/{self.article.slug}/mark-read/")
        self.assertEqual(mr.status_code, 200)
        self.assertEqual(mr.data["articles_read_today"], 1)
