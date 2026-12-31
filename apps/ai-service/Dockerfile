# Modified by Sekar Nagarajan (2026-10-21 02:05)
FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PYTHONUNBUFFERED=1 \
    FIXTURES_PATH=fixtures \
    RAG_VECTOR_ENABLED=true \
    VECTOR_DB_PATH=var/vector-db

COPY pyproject.toml uv.lock README.md ./
COPY app ./app
# D1: without the corpus the container answers every RAG question with
# nothing. Ship knowledge markdown; bake Chroma when the vector extra is
# available (falls back to BM25 if chromadb build fails).
COPY knowledge ./knowledge
COPY scripts ./scripts
# Portal mock fixtures for DATA_SOURCE=mock (synced via scripts/sync_fixtures.sh)
COPY fixtures ./fixtures

RUN mkdir -p var \
 && uv sync --no-dev --no-editable --frozen --extra vector \
 && (uv run python scripts/build_vector_index.py --force || echo "vector bake skipped — BM25 only")

ENV PATH="/app/.venv/bin:$PATH"
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
