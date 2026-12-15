import logging

from fastapi import FastAPI

from app.advisor.prompts import PROMPT_VERSION
from app.core.errors import install_error_handlers
from app.core.request_log import RequestLogMiddleware
from app.core.security_headers import SecurityHeadersMiddleware
from app.core.settings import get_settings
from app.routes.field_helper import router as field_helper_router
from app.schemas import ErrorResponse, HealthResponse, StatusResponse

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
# uvicorn's access log writes the raw path, query string and client address.
# The request log (core/request_log.py) is the only request line (AD-1).
# uvicorn sets up its loggers before it imports this module.
logging.getLogger("uvicorn.access").disabled = True

# Mode is chosen once at startup (AR17): get_settings() is cached, and
# reading it here makes a broken .env fail at start, not on first request.
get_settings()

app = FastAPI(
    title="Felleklar api",
    responses={422: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
)
install_error_handlers(app)
app.add_middleware(RequestLogMiddleware)
# Last added is outermost: the headers reach every response, errors included.
app.add_middleware(SecurityHeadersMiddleware)
app.include_router(field_helper_router)


@app.get("/api/health")
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@app.get("/api/status", response_model_by_alias=True)
def status() -> StatusResponse:
    settings = get_settings()
    return StatusResponse(
        mode=settings.mode,
        prompt_version=PROMPT_VERSION,
        model=settings.model,
    )
