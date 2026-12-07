#!/usr/bin/env bash
# Fails if the CI workflow stops running the app or worker tests.
set -euo pipefail
f=".github/workflows/ci.yml"
for needle in "flutter test" "npm test" "flutter build apk" "flutter build ios"; do
  if ! grep -q "$needle" "$f"; then
    echo "FAIL: $f no longer runs '$needle'"; exit 1
  fi
done
echo "ci file ok"
