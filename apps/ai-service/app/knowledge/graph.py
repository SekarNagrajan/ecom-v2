# Created by Sekar Nagarajan (2026-12-31)
"""Dependency map: UI → Action/Ajax → EJB → VDS/SP → Tables."""

from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)


class DependencyMap:
    def __init__(self, path: Path | None = None) -> None:
        self.edges: list[dict[str, Any]] = []
        self._by_symbol: dict[str, list[dict[str, Any]]] = {}
        if path is not None:
            self.load(path)

    def load(self, path: Path) -> None:
        if not path.is_file():
            logger.info("dependency map missing at %s", path)
            return
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            logger.warning("dependency map unreadable: %s", exc)
            return
        self.edges = list(data.get("edges") or [])
        self._by_symbol = {}
        for edge in self.edges:
            for key in ("action", "ejb", "vds_sp", "tables", "screen"):
                val = str(edge.get(key) or "")
                for token in re.split(r"[,;/]|`+", val):
                    token = token.strip()
                    if len(token) < 3:
                        continue
                    self._by_symbol.setdefault(token.lower(), []).append(edge)

    @property
    def ready(self) -> bool:
        return bool(self.edges)

    def lookup(self, query: str, *, module: str | None = None, k: int = 6) -> list[dict]:
        """Exact / substring symbol hits from the dependency map."""
        if not self.edges or not query.strip():
            return []
        q = query.strip().lower()
        hits: list[dict] = []
        seen: set[int] = set()

        # Prefer exact symbol dictionary
        for key, edges in self._by_symbol.items():
            if q in key or key in q:
                for edge in edges:
                    if module and edge.get("module") not in (module, "_shared"):
                        continue
                    eid = id(edge)
                    if eid in seen:
                        continue
                    seen.add(eid)
                    hits.append(edge)
                    if len(hits) >= k:
                        return hits

        # Fallback: scan rows
        if not hits:
            for edge in self.edges:
                if module and edge.get("module") not in (module, "_shared"):
                    continue
                blob = " ".join(str(v) for v in edge.values()).lower()
                if q in blob:
                    hits.append(edge)
                if len(hits) >= k:
                    break
        return hits[:k]

    def as_guide_hits(self, query: str, module: str | None = None, k: int = 4) -> list[dict]:
        """Shape graph hits like GuideIndex search results for fusion."""
        out = []
        for i, edge in enumerate(self.lookup(query, module=module, k=k)):
            text = (
                f"Dependency: {edge.get('screen')}\n"
                f"Action: {edge.get('action')}\n"
                f"EJB: {edge.get('ejb')}\n"
                f"VDS/SP: {edge.get('vds_sp')}\n"
                f"Tables: {edge.get('tables')}\n"
                f"Use cases: {edge.get('use_cases')}"
            )
            out.append(
                {
                    "id": f"graph:{edge.get('module', 'portal')}:{i}:{edge.get('action', '')}",
                    "module": edge.get("module", "portal"),
                    "source": "dependency-map",
                    "heading": f"Trace {edge.get('action', '')}",
                    "kind": "reference",
                    "namespace": "contracts",
                    "text": text[:1500],
                    "parent_text": text,
                }
            )
        return out
