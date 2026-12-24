import json, re, html, io
from pathlib import Path
import requests
from PIL import Image
out=Path(__file__).resolve().parent
s=requests.Session(); s.headers['User-Agent']='TripMapPhotoResearch/1.0 (local photo research)'
items=[('congaree-national-park','Congaree National Park','Congaree boardwalk.JPG'),('beaufort-waterfront','Beaufort waterfront','Downtown Beaufort.JPG'),('phinizy-swamp-nature-park','Phinizy Swamp Nature Park','Constructed Wetland Trail, Phinizy Swamp Nature Park.jpg'),('bell-mountain','Bell Mountain','Bell Mountain viewed from Brasstown Bald, September 2015.jpg'),('jumping-off-rock-overlook','Jumping Off Rock Overlook','A picture I took at Jumping Off Rock, SC.jpg')]
manifest=[]
for id,name,title in items:
 r=s.get('https://commons.wikimedia.org/w/api.php',params={'action':'query','titles':'File:'+title,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':1200,'format':'json'},timeout=25);r.raise_for_status();p=next(iter(r.json()['query']['pages'].values()));i=p['imageinfo'][0];m=i['extmetadata']; url=i['thumburl']; data=s.get(url,timeout=30);data.raise_for_status(); image=Image.open(io.BytesIO(data.content));image.load(); image.convert('RGB').save(out/(id+'.jpg'),quality=92)
 clean=lambda x: html.unescape(re.sub('<[^>]+>','',x)).strip()
 manifest.append(dict(file=id+'.jpg',name=name,id=id,author=clean(m['Artist']['value']),license=m['LicenseShortName']['value'],license_url=m.get('LicenseUrl',{}).get('value'),source_url=i['descriptionurl'],image_url=url,modifications='Resized by Wikimedia; re-encoded as JPEG'))
 print(name, image.size,manifest[-1]['author'],manifest[-1]['license'])
url='https://cdn.spotapps.co/spothopper/image/fetch/f_auto,q_auto:best,c_fit,h_1200/http://static.spotapps.co/spots/03/2baf811048401c8224998b78326008/:original'
r=s.get(url,timeout=30);r.raise_for_status();im=Image.open(io.BytesIO(r.content));im.load();im.convert('RGB').save(out/'southbound-smokehouse-preview.jpg',quality=92)
manifest.append(dict(file='southbound-smokehouse-preview.jpg',name='Southbound Smokehouse',venue='Southbound Smokehouse',author='Southbound Smokehouse (photographer not specified)',license='Not specified; official-site hotlink only; local copy for preview',source_url='https://southboundsmokehouse.com/',image_url=url))
print('Southbound Smokehouse',im.size)
(out/'manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
