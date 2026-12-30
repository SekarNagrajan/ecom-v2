<!-- Modified by Sekar Nagarajan (2026-10-20 13:15) -->
# AI Assistant — Deploy checklist (playbook Step 13)

Use with [`apps/ai-service/README.md`](../../apps/ai-service/README.md) Deploy section.

## Pre-flight (Render free pilot)

See [`RENDER-PILOT.md`](./RENDER-PILOT.md) and root [`render.yaml`](../../render.yaml).

- [ ] `cd apps/ai-service && ./scripts/sync_fixtures.sh`
- [ ] Image builds without chromadb (`docker build -t ecom-ai-service .`); BM25 RSS ~110 MB locally
- [ ] Groq `OPENAI_API_KEY` set as a Render secret (never in git / chat)
- [ ] Blueprint deployed: Web Service + Key Value; `/healthz` + `/readyz` ok
- [ ] `AI_SERVICE_URL=https://ecom-v2-ai-service.onrender.com ./scripts/render_smoke.sh`
- [ ] Root `vercel.json` rewrite host matches the Render hostname

## Pre-flight (production)

- [ ] `AUTH_MODE=backend-introspect` and `BACKEND_BASE_URL` validated against `/api/auth/me`
- [ ] Redis not `memory://`; production forbids `trusted-dev`
- [ ] LLM secrets in secret manager

## Rollout

- [ ] Staging: `VITE_ASSISTANT_ENABLED=true`, `VITE_AI_ASSISTANT_USE_MSW_STUB=false`
- [ ] Smoke: chat streams (`text/event-stream`); cold-start “waking up” copy OK
- [ ] Failure smokes: 429 / asleep 502 / Redis down show clear UI errors
- [ ] Pilot 1–2 tenants; kill switch remains `VITE_ASSISTANT_ENABLED`

## Watch

- Time to first token
- Tool error / FORBIDDEN rate
- Token cost
- Thumbs-down via `POST /v1/feedback`
