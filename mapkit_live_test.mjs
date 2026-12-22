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
    // tap a real marker: centre on stop #2 then click its on-screen element
    const pt = JSON.parse(await ev(`JSON.stringify((()=>{const d=(a,b)=>Math.hypot(a.lat-b.lat,a.lon-b.lon),iso=STOPS.map(a=>[Math.min(...STOPS.filter(b=>b!==a).map(b=>d(a,b))),a]).sort((x,y)=>y[0]-x[0])[0][1];window.__iso=iso;const m=__tm.map().raw;m.setRegionAnimated(new mapkit.CoordinateRegion(new mapkit.Coordinate(iso.lat,iso.lon),new mapkit.CoordinateSpan(.3,.3)),false);return {id:iso.id}})())`)); await sleep(1500);
    const xy = JSON.parse(await ev(`JSON.stringify((()=>{const s=window.__iso,p=__tm.map().raw.convertCoordinateToPointOnPage(new mapkit.Coordinate(s.lat,s.lon));return {x:p.x,y:p.y-10}})())`));
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: xy.x, y: xy.y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: xy.x, y: xy.y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: xy.x, y: xy.y, button: 'left', clickCount: 1 });
    await sleep(1500);
    const sel = await ev(`(()=>{const c=document.getElementById('card-${pt.id}');return {sel:(document.querySelector('article.sel')||{}).id&&document.querySelector('article.sel').getAttribute('data-id'),cls:c&&c.className,top:c&&Math.round(c.getBoundingClientRect().top)}})()`);
    chk(name + ' marker tap selects + highlights card', sel.sel === pt.id && /\bsel\b/.test(sel.cls || ''), JSON.stringify(sel));
    // card tap -> its callout opens on the map; This Week tab swaps in event pins; back restores stops
    await ev(`document.querySelectorAll('#list article')[0].click()`); await sleep(1500);
    chk(name + ' card tap selects marker', await ev(`__tm.map().raw.selectedAnnotation!=null`));
    await ev(`document.getElementById('tabWeek').click()`); await sleep(2500);
    const wk = JSON.parse(await ev(`JSON.stringify({ann:__tm.map().raw.annotations.length,ev:document.querySelectorAll('#wside .ev').length})`));
    chk(name + ' week tab shows event pins only (+HOME)', wk.ann > 1 && wk.ann < 60, JSON.stringify(wk));
    await ev(`document.getElementById('tabPlaces').click()`); await sleep(1000);
    chk(name + ' places restored', await ev(`__tm.map().raw.annotations.length`) === s.stops + 1);
    chk(name + ' 0 JS errors', JSON.parse(await ev('JSON.stringify(window.__errs)')).length === 0, await ev('JSON.stringify(window.__errs)'));
    await send('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 'cb=' + Date.now() }); await sleep(7000); // fresh load for the screenshot
    await ev('window.scrollTo(0,0)'); await sleep(500);
    fs.writeFileSync(`shots/mapkit_${name}.png`, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
  }
  console.log(fail ? `MAPKIT LIVE FAIL (${fail})` : 'MAPKIT LIVE OK');
} finally { ws.close(); chrome.kill(); }
process.exit(fail ? 1 : 0);
