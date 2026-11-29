#!/usr/bin/env python3
"""Weekly live-music / events scanner for the CSRA + Columbia area.

  python3 events/scan_events.py            full scan -> events/this_week.json + this_week.js + scan_log.jsonl
  python3 events/scan_events.py --only srb,township    scan just those source ids (writes nothing unless --write)
  python3 events/scan_events.py --no-llm   skip the local-LLM layer
  python3 events/scan_events.py --today 2026-11-30     pretend today is this date (testing)

Extraction layers, per source (sources.json `methods`): jsonld -> ics -> text_* (known patterns) -> llm.
The first layers that return in-window events win; `llm` only runs when listed for the source.
Stdlib + curl only. Never fabricates: every LLM event must have its title found in the page text.
"""
import datetime as dt, difflib, hashlib, html, json, math, os, re, subprocess, sys, time, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CACHE_DIR = os.path.join(HERE, '.cache')
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
CATS = ['live music', 'brewery event', 'festival', 'theater/concert', 'fundraiser', 'other']
MONTHS = {m: i + 1 for i, m in enumerate(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'])}
WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
args = sys.argv[1:]
def opt(name, default=None):
    return args[args.index(name) + 1] if name in args and args.index(name) + 1 < len(args) else default

TODAY = dt.date.fromisoformat(opt('--today')) if opt('--today') else dt.date.today()
# week window: this Monday..next Sunday (7 days). Sat/Sun runs look at the upcoming Monday.
WEEK_START = TODAY - dt.timedelta(days=TODAY.weekday())
if TODAY.weekday() >= 5: WEEK_START += dt.timedelta(days=7)
WEEK_END = WEEK_START + dt.timedelta(days=6)
RUN = {'llm_used': False, 'llm_note': None}


# ---------------------------------------------------------------- helpers
def log(*a): print(*a, file=sys.stderr, flush=True)
def jload(p, d):
    try: return json.load(open(p, encoding='utf-8'))
    except Exception: return d
def jsave(p, o): open(p, 'w', encoding='utf-8').write(json.dumps(o, indent=1, ensure_ascii=False))
def clean(s):
    s = html.unescape(re.sub(r'<[^>]+>', ' ', str(s or '')))
    return re.sub(r'\s+', ' ', s).strip()
def norm(s): return re.sub(r'[^a-z0-9 ]+', '', re.sub(r'&', ' and ', clean(s).lower())).strip()
def in_window(d): return WEEK_START <= d <= WEEK_END
def hav_miles(a, b, c, d):
    p = math.pi / 180; x = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 3958.8 * 2 * math.asin(math.sqrt(x))

def curl(url, extra=(), t=20):
    """returns (http_code, body). code 0 on network failure."""
    cmd = ['curl', '-sL', '-m', str(t), '-A', UA, '-H', 'Accept-Language: en-US,en;q=0.9', '-w', '\n%{http_code}', *extra, url]
    for attempt in (1, 2):
        r = subprocess.run(cmd, capture_output=True)
        out = r.stdout.decode('utf-8', 'replace')
        body, _, code = out.rpartition('\n')
        if code.isdigit() and int(code) != 0: return int(code), body
        time.sleep(2)                       # network blip / timeout: retry once
        cmd = [c if c != UA else 'Mozilla/5.0' for c in cmd]          # some WAFs reset HTTP/2 streams for long UA strings (Koger)
    return 0, ''

def visible_text(h):
    h = re.sub(r'<(script|style|noscript|svg|nav|header|footer|form)\b.*?</\1>', ' ', h, flags=re.S | re.I)
    h = re.sub(r'<!--.*?-->', ' ', h, flags=re.S)
    h = re.sub(r'<(br|/p|/div|/li|/h\d|/tr|/article|/section|/td)[^>]*>', '\n', h, flags=re.I)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', h))
    t = re.sub(r'[ \t\r\xa0\u202f\u2009]+', ' ', t)
    return re.sub(r'\n\s*', '\n', t).strip()

def parse_time(s):
    """'7:30 PM' / '19:30' / '7pm' -> 'HH:MM' or None"""
    m = re.search(r'(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b', str(s or ''), re.I)
    if m:
        h = int(m.group(1)) % 12 + (12 if m.group(3).lower() == 'p' else 0); return '%02d:%02d' % (h, int(m.group(2) or 0))
    m = re.search(r'\b([01]?\d|2[0-3]):([0-5]\d)\b', str(s or ''))
    return '%02d:%s' % (int(m.group(1)), m.group(2)) if m else None

def infer_date(mon, day, base=None):
    """month/day without a year: pick the year that lands nearest on/after today-30d. returns (date, inferred=True)"""
    base = base or TODAY
    for y in (base.year, base.year + 1, base.year - 1):
        try: d = dt.date(y, mon, day)
        except ValueError: continue
        if d >= base - dt.timedelta(days=30): return d
    return None

def mk(title, date, src, url, **kw):
    e = {'title': clean(title), 'performer': None, 'date': date.isoformat() if date else None, 'start_time': None, 'end_time': None,
         'category': None, 'genre': None, 'price': None, 'url': url, 'venue': None, 'venue_city': None, 'description': None,
         'recurring': False, 'date_inferred': False, 'lat': None, 'lon': None, '_loc': None}
    e.update({k: v for k, v in kw.items() if v is not None})
    return e


# ---------------------------------------------------------------- layer 1: JSON-LD
def walk_ld(o, out):
    if isinstance(o, list):
        for x in o: walk_ld(x, out)
    elif isinstance(o, dict):
        t = o.get('@type'); t = t if isinstance(t, list) else [t]
        if any(isinstance(x, str) and x.endswith('Event') for x in t): out.append(o)
        for v in o.values(): walk_ld(v, out)

def ld_iso(s):
    """'2026-12-01T19:30:00-05:00' -> (date, 'HH:MM'|None). local clock as written."""
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?', str(s or ''))
    if not m: return None, None
    d = dt.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    t = '%s:%s' % (m.group(4), m.group(5)) if m.group(4) and (m.group(4), m.group(5)) != ('00', '00') else None
    return d, t

def extract_jsonld(h, src, url):
    evs = []
    for m in re.finditer(r'<script[^>]*ld\+json[^>]*>(.*?)</script>', h, re.S | re.I):
        try: walk_ld(json.loads(m.group(1).strip()), evs)
        except ValueError: continue
    out = []
    for e in evs:
        d, t = ld_iso(e.get('startDate'))
        if not d or not e.get('name'): continue
        ed, et = ld_iso(e.get('endDate'))
        loc = e.get('location'); loc = loc[0] if isinstance(loc, list) and loc else loc
        lname = laddr = lcity = lgeo = None
        if isinstance(loc, dict):
            lname = clean(loc.get('name')); a = loc.get('address')
            if isinstance(a, dict):
                laddr = clean(a.get('streetAddress')); lcity = clean(a.get('addressLocality')) or None
                lreg = clean(a.get('addressRegion'))
                laddr = ', '.join(x for x in (laddr, lcity, lreg) if x) or None
            elif isinstance(a, str): laddr = clean(a)
            g = loc.get('geo')
            if isinstance(g, dict) and g.get('latitude') not in (None, ''):
                try: lgeo = (float(g['latitude']), float(g['longitude']))
                except (TypeError, ValueError): pass
        elif isinstance(loc, str): lname = clean(loc)
        offers = e.get('offers'); offers = offers[0] if isinstance(offers, list) and offers else offers
        price = None
        if isinstance(offers, dict):
            p = offers.get('price') or offers.get('lowPrice')
            if p not in (None, ''): price = ('$%s' % p) if re.match(r'^[\d.]+$', str(p)) and float(p) > 0 else ('Free' if str(p) in ('0', '0.0', '0.00') else str(p))
        perf = e.get('performer'); perf = perf[0] if isinstance(perf, list) and perf else perf
        pn = clean(perf.get('name')) if isinstance(perf, dict) else (clean(perf) if isinstance(perf, str) else None)
        multi = ed and (ed - d).days >= 2          # exhibitions / runs: not a "show this week"
        if multi: continue
        u = e.get('url') or (offers.get('url') if isinstance(offers, dict) else None) or url
        if clean(e['name']).lower() in ('augusta, ga', 'columbia, sc', 'aiken, sc'): continue
        out.append(mk(e['name'], d, src, urllib.parse.urljoin(url, u), start_time=t, end_time=et if ed == d else None, price=price,
                      performer=pn or None, description=clean(e.get('description'))[:240] or None,
                      _loc={'name': lname, 'addr': laddr, 'city': lcity, 'geo': lgeo}))
    return out


# ---------------------------------------------------------------- layer 2: ICS
def extract_ics(body, src, url):
    out = []
    body = re.sub(r'\r?\n[ \t]', '', body)
    for blk in re.findall(r'BEGIN:VEVENT(.*?)END:VEVENT', body, re.S):
        f = {}
        for ln in blk.splitlines():
            k, _, v = ln.partition(':'); f[k.split(';')[0].upper()] = v
        m = re.match(r'(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?', f.get('DTSTART', ''))
        if not m or not f.get('SUMMARY'): continue
        d = dt.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
        t = '%s:%s' % (m.group(4), m.group(5)) if m.group(4) else None
        out.append(mk(f['SUMMARY'].replace('\\,', ','), d, src, f.get('URL') or url, start_time=t, _loc={'name': f.get('LOCATION', '').replace('\\,', ',') or None}))
    return out


# ---------------------------------------------------------------- layer 3: known text patterns
def lines_of(h): return [l.strip() for l in visible_text(h).split('\n') if l.strip()]

def text_srb(h, src, url):
    """Savannah River Brewing: '<Weekday>, <Month> D, YYYY' line then times; title is the line before it."""
    L = lines_of(h); out = []
    for i, l in enumerate(L):
        m = re.match(r'^\w+day, (\w+) (\d{1,2}), (\d{4})$', l)
        if not m or i == 0 or m.group(1)[:3].lower() not in MONTHS: continue
        d = dt.date(int(m.group(3)), MONTHS[m.group(1)[:3].lower()], int(m.group(2)))
        times = [parse_time(x) for x in L[i + 1:i + 3] if re.match(r'^\d{1,2}:\d{2} [AP]M$', x)]
        desc = ''
        for x in L[i + 4:i + 14]:
            if x.startswith(('View Event', 'Nov', 'Dec', 'Jan', 'Feb')) and len(x) < 6: break
            if x in ('(map)', 'Google Calendar', 'ICS') or re.match(r'^\d{1,2}:\d{2}$', x) or re.match(r'^\d{1,2}:\d{2} [AP]M$', x) or x.startswith('Savannah River Brewing'): continue
            desc += x + ' '
            if len(desc) > 200: break
        out.append(mk(L[i - 1], d, src, url, start_time=times[0] if times else None, end_time=times[1] if len(times) > 1 else None, description=desc.strip()[:240] or None))
    return out

def text_datefirst(h, src, url):
    """'Month D, YYYY' line, then title, optional subtitle, then BUY TICKETS."""
    L = lines_of(h); out = []
    for i, l in enumerate(L):
        m = re.match(r'^(\w+) (\d{1,2}), (\d{4})$', l)
        if not m or m.group(1)[:3].lower() not in MONTHS or i + 1 >= len(L): continue
        d = dt.date(int(m.group(3)), MONTHS[m.group(1)[:3].lower()], int(m.group(2)))
        title = L[i + 1]; sub = L[i + 2] if i + 2 < len(L) and not re.match(r'^(BUY|MORE|GET|SOLD|\w+ \d{1,2}, \d{4})', L[i + 2], re.I) else None
        out.append(mk(title, d, src, url, description=sub))
    return out

def text_titledate(h, src, url):
    """'Title' [optional 'With ...'] then 'Dec 5' / 'Thu, Dec 10' (no year)."""
    L = lines_of(h); out = []
    for i, l in enumerate(L):
        m = re.match(r'^(?:\w{3}, )?([A-Z][a-z]{2}) (\d{1,2})$', l)
        if not m or m.group(1).lower() not in MONTHS or i == 0: continue
        d = infer_date(MONTHS[m.group(1).lower()], int(m.group(2)))
        if not d: continue
        j = i - 1; sub = None
        if re.match(r'^(with|w/|featuring|and)\b', L[j], re.I) and j > 0: sub = L[j]; j -= 1
        title = L[j]
        if title in ('More Info', 'Get Tickets', 'TICKETS') or re.match(r'^SOLD OUT', title, re.I): continue
        out.append(mk(title, d, src, url, description=sub, date_inferred=True))
    return out


# ---------------------------------------------------------------- layer 4: local LLM
def llm_endpoint():
    ps = subprocess.run(['ps', '-axo', 'args'], capture_output=True, text=True).stdout
    for ln in ps.splitlines():
        if 'llama-server' in ln and '--port' in ln and 'grep' not in ln:
            pm = re.search(r'--port\s+(\d+)', ln); km = re.search(r'--api-key\s+(\S+)', ln)
            if pm: return int(pm.group(1)), (km.group(1) if km else None)
    return None, None

_LLM = {}
def llm_setup():
    if 'ok' in _LLM: return _LLM['ok']
    _LLM['ok'] = False
    port, key = llm_endpoint()
    if not port: RUN['llm_note'] = 'no llama-server process found'; return False
    hdr = ['-H', 'Authorization: Bearer %s' % key] if key else []
    code, body = curl('http://127.0.0.1:%d/v1/models' % port, hdr, t=15)
    try: models = [m['id'] for m in json.loads(body)['data']]
    except Exception: RUN['llm_note'] = 'llama-server on :%d did not answer /v1/models (HTTP %s)' % (port, code); return False
    text = [m for m in models if not re.search(r'embed|vl\b|vision|rerank|whisper|mmproj', m, re.I)]
    pref = [m for m in text if re.search(r'qwen|llama|gemma|mistral|phi', m, re.I)] or text
    if not pref: RUN['llm_note'] = 'no text model in /v1/models'; return False
    _LLM.update(ok=True, port=port, hdr=hdr, model=pref[0]); RUN['llm_note'] = 'model %s on :%d' % (pref[0], port)
    return True

SCHEMA = {'type': 'object', 'properties': {'events': {'type': 'array', 'items': {'type': 'object', 'properties': {
    'title': {'type': 'string'}, 'artist': {'type': ['string', 'null']}, 'date': {'type': ['string', 'null']},
    'weekday_if_recurring': {'type': ['string', 'null']}, 'start_time': {'type': ['string', 'null']}, 'end_time': {'type': ['string', 'null']},
    'category': {'type': 'string', 'enum': CATS}, 'genre': {'type': ['string', 'null']}, 'price': {'type': ['string', 'null']}},
    'required': ['title', 'date', 'category']}}}, 'required': ['events']}

def date_near_title(text, title, d):
    """the event's day-of-month must literally appear within ~250 chars before / 120 after the title in the page text."""
    low = text.lower(); i = low.find(title.lower()[:40])
    if i < 0: return False
    win = text[max(0, i - 250):i + len(title) + 120]
    return bool(re.search(r'(?<![\d:])0?%d(?![\d:]|\s?[ap]\.?m)' % d.day, win))

def llm_extract(text, src, url, window_note):
    if not llm_setup(): return None
    prompt = ('Extract live events from this web page text of "%s" (%s). Today is %s. Only include events happening %s to %s. '
              'Rules: copy titles exactly as written; date as YYYY-MM-DD (if the page shows no year, assume the year that puts it in that window); '
              'if an event is only described as recurring ("every Friday", "Friday & Saturday nights") set date null and weekday_if_recurring to the weekday name(s), e.g. "friday, saturday"; skip exhibitions and runs that span several days; skip generic daily promotions; '
              'start_time/end_time as 24h HH:MM or null; never invent events, artists, prices or times - use null when unknown. '
              'category must be one of: %s. Return {"events":[...]} and nothing else; {"events":[]} if none.\n\nPAGE TEXT:\n%s'
              % (src['name'], url, TODAY.isoformat(), WEEK_START.isoformat(), WEEK_END.isoformat(), ', '.join(CATS), text))
    payload = {'model': _LLM['model'], 'messages': [{'role': 'user', 'content': prompt}], 'temperature': 0, 'max_tokens': 2500,
               'chat_template_kwargs': {'enable_thinking': False},
               'response_format': {'type': 'json_schema', 'json_schema': {'name': 'events', 'strict': True, 'schema': SCHEMA}}}
    code, body = curl('http://127.0.0.1:%d/v1/chat/completions' % _LLM['port'],
                      ['-H', 'Content-Type: application/json', *_LLM['hdr'], '-d', json.dumps(payload)], t=240)
    try:
        content = json.loads(body)['choices'][0]['message']['content']
        data = json.loads(content[content.find('{'):content.rfind('}') + 1])
    except Exception as ex:
        log('   llm parse failed:', code, str(ex)[:80]); return None
    RUN['llm_used'] = True
    page = norm(text); out = []
    for e in data.get('events', []):
        title = clean(e.get('title'))
        words = [w for w in norm(title).split() if len(w) > 2]
        if not words or sum(w in page for w in words) / len(words) < 0.7: continue      # anti-hallucination
        ds = e.get('date'); wd = (e.get('weekday_if_recurring') or '').lower()
        dates = []
        if ds and re.match(r'^\d{4}-\d{2}-\d{2}$', ds):
            try: dates = [(dt.date.fromisoformat(ds), False)]
            except ValueError: pass
        elif wd:
            dates = [(WEEK_START + dt.timedelta(days=WEEKDAYS.index(w)), True) for w in dict.fromkeys(re.findall('|'.join(WEEKDAYS), wd))]
        for d, rec in dates:
            if not rec and not date_near_title(text, title, d): continue       # month-grid / hallucinated dates
            cat = e.get('category') if e.get('category') in CATS else None
            out.append(mk(title, d, src, url, performer=e.get('artist'), start_time=parse_time(e.get('start_time')), end_time=parse_time(e.get('end_time')),
                          category=cat, genre=e.get('genre'), price=e.get('price'), recurring=rec, date_inferred=not bool(re.search(r'\b20\d\d\b', page and ds or ''))))
    return out


# ---------------------------------------------------------------- venues / geo / drive
class Geo:
    def __init__(self, home, cache_path):
        self.home = home; self.path = cache_path; self.c = jload(cache_path, {}); self.last = 0; self.new = 0; self.dirty = False
    def save(self):
        if self.dirty: jsave(self.path, self.c)
    def _json(self, url):
        code, b = curl(url, t=25)
        try: return json.loads(b)
        except ValueError: return None
    def osrm(self, lat, lon):
        d = self._json('https://router.project-osrm.org/route/v1/driving/%s,%s;%s,%s?overview=false' % (self.home[1], self.home[0], lon, lat))
        try: rt = d['routes'][0]; return round(rt['duration'] / 60), round(rt['distance'] / 1609.344, 1)
        except Exception: return None, None
    def nominatim(self, q):
        wait = 1.2 - (time.time() - self.last)
        if wait > 0: time.sleep(wait)
        self.last = time.time()
        code, b = curl('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&q=' + urllib.parse.quote(q),
                       ['-A', 'tripmap/1.0 (github heizalo/southeast-trip-map)'], t=25)
        try: r = json.loads(b)[0]; return float(r['lat']), float(r['lon'])
        except Exception: return None
    def venue(self, key, query=None, latlon=None, city=None):
        """cache entry {lat,lon,drive_minutes,drive_miles}; geocodes + OSRM on first sight."""
        k = norm(key)
        ent = self.c.get(k)
        if ent and (ent.get('lat') is None) and ent.get('drive_minutes') is None and not latlon and ent.get('tries', 0) < 3 and self.new < 30:
            ent = None
        if ent: return ent
        ent = {'name': key, 'lat': None, 'lon': None, 'drive_minutes': None, 'drive_miles': None, 'tries': 1}
        ll = latlon or (self.nominatim(query) if query and self.new < 30 else None)
        if query and not latlon: self.new += 1
        if ll:
            ent['lat'], ent['lon'] = ll
            if hav_miles(self.home[0], self.home[1], ll[0], ll[1]) <= 200:
                ent['drive_minutes'], ent['drive_miles'] = self.osrm(*ll); time.sleep(1)
        self.c[k] = ent; self.dirty = True
        return ent

def categorize(e, src):
    if e.get('category') in CATS: return e['category']
    tt = ' '.join(filter(None, [e['title'], e.get('genre'), e.get('performer')])).lower()
    t = ' '.join(filter(None, [tt, e.get('description')])).lower()
    if re.search(r'benefit|fundrais|charity|5k\b|\bgala\b|silent auction|toys 4 tots', tt): return 'fundraiser'
    if re.search(r'festival|fest\b|parade|market\b|fair\b|oyster roast|tree lighting', tt): return 'festival'
    if re.search(r'theat|musical|ballet|symphony|orchestra|nutcracker|comedy|broadway|opera|choir|recital|christmas concert|\bplay\b|\btour\b|spectacular|stand-?up', tt) and not re.search(r'band\b|live music', tt): return 'theater/concert'
    if src.get('default_category') == 'brewery event' and not re.search(r'live music|\bband\b|acoustic|duo\b|trio\b', t): return 'brewery event'
    if re.search(r'live music|\bband\b|concert|tribute|acoustic|open mic|\bdj\b|karaoke|jam\b|bluegrass|country|rock|jazz|blues|singer|songwriter|\blive\b| w/ ', t): return 'live music'
    if src.get('default_category') and src['type'] == 'venue': return src['default_category'] if src['default_category'] != 'live music' or re.search(r'night|show|live', t) else 'other'
    return 'other'


# ---------------------------------------------------------------- dedupe
def same_event(a, b):
    if a['date'] != b['date']: return False
    ta, tb = norm(a['title']), norm(b['title'])
    if not ta or not tb: return False
    r = difflib.SequenceMatcher(None, ta, tb).ratio()
    if ta == tb or r >= 0.85: return True
    if (ta in tb or tb in ta) and min(len(ta), len(tb)) >= 8:
        return True
    va, vb = norm(a.get('venue') or ''), norm(b.get('venue') or '')
    sv = va and vb and (va in vb or vb in va)
    return bool(sv and r >= 0.6)

def merge(evs):
    out = []
    for e in sorted(evs, key=lambda x: (x['date'], x['title'])):
        for o in out:
            if same_event(o, e):
                o['urls'] += [u for u in e['urls'] if u['url'] not in {x['url'] for x in o['urls']}]
                for k in ('performer', 'start_time', 'end_time', 'genre', 'price', 'description', 'lat', 'lon', 'drive_minutes', 'drive_miles'):
                    if o.get(k) in (None, '') and e.get(k) not in (None, ''): o[k] = e[k]
                o['methods'] = sorted(set(o['methods']) | set(e['methods']))
                o['recurring'] = o['recurring'] and e['recurring']; o['date_inferred'] = o['date_inferred'] and e['date_inferred']
                break
        else: out.append(e)
    return out


# ---------------------------------------------------------------- main
def main():
    cfg = jload(os.path.join(HERE, 'sources.json'), None)
    if not cfg: sys.exit('sources.json missing')
    home = (cfg['home']['lat'], cfg['home']['lon']); max_mi = cfg.get('max_miles', 90)
    only = set(opt('--only', '').split(',')) - {''}
    os.makedirs(CACHE_DIR, exist_ok=True)
    geo = Geo(home, os.path.join(HERE, 'venues_cache.json'))
    # seed cache with known venues (no network except OSRM once)
    vmap = {}
    for s in cfg['sources']:
        v = s.get('venue')
        if v: geo.venue(v['name'], latlon=(v['lat'], v['lon'])); vmap[norm(v['name'])] = v
    use_llm = '--no-llm' not in args
    all_ev, report = [], []
    for s in cfg['sources']:
        if only and s['id'] not in only: continue
        rep = {'id': s['id'], 'name': s['name'], 'type': s['type'], 'url': s['urls'][0], 'status': None, 'http_code': None, 'events_found': 0, 'method': None, 'note': s.get('notes') or None}
        report.append(rep)
        if s.get('status') == 'blocked' or not s['methods']:
            code, _ = curl(s['urls'][0], t=15)
            rep.update(status='blocked' if code in (401, 403, 406, 429, 503) else 'skipped', http_code=code, note=s.get('verified')); log('%-14s blocked/skipped %s' % (s['id'], code)); time.sleep(1.5); continue
        found, methods, codes = [], set(), []
        for url in s['urls']:
            code, h = curl(url); codes.append(code); time.sleep(1.5)
            open(os.path.join(CACHE_DIR, '%s_%d.html' % (s['id'], s['urls'].index(url))), 'w', encoding='utf-8').write(h)
            if code in (401, 403, 406, 429, 503) or (code == 200 and re.search(r'cf-chl|Just a moment\.\.\.|Attention Required', h[:5000])):
                continue
            if code != 200 or len(h) < 300: continue
            got = []
            for m in s['methods']:
                if m == 'jsonld': got = extract_jsonld(h, s, url)
                elif m == 'ics': got = extract_ics(h, s, url)
                elif m.startswith('text_'): got = globals()[m](h, s, url)
                elif m == 'llm' and use_llm:
                    txt = visible_text(h)
                    # start where the first date-ish token appears; cut to ~6k chars
                    mm = re.search(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}\b|\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b', txt)
                    if mm and mm.start() > 400: txt = txt[mm.start() - 100:]
                    res = llm_extract(txt[:6000], s, url, None)
                    got = res or []
                    if res is None and not RUN['llm_used'] and RUN['llm_note']: rep['note'] = (rep['note'] or '') + ' | llm skipped: ' + RUN['llm_note']
                else: continue
                got = [e for e in got if e['date'] and in_window(dt.date.fromisoformat(e['date']))]
                if got: methods.add(m); found += [dict(e, _m=m, _url=url) for e in got]; break
        rep['http_code'] = codes[0] if len(set(codes)) == 1 else codes
        rep['events_found'] = len(found); rep['method'] = ','.join(sorted(methods)) or None
        if not found:
            blocked = any(c in (401, 403, 406, 429, 503) for c in codes)
            rep['status'] = 'blocked' if blocked and not any(c == 200 for c in codes) else ('error' if not any(c == 200 for c in codes) else 'empty')
        else: rep['status'] = 'ok'
        log('%-14s %-8s http=%s events=%d via %s' % (s['id'], rep['status'], rep['http_code'], len(found), rep['method']))
        v = s.get('venue')
        for e in found:
            loc = e.pop('_loc', None) or {}; e['source_name'] = s['name']; e['source_id'] = s['id']
            e['methods'] = [e.pop('_m')]; u = e.pop('_url')
            if v and (s['type'] == 'venue' or not loc.get('name')):
                e['venue'], e['venue_city'], e['venue_state'] = v['name'], v['city'], v['state']
                ent = geo.venue(v['name'], latlon=(v['lat'], v['lon']))
            else:
                nm = loc.get('name') or None; e['venue'] = nm
                e['venue_city'] = loc.get('city') or s.get('city') if not (loc.get('addr') or loc.get('name')) else (loc.get('city') or None)
                ent = None
                if nm and norm(nm) in vmap: vv = vmap[norm(nm)]; e['venue'], e['venue_city'] = vv['name'], vv['city']; ent = geo.venue(vv['name'])
                elif nm or loc.get('addr'):
                    ent = geo.venue(nm or loc['addr'], query=', '.join(x for x in [nm, loc.get('addr') or loc.get('city'), 'Georgia/South Carolina' if not loc.get('addr') else None] if x), latlon=loc.get('geo'))
                    if ent and not e['venue_city']: e['venue_city'] = None
            if ent and ent.get('lat') is not None:
                e['lat'], e['lon'], e['drive_minutes'], e['drive_miles'] = ent['lat'], ent['lon'], ent['drive_minutes'], ent['drive_miles']
                if hav_miles(home[0], home[1], e['lat'], e['lon']) > max_mi * 1.0: continue          # too far
            elif s['type'] == 'aggregator': e['_unlocated'] = True
            e['urls'] = [{'name': s['name'], 'url': u if e['url'] == u else e['url']}]
            e['category'] = categorize(e, s)
            if e['category'] == 'live music' and re.search(r'\bkids?\b|storytime|yoga|trivia|bingo', e['title'].lower()): e['category'] = 'other'
            all_ev.append(e)
    # unlocated aggregator events stay (no map pin, no drive badge) but are flagged
    final = merge(all_ev)
    for e in final:
        e.pop('_unlocated', None)
        e['id'] = hashlib.sha1((e['date'] + norm(e['title']) + norm(e.get('venue') or '')).encode()).hexdigest()[:10]
        e['url'] = e['urls'][0]['url']; e['source_name'] = ' + '.join(dict.fromkeys(u['name'] for u in e['urls']))
        e.pop('source_id', None)
        e['title'] = clean(e['title'])
        if e.get('start_time') is None and e['date_inferred'] is False: pass
    final.sort(key=lambda e: (e['date'], e.get('start_time') or '99:99', e['title']))
    geo.save()
    out = {'generated_at': dt.datetime.now().astimezone().isoformat(timespec='seconds'), 'week_start': WEEK_START.isoformat(), 'week_end': WEEK_END.isoformat(),
           'home': cfg['home'], 'llm': {'used': RUN['llm_used'], 'note': RUN['llm_note']},
           'events': final, 'sources': [{k: r[k] for k in ('name', 'type', 'url', 'status', 'http_code', 'events_found', 'method', 'note')} for r in report],
           'dropped_sources': cfg.get('dropped', [])}
    if only and '--write' not in args:
        print(json.dumps(out['events'], indent=1)[:6000]); print(json.dumps(out['sources'], indent=1)); return
    jsave(os.path.join(HERE, 'this_week.json'), out)
    open(os.path.join(HERE, 'this_week.js'), 'w', encoding='utf-8').write('const EVENTS=' + json.dumps(out, ensure_ascii=False) + ';\n')
    per_day = {}
    for e in final: per_day[e['date']] = per_day.get(e['date'], 0) + 1
    st = {}
    for r in report: st[r['status']] = st.get(r['status'], 0) + 1
    with open(os.path.join(HERE, 'scan_log.jsonl'), 'a', encoding='utf-8') as f:
        f.write(json.dumps({'ts': out['generated_at'], 'week': [out['week_start'], out['week_end']], 'events': len(final), 'per_day': per_day, 'sources': st, 'llm': out['llm']}) + '\n')
    print('week %s..%s: %d events; sources %s; llm_used=%s' % (WEEK_START, WEEK_END, len(final), st, RUN['llm_used']))

if __name__ == '__main__': main()
