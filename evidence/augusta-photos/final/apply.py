#!/usr/bin/env python3
"""Apply reviewed manifest entries to empty fields in a target checkout."""
import argparse, importlib.util, json, pathlib, re, shutil
p=argparse.ArgumentParser(); p.add_argument('target',type=pathlib.Path); args=p.parse_args()
root=args.target.resolve(); here=pathlib.Path(__file__).resolve().parent
manifest=json.loads((here/'manifest.json').read_text())
path=root/'stops.js'; text=path.read_text(); m=re.search(r'const STOPS = (\[.*?\n\]);',text,re.S)
if not m: raise SystemExit('Could not locate STOPS')
stops=json.loads(m.group(1)); places={x['id']:x for x in manifest['places']}; pc=0
for s in stops:
 x=places.get(s['id'])
 if not x or s.get('photo'): continue
 if x.get('file'):
  dest=root/'photos'/x['file']; dest.parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(here/x['file'],dest); s['photo']='photos/'+x['file']
 else: s['photo']=x['image_url']
 s['photo_credit']={k:x[k] for k in ('author','license','license_url','source_url') if x.get(k)}
 if x.get('license')=='Source': s['photo_credit']={'source':x['author'],'source_url':x['source_url']}
 pc+=1
path.write_text(text[:m.start(1)]+json.dumps(stops,indent=2,ensure_ascii=False)+text[m.end(1):])
epath=root/'events/this_week.json'; data=json.loads(epath.read_text()); matches={x['id']:x for x in manifest['events']}; ec=0
for e in data['events']:
 x=matches.get(e['id'])
 if not x or e.get('image'):continue
 e['image']=x['image_url'];e['image_credit']=x['credit'];ec+=1
epath.write_text(json.dumps(data,indent=1,ensure_ascii=False)+'\n');(root/'events/this_week.js').write_text('const EVENTS='+json.dumps(data,ensure_ascii=False)+';\n')
spec=importlib.util.spec_from_file_location('target_add_stop',root/'add_stop.py'); module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);module.rebuild_single()
print(f'Applied {pc} places and {ec} events')
