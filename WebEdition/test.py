from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).parent
def check(test,channel='chrome',touch=False):
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel=channel,headless=True)
        page=b.new_page(viewport={'width':844,'height':390} if touch else {'width':1280,'height':800},has_touch=touch)
        page.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
        page.on('console',lambda msg:print(msg.type,msg.text[:450],flush=True) if msg.type in ['error','warning'] else None)
        page.goto((root/'play/index.html').resolve().as_uri())
        page.screenshot(path=root/'front.png')
        page.click('#play')
        page.wait_for_function('playing || !loading',timeout=20000)
        page.wait_for_timeout(350)
        print(page.evaluate('[playing,loading,game?.phase,now]'),flush=True)
        assert page.evaluate('playing')
        test(page)
        b.close()

def initial(p):
    p.wait_for_timeout(3250)
    p.keyboard.press('Enter')
    p.wait_for_function("game.phase==='play'",timeout=5000)
    p.screenshot(path=root/'first.png')
    p.keyboard.down('ArrowRight')
    p.keyboard.down('a')
    p.keyboard.down('s')
    for i in range(20):
        p.wait_for_timeout(500)
        print(p.evaluate('[game.current_background,game.jonny_x,game.jonny_y,game.life,game.score,playing]'),flush=True)
        if p.evaluate('!playing || game.current_background===3'):break
    p.screenshot(path=root/'house.png')
    assert p.evaluate('playing && game.current_background===3')
if __name__=='__main__':check(initial)
