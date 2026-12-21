#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${GCLOUD_PROJECT:-rahul-computer-s}"
SITE_URL="https://${PROJECT_ID}.web.app"
VERSION_FILE="${PROJECT_DIR:-.}/version.json"
BACKUP_FILE="${PROJECT_DIR:-.}/.site-version-backup.json"

if [ ! -f "$BACKUP_FILE" ]; then
  cp "$VERSION_FILE" "$BACKUP_FILE"
fi

LIVE_JSON="$(curl -fsS --max-time 20 "${SITE_URL}/version.json?nocache=$(date +%s)" 2>/dev/null || true)"
CURRENT_VERSION="$(printf '%s' "$LIVE_JSON" | sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\(v[0-9][0-9]*\.[0-9][0-9]*\.\)\([0-9][0-9]*\)".*/\1\2/p')"

# On first deployment, the live version file may not exist yet.
if [ -z "$CURRENT_VERSION" ]; then
  CURRENT_VERSION="$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\(v[0-9][0-9]*\.[0-9][0-9]*\.\)\([0-9][0-9]*\)".*/\1\2/p' "$VERSION_FILE")"
  echo "Live version unavailable; using repository version $CURRENT_VERSION"
fi

if [ -z "$CURRENT_VERSION" ]; then
  echo "ERROR: No valid Website Version in live site or repository version.json"
  exit 1
fi

PREFIX="${CURRENT_VERSION%.*}."
PATCH="${CURRENT_VERSION##*.}"
NEXT_VERSION="${PREFIX}$((PATCH + 1))"
RELEASE_DATE="$(date -u +%Y-%m-%d)"
SOURCE_COMMIT="$(git -C "${PROJECT_DIR:-.}" rev-parse HEAD 2>/dev/null || echo manual-deploy)"

printf '{\n  "version": "%s",\n  "releaseDate": "%s",\n  "sourceCommit": "%s"\n}\n' "$NEXT_VERSION" "$RELEASE_DATE" "$SOURCE_COMMIT" > "$VERSION_FILE"
echo "Website Version prepared: $CURRENT_VERSION -> $NEXT_VERSION"
