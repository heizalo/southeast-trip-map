#!/usr/bin/env python3
import hashlib,json,subprocess,sys
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
out=Path(__file__).resolve().parent; root=out.parents[2]
items=json.loads((out/'manifest.json').read_text()); errors=[]
js="const fs=require('fs'),vm=require('vm'); console.log(JSON.stringify(vm.runInNewContext(fs.readFileSync('stops.js','utf8')+';STOPS').map(({id,name,photo})=>({id,name,photo}))))"
stops={x['id']:x for x in json.loads(subprocess.check_output(['node','-e',js],cwd=root,text=True))}
def fingerprint(im):
 im=ImageOps.exif_transpose(im).convert('RGB').resize((32,32)); return hashlib.sha256(im.tobytes()).hexdigest()
def dhash(im):
 im=ImageOps.exif_transpose(im).convert('L').resize((9,8)); p=list(im.getdata()); return sum((p[y*9+x]>p[y*9+x+1])<<(y*8+x) for y in range(8) for x in range(8))
existing=[]
for base in (root/'photos',root/'evidence/augusta-photos'):
 for p in base.rglob('*'):
  if not p.is_file() or out in p.parents or p.suffix.lower() not in ('.jpg','.jpeg','.png','.webp'): continue
  try:
   with Image.open(p) as im: existing.append((p,fingerprint(im),dhash(im)))
  except Exception: pass
sheet=Image.new('RGB',(1200,((len(items)+1)//2)*330),'white'); draw=ImageDraw.Draw(sheet); ids=set(); hashes=set()
for n,x in enumerate(items):
 try:
  assert all(x.get(k) for k in ('id','name','file','author','license','source_url','image_url')),'missing field'
  assert x['id'] in stops and stops[x['id']]['name']==x['name'],'stop ID/name mismatch'
  assert x['id'] not in ids,'repeated ID'; ids.add(x['id'])
  p=(out/x['file']).resolve(); assert p.parent==out and p.is_file(),'invalid path'
  with Image.open(p) as im:
   im.load(); assert im.format=='JPEG','not JPEG'; w,h=im.size; assert w>=600 and h>=300,'small image'
   fp=fingerprint(im); dh=dhash(im); assert fp not in hashes,'duplicate in batch'; hashes.add(fp)
   exact=[str(q.relative_to(root)) for q,f,d in existing if f==fp]; assert not exact,'duplicate existing: '+str(exact)
   near=sorted((bin(dh^d).count("1"),str(q.relative_to(root))) for q,f,d in existing)[:1]
   tile=ImageOps.contain(im.convert('RGB'),(580,290)); xx=(n%2)*600+(600-tile.width)//2; yy=(n//2)*330; sheet.paste(tile,(xx,yy)); draw.text(((n%2)*600+10,yy+295),x['name']+' | '+x['license'],fill='black')
   print(f"OK {x['id']}: {w}x{h}; decoded, ID/name matched, no pixel-exact duplicate; nearest dHash {near}")
 except Exception as e: errors.append(x.get('id','?')+': '+str(e))
sheet.save(out/'contact.jpg',quality=90)
print(f'{len(items)} candidates; {len(existing)} existing images compared; {len(errors)} errors. dHash is a heuristic, not proof of distinct scenes.')
for e in errors: print('ERROR',e)
sys.exit(bool(errors))
