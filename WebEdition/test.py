from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,threading
root=Path(__file__).parent
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
class Server(ThreadingHTTPServer):
    request_queue_size=128
@contextmanager
def serve():
    """The sound effects are fetched, so the game needs HTTP: file:// would fall back to plain audio."""
    with Server(('127.0.0.1',0),partial(Handler,directory=root/'play')) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        yield 'http://127.0.0.1:%s/'%server.server_port
        server.shutdown()
def check(test,channel='chrome',touch=False):
    with serve() as url,sync_playwright() as pw:
        b=pw.chromium.launch(channel=channel,headless=True)
        page=b.new_page(viewport={'width':844,'height':390} if touch else {'width':1280,'height':800},has_touch=touch)
        errors=[]
        page.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e.stack,flush=True)))
        page.on('console',lambda msg:print(msg.type,msg.text[:450],flush=True) if msg.type in ['error','warning'] else None)
        page.goto(url)
        page.screenshot(path=root/'front.png')
        page.click('#play')
        page.wait_for_function('playing || !loading',timeout=60000)
        page.wait_for_timeout(350)
        print(page.evaluate('[playing,loading,game?.phase,now]'),flush=True)
        assert page.evaluate('playing')
        test(page)
        b.close()
        assert not errors,errors

def initial(p):
    """The first three scenes in real time, from the keyboard."""
    p.wait_for_function("game.phase==='play'&&!game.arrivo",timeout=30000) # Jonny lands with his parachute
    p.screenshot(path=root/'first.png')
    held=None
    for i in range(300):
        id=p.evaluate('game.current_background')
        if id==3 or not p.evaluate('playing'):break
        if p.evaluate('!!game.fine'): # Game Over: try again from the last checkpoint
            p.wait_for_timeout(1300);p.keyboard.press('Enter');p.wait_for_timeout(400)
        if id==2 and p.evaluate('!!game.agguato&&!game.agguato.vinto'): # the ambush: walk up to the soldiers, turn to the one leaning out, shoot
            if held:p.keyboard.up(held);held=None
            want=p.evaluate('''()=>{const j=game.sentiero,a=game.agguato,meta=a.coppia?430:558,s=a.soldati.find(s=>s.vita>0&&s.fuoriU>.5&&s.coppia===a.coppia);
             return abs(j.p-meta)>14?[j.p>meta?'ArrowUp':'ArrowDown',min(250,abs(j.p-meta)*8)]:s?[s.fuori<j.x?'ArrowLeft':'ArrowRight',60]:null}''')
            if want:p.keyboard.press(want[0],delay=want[1])
            p.keyboard.press('a',delay=40);p.wait_for_timeout(120)
            continue
        want='ArrowUp' if id==2 else 'ArrowRight'
        if want!=held or not p.evaluate('k=>!!keys[k]',want): # the game releases the keys between scenes
            if held:p.keyboard.up(held)
            p.keyboard.down(want);held=want
        if id==2: # the key held from the scene before may have pushed him away from the door: steer back
            off=p.evaluate('game.sentiero?game.sentiero.x-PORTA.x:0')
            if abs(off)>15:p.keyboard.press('ArrowLeft' if off>0 else 'ArrowRight',delay=120)
        p.keyboard.press('a');p.keyboard.press('s')
        if id==0 and p.evaluate('game.snake.x-game.jonny_x>0&&game.snake.x-game.jonny_x<130'):p.keyboard.press('Space')
        p.wait_for_timeout(250)
        if i%8==0:print(p.evaluate('[game.current_background,game.jonny_x,game.jonny_y,game.life,game.score,playing]'),flush=True)
    p.screenshot(path=root/'house.png')
    assert p.evaluate('playing && game.current_background===3')
if __name__=='__main__':check(initial)
