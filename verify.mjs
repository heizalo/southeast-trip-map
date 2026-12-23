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
console.log('export details ->', await ev(`(()=>{const d=document.getElementById('exportBox');return [d.tagName, d.open, /Google Earth/.test(d.textContent)]})()`));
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
  await ev(`document.getElementById('hdrToggle').click()`); await sleep(600);
  chk('header collapses to 44px bar', await ev(`Math.round(document.getElementById('top').getBoundingClientRect().height)<=46`), await ev(`document.getElementById('top').getBoundingClientRect().height`));
  chk('collapsed state stored', await ev(`localStorage.getItem('tripmap.headerCollapsed')`)==='1');
  await ev(`document.getElementById('hdrToggle').click()`); await sleep(600);
  chk('header expands, stored 0', await ev(`document.getElementById('top').getBoundingClientRect().height>100 && localStorage.getItem('tripmap.headerCollapsed')==='0'`));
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
