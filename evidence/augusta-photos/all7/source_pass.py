import concurrent.futures, json, re, subprocess, urllib.parse, html, pathlib, requests
from html.parser import HTMLParser
class Parser(HTMLParser):
 def __init__(self): super().__init__(); self.found=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=="meta" and (a.get("property","").lower() in ("og:image","og:image:url") or a.get("name","").lower()=="twitter:image"): self.found.append(a.get("content"))
  if tag=="img" and len(self.found)<60:
   self.found.append(a.get("src")); self.found.extend(p.strip().split(" ")[0] for p in (a.get("srcset") or "").split(",") if p.strip())
from PIL import Image, ImageDraw, ImageOps
from io import BytesIO
P=pathlib.Path(__file__).resolve().parent
src=subprocess.check_output(['git','show','HEAD:stops.js'],text=True)
stops=json.loads(re.search(r'const STOPS = (\[.*?\n\]);',src,re.S).group(1))
events=json.loads(subprocess.check_output(['git','show','HEAD:events/this_week.json'],text=True))['events']
gaps=json.loads((P/'gaps.json').read_text())
ids={x['id'] for x in gaps['places']}; eids={x['id'] for x in gaps['events']}
jobs=[]
for s in stops:
 for u in set([s.get('website')]+(s.get('source_urls') or [])):
  if isinstance(u,str) and u.startswith('http') and 'google.com/maps' not in u: jobs.append(('places',s['id'],u))
for e in events:
 for u in set([e.get('url')]+[x.get('url') for x in e.get('urls',[]) if isinstance(x,dict)]):
  if isinstance(u,str) and u.startswith('http') and 'google.com/maps' not in u: jobs.append(('events',e['id'],u))
def fetch(job):
 kind,id,url=job
 result={'kind':kind,'id':id,'page':url,'images':[]}
 try:
  r=requests.get(url,headers={'User-Agent':'Mozilla/5.0'},timeout=12); result['status']=r.status_code
  if not r.ok or 'html' not in r.headers.get('content-type',''): return result
  parser=Parser(); parser.feed(r.text); found=parser.found
  for u in dict.fromkeys(x for x in found if x):
   u=urllib.parse.urljoin(r.url,html.unescape(u))
   if u.startswith('https://') and not any(x in u.lower() for x in ['logo','icon','avatar','sprite']): result['images'].append(u)
  result['images']=result['images'][:12]
 except Exception as ex: result['error']=str(ex)[:160]
 return result
with concurrent.futures.ThreadPoolExecutor(max_workers=20) as pool: results=list(pool.map(fetch,jobs))
(P/'source_pass.json').write_text(json.dumps(results,indent=2)+'\n')
for group in ('places','events'):
 for gap in gaps[group]:
  gap['attempted_sources']=list(dict.fromkeys(gap['attempted_sources']+[r['page'] for r in results if r['kind']==group and r['id']==gap['id']]))
(P/'gaps.json').write_text(json.dumps(gaps,indent=2,ensure_ascii=False)+'\n')
print('pages',len(results),'HTTP 200',sum(r.get('status')==200 for r in results),'target pages with candidates',sum(bool(r['images']) and ((r['id'] in ids) if r['kind']=='places' else (r['id'] in eids)) for r in results))
