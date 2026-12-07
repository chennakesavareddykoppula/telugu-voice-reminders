#!/usr/bin/env bash
# Usage: APP_TOKEN=... tools/cap_probe.sh <staging worker URL>
# Sends requests to the staging Worker (DAILY_CAP=3) until it answers 429.
# Prints "429 at request N". Never prints the token.
set -euo pipefail
url="${1:?staging worker URL}"
: "${APP_TOKEN:?set APP_TOKEN}"
for i in $(seq 1 20); do
  code=$(curl -s -o /dev/null -w '%{http_code}' -H "X-App-Token: ${APP_TOKEN}" "${url%/}/v1/health")
  if [ "$code" = "429" ]; then echo "429 at request $i"; exit 0; fi
  sleep 1.2  # KV allows one counter write a second; faster requests get 503 busy
done
echo "no 429 after 20 requests (cap not working, or already reset)"; exit 1
