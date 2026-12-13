"""One log line per request, with no request or response text (AD-1).

Fields: request id, mode, route, returned error codes, status and latency.
"""

import logging
import time
import uuid

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response

from app.core.settings import get_settings

logger = logging.getLogger("felleklar.request")


class RequestLogMiddleware(BaseHTTPMiddleware):
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        request_id = uuid.uuid4().hex[:12]
        started = time.perf_counter()
        status = 500
        codes = "INTERNAL"
        try:
            response = await call_next(request)
            status = response.status_code
            codes = response.headers.get("x-error-code", "-")
            response.headers["x-request-id"] = request_id
            return response
        finally:
            latency_ms = round((time.perf_counter() - started) * 1000)
            # Route template, not the raw path: a path can never carry user text.
            route = request.scope.get("route")
            route_path = getattr(route, "path", "unmatched")
            logger.info(
                "request id=%s mode=%s route=%s %s codes=%s status=%s latency_ms=%s",
                request_id,
                get_settings().mode,
                request.method,
                route_path,
                codes,
                status,
                latency_ms,
            )
