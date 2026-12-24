"""Core project-level API views."""

from django.db import connection
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthCheckView(APIView):
    """Lightweight liveness endpoint exposing no secrets or internal config."""

    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(responses={200: dict})
    def get(self, request):
        db_status = "connected"
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except Exception:
            db_status = "unavailable"

        return Response(
            {
                "status": "ok",
                "application": "KnowSphere",
                "database": db_status,
                "timestamp": timezone.now().isoformat(),
            }
        )
