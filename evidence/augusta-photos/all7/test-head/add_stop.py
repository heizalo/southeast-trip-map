#!/usr/bin/env python3
"""Add / remove / list stops in stops.js and rebuild Southeast_Trip_Map.html.

  python3 add_stop.py stop.json        add a stop from a JSON file
  cat stop.json | python3 add_stop.py  ... or from stdin ("-" also works)
  python3 add_stop.py --remove <id>
  python3 add_stop.py --photo <id> <image>   use your own photo (resized to <=1200px jpeg q80)
  python3 add_stop.py --list
  python3 add_stop.py stop.json --no-osrm   skip the OSRM lookup (drive_* = null)
  python3 add_stop.py stop.json --no-photo  skip the Wikipedia/Commons photo fetch

Required keys: name, town, address, lat, lon, category, description.
Optional: note (string) = Sol's personal line, shown as a quote on the card face and in the map callout.
"""
import datetime, json, os, re, ssl, subprocess, sys, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
STOPS_JS = os.path.join(HERE, 'stops.js')
INDEX = os.path.join(HERE, 'index.html')
SINGLE = os.path.join(HERE, 'Southeast_Trip_Map.html')
REQUIRED = ['name', 'town', 'address', 'lat', 'lon', 'category', 'description']
CATEGORIES = ['Food & Drink', 'Event', 'State Park', 'Hike/Nature', 'Historic', 'Scenic Overlook', 'Beach/Coast']
KEY_ORDER = ['id', 'name', 'town', 'state', 'address', 'lat', 'lon', 'category', 'description', 'highlights',
             'hours', 'cost', 'website', 'phone', 'best_time', 'note', 'tips', 'drive_estimate', 'drive_minutes',
             'drive_miles', 'drive_source', 'photo', 'photo_credit', 'source_urls', 'visited', 'added_on']


def die(msg, code=1):
    print('error: ' + msg, file=sys.stderr); sys.exit(code)


def load():
    src = open(STOPS_JS, encoding='utf-8').read()
    m = re.search(r'const STOPS = (\[.*?\n\]);', src, re.S)
    if not m: die('could not find STOPS array in stops.js')
    h = re.search(r'const HOME = \{[^}]*\};', src)
    hm = re.search(r"lat:\s*([\d.\-]+),\s*lon:\s*([\d.\-]+)", h.group(0))
    return src, m, json.loads(m.group(1)), (float(hm.group(1)), float(hm.group(2)))


def save(src, m, stops):
    out = src[:m.start(1)] + json.dumps(stops, indent=2, ensure_ascii=False) + src[m.end(1):]
    open(STOPS_JS, 'w', encoding='utf-8').write(out)


def rebuild_single():
    idx = open(INDEX, encoding='utf-8').read()
    tag = '<script src="stops.js"></script>'
    if tag not in idx: die('index.html has no stops.js script tag')
    js = open(STOPS_JS, encoding='utf-8').read().replace('</script', '<\\/script')
    open(SINGLE, 'w', encoding='utf-8').write(idx.replace(tag, '<script>\n' + js + '\n</script>'))


def fetch(url):
    def curl(): return json.loads(subprocess.check_output(['curl', '-s', '-m', '30', url]))
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'tripmap/1.0'}), timeout=30) as r:
            return json.load(r)
    except ssl.SSLError:
        return curl()
    except urllib.error.URLError as e:
        if isinstance(e.reason, ssl.SSLError): return curl()
        raise


def osrm(home, lat, lon):
    url = f"https://router.project-osrm.org/route/v1/driving/{home[1]},{home[0]};{lon},{lat}?overview=false"
    rt = fetch(url)['routes'][0]
    return round(rt['duration'] / 60), round(rt['distance'] / 1609.344, 1)


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower().replace('&', 'and')).strip('-')


def cmd_list():
    _, _, stops, _ = load()
    for s in stops:
        print(f"{s['id']}\t{s['name']}\t{s.get('drive_minutes')}")


def cmd_remove(sid):
    src, m, stops, _ = load()
    keep = [s for s in stops if s['id'] != sid]
    if len(keep) == len(stops): die(f"no stop with id '{sid}'")
    save(src, m, keep); rebuild_single()
    print(f"removed {sid}; {len(keep)} stops")


def cmd_add(raw, use_osrm):
    try: d = json.loads(raw)
    except ValueError as e: die(f'invalid JSON: {e}')
    if not isinstance(d, dict): die('JSON must be an object')
    missing = [k for k in REQUIRED if d.get(k) in (None, '')]
    if missing: die('missing required key(s): ' + ', '.join(missing))
    if d.get('note') is not None and not isinstance(d['note'], str): die('note must be a string')
    for k in ('name', 'town', 'address', 'description', 'category'):
        if not isinstance(d[k], str): die(f'{k} must be a string')
    try: d['lat'], d['lon'] = float(d['lat']), float(d['lon'])
    except (TypeError, ValueError): die('lat/lon must be numbers')
    if not (-90 <= d['lat'] <= 90 and -180 <= d['lon'] <= 180): die('lat/lon out of range')
    if d['category'] not in CATEGORIES: die(f"category must be one of: {', '.join(CATEGORIES)}")
    src, m, stops, home = load()
    sid = d.get('id') or slug(d['name'])
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', sid): die(f"invalid id '{sid}' (lowercase slug)")
    if any(s['id'] == sid for s in stops): die(f"id '{sid}' already exists; refusing to add (use --remove first)")
    if not d.get('state'):
        sm = re.search(r',\s*([A-Za-z]{2})\s*$', d['town'])
        d['state'] = sm.group(1).upper() if sm else None
        if not d['state']: die("cannot derive state from town (expected 'Town, ST'); pass 'state'")
    d['id'] = sid
    d.setdefault('visited', False)
    for k in ('highlights', 'tips', 'source_urls'): d[k] = d.get(k) or []
    for k in ('hours', 'cost', 'website', 'phone', 'best_time', 'drive_estimate'): d.setdefault(k, None)
    d.setdefault('added_on', datetime.date.today().isoformat())
    d['drive_minutes'] = d['drive_miles'] = None; d['drive_source'] = None
    if use_osrm:
        try:
            d['drive_minutes'], d['drive_miles'] = osrm(home, d['lat'], d['lon']); d['drive_source'] = 'osrm'
        except Exception as e:
            print(f'warning: OSRM failed ({e}); drive times left null', file=sys.stderr)
    ordered = {k: d[k] for k in KEY_ORDER if k in d}
    ordered.update({k: v for k, v in d.items() if k not in ordered})
    stops.append(ordered)
    save(src, m, stops); rebuild_single()
    print(f"added {sid}: {d['name']} ({d['state']}) {d['drive_minutes']} min / {d['drive_miles']} mi [{d['drive_source']}]; {len(stops)} stops")
    return sid


def add_photo(sid):
    try:
        import fetch_photos
        for row in fetch_photos.run({sid}, quiet=True):
            print(f'photo {row[0]}: {row[1]} {row[2]}')
    except Exception as e:
        print(f'warning: photo fetch failed ({e}); run fetch_photos.py --only {sid}', file=sys.stderr)


def cmd_photo(sid, path):
    src, m, stops, _ = load()
    s = next((x for x in stops if x['id'] == sid), None)
    if not s: die(f"no stop with id '{sid}'")
    if not os.path.isfile(path): die(f'no such file: {path}')
    os.makedirs(os.path.join(HERE, 'photos'), exist_ok=True)
    dest = os.path.join(HERE, 'photos', sid + '.jpg')
    try:
        from PIL import Image, ImageOps
        im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
        if im.width > 1200: im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(dest, 'JPEG', quality=80, optimize=True)
    except ImportError:
        ff = '/Users/sol/clipper/bin/ffmpeg'
        r = subprocess.run([ff, '-y', '-loglevel', 'error', '-i', path, '-vf', "scale='min(1200,iw)':-2", '-q:v', '4', '-frames:v', '1', dest])
        if r.returncode: die('ffmpeg failed')
    s['photo'] = f'photos/{sid}.jpg'
    s['photo_credit'] = {'author': 'Sol', 'license': 'own photo', 'source_url': None}
    save(src, m, stops); rebuild_single()
    print(f'photo set for {sid} from {path}')


def main(a):
    if '--photo' in a:
        i = a.index('--photo')
        if i + 2 >= len(a): die('--photo needs <id> <image-path>')
        return cmd_photo(a[i + 1], os.path.expanduser(a[i + 2]))
    if '--list' in a: return cmd_list()
    if '--remove' in a:
        i = a.index('--remove')
        if i + 1 >= len(a): die('--remove needs an id')
        return cmd_remove(a[i + 1])
    files = [x for x in a if not x.startswith('--') or x == '-']
    if files and files[0] != '-':
        try: raw = open(files[0], encoding='utf-8').read()
        except OSError as e: die(str(e))
    elif sys.stdin.isatty(): die(__doc__)
    else: raw = sys.stdin.read()
    sid = cmd_add(raw, '--no-osrm' not in a)
    if '--no-photo' not in a: add_photo(sid)


if __name__ == '__main__':
    main(sys.argv[1:])
