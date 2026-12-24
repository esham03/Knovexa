"""Dynamic XML sitemap for KnowSphere public routes and published content."""

from django.conf import settings
from django.http import HttpResponse
from django.utils.html import escape

from apps.articles.models import Article, ContentStatus
from apps.categories.models import Category
from apps.current_affairs.models import CurrentAffair
from apps.quizzes.models import Quiz


def sitemap_xml_view(request):
    base = getattr(settings, "FRONTEND_BASE_URL", "").rstrip("/")
    if not base:
        base = f"{request.scheme}://{request.get_host()}"

    urls = [
        ("/", None),
        ("/about", None),
        ("/categories", None),
        ("/articles", None),
        ("/quizzes", None),
        ("/current-affairs", None),
        ("/search", None),
    ]

    for cat in Category.objects.filter(is_active=True).only("slug", "updated_at"):
        urls.append((f"/categories/{cat.slug}", cat.updated_at))

    for art in Article.objects.filter(status=ContentStatus.PUBLISHED).only("slug", "updated_at"):
        urls.append((f"/articles/{art.slug}", art.updated_at))

    for quiz in Quiz.objects.filter(status=ContentStatus.PUBLISHED).only("slug", "updated_at"):
        urls.append((f"/quizzes/{quiz.slug}", quiz.updated_at))

    for ca in CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED).only("slug", "updated_at"):
        urls.append((f"/current-affairs/{ca.slug}", ca.updated_at))

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for path, lastmod in urls:
        lines.append("  <url>")
        lines.append(f"    <loc>{escape(base + path)}</loc>")
        if lastmod:
            lines.append(f"    <lastmod>{lastmod.date().isoformat()}</lastmod>")
        lines.append("  </url>")
    lines.append("</urlset>")

    return HttpResponse("\n".join(lines), content_type="application/xml")
