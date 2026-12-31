# Created by Sekar Nagarajan (2026-12-31)
"""Extract Knowledge Cards from Documentation Case packs."""

from __future__ import annotations

import re
from pathlib import Path

from app.knowledge.ingest.mapping import DOC_MODULE_TO_KNOWLEDGE, V2_ROUTE_BY_MODULE
from app.knowledge.ingest.sanitize import sanitize
from app.knowledge.ingest.schema import KnowledgeCard, card_id, slug

_HEADING = re.compile(r"^##\s+(.+)$", re.MULTILINE)
_MAX_SECTION = 3500


def _sections(text: str) -> list[tuple[str, str]]:
    parts = re.split(r"\n(?=## )", text.strip())
    out: list[tuple[str, str]] = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if part.startswith("# ") and not part.startswith("## "):
            # Module title only — treat as intro under Overview
            lines = part.split("\n", 1)
            body = lines[1].strip() if len(lines) > 1 else part
            out.append(("Overview", body[:_MAX_SECTION]))
            continue
        if part.startswith("## "):
            first, _, rest = part.partition("\n")
            heading = first.lstrip("# ").strip()
            out.append((heading, (rest or first).strip()[:_MAX_SECTION]))
        else:
            out.append(("Overview", part[:_MAX_SECTION]))
    return out


def _module_from_path(path: Path, docs_root: Path) -> str | None:
    try:
        rel = path.relative_to(docs_root / "Modules")
    except ValueError:
        return None
    doc_name = rel.parts[0] if rel.parts else None
    if not doc_name:
        return None
    return DOC_MODULE_TO_KNOWLEDGE.get(doc_name, doc_name.lower())


def extract_case_packs(
    docs_root: Path,
    *,
    commit_sha: str = "",
    modules: set[str] | None = None,
    effective_date: str = "",
) -> list[KnowledgeCard]:
    cards: list[KnowledgeCard] = []
    modules_root = docs_root / "Modules"
    if not modules_root.is_dir():
        return cards

    for md in sorted(modules_root.rglob("*.md")):
        module = _module_from_path(md, docs_root)
        if module is None:
            continue
        if modules is not None and module not in modules:
            continue
        rel = str(md.relative_to(docs_root))
        text = sanitize(md.read_text(encoding="utf-8", errors="replace"))
        is_screen = "/screens/" in rel.replace("\\", "/")
        is_usecase = "USE_CASE" in md.name.upper() or "/use-cases/" in rel.replace(
            "\\", "/"
        )
        namespace = "runbooks" if (is_screen or is_usecase) else "contracts"
        artifact = (
            "screen_doc"
            if is_screen
            else "use_case"
            if is_usecase
            else "module_overview"
        )
        kind = "howto" if is_screen else "reference"
        route = V2_ROUTE_BY_MODULE.get(module)
        cite = f" [[cite:{route}|{module}]]" if route else ""

        for heading, body in _sections(text):
            if len(body) < 40 and heading.lower() in {"overview", "table of contents"}:
                continue
            symbol = f"{md.stem}:{heading}"
            child = f"{heading}{cite}\n\n{body[:1200]}"
            cards.append(
                KnowledgeCard(
                    id=card_id(module, namespace, f"{md.stem}-{heading}"),
                    namespace=namespace,
                    module=module,
                    artifact_type=artifact,
                    repo="Documentation",
                    path=rel,
                    symbol=slug(symbol),
                    child_text=child,
                    parent_text=body,
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind=kind,
                    heading=f"{module}: {heading}",
                )
            )
    return cards


def extract_architecture_docs(
    docs_root: Path,
    *,
    commit_sha: str = "",
    effective_date: str = "",
) -> list[KnowledgeCard]:
    """Architecture/, ConfigurationDetails/, MENU_MODULE_INDEX → sys_architecture."""
    cards: list[KnowledgeCard] = []
    targets = [
        docs_root / "Architecture" / "ARCHITECTURE.md",
        docs_root / "Architecture" / "TRACEABILITY.md",
        docs_root / "MENU_MODULE_INDEX.md",
        docs_root / "README.md",
    ]
    config = docs_root / "ConfigurationDetails"
    if config.is_dir():
        targets.extend(sorted(config.glob("*.md")))

    for path in targets:
        if not path.is_file():
            continue
        rel = str(path.relative_to(docs_root))
        text = sanitize(path.read_text(encoding="utf-8", errors="replace"))
        for heading, body in _sections(text):
            cleaned = body.strip()
            # Skip title-only leftovers like "# Architecture"
            if cleaned.startswith("# ") and "\n" not in cleaned:
                continue
            if len(cleaned) < 12:
                continue
            symbol = f"{path.stem}:{heading}"
            cards.append(
                KnowledgeCard(
                    id=card_id("sys_architecture", "sys_architecture", symbol),
                    namespace="sys_architecture",
                    module="sys_architecture",
                    artifact_type="architecture_doc",
                    repo="Documentation",
                    path=rel,
                    symbol=slug(symbol),
                    child_text=f"{heading}\n\n{cleaned[:1500]}",
                    parent_text=cleaned,
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="reference",
                    heading=heading,
                )
            )
    return cards
