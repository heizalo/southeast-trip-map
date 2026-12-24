#!/usr/bin/env python3
import hashlib, json, subprocess, sys, textwrap
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
out = Path(__file__).resolve().parent
root = out.parents[2]
items = json.loads((out / 'manifest.json').read_text())
js = "const fs=require('fs'),vm=require('vm');console.log(JSON.stringify(vm.runInNewContext(fs.readFileSync('stops.js','utf8')+';STOPS').filter(x=>!x.photo).map(x=>[x.id,x.name])))"
missing = dict(json.loads(subprocess.check_output(['node','-e',js],cwd=root,text=True)))
previous = {}
for p in out.parent.rglob('*'):
    if p.is_file() and out not in p.parents and p.suffix.lower() in ('.jpg','.jpeg','.png','.webp') and p.name != 'contact.jpg':
        previous[hashlib.sha256(p.read_bytes()).hexdigest()] = p
seen, ids, urls, errors = set(), set(), set(), []
sheet = Image.new('RGB',(1200,((len(items)+2)//3)*320),'white')
draw = ImageDraw.Draw(sheet)
for n, item in enumerate(items):
    try:
        for k in ('file','name','id','author','license','source_url','image_url'):
            assert item.get(k), 'missing '+k
        p = (out/item['file']).resolve()
        assert p.parent == out and p.is_file(), 'invalid file path'
        digest = hashlib.sha256(p.read_bytes()).hexdigest()
        assert digest not in seen, 'duplicate image in batch'
        assert digest not in previous, 'duplicate earlier image: '+str(previous.get(digest))
        assert item['id'] not in ids, 'duplicate ID'
        assert item['image_url'] not in urls, 'duplicate image URL'
        assert missing.get(item['id']) == item['name'], 'ID/name does not match a currently blank place'
        seen.add(digest); ids.add(item['id']); urls.add(item['image_url'])
        with Image.open(p) as im:
            im.load(); w,h=im.size
            assert w>=600 and h>=300, f'too small: {w}x{h}'
            tile=ImageOps.contain(im.convert('RGB'),(380,245))
        x=(n%3)*400; y=(n//3)*320
        sheet.paste(tile,(x+(400-tile.width)//2,y+(245-tile.height)//2))
        draw.multiline_text((x+10,y+250),'\n'.join(textwrap.wrap(item['name'],48)),fill='black',spacing=3)
        print(f"OK {item['id']}: {w}x{h}, decoded, unique, blank ID and name match")
    except Exception as exc:
        errors.append(f"{item.get('name')}: {exc}")
sheet.save(out/'contact.jpg',quality=90)
print(f'{len(items)} images; {len(errors)} errors; {len(missing)} blank places currently')
for error in errors: print('ERROR',error)
sys.exit(bool(errors))
