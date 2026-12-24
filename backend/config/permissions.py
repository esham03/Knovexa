"""Shared RBAC permission classes matching docs/phase-1/USER_ROLES_AND_PERMISSIONS.md."""

from rest_framework.permissions import BasePermission


class IsOwnerOrAdmin(BasePermission):
    """Object-level guard permitting owners or ADMIN role."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, "role", None) == "ADMIN" or user.is_superuser:
            return True
        owner_id = getattr(obj, "user_id", None)
        return owner_id == user.id


class IsEditorOrAdmin(BasePermission):
    """Restricts editorial operations to EDITOR or ADMIN roles."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (
                getattr(user, "role", None) in ("EDITOR", "ADMIN")
                or user.is_staff
                or user.is_superuser
            )
        )


class IsAdminRole(BasePermission):
    """Restricts user/taxonomy/system governance strictly to ADMIN role."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (getattr(user, "role", None) == "ADMIN" or user.is_superuser)
        )
