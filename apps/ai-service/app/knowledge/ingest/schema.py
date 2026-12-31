# Created by Sekar Nagarajan (2026-12-31)
"""Canonical Knowledge Card schema for Metadata-Scoped Hybrid RAG."""

from __future__ import annotations

import hashlib
import re
from dataclasses import asdict, dataclass, field
from typing import Any

NAMESPACES = frozenset(
    {
        "sys_architecture",
        "contracts",
        "db_procedures",
        "backend_services",
        "frontend_modules",
        "runbooks",
    }
)

_SLUG = re.compile(r"[^a-z0-9]+")


def slug(value: str) -> str:
    cleaned = _SLUG.sub("-", value.strip().lower()).strip("-")
    return cleaned[:80] or "section"


@dataclass
class KnowledgeCard:
    """One retrievable unit: compact child text + optional parent body."""

    id: str
    namespace: str
    module: str
    artifact_type: str
    repo: str
    path: str
    symbol: str
    child_text: str
    parent_text: str = ""
    edges: list[str] = field(default_factory=list)
    commit_sha: str = ""
    env: str = "prod"
    effective_date: str = ""
    kind: str = "reference"
    heading: str = ""
    content_hash: str = ""

    def __post_init__(self) -> None:
        if self.namespace not in NAMESPACES:
            raise ValueError(f"unknown namespace: {self.namespace}")
        if not self.heading:
            self.heading = self.symbol or self.artifact_type
        if not self.content_hash:
            self.content_hash = self.compute_hash()

    def compute_hash(self) -> str:
        digest = hashlib.sha256()
        for part in (
            self.repo,
            self.path,
            self.symbol,
            self.child_text,
            self.parent_text,
        ):
            digest.update(part.encode("utf-8"))
            digest.update(b"\x1e")
        return digest.hexdigest()

    def to_chunk(self) -> dict[str, Any]:
        """Chunk shape consumed by GuideIndex / VectorIndex.

        Embeds child_text (high-signal). Parent body is attached for hydration
        when the hit is expanded in the retriever.
        """
        text = self.child_text
        if self.parent_text and self.parent_text != self.child_text:
            # Keep parent available but do not blow the embed window —
            # VectorIndex truncates documents; BM25 still sees the prefix.
            text = f"{self.child_text}\n\n<!-- parent -->\n{self.parent_text}"
        return {
            "id": self.id,
            "module": self.module,
            "namespace": self.namespace,
            "source": self.path,
            "heading": self.heading,
            "kind": self.kind,
            "hash": self.content_hash,
            "text": text,
            "child_text": self.child_text,
            "parent_text": self.parent_text,
            "artifact_type": self.artifact_type,
            "repo": self.repo,
            "symbol": self.symbol,
            "commit_sha": self.commit_sha,
            "env": self.env,
            "effective_date": self.effective_date,
            "edges": list(self.edges),
        }

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)

    def to_markdown_section(self) -> str:
        """One `##` section for knowledge/<module>/<namespace>.md emission."""
        kind_marker = f"<!-- kind: {self.kind} -->\n" if self.kind != "reference" else ""
        meta = (
            f"<!-- card_id: {self.id} -->\n"
            f"<!-- namespace: {self.namespace} -->\n"
            f"<!-- artifact_type: {self.artifact_type} -->\n"
            f"<!-- repo: {self.repo} -->\n"
            f"<!-- symbol: {self.symbol} -->\n"
            f"<!-- commit_sha: {self.commit_sha} -->\n"
        )
        edges = ""
        if self.edges:
            edges = "\nEdges: " + ", ".join(self.edges[:40]) + "\n"
        body = self.child_text.strip()
        if self.parent_text and self.parent_text.strip() != body:
            # Cap parent in markdown to keep GuideIndex sections usable.
            parent = self.parent_text.strip()
            if len(parent) > 4000:
                parent = parent[:4000] + "\n…(truncated)"
            body = f"{body}\n\n### Detail\n{parent}"
        return f"## {self.heading}\n{kind_marker}{meta}{body}{edges}\n"


def card_id(module: str, layer: str, symbol: str) -> str:
    return f"{module}:{layer}:{slug(symbol)}"
