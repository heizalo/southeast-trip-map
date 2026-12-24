import {spawn} from 'node:child_process';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const url=process.argv[2];
if(!url || !/^https?:\/\//.test(url)) throw Error('Usage: node check.mjs http(s)://.../index.html');
const out=path.dirname(fileURLToPath(import.meta.url));
const profile=await mkdtemp(path.join(os.tmpdir(),'tripmap-qa5-'));
const chrome=spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',[
  '--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
  '--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'
],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try {
  let port;
  for(let i=0;i<100;i++){try {port=(await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]; break;} catch {await sleep(100);}}
  if(!port) throw Error('Chrome did not start');
  const tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  let id=0; const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id && pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id:n,method,params}));});
  const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails) throw Error(r.exceptionDetails.text);return r.result.value;};
  await send('Page.enable'); await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['*tesla.com/*','*tesla.services/*']});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  if(process.env.WEEK_START) await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.Date=class extends Date {constructor(...a){super(...(a.length?a:['2026-12-21T12:00:00-05:00']))}}`});
  await send('Page.navigate',{url});
  for(let i=0;i<100 && !await ev('!!document.querySelector("#list article")');i++) await sleep(100);
  const manifest=JSON.parse(await readFile(path.join(out,'manifest.json'),'utf8'));
  const ids=manifest.places;
  if (!ids.length || !manifest.events.length) throw Error('Manifest needs reviewed place and event entries before full card validation');
  async function inspect(selector, expected){
    const result=await ev(`(async()=>{const card=document.querySelector(${JSON.stringify(selector)});if(!card)return {error:'card missing'};card.scrollIntoView({block:'center'});const img=card.querySelector('.ph img');if(!img)return {error:'image missing'};img.loading='eager';try{await img.decode()}catch(e){return {error:'decode failed',src:img.currentSrc}};const r=img.getBoundingClientRect(),s=getComputedStyle(img);return {src:img.currentSrc,decoded:img.naturalWidth>0&&img.naturalHeight>0,displayed:r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&!img.closest('[hidden]'),credit:card.querySelector('.cr')?.innerText||'',width:img.naturalWidth,height:img.naturalHeight}})()`);
    if(!result.decoded || !result.displayed || !result.src.includes(new URL(expected,url).href) || !result.credit) {console.error('FAIL',selector,JSON.stringify(result).slice(0,120));process.exitCode=1;return;}
    console.log('PASS',selector,JSON.stringify(result));
  }
  await sleep(3500); await ev(`__sheet.snap('full')`); await sleep(600);
  for(const item of ids) await inspect(`#card-${item.id}`,item.file ? `photos/${item.file}` : item.image_url);
  await ev(`document.getElementById('tabWeek').click()`);
  for(let i=0;i<100 && !await ev('!!document.querySelector("#wDays article.ev")');i++) await sleep(100);
  for(const item of manifest.events) await inspect(`#ev-${item.id}`,item.image_url);
  await sleep(400);
  const screenshot=await send('Page.captureScreenshot',{format:'png'});
  const shot=path.join(out,'phone.png');
  await writeFile(shot,Buffer.from(screenshot.data,'base64'));
  console.log('Screenshot:',shot);
} finally {
  if(ws) ws.close();
  chrome.kill();
  await new Promise(resolve=>{if(chrome.exitCode!==null || chrome.signalCode!==null) resolve(); else {chrome.once('exit',resolve); setTimeout(resolve,3000).unref();}});
  await rm(profile,{recursive:true,force:true});
}
