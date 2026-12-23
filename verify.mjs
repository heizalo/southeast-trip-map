import fs from 'fs';
const tabs = await (await fetch(`http://127.0.0.1:${process.env.CDP||9333}/json`)).json();
const t = tabs.find(x=>x.type==='page');
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0; const pend={}; const logs=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.id&&pend[m.id]){pend[m.id](m);delete pend[m.id];}
  if(m.method==='Runtime.exceptionThrown') logs.push('EXC '+JSON.stringify(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
  if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type)) logs.push('CONSOLE.'+m.params.type+' '+m.params.args.map(a=>a.value||a.description).join(' '));
  if(m.method==='Log.entryAdded'&&m.params.entry.level==='error') logs.push('LOG '+m.params.entry.text+' '+(m.params.entry.url||''));
};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
const ev=async ex=>{const r=await send('Runtime.evaluate',{expression:ex,returnByValue:true,awaitPromise:true});return r.result.result.value ?? r.result.exceptionDetails;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await send('Runtime.enable');await send('Log.enable');await send('Page.enable');
async function shot(path,w,h,mobile){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:mobile?2:1,mobile});
  await sleep(1500);
  const r=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path,Buffer.from(r.result.data,'base64'));
}
const url=process.argv[2];
await send('Emulation.setDeviceMetricsOverride',{width:1366,height:850,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url}); await sleep(5000);
console.log('url',url,'articles',await ev('document.querySelectorAll("article").length'));
console.log('leaflet',await ev('typeof L'),'markers',await ev('document.querySelectorAll(".pin").length'),'tiles',await ev('document.querySelectorAll(".leaflet-tile-loaded").length'));
// filter click: State Park category chip off then on
console.log('chip click ->', await ev(`(()=>{const b=[...document.querySelectorAll('#timeMenu .mrow')].find(x=>x.textContent==='Under 1 h').querySelector('input');b.click();return document.querySelectorAll('article').length})()`));
console.log('search ->', await ev(`(()=>{const q=document.getElementById('q');q.value='falls';q.dispatchEvent(new Event('input'));const n=document.querySelectorAll('article').length;return n})()`));
await ev(`(()=>{document.getElementById('q').value='';document.getElementById('q').dispatchEvent(new Event('input'));[...document.querySelectorAll('#timeMenu .mrow')][0].querySelector('input').click();})()`);
console.log('reset articles',await ev('document.querySelectorAll("article").length'));
// open a card
console.log('card open ->', await ev(`(()=>{const a=document.querySelectorAll('article')[3];a.click();return [a.className, getComputedStyle(a.querySelector('.more')).display, document.querySelector('.leaflet-popup')?'popup':'nopopup']})()`));
// visited
console.log('visited ->', await ev(`(()=>{const c=document.querySelectorAll('article')[3].querySelector('.vchk');c.click();return [document.querySelectorAll('article')[3].classList.contains('visited'), localStorage.getItem('tripmap.visited.v1')]})()`));
await ev(`document.querySelectorAll('article')[3].querySelector('.vchk').click()`);
const kml=await ev('buildKML()'); console.log('KML Placemarks',(kml.match(/<Placemark>/g)||[]).length,'Folders',(kml.match(/<Folder>/g)||[]).length);
const gpx=await ev('buildGPX()'); console.log('GPX wpt',(gpx.match(/<wpt /g)||[]).length);
console.log('dl click ->', await ev(`(()=>{document.getElementById('dlKml').click();return 'ok'})()`));
console.log('sample link', await ev(`document.querySelector('article .btn').href`), await ev(`document.querySelector('article .btn.apple').href`));
console.log('card photos', await ev('document.querySelectorAll("article .ph img").length'), 'placeholders', await ev('document.querySelectorAll("article .phold").length'));
// export area
await ev(`document.getElementById('exportBtn').click()`); console.log('export panel ->', await ev(`(()=>{const d=document.getElementById('exportBox');return [d.tagName, d.hidden, /Google Earth/.test(d.textContent)]})()`));
// plan a day
await ev(`document.getElementById('planBtn').click()`);
console.log('plan bar visible ->', await ev(`getComputedStyle(document.getElementById('planbar')).display`), 'rchk', await ev(`document.querySelectorAll('article .rchk').length`));
await ev(`document.querySelectorAll('article .rchk')[5].click(); document.querySelectorAll('article .rchk')[1].click(); document.querySelectorAll('article .rchk')[3].click();`);
console.log('plan count ->', await ev(`document.getElementById('planCount').textContent`), 'stored', await ev(`localStorage.getItem('tripmap.route.v1')`));
const ru = await ev('routeUrls()'); console.log('route google', ru.google); console.log('route apple', ru.apple);
console.log(ru.google.includes('waypoints=') && ru.google.includes('destination=') ? 'PLAN OK waypoints=' : 'FAIL no waypoints=');
await ev(`document.getElementById('aRoute').click()`);
console.log('apple list items', await ev(`document.querySelectorAll('#planApple li').length`));
await ev(`document.getElementById('planClear').click()`);
console.log('after clear', await ev(`document.getElementById('planCount').textContent`));
await ev(`document.getElementById('planBtn').click()`);
// ---- Apple redesign checks (Leaflet engine locally)
{
  const chk=(n,ok,i='')=>console.log((ok?'ok  ':'FAIL ')+n,i);
  const nb=await ev(`[...document.querySelectorAll('#list article')].map(a=>a.querySelector('.num').textContent).join(',')`);
  const N=await ev('document.querySelectorAll("#list article").length');
  chk('card badges 1..N in order', nb===Array.from({length:N},(_,i)=>i+1).join(','));
  const pins=JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.pin')].map(p=>+p.textContent).sort((a,b)=>a-b))`));
  chk('pin digits == card badges', pins.length===N && pins.every((v,i)=>v===i+1), pins.length+' pins');
  await ev(`(()=>{const x=document.getElementById('sort');x.value='name';x.dispatchEvent(new Event('change'))})()`);
  const pair=JSON.parse(await ev(`JSON.stringify((()=>{const a=document.querySelectorAll('#list article')[4];return {id:a.dataset.id,n:a.querySelector('.num').textContent}})())`));
  chk('renumber after re-sort: card 5 == pin 5', pair.n==='5' && await ev(`[...document.querySelectorAll('.pin')].filter(p=>p.textContent==='5').length===1`));
  await ev(`(()=>{const x=document.getElementById('sort');x.value='time';x.dispatchEvent(new Event('change'))})()`);
  chk('brick pond note on card face', await ev(`(()=>{const a=document.getElementById('card-brick-pond-park');const n=a&&a.querySelector('.qnote');return !!n&&/first kiss/.test(n.textContent)&&n.getBoundingClientRect().height>0&&!/first kiss/.test((a.querySelector('.tips')||{textContent:''}).textContent)})()`));
  chk('name font identical on all cards', await ev(`new Set([...document.querySelectorAll('#list article h2')].map(h=>{const c=getComputedStyle(h);return c.fontSize+c.fontWeight})).size===1`));
  chk('sheet present with grab handle + 3 snaps', await ev(`!!document.getElementById('grab')&&!!window.__sheet`));
  chk('search+tabs+menus inside sheet', await ev(`['q','tabPlaces','menus','list'].every(i=>document.getElementById('sheet').contains(document.getElementById(i)))`));
  await ev(`document.querySelector('#catMenu summary').click()`); await sleep(200);
  await ev(`[...document.querySelectorAll('#catMenu .mrow')].find(r=>r.textContent.trim()==='Food & Drink').querySelector('input').click()`);
  chk('category menu filters', await ev(`document.querySelectorAll('#list article').length`)<N && /Category · 6/.test(await ev(`document.querySelector('#catMenu summary').textContent`)), await ev(`document.querySelector('#catMenu summary').textContent`));
  await ev(`document.querySelector('#catMenu .mrow.all input').click()`);
  chk('All resets', await ev(`document.querySelectorAll('#list article').length`)===N);
  await ev(`document.getElementById('legendBtn').click()`);
  const lg1=await ev(`document.getElementById('legend').hidden`);
  await ev(`document.getElementById('legendBtn').click()`);
  chk('legend toggles', lg1!==(await ev(`document.getElementById('legend').hidden`)));
}
// ---- select-a-stop behaviour (phone, Leaflet engine locally)
{
  const chk=(n,ok,i='')=>console.log((ok?'ok  ':'FAIL ')+n,i);
  const J=async ex=>JSON.parse(await ev(`JSON.stringify(${ex})`));
  const mouse=async(type,x,y,extra={})=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,...extra});
  const drag=async(x,y0,y1)=>{await mouse('mouseMoved',x,y0);await mouse('mousePressed',x,y0);for(let k=1;k<=8;k++){await mouse('mouseMoved',x,y0+(y1-y0)*k/8);await sleep(16);}await mouse('mouseReleased',x,y1);await sleep(500);};
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true}); await sleep(1200);
  await ev(`window.__sheet.snap('half')`); await sleep(400);
  const vis=async()=>Math.round(844-8-(await J(`document.getElementById('sheet').getBoundingClientRect().top`)));
  const stop=await J(`(()=>{const a=document.querySelectorAll('#list article')[4];const s=STOPS.find(x=>x.id===a.dataset.id);return {id:s.id,lat:s.lat,lon:s.lon,name:s.name,n:a.querySelector('.num').textContent}})()`);
  // half snap: list scrolls inside the sheet; dragging a scrolled list does not move the sheet; a downward drag at top does
  chk('half: list is a scroll container', await ev(`(()=>{const c=document.getElementById('sscroll');return getComputedStyle(c).overflowY==='auto'&&c.scrollHeight>c.clientHeight+200})()`));
  const ly=Math.round(await J(`document.getElementById('sscroll').getBoundingClientRect().top`))+40;
  await mouse('mouseWheel',195,ly,{deltaX:0,deltaY:400}); await sleep(500);
  chk('half: wheel scrolls list, sheet stays half', await ev(`document.getElementById('sscroll').scrollTop>100&&window.__sheet.state()==='half'`));
  await drag(195,ly,ly+100); chk('half: drag on scrolled list does not move sheet', await ev(`window.__sheet.state()==='half'`), await ev(`window.__sheet.state()+' scrollTop='+document.getElementById('sscroll').scrollTop+' sel='+!!document.querySelector('article.sel')+' dragging='+document.getElementById('sheet').className`)+' ly='+ly);
  await ev(`document.getElementById('sscroll').scrollTop=0`); await drag(195,ly,840);
  chk('half: downward drag with list at top moves the sheet', await ev(`window.__sheet.state()==='peek'`), await ev(`window.__sheet.state()`));
  await ev(`window.__sheet.snap('full')`); await sleep(500);
  chk('full: map buttons faded out (not left covered)', await ev(`getComputedStyle(document.querySelector('.mapctl')).pointerEvents==='none'&&+getComputedStyle(document.querySelector('.mapctl')).opacity<.1`));
  await ev(`window.__sheet.snap('half')`); await sleep(500);
  chk('half: map buttons back and clickable', await ev(`getComputedStyle(document.querySelector('.mapctl')).pointerEvents!=='none'&&+getComputedStyle(document.querySelector('.mapctl')).opacity>.9`));
  // select card -> peek
  const c0=await J(`__tm.map().center()`);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(1500);
  const sc=await J(`(()=>{const c=document.getElementById('selcard'),r=c.getBoundingClientRect(),p=document.querySelector('.pin.sel');return {st:window.__sheet.state(),disp:getComputedStyle(c).display,top:r.top,bot:r.bottom,num:c.querySelector('.num').textContent,name:c.querySelector('.name').textContent,town:!!c.querySelector('.town').textContent,dir:c.querySelector('.sc-pill.dir').href,det:!!c.querySelector('.sc-pill.det'),x:!!c.querySelector('.sc-x'),searchShown:getComputedStyle(document.querySelector('.search')).display!=='none',pin:p&&p.textContent,z:__tm.map().zoomLevel(),ctr:__tm.map().center(),card:document.getElementById('card-${stop.id}').classList.contains('sel')}})()`);
  const h1=await vis();
  chk('select card -> sheet at peek', sc.st==='peek'&&h1>=120&&h1<150, 'visible '+h1);
  chk('selected card in peek: number, name, drive, buttons, X; search gone', sc.disp==='block'&&sc.num===stop.n&&sc.name===stop.name&&sc.town&&sc.det&&sc.x&&/dir|maps/.test(sc.dir)&&!sc.searchShown&&sc.bot<=844, JSON.stringify(sc));
  chk('map centred on stop (<0.01 deg) and zoom>=14', Math.abs(sc.ctr[0]-stop.lat)<.01&&Math.abs(sc.ctr[1]-stop.lon)<.01&&sc.z>=14, sc.ctr+' z'+sc.z);
  chk('pin has selected class with same number', sc.pin===stop.n&&sc.card);
  chk('zoom is never reduced by a selection', await (async()=>{await ev(`__tm.map().flyTo([${stop.lat},${stop.lon}],16)`);await sleep(1000);await ev(`document.getElementById('card-${stop.id}').click()`);await sleep(1200);return (await J(`__tm.map().zoomLevel()`))>=15.9;})());
  // Details -> half + expanded card in view
  await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1200);
  const d=await J(`(()=>{const c=document.getElementById('card-${stop.id}'),r=c.getBoundingClientRect(),s=document.getElementById('sscroll').getBoundingClientRect();return {st:window.__sheet.state(),more:getComputedStyle(c.querySelector('.more')).display,inView:r.top>=s.top-4&&r.top<s.bottom-80,pin:!!document.querySelector('.pin.sel')}})()`);
  chk('Details -> half, card expanded and scrolled into view, pin still selected', d.st==='half'&&d.more==='block'&&d.inView&&d.pin, JSON.stringify(d));
  // tap empty map deselects (sheet stays at half after Details), then X path restores the previous height
  await ev(`window.__sheet.snap('half')`);
  await ev(`document.querySelector('#selcard .sc-x')&&1`);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(800);
  const cB=await J(`__tm.map().center()`);
  await ev(`document.querySelector('#selcard .sc-x').click()`); await sleep(900);
  const x=await J(`(()=>({st:window.__sheet.state(),search:document.querySelector('.search').getBoundingClientRect().height>0,sc:document.getElementById('selcard').innerHTML,pin:!!document.querySelector('.pin.sel'),card:!!document.querySelector('article.sel'),ctr:__tm.map().center()}))()`);
  chk('X -> previous height (half) restored, search back, pin+card un-selected', x.st==='half'&&x.search&&x.sc===''&&!x.pin&&!x.card, JSON.stringify(x));
  chk('X does not move the map', Math.abs(x.ctr[0]-cB[0])<1e-6&&Math.abs(x.ctr[1]-cB[1])<1e-6);
  // from peek: select -> X -> peek with search field
  await ev(`window.__sheet.snap('peek')`); await sleep(400);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(800);
  await ev(`document.querySelector('#selcard .sc-x').click()`); await sleep(900);
  chk('from peek: X -> peek with search field', await ev(`window.__sheet.state()==='peek'&&document.querySelector('.search').getBoundingClientRect().bottom<=844&&getComputedStyle(document.querySelector('.search')).display!=='none'`));
  // drag the selected card up == Details; Escape deselects
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(800);
  const gr=await J(`document.getElementById('grab').getBoundingClientRect().top`);
  await drag(195,gr+30,400);
  chk('drag selected card up -> half with card expanded', await ev(`window.__sheet.state()==='half'&&document.getElementById('card-${stop.id}').classList.contains('sel')`), await ev(`window.__sheet.state()`));
  await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(600);
  chk('Escape deselects', await ev(`!document.querySelector('.pin.sel')&&!document.querySelector('article.sel')`));
  // brick pond note in the selected card
  await ev(`document.getElementById('card-brick-pond-park').click()`); await sleep(900);
  chk('selected card shows note line (Brick Pond)', await ev(`/first kiss/.test((document.querySelector('#selcard .sc-note')||{textContent:''}).textContent)&&getComputedStyle(document.getElementById('selcard')).display==='block'`));
  await shot(process.argv[3]+'/select_peek_local.png',390,844,true);
  await ev(`document.querySelector('#selcard .sc-x').click()`); await sleep(600);
  // desktop docked panel: select keeps panel, highlights pin, expands card
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:800,deviceScaleFactor:1,mobile:false}); await sleep(1200);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(1500);
  const dk=await J(`(()=>{const sh=document.getElementById('sheet').getBoundingClientRect(),p=document.querySelector('.pin.sel'),pr=p&&p.getBoundingClientRect();return {w:sh.width,l:sh.left,sel:getComputedStyle(document.getElementById('selcard')).display,more:getComputedStyle(document.querySelector('#card-${stop.id} .more')).display,pinx:pr&&pr.left,piny:pr&&pr.top,z:__tm.map().zoomLevel()}})()`);
  chk('desktop: panel stays docked, no selected-card, card expanded, pin selected in clear map area, zoom>=14', Math.abs(dk.w-380)<2&&dk.sel==='none'&&dk.more==='block'&&dk.pinx>404&&dk.piny>0&&dk.piny<800&&dk.z>=14, JSON.stringify(dk));
  await shot(process.argv[3]+'/select_desktop_local.png',1200,800,false);
  await ev(`document.querySelector('.leaflet-container').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  await mouse('mouseMoved',900,150); await mouse('mousePressed',900,150); await mouse('mouseReleased',900,150); await sleep(600);
  chk('desktop: tap empty map deselects', await ev(`!document.querySelector('.pin.sel')&&!document.querySelector('article.sel')`));
  await send('Emulation.setDeviceMetricsOverride',{width:1366,height:850,deviceScaleFactor:1,mobile:false}); await sleep(800);
}
// ---- This Week tab
await ev(`document.getElementById('tabWeek').click()`); await sleep(2500);
const wk = await ev(`(()=>({side:getComputedStyle(document.getElementById('side')).display, wside:getComputedStyle(document.getElementById('wside')).display,
  events:document.querySelectorAll('#wside .ev').length, days:document.querySelectorAll('#wDays .day').length, nothing:document.querySelectorAll('#wside .nothing').length,
  weekend:!!document.getElementById('wWeekend'), srcRows:document.querySelectorAll('#wSrc li').length, scanOpen:document.getElementById('wScan').open, evpins:document.querySelectorAll('.evpin').length, stoppins:document.querySelectorAll('.pin').length,
  range:document.getElementById('wkRange').textContent, upd:document.getElementById('wkUpd').textContent}))()`);
console.log('WEEK', JSON.stringify(wk));
const dataN = await ev(`fetch('events/this_week.json').then(r=>r.json()).then(d=>d.events.length)`);
console.log('week json events', dataN);
if(wk.side!=='none' || wk.wside!=='block' || wk.days!==5 || wk.srcRows<1 || wk.scanOpen || !wk.weekend || wk.events!==dataN || wk.stoppins!==0) console.log('FAIL week tab render');
await ev(`document.querySelectorAll('#wDays .ev, #wWkDays .ev')[0]?.click()`);
console.log('week nums in order', await ev(`[...document.querySelectorAll('#wside .ev .num')].map(n=>+n.textContent).join(',')===Array.from({length:document.querySelectorAll('#wside .ev').length},(_,i)=>i+1).join(',')`), 'evpin digits', await ev(`[...document.querySelectorAll('.evpin')].map(p=>+p.textContent).sort((a,b)=>a-b).length`));
console.log('week filter ->', await ev(`(()=>{[...document.querySelectorAll('#wNear .chip')].find(x=>/20 mi/.test(x.textContent)).click();const n=document.querySelectorAll('#wside .ev').length;[...document.querySelectorAll('#wNear .chip')].find(x=>x.textContent==='All').click();return [n,document.querySelectorAll('#wside .ev').length]})()`));
await shot(process.argv[3]+'/week-desktop.png',1366,850,false);
await shot(process.argv[3]+'/week-mobile.png',390,844,true);
await ev(`document.getElementById('tabPlaces').click()`); await sleep(500);
const back = await ev(`[document.querySelectorAll('#list article').length, getComputedStyle(document.getElementById('side')).display, document.querySelectorAll('.evpin').length]`);
console.log('back to places', JSON.stringify(back));
if(back[1]==='none' || back[2]!==0) console.log('FAIL places tab restore');
await ev('document.querySelectorAll("#list article")[0].click()');
await shot(process.argv[3]+'/desktop.png',1366,850,false);
await ev('document.getElementById("side").scrollTop=0');
await shot(process.argv[3]+'/mobile.png',390,844,true);
console.log('ERRORS',JSON.stringify(logs));
ws.close();process.exit(0);
