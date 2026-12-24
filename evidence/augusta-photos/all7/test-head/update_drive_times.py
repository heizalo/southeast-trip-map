#!/usr/bin/env python3
"""Rebuild drive_minutes / drive_miles for every stop in stops.js using public OSRM.
Usage: python3 update_drive_times.py [--only-missing]
Rewrites stops.js in place (header comment is preserved). Stops where OSRM fails keep their
old values (or None) and 'drive_source' is set to 'estimate'."""
import json, re, ssl, sys, time, urllib.error, urllib.request
HERE = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
PATH = HERE + '/stops.js'
src = open(PATH, encoding='utf-8').read()
m = re.search(r'const STOPS = (\[.*?\n\]);', src, re.S)
stops = json.loads(m.group(1))
h = re.search(r'const HOME = \{[^}]*\};', src)
hm = re.search(r"lat:\s*([\d.\-]+),\s*lon:\s*([\d.\-]+)", h.group(0))
hlat, hlon = float(hm.group(1)), float(hm.group(2))
only_missing = '--only-missing' in sys.argv

def est_minutes(s):
    if not s: return None
    t = re.search(r'(\d+)\s*h', s); mi = re.search(r'(\d+)\s*min', s)
    return (int(t.group(1))*60 if t else 0) + (int(mi.group(1)) if mi else 0)

def fetch(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'tripmap/1.0'}), timeout=30) as r:
            return json.load(r)
    except ssl.SSLError as e:  # old LibreSSL in macOS system python can't handshake with OSRM; use curl
        import subprocess
        return json.loads(subprocess.check_output(['curl', '-s', '-m', '30', url]))
    except urllib.error.URLError as e:
        if isinstance(e.reason, ssl.SSLError):
            import subprocess
            return json.loads(subprocess.check_output(['curl', '-s', '-m', '30', url]))
        raise

ok = 0
for i, s in enumerate(stops):
    if only_missing and s.get('drive_source') == 'osrm': ok += 1; continue
    url = f"https://router.project-osrm.org/route/v1/driving/{hlon},{hlat};{s['lon']},{s['lat']}?overview=false"
    try:
        j = fetch(url)
        rt = j['routes'][0]
        s['drive_minutes'] = round(rt['duration']/60)
        s['drive_miles'] = round(rt['distance']/1609.344, 1)
        s['drive_source'] = 'osrm'; ok += 1
        print(f"OK   {s['name']}: {s['drive_minutes']} min, {s['drive_miles']} mi")
    except Exception as e:
        s['drive_minutes'] = est_minutes(s.get('drive_estimate'))
        s.setdefault('drive_miles', None)
        s['drive_source'] = 'estimate'
        print(f"FAIL {s['name']}: {e} (using estimate {s.get('drive_estimate')})")
    time.sleep(1)
out = src[:m.start(1)] + json.dumps(stops, indent=2, ensure_ascii=False) + src[m.end(1):]
open(PATH, 'w', encoding='utf-8').write(out)
print(f"OSRM ok: {ok}/{len(stops)}")
