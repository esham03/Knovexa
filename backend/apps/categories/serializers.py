"""Serializers for GK Category, SubCategory, and Topic hierarchy."""

from rest_framework import serializers

from apps.articles.models import ContentStatus

from .models import Category, SubCategory, Topic


class TopicSummarySerializer(serializers.ModelSerializer):
    category_slug = serializers.CharField(source="subcategory.category.slug", read_only=True)
    category_name = serializers.CharField(source="subcategory.category.name", read_only=True)
    subcategory_slug = serializers.CharField(source="subcategory.slug", read_only=True)
    subcategory_name = serializers.CharField(source="subcategory.name", read_only=True)
    article_count = serializers.IntegerField(read_only=True, default=0)
    quiz_count = serializers.IntegerField(read_only=True, default=0)
    fact_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Topic
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "category_slug",
            "category_name",
            "subcategory_slug",
            "subcategory_name",
            "article_count",
            "quiz_count",
            "fact_count",
        ]


class SubCategorySerializer(serializers.ModelSerializer):
    topics = serializers.SerializerMethodField()

    class Meta:
        model = SubCategory
        fields = ["id", "name", "slug", "description", "display_order", "topics"]

    def get_topics(self, obj):
        active_topics = [t for t in obj.topics.all() if t.is_active]
        return TopicSummarySerializer(active_topics, many=True).data


class CategoryListSerializer(serializers.ModelSerializer):
    subcategory_count = serializers.IntegerField(read_only=True, default=0)
    article_count = serializers.IntegerField(read_only=True, default=0)
    quiz_count = serializers.IntegerField(read_only=True, default=0)
    fact_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon_name",
            "color_token",
            "display_order",
            "is_featured",
            "subcategory_count",
            "article_count",
            "quiz_count",
            "fact_count",
        ]


class CategoryDetailSerializer(CategoryListSerializer):
    subcategories = serializers.SerializerMethodField()

    class Meta(CategoryListSerializer.Meta):
        fields = CategoryListSerializer.Meta.fields + ["subcategories"]

    def get_subcategories(self, obj) -> list[dict]:
        active_subs = [s for s in obj.subcategories.all() if s.is_active]
        return SubCategorySerializer(active_subs, many=True).data


def published_filter(field):
    return {f"{field}__status": ContentStatus.PUBLISHED}
