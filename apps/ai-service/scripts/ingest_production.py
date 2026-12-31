#!/usr/bin/env python3
# Created by Sekar Nagarajan (2026-12-31)
"""Ingest production Documentation + EJB + Web into knowledge/ cards.

    uv run python scripts/ingest_production.py \\
      --docs /path/to/Documentation \\
      --ejb /path/to/e-comOnline-EJBModule_New \\
      --web /path/to/e-comOnlineWeb_New

Optional: --modules booking,cro  to limit a module training pass.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.knowledge.ingest.pipeline import IngestPaths, run_ingest  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--docs", type=Path, required=True)
    parser.add_argument("--ejb", type=Path, default=None)
    parser.add_argument("--web", type=Path, default=None)
    parser.add_argument(
        "--knowledge",
        type=Path,
        default=ROOT / "knowledge",
    )
    parser.add_argument("--var", type=Path, default=ROOT / "var")
    parser.add_argument(
        "--modules",
        default="",
        help="Comma-separated knowledge module ids (empty = all)",
    )
    parser.add_argument(
        "--architecture-only",
        action="store_true",
        help="Only sys_architecture / TRACEABILITY / config docs",
    )
    args = parser.parse_args()

    modules = {m.strip() for m in args.modules.split(",") if m.strip()} or None
    stats = run_ingest(
        IngestPaths(
            docs_root=args.docs,
            ejb_root=args.ejb,
            web_root=args.web,
            knowledge_root=args.knowledge,
            var_root=args.var,
        ),
        modules=modules,
        include_architecture=True,
        include_case_packs=not args.architecture_only,
        include_ejb=not args.architecture_only and args.ejb is not None,
        include_web=not args.architecture_only and args.web is not None,
        include_db=True,
        include_traceability=True,
    )
    print(
        f"ingested {stats['cards']} cards across {len(stats['modules'])} modules; "
        f"edges={stats['edges']} → {stats['graph']}"
    )
    for mod, n in sorted(stats["modules"].items()):
        print(f"  {mod}: {n}")


if __name__ == "__main__":
    main()
