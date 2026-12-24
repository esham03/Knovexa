"""Validated media image upload endpoint for editors and admins (UD-004)."""

import uuid
from pathlib import Path

from django.conf import settings
from django.core.files.storage import default_storage
from PIL import Image, UnidentifiedImageError
from rest_framework import serializers, status
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from config.permissions import IsEditorOrAdmin


class MediaUploadResponseSerializer(serializers.Serializer):
    url = serializers.CharField()
    filename = serializers.CharField()
    content_type = serializers.CharField()
    size_bytes = serializers.IntegerField()


class AdminMediaUploadView(APIView):
    """Upload and validate editorial images (JPEG, PNG, WebP up to MAX_UPLOAD_SIZE_BYTES)."""

    permission_classes = [IsEditorOrAdmin]
    parser_classes = [MultiPartParser]
    serializer_class = MediaUploadResponseSerializer

    def post(self, request):
        upload = request.FILES.get("file")
        if not upload:
            return Response(
                {"detail": "No file uploaded under field 'file'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        max_bytes = getattr(settings, "MAX_UPLOAD_SIZE_BYTES", 5 * 1024 * 1024)
        if upload.size > max_bytes:
            return Response(
                {"detail": f"File exceeds maximum allowed size of {max_bytes // (1024 * 1024)} MB."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        allowed_mimes = getattr(
            settings, "ALLOWED_IMAGE_MIME_TYPES", ("image/jpeg", "image/png", "image/webp")
        )
        if upload.content_type not in allowed_mimes:
            return Response(
                {"detail": f"Unsupported MIME type '{upload.content_type}'. Allowed: {', '.join(allowed_mimes)}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            img = Image.open(upload)
            img.verify()
        except (UnidentifiedImageError, OSError):
            return Response(
                {"detail": "Invalid or corrupted image file."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        upload.seek(0)
        ext = Path(upload.name).suffix.lower() or ".png"
        safe_name = f"editorial/{uuid.uuid4().hex}{ext}"
        saved_path = default_storage.save(safe_name, upload)
        url = default_storage.url(saved_path)

        return Response(
            {
                "url": url,
                "filename": saved_path,
                "content_type": upload.content_type,
                "size_bytes": upload.size,
            },
            status=status.HTTP_201_CREATED,
        )
