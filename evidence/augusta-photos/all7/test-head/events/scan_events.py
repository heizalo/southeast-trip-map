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
CATS = ['live music', 'brewery event', 'market/festival', 'theater/concert', 'comedy', 'fundraiser', 'other']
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

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
BOT_WALL = re.compile(r'cf-chl|Just a moment\.\.\.|Attention Required|Access Denied|px-captcha|g-recaptcha|hcaptcha|Pardon Our Interruption|Request unsuccessful', re.I)
WALL_CODES = (401, 403, 406, 429, 503)

def browser_fetch(url, budget=10000, t=70):
    """Public page via headless Chrome (--dump-dom, normal Chrome UA, virtual-time budget so JS runs). Never solves captchas / logs in.
    returns (code, html): code 200 on a rendered page, 403 if the rendered page is a bot wall/challenge, 0 on failure."""
    import shutil, signal, tempfile
    if not os.path.exists(CHROME): return 0, ''
    ud = tempfile.mkdtemp(prefix='chrome-scan-', dir=os.environ.get('TMPDIR') or None)
    cmd = [CHROME, '--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + ud, '--user-agent=' + UA,
           '--lang=en-US', '--virtual-time-budget=%d' % budget, '--dump-dom', url]
    try:
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, start_new_session=True)
        try: out, _ = p.communicate(timeout=t)
        except subprocess.TimeoutExpired:
            os.killpg(p.pid, signal.SIGKILL); out, _ = p.communicate()
        h = out.decode('utf-8', 'replace')
    except Exception: h = ''
    finally:
        try: os.killpg(p.pid, signal.SIGKILL)
        except Exception: pass
        shutil.rmtree(ud, ignore_errors=True)
    if len(h) < 600: return 0, h
    if BOT_WALL.search(h[:6000]) and len(h) < 60000: return 403, h
    return 200, h

def fetch(url, src):
    """curl first; escalate to the headless browser on 403/406/429/503, network failure, empty body, bot-wall HTML, or when the source says render:true.
    returns (code, html, via) with via in 'curl'|'browser'."""
    if src.get('render') or src.get('fetch') == 'browser':
        code, h = browser_fetch(url, src.get('budget', 10000))
        return code, h, 'browser'
    code, h = curl(url)
    if code in WALL_CODES or code == 0 or (code == 200 and (len(h) < 300 or BOT_WALL.search(h[:5000]))) :
        if src.get('fetch') != 'curl':
            c2, h2 = browser_fetch(url, src.get('budget', 10000))
            if c2 == 200: return c2, h2, 'browser'
            return (c2 or code), (h2 or h), 'browser'
    return code, h, 'curl'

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

def ld_iso(s, utc=False):
    """'2026-12-01T19:30:00-05:00' -> (date, 'HH:MM'|None). local clock as written, unless utc=True and the string carries Z/+00:00 (-> America/New_York)."""
    s = str(s or '')
    if utc and re.search(r'T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]00:?00)$', s):
        try:
            import zoneinfo
            x = dt.datetime.fromisoformat(re.sub(r'Z$', '+00:00', re.sub(r'([+-]00):?00$', r'+00:00', s)))
            x = x.astimezone(zoneinfo.ZoneInfo('America/New_York')); return x.date(), x.strftime('%H:%M')
        except Exception: pass
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?', s)
    if not m: return None, None
    d = dt.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    t = '%s:%s' % (m.group(4), m.group(5)) if m.group(4) and (m.group(4), m.group(5)) != ('00', '00') else None
    return d, t

def extract_jsonld(h, src, url):
    utc = bool(src.get('utc'))
    evs = []
    for m in re.finditer(r'<script[^>]*ld\+json[^>]*>(.*?)</script>', h, re.S | re.I):
        try: walk_ld(json.loads(m.group(1).strip()), evs)
        except ValueError: continue
    out = []
    for e in evs:
        d, t = ld_iso(e.get('startDate'), utc)
        if not d or not e.get('name'): continue
        ed, et = ld_iso(e.get('endDate'), utc)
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
        out.append(mk(e['name'], d, src, urllib.parse.urljoin(url, u), start_time=t, end_time=et if ed == d and et != t else None, price=price,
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


# ---------------------------------------------------------------- layer 1b: JSON APIs (API-first)
def extract_tec_api(h, src, url):
    """The Events Calendar (WordPress) REST API: <base>/wp-json/tribe/events/v1/events. `h` is ignored; we call the API for the scan window."""
    base = '%s://%s' % urllib.parse.urlparse(url)[:2]; out = []
    for pg in (1, 2, 3):
        api = '%s/wp-json/tribe/events/v1/events?per_page=100&page=%d&start_date=%s&end_date=%s' % (base, pg, WEEK_START, WEEK_END.isoformat() + '%2023:59:59')
        code, b = curl(api)
        try: d = json.loads(b)
        except ValueError: break
        for e in d.get('events', []):
            sd, st = ld_iso(e.get('start_date')); ed, _ = ld_iso(e.get('end_date'))
            if not sd or (ed and (ed - sd).days >= 2): continue          # exhibitions / multi-day runs
            v = e.get('venue') if isinstance(e.get('venue'), dict) else {}
            geo = (float(v['geo_lat']), float(v['geo_lng'])) if v.get('geo_lat') not in (None, '') and v.get('geo_lng') not in (None, '') else None
            addr = ', '.join(x for x in (clean(v.get('address')), clean(v.get('city')), clean(v.get('stateprovince') or v.get('state'))) if x) or None
            cats = [clean(c.get('name')) for c in e.get('categories', [])]
            out.append(mk(clean(e['title']), sd, src, e.get('url') or url, start_time=None if e.get('all_day') else (st if st != '00:00' else None),
                          end_time=None, description=clean(e.get('excerpt') or e.get('description'))[:240] or None,
                          price=clean(e.get('cost')) or None, genre=', '.join(cats) or None,
                          _loc={'name': clean(v.get('venue')) or None, 'addr': addr, 'city': clean(v.get('city')) or None, 'geo': geo}))
        if pg >= int(d.get('total_pages') or 1): break
    return out

def extract_squarespace(h, src, url):
    """Squarespace events collection: GET <url>?format=json -> upcoming[] with ms-epoch startDate (venue-local)."""
    code, b = curl(url + ('&' if '?' in url else '?') + 'format=json')
    try: d = json.loads(b)
    except ValueError: return []
    import zoneinfo; tz = zoneinfo.ZoneInfo('America/New_York'); out = []
    for it in (d.get('upcoming') or []) + (d.get('items') or []):
        try: x = dt.datetime.fromtimestamp(it['startDate'] / 1000, tz)
        except Exception: continue
        out.append(mk(clean(it.get('title')), x.date(), src, urllib.parse.urljoin(url, it.get('fullUrl') or ''), start_time=x.strftime('%H:%M'),
                      description=clean(it.get('excerpt'))[:240] or None))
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
def text_visitaugusta(h, src, url):
    """Visit Augusta (rendered): 'Mon DD' / title / ['Recurring ...'] / [venue] / 'Learn More'. Recurring items are attractions/exhibits -> skipped."""
    L = lines_of(h); out = []
    for i, l in enumerate(L):
        m = re.match(r'^([A-Z][a-z]{2}) (\d{1,2})$', l)
        if not m or m.group(1).lower() not in MONTHS: continue
        j = i + 1
        while j < len(L) and L[j] != 'Learn More' and j < i + 6: j += 1
        if j >= len(L) or L[j] != 'Learn More': continue
        blk = L[i + 1:j]
        if not blk or any(b.startswith('Recurring') for b in blk): continue
        d = infer_date(MONTHS[m.group(1).lower()], int(m.group(2)))
        if not d: continue
        txt = ' '.join(blk).lower(); town = next((t.title() for t in sorted(TOWNS, key=len, reverse=True) if re.search(r'\b' + t + r'\b', txt) and t not in ('augusta',) or (t == 'augusta' and 'north augusta' not in txt and re.search(r'\baugusta\b', txt))), None)
        out.append(mk(blk[0], d, src, url, _loc={'name': blk[1] if len(blk) > 1 else None, 'addr': None, 'city': town, 'geo': None}))
    return out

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
def norm_city(c):
    c = re.sub(r'^(city|town|village) of ', '', clean(c), flags=re.I)
    if not c: return None
    if re.match(r'augusta\b', c, re.I): return 'Augusta'          # 'Augusta-Richmond County ...'
    if re.match(r'north augusta\b', c, re.I): return 'North Augusta'
    return c.title() if c.islower() else c

TOWNS = {  # town centres (OSM place nodes) — Nominatim returns the county for some of these
    'aiken': (33.5604, -81.7196), 'north augusta': (33.5018, -81.9651), 'augusta': (33.4735, -81.9748), 'evans': (33.5337, -82.1307),
    'martinez': (33.5174, -82.0757), 'grovetown': (33.4504, -82.1982), 'graniteville': (33.5668, -81.8118), 'new ellenton': (33.4146, -81.6776),
    'jackson': (33.3254, -81.7879), 'edgefield': (33.7893, -81.9292), 'columbia': (34.0007, -81.0348), 'barnwell': (33.2451, -81.3590),
    'williston': (33.3996, -81.4220), 'wagener': (33.6454, -81.3706), 'langley': (33.5410, -81.8650), 'clearwater': (33.5121, -81.8970),
    'beech island': (33.4349, -81.8590), 'hephzibah': (33.3138, -82.0904), 'harlem': (33.4143, -82.3126), 'thomson': (33.4707, -82.5043)}
def nearest_town(lat, lon, within=9):
    best = min(TOWNS.items(), key=lambda kv: hav_miles(lat, lon, kv[1][0], kv[1][1]))
    return best[0].title() if hav_miles(lat, lon, best[1][0], best[1][1]) <= within else None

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
    def nominatim(self, q, settlement=False):
        """-> (lat, lon, city, state) or None. Bounded to ~70 mi around home so common venue names don't match another state."""
        wait = 1.2 - (time.time() - self.last)
        if wait > 0: time.sleep(wait)
        self.last = time.time()
        la, lo = self.home; vb = '%.3f,%.3f,%.3f,%.3f' % (lo - 1.2, la + 1.0, lo + 1.2, la - 1.0)
        code, b = curl('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1' + ('&featureType=settlement' if settlement else '') + '&countrycodes=us&bounded=1&viewbox=%s&q=%s' % (vb, urllib.parse.quote(q)),
                       ['-A', 'tripmap/1.0 (github heizalo/southeast-trip-map)'], t=25)
        try:
            r = json.loads(b)[0]; a = r.get('address', {})
            city = a.get('city') or a.get('town') or a.get('village') or a.get('hamlet') or a.get('suburb') or a.get('county')
            return float(r['lat']), float(r['lon']), norm_city(city), (a.get('ISO3166-2-lvl4') or '')[-2:] or None
        except Exception: return None
    def venue(self, key, query=None, latlon=None, city=None, state=None):
        """cache entry {lat,lon,city,state,drive_minutes,drive_miles}; geocodes + OSRM on first sight."""
        k = norm(key)
        ent = self.c.get(k)
        if ent and ent.get('lat') is None and (latlon or (ent.get('tries', 0) < 2 and self.new < 400)): ent = None
        elif ent and ent.get('lat') is not None and 'city' not in ent and query and self.new < 400: ent = None      # old entry without city: redo
        if ent: return ent
        ent = {'name': key, 'lat': None, 'lon': None, 'city': norm_city(city), 'state': state, 'drive_minutes': None, 'drive_miles': None, 'tries': (self.c.get(k) or {}).get('tries', 0) + 1}
        ll = None
        if latlon: ll = (latlon[0], latlon[1])
        elif key.startswith('city:') and key[5:].split(',')[0].lower() in TOWNS: ll = TOWNS[key[5:].split(',')[0].lower()]
        elif query and self.new < 400:
            self.new += 1; r = self.nominatim(query, settlement=key.startswith('city:'))
            if r: ll = r[:2]; ent['city'] = ent['city'] or r[2]; ent['state'] = ent['state'] or r[3]
        if ll:
            ent['lat'], ent['lon'] = ll
            if hav_miles(self.home[0], self.home[1], ll[0], ll[1]) <= 200:
                ent['drive_minutes'], ent['drive_miles'] = self.osrm(*ll); time.sleep(1)
        self.c[k] = ent; self.dirty = True
        return ent

# ---- categories: positive classes first; "career/workshop/meeting" style events are dropped unless a positive class also matches
RX = lambda p: re.compile(p, re.I)
R_FUND = RX(r'benefit|fundrais|charity|5k\b|\bgala\b|silent auction|toys 4 tots|toy drive|donation drive')
R_COMEDY = RX(r'comed|stand-?up|improv\b|open mic comedy|laugh|roast\b(?!.*oyster)|loni love|martin lawrence|late nite catechism')
R_MARKET = RX(r'festival|fest\b|parade|\bmarket\b|\bfair\b|craft show|bazaar|pop-?up|tree light|oyster roast|tour of homes|christmas (?:in|on|at)\b|holiday (?:market|stroll|open house)|first friday|block party|carnival|santa\b')
R_THEATER = RX(r'theat|musical\b|ballet|symphon|orchestra|nutcracker|broadway|opera|choir|chorale|recital|philharmonic|concert band|candlelight|\bplay\b|spectacular|cirque|dance recital|radio play')
R_MUSIC = RX(r'live music|\bband\b|concert|tribute|acoustic|open mic|\bdj\b|karaoke|\bjam\b|bluegrass|country|\brock\b|jazz|blues|singer|songwriter|\blive\b|music bingo|\bamp the alley|sing(?:ing|ers)|gospel|\bduo\b|\btrio\b| w/ |\bmusic\b')
R_BREW = RX(r'brew|taproom|trivia|bingo|game night|board game|pint night|beer|wine|tasting')
R_NEG = RX(r'basketball|baseball|football|softball|volleyball|soccer|trolley|pickleball|cornhole|\bvs\.?\s|half marathon|\b10k\b|tournament|ironman|career|job fair|hiring|workshop|conference|seminar|webinar|networking|training|certification|bootcamp|\bclass(?:es)?\b|lecture|meeting|council|hearing|support group|bible study|worship|church service|yoga|fitness|pilates|zumba|sewing|mahjong|fellowship|study\b|dressage|horse|equestrian|derby|polo\b|jumper|schooling|eventing|blood drive|book club|exhibit|gallery|exhibition|tour of the|trolley tour|volunteer|orientation|registration|open house|webinar|pickleball|dragway|cars\b|story ?time|kids?\b|toddler|library')
def categorize(e, src):
    """-> category or None (None = not a fit for the This Week list: workshops, conferences, meetings, classes, horse shows ...)."""
    tt = ' '.join(filter(None, [re.split(r'\s+@\s+', e['title'])[0], e.get('performer')])).lower()
    t = ' '.join(filter(None, [tt, e.get('genre'), e.get('description')])).lower()
    given = e.get('category') if e.get('category') in CATS and e.get('category') != 'other' else None
    pos = (R_FUND.search(tt) and 'fundraiser') or (R_COMEDY.search(tt) and 'comedy') or (R_MARKET.search(tt) and 'market/festival') \
        or (R_THEATER.search(tt) and not re.search(r'\bband\b|live music', tt) and 'theater/concert') or (R_MUSIC.search(tt) and 'live music')
    genre = (e.get('genre') or '').lower()
    if not pos and 'live music' in genre: pos = 'live music'
    if R_NEG.search(tt) and not (pos and pos != 'live music') and not re.search(r'concert|live music|band|festival|fundrais|comed|brewery|taproom', tt): return None
    if re.search(r'exhibit|gallery|exhibition', tt) and not re.search(r'concert|live|reception|opening', tt): return None
    if pos and not (src.get('default_category') == 'live music' and pos == 'market/festival' and re.search(r' @ ', e['title'])): return pos
    if given: return given
    if src.get('music_default'): return 'live music'
    if src.get('default_category') == 'brewery event' or R_BREW.search(tt): return 'brewery event'
    if src['type'] == 'venue' and src.get('default_category'):
        d = src['default_category']; return d if d != 'live music' or R_MUSIC.search(t) else 'other'
    if R_MUSIC.search(t): return 'live music'
    if R_MARKET.search(t): return 'market/festival'
    if R_THEATER.search(t): return 'theater/concert'
    return None

# ---------------------------------------------------------------- dedupe
def tnorm(a):
    """title key for dedupe: strips 'Live Music:' prefixes, '@ Venue' / 'at Venue' suffixes, 'presents', punctuation."""
    t = clean(a['title']).lower().replace('\u2019', "'")
    t = re.sub(r'^(live music|live|concert|music)\s*(?:[:\-–—@]|at)\s*', '', t)
    v = norm(a.get('venue') or '')
    t = re.split(r'\s+(?:@|at)\s+', t)[0]
    t = re.sub(r'\b(presents?|tour|with|featuring|feat\.?|live|in concert)\b', ' ', t)
    return norm(t)

def same_event(a, b):
    if a['date'] != b['date']: return False
    ta, tb = tnorm(a), tnorm(b)
    if not ta or not tb: return False
    r = difflib.SequenceMatcher(None, ta, tb).ratio()
    if ta == tb or r >= 0.85: return True
    if (ta in tb or tb in ta) and min(len(ta), len(tb)) >= 6: return True
    va, vb = norm(a.get('venue') or ''), norm(b.get('venue') or '')
    if va and va == vb and ((ta == va or tb == vb) or (a.get('start_time') and a.get('start_time') == b.get('start_time') and re.search(r'theat|auditorium|opera|pavilion|hall\b|performing arts', va))): return True
    sv = bool(va and vb and (va in vb or vb in va))
    if not sv and a.get('lat') is not None and b.get('lat') is not None and hav_miles(a['lat'], a['lon'], b['lat'], b['lon']) < 0.15: sv = True
    if sv and (r >= 0.6 or (a.get('start_time') and a.get('start_time') == b.get('start_time') and set(ta.split()) & set(tb.split()))): return True
    return False

def merge(evs):
    out = []
    for e in sorted(evs, key=lambda x: (x['date'], x['title'])):
        for o in out:
            if same_event(o, e):
                o['urls'] += [u for u in e['urls'] if u['url'] not in {x['url'] for x in o['urls']}]
                for k in ('performer', 'start_time', 'end_time', 'genre', 'price', 'description', 'lat', 'lon', 'drive_minutes', 'drive_miles', 'venue_city', 'venue', 'venue_state'):
                    if o.get(k) in (None, '') and e.get(k) not in (None, ''): o[k] = e[k]
                if len(e['title']) > len(o['title']) and not re.search(r'@|\bat\b', e['title']) and re.search(r'@| at ', o['title']): o['title'] = e['title']
                o['methods'] = sorted(set(o['methods']) | set(e['methods']))
                o['recurring'] = o['recurring'] and e['recurring']; o['date_inferred'] = o['date_inferred'] and e['date_inferred']
                break
        else: out.append(e)
    return out

def venue_from_event_page(url, src, geo, name, budget):
    """Bandsintown/Songkick list pages carry no venue address; the event page JSON-LD does (address + geo). One fetch per new venue, cached."""
    if budget['n'] <= 0: return None
    budget['n'] -= 1
    code, h, via = fetch(url, dict(src, render=True)); 
    if code != 200: return None
    for x in re.finditer(r'<script[^>]*ld\+json[^>]*>(.*?)</script>', h, re.S | re.I):
        try: j = json.loads(x.group(1).strip())
        except ValueError: continue
        found = []; walk_ld(j, found)
        for ev in found:
            loc = ev.get('location') if isinstance(ev.get('location'), dict) else {}
            ad = loc.get('address') if isinstance(loc.get('address'), dict) else {}; g = loc.get('geo') if isinstance(loc.get('geo'), dict) else {}
            try: ll = (float(g['latitude']), float(g['longitude']))
            except Exception: ll = None
            if ll or ad.get('addressLocality'):
                return geo.venue(name, query=None if ll else ', '.join(filter(None, [name, ad.get('streetAddress'), ad.get('addressLocality'), ad.get('addressRegion')])),
                                 latlon=ll, city=ad.get('addressLocality'), state=ad.get('addressRegion'))
    return None

def enrich_times(evs, src, budget=40):
    """Eventbrite list JSON-LD has date-only startDate; the event page's JSON-LD has the clock time."""
    n = 0
    for e in evs:
        if e.get('start_time') or not e.get('url') or n >= budget or 'eventbrite.com/e/' not in e['url']: continue
        n += 1; code, h, via = fetch(e['url'].split('?')[0], dict(src, render=False)); time.sleep(0.8)
        if code != 200: continue
        for x in extract_jsonld(h, src, e['url']):
            if x['date'] == e['date'] and x.get('start_time'): e['start_time'] = x['start_time']; e['end_time'] = e.get('end_time') or x.get('end_time'); break
        else:
            m = re.search(r'"startDate"\s*:\s*"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})', h)
            if m and m.group(1)[:10] == e['date'] and m.group(1)[11:] != '00:00': e['start_time'] = m.group(1)[11:]
    return n


# ---------------------------------------------------------------- main
STATUS_REASON = {403: 'blocks automated access (bot wall)', 406: 'blocks automated access', 429: 'rate-limited', 503: 'temporarily unavailable', 0: 'site did not respond', 404: 'page not found', 402: 'paywalled'}
VP_BUDGET = {'n': 120}
def main():
    cfg = jload(os.path.join(HERE, 'sources.json'), None)
    if not cfg: sys.exit('sources.json missing')
    home = (cfg['home']['lat'], cfg['home']['lon']); max_mi = cfg.get('max_miles', 90)
    only = set(opt('--only', '').split(',')) - {''}
    os.makedirs(CACHE_DIR, exist_ok=True)
    geo = Geo(home, os.path.join(HERE, 'venues_cache.json'))
    vmap = {}
    for s in cfg['sources']:
        v = s.get('venue')
        if v:
            ent = geo.venue(v['name'], latlon=(v['lat'], v['lon']), city=v['city'], state=v['state']); vmap[norm(v['name'])] = v
            if 'city' not in ent or not ent.get('city'): ent['city'] = v['city']; ent['state'] = v['state']; geo.dirty = True
    use_llm = '--no-llm' not in args
    all_ev, report = [], []
    t0 = time.time()
    for s in cfg['sources']:
        if only and s['id'] not in only: continue
        rep = {'id': s['id'], 'name': s['name'], 'type': s['type'], 'url': s['urls'][0], 'status': None, 'http_code': None, 'events_found': 0, 'dropped_offtopic': 0, 'dropped_unplaced': 0, 'dropped_far': 0, 'method': None, 'via': 'curl', 'reason': None, 'note': s.get('notes') or None}
        report.append(rep)
        if s.get('status') in ('skip', 'dead', 'weak') or not s['methods']:
            rep.update(status='skipped', reason=s.get('skip_reason') or s.get('verified') or 'no machine-readable listing found'); log('%-14s skipped' % s['id']); continue
        found, methods, codes, vias = [], set(), [], set()
        for url in s['urls']:
            code, h, via = fetch(url, s); codes.append(code); vias.add(via)
            open(os.path.join(CACHE_DIR, '%s_%d.html' % (s['id'], s['urls'].index(url))), 'w', encoding='utf-8').write(h)
            time.sleep(1.0)
            if code in WALL_CODES or code == 0: continue
            if code != 200 or len(h) < 300: continue
            got = []
            for m in s['methods']:
                if m == 'jsonld': got = extract_jsonld(h, s, url)
                elif m == 'ics': got = extract_ics(h, s, url)
                elif m == 'tec_api': got = extract_tec_api(h, s, url)
                elif m == 'squarespace': got = extract_squarespace(h, s, url)
                elif m.startswith('text_'): got = globals()[m](h, s, url)
                elif m == 'llm' and use_llm:
                    txt = visible_text(h)
                    mm = re.search(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}\b|\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b', txt)
                    if mm and mm.start() > 400: txt = txt[mm.start() - 100:]
                    res = llm_extract(txt[:6000], s, url, None)
                    got = res or []
                    if res is None and not RUN['llm_used'] and RUN['llm_note']: rep['note'] = (rep['note'] or '') + ' | llm skipped: ' + RUN['llm_note']
                else: continue
                got = [e for e in got if e['date'] and in_window(dt.date.fromisoformat(e['date']))]
                if got: methods.add(m); found += [dict(e, _m=m, _url=url) for e in got]; break
        rep['http_code'] = codes[0] if len(set(codes)) == 1 else codes
        rep['via'] = 'browser' if 'browser' in vias else 'curl'
        rep['method'] = ','.join(sorted(methods)) or None
        if s.get('enrich_time') and found: enrich_times(found, s)
        kept = 0
        v = s.get('venue')
        for e in found:
            loc = e.pop('_loc', None) or {}; e['source_name'] = s['name']; e['source_id'] = s['id']
            e['methods'] = [e.pop('_m')]; u = e.pop('_url')
            if s.get('exclude_title') and re.search(s['exclude_title'], e['title'], re.I): rep['dropped_offtopic'] += 1; continue
            ent = None
            if v and (s['type'] == 'venue' or not loc.get('name')):
                e['venue'], e['venue_city'], e['venue_state'] = v['name'], v['city'], v['state']
                ent = geo.venue(v['name'], latlon=(v['lat'], v['lon']), city=v['city'], state=v['state'])
            else:
                nm = loc.get('name') or None; e['venue'] = nm; e['venue_city'] = norm_city(loc.get('city'))
                if nm and norm(nm) in vmap: vv = vmap[norm(nm)]; e['venue'], e['venue_city'], e['venue_state'] = vv['name'], vv['city'], vv['state']; ent = geo.venue(vv['name'])
                elif nm or loc.get('addr'):
                    hint = loc.get('addr') or ((loc.get('city') or s.get('city') or '') + (', ' + s['state'] if s.get('state') else ''))
                    ent = geo.venue(nm or loc['addr'], query=', '.join(x for x in [nm, hint] if x), latlon=loc.get('geo'), city=loc.get('city'))
                    if ent and ent.get('city') and not e['venue_city']: e['venue_city'] = ent['city']
            if e.get('venue') and re.search(r'private event|tba\b|to be announced', e['venue'], re.I): rep['dropped_offtopic'] += 1; continue
            if (not ent or ent.get('lat') is None) and s.get('venue_page') and e.get('venue') and e.get('url'):
                ent = venue_from_event_page(e['url'], s, geo, e['venue'], VP_BUDGET) or ent
                if ent and ent.get('city'): e['venue_city'] = e['venue_city'] or ent['city']
            if (not ent or ent.get('lat') is None) and (e.get('venue_city') or loc.get('city')):
                cc = norm_city(e.get('venue_city') or loc.get('city')); stt = s.get('state') or 'SC'     # venue not found but town known: town centre, flagged approximate
                ce = geo.venue('city:%s,%s' % (cc, stt), query='%s, %s' % (cc, stt), city=cc, state=stt)
                if ce.get('lat') is not None: ent = ce; e['approx_location'] = True; e['venue_city'] = e.get('venue_city') or cc
            if ent and ent.get('lat') is not None:
                e['lat'], e['lon'], e['drive_minutes'], e['drive_miles'] = ent['lat'], ent['lon'], ent['drive_minutes'], ent['drive_miles']
                if hav_miles(home[0], home[1], e['lat'], e['lon']) > max_mi: rep['dropped_far'] += 1; continue          # too far
                if not e['venue_city'] and ent.get('city'): e['venue_city'] = ent['city']
                if not e['venue_city']: e['venue_city'] = nearest_town(e['lat'], e['lon'])
            elif s['type'] == 'aggregator': rep['dropped_unplaced'] += 1; log('   unplaced: %s @ %s' % (e['title'][:40], e.get('venue'))); continue            # aggregator event we could not place -> no pin, no distance: drop rather than guess
            e['urls'] = [{'name': s['name'], 'url': u if e['url'] == u else e['url']}]
            cat = categorize(e, s)
            if cat is None: rep['dropped_offtopic'] += 1; continue
            e['category'] = cat
            if e['category'] == 'live music' and re.search(r'\bkids?\b|storytime|yoga|trivia|bingo', e['title'].lower()): e['category'] = 'brewery event' if re.search(r'trivia|bingo', e['title'].lower()) else None
            if not e['category']: rep['dropped_offtopic'] += 1; continue
            all_ev.append(e); kept += 1
        rep['events_found'] = kept
        geo.save()
        if kept: rep['status'] = 'ok'
        else:
            wall = any(c in WALL_CODES or c == 0 for c in codes) and not any(c == 200 for c in codes)
            if wall: rep['status'] = 'blocked'; rep['reason'] = STATUS_REASON.get(codes[0], 'could not be read')
            elif not any(c == 200 for c in codes): rep['status'] = 'error'; rep['reason'] = STATUS_REASON.get(codes[0], 'HTTP %s' % codes[0])
            else: rep['status'] = 'empty'
        log('%-14s %-8s http=%s via=%s found=%d kept=%d off-topic=%d unplaced=%d far=%d %s' % (s['id'], rep['status'], rep['http_code'], rep['via'], len(found), kept, rep['dropped_offtopic'], rep['dropped_unplaced'], rep['dropped_far'], rep['method']))
    # manual_events.json: events Sol sends by hand (TikTok/flyers). Kept across scans; only those inside the current week are shown.
    mpath = os.path.join(HERE, 'manual_events.json')
    if os.path.exists(mpath):
        for m in json.load(open(mpath, encoding='utf-8')):
            try: d = dt.date.fromisoformat(m['date'])
            except Exception: continue
            if not (WEEK_START <= d <= WEEK_END): continue
            e = {'title': m['title'], 'performer': m.get('performer'), 'date': m['date'], 'start_time': m.get('start_time'), 'end_time': m.get('end_time'),
                 'category': m.get('category', 'live music'), 'genre': m.get('genre'), 'price': m.get('price'), 'url': m['url'], 'venue': m.get('venue'),
                 'venue_city': m.get('venue_city'), 'venue_state': m.get('venue_state', 'GA'), 'description': m.get('description'), 'recurring': False, 'date_inferred': False,
                 'lat': m.get('lat'), 'lon': m.get('lon'), 'source_id': 'manual', 'methods': ['manual'], 'urls': [{'name': m.get('source_name', 'Sent by Sol'), 'url': m['url']}]}
            if e['lat'] is not None:
                e['drive_minutes'], e['drive_miles'] = geo.osrm(e['lat'], e['lon'])
            all_ev.append(e)
    final = merge(all_ev)
    for e in final:
        e['id'] = hashlib.sha1((e['date'] + tnorm(e) + norm(e.get('venue') or '')).encode()).hexdigest()[:10]
        e['url'] = e['urls'][0]['url']; e['source_name'] = ' + '.join(dict.fromkeys(u['name'] for u in e['urls']))
        e.pop('source_id', None); e['title'] = clean(e['title'])
    final.sort(key=lambda e: (e['date'], e.get('start_time') or '99:99', e['title']))
    geo.save()
    out = {'generated_at': dt.datetime.now().astimezone().isoformat(timespec='seconds'), 'week_start': WEEK_START.isoformat(), 'week_end': WEEK_END.isoformat(),
           'home': cfg['home'], 'llm': {'used': RUN['llm_used'], 'note': RUN['llm_note']},
           'events': final, 'sources': [{k: r.get(k) for k in ('id', 'name', 'type', 'url', 'status', 'http_code', 'events_found', 'dropped_offtopic', 'dropped_unplaced', 'dropped_far', 'method', 'via', 'reason', 'note')} for r in report],
           'dropped_sources': cfg.get('dropped', [])}
    if only and '--write' not in args:
        print(json.dumps(out['events'], indent=1)[:9000]); print(json.dumps(out['sources'], indent=1)); return
    jsave(os.path.join(HERE, 'this_week.json'), out)
    open(os.path.join(HERE, 'this_week.js'), 'w', encoding='utf-8').write('const EVENTS=' + json.dumps(out, ensure_ascii=False) + ';\n')
    per_day = {}
    for e in final: per_day[e['date']] = per_day.get(e['date'], 0) + 1
    st = {}
    for r in report: st[r['status']] = st.get(r['status'], 0) + 1
    with open(os.path.join(HERE, 'scan_log.jsonl'), 'a', encoding='utf-8') as f:
        f.write(json.dumps({'ts': out['generated_at'], 'week': [out['week_start'], out['week_end']], 'events': len(final), 'per_day': per_day, 'sources': st, 'llm': out['llm'], 'secs': round(time.time() - t0)}) + '\n')
    print('week %s..%s: %d events; sources %s; llm_used=%s; %ds' % (WEEK_START, WEEK_END, len(final), st, RUN['llm_used'], time.time() - t0))

if __name__ == '__main__': main()
