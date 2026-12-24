import tempfile,pathlib,subprocess as s,sys,time,json,shutil
b=pathlib.Path('evidence/augusta-photos/final').resolve();f=s.check_call
with tempfile.TemporaryDirectory(dir=pathlib.Path.home()/'.hermes/cache/scratch') as d:
 r=pathlib.Path(d); f(['git','checkout-index','-a','--prefix='+d+'/']);f(['python3',b/'apply.py',d],cwd=d)
 if 'stage' in sys.argv:
  paths=['stops.js','Southeast_Trip_Map.html']+['photos/'+x['file'] for x in json.load(open(b/'manifest.json'))['places'] if x.get('file')]
  for name in paths:shutil.copy(r/name,name)
  f(['git','add',*paths]);
  for name in ['events/this_week.json','events/this_week.js']:
   shutil.copy(name,b/('draft-'+pathlib.Path(name).name));sha=s.check_output(['git','hash-object','-w',r/name],text=True).strip();f(['git','update-index','--cacheinfo','100644,'+sha+','+name])
  f(['python3',b/'apply.py','.']);sys.exit()
 p=s.Popen(['python3','-m','http.server','18941','--bind','127.0.0.1'],cwd=r,stderr=s.DEVNULL)
 try:
  time.sleep(1);q=s.run(['node',b/'check.mjs','http://127.0.0.1:18941/index.html'],capture_output=True,text=True,timeout=140);print(q.returncode,q.stdout.count('PASS'),q.stderr[:1600]);sys.exit(q.returncode)
 finally:p.terminate()
