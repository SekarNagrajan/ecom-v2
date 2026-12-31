#!/usr/bin/env bash
# Sync portal mock fixtures into apps/ai-service/fixtures for Docker/Render.
# Run from apps/ai-service or repo root.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AI_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SRC="$AI_ROOT/../ecom-portal/src/mocks/fixtures"
DEST="$AI_ROOT/fixtures"

if [[ ! -d "$SRC" ]]; then
  echo "error: portal fixtures not found at $SRC" >&2
  exit 1
fi

mkdir -p "$DEST"
rsync -a --delete "$SRC/" "$DEST/"
echo "synced $(find "$DEST" -type f | wc -l) fixture files → $DEST"
