#!/usr/bin/env bash
# local headless verify without publishing: ./.localverify.sh [grep-regex]
cd "$(dirname "$0")"
python3 -m http.server 8791 >/dev/null 2>&1 & S=$!
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9391 --user-data-dir="${TMPDIR:-/tmp}/chrome-verify-9391" about:blank >/dev/null 2>&1 & C=$!
for i in $(seq 1 30); do curl -s http://127.0.0.1:9391/json >/dev/null && break; sleep 1; done
CDP=9391 node verify.mjs http://localhost:8791/index.html shots 2>&1 | grep -E "${1:-.}"
kill $S $C
