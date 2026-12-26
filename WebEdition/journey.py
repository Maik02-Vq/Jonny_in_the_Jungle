"""Play the actual ZIP over loopback from the first scene to the credits, using only game inputs at a synthetic clock."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import zipfile,threading,mimetypes,os
from test import root
from playwright.sync_api import sync_playwright
class Server(ThreadingHTTPServer):
 request_queue_size=64
class Handler(BaseHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def log_message(self,*a):pass
 def do_GET(self):
  name=self.path[1:] or 'index.html'
  if name not in data:
   print('Not found',name,flush=True)
   self.send_error(404);return
  self.send_response(200)
  self.send_header('Content-Type',mimetypes.guess_type(name)[0] or 'application/octet-stream')
  self.send_header('Content-Length',str(len(data[name])))
  self.end_headers();self.wfile.write(data[name])
with zipfile.ZipFile(root/'Jonny-Web-v3.zip') as archive:data={k:archive.read(k) for k in archive.namelist()}
data['host.html']=b'<link rel="icon" href="data:,"><iframe src="index.html" width="840" height="730" allowfullscreen></iframe>'
with Server(('127.0.0.1',0),Handler) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(channel='chrome',headless=True)
 page=b.new_page()
 # The game is random: a fixed seed makes the scripted run repeatable. JOURNEY_SEED overrides it.
 seed=int(os.environ.get('JOURNEY_SEED','1'))
 page.add_init_script('''(()=>{let s=%d>>>0;Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}})()'''%seed)
 print('seed',seed,flush=True)
 page.on('pageerror',lambda e: print(e.stack))
 page.on('response',lambda res: print(res.url,res.status) if res.status!=200 else None)
 page.on('console',lambda msg:print(msg.text[:240],flush=True) if msg.type=='error' else None)
 page.goto('http://127.0.0.1:%s/host.html'%server.server_port)
 p=page.frames[1]
 p.click('#play')
 p.wait_for_function('playing || !loading',timeout=60000)
 assert p.evaluate('playing'),p.evaluate('message.textContent')
 p.wait_for_function("game.phase==='play'&&!game.arrivo",timeout=30000) # after the parachute
 page.keyboard.press('a')
 p.wait_for_function('game.bullets.length===1')
 print('iframe, first shot',p.evaluate('[audioContext.state, game.bullets.length, document.documentElement.scrollHeight]'),flush=True)
 p.add_script_tag(path=str(root/'bot.js')) # the player: see bot.js
 result=p.evaluate('''()=>{
 pause(true);
 const scenes=[],points=[];let frames=0;
 // A death goes through Game Over and TRY AGAIN, as for a player: more than 40 means it is stuck.
 frames=gioca(90000,()=>{
  const id=game.current_background,point=game.punto?.id;
  if(scenes.at(-1)!==id&&!scenes.includes(id))scenes.push(id);
  if(point&&!points.includes(point))points.push(point);
  return Object.values(bot.morti).reduce((a,b)=>a+b,0)>40
 });
 return {scenes,points,all:PUNTI.map(p=>p.id),frames,playing,deaths:bot.morti,score:game.score,karu:game.boss_karu.life,saved:partita}
 }''')
 print(result,flush=True)
 b.close()
 server.shutdown()
 assert result['scenes']==list(range(24)) and result['points']==result['all']
 assert not result['playing'] and result['karu']==0 and result['saved'] is None
