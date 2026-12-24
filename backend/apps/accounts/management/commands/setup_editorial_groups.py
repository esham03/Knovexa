"""Idempotent setup for the 'Content Editors' Django permission group."""

from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from django.core.management.base import BaseCommand

from apps.articles.models import Article, ContentSource, Fact
from apps.categories.models import Category, SubCategory, Topic
from apps.current_affairs.models import CurrentAffair
from apps.questions.models import Question, QuestionOption
from apps.quizzes.models import Quiz, QuizQuestion


class Command(BaseCommand):
    help = "Create or update the 'Content Editors' Django Admin permission group."

    def handle(self, *args, **options):
        group, _ = Group.objects.get_or_create(name="Content Editors")

        editable_models = [
            Article,
            Fact,
            ContentSource,
            Question,
            QuestionOption,
            Quiz,
            QuizQuestion,
            CurrentAffair,
        ]
        read_only_models = [Category, SubCategory, Topic]

        perms = []
        for model in editable_models:
            ct = ContentType.objects.get_for_model(model)
            for action in ("view", "add", "change"):
                perm = Permission.objects.filter(
                    content_type=ct, codename=f"{action}_{model._meta.model_name}"
                ).first()
                if perm:
                    perms.append(perm)

        for model in read_only_models:
            ct = ContentType.objects.get_for_model(model)
            perm = Permission.objects.filter(
                content_type=ct, codename=f"view_{model._meta.model_name}"
            ).first()
            if perm:
                perms.append(perm)

        group.permissions.set(perms)
        self.stdout.write(
            self.style.SUCCESS(
                f"Configured 'Content Editors' group with {len(perms)} scoped permissions."
            )
        )
