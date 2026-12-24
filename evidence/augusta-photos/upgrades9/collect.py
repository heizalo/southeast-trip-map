import requests,io,json,re,html
from PIL import Image
from pathlib import Path
out=Path(__file__).resolve().parent
items=[('cloudland-canyon-state-park','Cloudland Canyon State Park','Cloudland canyon view.JPG'),('providence-canyon-state-park','Providence Canyon State Park','Providence Canyon Overlook.JPG'),('congaree-national-park','Congaree National Park','Congaree National Park South Carolina Boardwalk horizontal.JPG'),('brasstown-bald','Brasstown Bald','Brasstown Bald view looking towards Young Lick, May 2019.jpg'),('sassafras-mountain','Sassafras Mountain','View of Blue Ridge Mountains from Sassafras Mountain, Pickens County SC 20160701 1.jpg')]
s=requests.Session(); s.headers['User-Agent']='TripMapPhotoResearch/1.0 (photo selection)'
manifest=[]
for id,name,title in items:
 try:
  p={'action':'query','format':'json','titles':'File:'+title,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':1600}
  i=next(iter(s.get('https://commons.wikimedia.org/w/api.php',params=p,timeout=30).json()['query']['pages'].values()))['imageinfo'][0]; m=i['extmetadata']; clean=lambda x:html.unescape(re.sub('<[^>]*>','',x)).strip()
  r=s.get(i.get('thumburl',i['url']),timeout=60); r.raise_for_status(); im=Image.open(io.BytesIO(r.content)); im.load(); fn=id+'.jpg'; im.convert('RGB').save(out/fn,quality=92)
  row=dict(id=id,name=name,file=fn,author=clean(m.get('Artist',{}).get('value','')),license=clean(m.get('LicenseShortName',{}).get('value','')),source_url=i['descriptionurl'],image_url=i['url']); manifest.append(row); print(name,im.size,row['author'],row['license'])
 except Exception as e: print('ERROR',title,e)
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
