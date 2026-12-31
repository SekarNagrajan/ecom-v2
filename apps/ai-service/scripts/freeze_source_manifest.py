#!/usr/bin/env python3
# Created by Sekar Nagarajan (2026-12-31)
"""Freeze commit_sha manifest for production knowledge sources.

    uv run python scripts/freeze_source_manifest.py \\
      --docs /path/to/Documentation \\
      --ejb /path/to/e-comOnline-EJBModule_New \\
      --web /path/to/e-comOnlineWeb_New
"""

from __future__ import annotations

import argparse
import json
import subprocess
from datetime import UTC, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def git_sha(path: Path) -> str | None:
    if not path.is_dir():
        return None
    try:
        out = subprocess.check_output(
            ["git", "-C", str(path), "rev-parse", "HEAD"],
            stderr=subprocess.DEVNULL,
            text=True,
        )
        return out.strip() or None
    except (OSError, subprocess.CalledProcessError):
        return None


def git_branch(path: Path) -> str | None:
    try:
        out = subprocess.check_output(
            ["git", "-C", str(path), "rev-parse", "--abbrev-ref", "HEAD"],
            stderr=subprocess.DEVNULL,
            text=True,
        )
        return out.strip() or None
    except (OSError, subprocess.CalledProcessError):
        return None


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--docs", type=Path, required=True)
    parser.add_argument("--ejb", type=Path, required=True)
    parser.add_argument("--web", type=Path, required=True)
    parser.add_argument("--v2", type=Path, default=None, help="Optional ecom-v2 root")
    parser.add_argument(
        "--out",
        type=Path,
        default=ROOT / "var" / "source-manifest.json",
    )
    args = parser.parse_args()

    repos = {
        "Documentation": {
            "path": str(args.docs.resolve()),
            "commit_sha": git_sha(args.docs) or "unversioned",
            "branch": git_branch(args.docs),
        },
        "e-comOnline-EJBModule_New": {
            "path": str(args.ejb.resolve()),
            "commit_sha": git_sha(args.ejb) or "unknown",
            "branch": git_branch(args.ejb),
        },
        "e-comOnlineWeb_New": {
            "path": str(args.web.resolve()),
            "commit_sha": git_sha(args.web) or "unknown",
            "branch": git_branch(args.web),
        },
    }
    if args.v2:
        repos["ecom-v2"] = {
            "path": str(args.v2.resolve()),
            "commit_sha": git_sha(args.v2) or "unknown",
            "branch": git_branch(args.v2),
        }

    payload = {
        "frozen_at": datetime.now(tz=UTC).isoformat(),
        "env": "prod",
        "repositories": repos,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"wrote {args.out}")
    for name, info in repos.items():
        print(f"  {name}: {info['commit_sha']}")


if __name__ == "__main__":
    main()
