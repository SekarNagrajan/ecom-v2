#!/usr/bin/env bash
# Smoke health + SSE against a deployed (or local) ai-service.
# Usage: AI_SERVICE_URL=https://ecom-v2-ai-service.onrender.com ./scripts/render_smoke.sh
set -euo pipefail

BASE="${AI_SERVICE_URL:-http://127.0.0.1:8000}"
BASE="${BASE%/}"

echo "== GET $BASE/healthz =="
curl -fsS "$BASE/healthz"
echo
echo "== GET $BASE/readyz =="
curl -fsS "$BASE/readyz"
echo
echo "== POST $BASE/v1/chat (SSE, first events) =="
curl -fsS -N -X POST "$BASE/v1/chat" \
  -H 'Content-Type: application/json' \
  -H 'Accept: text/event-stream' \
  -d '{"conversation_id":null,"message":"Hello","tool_results":null,"client_context":{"route":"/app","locale":"en","capabilities":["BKG"]},"tools":null}' \
  --max-time 120 | head -n 40
echo
echo "ok"
