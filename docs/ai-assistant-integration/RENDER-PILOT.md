# Render free pilot (Groq + mock data)

Ship `apps/ai-service` on Render free for ~2 users. Portal stays on Vercel and
calls same-origin `/api/assistant/*` (rewrite → Render).

## Prerequisites

1. Groq API key from [console.groq.com](https://console.groq.com) (free tier).
2. Render account (free Web Service + Key Value).
3. Fixtures synced into the image context:

```bash
cd apps/ai-service
./scripts/sync_fixtures.sh
```

## Local (Phase 1)

```bash
cd apps/ai-service
cp .env.example .env
# Set OPENAI_API_KEY to your Groq key (OPENAI_BASE_URL already points at Groq)

uv sync
uv run pytest
uv run python evals/run.py

uv run uvicorn app.main:app --port 8000
```

Portal: `VITE_ASSISTANT_ENABLED=true`, `VITE_AI_ASSISTANT_USE_MSW_STUB=false`.

## Deploy (Phase 3)

1. Commit and push this branch (fixtures under `apps/ai-service/fixtures/` must be present).
2. Render → **New → Blueprint** → select root [`render.yaml`](../../render.yaml).
   - Or: `render login` then `render blueprints create` from the repo root (CLI installed at `~/.render/bin/render`).
   - Or manually: Web Service, root `apps/ai-service`, Docker, free; plus Key Value free.
3. Set secret `OPENAI_API_KEY` (and optional `CORS_ORIGINS` as JSON list).
4. Health check path: `/healthz`. Confirm `/readyz` returns ready.
5. Smoke:

```bash
AI_SERVICE_URL=https://ecom-v2-ai-service-mzlg.onrender.com ./apps/ai-service/scripts/render_smoke.sh
```

Cold start after ~15 minutes idle can take about a minute. The portal shows a
“waking up” status after 12s of waiting.

## Portal (Phase 5)

Root `vercel.json` rewrites to `https://ecom-v2-ai-service-mzlg.onrender.com`.
If your Render hostname differs, update that destination.

Enable on the portal build:

- `VITE_ASSISTANT_ENABLED=true`
- `VITE_AI_ASSISTANT_USE_MSW_STUB=false`

## Out of scope for this pilot

- `AUTH_MODE=backend-introspect` / Spring `/api/auth/me`
- `DATA_SOURCE=api` (`ApiRepository` is still a stub)

## Vector RAG

`RAG_VECTOR_ENABLED=true` in [`render.yaml`](../../render.yaml). The Docker image
installs the `vector` extra and bakes Chroma from `knowledge/` at build time.
If bake fails, the service still starts on BM25. Production deep-training
scripts live under `apps/ai-service/scripts/ingest_production.py` (see
`apps/ai-service/README.md`).
