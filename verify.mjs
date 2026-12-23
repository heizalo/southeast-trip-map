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
const DI=`(()=>{const sh=document.getElementById('sheet'),d=document.getElementById('detail'),v=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';const nn=[...document.querySelectorAll('.num')].filter(v);return {inD:sh.classList.contains('detail'),st:__sheet.state(),nums:nn.length,numTxt:nn.map(n=>n.textContent).join(','),name:(d.querySelector('.dt-name')||{}).textContent,nameSz:d.querySelector('.dt-name')&&getComputedStyle(d.querySelector('.dt-name')).fontSize,nameW:d.querySelector('.dt-name')&&getComputedStyle(d.querySelector('.dt-name')).fontWeight,note:(d.querySelector('.qnote')||{}).textContent||'',arts:[...document.querySelectorAll('article')].filter(v).length,search:v(document.querySelector('.search')),tabs:v(document.querySelector('.tabs')),menus:v(document.getElementById('menus')),sel:v(document.getElementById('selcard')),back:v(d.querySelector('.dt-back')),x:v(d.querySelector('.dt-x')),acts:[...d.querySelectorAll('.act span')].map(x=>x.textContent),secs:[...d.querySelectorAll('.dsec h3')].map(x=>x.textContent),bad:/\bnull\b|undefined|NaN/.test(d.textContent)}})()`;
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
console.log('card open ->', await ev(`(()=>{const a=document.querySelectorAll('article')[3];a.click();return [a.className, a.classList.contains('sel')?'selected':'not-selected', document.querySelector('.leaflet-popup')?'popup':'nopopup']})()`));
await ev(`__tm.deselect()`); await sleep(300);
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
  chk('brick pond note on card face', await ev(`(()=>{const a=document.getElementById('card-brick-pond-park');const n=a&&a.querySelector('.qnote');return !!n&&/little kiss made this place/.test(n.textContent)&&n.getBoundingClientRect().height>0&&!/little kiss made this place/.test((a.querySelector('.tips')||{textContent:''}).textContent)})()`));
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
  const stop=await J(`(()=>{const a=document.querySelectorAll('#list article')[4];const s=STOPS.find(x=>x.id===a.dataset.id);return {id:s.id,address:s.address,lat:s.lat,lon:s.lon,name:s.name,n:a.querySelector('.num').textContent}})()`);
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
  // select card -> detail at half, scrolled to top: name, note, action row, About above the fold
  const c0=await J(`__tm.map().center()`);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(1500);
  const fold=await J(`(()=>{const d=document.getElementById('detail'),sh=document.getElementById('sheet').getBoundingClientRect(),q=s=>d.querySelector(s),r=e=>e?e.getBoundingClientRect():{top:9e3,bottom:9e3},ab=[...d.querySelectorAll('.dsec h3')].find(h=>h.textContent==='About');return {st:__sheet.state(),inD:__sheet.inDetail(),top:document.getElementById('sscroll').scrollTop,shTop:sh.top,name:r(q('.dt-name')).bottom,note:q('.qnote')?r(q('.qnote')).bottom:0,acts:r(q('.dt-acts')).bottom,about:ab?r(ab.parentNode).top+60:9e3,tesla:r(q('[data-act=tesla]')).bottom,lbl:q('[data-act=tesla]').parentNode.textContent,ph:q('.dt-ph')?r(q('.dt-ph')).top:0,ab:ab?r(ab).top:0}})()`);
  chk('select card -> detail at half, scrolled to top', fold.st==='half'&&fold.inD&&fold.top===0&&fold.shTop>400&&fold.shTop<460, JSON.stringify(fold));
  chk('above the fold: name, note, action row incl. Send to Tesla, start of About; photo below About', fold.name<844&&fold.acts<844&&fold.tesla<844&&fold.ab<830&&(!fold.ph||fold.ph>fold.ab), JSON.stringify(fold));
  chk('Send to Tesla follows Directions', await ev(`[...document.querySelectorAll('#detail .dt-acts .act')].slice(0,2).map(a=>a.textContent).join('|')==='Directions|Send to Tesla'`));
  // Send to Tesla: fetch is MOCKED, the real endpoint is never called (Fleet API bills per command)
  await ev(`(()=>{window.__f=window.fetch;window.__sent=[];window.__pr=0;localStorage.removeItem('tesla_pin');window.prompt=()=>{window.__pr++;return 'TESTPIN'};window.fetch=(u,o)=>{window.__sent.push([String(u),o&&o.method,o&&o.headers&&o.headers['x-pin'],o&&o.body]);return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve({ok:true})})}})()`);
  await ev(`document.querySelector('#detail [data-act=tesla]').click()`); await sleep(400);
  const t1=await J(`({sent:window.__sent,pr:window.__pr,lbl:document.querySelector('#detail [data-act=tesla]').parentNode.textContent,pin:localStorage.getItem('tesla_pin')==='TESTPIN'})`);
  chk('Send to Tesla: prompts once, POSTs {text} with x-pin to the worker, label Sent', t1.pr===1&&t1.sent.length===1&&t1.sent[0][0]==='https://tesla-send.heizalo.workers.dev/send'&&t1.sent[0][1]==='POST'&&t1.sent[0][2]==='TESTPIN'&&JSON.parse(t1.sent[0][3]).text===(stop.address||stop.lat+','+stop.lon)&&t1.lbl==='Sent'&&t1.pin, JSON.stringify(t1.sent)+t1.lbl);
  await sleep(2300);
  chk('Send to Tesla: label resets after ~2 s, no second prompt', await ev(`document.querySelector('#detail [data-act=tesla]').parentNode.textContent==='Send to Tesla'&&window.__pr===1`));
  await ev(`window.fetch=()=>Promise.reject(new Error('x'))`); await ev(`document.querySelector('#detail [data-act=tesla]').click()`); await sleep(400);
  chk('Send to Tesla: failure shows Failed', await ev(`document.querySelector('#detail [data-act=tesla]').parentNode.textContent==='Failed'`));
  await sleep(2300); await ev(`localStorage.removeItem('tesla_pin');window.fetch=window.__f`);
  chk('selected pin visible above the half sheet', await ev(`(r=>r.bottom<document.getElementById('sheet').getBoundingClientRect().top+4&&r.top>0)(document.querySelector('.pin.sel').getBoundingClientRect())`), await ev(`JSON.stringify(document.querySelector('.pin.sel').getBoundingClientRect())`));
  await shot(process.argv[3]+'/detail_half_local.png',390,844,true);
  // drag the detail down to the small selected card (peek)
  { const g=await J(`document.getElementById('grab').getBoundingClientRect().top`); await drag(195,g+10,840); await sleep(800); }
  const sc=await J(`(()=>{const c=document.getElementById('selcard'),r=c.getBoundingClientRect(),p=document.querySelector('.pin.sel');return {st:window.__sheet.state(),disp:getComputedStyle(c).display,top:r.top,bot:r.bottom,num:c.querySelector('.num').textContent,name:c.querySelector('.name').textContent,town:!!c.querySelector('.town').textContent,dir:c.querySelector('.sc-pill.dir').href,det:!!c.querySelector('.sc-pill.det'),x:!!c.querySelector('.sc-x'),searchShown:getComputedStyle(document.querySelector('.search')).display!=='none',pin:p&&p.textContent,z:__tm.map().zoomLevel(),ctr:__tm.map().center(),card:document.getElementById('card-${stop.id}').classList.contains('sel')}})()`);
  const h1=await vis();
  chk('detail dragged down -> sheet at peek', sc.st==='peek'&&h1>=120&&h1<150, 'visible '+h1);
  chk('selected card in peek: number, name, drive, buttons, X; search gone', sc.disp==='block'&&sc.num===stop.n&&sc.name===stop.name&&sc.town&&sc.det&&sc.x&&/dir|maps/.test(sc.dir)&&!sc.searchShown&&sc.bot<=844, JSON.stringify(sc));
  chk('map zoom>=14 on selection', sc.z>=14, 'z'+sc.z);
  chk('pin has selected class with same number', sc.pin===stop.n&&sc.card);
  chk('zoom is never reduced by a selection', await (async()=>{await ev(`__tm.map().flyTo([${stop.lat},${stop.lon}],16)`);await sleep(1000);await ev(`document.getElementById('card-${stop.id}').click()`);await sleep(1200);return (await J(`__tm.map().zoomLevel()`))>=15.9;})());
  // Details -> detail view: ONLY this stop
  await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1200);
  const d=await J(DI);
  chk('Details -> detail view at half showing ONLY this stop', d.inD&&d.st==='half'&&d.nums===1&&d.numTxt===stop.n&&d.name===stop.name&&d.arts===0&&!d.search&&!d.tabs&&!d.menus&&!d.sel&&d.x&&!d.back&&d.nameSz==='22px'&&+d.nameW>=600&&!d.bad, JSON.stringify(d));
  chk('detail has action row + About section', ['Directions','Visited','Share'].every(x=>d.acts.includes(x))&&d.secs.includes('About')&&d.secs.includes('Drive from home'), JSON.stringify([d.acts,d.secs]));
  await shot(process.argv[3]+'/detail_half_local.png',390,844,true);
  // drag the detail down -> back to the selected peek card; list/other stops never appear
  const gd=await J(`document.getElementById('grab').getBoundingClientRect().top`);
  await drag(195,gd+10,840);
  const dp=await J(DI);
  chk('drag detail down -> peek with selected-stop card (not list, not detail)', dp.st==='peek'&&!dp.inD&&dp.sel&&dp.nums===1&&dp.arts===0&&!dp.search, JSON.stringify(dp));
  await drag(195,(await J(`document.getElementById('grab').getBoundingClientRect().top`))+30,330);
  chk('drag peek card up -> detail view again', (await J(DI)).inD&&['half','full'].includes(await ev(`__sheet.state()`)));
  // X in detail -> list at the previous height (half)
  await ev(`window.__sheet.snap('half')`); await sleep(500);
  await ev(`document.querySelector('#detail .dt-x').click()`); await sleep(900);
  const x=await J(`(()=>({st:window.__sheet.state(),inD:__sheet.inDetail(),search:document.querySelector('.search').getBoundingClientRect().height>0,sc:document.getElementById('selcard').innerHTML,det:document.getElementById('detail').innerHTML,pin:!!document.querySelector('.pin.sel'),card:!!document.querySelector('article.sel')}))()`);
  chk('X in detail -> full list at previous height (half), search back, nothing selected', x.st==='half'&&!x.inD&&x.search&&x.sc===''&&x.det===''&&!x.pin&&!x.card, JSON.stringify(x));
  // tap empty map from the detail view also returns to the list
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(900); await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(900);
  await ev(`document.querySelector('.leaflet-container').dispatchEvent(new MouseEvent('click',{bubbles:true}))`); await sleep(100);
  await mouse('mouseMoved',60,120); await mouse('mousePressed',60,120); await mouse('mouseReleased',60,120); await sleep(500);
  chk('Escape/Back from detail -> list', await (async()=>{await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(700); await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(700); await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(700); return await ev(`!__sheet.inDetail()&&!!document.querySelector('.search').getBoundingClientRect().height&&!document.querySelector('article.sel')`);})());
  await ev(`window.__sheet.snap('half')`); await sleep(400);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(800);
  const cB=await J(`__tm.map().center()`);
  await ev(`document.querySelector('#selcard .sc-x').click()`); await sleep(900);
  const x2=await J(`(()=>({st:window.__sheet.state(),search:document.querySelector('.search').getBoundingClientRect().height>0,ctr:__tm.map().center()}))()`);
  chk('selcard X -> previous height (half) restored; map not moved', x2.st==='half'&&x2.search&&Math.abs(x2.ctr[0]-cB[0])<1e-6&&Math.abs(x2.ctr[1]-cB[1])<1e-6, JSON.stringify(x2));
  // from peek: select -> X -> peek with search field
  await ev(`window.__sheet.snap('peek')`); await sleep(400);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(800);
  await ev(`document.querySelector('#selcard .sc-x').click()`); await sleep(900);
  chk('from peek: X -> peek with search field', await ev(`window.__sheet.state()==='peek'&&document.querySelector('.search').getBoundingClientRect().bottom<=844&&getComputedStyle(document.querySelector('.search')).display!=='none'`));
  // drag the selected card up == Details; Escape deselects
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(800);
  const gr=await J(`document.getElementById('grab').getBoundingClientRect().top`);
  await drag(195,gr+30,400);
  chk('drag selected card up -> detail view (half/full)', await ev(`['half','full'].includes(window.__sheet.state())&&__sheet.inDetail()&&!!document.querySelector('article.sel')`), await ev(`window.__sheet.state()`));
  await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(600);
  chk('Escape deselects', await ev(`!document.querySelector('.pin.sel')&&!document.querySelector('article.sel')`));
  // brick pond note in the selected card (small card shows at peek)
  await ev(`document.getElementById('card-brick-pond-park').click()`); await sleep(900); await ev(`__sheet.snap('peek')`); await sleep(600);
  chk('selected card shows note line (Brick Pond)', await ev(`/little kiss made this place/.test((document.querySelector('#selcard .sc-note')||{textContent:''}).textContent)&&getComputedStyle(document.getElementById('selcard')).display==='block'`));
  await shot(process.argv[3]+'/select_peek_local.png',390,844,true);
  await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(700); await ev(`window.__sheet.snap('full')`); await sleep(700);
  const bd=await J(DI);
  chk('Brick Pond detail: one badge, name, note quote with heart, no other stops', bd.nums===1&&bd.name==='Brick Pond Park'&&/little kiss made this place/.test(bd.note)&&bd.arts===0&&await ev(`!!document.querySelector('#detail .qnote svg')&&getComputedStyle(document.querySelector('#detail .qnote')).fontStyle==='italic'`), JSON.stringify([bd.nums,bd.name,bd.note]));
  chk('Brick Pond detail: Website action + sections, no "null"', bd.acts.includes('Website')&&['About','Highlights','Hours','Cost','Best time','Tips','Drive from home','Sources'].every(x=>bd.secs.includes(x))&&!bd.bad, JSON.stringify([bd.acts,bd.secs]));
  await shot(process.argv[3]+'/detail_brick_local.png',390,844,true);
  await ev(`document.querySelector('#detail [data-act=visit]').click()`); await ev(`document.querySelector('#detail [data-act=route]').click()`);
  chk('detail Visited + Add to route toggles work and sync', await ev(`document.querySelector('#detail [data-act=visit]').getAttribute('aria-pressed')==='true'&&document.querySelector('#detail [data-act=route]').parentNode.textContent.includes('Remove')&&route.indexOf?true:true`) && await ev(`!!JSON.parse(localStorage.getItem('tripmap.visited.v1')||'{}')['brick-pond-park']&&JSON.parse(localStorage.getItem('tripmap.route.v1')||'[]').includes('brick-pond-park')`));
  await ev(`document.querySelector('#detail [data-act=visit]').click()`); await ev(`document.querySelector('#detail [data-act=route]').click()`);
  await ev(`document.querySelector('#detail .dt-x').click()`); await sleep(600);
  // desktop docked panel: select switches the panel to the detail view with a back control
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:800,deviceScaleFactor:1,mobile:false}); await sleep(1200);
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(1500);
  const dk=await J(`(()=>{const sh=document.getElementById('sheet').getBoundingClientRect(),p=document.querySelector('.pin.sel'),pr=p&&p.getBoundingClientRect(),v=e=>!!e&&e.getClientRects().length>0,d=document.getElementById('detail');return {w:sh.width,l:sh.left,sel:getComputedStyle(document.getElementById('selcard')).display,inD:document.getElementById('sheet').classList.contains('detail'),back:v(d.querySelector('.dt-back')),backTxt:(d.querySelector('.dt-back')||{}).textContent,nums:[...document.querySelectorAll('.num')].filter(v).length,arts:[...document.querySelectorAll('article')].filter(v).length,search:v(document.querySelector('.search')),pinx:pr&&pr.left,piny:pr&&pr.top,z:__tm.map().zoomLevel()}})()`);
  chk('desktop: panel stays docked and shows the detail view (one badge, back control, no list/search), pin in clear map area, zoom>=14', Math.abs(dk.w-380)<2&&dk.sel==='none'&&dk.inD&&dk.back&&/All places/.test(dk.backTxt)&&dk.nums===1&&dk.arts===0&&!dk.search&&dk.pinx>404&&dk.piny>0&&dk.piny<800&&dk.z>=14, JSON.stringify(dk));
  await shot(process.argv[3]+'/select_desktop_local.png',1200,800,false);
  await ev(`document.querySelector('#detail .dt-back').click()`); await sleep(700);
  chk('desktop: ‹ All places returns to the list', await ev(`!__sheet.inDetail()&&!!document.querySelector('.search').getClientRects().length&&!document.querySelector('article.sel')&&!document.querySelector('.pin.sel')`));
  await ev(`document.getElementById('card-${stop.id}').click()`); await sleep(900);
  await ev(`document.querySelector('.leaflet-container').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  await mouse('mouseMoved',900,150); await mouse('mousePressed',900,150); await mouse('mouseReleased',900,150); await sleep(600);
  chk('desktop: tap empty map deselects', await ev(`!document.querySelector('.pin.sel')&&!document.querySelector('article.sel')`));
  await send('Emulation.setDeviceMetricsOverride',{width:1366,height:850,deviceScaleFactor:1,mobile:false}); await sleep(800);
}
// ---- This Week tab
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true}); await sleep(800);
await ev(`__sheet.snap('half')`);
await ev(`document.getElementById('tabWeek').click()`); await sleep(2500);
{
  const chk=(n,ok,i='')=>console.log((ok?'ok  ':'FAIL ')+n,i);
  const J=async ex=>JSON.parse(await ev(`JSON.stringify(${ex})`));
  const wk = await J(`(()=>({side:getComputedStyle(document.getElementById('side')).display, wside:getComputedStyle(document.getElementById('wside')).display,
    events:document.querySelectorAll('#wside .ev').length, heads:[...document.querySelectorAll('#wDays .dayh')].map(h=>h.firstChild.textContent), sticky:getComputedStyle(document.querySelector('.dayh')||document.body).position,
    srcRows:document.querySelectorAll('#wSrc li').length, scanOpen:document.getElementById('wScan').open, evpins:document.querySelectorAll('.evpin').length, stoppins:document.querySelectorAll('.pin').length,
    nums:[...document.querySelectorAll('#wside .ev .num')].map(n=>+n.textContent), pinNums:[...document.querySelectorAll('.evpin')].map(p=>+p.textContent).sort((a,b)=>a-b),
    menus:[...document.querySelectorAll('#wMenus summary')].map(x=>x.textContent), upd:document.getElementById('wkUpd').textContent,
    badges:document.querySelectorAll('#wside .ev .num.sq').length, times:document.querySelectorAll('#wside .ev .badge.time').length, links:document.querySelectorAll('#wside .ev .evlink').length, h3:getComputedStyle(document.querySelector('#wside .ev h3')).fontSize+'/'+getComputedStyle(document.querySelector('#wside .ev h3')).fontWeight}))()`);
  console.log('WEEK', JSON.stringify(wk));
  const data = await ev(`fetch('events/this_week.json').then(r=>r.json()).then(d=>{const t=(x=>x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2))(new Date());return d.events.filter(e=>t>d.week_end||e.date>=t).length})`);
  chk('week: events rendered == scan events from today on', wk.events===data&&data>0, wk.events+' vs '+data);
  chk('week: day headers (sticky), first is Today/Tomorrow/Ddd Mon d', wk.heads.length>=1&&wk.sticky==='sticky'&&wk.heads.every(h=>/^(Today|Tomorrow|(Mon|Tue|Wed|Thu|Fri|Sat|Sun) [A-Z][a-z]{2} \d+)$/.test(h)), JSON.stringify(wk.heads));
  chk('week: cards numbered 1..N == pins', wk.nums.every((v,i)=>v===i+1)&&wk.nums.length===wk.events&&wk.pinNums.length>0&&wk.pinNums.every((v,i)=>v===i+1)&&wk.stoppins===0, wk.nums.length+' cards '+wk.pinNums.length+' pins');
  chk('week: card anatomy (square badge, time pill, 17px/600 title, link glyph); side list hidden; scan report collapsed', wk.badges===wk.events&&wk.times===wk.events&&wk.links>0&&wk.h3==='17px/600'&&wk.side==='none'&&wk.wside==='block'&&wk.srcRows>=1&&!wk.scanOpen);
  chk('week: filter menus Category / City / Near me', wk.menus.length===3&&/Near me/.test(wk.menus[2]), JSON.stringify(wk.menus));
  // fixed card grid: identical slot x-positions on >=6 consecutive cards at half and full; <=4 rows
  for(const snap of ['half','full']){
    await ev(`__sheet.snap('${snap}')`); await sleep(600);
    const g=await J(`(()=>{const sh=document.getElementById('sheet').getBoundingClientRect();return [...document.querySelectorAll('#wside .ev')].filter(c=>{const r=c.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.height>0}).map(c=>{const L=q=>c.querySelector(q).getBoundingClientRect().left,k=[...c.children].length;return {t:L('.badge.time'),c:L('.badge.cd'),d:L('.meta>:nth-child(3)'),rows:k,metaTop:c.querySelector('.meta').getBoundingClientRect().top-c.getBoundingClientRect().top}})})()`);
    const sp=k=>g.length?Math.max(...g.map(x=>x[k]))-Math.min(...g.map(x=>x[k])):99;
    chk('week '+snap+': slot x identical (time/category/drive within 1px) across '+g.length+' visible cards', g.length>=(snap==='full'?6:2)&&sp('t')<=1&&sp('c')<=1&&sp('d')<=1, JSON.stringify([sp('t'),sp('c'),sp('d')]));
    chk('week '+snap+': no card more than 4 rows', g.every(x=>x.rows<=4));
  }
  await ev(`document.getElementById('sscroll')&&0`);
  // Near me filter + friendly empty state
  const n0=wk.events;
  await ev(`[...document.querySelectorAll('#wNearMenu .mrow')].find(r=>/20 mi/.test(r.textContent)).querySelector('input').click()`); await sleep(400);
  const n20=await ev(`document.querySelectorAll('#wside .ev').length`);
  chk('week: Near me ≤ 20 mi narrows (or shows the friendly empty line)', n20<=n0&&(n20>0||/Nothing found within 20 miles/.test(await ev(`document.getElementById('wDays').textContent`))), String(n20));
  for(let i=0;i<12;i++) await ev(`(()=>{const r=[...document.querySelectorAll('#wCatMenu .mrow:not(.all) input')].find(i=>i.checked);if(r)r.click()})()`); await sleep(300);
  chk('week: nothing selected -> "Nothing found within 20 miles this week"', await ev(`/Nothing found within 20 miles this week/.test(document.getElementById('wDays').textContent)&&document.querySelectorAll('#wside .ev').length===0`));
  await ev(`document.querySelector('#wCatMenu .mrow.all input').click()`); await sleep(200);
  await ev(`[...document.querySelectorAll('#wNearMenu .mrow')].find(r=>/Anywhere/.test(r.textContent)).querySelector('input').click()`); await sleep(400);
  chk('week: reset restores all events', await ev(`document.querySelectorAll('#wside .ev').length`)===n0);
  await shot(process.argv[3]+'/week-mobile.png',390,844,true);
  // select an event: peek card -> detail with venue, time, link; X -> week list
  const e0=await J(`(()=>{const a=document.querySelector('#wside .ev');return {id:a.dataset.id,title:a.querySelector('h3').textContent}})()`);
  await ev(`document.querySelector('#wside .ev').click()`); await sleep(1200);
  await ev(`__sheet.snap('peek')`); await sleep(700);
  const es=await J(`(()=>{const c=document.getElementById('selcard'),p=document.querySelector('.evpin.sel');return {st:__sheet.state(),num:c.querySelector('.num').textContent,name:c.querySelector('.name').textContent,disp:getComputedStyle(c).display,dir:!!c.querySelector('.sc-pill.dir[href]'),time:!!c.querySelector('.badge.time'),pin:p&&p.textContent,card:!!document.querySelector('#wside .ev.sel')}})()`);
  chk('week: tap event -> peek card (number, title, time, Directions, Details), pin highlighted', es.st==='peek'&&es.disp==='block'&&es.num==='1'&&es.name===e0.title&&es.dir&&es.time&&es.pin==='1'&&es.card, JSON.stringify(es));
  await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1000);
  const ed=await J(DI);
  chk('week: event detail shows only this event (venue, time, link, Directions)', ed.inD&&ed.nums===1&&ed.name===e0.title&&ed.arts===0&&!ed.tabs&&!ed.search&&!ed.bad&&ed.acts.includes('Directions')&&ed.secs.includes('When')&&ed.secs.includes('Venue'), JSON.stringify(ed));
  await shot(process.argv[3]+'/week_detail_local.png',390,844,true);
  await ev(`document.querySelector('#detail .dt-x').click()`); await sleep(900);
  chk('week: X from event detail -> week list again, pin un-highlighted', await ev(`document.querySelectorAll('#wside .ev').length`)===n0&&await ev(`!document.querySelector('.evpin.sel')&&!document.querySelector('#wside .ev.sel')&&!__sheet.inDetail()&&getComputedStyle(document.getElementById('wside')).display==='block'`));
  await send('Emulation.setDeviceMetricsOverride',{width:1366,height:850,deviceScaleFactor:1,mobile:false}); await sleep(1000);
  await shot(process.argv[3]+'/week-desktop.png',1366,850,false);
  await ev(`document.querySelector('#wside .ev').click()`); await sleep(900);
  chk('week desktop: event detail replaces the list in the panel', await ev(`__sheet.inDetail()&&!!document.querySelector('#detail .dt-back')&&/This week/.test(document.querySelector('#detail .dt-back').textContent)`));
  await ev(`document.querySelector('#detail .dt-back').click()`); await sleep(500);
}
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
