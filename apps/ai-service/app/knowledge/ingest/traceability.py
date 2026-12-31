# Created by Sekar Nagarajan (2026-12-31)
"""Parse TRACEABILITY.md into a dependency graph + contract cards."""

from __future__ import annotations

import json
import re
from pathlib import Path

from app.knowledge.ingest.mapping import DOC_MODULE_TO_KNOWLEDGE
from app.knowledge.ingest.sanitize import sanitize
from app.knowledge.ingest.schema import KnowledgeCard, card_id, slug

_TABLE_ROW = re.compile(
    r"^\|\s*`?([^|`]+)`?\s*\|\s*`?([^|`]+)`?\s*\|\s*`?([^|`]+)`?\s*\|\s*`?([^|`]+)`?\s*\|\s*`?([^|`]+)`?\s*\|\s*([^|]+)\|",
    re.MULTILINE,
)


def _module_from_screen(screen: str) -> str:
    m = re.search(r"Modules/([^/]+)/", screen.replace("\\", "/"))
    if m:
        return DOC_MODULE_TO_KNOWLEDGE.get(m.group(1), m.group(1).lower())
    return "portal"


def parse_traceability(
    docs_root: Path,
    *,
    commit_sha: str = "",
    modules: set[str] | None = None,
    effective_date: str = "",
) -> tuple[list[KnowledgeCard], list[dict]]:
    """Return (contract cards, dependency edges)."""
    path = docs_root / "Architecture" / "TRACEABILITY.md"
    cards: list[KnowledgeCard] = []
    edges: list[dict] = []
    if not path.is_file():
        return cards, edges

    text = sanitize(path.read_text(encoding="utf-8", errors="replace"))
    rel = str(path.relative_to(docs_root))

    for match in _TABLE_ROW.finditer(text):
        screen, action, ejb, vds_sp, tables, uc = [
            c.strip() for c in match.groups()
        ]
        if screen.lower().startswith("screen") or screen.startswith("*"):
            continue
        if "---" in screen:
            continue
        module = _module_from_screen(screen)
        if modules is not None and module not in modules:
            continue

        edge = {
            "module": module,
            "screen": screen,
            "action": action,
            "ejb": ejb,
            "vds_sp": vds_sp,
            "tables": tables,
            "use_cases": uc,
        }
        edges.append(edge)

        child = (
            f"Traceability for `{screen}`\n"
            f"- Struts/Ajax: `{action}`\n"
            f"- EJB: `{ejb}`\n"
            f"- VDS/SP: `{vds_sp}`\n"
            f"- Tables: `{tables}`\n"
            f"- Use cases: {uc}\n"
            f"Module: {module}"
        )
        link_edges = [
            e
            for e in (action, ejb, vds_sp)
            if e and e not in {".", "—", "-", "(VDS)"}
        ]
        cards.append(
            KnowledgeCard(
                id=card_id(module, "contracts", f"trace-{slug(screen)}"),
                namespace="contracts",
                module=module,
                artifact_type="traceability",
                repo="Documentation",
                path=rel,
                symbol=slug(screen),
                child_text=child,
                parent_text=child,
                edges=link_edges,
                commit_sha=commit_sha,
                effective_date=effective_date,
                kind="reference",
                heading=f"Flow {Path(screen).stem}",
            )
        )
    return cards, edges


def write_dependency_map(edges: list[dict], out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "version": 1,
        "edge_count": len(edges),
        "edges": edges,
    }
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
