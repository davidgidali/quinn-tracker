#!/usr/bin/env bash
set -euo pipefail

SECRETS_FILE="${OPENCLAW_SECRETS_FILE:-/docker/openclaw-ftuz/data/.openclaw/secrets.env}"
if [[ -z "${VERCEL_TOKEN:-}" && -f "$SECRETS_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$SECRETS_FILE"
fi

if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  echo "ERROR: VERCEL_TOKEN is not set."
  echo "Tried loading from: $SECRETS_FILE"
  echo "Create a token at https://vercel.com/account/tokens and export it before running this script."
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

echo "Installing pinned Vercel CLI..."
npm install --no-save vercel@50.17.1

echo "Pulling production environment metadata..."
npx vercel pull --yes --environment=production --token="$VERCEL_TOKEN"

echo "Building prebuilt artifacts..."
npx vercel build --prod --token="$VERCEL_TOKEN"

echo "Deploying prebuilt artifacts to production..."
npx vercel deploy --prebuilt --prod --token="$VERCEL_TOKEN"

echo "Done."