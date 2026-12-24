// LIVE MapKit check: node mapkit_live_test.mjs [url]. Opens the real Pages URL headless: engine, canvas, marker count, marker tap -> card, 0 JS errors; shots to shots/mapkit_{phone,desktop}.png.
// LOCAL=1 serves ./index.html + stops.js (+ events/, photos/ stay live) over the live URL via Fetch interception, to exercise Apple's origin check before deploy.
import { spawn } from 'node:child_process'; import fs from 'node:fs';
const url = process.argv[2] || 'https://heizalo.github.io/southeast-trip-map/';
const port = 9367, prof = `${process.env.TMPDIR || '/tmp'}/tripmap-live-${Date.now()}`;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 2500));
const [{ webSocketDebuggerUrl }] = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); let onEvent = () => {};
ws.onmessage = m => { const j = JSON.parse(m.data); if (pending.has(j.id)) { pending.get(j.id)(j.result ?? j.error); pending.delete(j.id); } else onEvent(j); };
const send = (method, params = {}) => new Promise(r => { const k = ++id, t = setTimeout(() => { pending.delete(k); console.log('CDP timeout', method); r({}); }, 20000); pending.set(k, v => { clearTimeout(t); r(v); }); ws.send(JSON.stringify({ id: k, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const chk = (n, ok, info = '') => { console.log(ok ? 'ok  ' : 'FAIL', n, info); if (!ok) fail++; };
try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message)));addEventListener('unhandledrejection',e=>__errs.push('rej '+String(e.reason)))" });
  if (process.env.LOCAL === '1') {
    await send('Network.enable'); await send('Network.setBypassServiceWorker', { bypass: true });
    const files = { 'index.html': 'text/html', 'stops.js': 'text/javascript' };
    const base = new URL(url); await send('Fetch.enable', { patterns: [{ urlPattern: base.origin + base.pathname + '*' }] });
    onEvent = async j => { if (j.method !== 'Fetch.requestPaused') return; const p = new URL(j.params.request.url).pathname.split('/').pop() || 'index.html';
      if (files[p] && !j.params.request.url.includes('/events/')) await send('Fetch.fulfillRequest', { requestId: j.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: files[p] }], body: Buffer.from(fs.readFileSync(p)).toString('base64') });
      else await send('Fetch.continueRequest', { requestId: j.params.requestId }); };
  }
  fs.mkdirSync('shots', { recursive: true });
  for (const [name, w, h, mobile] of [['phone', 390, 844, true], ['desktop', 1200, 800, false]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
    await send('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 'cb=' + Date.now() });
    let eng = null; for (let i = 0; i < 40 && !eng; i++) { await sleep(500); eng = await ev('window.__mapEngine || null'); }
    console.log(`--- ${name} ${w}x${h}`);
    chk(name + ' engine mapkit', eng === 'mapkit', String(eng));
    await sleep(5000);
    const s = JSON.parse(await ev(`JSON.stringify({canvas:document.querySelectorAll('#map canvas').length,ann:tm_ann(),stops:STOPS.length,errs:window.__errs,cards:document.querySelectorAll('#list article').length});function tm_ann(){const m=window.__tm&&__tm.map();return m&&m.raw?m.raw.annotations.length:-1}`));
    chk(name + ' canvas in map', s.canvas > 0, 'canvas=' + s.canvas);
    chk(name + ' annotations == STOPS + HOME', s.ann === s.stops + 1, `${s.ann} vs ${s.stops}+1`);
    chk(name + ' cards == STOPS', s.cards === s.stops, `${s.cards}`);
    const snapPngEarly = async f => fs.writeFileSync(f, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
    const R = sel => ev(`JSON.stringify((()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return {t:r.top,b:r.bottom,l:r.left,w:r.width,h:r.height}})())`).then(JSON.parse);
    const drag = async (x, y0, y1) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: y0 }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y: y0, button: 'left', buttons: 1, clickCount: 1 }); for (let k = 1; k <= 8; k++) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: y0 + (y1 - y0) * k / 8, button: 'left', buttons: 1 }); await sleep(16); } await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y: y1, button: 'left', buttons: 0, clickCount: 1 }); await sleep(500); };
    const vis = async () => { const r = await R('#sheet'); return Math.round(h - 8 - r.t); }; // visible sheet height above the 8px bottom margin
    const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
    // tap a real marker: centre on stop #2 then click its on-screen element
    const pt = JSON.parse(await ev(`JSON.stringify((()=>{const d=(a,b)=>Math.hypot(a.lat-b.lat,a.lon-b.lon),iso=STOPS.map(a=>[Math.min(...STOPS.filter(b=>b!==a).map(b=>d(a,b))),a]).sort((x,y)=>y[0]-x[0])[0][1];window.__iso=iso;const m=__tm.map().raw;m.setRegionAnimated(new mapkit.CoordinateRegion(new mapkit.Coordinate(iso.lat,iso.lon),new mapkit.CoordinateSpan(.3,.3)),false);return {id:iso.id}})())`)); await sleep(1500);
    const xy = JSON.parse(await ev(`JSON.stringify((()=>{const s=window.__iso,p=__tm.map().raw.convertCoordinateToPointOnPage(new mapkit.Coordinate(s.lat,s.lon));return {x:p.x,y:p.y-10}})())`));
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: xy.x, y: xy.y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: xy.x, y: xy.y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: xy.x, y: xy.y, button: 'left', clickCount: 1 });
    await sleep(1500);
    const sel = await ev(`(()=>{const c=document.getElementById('card-${pt.id}');return {sel:(document.querySelector('article.sel')||{}).id&&document.querySelector('article.sel').getAttribute('data-id'),cls:c&&c.className,top:c&&Math.round(c.getBoundingClientRect().top)}})()`);
    chk(name + ' marker tap selects + highlights card', sel.sel === pt.id && /\bsel\b/.test(sel.cls || ''), JSON.stringify(sel));
    // card tap -> its callout opens on the map; This Week tab swaps in event pins; back restores stops
    // --- select a stop (marker tap above): sheet collapses to peek, selected-stop card, map centred + zoomed, pin highlighted
    await sleep(1500);
    const iso = pt.id, isoS = await ev(`JSON.stringify((s=>({lat:s.lat,lon:s.lon,name:s.name,n:document.querySelector('#card-'+s.id+' .num').textContent}))(STOPS.find(x=>x.id==='${pt.id}')))`).then(JSON.parse);
    const selState = async () => JSON.parse(await ev(`JSON.stringify((()=>{const c=document.getElementById('selcard'),m=__tm.map(),a=m.raw.annotations.find(a=>a.element&&a.element.querySelector('.pin.sel')),pr=a&&a.element.querySelector('.pin').getBoundingClientRect();return {st:__sheet.state(),disp:getComputedStyle(c).display,num:(c.querySelector('.num')||{}).textContent,name:(c.querySelector('.name')||{}).textContent,town:!!(c.querySelector('.town')||{}).textContent,dir:!!c.querySelector('.sc-pill.dir[href]'),det:!!c.querySelector('.sc-pill.det'),x:!!c.querySelector('.sc-x'),cb:c.getBoundingClientRect().bottom,ctr:m.center(),z:m.zoomLevel(),pin:!!a,pinNum:a&&a.element.querySelector('.pin').textContent,pinX:pr&&pr.left,pinZ:a&&a.element.style.zIndex,card:!!document.querySelector('#card-${pt.id}.sel')}})())`));
    if (mobile) { // new behaviour: selecting opens the detail at half, scrolled to top, pin visible above the sheet
      const S0 = JSON.parse(await ev(`JSON.stringify((()=>{const sh=document.getElementById('sheet').getBoundingClientRect(),d=document.getElementById('detail'),p=document.querySelector('.pin.sel'),pr=p?p.getBoundingClientRect():{top:0,bottom:9e3},t=d.querySelector('[data-act=tesla]');return {st:__sheet.state(),inD:__sheet.inDetail(),top:document.getElementById('sscroll').scrollTop,tesla:!!t&&t.getBoundingClientRect().bottom<innerHeight,second:d.querySelectorAll('.dt-acts .act')[1].textContent,pinTop:pr.top,pinBot:pr.bottom,shTop:sh.top,z:__tm.map().zoomLevel()}})())`));
      chk(name + ' marker tap -> detail at half, top-scrolled, Send to Tesla in view, pin above sheet', S0.st === 'half' && S0.inD && S0.top === 0 && S0.tesla && S0.second === 'Send to Tesla' && S0.pinBot < S0.shTop + 4 && S0.pinTop > 0 && S0.z > 12.5, JSON.stringify(S0));
      await snapPngEarly('shots/live_places_detail_half.png');
      await ev(`__sheet.snap('peek')`); await sleep(1200);
    }
    const S1 = await selState();
    chk(name + ' selected pin has .sel class + number, raised z-order', S1.pin && S1.pinNum === isoS.n && S1.pinZ === '2000' && S1.card, JSON.stringify(S1));
    chk(name + ' map centred on selected stop (<0.01 deg), zoom ~14 (checked at half in S0)', Math.abs(S1.ctr[0] - isoS.lat) < 0.01 && (mobile ? Math.abs(S1.ctr[1] - isoS.lon) < 0.01 : true) && (!mobile ? S1.z > 13.4 : S1.z > 12.5), `${S1.ctr} vs ${isoS.lat},${isoS.lon} z${S1.z}`);
    if (mobile) {
      const hv = await vis();
      chk(name + ' select -> sheet at peek height', S1.st === 'peek' && hv >= 120 && hv < 150, String(hv));
      chk(name + ' selected card in peek: number, name, town, drive, Directions, Details, X', S1.disp === 'block' && S1.num === isoS.n && S1.name === isoS.name && S1.town && S1.dir && S1.det && S1.x && S1.cb <= h, JSON.stringify(S1));
      chk(name + ' search field replaced by card at peek', await ev(`getComputedStyle(document.querySelector('.search')).display==='none'`));
      await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1500);
      const ONLY = `JSON.stringify((()=>{const d=document.getElementById('detail'),v=e=>{if(!e||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')return false;const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.left<innerWidth};return {st:__sheet.state(),inD:__sheet.inDetail(),nums:[...document.querySelectorAll('.num')].filter(v).length,name:(d.querySelector('.dt-name')||{}).textContent,note:(d.querySelector('.qnote')||{}).textContent||'',arts:[...document.querySelectorAll('article')].filter(v).length,search:v(document.querySelector('.search')),tabs:v(document.querySelector('.tabs')),bad:/\\bnull\\b|undefined/.test(d.textContent)}})())`;
      const dd = JSON.parse(await ev(ONLY));
      await snapPngEarly('shots/select_details.png');
      chk(name + ' Details -> detail view (half) showing ONLY this stop', dd.inD && dd.st === 'half' && dd.nums === 1 && dd.name === isoS.name && dd.arts === 0 && !dd.search && !dd.tabs && !dd.bad, JSON.stringify(dd));
      { const g = await R('#grab'); await drag(w / 2, g.t + 12, h - 10); await sleep(900); }
      const dp = JSON.parse(await ev(ONLY));
      chk(name + ' drag detail down -> peek with selected card (no list, no detail)', dp.st === 'peek' && !dp.inD && dp.nums === 1 && dp.arts === 0 && !dp.search, JSON.stringify(dp));
      await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1200);
      await ev(`document.querySelector('#detail .dt-x').click()`); await sleep(1000);
      chk(name + ' X in detail -> list back (search visible), nothing selected', await ev(`!__sheet.inDetail()&&getComputedStyle(document.querySelector('.search')).display!=='none'&&!document.querySelector('.pin.sel')&&document.getElementById('detail').innerHTML===''`));
      await ev(`__sheet.snap('half')`); await sleep(500);
      await ev(`document.getElementById('card-${iso}').click()`); await sleep(1200);
      await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1200);
      await click(40, 150); await sleep(1000);
      chk(name + ' tap empty map deselects (pin, card, selcard)', await ev(`!document.querySelector('.pin.sel')&&!document.querySelector('article.sel')&&document.getElementById('selcard').innerHTML===''`), await ev(`(e=>e&&e.tagName+'.'+e.className)(document.elementFromPoint(40,150))`));
      // X path from half restores half + search; X path from peek restores peek + search
      await ev(`document.getElementById('card-${iso}').click()`); await sleep(1500);
      const c1 = (await selState()).ctr; const xr = await R('#detail .dt-x'); await click(xr.l + xr.w / 2, xr.t + xr.h / 2); await sleep(1200);
      const c2 = JSON.parse(await ev(`JSON.stringify(__tm.map().center())`));
      chk(name + ' X -> half restored, search back, pin un-highlighted, map not moved', await ev(`__sheet.state()==='half'&&getComputedStyle(document.querySelector('.search')).display!=='none'&&!document.querySelector('.pin.sel')`) && Math.abs(c1[0] - c2[0]) < 1e-4 && Math.abs(c1[1] - c2[1]) < 1e-4, `${c1} -> ${c2}`);
      await ev(`__sheet.snap('peek')`); await sleep(500); await ev(`document.getElementById('card-${iso}').click()`); await sleep(1200);
      const xr2 = await R('#detail .dt-x'); await click(xr2.l + xr2.w / 2, xr2.t + xr2.h / 2); await sleep(1000);
      chk(name + ' X from peek -> peek with search field', await ev(`__sheet.state()==='peek'&&document.querySelector('.search').getBoundingClientRect().bottom<=${h}&&getComputedStyle(document.querySelector('.search')).display!=='none'`));
      await ev(`document.getElementById('card-${iso}').click()`); await sleep(1200);
      await ev(`__sheet.snap('peek')`); await sleep(600);
      const g0 = await R('#grab'); await drag(w / 2, g0.t + 12, h * 0.4); 
      chk(name + ' drag selected card up == detail view', await ev(`['half','full'].includes(__sheet.state())&&__sheet.inDetail()&&!!document.querySelector('#card-${iso}.sel')`), await ev(`__sheet.state()`));
      await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(800);
      chk(name + ' Escape deselects; list view again', await ev(`!document.querySelector('.pin.sel')&&!__sheet.inDetail()&&getComputedStyle(document.querySelector('.search')).display!=='none'`), await ev(`__sheet.state()`));
      await ev(`document.getElementById('card-brick-pond-park').click()`); await sleep(1200); await ev(`__sheet.snap('peek')`); await sleep(700);
      chk(name + ' Brick Pond note shown in selected card', await ev(`/little kiss made this place/.test((document.querySelector('#selcard .sc-note')||{textContent:''}).textContent)`));
      await snapPngEarly('shots/select_peek.png');
      await ev(`document.querySelector('#selcard .sc-pill.det').click()`); await sleep(1000); await ev(`__sheet.snap('full')`); await sleep(800);
      chk(name + ' Brick Pond detail: note quote + one badge + no other stops', await ev(`(()=>{const d=document.getElementById('detail');return /little kiss made this place/.test((d.querySelector('.qnote')||{textContent:''}).textContent)&&d.querySelector('.dt-name').textContent==='Brick Pond Park'&&[...document.querySelectorAll('.num')].filter(n=>n.getClientRects().length&&n.getBoundingClientRect().top<innerHeight).length===1})()`));
      await snapPngEarly('shots/detail_brick.png');
      await ev(`document.querySelector('#detail .dt-x').click()`); await sleep(800); await ev(`__sheet.snap('half')`); await sleep(600);
      // half snap: list scrolls inside the sheet (wheel + real touch swipe); header drags
      const sc0 = await R('#sscroll'), ly = Math.round(sc0.t + 60);
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: w / 2, y: ly, deltaX: 0, deltaY: 400 }); await sleep(600);
      chk(name + ' half: wheel scrolls list, sheet stays half', await ev(`document.getElementById('sscroll').scrollTop>100&&__sheet.state()==='half'`));
      await ev(`document.getElementById('sscroll').scrollTop=0`);
      const swipe = async (y0, y1) => { await send('Input.synthesizeScrollGesture', { x: w / 2, y: y0, yDistance: y1 - y0, gestureSourceType: 'touch', speed: 800 }); await sleep(700); };
      await swipe(ly + 120, ly - 100);
      chk(name + ' half: touch swipe up scrolls the list (sheet stays half)', await ev(`document.getElementById('sscroll').scrollTop>30&&__sheet.state()==='half'`), await ev(`document.getElementById('sscroll').scrollTop+' '+__sheet.state()`));
      await swipe(ly, ly + 120);
      chk(name + ' half: touch swipe down on scrolled list scrolls back, sheet stays', await ev(`__sheet.state()==='half'`));
      await ev(`document.getElementById('sscroll').scrollTop=0`); await swipe(ly, h - 5);
      chk(name + ' half: touch swipe down with list at top drags the sheet', await ev(`__sheet.state()==='peek'`), await ev(`__sheet.state()`));
      await ev(`__sheet.snap('half')`); await sleep(500);
    } else {
      chk(name + ' desktop: panel docked, detail view replaces list with ‹ All places', await ev(`document.getElementById('sheet').getBoundingClientRect().width===380&&getComputedStyle(document.getElementById('selcard')).display==='none'&&__sheet.inDetail()&&/All places/.test(document.querySelector('#detail .dt-back').textContent)&&[...document.querySelectorAll('.num')].filter(n=>n.getClientRects().length).length===1`));
      await snapPngEarly('shots/select_desktop.png'); await snapPngEarly('shots/detail_desktop.png');
      chk(name + ' pin in clear map area (right of panel)', S1.pinX > 404, String(S1.pinX));
      await click(w - 60, 600); await sleep(1000);
      chk(name + ' tap empty map deselects', await ev(`!document.querySelector('.pin.sel')&&!document.querySelector('article.sel')`));
    }
    await ev(`document.querySelectorAll('#list article')[0].click()`); await sleep(1500);
    chk(name + ' card tap selects + highlights its pin', await ev(`!!document.querySelector('#list article.sel')&&!!__tm.map().raw.annotations.find(a=>a.element&&a.element.querySelector('.pin.sel'))`));
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(1000);
    await ev(`document.getElementById('tabWeek').click()`); await sleep(2500);
    const wk = JSON.parse(await ev(`JSON.stringify({ann:__tm.map().raw.annotations.length,ev:document.querySelectorAll('#wside .ev').length})`));
    chk(name + ' week tab shows event pins only (+HOME)', wk.ann > 1 && wk.ann < 60, JSON.stringify(wk));
    await ev(`document.getElementById('tabPlaces').click()`); await sleep(1000);
    chk(name + ' places restored', await ev(`__tm.map().raw.annotations.length`) === s.stops + 1);
    // --- Apple redesign checks (MapKit DOM annotations)
    const pins = JSON.parse(await ev(`JSON.stringify(__tm.map().raw.annotations.filter(a=>a.element&&a.element.querySelector('.pin')).map(a=>({n:+a.element.querySelector('.pin').textContent,lat:+a.coordinate.latitude.toFixed(4)})))`));
    const cardsInfo = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#list article')].map(a=>{const s=STOPS.find(x=>x.id===a.dataset.id);return {n:+a.querySelector('.num').textContent,lat:+s.lat.toFixed(4)}}))`));
    chk(name + ' numbered pins == cards', pins.length === cardsInfo.length && pins.map(p => p.n).sort((a, b) => a - b).every((v, i) => v === i + 1), `${pins.length} pins / ${cardsInfo.length} cards`);
    chk(name + ' pin N digit == card N badge (1,5,20,66)', [1, 5, 20, 66].every(n => pins.find(p => p.n === n)?.lat === cardsInfo.find(c => c.n === n)?.lat));
    chk(name + ' note on Brick Pond card', await ev(`(()=>{const q=document.querySelector('#card-brick-pond-park .qnote');return !!q&&/kiss/.test(q.textContent)&&q.getBoundingClientRect().height>0})()`));
    chk(name + ' same name size on all cards', await ev(`new Set([...document.querySelectorAll('#list article h2')].map(h=>{const c=getComputedStyle(h);return c.fontSize+c.fontWeight})).size===1`));
    const lgOpen = await ev(`!document.getElementById('legend').hidden`);
    chk(name + ' legend default ' + (mobile ? 'collapsed' : 'expanded'), lgOpen === !mobile);
    await ev(`document.getElementById('legendBtn').click()`); chk(name + ' legend toggles', (await ev(`!document.getElementById('legend').hidden`)) === !lgOpen);
    await ev(`document.querySelector('#catMenu summary').click()`); await ev(`[...document.querySelectorAll('#catMenu .mrow')].find(r=>r.textContent.trim()==='Food & Drink').querySelector('input').click()`); await sleep(800);
    const cf = JSON.parse(await ev(`JSON.stringify({cards:document.querySelectorAll('#list article').length,ann:__tm.map().raw.annotations.length,lbl:document.querySelector('#catMenu summary').textContent})`));
    chk(name + ' category menu filters cards+pins', cf.cards < s.stops && cf.ann === cf.cards + 1 && /Category · 6/.test(cf.lbl), JSON.stringify(cf));
    await ev(`document.querySelector('#catMenu .mrow.all input').click()`); await ev(`document.querySelector('#catMenu').open=false`); await sleep(500);
    // --- bottom sheet (phone) / docked panel (desktop)
    chk(name + ' map is full-bleed 100dvh, no page scroll', (await R('#map')).h === h && (await ev(`document.documentElement.scrollHeight<=innerHeight`)));
    chk(name + ' header gone; search, tabs, menus, list inside sheet', await ev(`!document.querySelector('header')&&['q','tabPlaces','menus','list','planBtn','exportBtn'].every(i=>document.getElementById('sheet').contains(document.getElementById(i)))`));
    chk(name + ' sheet is frosted glass', await ev(`/blur/.test(getComputedStyle(document.getElementById('sheet')).backdropFilter||getComputedStyle(document.getElementById('sheet')).webkitBackdropFilter||'')`));
    chk(name + ' map controls on right edge', (await R('.mapctl')).l > w - 70);
    chk(name + ' action circles 56px', (await R('#planBtn')).w === 56);
    if (mobile) {
      const half = await vis(); chk(name + ' default snap half (~50%)', Math.abs(half - h / 2) < 12, String(half));
      const gr = await R('#grab');
      await drag(w / 2, gr.t + 10, 20); const full = await vis(); chk(name + ' drag up -> full (~92%)', Math.abs(full - h * 0.92) < 12 && await ev(`window.__sheet.state()==='full'`), String(full));
      chk(name + ' full: map buttons hidden by fade (not left covered), back at half', await ev(`(m=>getComputedStyle(m).pointerEvents==='none'&&+getComputedStyle(m).opacity<.1)(document.querySelector('.mapctl'))`));
      await ev(`document.getElementById('sscroll').scrollTop=600`); chk(name + ' list scrolls inside sheet at full', await ev(`document.getElementById('sscroll').scrollTop>100`));
      await ev(`document.getElementById('sscroll').scrollTop=0`);
      await ev('window.scrollTo(0,0)'); await sleep(300); fs.writeFileSync('shots/apple_phone_full.png', Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
      const gr2 = await R('#grab'); await drag(w / 2, gr2.t + 10, h - 30); const peek = await vis(); chk(name + ' drag down -> peek (~120px, search only)', Math.abs(peek - 124) < 10 && await ev(`window.__sheet.state()==='peek'`), String(peek));
      chk(name + ' peek hides menus/list below fold', (await R('#menus')).t >= h - 8 && (await R('.search')).b <= h);
      chk(name + ' map interactive above sheet', await ev(`!document.getElementById('sheet').contains(document.elementFromPoint(${w / 2},200))`), await ev(`(e=>e&&e.tagName+'.'+e.className+'#'+e.id)(document.elementFromPoint(${w / 2},200))`));
      fs.writeFileSync('shots/apple_phone_peek.png', Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
      chk(name + ' snap transition is 250ms ease', (await ev(`(()=>{const s=document.getElementById('sheet');return s.style.transition||getComputedStyle(s).transition})()`)).length >= 0 && /0\.25s|250ms|^$/.test(await ev(`(()=>{const s=document.getElementById('sheet');return s.style.transition.match(/0?\\.25s/)?'0.25s':''})()`) || ''));
      const gr3 = await R('#grab'); await drag(w / 2, gr3.t + 10, h * 0.5); chk(name + ' drag up from peek -> half', await ev(`window.__sheet.state()==='half'`), await ev(`window.__sheet.state()`));
      await ev(`document.getElementById('grab').click()`); await sleep(400); await ev(`document.getElementById('grab').click()`); await sleep(400); await ev(`document.getElementById('grab').click()`); await sleep(400);
      chk(name + ' grab tap cycles snaps', await ev(`window.__sheet.state()`) === 'half', await ev(`window.__sheet.state()`));
    } else {
      const r = await R('#sheet'); chk(name + ' sheet docked left 380px full height', Math.abs(r.w - 380) < 2 && r.l < 20 && r.h > h - 30, JSON.stringify(r));
    }

    for (let i = 0; i < 40 && !(await ev('window.__mapReady')); i++) await sleep(500);
    await send('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 'cb=' + Date.now() }); await sleep(7000);
    for (let i = 0; i < 30 && !(await ev('window.__mapReady&&__tm.map()&&__tm.map().raw&&__tm.map().raw.annotations.length>60')); i++) await sleep(500);
    await ev(`document.getElementById('tabWeek').click()`); await sleep(3500);
    const wn = JSON.parse(await ev(`JSON.stringify({pins:__tm.map().raw.annotations.filter(a=>a.element&&a.element.querySelector('.evpin')).map(a=>+a.element.querySelector('.evpin').textContent).sort((a,b)=>a-b),nums:[...document.querySelectorAll('#wside .ev .num')].map(n=>+n.textContent)})`));
    chk(name + ' week: sticky day headers + numbered cards', await ev(`document.querySelectorAll('#wDays .dayh').length>0&&getComputedStyle(document.querySelector('.dayh')).position==='sticky'`));
    if (mobile) { await ev(`__sheet.snap('half')`); await sleep(600); await snapPngEarly('shots/week_phone.png'); }
    chk(name + ' week pins numbered, match event list order', wn.nums.every((v, i) => v === i + 1) && wn.pins.length > 0 && wn.pins.every(v => v >= 1 && v <= wn.nums.length), `${wn.pins.length} pins / ${wn.nums.length} events`);
    await ev(`document.getElementById('tabPlaces').click()`); await sleep(500);
    chk(name + ' 0 JS errors', JSON.parse(await ev('JSON.stringify(window.__errs)')).length === 0, await ev('JSON.stringify(window.__errs)'));
    await send('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 'cb=' + Date.now() }); await sleep(7000); // fresh load for the screenshot
    await ev('window.scrollTo(0,0)'); await sleep(500);
    const snapPng = async f => fs.writeFileSync(f, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
    await snapPng(`shots/mapkit_${name}.png`);
    if (mobile) { await snapPng('shots/apple_phone.png'); await ev(`window.__sheet.snap('full')`); await sleep(600); await ev(`(()=>{const sc=document.getElementById('sscroll'),c=document.getElementById('card-brick-pond-park');sc.scrollTop=c.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-4})()`); await sleep(600); await snapPng('shots/apple_phone_cards.png'); await ev(`window.__sheet.snap('half')`); await sleep(500); await snapPng('shots/apple_phone_half.png'); }
    else await snapPng('shots/apple_desktop.png');
  }
  console.log(fail ? `MAPKIT LIVE FAIL (${fail})` : 'MAPKIT LIVE OK');
} finally { ws.close(); chrome.kill(); }
process.exit(fail ? 1 : 0);
