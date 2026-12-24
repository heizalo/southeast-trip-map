#!/usr/bin/env bash
# Weekly: scan -> verify + publish -> short summary on stdout (for the Monday cron / Telegram).
set -uo pipefail
cd "$(dirname "$0")"
python3 scan_events.py 2>scan_stderr.log | tail -1 || { echo "SCAN FAILED"; tail -5 scan_stderr.log; exit 1; }
python3 event_images.py || echo "images: failed"

python3 event_images.py || echo "images: failed"
PUB=$(../publish.sh "Weekly events scan $(date +%F)" 2>&1); RC=$?
python3 - <<'PY'
import json,datetime as dt
d=json.load(open('this_week.json'))
ws=dt.date.fromisoformat(d['week_start'])
cnt={}
for e in d['events']: cnt[e['date']]=cnt.get(e['date'],0)+1
print('This Week %s..%s: %d events' % (d['week_start'],d['week_end'],len(d['events'])))
print(' | '.join('%s %d' % ((ws+dt.timedelta(days=i)).strftime('%a'),cnt.get((ws+dt.timedelta(days=i)).isoformat(),0)) for i in range(7)))
bad=[s for s in d['sources'] if s['status'] in ('blocked','error','empty')]
ok=sum(1 for s in d['sources'] if s['status']=='ok')
print('sources: %d ok, %d blocked/error/empty; LLM used: %s' % (ok,len(bad),d['llm']['used']))
for s in bad: print('  - %s: %s%s' % (s['name'],s['status'],' (HTTP %s)'%s['http_code'] if s['http_code'] else ''))
PY
echo "$PUB" | tail -3
exit $RC
