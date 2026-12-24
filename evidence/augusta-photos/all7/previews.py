import json, pathlib, requests, concurrent.futures, io, hashlib
from PIL import Image, ImageOps, ImageDraw
P=pathlib.Path(__file__).resolve().parent; gaps=json.loads((P/'gaps.json').read_text()); ids={k:{x['id'] for x in gaps[k]} for k in gaps}; rows=json.loads((P/'source_pass.json').read_text()); jobs=[]
for r in rows:
 if r['id'] in ids[r['kind']]:
  for u in r['images'][:3]: jobs.append((r['kind'],r['id'],r['page'],u))
def get(j):
 try:
  r=requests.get(j[3],timeout=12,headers={'User-Agent':'Mozilla/5.0'}); r.raise_for_status(); im=Image.open(io.BytesIO(r.content)); im.load()
  if im.width<250 or im.height<140:return None
  f='preview-'+hashlib.sha1(j[3].encode()).hexdigest()[:12]+'.jpg'; im.thumbnail((600,450)); im.convert('RGB').save(P/f,quality=80)
  return dict(kind=j[0],id=j[1],source_url=j[2],image_url=j[3],file=f,width=im.width,height=im.height)
 except Exception:return None
with concurrent.futures.ThreadPoolExecutor(max_workers=20) as pool: results=[x for x in pool.map(get,jobs) if x]
(P/'previews.json').write_text(json.dumps(results,indent=2)+'\n')
for kind in ids:
 rr=[x for x in results if x['kind']==kind]; w=1000; cellw=250; cellh=180; out=Image.new('RGB',(w,max(1,(len(rr)+3)//4)*cellh),'white');d=ImageDraw.Draw(out)
 for i,x in enumerate(rr):
  x0=(i%4)*cellw;y=(i//4)*cellh;im=Image.open(P/x['file']);out.paste(ImageOps.fit(im,(240,140)),(x0,y));d.text((x0,y+142),x['id'][:37],fill='black');d.text((x0,y+158),x['file'][8:20],fill='black')
 out.save(P/(kind+'-candidates.jpg'),quality=75)
print('previews',len(results),'places',sum(x['kind']=='places' for x in results),'events',sum(x['kind']=='events' for x in results))
