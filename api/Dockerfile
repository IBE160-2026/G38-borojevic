# Build context is the repo root (docker-compose.yml: context: .).

FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:0.13.15 /uv /uvx /bin/
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never

# Dependencies first, for layer caching.
COPY api/pyproject.toml api/uv.lock api/.python-version ./
RUN uv sync --locked --no-dev --no-install-project

COPY api/app ./app
# app/core/content.py finds content/ three levels above itself: /app/app/core -> /content.
# The Demo Mode scenarios and the safety texts live there.
COPY content/ /content/
RUN uv sync --locked --no-dev

ENV PATH="/app/.venv/bin:$PATH"
EXPOSE 8000
# Entrypoint comes from [tool.fastapi] in pyproject.toml.
CMD ["fastapi", "run", "--host", "0.0.0.0", "--port", "8000"]
