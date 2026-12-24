#!/usr/bin/env python3
"""Check the approved photo-only edits against the pre-task snapshots."""
import io, json, re, subprocess
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[2]
evidence = root / 'evidence/augusta-photos'
before = evidence / 'before4'
manifest = json.loads((evidence / 'manifest.json').read_text())

def stops(path):
    text = path.read_text()
    return json.loads(re.search(r'const STOPS = (\[.*?\n\]);', text, re.S).group(1))

def events(path):
    text = path.read_text()
    if path.suffix == '.js':
        assert text.startswith('const EVENTS=') and text.rstrip().endswith(';')
        text = text[len('const EVENTS='):].rstrip()[:-1]
    return json.loads(text)

old, new = stops(before / 'stops.js'), stops(root / 'stops.js')
assert len(old) == len(new)
items = {x['id']: x for x in manifest if 'id' in x}
assert len(items) == 5
changed = set()
for a, b in zip(old, new):
    assert a['id'] == b['id']
    if a['id'] in items:
        item = items[a['id']]
        assert a['name'] == item['name'] and not a.get('photo') and not a.get('photo_credit')
        credit = {k: item[k] for k in ('author', 'license', 'source_url')}
        if item.get('license_url'): credit['license_url'] = item['license_url']
        credit['modifications'] = item['modifications']
        assert b['photo'] == 'photos/' + item['file'] and b['photo_credit'] == credit
        image = root / b['photo']
        assert image.read_bytes() == (evidence / item['file']).read_bytes()
        with Image.open(image) as im:
            im.load()
            print(f"OK {a['id']}: {im.size}, decoded and matches approved file")
        b = dict(b, photo=a.get('photo'), photo_credit=a.get('photo_credit'))
        changed.add(a['id'])
    assert a == b, a['id']
assert changed == set(items)
# Outside the array, stops.js must be byte-identical.
pattern = r'const STOPS = \[.*?\n\];'
assert re.sub(pattern, 'STOPS', (before/'stops.js').read_text(), flags=re.S) == re.sub(pattern, 'STOPS', (root/'stops.js').read_text(), flags=re.S)
item = next(x for x in manifest if x.get('venue'))
for name in ('this_week.json', 'this_week.js'):
    old, new = events(before/'events'/name), events(root/'events'/name)
    assert len(old['events']) == len(new['events'])
    count = 0
    for a,b in zip(old['events'], new['events']):
        if a['id'] == '4f057330d7':
            assert a['venue'] == item['venue'] and a['venue_city'] == 'North Augusta' and a['venue_state'] == 'SC' and 'Riverside' in a['title']
            assert not a.get('image') and not a.get('image_credit')
            assert b['image'] == item['image_url']
            assert b['image_credit'] == {'source':'venue site', 'source_url':item['source_url'], 'license':item['license'], 'author':item['author']}
            b['image'], b['image_credit'] = a['image'], a['image_credit']
            count += 1
        assert a == b, a['id']
    assert count == 1
    old['events'] = new['events']
    assert old == new
    print(f'OK {name}: only Riverside event image and credit changed')
assert events(root/'events/this_week.json') == events(root/'events/this_week.js')
index = (root/'index.html').read_text()
js = (root/'stops.js').read_text().replace('</script', '<\\/script')
assert (root/'Southeast_Trip_Map.html').read_text() == index.replace('<script src="stops.js"></script>', '<script>\n'+js+'\n</script>')
print('OK single-file map matches rebuild_single output')
url = item['image_url']
raw = subprocess.check_output(['curl','-fLsS','--max-time','30',url])
with Image.open(io.BytesIO(raw)) as im:
    im.load()
    print(f'OK Southbound official hotlink loads and decodes: {im.size}')
page = subprocess.check_output(['curl','-fLsS','--max-time','30',item['source_url']], text=True)
fragment = page.split(url.replace('https:', ''), 1)[1][:1000]
assert 'north-augusta-riverside-village' in fragment
print('OK official slideshow links the image to the North Augusta Riverside branch')
print('PASS: approved changes only; existing stop and event data preserved')
