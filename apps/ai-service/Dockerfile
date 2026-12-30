# Modified by Sekar Nagarajan (2026-10-21 02:05)
FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PYTHONUNBUFFERED=1 \
    FIXTURES_PATH=fixtures \
    RAG_VECTOR_ENABLED=false

COPY pyproject.toml uv.lock README.md ./
COPY app ./app
# D1: without the corpus the container answers every RAG question with
# nothing. Ship it. Vector index bake is skipped for free-tier RAM
# (BM25 only when RAG_VECTOR_ENABLED=false).
COPY knowledge ./knowledge
COPY scripts ./scripts
# Portal mock fixtures for DATA_SOURCE=mock (synced via scripts/sync_fixtures.sh)
COPY fixtures ./fixtures

RUN uv sync --no-dev --no-editable --frozen

ENV PATH="/app/.venv/bin:$PATH"
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
