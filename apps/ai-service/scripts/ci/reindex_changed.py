#!/usr/bin/env python3
# Created by Sekar Nagarajan (2026-12-31)
"""CI helper: rebuild vector index when knowledge/ or dependency-map changes.

Also compares source-manifest commit SHAs for drift reporting.

    uv run python scripts/ci/reindex_changed.py
    uv run python scripts/ci/reindex_changed.py --check-drift --docs ... --ejb ... --web ...
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def git_sha(path: Path) -> str | None:
    try:
        return subprocess.check_output(
            ["git", "-C", str(path), "rev-parse", "HEAD"],
            stderr=subprocess.DEVNULL,
            text=True,
        ).strip()
    except (OSError, subprocess.CalledProcessError):
        return None


def check_drift(docs: Path, ejb: Path, web: Path) -> int:
    manifest_path = ROOT / "var" / "source-manifest.json"
    if not manifest_path.is_file():
        print("WARN: no source-manifest.json — run freeze_source_manifest.py")
        return 0
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    repos = data.get("repositories", {})
    drift = 0
    for name, path in (
        ("Documentation", docs),
        ("e-comOnline-EJBModule_New", ejb),
        ("e-comOnlineWeb_New", web),
    ):
        frozen = (repos.get(name) or {}).get("commit_sha")
        live = git_sha(path) or "unversioned"
        if frozen and frozen != live and frozen != "unversioned":
            print(f"DRIFT {name}: frozen={frozen} live={live}")
            drift += 1
        else:
            print(f"ok {name}: {live}")
    return drift


def reindex(*, force: bool = False) -> None:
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


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--check-drift", action="store_true")
    parser.add_argument("--docs", type=Path, default=None)
    parser.add_argument("--ejb", type=Path, default=None)
    parser.add_argument("--web", type=Path, default=None)
    parser.add_argument("--skip-build", action="store_true")
    args = parser.parse_args()

    if args.check_drift:
        if not (args.docs and args.ejb and args.web):
            raise SystemExit("--check-drift requires --docs --ejb --web")
        n = check_drift(args.docs, args.ejb, args.web)
        if n:
            raise SystemExit(f"drift detected in {n} repo(s)")

    if not args.skip_build:
        try:
            reindex(force=args.force)
        except subprocess.CalledProcessError as exc:
            print(f"reindex failed: {exc} (chromadb may be missing)")
            raise SystemExit(1) from exc


if __name__ == "__main__":
    main()
