#!/usr/bin/env python3
# Created by Sekar Nagarajan (2026-12-31)
"""Train one (or ordered list of) modules: ingest → vector build → acceptance gate.

    uv run python scripts/train_module.py --module booking \\
      --docs ... --ejb ... --web ...

    uv run python scripts/train_module.py --all-ordered --docs ... --ejb ... --web ...
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.knowledge.ingest.mapping import MODULE_TRAINING_ORDER  # noqa: E402
from app.knowledge.ingest.pipeline import IngestPaths, run_ingest  # noqa: E402

sys.path.insert(0, str(ROOT / "scripts"))
from acceptance_gate import run_gate  # noqa: E402


def _build_vector(*, force: bool = False) -> None:
    cmd = [
        sys.executable,
        str(ROOT / "scripts" / "build_vector_index.py"),
        "--knowledge",
        str(ROOT / "knowledge"),
        "--db",
        str(ROOT / "var" / "vector-db"),
    ]
    if force:
        cmd.append("--force")
    subprocess.check_call(cmd, cwd=str(ROOT))


def train_one(
    module: str,
    *,
    docs: Path,
    ejb: Path | None,
    web: Path | None,
    skip_vector: bool,
    skip_gate: bool,
) -> bool:
    print(f"\n=== training module: {module} ===")
    stats = run_ingest(
        IngestPaths(
            docs_root=docs,
            ejb_root=ejb,
            web_root=web,
            knowledge_root=ROOT / "knowledge",
            var_root=ROOT / "var",
        ),
        modules={module},
        include_architecture=False,
        include_case_packs=True,
        include_ejb=ejb is not None,
        include_web=web is not None,
        include_db=True,
        include_traceability=True,
    )
    print(f"cards={stats['cards']} modules={stats['modules']}")
    if not skip_vector:
        try:
            _build_vector(force=True)
        except subprocess.CalledProcessError as exc:
            print(f"vector build failed (BM25 still usable): {exc}")
    if skip_gate:
        return True
    ok = run_gate(module)
    print(f"acceptance gate for {module}: {'PASS' if ok else 'FAIL'}")
    return ok


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--docs", type=Path, required=True)
    parser.add_argument("--ejb", type=Path, default=None)
    parser.add_argument("--web", type=Path, default=None)
    parser.add_argument("--module", default="")
    parser.add_argument(
        "--all-ordered",
        action="store_true",
        help="Train MODULE_TRAINING_ORDER sequentially; stop on gate failure",
    )
    parser.add_argument("--skip-vector", action="store_true")
    parser.add_argument("--skip-gate", action="store_true")
    args = parser.parse_args()

    if args.all_ordered:
        modules = MODULE_TRAINING_ORDER
    elif args.module:
        modules = [m.strip() for m in args.module.split(",") if m.strip()]
    else:
        raise SystemExit("pass --module NAME or --all-ordered")

    for module in modules:
        ok = train_one(
            module,
            docs=args.docs,
            ejb=args.ejb,
            web=args.web,
            skip_vector=args.skip_vector,
            skip_gate=args.skip_gate,
        )
        if not ok and args.all_ordered:
            raise SystemExit(f"stopped: acceptance gate failed for {module}")


if __name__ == "__main__":
    main()
