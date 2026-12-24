"""Transactional quiz lifecycle services: start, random build, save, atomic grading."""

import random
from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.achievements.services import evaluate_and_award_achievements
from apps.analytics.services import record_quiz_submission
from apps.articles.models import ContentStatus
from apps.questions.models import Question, QuestionOption
from apps.quizzes.models import QuizType
from apps.quizzes.serializers import QuestionPreSubmitSerializer

from .models import AttemptAnswer, AttemptMode, AttemptStatus, QuizAttempt

TIMER_GRACE_SECONDS = 10


class AttemptAlreadyFinalizedError(Exception):
    """Raised when attempting to submit or modify an already finalized attempt."""


def serialize_pre_submit_attempt(attempt):
    answers = (
        attempt.answers.select_related("question", "question__category")
        .prefetch_related("question__options")
        .order_by("question_order", "id")
    )
    questions = []
    saved_selections = {}
    for ans in answers:
        q = ans.question
        questions.append(
            {
                "id": q.id,
                "question_order": ans.question_order,
                "category": (
                    {
                        "id": q.category.id,
                        "name": q.category.name,
                        "slug": q.category.slug,
                    }
                    if q.category
                    else None
                ),
                "difficulty": q.difficulty,
                "question_text": q.question_text,
                "options": [
                    {
                        "id": opt.id,
                        "option_label": opt.option_label,
                        "option_text": opt.option_text,
                    }
                    for opt in q.options.all()
                ],
            }
        )
        if ans.selected_option_id is not None:
            saved_selections[str(q.id)] = ans.selected_option_id

    return {
        "attempt_id": str(attempt.id),
        "attempt_mode": attempt.attempt_mode,
        "status": attempt.status,
        "title": attempt.title_snapshot,
        "quiz_slug": attempt.quiz.slug if attempt.quiz else None,
        "total_questions": attempt.total_questions,
        "is_timed": bool(attempt.time_limit_seconds),
        "time_limit_seconds": attempt.time_limit_seconds,
        "started_at": attempt.started_at.isoformat(),
        "expires_at": attempt.expires_at.isoformat() if attempt.expires_at else None,
        "saved_selections": saved_selections,
        "questions": QuestionPreSubmitSerializer(questions, many=True).data,
    }


@transaction.atomic
def start_quiz_attempt(user, quiz):
    links = list(
        quiz.quiz_questions.select_related("question")
        .filter(
            question__status=ContentStatus.PUBLISHED,
            question__is_active=True,
        )
        .order_by("display_order", "id")
    )
    if not links:
        raise ValidationError("This quiz has no published questions available.")

    now = timezone.now()
    time_limit = quiz.time_limit_seconds if quiz.is_timed else None
    expires_at = (now + timedelta(seconds=time_limit)) if time_limit else None
    max_score = sum((link.marks for link in links), Decimal("0.00"))
    mode = AttemptMode.DAILY if quiz.quiz_type == QuizType.DAILY else AttemptMode.QUIZ

    attempt = QuizAttempt.objects.create(
        user=user,
        quiz=quiz,
        title_snapshot=quiz.title,
        attempt_mode=mode,
        status=AttemptStatus.IN_PROGRESS,
        total_questions=len(links),
        unanswered_count=len(links),
        max_score=max_score,
        time_limit_seconds=time_limit,
        expires_at=expires_at,
    )
    AttemptAnswer.objects.bulk_create(
        [
            AttemptAnswer(
                attempt=attempt,
                question=link.question,
                question_order=idx,
                max_marks=link.marks,
            )
            for idx, link in enumerate(links, start=1)
        ]
    )
    return attempt


@transaction.atomic
def start_random_attempt(user, category_slug="", topic_slug="", difficulty="", count=5, is_timed=False):
    qs = Question.objects.filter(status=ContentStatus.PUBLISHED, is_active=True)
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    if topic_slug:
        qs = qs.filter(topic__slug=topic_slug)
    if difficulty:
        qs = qs.filter(difficulty=difficulty)

    all_ids = list(qs.values_list("id", flat=True))
    if len(all_ids) < count:
        raise ValidationError(
            {
                "question_count": [
                    f"Only {len(all_ids)} matching published questions are available. Please select fewer questions or broaden filters."
                ]
            }
        )

    chosen_ids = random.sample(all_ids, count)
    now = timezone.now()
    time_limit = count * 45 if is_timed else None
    expires_at = (now + timedelta(seconds=time_limit)) if time_limit else None
    label_parts = ["Random GK Drill"]
    if difficulty:
        label_parts.append(difficulty.title())
    title = f"{' — '.join(label_parts)} ({count} Qs)"

    attempt = QuizAttempt.objects.create(
        user=user,
        quiz=None,
        title_snapshot=title,
        attempt_mode=AttemptMode.RANDOM,
        status=AttemptStatus.IN_PROGRESS,
        total_questions=count,
        unanswered_count=count,
        max_score=Decimal(count),
        time_limit_seconds=time_limit,
        expires_at=expires_at,
    )
    AttemptAnswer.objects.bulk_create(
        [
            AttemptAnswer(
                attempt=attempt,
                question_id=qid,
                question_order=idx,
                max_marks=Decimal("1.00"),
            )
            for idx, qid in enumerate(chosen_ids, start=1)
        ]
    )
    return attempt


def save_attempt_answer(attempt, question_id, selected_option_id):
    if attempt.status != AttemptStatus.IN_PROGRESS:
        raise AttemptAlreadyFinalizedError("This quiz attempt has already been submitted.")

    answer = AttemptAnswer.objects.filter(
        attempt=attempt, question_id=question_id
    ).first()
    if not answer:
        raise ValidationError({"question_id": "Question does not belong to this attempt."})

    if selected_option_id is not None:
        option = QuestionOption.objects.filter(
            pk=selected_option_id, question_id=question_id
        ).first()
        if not option:
            raise ValidationError(
                {"selected_option_id": "Selected option does not belong to this question."}
            )
        answer.selected_option = option
        answer.answered_at = timezone.now()
    else:
        answer.selected_option = None
        answer.answered_at = None

    answer.save(update_fields=["selected_option", "answered_at"])
    return answer


@transaction.atomic
def submit_and_grade_attempt(attempt_id, user, final_answers=None):
    attempt = QuizAttempt.objects.select_for_update().filter(pk=attempt_id, user=user).first()
    if not attempt:
        return None, []
    if attempt.status != AttemptStatus.IN_PROGRESS:
        raise AttemptAlreadyFinalizedError("This quiz attempt has already been finalized.")

    now = timezone.now()
    is_expired = bool(
        attempt.expires_at
        and now > (attempt.expires_at + timedelta(seconds=TIMER_GRACE_SECONDS))
    )

    # Apply any final answers sent on submit (ignored only if already finalized)
    if final_answers:
        for item in final_answers:
            save_attempt_answer(
                attempt,
                item["question_id"],
                item.get("selected_option_id"),
            )

    answers = list(
        attempt.answers.select_related("selected_option").prefetch_related("question__options")
    )
    correct = 0
    incorrect = 0
    unanswered = 0
    score = Decimal("0.00")

    for ans in answers:
        if ans.selected_option_id is None:
            ans.is_correct = False
            ans.marks_awarded = Decimal("0.00")
            unanswered += 1
        elif ans.selected_option and ans.selected_option.is_correct:
            ans.is_correct = True
            ans.marks_awarded = ans.max_marks
            score += ans.max_marks
            correct += 1
        else:
            ans.is_correct = False
            ans.marks_awarded = Decimal("0.00")
            incorrect += 1
        ans.save(update_fields=["is_correct", "marks_awarded"])

    max_score = attempt.max_score if attempt.max_score > 0 else Decimal("1.00")
    percentage = round((score / max_score) * Decimal("100.00"), 2)
    elapsed = max(0, int((now - attempt.started_at).total_seconds()))

    attempt.status = AttemptStatus.EXPIRED if is_expired else AttemptStatus.SUBMITTED
    attempt.correct_count = correct
    attempt.incorrect_count = incorrect
    attempt.unanswered_count = unanswered
    attempt.score = score
    attempt.percentage = min(Decimal("100.00"), max(Decimal("0.00"), percentage))
    attempt.submitted_at = now
    attempt.time_taken_seconds = elapsed
    attempt.save()

    record_quiz_submission(user, correct + incorrect, correct)
    newly_unlocked = evaluate_and_award_achievements(user)

    return attempt, newly_unlocked
