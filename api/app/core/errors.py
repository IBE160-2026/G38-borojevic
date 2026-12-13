"""The error envelope `{ "error": { "code", "message" } }` and its closed codes (AR21)."""

import logging
from enum import StrEnum

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("felleklar.api")


class ErrorCode(StrEnum):
    VALIDATION_FAILED = "VALIDATION_FAILED"
    TOO_MANY_IMAGES = "TOO_MANY_IMAGES"
    PAYLOAD_TOO_LARGE = "PAYLOAD_TOO_LARGE"
    UNSUPPORTED_MEDIA_TYPE = "UNSUPPORTED_MEDIA_TYPE"
    IMAGE_HAS_METADATA = "IMAGE_HAS_METADATA"
    UNSAFE_REPLY = "UNSAFE_REPLY"
    UPSTREAM_TIMEOUT = "UPSTREAM_TIMEOUT"
    UPSTREAM_ERROR = "UPSTREAM_ERROR"
    TURN_LIMIT = "TURN_LIMIT"
    INTERNAL = "INTERNAL"


class ApiError(Exception):
    """Raise from a route to answer with a specific ErrorCode."""

    def __init__(self, status_code: int, code: ErrorCode, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


# Messages are Norwegian: web may show them as they are.
_STATUS_TO_CODE: dict[int, ErrorCode] = {
    413: ErrorCode.PAYLOAD_TOO_LARGE,
    415: ErrorCode.UNSUPPORTED_MEDIA_TYPE,
    422: ErrorCode.VALIDATION_FAILED,
    400: ErrorCode.VALIDATION_FAILED,
    404: ErrorCode.VALIDATION_FAILED,
    405: ErrorCode.VALIDATION_FAILED,
}


def envelope(status_code: int, code: ErrorCode, message: str) -> JSONResponse:
    response = JSONResponse(
        status_code=status_code,
        content={"error": {"code": code.value, "message": message}},
    )
    # Read by the request log: codes only, never text (AD-1).
    response.headers["x-error-code"] = code.value
    return response


async def _api_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, ApiError)
    return envelope(exc.status_code, exc.code, exc.message)


async def _validation_error(_: Request, exc: Exception) -> JSONResponse:
    return envelope(422, ErrorCode.VALIDATION_FAILED, "Forespørselen er ikke gyldig.")


async def _http_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, StarletteHTTPException)
    code = _STATUS_TO_CODE.get(exc.status_code, ErrorCode.INTERNAL)
    message = (
        "Fant ikke dette." if exc.status_code == 404 else "Forespørselen ble avvist."
    )
    return envelope(exc.status_code, code, message)


async def _unhandled_error(_: Request, exc: Exception) -> JSONResponse:
    # Log the type only: an exception message could hold user text.
    logger.error("unhandled exception type=%s", type(exc).__name__)
    return envelope(500, ErrorCode.INTERNAL, "Noe gikk galt. Prøv igjen.")


def install_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(ApiError, _api_error)
    app.add_exception_handler(RequestValidationError, _validation_error)
    app.add_exception_handler(StarletteHTTPException, _http_error)
    app.add_exception_handler(Exception, _unhandled_error)
