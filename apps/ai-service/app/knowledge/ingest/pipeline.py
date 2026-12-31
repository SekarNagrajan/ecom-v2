# Created by Sekar Nagarajan (2026-12-31)
"""Orchestrate production ingest: sanitize → parsers → emit → graph."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path

from app.knowledge.ingest.case_packs import (
    extract_architecture_docs,
    extract_case_packs,
)
from app.knowledge.ingest.ejb_ast import extract_ejb_ast
from app.knowledge.ingest.emit import emit_cards_to_knowledge
from app.knowledge.ingest.schema import KnowledgeCard
from app.knowledge.ingest.traceability import parse_traceability, write_dependency_map
from app.knowledge.ingest.vds_sp import extract_vds_sp
from app.knowledge.ingest.web_struts import extract_web_struts


@dataclass
class IngestPaths:
    docs_root: Path
    ejb_root: Path | None = None
    web_root: Path | None = None
    knowledge_root: Path | None = None
    var_root: Path | None = None


def load_source_manifest(var_root: Path) -> dict:
    path = var_root / "source-manifest.json"
    if not path.is_file():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}


def run_ingest(
    paths: IngestPaths,
    *,
    modules: set[str] | None = None,
    include_architecture: bool = True,
    include_case_packs: bool = True,
    include_ejb: bool = True,
    include_web: bool = True,
    include_db: bool = True,
    include_traceability: bool = True,
) -> dict:
    """Run extractors and emit markdown + dependency map. Returns stats."""
    if paths.knowledge_root is None:
        raise ValueError("knowledge_root is required")
    var_root = paths.var_root or (paths.knowledge_root.parent / "var")
    var_root.mkdir(parents=True, exist_ok=True)

    manifest = load_source_manifest(var_root)
    repos = manifest.get("repositories", {})
    docs_sha = repos.get("Documentation", {}).get("commit_sha", "")
    ejb_sha = repos.get("e-comOnline-EJBModule_New", {}).get("commit_sha", "")
    web_sha = repos.get("e-comOnlineWeb_New", {}).get("commit_sha", "")
    effective = datetime.now(tz=UTC).date().isoformat()

    cards: list[KnowledgeCard] = []
    edges: list[dict] = []

    if include_architecture and paths.docs_root.is_dir():
        cards.extend(
            extract_architecture_docs(
                paths.docs_root,
                commit_sha=docs_sha,
                effective_date=effective,
            )
        )

    if include_case_packs and paths.docs_root.is_dir():
        cards.extend(
            extract_case_packs(
                paths.docs_root,
                commit_sha=docs_sha,
                modules=modules,
                effective_date=effective,
            )
        )

    if include_traceability and paths.docs_root.is_dir():
        t_cards, edges = parse_traceability(
            paths.docs_root,
            commit_sha=docs_sha,
            modules=modules,
            effective_date=effective,
        )
        cards.extend(t_cards)

    if include_db and paths.docs_root.is_dir():
        cards.extend(
            extract_vds_sp(
                paths.docs_root,
                paths.ejb_root,
                commit_sha=docs_sha or ejb_sha,
                modules=modules,
                effective_date=effective,
            )
        )

    if include_ejb and paths.ejb_root and paths.ejb_root.is_dir():
        cards.extend(
            extract_ejb_ast(
                paths.ejb_root,
                commit_sha=ejb_sha,
                modules=modules,
                effective_date=effective,
            )
        )

    if include_web and paths.web_root and paths.web_root.is_dir():
        cards.extend(
            extract_web_struts(
                paths.web_root,
                commit_sha=web_sha,
                modules=modules,
                effective_date=effective,
            )
        )

    # Deduplicate by id
    unique: dict[str, KnowledgeCard] = {c.id: c for c in cards}
    cards = list(unique.values())

    counts = emit_cards_to_knowledge(cards, paths.knowledge_root)
    graph_path = var_root / "dependency-map.json"
    write_dependency_map(edges, graph_path)
    # Ship a copy under knowledge/ so Docker/images that gitignore var/ still
    # load the dependency graph at runtime.
    write_dependency_map(
        edges, paths.knowledge_root / "_meta" / "dependency-map.json"
    )

    stats = {
        "cards": len(cards),
        "modules": counts,
        "edges": len(edges),
        "graph": str(graph_path),
        "built_at": datetime.now(tz=UTC).isoformat(),
        "filter_modules": sorted(modules) if modules else None,
    }
    (var_root / "production-ingest-manifest.json").write_text(
        json.dumps(stats, indent=2),
        encoding="utf-8",
    )
    return stats
