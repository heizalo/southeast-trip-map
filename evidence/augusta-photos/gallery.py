import json,concurrent.futures as cf,io,re,subprocess,sys,os
from html.parser import HTMLParser
from urllib.parse import urljoin
from PIL import Image,ImageDraw,ImageOps
class P(HTMLParser):
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=='meta' and 'image' in str(a.get('property') or a.get('name')):self.urls.insert(0,a.get('content'))
  if t=='img':self.urls.append(a.get('data-src') or a.get('src'))
def get(u):return subprocess.check_output(['curl','-fsSL','--max-time','10','--max-filesize','9000000','--proto','=https','-A','Mozilla/5.0',u],stderr=subprocess.DEVNULL)
def proc(pair):
 k,u=pair;arr=[]
 try:
  p=P();p.urls=[];p.feed(get(u).decode(errors='ignore'));seen=set()
  for v in p.urls:
   if not v or re.search('logo|icon|avatar|placeholder|data:|svg|spacer|facebook|pixel|sprite|badge|banner-ad',v,re.I):continue
   v=urljoin(u,v).replace('http://','https://');
   if v in seen:continue
   seen.add(v)
   if len(seen)>6:break
   try:
    im=Image.open(io.BytesIO(get(v)));assert im.width>=390 and im.height>=200;im.thumbnail((260,170));arr.append((k,u,v,im.convert('RGB')))
    if len(arr)==2:break
   except:pass
 except:pass
 return arr
prefix=sys.argv[1];data=json.load(open(prefix+'.json'));rows=[];seen=set()
with cf.ThreadPoolExecutor(14) as pool:
 for a in pool.map(proc,[(k,u.replace('http://','https://')) for k,us in data.items() for u in us]):
  for k,u,v,im in a:
   if v not in seen:rows.append((k,u,v,im));seen.add(v)
json.dump([r[:3] for r in rows],open(prefix+'-index.json','w'));print(len(rows),len(set(r[0] for r in rows)))
for i in range(0,len(rows),60):
 o=Image.new('RGB',(960,1100),'white');d=ImageDraw.Draw(o)
 for j,(k,u,v,im) in enumerate(rows[i:i+60]):
  x=j%6*160;y=j//6*110;o.paste(ImageOps.fit(im,(158,90)),(x,y));d.text((x,y+90),str(i+j)+' '+k[:19],fill='black')
 o.save(prefix+str(i)+'.jpg')
