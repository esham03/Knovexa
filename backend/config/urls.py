"""Root URL configuration for KnowSphere (/api/v1/)."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

from apps.accounts.urls import auth_urlpatterns, users_urlpatterns
from apps.analytics.admin_views import AdminAnalyticsOverviewView
from apps.analytics.urls import dashboard_urlpatterns
from apps.articles.urls import articles_urlpatterns, facts_urlpatterns
from apps.bookmarks.urls import bookmarks_urlpatterns
from apps.categories.urls import categories_urlpatterns, topics_urlpatterns
from apps.current_affairs.urls import current_affairs_urlpatterns
from apps.quizzes.urls import quizzes_urlpatterns
from apps.results.urls import attempts_urlpatterns

from .media_upload import AdminMediaUploadView
from .search import GlobalSearchView, SearchSuggestionsView
from .sitemaps import sitemap_xml_view
from .views import HealthCheckView

api_v1_patterns = [
    path("health/", HealthCheckView.as_view(), name="api-health-check"),
    path("auth/", include(auth_urlpatterns)),
    path("users/", include(users_urlpatterns)),
    path("categories/", include(categories_urlpatterns)),
    path("topics/", include(topics_urlpatterns)),
    path("articles/", include(articles_urlpatterns)),
    path("facts/", include(facts_urlpatterns)),
    path("current-affairs/", include(current_affairs_urlpatterns)),
    path("quizzes/", include(quizzes_urlpatterns)),
    path("attempts/", include(attempts_urlpatterns)),
    path("bookmarks/", include(bookmarks_urlpatterns)),
    path("dashboard/", include(dashboard_urlpatterns)),
    path("admin/analytics/overview/", AdminAnalyticsOverviewView.as_view(), name="admin-analytics-overview"),
    path("admin/media/upload/", AdminMediaUploadView.as_view(), name="admin-media-upload"),
    path("search/", GlobalSearchView.as_view(), name="global-search"),
    path("search/suggestions/", SearchSuggestionsView.as_view(), name="search-suggestions"),
    path("schema/", SpectacularAPIView.as_view(), name="openapi-schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="openapi-schema"), name="swagger-ui"),
    path("redoc/", SpectacularRedocView.as_view(url_name="openapi-schema"), name="redoc"),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("sitemap.xml", sitemap_xml_view, name="sitemap-xml"),
    path("api/v1/", include(api_v1_patterns)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
