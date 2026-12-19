#!/usr/bin/env bash
set -euo pipefail
ROOT="${PROJECT_DIR:-.}"
BACKUP="$ROOT/.site-version-backup.json"
if [ -f "$BACKUP" ]; then
  cp "$BACKUP" "$ROOT/version.json"
  rm -f "$BACKUP"
  echo "Local version.json restored; live Website Version remains unchanged."
fi
