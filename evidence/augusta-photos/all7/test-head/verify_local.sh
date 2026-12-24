#!/usr/bin/env bash
# Run verify.mjs only (no commit/push). Same headless-Chrome setup as publish.sh.
cd "$(dirname "$0")"
PORT=8765; CDP=9333; TMP="${TMPDIR:-/tmp}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
python3 -m http.server $PORT >/dev/null 2>&1 & H=$!
"$CHROME" --headless=new --remote-debugging-port=$CDP --user-data-dir="$TMP/chrome-verify" about:blank >/dev/null 2>&1 & C=$!
trap 'kill $H $C 2>/dev/null' EXIT
for _ in $(seq 1 30); do curl -s "http://127.0.0.1:$CDP/json" >/dev/null 2>&1 && break; sleep 1; done
mkdir -p shots
node verify.mjs "http://localhost:$PORT/${1:-index.html}" shots 2>&1
