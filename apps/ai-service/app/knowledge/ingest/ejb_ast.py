# Created by Sekar Nagarajan (2026-12-31)
"""Structure-aware Java EJB extraction (regex AST — no javalang dependency)."""

from __future__ import annotations

import re
from pathlib import Path

from app.knowledge.ingest.mapping import BEAN_TO_MODULE
from app.knowledge.ingest.sanitize import sanitize
from app.knowledge.ingest.schema import KnowledgeCard, card_id

_METHOD = re.compile(
    r"(?:@\w+(?:\([^)]*\))?\s*)*"
    r"(?:public|protected)\s+"
    r"(?:static\s+|final\s+|synchronized\s+)*"
    r"([\w.<>,\[\]\s]+?)\s+"
    r"(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[^{]+)?\{",
    re.MULTILINE,
)
_CLASS = re.compile(r"\b(?:public\s+)?(?:class|interface)\s+(\w+)")
_VDS = re.compile(r'@VDS\s*\(\s*name\s*=\s*"([^"]+)"')
_USP = re.compile(r"\b(usp_[A-Za-z0-9_]+)\b", re.IGNORECASE)
_GETECOM = re.compile(r'\b(get[Ee]com[A-Za-z0-9_]+|setecom[A-Za-z0-9_]+)\b')
_MAX_METHOD = 2500


def _brace_body(src: str, open_idx: int) -> str:
    """Return substring of method body starting at `{` open_idx."""
    depth = 0
    for i in range(open_idx, min(len(src), open_idx + 80000)):
        ch = src[i]
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return src[open_idx : i + 1]
    return src[open_idx : open_idx + _MAX_METHOD]


def _module_for_bean(bean: str, path: Path) -> str:
    if bean in BEAN_TO_MODULE:
        return BEAN_TO_MODULE[bean]
    name = path.stem
    return BEAN_TO_MODULE.get(name, "portal")


def extract_ejb_ast(
    ejb_root: Path,
    *,
    commit_sha: str = "",
    modules: set[str] | None = None,
    effective_date: str = "",
    max_methods_per_file: int = 80,
) -> list[KnowledgeCard]:
    cards: list[KnowledgeCard] = []
    java_root = ejb_root / "src" / "main" / "java"
    if not java_root.is_dir():
        java_root = ejb_root
    if not java_root.is_dir():
        return cards

    for java in sorted(java_root.rglob("*.java")):
        # Focus on session beans, remotes, and VDS service interfaces —
        # skip VO/util noise that would flood the portal namespace.
        name = java.name
        if not (
            name.endswith("Bean.java")
            or name.endswith("Remote.java")
            or name.endswith("Service.java")
            or "Vds" in name
            or "VDS" in name
        ):
            continue
        raw = java.read_text(encoding="utf-8", errors="replace")
        text = sanitize(raw)
        class_m = _CLASS.search(text)
        bean = class_m.group(1) if class_m else java.stem
        module = _module_for_bean(bean, java)
        if modules is not None and module not in modules:
            continue
        try:
            rel = str(java.relative_to(ejb_root))
        except ValueError:
            rel = str(java)

        # VDS interface methods as contract cards
        for vds_name in _VDS.findall(text):
            cards.append(
                KnowledgeCard(
                    id=card_id(module, "contracts", f"vds-{vds_name}"),
                    namespace="contracts",
                    module=module,
                    artifact_type="vds_op",
                    repo="e-comOnline-EJBModule_New",
                    path=rel,
                    symbol=vds_name,
                    child_text=(
                        f"VDS operation `{vds_name}` declared in `{bean}`.\n"
                        f"Used by module `{module}`."
                    ),
                    parent_text="",
                    edges=[vds_name, bean],
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="reference",
                    heading=f"VDS {vds_name}",
                )
            )

        count = 0
        for match in _METHOD.finditer(text):
            if count >= max_methods_per_file:
                break
            ret, name, params = match.group(1).strip(), match.group(2), match.group(3)
            if name in {"if", "for", "while", "switch", "catch"}:
                continue
            # Skip trivial accessors noise somewhat
            if name.startswith("get") and len(name) < 6:
                continue
            open_brace = text.find("{", match.end() - 1)
            if open_brace < 0:
                continue
            body = _brace_body(text, open_brace)[:_MAX_METHOD]
            sps = sorted(set(_USP.findall(body)))
            vds_refs = sorted(set(_GETECOM.findall(body)))
            edges = sps + vds_refs[:20]
            sig = f"{ret} {name}({params.strip()[:200]})"
            child = (
                f"EJB `{bean}.{name}`\n"
                f"Signature: `{sig}`\n"
                f"Module: {module}\n"
            )
            if sps:
                child += "Stored procedures: " + ", ".join(f"`{s}`" for s in sps[:12]) + "\n"
            if vds_refs:
                child += "VDS/helpers: " + ", ".join(f"`{v}`" for v in vds_refs[:12]) + "\n"
            cards.append(
                KnowledgeCard(
                    id=card_id(module, "backend", f"{bean}.{name}"),
                    namespace="backend_services",
                    module=module,
                    artifact_type="ejb_method",
                    repo="e-comOnline-EJBModule_New",
                    path=rel,
                    symbol=f"{bean}.{name}",
                    child_text=child,
                    parent_text=body,
                    edges=edges,
                    commit_sha=commit_sha,
                    effective_date=effective_date,
                    kind="reference",
                    heading=f"{bean}.{name}",
                )
            )
            count += 1
    return cards
