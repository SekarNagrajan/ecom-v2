# Created by Sekar Nagarajan (2026-12-31)
"""Production knowledge ingest: sanitize → parse → Knowledge Cards."""

from app.knowledge.ingest.pipeline import run_ingest
from app.knowledge.ingest.schema import NAMESPACES, KnowledgeCard

__all__ = ["KnowledgeCard", "NAMESPACES", "run_ingest"]
