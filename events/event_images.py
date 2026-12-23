#!/usr/bin/env python3
"""Resolve event promotional images and freely licensed venue photographs."""
import argparse
import collections
import datetime as dt
from html.parser import HTMLParser
from io import BytesIO
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import fetch_photos as photos
import scan_events
try:
    from PIL import Image
except ImportError:
    Image = None

UA = 'tripmap/1.0 (+https://heizalo.github.io/southeast-trip-map/)'
scan_events.UA = 'Mozilla/5.0 (compatible; ' + UA + ')'
# scan_events.fetch owns the browser fallback; enforce its curl timeout here.
_original_curl = scan_events.curl
scan_events.curl = lambda url, extra=(), t=15: _original_curl(url, extra, 15)
CACHE = ROOT / 'events/images_cache.json'
last_host = {}

def pace(url):
    host = urlparse(url).hostname or url
    wait = 1 - (time.monotonic() - last_host.get(host, 0))
    if wait > 0:
        time.sleep(wait)
    last_host[host] = time.monotonic()

def get(url):
    pace(url)
    p = subprocess.run(['curl', '-sSL', '--max-time', '15', '-A', UA, url], capture_output=True)
    return p.stdout if p.returncode == 0 else b''

# Reuse the existing MediaWiki API and image metadata helpers with the shared polite transport.
photos.get = lambda url, binary=True: get(url)

class Metadata(HTMLParser):
    def __init__(self):
        super().__init__(); self.meta = {}; self.scripts = []; self.in_json = False; self.buf = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            key = (a.get('property') or a.get('name') or '').lower()
            if a.get('content'): self.meta.setdefault(key, a['content'])
        if tag == 'script' and 'ld+json' in a.get('type', '').lower():
            self.in_json = True; self.buf = []
    def handle_data(self, data):
        if self.in_json: self.buf.append(data)
    def handle_endtag(self, tag):
        if tag == 'script' and self.in_json:
            self.scripts.append(''.join(self.buf)); self.in_json = False

def json_image(obj):
    if isinstance(obj, list):
        for item in obj:
            v = json_image(item)
            if v: return v
    if isinstance(obj, dict):
        v = obj.get('image')
        if isinstance(v, list): v = v[0] if v else None
        if isinstance(v, dict): v = v.get('url')
        if isinstance(v, str): return v
        return json_image(obj.get('@graph', []))
    return None

def usable(url):
    if not url or urlparse(url).scheme not in ('http', 'https') or re.search(r'logo|favicon|default|placeholder|sprite', urlparse(url).path, re.I): return False
    if Image:
        data = get(url)
        try:
            im = Image.open(BytesIO(data))
            return min(im.size) >= 200
        except Exception:
            return False
    return True

def page(url):
    if not url or urlparse(url).hostname in ('facebook.com', 'www.facebook.com', 'instagram.com', 'www.instagram.com'): return {'reason': 'unsupported page'}
    pace(url)
    code, body, via = scan_events.fetch(url, {})
    if code != 200: return {'reason': 'HTTP %s' % code}
    parser = Metadata(); parser.feed(body)
    candidate = None; kind = None
    for script in parser.scripts:
        try: candidate = json_image(json.loads(script))
        except (ValueError, TypeError): continue
        if candidate: kind = 'jsonld'; break
    if not candidate:
        candidate = parser.meta.get('og:image'); kind = 'og'
    if not candidate:
        candidate = parser.meta.get('twitter:image'); kind = 'twitter'
    if not candidate: return {'reason': 'no image metadata'}
    candidate = urljoin(url, candidate)
    if not usable(candidate): return {'reason': 'image rejected or inaccessible'}
    return {'image': candidate, 'kind': kind, 'credit': {'source': 'event page', 'source_url': url, 'license': 'Not specified', 'author': 'Not specified'}}

def slug(e):
    return re.sub(r'[^a-z0-9]+', '-', (str(e.get('venue') or '') + '-' + str(e.get('venue_city') or '')).lower()).strip('-')

def venue(e):
    name = e.get('venue') or ''
    if not name: return {'reason': 'no venue'}
    try:
        d = photos.api('en.wikipedia.org', action='query', generator='search', gsrsearch=name + ' ' + (e.get('venue_city') or ''), gsrlimit=5, prop='pageimages', piprop='name')
        for p in sorted(d.get('query', {}).get('pages', []), key=lambda x: x.get('index', 99)):
            cov, precision = photos.title_match(name, p['title'])
            if cov >= 1 and precision >= .6 and p.get('pageimage'):
                info = photos.imageinfo('File:' + p['pageimage'])
                if info and 'reject' not in info: return save(e, info, 'wikipedia')
        # Commons full-text search on the venue name (finds e.g. "Hopelands Gardens Ducks.jpg" when no Wikipedia article exists)
        d = photos.api('commons.wikimedia.org', action='query', list='search', srsearch=name, srnamespace=6, srlimit=8)
        words = photos.toks(name)
        for p in d.get('query', {}).get('search', []):
            if not re.search(r'\.(jpe?g|png)$', p['title'], re.I): continue
            if not (words and words <= photos.toks(p['title'])): continue
            info = photos.imageinfo(p['title'])
            if info and 'reject' not in info: return save(e, info, 'commons')
        if e.get('lat') is not None and e.get('lon') is not None:
            d = photos.api('commons.wikimedia.org', action='query', list='geosearch', gscoord=f"{e['lat']}|{e['lon']}", gsradius=150, gsnamespace=6, gslimit=20)
            for p in d.get('query', {}).get('geosearch', []):
                if not re.search(r'\.(jpe?g|png)$', p['title'], re.I): continue
                info = photos.imageinfo(p['title'])
                if not info or 'reject' in info: continue
                words = photos.toks(name)
                if words and words <= photos.toks(p['title'] + ' ' + info.get('desc', '')):
                    return save(e, info, 'commons')
        return {'reason': 'no matching Commons or Wikipedia photo'}
    except (ValueError, OSError, KeyError) as exc:
        return {'reason': 'venue lookup failed: ' + str(exc)}

def save(e, info, source):
    data = get(info['thumb']); dest = ROOT / 'photos/events' / (slug(e) + '.jpg')
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        if Image:
            im = Image.open(BytesIO(data)); im.thumbnail((800, 100000)); im.convert('RGB').save(dest, 'JPEG', quality=85)
        else:
            dest.write_bytes(data)
            subprocess.run(['sips', '-Z', '800', '-s', 'format', 'jpeg', str(dest), '--out', str(dest)], check=True, capture_output=True)
    except (OSError, subprocess.SubprocessError): return {'reason': 'photo download failed'}
    return {'image': dest.relative_to(ROOT).as_posix(), 'credit': {k: info[k] for k in ('source_url', 'license', 'author')} | {'source': source}}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--limit', type=int); ap.add_argument('--force', action='store_true'); args = ap.parse_args()
    data = json.loads((ROOT / 'events/this_week.json').read_text()); cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    now = time.time()
    def cached(key, fn):
        item = cache.get(key, {})
        if args.force or now - item.get('checked_at', 0) >= 14 * 86400 or (item.get('image', '').startswith('photos/') and not (ROOT / item['image']).exists()):
            item = fn(); item['checked_at'] = time.time(); cache[key] = item
            CACHE.write_text(json.dumps(cache, indent=1, ensure_ascii=False) + '\n')
        return item
    events = data['events'] if args.limit is None else data['events'][:max(0, args.limit)]
    pages = {}
    for e in events:
        url = e.get('url')
        if url and url not in pages: pages[url] = cached(url, lambda: page(url))
    banners = collections.defaultdict(set)
    for e in events:
        p = pages.get(e.get('url'), {})
        if p.get('kind') == 'og' and p.get('image'):
            banners[(urlparse(e.get('url') or '').hostname, p['image'])].add(e['title'])
    counts = collections.Counter()
    print('title | venue | source | image', flush=True)
    for e in events:
        p = pages.get(e.get('url'), {})
        banner = p.get('kind') == 'og' and len(banners[(urlparse(e.get('url') or '').hostname, p.get('image'))]) >= 2
        result = p if p.get('image') and not banner else cached(slug(e), lambda: venue(e))
        e['image'] = result.get('image'); e['image_credit'] = result.get('credit')
        source = (e['image_credit'] or {}).get('source', 'none'); counts[source] += 1
        reason = ('banner image rejected' if banner else p.get('reason', '')) + '; ' + result.get('reason', '') if source == 'none' else ''
        print(f"{e['title']} | {e.get('venue')} | {source} | {e['image'] or reason}", flush=True)
    (ROOT / 'events/this_week.json').write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
    (ROOT / 'events/this_week.js').write_text('const EVENTS=' + json.dumps(data, ensure_ascii=False) + ';\n')
    print('Counts: ' + ', '.join(f'{s}: {counts[s]}' for s in ('event page', 'wikipedia', 'commons', 'none')))

if __name__ == '__main__': main()
