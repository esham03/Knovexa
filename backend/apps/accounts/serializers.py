"""Serializers for KnowSphere accounts, JWT auth, profile, and preferences."""

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db.models import Q
from rest_framework import serializers

from apps.categories.models import Category

from .models import StudentProfile, UserPreference

User = get_user_model()


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = [
            "bio",
            "avatar_url",
            "education_level",
            "target_exam",
            "city_or_state",
            "current_streak",
            "longest_streak",
            "last_active_date",
            "updated_at",
        ]
        read_only_fields = ["current_streak", "longest_streak", "last_active_date", "updated_at"]


class UserPublicSerializer(serializers.ModelSerializer):
    profile = StudentProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "username",
            "full_name",
            "role",
            "email_verified",
            "date_joined",
            "profile",
        ]
        read_only_fields = ["id", "email", "role", "email_verified", "date_joined", "profile"]


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120)
    username = serializers.SlugField(max_length=50)
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return cleaned

    def validate_username(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError("This username is already taken.")
        return cleaned

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        validate_password(attrs["password"])
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            username=validated_data["username"],
            full_name=validated_data["full_name"],
            password=validated_data["password"],
        )


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=254)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs["identifier"].strip().lower()
        password = attrs["password"]
        candidate = User.objects.filter(
            Q(email__iexact=identifier) | Q(username__iexact=identifier)
        ).first()
        user = (
            authenticate(username=candidate.email, password=password)
            if candidate
            else None
        )
        if not user or not user.is_active:
            raise serializers.ValidationError("Invalid credentials. Please try again.")
        attrs["user"] = user
        return attrs


class UserMeUpdateSerializer(serializers.ModelSerializer):
    profile = StudentProfileSerializer(required=False)

    class Meta:
        model = User
        # Role, is_staff, is_superuser, is_active are strictly read-only
        fields = ["full_name", "profile"]

    def update(self, instance, validated_data):
        profile_data = validated_data.pop("profile", None)
        if "full_name" in validated_data:
            instance.full_name = validated_data["full_name"].strip()
            instance.save(update_fields=["full_name"])
        if profile_data is not None:
            profile, _ = StudentProfile.objects.get_or_create(user=instance)
            for attr, val in profile_data.items():
                setattr(profile, attr, val)
            profile.save()
        return instance


class UserPreferenceSerializer(serializers.ModelSerializer):
    preferred_category_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        source="preferred_categories",
        queryset=Category.objects.filter(is_active=True),
        required=False,
    )

    class Meta:
        model = UserPreference
        fields = [
            "preferred_category_ids",
            "default_difficulty",
            "daily_quiz_goal",
            "daily_article_goal",
            "receive_daily_digest",
            "receive_streak_reminders",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = self.context["request"].user
        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError({"current_password": "Current password is incorrect."})
        if attrs["new_password"] != attrs["new_password_confirm"]:
            raise serializers.ValidationError({"new_password_confirm": "New passwords do not match."})
        validate_password(attrs["new_password"], user=user)
        return attrs


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["new_password_confirm"]:
            raise serializers.ValidationError({"new_password_confirm": "Passwords do not match."})
        validate_password(attrs["new_password"])
        return attrs


class DeactivateAccountSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)
