"""The error envelope `{ "error": { "code", "message" } }` and its closed codes (AR21)."""

import logging
from enum import StrEnum

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.types import ASGIApp, Message, Receive, Scope, Send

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
    INTERNAL = "INTERNAL"


class ApiError(Exception):
    """Raise from a route to answer with a specific ErrorCode."""

    def __init__(self, status_code: int, code: ErrorCode, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


# Messages are Norwegian: web may show them as they are.
_INTERNAL_MESSAGE = "Noe gikk galt. Prøv igjen."

_STATUS_TO_CODE: dict[int, ErrorCode] = {
    413: ErrorCode.PAYLOAD_TOO_LARGE,
    415: ErrorCode.UNSUPPORTED_MEDIA_TYPE,
    422: ErrorCode.VALIDATION_FAILED,
    400: ErrorCode.VALIDATION_FAILED,
    404: ErrorCode.VALIDATION_FAILED,
    405: ErrorCode.VALIDATION_FAILED,
}


def envelope(
    status_code: int,
    code: ErrorCode,
    message: str,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    response = JSONResponse(
        status_code=status_code,
        content={"error": {"code": code.value, "message": message}},
        headers=headers,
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
    # Keep headers such as Allow on a 405.
    return envelope(exc.status_code, code, message, exc.headers)


async def _unhandled_error(_: Request, exc: Exception) -> JSONResponse:
    # Log the type only: an exception message could hold user text.
    logger.error("unhandled exception type=%s", type(exc).__name__)
    return envelope(500, ErrorCode.INTERNAL, _INTERNAL_MESSAGE)


class UnhandledErrorMiddleware:
    """Answers an uncaught exception with the INTERNAL envelope and stops it there.

    Starlette's handler for `Exception` sends the envelope and then re-raises,
    so uvicorn logs the whole traceback, exception message included. That
    message could hold user text (AD-1). This middleware sits inside the
    request log and catches the exception first, so only the type is logged.
    """

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        started = False

        async def send_and_track(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.app(scope, receive, send_and_track)
        except Exception as exc:  # noqa: BLE001 - the last stop for every error
            logger.error("unhandled exception type=%s", type(exc).__name__)
            # A response already under way cannot be replaced; the connection
            # just ends. Re-raising would log the message.
            if not started:
                response = envelope(500, ErrorCode.INTERNAL, _INTERNAL_MESSAGE)
                await response(scope, receive, send)


def install_error_handlers(app: FastAPI) -> None:
    """The envelope for every error. Add the request log after this call."""
    app.add_middleware(UnhandledErrorMiddleware)
    app.add_exception_handler(ApiError, _api_error)
    app.add_exception_handler(RequestValidationError, _validation_error)
    app.add_exception_handler(StarletteHTTPException, _http_error)
    app.add_exception_handler(Exception, _unhandled_error)
