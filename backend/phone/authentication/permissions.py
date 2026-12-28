from rest_framework.permissions import BasePermission


class IsEmailVerified(BasePermission):
    message = "Please verify your email address to access this resource."

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_email_verified
        )
