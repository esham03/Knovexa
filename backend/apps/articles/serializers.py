"""Serializers for ContentSource, Article, and Fact."""

from rest_framework import serializers

from apps.bookmarks.models import Bookmark, BookmarkTargetType

from .models import Article, ContentSource, Fact


class ContentSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContentSource
        fields = [
            "id",
            "title",
            "publisher",
            "source_type",
            "url",
            "publication_date",
            "accessed_date",
            "reliability_tier",
            "license_note",
        ]


class ArticleCategoryRefSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    slug = serializers.CharField()


class ArticleListSerializer(serializers.ModelSerializer):
    category = ArticleCategoryRefSerializer(read_only=True)
    topic = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "cover_image_url",
            "cover_image_alt",
            "reading_time_minutes",
            "is_featured",
            "category",
            "topic",
            "published_at",
            "updated_at",
            "is_bookmarked",
        ]

    def get_is_bookmarked(self, obj) -> bool:
        bookmarked_ids = self.context.get("bookmarked_article_ids")
        if bookmarked_ids is not None:
            return obj.id in bookmarked_ids
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(
                user=request.user,
                target_type=BookmarkTargetType.ARTICLE,
                article_id=obj.id,
            ).exists()
        return False


class ArticleDetailSerializer(ArticleListSerializer):
    sources = ContentSourceSerializer(many=True, read_only=True)
    author_name = serializers.SerializerMethodField()
    related_articles = serializers.SerializerMethodField()

    class Meta(ArticleListSerializer.Meta):
        fields = ArticleListSerializer.Meta.fields + [
            "content_markdown",
            "cover_image_attribution",
            "author_name",
            "last_verified_at",
            "view_count",
            "sources",
            "related_articles",
        ]

    def get_author_name(self, obj) -> str:
        return obj.author.full_name if obj.author else "KnowSphere Editorial"

    def get_related_articles(self, obj) -> list[dict]:
        related = self.context.get("related_articles", [])
        return ArticleListSerializer(related, many=True, context=self.context).data


class FactSerializer(serializers.ModelSerializer):
    category = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    topic = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    source = ContentSourceSerializer(read_only=True, allow_null=True)
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Fact
        fields = [
            "id",
            "title",
            "content",
            "fact_type",
            "image_url",
            "featured_date",
            "category",
            "topic",
            "source",
            "last_verified_at",
            "is_bookmarked",
        ]

    def get_is_bookmarked(self, obj) -> bool:
        bookmarked_ids = self.context.get("bookmarked_fact_ids")
        if bookmarked_ids is not None:
            return obj.id in bookmarked_ids
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(
                user=request.user,
                target_type=BookmarkTargetType.FACT,
                fact_id=obj.id,
            ).exists()
        return False
