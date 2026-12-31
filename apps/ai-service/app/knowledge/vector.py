# Modified by Sekar Nagarajan (2026-10-21 10:15)
"""Persistent vector index (ChromaDB) over the knowledge chunks.

Embeddings are Chroma's default local ONNX MiniLM model — no external API.
The index is BUILT offline by scripts/build_vector_index.py ("training")
and only OPENED read-only at service startup; if chromadb or the persisted
store is unavailable the retriever degrades to BM25-only.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)

COLLECTION = "portal-knowledge"

#: Chroma's bundled default. Recorded in collection metadata so a change of
#: embedding model forces a full rebuild instead of mixing vector spaces.
DEFAULT_EMBEDDING_MODEL = "all-MiniLM-L6-v2"


class VectorIndex:
    def __init__(
        self,
        path: Path,
        *,
        create: bool = False,
        embedding_model: str = DEFAULT_EMBEDDING_MODEL,
    ) -> None:
        self._collection = None
        self._client = None
        self.path = path
        self.embedding_model = embedding_model
        self.rebuilt_for_model_change = False
        try:
            import chromadb  # noqa: PLC0415 — optional heavy dep

            if not create and not path.exists():
                logger.info("vector store missing at %s — BM25 only", path)
                return
            client = chromadb.PersistentClient(path=str(path))
            self._client = client
            if not create:
                self._collection = client.get_collection(COLLECTION)
                return

            metadata = {"embedding_model": embedding_model}
            collection = client.get_or_create_collection(
                COLLECTION, metadata=metadata
            )
            recorded = (collection.metadata or {}).get("embedding_model")
            if recorded is not None and recorded != embedding_model:
                # Vectors from two models are not comparable; mixing them
                # silently degrades every search. Start clean instead.
                logger.warning(
                    "embedding model changed (%s -> %s) — rebuilding collection",
                    recorded,
                    embedding_model,
                )
                client.delete_collection(COLLECTION)
                collection = client.get_or_create_collection(
                    COLLECTION, metadata=metadata
                )
                self.rebuilt_for_model_change = True
            self._collection = collection
        except Exception as exc:  # pragma: no cover — environment dependent
            logger.warning("vector index unavailable (%s) — BM25 only", exc)
            self._collection = None

    @property
    def ready(self) -> bool:
        return self._collection is not None

    def count(self) -> int:
        return self._collection.count() if self._collection is not None else 0

    def existing_hashes(self) -> dict[str, str]:
        """`{chunk id: stored content hash}` for everything already indexed."""
        if self._collection is None:
            return {}
        try:
            got = self._collection.get(include=["metadatas"])
        except Exception as exc:  # pragma: no cover - environment dependent
            logger.warning("could not read existing chunks: %s", exc)
            return {}
        ids = got.get("ids") or []
        metas = got.get("metadatas") or []
        return {
            cid: (meta or {}).get("hash", "")
            for cid, meta in zip(ids, metas, strict=False)
        }

    def build(
        self, chunks: list[dict], batch: int = 64, *, dry_run: bool = False
    ) -> dict[str, int]:
        """Sync the index to `chunks`, writing only what actually changed.

        Returns `{upserted, deleted, unchanged, total}`. Running it again on
        an unchanged corpus writes nothing — the "nth time" requirement.
        """
        if self._collection is None:
            return {"upserted": 0, "deleted": 0, "unchanged": 0, "total": 0}

        existing = self.existing_hashes()
        live_ids = {c["id"] for c in chunks}
        changed = [
            c for c in chunks
            if existing.get(c["id"]) != c.get("hash", "")
        ]
        stale = sorted(set(existing) - live_ids)
        unchanged = len(chunks) - len(changed)

        if dry_run:
            return {
                "upserted": len(changed),
                "deleted": len(stale),
                "unchanged": unchanged,
                "total": len(chunks),
            }

        for i in range(0, len(changed), batch):
            part = changed[i : i + batch]
            # Embed child_text when present (parent-child indexing).
            docs = [
                (c.get("child_text") or c["text"])[:3000]
                for c in part
            ]
            self._collection.upsert(
                ids=[c["id"] for c in part],
                documents=docs,
                metadatas=[
                    {
                        "module": c["module"],
                        "namespace": c.get("namespace", "portal"),
                        "source": c.get("source", ""),
                        "heading": c.get("heading", ""),
                        "kind": c.get("kind", ""),
                        "hash": c.get("hash", ""),
                        "artifact_type": c.get("artifact_type", ""),
                        "repo": c.get("repo", ""),
                        "symbol": c.get("symbol", ""),
                        "commit_sha": c.get("commit_sha", ""),
                        "env": c.get("env", "prod"),
                    }
                    for c in part
                ],
            )
        if stale:
            self._collection.delete(ids=stale)
            logger.info("deleted %d stale chunk(s)", len(stale))

        return {
            "upserted": len(changed),
            "deleted": len(stale),
            "unchanged": unchanged,
            "total": len(chunks),
        }

    def purge_missing(self, live_ids: set[str]) -> int:
        """Delete indexed chunks whose source section no longer exists.

        `build()` upserts, so a removed heading or a dropped fixture would
        otherwise remain retrievable indefinitely. Returns how many went.
        """
        if self._collection is None:
            return 0
        try:
            existing = set(self._collection.get(include=[])["ids"])
        except Exception as exc:  # pragma: no cover - environment dependent
            logger.warning("vector purge failed to list ids: %s", exc)
            return 0
        stale = sorted(existing - live_ids)
        if not stale:
            return 0
        self._collection.delete(ids=stale)
        logger.info("purged %d stale chunk(s) from the vector index", len(stale))
        return len(stale)

    def search(
        self,
        query: str,
        module: str | None = None,
        k: int = 6,
        *,
        namespace: str | None = None,
    ) -> list[dict[str, Any]]:
        if self._collection is None or not query.strip():
            return []
        where = self._where_filter(module=module, namespace=namespace)
        try:
            res = self._collection.query(
                query_texts=[query], n_results=k, where=where
            )
        except Exception as exc:  # pragma: no cover — environment dependent
            logger.warning("vector query failed: %s", exc)
            return []
        out: list[dict[str, Any]] = []
        ids = res.get("ids") or [[]]
        docs = res.get("documents") or [[]]
        metas = res.get("metadatas") or [[]]
        for cid, doc, meta in zip(ids[0], docs[0], metas[0], strict=False):
            out.append(
                {
                    "id": cid,
                    "module": (meta or {}).get("module", ""),
                    "namespace": (meta or {}).get("namespace", "portal"),
                    "source": (meta or {}).get("source", ""),
                    "heading": (meta or {}).get("heading", ""),
                    "kind": (meta or {}).get("kind", ""),
                    "symbol": (meta or {}).get("symbol", ""),
                    "text": (doc or "")[:1500],
                }
            )
        return out

    @staticmethod
    def _where_filter(
        *, module: str | None, namespace: str | None
    ) -> dict[str, Any] | None:
        clauses: list[dict[str, Any]] = []
        if module:
            clauses.append(
                {"module": {"$in": [module, "_shared", "sys_architecture", "portal"]}}
            )
        if namespace:
            clauses.append({"namespace": namespace})
        if not clauses:
            return None
        if len(clauses) == 1:
            return clauses[0]
        return {"$and": clauses}
