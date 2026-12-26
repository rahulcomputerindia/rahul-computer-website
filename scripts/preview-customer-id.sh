#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

for tool in node npm java; do
  command -v "$tool" >/dev/null 2>&1 || {
    echo "ERROR: $tool is required in Cloud Shell."
    exit 1
  }
done

echo "Installing Customer ID Functions dependencies..."
npm --prefix functions install

echo
echo "Starting isolated Customer ID Preview."
echo "Demo project only: demo-rahul-customer-id"
echo "Hosting Preview: port 5000"
echo "Auth / Firestore / Functions use local emulators."
echo "No production deployment or production database access."
echo "Press Ctrl+C to stop."
echo

exec npx --yes firebase-tools@14.22.0 emulators:start \
  --project demo-rahul-customer-id \
  --only auth,firestore,functions,hosting
