#!/usr/bin/env python3
"""Fetch free-licensed photos (Wikipedia page image, else Commons geosearch) for stops.

  python3 fetch_photos.py              stops without `photo`
  python3 fetch_photos.py --force      refetch all
  python3 fetch_photos.py --only <id>  just one stop
Writes photos/<id>.jpg and sets photo + photo_credit{author,license,source_url} in stops.js,
then rebuilds Southeast_Trip_Map.html. Food & Drink / Event stops only accept a page whose
title clearly matches the business name; otherwise photo stays null (placeholder in UI).
"""
import html, json, math, os, re, subprocess, sys, time, urllib.parse

import add_stop

HERE = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(HERE, 'photos')
UA = 'tripmap/1.0 (github heizalo/southeast-trip-map)'
BUSINESS = ('Food & Drink', 'Event')
OK_LICENSE = re.compile(r'^(CC[ -]|CC0|Public domain|No restrictions|PD)', re.I)
STOP_WORDS = {'the', 'a', 'an', 'of', 'and', 'on', 'at', 'in', 'via', 'state', 'park', 'national'}
_last = [0.0]


def get(url, binary=True):
    """curl with 1s pacing; retries on HTTP 429/5xx honoring Retry-After."""
    for attempt in range(8):
        wait = 1.0 - (time.time() - _last[0])
        if wait > 0: time.sleep(wait)
        out = subprocess.run(['curl', '-s', '-D', '-', '-m', '40', '-A', UA, url], capture_output=True).stdout
        _last[0] = time.time()
        head, _, body = out.partition(b'\r\n\r\n')
        while body.startswith(b'HTTP/'): head, _, body = body.partition(b'\r\n\r\n')
        m = re.match(rb'HTTP/\S+ (\d+)', head)
        code = int(m.group(1)) if m else 0
        if code == 200: return body
        ra = re.search(rb'(?i)retry-after: (\d+)', head)
        time.sleep(int(ra.group(1)) + 1 if ra else 5 * (attempt + 1))
    return b''


def api(host, **p):
    p.update(format='json', formatversion='2')
    return json.loads(get(f'https://{host}/w/api.php?' + urllib.parse.urlencode(p)))


def toks(s, drop=True):
    t = re.findall(r'[a-z0-9]+', re.sub(r'\(.*?\)', ' ', s.lower().replace('&', ' and ')))
    return {w for w in t if not (drop and w in STOP_WORDS)}


def km(a, b, c, d):
    p = math.pi / 180
    x = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))


def title_match(stop_name, title):
    """fraction of the stop's distinctive words found in the page title, and vice versa"""
    a, b = toks(stop_name), toks(title)
    if not a or not b: return 0, 0
    return len(a & b) / len(a), len(a & b) / len(b)


def imageinfo(file_title):
    d = api('commons.wikimedia.org', action='query', titles=file_title, prop='imageinfo',
            iiprop='url|mime|extmetadata', iiurlwidth=800)
    pg = (d.get('query', {}).get('pages') or [{}])[0]
    ii = (pg.get('imageinfo') or [None])[0]
    if not ii: return None
    md = ii.get('extmetadata', {})
    val = lambda k: html.unescape(re.sub(r'<[^>]+>', '', (md.get(k) or {}).get('value', ''))).strip()
    lic = val('LicenseShortName')
    if ii.get('mime') not in ('image/jpeg', 'image/png'): return {'reject': 'mime ' + str(ii.get('mime'))}
    if not OK_LICENSE.match(lic): return {'reject': 'license ' + lic}
    return {'thumb': ii.get('thumburl') or ii['url'], 'author': val('Artist') or 'Unknown', 'license': lic,
            'source_url': ii.get('descriptionurl') or 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(file_title.replace(' ', '_')),
            'desc': val('ImageDescription')}


def from_wikipedia(s):
    biz = s['category'] in BUSINESS
    notes = []
    for q in (s['name'], f"{s['name']} {s['town'].split(',')[0]}"):
        d = api('en.wikipedia.org', action='query', generator='search', gsrsearch=q, gsrlimit=5,
                prop='pageimages|coordinates', piprop='name|thumbnail', pithumbsize=800)
        pages = sorted((d.get('query') or {}).get('pages', []), key=lambda p: p.get('index', 99))
        for p in pages:
            cov, prec = title_match(s['name'], p['title'])
            if biz and not (cov >= 1 and prec >= .6): continue
            if not biz and cov < .6: continue
            c = (p.get('coordinates') or [None])[0]
            if c and km(s['lat'], s['lon'], c['lat'], c['lon']) > 30:
                notes.append(f"{p['title']} too far"); continue
            if not p.get('pageimage'): notes.append(f"{p['title']} no image"); continue
            info = imageinfo('File:' + p['pageimage'])
            if not info or 'reject' in info:
                notes.append(f"{p['title']}: {info and info['reject']}"); continue
            info['source'] = 'wikipedia:' + p['title']
            return info, notes
    return None, notes


def from_commons(s):
    d = api('commons.wikimedia.org', action='query', list='geosearch', gscoord=f"{s['lat']}|{s['lon']}",
            gsradius=1000, gsnamespace=6, gslimit=10)
    for g in (d.get('query') or {}).get('geosearch', []):
        if not re.search(r'\.(jpe?g|png)$', g['title'], re.I): continue
        info = imageinfo(g['title'])
        if info and 'reject' not in info:
            info['source'] = 'commons:' + g['title']
            return info
    return None


def fetch_one(s, force=False):
    """Returns (source, license) or (None, reason). Mutates s."""
    os.makedirs(PHOTOS, exist_ok=True)
    info, notes = from_wikipedia(s)
    if not info and s['category'] not in BUSINESS:
        info = from_commons(s)
    if not info:
        return None, '; '.join(notes) or 'no match'
    dest = os.path.join(PHOTOS, s['id'] + '.jpg')
    data = get(info['thumb'])
    if data[:3] != b'\xff\xd8\xff' and data[:4] != b'\x89PNG':
        return None, 'download failed'
    open(dest, 'wb').write(data)
    s['photo'] = f"photos/{s['id']}.jpg"
    s['photo_credit'] = {'author': info['author'], 'license': info['license'], 'source_url': info['source_url']}
    return info['source'], info['license']


def run(ids=None, force=False, quiet=False):
    src, m, stops, _ = add_stop.load()
    rows = []
    for s in stops:
        if ids and s['id'] not in ids: continue
        if s.get('photo') and not force: continue
        if force:
            s.pop('photo', None); s.pop('photo_credit', None)
        a, b = fetch_one(s)
        if a is None:
            s['photo'] = None; s['photo_credit'] = None
        rows.append((s['id'], a or 'MISSING', b))
        if not quiet: print(f'{s["id"]:42} {a or "MISSING":55} {b}', flush=True)
    add_stop.save(src, m, stops)
    add_stop.rebuild_single()
    return rows


if __name__ == '__main__':
    a = sys.argv[1:]
    only = {a[a.index('--only') + 1]} if '--only' in a else None
    run(only, '--force' in a)
