from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Custom exception handler that returns consistent error shapes:

    {
        "success": false,
        "error": {
            "code":    "validation_error",
            "message": "Human-readable message",
            "detail":  { ... field-level errors or raw detail }
        }
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_payload = {
            "success": False,
            "error": {
                "code":    _get_error_code(response.status_code),
                "message": _get_error_message(response.status_code),
                "detail":  response.data,
            },
        }
        response.data = error_payload

    return response


def _get_error_code(status_code: int) -> str:
    codes = {
        400: "bad_request",
        401: "unauthorized",
        403: "forbidden",
        404: "not_found",
        405: "method_not_allowed",
        429: "rate_limited",
        500: "server_error",
    }
    return codes.get(status_code, "error")


def _get_error_message(status_code: int) -> str:
    messages = {
        400: "Invalid request. Please check your input.",
        401: "Authentication required. Please log in.",
        403: "You do not have permission to perform this action.",
        404: "The requested resource was not found.",
        405: "Method not allowed.",
        429: "Too many requests. Please slow down.",
        500: "Internal server error. Please try again later.",
    }
    return messages.get(status_code, "An error occurred.")