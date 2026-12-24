"""Custom User, StudentProfile, and UserPreference models."""

from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class UserRole(models.TextChoices):
    STUDENT = "STUDENT", "Student"
    EDITOR = "EDITOR", "Content Editor"
    ADMIN = "ADMIN", "Administrator"


class EducationLevel(models.TextChoices):
    SCHOOL = "SCHOOL", "School Student"
    COLLEGE = "COLLEGE", "College Student"
    GRADUATE = "GRADUATE", "Graduate"
    EXAM_ASPIRANT = "EXAM_ASPIRANT", "Competitive Exam Aspirant"
    OTHER = "OTHER", "Other"


class DifficultyPreference(models.TextChoices):
    ANY = "ANY", "Any Difficulty"
    EASY = "EASY", "Easy"
    MEDIUM = "MEDIUM", "Medium"
    HARD = "HARD", "Hard"


class UserManager(BaseUserManager):
    def create_user(self, email, username, full_name, password=None, **extra_fields):
        if not email:
            raise ValueError("Email address is required.")
        if not username:
            raise ValueError("Username is required.")
        email = self.normalize_email(email).lower()
        username = username.strip().lower()
        extra_fields.setdefault("role", UserRole.STUDENT)
        user = self.model(
            email=email,
            username=username,
            full_name=full_name.strip(),
            **extra_fields,
        )
        user.set_password(password)
        user.save(using=self._db)
        StudentProfile.objects.get_or_create(user=user)
        UserPreference.objects.get_or_create(user=user)
        return user

    def create_superuser(self, email, username, full_name, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", UserRole.ADMIN)
        return self.create_user(email, username, full_name, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(max_length=254, unique=True, db_index=True)
    username = models.CharField(max_length=50, unique=True, db_index=True)
    full_name = models.CharField(max_length=120)
    role = models.CharField(
        max_length=16,
        choices=UserRole.choices,
        default=UserRole.STUDENT,
        db_index=True,
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "full_name"]

    class Meta:
        db_table = "accounts_user"
        ordering = ["-date_joined"]

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        if self.username:
            self.username = self.username.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.username} ({self.role})"


class StudentProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    bio = models.TextField(blank=True, default="")
    avatar_url = models.URLField(blank=True, default="")
    education_level = models.CharField(
        max_length=20,
        choices=EducationLevel.choices,
        blank=True,
        default="",
    )
    target_exam = models.CharField(max_length=120, blank=True, default="")
    city_or_state = models.CharField(max_length=80, blank=True, default="")
    current_streak = models.PositiveIntegerField(default=0)
    longest_streak = models.PositiveIntegerField(default=0)
    last_active_date = models.DateField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "accounts_studentprofile"

    def __str__(self):
        return f"Profile<{self.user.username}>"


class UserPreference(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="preferences",
    )
    preferred_categories = models.ManyToManyField(
        "categories.Category",
        blank=True,
        related_name="interested_users",
    )
    default_difficulty = models.CharField(
        max_length=10,
        choices=DifficultyPreference.choices,
        default=DifficultyPreference.ANY,
    )
    daily_quiz_goal = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )
    daily_article_goal = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )
    receive_daily_digest = models.BooleanField(default=False)
    receive_streak_reminders = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "accounts_userpreference"

    def __str__(self):
        return f"Preferences<{self.user.username}>"
