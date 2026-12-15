"""Security headers on every api response, error envelopes included.

`web` sets the same headers in next.config.ts, but Next.js does not add them
to responses it proxies through the /api rewrite. So api sets them itself,
which also covers a call straight to port 8000. The answers are JSON, so the
policy can forbid everything: no scripts, no frames, no referrer.
"""

from starlette.types import ASGIApp, Message, Receive, Scope, Send

HEADERS: list[tuple[bytes, bytes]] = [
    (b"x-content-type-options", b"nosniff"),
    (b"referrer-policy", b"no-referrer"),
    (b"x-frame-options", b"DENY"),
    (b"content-security-policy", b"default-src 'none'; frame-ancestors 'none'"),
    (b"permissions-policy", b"camera=(), microphone=(), geolocation=()"),
]
_NAMES = {name for name, _ in HEADERS}

# FastAPI's own API docs (Swagger UI, ReDoc) are HTML with inline scripts and
# files from cdn.jsdelivr.net, which `default-src 'none'` blocks: the page was
# blank (#128). They get a policy that allows exactly that, and still no frames.
DOCS_PATHS = frozenset({"/docs", "/docs/oauth2-redirect", "/redoc"})
DOCS_CSP = (
    b"default-src 'self'; "
    b"script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
    b"style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; "
    b"img-src 'self' data: https://fastapi.tiangolo.com https://cdn.redoc.ly; "
    b"font-src 'self' https://fonts.gstatic.com; "
    b"worker-src 'self' blob:; "
    b"frame-ancestors 'none'"
)
DOCS_HEADERS = [
    (name, DOCS_CSP if name == b"content-security-policy" else value)
    for name, value in HEADERS
]


class SecurityHeadersMiddleware:
    """Adds `HEADERS` to the start of every HTTP response. Add it last, so it
    is the outermost layer and also sees the INTERNAL envelope."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = DOCS_HEADERS if scope.get("path") in DOCS_PATHS else HEADERS

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                kept = [
                    (name, value)
                    for name, value in message.get("headers", [])
                    if name.lower() not in _NAMES
                ]
                message = {**message, "headers": kept + headers}
            await send(message)

        await self.app(scope, receive, send_with_headers)
