#!/usr/bin/env bash
# Generates lib/api/schema.d.ts from the api's /openapi.json (AR5).
# The schema is read from the FastAPI app directly, so no server has to run.
set -euo pipefail
cd "$(dirname "$0")/.."
# The temporary openapi.json is removed even when a step fails.
trap 'rm -f lib/api/openapi.json' EXIT
(cd ../api && uv run --quiet python -c "import json; from app.main import app; print(json.dumps(app.openapi()))") > lib/api/openapi.json
npx openapi-typescript lib/api/openapi.json -o lib/api/schema.d.ts
