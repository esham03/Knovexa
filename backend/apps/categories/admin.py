"""Category, SubCategory, and Topic Django Admin with soft-deactivation."""

from django.contrib import admin, messages

from .models import Category, SubCategory, Topic


class SubCategoryInline(admin.TabularInline):
    model = SubCategory
    extra = 0
    fields = ("name", "slug", "display_order", "is_active")
    prepopulated_fields = {"slug": ("name",)}


class TopicInline(admin.TabularInline):
    model = Topic
    extra = 0
    fields = ("name", "slug", "display_order", "is_active")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "display_order",
        "is_featured",
        "is_active",
        "updated_at",
    )
    list_filter = ("is_featured", "is_active")
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("display_order", "name")
    inlines = (SubCategoryInline,)
    actions = ("soft_deactivate", "reactivate")

    @admin.action(description="Soft-deactivate selected categories")
    def soft_deactivate(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f"Soft-deactivated {updated} category(ies). Historical content remains intact.",
            messages.INFO,
        )

    @admin.action(description="Reactivate selected categories")
    def reactivate(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f"Reactivated {updated} category(ies).", messages.SUCCESS)


@admin.register(SubCategory)
class SubCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "slug", "display_order", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
    inlines = (TopicInline,)


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ("name", "subcategory", "slug", "display_order", "is_active")
    list_filter = ("subcategory__category", "is_active")
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}
