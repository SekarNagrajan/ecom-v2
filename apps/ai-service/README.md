<!-- Modified by Sekar Nagarajan (2026-10-20 12:52) -->
# AI Assistant Service

Python FastAPI service that owns the Claude conversation for the e-com portal assistant.
Tools execute **in the browser**; this service streams SSE and never connects to the e-com
database. Normative wire contract: [`CONTRACT.md`](./CONTRACT.md).

## Requirements

- Python 3.12+
- [uv](https://docs.astral.sh/uv/)
- Redis 7 (local or via Compose)
- `ANTHROPIC_API_KEY` for real model calls (tests stub the LLM)

## Run locally

```bash
cd apps/ai-service
cp .env.example .env
# edit .env — set ANTHROPIC_API_KEY for live chat

# Redis
docker compose up -d redis
# or: redis-server

uv sync
uv run uvicorn app.main:app --reload --port 8000
```

Health:

```bash
curl -s http://localhost:8000/healthz
curl -s http://localhost:8000/readyz
```

Chat (trusted-dev auth):

```bash
curl -N -X POST http://localhost:8000/v1/chat \
  -H 'Content-Type: application/json' \
  -d '{"conversation_id":null,"message":"Hello","tool_results":null,"client_context":{"route":"/app","locale":"en","capabilities":["BKG"]},"tools":null}'
```

Full stack (service + Redis):

```bash
cp .env.example .env
docker compose up --build
```

## Tests

```bash
uv sync
uv run pytest
```

## Evals

```bash
uv run python evals/run.py
# or against a running server:
AI_SERVICE_URL=http://localhost:8000 uv run python evals/run.py
```

## Auth modes

| Mode | Behavior |
|---|---|
| `trusted-dev` | Dev user from settings; rejects if `ENV=production` |
| `backend-introspect` | `GET {BACKEND_BASE_URL}/api/auth/me` with Bearer; Redis cache 60s |

## Portal integration

Browser calls same-origin `/api/assistant/*`. Dev proxy / production rewrite strips that
prefix and forwards to this service (`/v1/...`). See portal `vite-assistant-proxy` and
`CONTRACT.md` env table.

## Deploy (Render free pilot)

See root [`render.yaml`](../../render.yaml) and [`docs/ai-assistant-integration/RENDER-PILOT.md`](../../docs/ai-assistant-integration/RENDER-PILOT.md).

```bash
./scripts/sync_fixtures.sh
docker build -t ecom-ai-service .
```

Pilot env: `ENV=staging`, `AUTH_MODE=trusted-dev`, Groq via `OPENAI_*`,
`RAG_VECTOR_ENABLED=false`, `DATA_SOURCE=mock`, `FIXTURES_PATH=fixtures`,
Render Key Value for `REDIS_URL`. Health check: `GET /healthz` (ready: `/readyz`).

Root `vercel.json` rewrites `/api/assistant/*` to `https://ecom-v2-ai-service.onrender.com`.

## Deploy (production / DevOps)

1. **Build image:** `./scripts/sync_fixtures.sh && docker build -t ecom-ai-service .`
2. **Run next to the e-com backend** with:
   - `ENV=production`
   - `AUTH_MODE=backend-introspect`
   - `BACKEND_BASE_URL` (façade that serves `GET /api/auth/me`)
   - `REDIS_URL` (not `memory://`)
   - LLM secrets from the secret manager
   - Health check: `GET /readyz`
3. **Ingress (nginx example):** stream SSE unbuffered:
   ```nginx
   location /api/assistant/ {
     proxy_pass http://ai-service:8000/;
     proxy_buffering off;
     proxy_read_timeout 120s;
   }
   ```
4. **Rollout:** set `VITE_ASSISTANT_ENABLED=true` on staging first, then pilot tenants.
5. **Watch:** time to first token, tool error rate, token cost, thumbs-down feedback (`POST /v1/feedback`).

## Knowledge base and RAG

Retrieval behind the `search_portal_guide` tool is **Metadata-Scoped Hybrid
RAG**: BM25 + Chroma dense vectors (local ONNX MiniLM) fused with RRF, plus a
TRACEABILITY **dependency map** for exact symbol hits (`usp_*`, `.do`, EJB
methods). Query routing infers module / namespace preferences; parent-child
chunks embed compact summaries and hydrate full bodies on hit.

Namespaces: `sys_architecture`, `contracts`, `db_procedures`,
`backend_services`, `frontend_modules`, `runbooks`.

### What gets indexed

- Hand-written `howto.md` / `glossary.md` / `sys_architecture/architecture.md`
- V2 mock digests (`mock-data.md`, `portal-reference.md`) from
  `scripts/ingest_ecom_mocks.py`
- **Production** Knowledge Cards from Documentation + EJB + Web
  (`scripts/ingest_production.py`) emitted as
  `knowledge/<module>/{sys_architecture,contracts,db_procedures,...}.md`

### Production deep-training pipeline

```bash
DOCS=/path/to/LRPP-6352_Deepthy/Documentation
EJB=/path/to/e-comOnline-EJBModule_New
WEB=/path/to/e-comOnlineWeb_New

# Freeze commit SHAs
uv run python scripts/freeze_source_manifest.py --docs "$DOCS" --ejb "$EJB" --web "$WEB"

# Architecture baseline then full (or --modules booking,cro)
uv run python scripts/ingest_production.py --docs "$DOCS" --ejb "$EJB" --web "$WEB"

# Acceptance gates
uv run python scripts/acceptance_gate.py --architecture
uv run python scripts/acceptance_gate.py --module booking

# Per-module loop (stops on gate failure)
uv run python scripts/train_module.py --module booking --docs "$DOCS" --ejb "$EJB" --web "$WEB"
# uv run python scripts/train_module.py --all-ordered --docs "$DOCS" --ejb "$EJB" --web "$WEB"

# Vector index ("train")
uv sync --extra vector
uv run python scripts/build_vector_index.py --force

# CI drift / reindex
uv run python scripts/ci/reindex_changed.py --force
uv run python scripts/ci/reindex_changed.py --check-drift --docs "$DOCS" --ejb "$EJB" --web "$WEB"
```

Also still supported:

```bash
uv run python -I scripts/ingest_ecom_mocks.py --src ../ecom-portal/src/mocks
uv run python scripts/build_vector_index.py
```

Config: `RAG_VECTOR_ENABLED` (default true), `VECTOR_DB_PATH`
(default `var/vector-db`). `var/` is git-ignored; Docker bakes the index at
image build when the `vector` extra is installed.

## Model providers (including free tiers)

`LLM_PROVIDER` selects the backend. `anthropic` is the intended production
path; `openai` uses the OpenAI SDK and — via `OPENAI_BASE_URL` — **any
OpenAI-compatible endpoint**, so free tiers need no code change.

```bash
# Anthropic (production target)
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...

# OpenAI
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...

# Groq (free tier, OpenAI-compatible, supports tool calling)
LLM_PROVIDER=openai
OPENAI_API_KEY=gsk_...
OPENAI_BASE_URL=https://api.groq.com/openai/v1
OPENAI_CHAT_MODEL=<a tool-calling model from Groq's current list>

# OpenRouter (free `:free` models; tool support varies per model)
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-or-...
OPENAI_BASE_URL=https://openrouter.ai/api/v1

# Ollama / LM Studio (fully local, no key, no quota)
LLM_PROVIDER=openai
OPENAI_API_KEY=ollama
OPENAI_BASE_URL=http://localhost:11434/v1
OPENAI_CHAT_MODEL=<a local model with tool support>
```

### Fully local setup (Ollama)

```bash
# Linux / macOS
./scripts/setup_local_llm.sh              # installs Ollama, pulls a model
./scripts/setup_local_llm.sh qwen2.5:7b   # or pick your own model

# Windows (PowerShell)
.\scripts\setup_local_llm.ps1
.\scripts\setup_local_llm.ps1 qwen2.5:7b

# paste the printed .env block (or use the repo .env.example defaults), then:
uv run python scripts/check_local_llm.py
```

`check_local_llm.py` exits 0 when the model both streams and calls tools,
and 2 when it streams but ignores tools — in that case only Documents mode
is reliable, so move to a larger model. Non-OpenAI endpoints automatically
drop `stream_options` / `max_completion_tokens` (which local servers
reject) and send `max_tokens` instead; `tests/test_local_provider.py`
covers that path against a fake Ollama server.

**Sizing:** a ~3B model keeps replies responsive on CPU-only hosts; 7B+
gives noticeably better tool calling but needs ~5 GB free RAM and is slow
without a GPU.

**Tool calling is the hard requirement.** Assistant and Automation modes
drive browser tools (`search_schedules`, `prefill_booking`, …) through the
model's function-calling API. A model without it degrades to chat-only;
Documents mode (pure RAG over `knowledge/`) still works with any model.
Verify the chosen model supports tools and streaming before relying on it,
and check the provider's own rate-limit page — free quotas change often.

**Privacy:** some free tiers log or train on prompts. Portal tool results
can contain customer data, so review the provider's data policy before
pointing a non-local provider at real tenants.

## Server-side actions

`app/actions/` runs catalog tools inside the service against
`app/repositories/`, instead of asking the browser to run them. Enable with
`SERVER_ACTIONS_ENABLED=true`; any tool without a handler keeps using the
browser protocol, so tools move one at a time.

Every handler returns an `ActionResult` with exactly one of six outcomes —
`success`, `not_found`, `not_allowed`, `missing_info`, `wrong_state`,
`error` — and the user-facing wording comes from
`app/responses/messages.py`, never from the model.

**The two booking namespaces.** Portal booking numbers (`BKON…`) and carrier
booking numbers (`SVMDMU…`) do not join in this data: `bookings.extBookNo`
is 100% null, and shipping instructions match the carrier number 97% of the
time and the portal number 0%. Confirmed as real, not a sampling artefact.
So asking for the SI of a *portal* booking returns `wrong_state` with an
explanation, never an empty list that would read as "you have none".
`app/repositories/links.py` owns that rule.

```bash
uv run pytest                      # 157 tests
uv run python evals/run.py         # tool-selection accuracy
uv run python evals/run.py --scenarios   # outcome accuracy
```
