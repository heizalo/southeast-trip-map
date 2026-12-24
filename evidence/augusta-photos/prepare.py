import json,pathlib,shutil,subprocess as s,sys,urllib.parse as up
p=pathlib.Path('evidence/augusta-photos');a=p/'all7';b=p/'final';b.mkdir(exist_ok=True)
def load(f):return json.loads(f.read_text())
m=load(a/'manifest.json');m['places']=[x for x in m['places'] if x['id']!='sky-top-orchard'];m['events']=[]
for x in m['places']:
 if x.get('file'):shutil.copy(a/x['file'],b)
 else:x.update(author='The Pelican Inn',license='Source')
evs=json.loads(s.check_output(['git','show','HEAD:events/this_week.json']))['events']
for fn,nums in [('sites',[0,9,12,21,28,39,49,53,60,71,82,100,102,116,120,123,127,128,132,138,144,149]),('extra',[0,7,10,14,20,39,52,56,66]),('last',[0,11,25])]:
 rows=load(p/(fn+'-index.json'))
 for i in nums:
  k,u,v=rows[i];host=up.urlsplit(u).hostname.removeprefix('www.');assert v.startswith('https://');matches=[e for e in evs if e['venue']==k and not e.get('image')]
  if matches:
   for e in matches:m['events'].append(dict(id=e['id'],image_url=v,credit=dict(source=host,source_url=u)))
  else:m['places'].append(dict(id=k,image_url=v,author=host,license='Source',source_url=u))
import add_stop
for kind,want in [('places',{x['id'] for x in add_stop.load()[2] if not x.get('photo')}),('events',{x['id'] for x in evs if not x.get('image')})]:
 ids=[x['id'] for x in m[kind]];print(kind,len(ids),want-set(ids),set(ids)-want);assert len(ids)==len(want) and set(ids)==want
(b/'manifest.json').write_text(json.dumps(m,indent=2));shutil.copy(a/'apply.py',b)
check=(a/'check.mjs').read_text().replace('!result.src.includes(expected)','!result.src.includes(new URL(expected,url).href)').replace('throw Error(`${selector}: ${JSON.stringify(result)}`);',"{console.error('FAIL',selector,JSON.stringify(result).slice(0,120));process.exitCode=1;return;}")
(b/'check.mjs').write_text(check)
