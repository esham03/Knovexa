"""CurrentAffair serializers & views: daily feed, filters, detail, and monthly digests."""

import re

from django.db.models import Count, Q
from drf_spectacular.utils import extend_schema
from rest_framework import generics, serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.articles.models import ContentStatus
from apps.articles.serializers import ArticleCategoryRefSerializer, ContentSourceSerializer
from apps.bookmarks.models import Bookmark, BookmarkTargetType

from .models import CurrentAffair, CurrentAffairSection


class CurrentAffairListSerializer(serializers.ModelSerializer):
    category = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    sources = ContentSourceSerializer(many=True, read_only=True)
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = CurrentAffair
        fields = [
            "id",
            "headline",
            "slug",
            "summary",
            "section",
            "published_date",
            "summary_month",
            "image_url",
            "is_highlighted",
            "category",
            "sources",
            "updated_at",
            "is_bookmarked",
        ]

    def get_is_bookmarked(self, obj) -> bool:
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(
                user=request.user,
                target_type=BookmarkTargetType.CURRENT_AFFAIR,
                current_affair_id=obj.id,
            ).exists()
        return False


class CurrentAffairDetailSerializer(CurrentAffairListSerializer):
    related_entries = serializers.SerializerMethodField()

    class Meta(CurrentAffairListSerializer.Meta):
        fields = CurrentAffairListSerializer.Meta.fields + [
            "content_markdown",
            "scheme_metadata",
            "last_verified_at",
            "related_entries",
        ]

    def get_related_entries(self, obj) -> list[dict]:
        related = self.context.get("related_entries", [])
        return CurrentAffairListSerializer(
            related, many=True, context=self.context
        ).data


def _published_ca_qs():
    return (
        CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED)
        .select_related("category")
        .prefetch_related("sources")
    )


class CurrentAffairListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CurrentAffairListSerializer

    def get_queryset(self):
        qs = _published_ca_qs()
        section = self.request.query_params.get("section")
        if section:
            qs = qs.filter(section=section.upper())
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category)
        date_param = self.request.query_params.get("date")
        if date_param:
            qs = qs.filter(published_date=date_param)
        month_param = self.request.query_params.get("month")
        if month_param:
            qs = qs.filter(summary_month=month_param)
        highlighted = self.request.query_params.get("highlighted")
        if highlighted and highlighted.lower() == "true":
            qs = qs.filter(is_highlighted=True)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(headline__icontains=search)
                | Q(summary__icontains=search)
                | Q(content_markdown__icontains=search)
            )
        ordering = self.request.query_params.get("ordering")
        allowed = {"-published_date", "published_date"}
        return qs.order_by(ordering if ordering in allowed else "-published_date", "-created_at")


class CurrentAffairDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = CurrentAffairDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return _published_ca_qs()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        related = list(
            _published_ca_qs()
            .filter(section=instance.section)
            .exclude(pk=instance.pk)[:3]
        )
        ctx = self.get_serializer_context()
        ctx["related_entries"] = related
        return Response(self.get_serializer(instance, context=ctx).data)


class CurrentAffairMonthsView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        rows = (
            CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED)
            .values("summary_month")
            .annotate(entry_count=Count("id"))
            .order_by("-summary_month")
        )
        return Response(
            [
                {"month": row["summary_month"], "entry_count": row["entry_count"]}
                for row in rows
            ]
        )


class CurrentAffairMonthlySummaryView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request, year_month):
        if not re.match(r"^\d{4}-\d{2}$", year_month):
            return Response(
                {
                    "error": {
                        "code": "VALIDATION_ERROR",
                        "message": "Invalid month format. Expected YYYY-MM.",
                        "details": None,
                    }
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        entries = list(
            _published_ca_qs()
            .filter(summary_month=year_month)
            .order_by("-published_date", "-created_at")
        )
        available_months = list(
            CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED)
            .values_list("summary_month", flat=True)
            .distinct()
            .order_by("-summary_month")
        )

        grouped = {}
        for section_key, section_label in CurrentAffairSection.choices:
            items = [e for e in entries if e.section == section_key]
            if items:
                grouped[section_key] = {
                    "label": section_label,
                    "items": CurrentAffairListSerializer(
                        items, many=True, context={"request": request}
                    ).data,
                }

        return Response(
            {
                "month": year_month,
                "total_entries": len(entries),
                "available_months": available_months,
                "sections": grouped,
            }
        )
