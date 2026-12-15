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


class SecurityHeadersMiddleware:
    """Adds `HEADERS` to the start of every HTTP response. Add it last, so it
    is the outermost layer and also sees the INTERNAL envelope."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                kept = [
                    (name, value)
                    for name, value in message.get("headers", [])
                    if name.lower() not in _NAMES
                ]
                message = {**message, "headers": kept + HEADERS}
            await send(message)

        await self.app(scope, receive, send_with_headers)
