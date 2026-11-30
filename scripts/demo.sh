#!/usr/bin/env bash
# Offline finale demo. Owner: Track 5. See docs/runbook-demo.md.
set -euo pipefail
cd "$(dirname "$0")/.."

[[ -f .env ]] || cp .env.example .env

echo "▶ Starting stack (no network pulls)…"
docker compose up -d --no-build --pull never 2>/dev/null || docker compose up -d --build

echo "▶ Waiting for API…"
for _ in $(seq 1 60); do
  if curl -fsS http://localhost:${API_PORT:-8000}/health >/dev/null 2>&1; then break; fi
  sleep 1
done

curl -fsS http://localhost:${API_PORT:-8000}/health && echo
echo "▶ Dashboard: http://localhost:${WEB_PORT:-5173}"
