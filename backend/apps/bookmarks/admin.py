"""Bookmark Django Admin."""

from django.contrib import admin

from .models import Bookmark


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ("user", "target_type", "created_at")
    list_filter = ("target_type",)
    search_fields = ("user__email", "user__username", "note")
    readonly_fields = ("created_at",)
