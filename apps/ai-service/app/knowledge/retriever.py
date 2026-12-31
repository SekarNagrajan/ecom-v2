# Modified by Sekar Nagarajan (2026-12-31)
"""Hybrid RAG retriever: BM25 + vector + dependency graph, fused with RRF.

Supports query routing (module/namespace metadata filters) and exact-symbol
boost for usp_ / .do / VDS identifiers. Drop-in for GuideIndex where
`.search()` and `.chunks` are consumed (server_tools, startup logging).
"""

from __future__ import annotations

from typing import Any, Protocol

from app.knowledge.router import route_query

RRF_K = 60
#: Extra RRF mass for exact symbol / graph hits.
SYMBOL_BOOST = 2.0


class _Searchable(Protocol):
    def search(
        self, query: str, module: str | None = None, k: int = 6, **kwargs: Any
    ) -> list[dict[str, Any]]: ...


class HybridRetriever:
    def __init__(
        self,
        bm25: Any,
        vector: _Searchable | None = None,
        graph: Any | None = None,
        *,
        rerank: bool = True,
    ) -> None:
        self._bm25 = bm25
        self._vector = vector
        self._graph = graph
        self._rerank = rerank

    @property
    def chunks(self) -> list[dict]:
        return getattr(self._bm25, "chunks", [])

    @property
    def ready(self) -> bool:
        return bool(getattr(self._bm25, "ready", False))

    @property
    def vector_ready(self) -> bool:
        return bool(self._vector is not None and getattr(self._vector, "ready", False))

    @property
    def graph_ready(self) -> bool:
        return bool(self._graph is not None and getattr(self._graph, "ready", False))

    def search(
        self,
        query: str,
        module: str | None = None,
        k: int = 6,
        *,
        exclude_kinds: frozenset[str] | set[str] | None = None,
        namespace: str | None = None,
        auto_route: bool = True,
    ) -> list[dict[str, Any]]:
        route = route_query(query, explicit_module=module) if auto_route else None
        use_module = module or (route.module if route else None)
        # Explicit namespace= is a hard filter; auto-routed namespace is a soft
        # preference only (boost), so architecture hits are not dropped when a
        # query also mentions AppTier / EJB / howto wording.
        hard_ns = namespace
        prefer_ns = route.namespace if route and namespace is None else None
        symbols = route.symbols if route else None

        lexical = (
            self._bm25.search(
                query,
                use_module,
                k=k * 2,
                exclude_kinds=exclude_kinds,
                namespace=hard_ns,
            )
            if self._bm25
            else []
        )
        semantic: list[dict[str, Any]] = []
        if self.vector_ready:
            try:
                semantic = self._vector.search(
                    query, use_module, k=k * 2, namespace=hard_ns
                )
            except TypeError:
                # Older FakeVector in tests may not accept namespace=
                semantic = self._vector.search(query, use_module, k=k * 2)
        if exclude_kinds:
            # The vector store filters by module server-side but not by kind,
            # so drop excluded kinds here using the lexical index's metadata.
            kinds = {c["id"]: c.get("kind", "") for c in self.chunks}
            blocked = set(exclude_kinds)
            semantic = [
                h for h in semantic if kinds.get(h["id"], "") not in blocked
            ]

        graph_hits: list[dict[str, Any]] = []
        if self.graph_ready and hasattr(self._graph, "as_guide_hits"):
            graph_hits = self._graph.as_guide_hits(query, module=use_module, k=k)

        if not semantic and not graph_hits:
            return self._maybe_rerank(lexical[:k], query, symbols)

        # Reciprocal rank fusion over ranked lists, keyed by chunk id.
        scores: dict[str, float] = {}
        byid: dict[str, dict[str, Any]] = {}
        for rank, hit in enumerate(lexical):
            scores[hit["id"]] = scores.get(hit["id"], 0.0) + 1.0 / (RRF_K + rank + 1)
            byid.setdefault(hit["id"], hit)
        for rank, hit in enumerate(semantic):
            scores[hit["id"]] = scores.get(hit["id"], 0.0) + 1.0 / (RRF_K + rank + 1)
            byid.setdefault(hit["id"], hit)
        for rank, hit in enumerate(graph_hits):
            scores[hit["id"]] = scores.get(hit["id"], 0.0) + SYMBOL_BOOST / (
                RRF_K + rank + 1
            )
            byid.setdefault(hit["id"], hit)

        # Exact-symbol boost against chunk text / symbol metadata
        if symbols:
            for cid, hit in byid.items():
                blob = f"{hit.get('text', '')} {hit.get('symbol', '')} {hit.get('heading', '')}"
                if any(sym in blob for sym in symbols):
                    scores[cid] = scores.get(cid, 0.0) + SYMBOL_BOOST / RRF_K

        if prefer_ns:
            for cid, hit in byid.items():
                if hit.get("namespace") == prefer_ns:
                    scores[cid] = scores.get(cid, 0.0) + 0.5 / RRF_K

        fused = sorted(scores.items(), key=lambda x: -x[1])
        hits = [byid[cid] for cid, _ in fused[:k]]
        return self._maybe_rerank(hits, query, symbols)

    def _maybe_rerank(
        self,
        hits: list[dict[str, Any]],
        query: str,
        symbols: list[str] | None,
    ) -> list[dict[str, Any]]:
        """Lightweight lexical cross-check (no heavy cross-encoder dependency)."""
        if not self._rerank or len(hits) <= 1:
            return hits
        q_tokens = set(re_tokenize(query))
        scored: list[tuple[float, dict[str, Any]]] = []
        for hit in hits:
            text = hit.get("text", "")
            overlap = len(q_tokens & set(re_tokenize(text))) if q_tokens else 0
            bonus = 0.0
            if symbols and any(s in text for s in symbols):
                bonus += 5.0
            scored.append((overlap + bonus, hit))
        scored.sort(key=lambda x: -x[0])
        # Preserve relative order when ties — stable enough for evals.
        return [h for _, h in scored]


def re_tokenize(text: str) -> list[str]:
    import re

    return re.findall(r"[a-z0-9_]+", text.lower())
