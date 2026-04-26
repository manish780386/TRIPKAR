from rest_framework.permissions import BasePermission


class IsOwnerOfTrip(BasePermission):
    """
    Object-level permission.
    Only allows access if the requesting user owns the trip.
    """
    message = "You do not have permission to access this trip."

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class IsPremiumUser(BasePermission):
    """
    Allows access only to users on Pro or Team plan.
    Used to gate premium-only features like offline mode or hidden gems.
    """
    message = "This feature requires a Pro or Team plan."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_premium
        )