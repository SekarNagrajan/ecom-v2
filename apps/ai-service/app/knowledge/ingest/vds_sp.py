# Created by Sekar Nagarajan (2026-12-31)
"""Extract DB / VDS procedure cards from Documentation indexes and EJB scans."""

from __future__ import annotations

import re
from pathlib import Path

from app.knowledge.ingest.sanitize import sanitize
from app.knowledge.ingest.schema import KnowledgeCard, card_id, slug

_USP = re.compile(r"\b(usp_[A-Za-z0-9_]+)\b", re.IGNORECASE)
_VDS_NAME = re.compile(r"\b(getecom[a-z0-9_]+|setecom[a-z0-9_]+|getEcom[A-Za-z0-9_]+)\b")
_TABLE = re.compile(r"`?([a-z][a-z0-9_]{2,})`?", re.IGNORECASE)
_ROW = re.compile(r"^\|\s*([^|]+)\|", re.MULTILINE)


def _guess_module_from_name(name: str) -> str:
    n = name.lower()
    checks = [
        ("booking", "booking"),
        ("bkg", "booking"),
        ("si", "shipping-instruction"),
        ("bl", "bl"),
        ("vgm", "vgm"),
        ("cro", "cro"),
        ("arn", "arrival-notice"),
        ("arrival", "arrival-notice"),
        ("do", "delivery-order"),
        ("delivery", "delivery-order"),
        ("invoice", "invoice"),
        ("custstmt", "customer-statement"),
        ("statement", "customer-statement"),
        ("schedule", "schedules"),
        ("rate", "rates"),
        ("surcharge", "rates"),
        ("track", "tracking"),
        ("dashboard", "dashboard"),
        ("reg", "account"),
        ("mcn", "mcn"),
        ("payment", "payment"),
    ]
    for needle, module in checks:
        if needle in n:
            return module
    return "portal"


def extract_vds_sp(
    docs_root: Path,
    ejb_root: Path | None = None,
    *,
    commit_sha: str = "",
    modules: set[str] | None = None,
    effective_date: str = "",
) -> list[KnowledgeCard]:
    cards: list[KnowledgeCard] = []
    seen: set[str] = set()

    db_dir = docs_root / "DB"
    for md_name in ("StoredProcedures_Index.md", "Tables_Index.md"):
        path = db_dir / md_name
        if not path.is_file():
            continue
        text = sanitize(path.read_text(encoding="utf-8", errors="replace"))
        rel = str(path.relative_to(docs_root))
        artifact = "stored_procedure" if "Stored" in md_name else "table"
        # Prefer backtick or usp_ tokens; also table-ish lines
        names = set(_USP.findall(text))
        if artifact == "table":
            # Capture markdown table first-column-ish tokens carefully
            for line in text.splitlines():
                if line.strip().startswith("|") and "---" not in line:
                    cols = [c.strip().strip("`") for c in line.split("|") if c.strip()]
                    if cols and re.match(r"^[A-Za-z][A-Za-z0-9_]+$", cols[0]):
                        if cols[0].lower() not in {"name", "table", "object"}:
                            names.add(cols[0])
        for name in sorted(names):
            module = _guess_module_from_name(name)
            if modules is not None and module not in modules:
                continue
            key = f"{artifact}:{name.lower()}"
            if key in seen:
                continue
            seen.add(key)
            cards.append(
                KnowledgeCard(
                    id=card_id(module, "db", name),
                    namespace="db_procedures",
                    module=module,
                    artifact_type=artifact,
                    repo="Documentation",
                    path=rel,
                    symbol=name,
                    child_text=(
                        f"{'Stored procedure' if artifact == 'stored_procedure' else 'Table'} "
                        f"`{name}` (SQL Server).\nModule association: {module}.\n"
                        f"Source index: `{rel}`."
                    ),
                    edges=[name],
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="schema" if artifact == "table" else "reference",
                    heading=name,
                )
            )

    # VDS services index
    vds_idx = docs_root / "EJB" / "VDS_Services_Index.md"
    if vds_idx.is_file():
        text = sanitize(vds_idx.read_text(encoding="utf-8", errors="replace"))
        rel = str(vds_idx.relative_to(docs_root))
        for name in sorted(set(_VDS_NAME.findall(text)) | set(_USP.findall(text))):
            module = _guess_module_from_name(name)
            if modules is not None and module not in modules:
                continue
            key = f"vds:{name.lower()}"
            if key in seen:
                continue
            seen.add(key)
            cards.append(
                KnowledgeCard(
                    id=card_id(module, "db", f"vds-{name}"),
                    namespace="db_procedures",
                    module=module,
                    artifact_type="vds_op",
                    repo="Documentation",
                    path=rel,
                    symbol=name,
                    child_text=(
                        f"VDS / data operation `{name}`.\n"
                        f"Module: {module}. Catalogued in `{rel}`."
                    ),
                    edges=[name],
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="reference",
                    heading=f"VDS {name}",
                )
            )

    # Supplemental scan of EJB for usp_ not in docs
    if ejb_root and ejb_root.is_dir():
        java_root = ejb_root / "src" / "main" / "java"
        root = java_root if java_root.is_dir() else ejb_root
        for java in sorted(root.rglob("*.java")):
            body = sanitize(java.read_text(encoding="utf-8", errors="replace"))
            for name in set(_USP.findall(body)):
                module = _guess_module_from_name(name)
                if modules is not None and module not in modules:
                    continue
                key = f"stored_procedure:{name.lower()}"
                if key in seen:
                    continue
                seen.add(key)
                try:
                    rel = str(java.relative_to(ejb_root))
                except ValueError:
                    rel = str(java)
                cards.append(
                    KnowledgeCard(
                        id=card_id(module, "db", name),
                        namespace="db_procedures",
                        module=module,
                        artifact_type="stored_procedure",
                        repo="e-comOnline-EJBModule_New",
                        path=rel,
                        symbol=name,
                        child_text=(
                            f"Stored procedure `{name}` referenced in `{rel}`.\n"
                            f"Module: {module}."
                        ),
                        edges=[name],
                        commit_sha=commit_sha,
                        effective_date=effective_date,
                        kind="reference",
                        heading=name,
                    )
                )
    return cards
