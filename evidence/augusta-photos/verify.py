#!/usr/bin/env python3
import hashlib,json,subprocess,sys
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
out=Path(__file__).resolve().parent; root=out.parent.parent
items=json.loads((out/'manifest.json').read_text())
js="const fs=require('fs'),vm=require('vm'); const s=fs.readFileSync('stops.js','utf8'); console.log(JSON.stringify(vm.runInNewContext(s+';STOPS').filter(x=>!x.photo).map(x=>x.id)))"
missing=set(json.loads(subprocess.check_output(['node','-e',js],cwd=root,text=True)))
events=json.loads((root/'events/this_week.json').read_text())['events']; venues={e['venue'] for e in events if not e.get('image')}
seen=set(); ids=set(); errors=[]
sheet=Image.new('RGB',(1200,((len(items)+2)//3)*290),'white'); draw=ImageDraw.Draw(sheet)
for n,item in enumerate(items):
 try:
  for k in ('file','name','author','license','source_url','image_url'): assert item.get(k),f'missing {k}'
  path=(out/item['file']).resolve(); assert path.parent==out and path.is_file(),'invalid path'
  digest=hashlib.sha256(path.read_bytes()).hexdigest(); assert digest not in seen,'duplicate file'; seen.add(digest)
  im=Image.open(path); im.load(); w,h=im.size; assert w>=600 and h>=300,f'too small: {w}x{h}'
  key=item.get('id') or item.get('venue'); assert key not in ids,'duplicate entry'; ids.add(key)
  assert (item.get('id') in missing if item.get('id') else item.get('venue') in venues),'not a currently missing entry'
  tile=ImageOps.contain(im.convert('RGB'),(380,245)); x=(n%3)*400+(400-tile.width)//2; y=(n//3)*290; sheet.paste(tile,(x,y)); draw.text(((n%3)*400+10,y+250),item['name'],fill='black')
  print(f"OK {item['name']}: {w}x{h}, decode, unique, missing match")
 except Exception as exc: errors.append(f"{item.get('name')}: {exc}")
sheet.save(out/'contact.jpg',quality=90)
print(f'{len(items)} images; {len(errors)} errors; {len(missing)} missing places and {len(venues)} missing venues in current data')
for e in errors: print('ERROR',e)
sys.exit(bool(errors))
