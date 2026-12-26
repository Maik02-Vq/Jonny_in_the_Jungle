from test import root
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
 p.on('pageerror',lambda e: print(e.stack))
 p.goto((root/'Jonny-Web-v3.html').resolve().as_uri())
 p.screenshot(path=root/'landscape.png')
 p.tap('#play')
 p.wait_for_function('playing',timeout=60000)
 p.wait_for_function("game.phase==='play'&&!game.arrivo",timeout=20000) # after the parachute
 p.tap('[data-key="Space"]')
 p.wait_for_timeout(180)
 print('jump',p.evaluate('[game.is_jumping,game.jonny_y,game.phase,game.life,soundBank["tema_giungla.mp3"].currentTime]'))
 assert p.evaluate('game.is_jumping')
 p.screenshot(path=root/'jump.png')
 p.tap('#pause')
 assert p.evaluate('paused')
 p.set_viewport_size({'width':390,'height':844})
 p.screenshot(path=root/'portrait.png')
 p.tap('#resume')
 assert p.evaluate('!paused')
 b.close()
