"""Exercise the actual ZIP over loopback using only game inputs at a synthetic clock."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import zipfile,threading,mimetypes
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
 page.on('pageerror',lambda e: print(e.stack))
 page.on('response',lambda res: print(res.url,res.status) if res.status!=200 else None)
 page.on('console',lambda msg:print(msg.text[:240],flush=True) if msg.type=='error' else None)
 page.goto('http://127.0.0.1:%s/host.html'%server.server_port)
 p=page.frames[1]
 p.click('#play')
 p.wait_for_function('playing || !loading',timeout=60000)
 assert p.evaluate('playing'),p.evaluate('message.textContent')
 p.wait_for_timeout(200)
 page.keyboard.press('Enter')
 p.wait_for_function("game.phase==='play'")
 page.keyboard.press('a')
 p.wait_for_function('game.bullets.length===1')
 print('iframe, first shot',p.evaluate('[audioContext.state, game.bullets.length, document.documentElement.scrollHeight]'),flush=True)
 result=p.evaluate('''()=>{
 pause(true);
 let track=[],old=-1,n=0,quake=false;
 const attempt=game;
 for(let i=0;i<18000&&playing&&game===attempt;i++){
  const g=game,id=g.current_background,x=g.jonny_x,y=g.jonny_y;
  if(id!==old){track.push([id,Math.round(g.life),i]);old=id;n=0}
  if(n++>3200)break;
  clearKeys();const k=keys;
  const to=target=>{if(x<target-2)k.ArrowRight=true;if(x>target+2)k.ArrowLeft=true};
  if(n%12===1){events.push({type:1,key:'Enter'});k.Enter=true}
  if(id<4){k.ArrowRight=true;k.KeyA=true;k.KeyS=true}
  if(id===4){
    const enemy=g.duello_indiano1;
    k.KeyA=true;k.ArrowRight=!enemy.alive;
    if(enemy.alive){
      k.Space=abs(enemy.x-x)<100&&(enemy.x-x)*enemy.direction<0;
      if(g.is_jumping){k.ArrowRight=enemy.direction<0;k.ArrowLeft=enemy.direction>0}
    }
  }
  if(id===5){k.KeyA=true;if(!g.golem_data.alive)k.ArrowRight=true;else to(15)}
  if(id===6){to(550);k.Space=x>=547}
  if(id===7){
   k.KeyS=true;k.ArrowRight=true;k.Space=x>=340&&x<350;
   if(g.treasures4[0].collected&&g.shake_screen&&g.falling_rocks.length>=2)quake=true
  }
  if(id===8&&g.letters){
   if(g.light_active)to(390);
   else if(!g.is_jumping){
    let target=g.letter_positions[g.letters.indexOf('SUN'[g.collected_letters.length])]?.[0];
    if(target!=null){to(target);if(abs(target-x)<3)k.Space=true}
   }
  }
  if(id===10){k.KeyA=true;k.ArrowRight=g.boss_state==='completed';k.Space=g.boss_state==='attack'&&g.boss_fermo_x-x<175&&g.boss_fermo_x>x}
  if(id===11){if(!g.indiano_interacted)to(565);else{to(375);k.Space=abs(x-375)<3&&!g.teletrasporto_attivo}}
  if(id===12){if(g.jana_interacted)k.ArrowRight=true;else to(450)}
  if(id===13){k.ArrowRight=true;k.Space=x>150}
  if(id>=14&&id<=16)k.ArrowRight=true;
  if(id===17){if(g.mostro_volante_attivo){to(60);k.KeyA=true;k.Space=g.mostro_volante_x-x<175&&g.mostro_volante_x>x}else to(375)}
  if(id>=18&&id<=21){k.ArrowRight=true;k.KeyA=true}
  if(id===22){k.KeyA=true;to(g.boss_karu.treasure_spawned?575:104);k.ArrowUp=y>233;k.ArrowDown=y<225}
  if(id===23)k.ArrowRight=true;
  now=due;step();
 }
 return {track,playing,quake,restarted:game!==attempt,x:game.jonny_x,y:game.jonny_y,life:game.life,word:game.collected_letters,monster:game.mostro_volante_vita,karu:game.boss_karu?.life}
 }''')
 print(result,flush=True)
 b.close()
 server.shutdown()
 assert [row[0] for row in result['track']]==list(range(24)) and not result['playing'] and result['karu']==0 and result['quake']
