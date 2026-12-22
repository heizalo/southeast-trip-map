#!/usr/bin/env bash
# Verify headlessly, commit, push, wait for GitHub Pages. Usage: ./publish.sh ["commit message"]
set -euo pipefail
cd "$(dirname "$0")"
MSG="${1:-Update trip map}"
URL="https://heizalo.github.io/southeast-trip-map/"
PORT=${PORT:-8765}; CDP=${CDP:-9333}
export CDP
VERIFY="${VERIFY_JS:-$PWD/verify.mjs}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
export PATH="$HOME/.local/bin:$PATH"
TMP="${TMPDIR:-/tmp}"; PIDS=()
cleanup(){ for p in "${PIDS[@]:-}"; do [ -n "$p" ] && kill "$p" 2>/dev/null || true; done; }
trap cleanup EXIT

# repo-local git identity (idempotent)
git config --local user.name heizalo
git config --local user.email heizalo@users.noreply.github.com
# push auth via gh keyring login (no interactive prompt)
git config --local --replace-all credential.helper ''; git config --local --add credential.helper "!$HOME/.local/bin/gh auth git-credential"

# 1. headless verify
python3 -m http.server $PORT >/dev/null 2>&1 & PIDS+=($!)
"$CHROME" --headless=new --remote-debugging-port=$CDP --user-data-dir="$TMP/chrome-verify-$CDP" about:blank >/dev/null 2>&1 & PIDS+=($!)
for _ in $(seq 1 30); do curl -s "http://127.0.0.1:$CDP/json" >/dev/null 2>&1 && break; sleep 1; done
mkdir -p shots
OUT=$(node "$VERIFY" "http://localhost:$PORT/index.html" shots 2>&1) || { echo "$OUT"; echo "VERIFY FAILED (node error)"; exit 1; }
echo "$OUT"
N=$(python3 - <<'PY'
import json,re
s=open('stops.js',encoding='utf-8').read()
print(len(json.loads(re.search(r'const STOPS = (\[.*?\n\]);',s,re.S).group(1))))
PY
)
ART=$(echo "$OUT" | sed -n 's/.*articles \([0-9]*\).*/\1/p' | head -1)
[ "$ART" = "$N" ] || { echo "VERIFY FAILED: articles=$ART, STOPS=$N"; exit 1; }
echo "$OUT" | grep -q 'ERRORS \[\]' || { echo "VERIFY FAILED: console errors"; exit 1; }
if echo "$OUT" | grep -q 'FAIL'; then echo "VERIFY FAILED: check line reported FAIL"; exit 1; fi
cleanup; PIDS=()

# 2. commit + push
git add -A
if git diff --cached --quiet; then echo "nothing to commit"; else git commit -q -m "$MSG"; fi
git push -q origin HEAD
echo "pushed $(git rev-parse --short HEAD)"

# 3. wait for the Pages build of this commit, then poll URL for 200
HEAD_SHA=$(git rev-parse HEAD); CODE=000; B="? ?"
for i in $(seq 1 40); do
  B=$(gh api repos/heizalo/southeast-trip-map/pages/builds/latest --jq '.commit+" "+.status' 2>/dev/null || echo "? ?")
  if [ "${B%% *}" = "$HEAD_SHA" ] && [ "${B##* }" = "built" ]; then
    CODE=$(curl -s -o /dev/null -w '%{http_code}' "$URL?cb=$(date +%s)" || true)
    [ "$CODE" = "200" ] && { echo "LIVE 200: $URL"; exit 0; }
  fi
  sleep 6
done
echo "Pages not live for $HEAD_SHA (build: $B, http: $CODE)"; exit 2
