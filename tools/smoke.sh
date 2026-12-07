#!/usr/bin/env bash
# Usage: APP_TOKEN=... tools/smoke.sh <worker URL>
# Prints "health ok" and "auth ok", or exits 1. Never prints the token.
set -euo pipefail
url="${1:?worker URL}"; url="${url%/}"
: "${APP_TOKEN:?set APP_TOKEN}"
# A new secret can take a few seconds to reach every Cloudflare location, so retry a 401 briefly.
for attempt in 1 2 3 4 5 6; do
  code=$(curl -s -o /tmp/smoke_body -w '%{http_code}' -H "X-App-Token: ${APP_TOKEN}" "$url/v1/health")
  [ "$code" = "401" ] || break
  sleep 5
done
if [ "$code" = "200" ] && grep -q '"ok":true' /tmp/smoke_body; then echo "health ok"; else echo "health FAILED ($code)"; exit 1; fi
code=$(curl -s -o /dev/null -w '%{http_code}' "$url/v1/health")
if [ "$code" = "401" ]; then echo "auth ok"; else echo "auth FAILED ($code)"; exit 1; fi
