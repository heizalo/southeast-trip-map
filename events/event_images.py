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
from urllib.parse import urljoin, urlparse, urlencode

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
    p = subprocess.run(['curl', '-sSL', '--max-time', '15', '-A', 'Mozilla/5.0 (compatible; ' + UA + ')', url], capture_output=True)
    return p.stdout if p.returncode == 0 else b''

# Reuse the existing MediaWiki API and image metadata helpers with the shared polite transport.
photos.get = lambda url, binary=True: get(url)

class Metadata(HTMLParser):
    def __init__(self):
        super().__init__(); self.meta = {}; self.scripts = []; self.in_json = False; self.buf = []; self.images = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            key = (a.get('property') or a.get('name') or '').lower()
            if a.get('content'): self.meta.setdefault(key, a['content'])
        if tag == 'img': self.images.append(a)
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

def homepage(e):
    urls = [x.get('url') for x in e.get('urls', []) if isinstance(x, dict)] + [e.get('url')]
    entry = venues_cache.get((e.get('venue') or '').lower(), {})
    urls += [entry.get(k) for k in ('website', 'url', 'site')]
    for url in urls:
        if not url or urlparse(url).scheme not in ('http', 'https'): continue
        host = urlparse(url).hostname or ''
        if any(x in host for x in ('facebook.com', 'instagram.com', 'eventbrite.', 'allevents.', 'ticketmaster.')): continue
        return f"{urlparse(url).scheme}://{urlparse(url).netloc}/"
    return None

def organization_image(obj):
    if isinstance(obj, list):
        return next((v for x in obj if (v := organization_image(x))), None)
    if isinstance(obj, dict):
        types = obj.get('@type', [])
        if isinstance(types, str): types = [types]
        if any(t in ('Organization', 'LocalBusiness', 'Restaurant', 'BarOrPub', 'Brewery', 'EventVenue', 'Store') for t in types):
            v = json_image(obj)
            if v: return v
        return organization_image(obj.get('@graph', []))
    return None

def venue_site(e, rejected):
    url = homepage(e)
    if not url: return {'reason': 'no venue homepage'}
    pace(url); code, body, _ = scan_events.fetch(url, {})
    if code != 200: return {'reason': f'homepage HTTP {code}'}
    parser = Metadata(); parser.feed(body)
    candidates = [parser.meta.get('og:image'), parser.meta.get('twitter:image')]
    for script in parser.scripts:
        try: candidates.append(organization_image(json.loads(script)))
        except (ValueError, TypeError): pass
    imgs = []
    for a in parser.images:
        src = a.get('src') or a.get('data-src'); width = int(re.sub(r'\D.*', '', a.get('width', '0')) or 0)
        for part in (a.get('srcset') or a.get('data-srcset') or '').split(','):
            m = re.match(r'\s*(\S+)\s+(\d+)w', part)
            if m and int(m.group(2)) > width: src, width = m.group(1), int(m.group(2))
        if src and width >= 400: imgs.append((width, src))
    candidates += [src for _, src in sorted(imgs, reverse=True)]
    for candidate in candidates:
        if not candidate: continue
        candidate = urljoin(url, candidate)
        if candidate not in rejected and not re.search(r'\.svg(?:$|\?)|icon', candidate, re.I) and usable(candidate):
            return {'image': candidate, 'credit': {'source': 'venue site', 'source_url': url}}
    return {'reason': 'no usable homepage image'}

def openverse(e, rejected):
    query = urlencode({'q': (e.get('venue') or '') + ' ' + (e.get('venue_city') or ''), 'license_type': 'commercial,modification', 'page_size': 10})
    try: results = json.loads(get('https://api.openverse.org/v1/images/?' + query)).get('results', [])
    except (ValueError, TypeError): return {'reason': 'Openverse unavailable'}
    words = photos.toks(e.get('venue') or '')
    for item in results:
        tags = ' '.join(t.get('name', '') for t in (item.get('tags') or []) if isinstance(t, dict))
        if not words or not words <= photos.toks((item.get('title') or '') + ' ' + tags): continue
        url = item.get('url')
        if not url or url in rejected: continue
        info = {'thumb': url, 'source_url': item.get('foreign_landing_url'), 'license': (item.get('license') or '') + ' ' + (item.get('license_version') or ''), 'author': item.get('creator')}
        result = save(e, info, 'openverse')
        if result.get('image'): result['original_url'] = url; return result
    return {'reason': 'no matching Openverse image'}

def verify(url):
    pace(url)
    p = subprocess.run(['curl', '-sSL', '--max-time', '15', '-A', 'Mozilla/5.0 ' + UA, '-r', '0-1023', '-o', '/dev/null', '-w', '%{http_code} %{content_type}', url], capture_output=True, text=True)
    return bool(p.returncode == 0 and re.match(r'^(200|206) image/', p.stdout, re.I))

def web_search(e, rejected):
    query = ' '.join(str(e.get(k) or '') for k in ('venue', 'venue_city', 'venue_state'))
    search = 'https://duckduckgo.com/?' + urlencode({'q': query, 'iax': 'images', 'ia': 'images'})
    html = get(search).decode('utf-8', 'replace')
    match = re.search(r'vqd=["\']?([\d-]+)', html)
    if not match: return {'reason': 'DuckDuckGo token unavailable'}
    url = 'https://duckduckgo.com/i.js?' + urlencode({'l': 'us-en', 'o': 'json', 'q': query, 'vqd': match.group(1), 'f': ',,,,,', 'p': '1'})
    try: results = json.loads(get(url)).get('results', [])
    except (ValueError, TypeError): return {'reason': 'DuckDuckGo unavailable'}
    words = photos.toks(e.get('venue') or ''); own = urlparse(homepage(e) or '').hostname or ''
    def rank(x): return (int(x.get('width') or 0) >= 600 and int(x.get('width') or 0) >= int(x.get('height') or 0))
    for item in sorted(results, key=rank, reverse=True):
        image = item.get('image') or ''; host = urlparse(image).hostname or ''
        pagehost = urlparse(item.get('url') or '').hostname or ''
        matches = words and words <= photos.toks(item.get('title') or '')
        listing = any(x in host or x in pagehost for x in ('yelp.', 'tripadvisor.', 'untappd.', 'fbcdn.', 'cdninstagram.'))
        if image in rejected or not (matches or (own and host.removeprefix('www.') == own.removeprefix('www.')) or listing): continue
        if re.search(r'logo|favicon|placeholder|sprite|\.svg(?:$|\?)', image, re.I): continue
        if verify(image): return {'image': image, 'image_verify': True, 'credit': {'source': 'web', 'source_url': item.get('url'), 'license': 'unknown'}}
    return {'reason': 'no verified web image'}

venues_cache = json.loads((ROOT / 'events/venues_cache.json').read_text())

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--limit', type=int); ap.add_argument('--force', action='store_true'); ap.add_argument('--reject', metavar='VENUE_SLUG'); args = ap.parse_args()
    data = json.loads((ROOT / 'events/this_week.json').read_text()); cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    now = time.time()
    rejects = cache.setdefault('_rejected', {})
    if args.reject:
        current = cache.get(args.reject, {})
        old = current.get('original_url') or current.get('image')
        for e in data['events']:
            if slug(e) == args.reject and e.get('image'):
                old = old or e['image']
                if e.get('url') in cache: cache[e['url']]['checked_at'] = 0
        if old: rejects.setdefault(args.reject, []).append(old)
        cache.pop(args.reject, None)
        CACHE.write_text(json.dumps(cache, indent=1, ensure_ascii=False) + '\n')
    refreshed = set()
    def cached(key, fn):
        item = cache.get(key, {})
        if (args.force and key not in refreshed) or now - item.get('checked_at', 0) >= 14 * 86400 or (item.get('image', '').startswith('photos/') and not (ROOT / item['image']).exists()):
            item = fn(); refreshed.add(key); item['checked_at'] = time.time(); cache[key] = item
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
            banners[(urlparse(e.get('url') or '').hostname, p['image'])].add(slug(e))
    counts = collections.Counter()
    def resolve(e):
        rejected = set(rejects.get(slug(e), []))
        for fn in (venue,):
            result = fn(e)
            if result.get('image') and result.get('image') not in rejected: return result
        for fn in (venue_site, openverse, web_search):
            result = fn(e, rejected)
            if result.get('image'): return result
        return result
    print('title | venue | source | image', flush=True)
    for e in events:
        p = pages.get(e.get('url'), {})
        banner = p.get('kind') == 'og' and len(banners[(urlparse(e.get('url') or '').hostname, p.get('image'))]) >= 2
        result = p if p.get('image') and p.get('image') not in rejects.get(slug(e), []) and not banner else cached(slug(e), lambda: resolve(e))
        if result.get('credit', {}).get('source') == 'web' and not verify(result['image']): result = {'reason': 'web image verification failed'}
        e['image'] = result.get('image'); e['image_credit'] = result.get('credit')
        e.pop('image_verify', None)
        if result.get('image_verify'): e['image_verify'] = True
        source = (e['image_credit'] or {}).get('source', 'none'); counts[source] += 1
        reason = ('banner image rejected' if banner else p.get('reason', '')) + '; ' + result.get('reason', '') if source == 'none' else ''
        print(f"{e['title']} | {e.get('venue')} | {source} | {e['image'] or reason}", flush=True)
    shared = collections.defaultdict(set)
    for e in events:
        image = e.get('image') or ''
        if image.startswith(('http://', 'https://')):
            shared[(urlparse(image).hostname, image)].add(slug(e))
    collisions = {key[1] for key, venues in shared.items() if len(venues) > 1}
    replacements = {}
    for e in events:
        image = e.get('image') or ''
        if image not in collisions: continue
        key = slug(e)
        if key not in replacements:
            rejected = rejects.setdefault(key, [])
            if image not in rejected: rejected.append(image)
            replacements[key] = resolve(e)
            replacements[key]['checked_at'] = time.time()
            cache[key] = replacements[key]
        result = replacements[key]
        old_source = (e.get('image_credit') or {}).get('source', 'none')
        counts[old_source] -= 1
        if result.get('image') in collisions: result = {}
        e['image'] = result.get('image'); e['image_credit'] = result.get('credit'); e.pop('image_verify', None)
        if result.get('image_verify'): e['image_verify'] = True
        source = (e['image_credit'] or {}).get('source', 'none'); counts[source] += 1
        print(f"{e['title']} | {e.get('venue')} | {source} | {e['image'] or 'shared banner rejected'}", flush=True)
    CACHE.write_text(json.dumps(cache, indent=1, ensure_ascii=False) + '\n')
    (ROOT / 'events/this_week.json').write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
    (ROOT / 'events/this_week.js').write_text('const EVENTS=' + json.dumps(data, ensure_ascii=False) + ';\n')
    print('Counts: ' + ', '.join(f'{s}: {counts[s]}' for s in ('event page', 'wikipedia', 'commons', 'venue site', 'openverse', 'web', 'none')))

if __name__ == '__main__': main()
