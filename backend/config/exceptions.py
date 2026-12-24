"""Standardized DRF error envelope matching docs/phase-1/API_SPECIFICATION.md."""

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

STATUS_CODES_MAP = {
    status.HTTP_400_BAD_REQUEST: "VALIDATION_ERROR",
    status.HTTP_401_UNAUTHORIZED: "UNAUTHORIZED",
    status.HTTP_403_FORBIDDEN: "FORBIDDEN",
    status.HTTP_404_NOT_FOUND: "NOT_FOUND",
    status.HTTP_405_METHOD_NOT_ALLOWED: "METHOD_NOT_ALLOWED",
    status.HTTP_409_CONFLICT: "CONFLICT",
    status.HTTP_429_TOO_MANY_REQUESTS: "RATE_LIMITED",
}


def knowsphere_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return Response(
            {
                "error": {
                    "code": "SERVER_ERROR",
                    "message": "An unexpected server error occurred. Please try again.",
                    "details": None,
                }
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    code = STATUS_CODES_MAP.get(response.status_code, f"HTTP_{response.status_code}")
    raw = response.data
    message = "Request could not be completed."
    details = None

    if isinstance(raw, dict):
        if "detail" in raw and len(raw) == 1:
            message = str(raw["detail"])
        else:
            message = (
                "Please fix the highlighted fields."
                if response.status_code == status.HTTP_400_BAD_REQUEST
                else str(raw.get("detail", message))
            )
            details = {k: v for k, v in raw.items() if k != "detail"}
    elif isinstance(raw, list):
        message = str(raw[0]) if raw else message
        details = raw

    response.data = {
        "error": {
            "code": code,
            "message": message,
            "details": details,
        }
    }
    return response
