"""Verify the standalone and embedded controls, timing and Web Audio in Chrome."""
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    for touch in (False,True):
        page=browser.new_page(has_touch=touch, viewport={'width':844,'height':390} if touch else {'width':1000,'height':800})
        page.on('pageerror',lambda e: print(e.stack))
        page.goto((root/'Jonny-Web-v3.html').resolve().as_uri())
        page.click('#play')
        page.wait_for_function('playing&&game.phase==="intro"')
        page.keyboard.press('Enter')
        page.wait_for_function('game.phase==="play"')
        print('buffer',page.evaluate('''()=>{
          const a=shotBuffer.getChannelData(0);
          window.hits=[];
          const start=AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start=function(...args){
            const b=game.bullets.at(-1);
            hits.push([due,game.jonny_x,game.jonny_y,b.x,b.y,performance.now()]);
            return start.apply(this,args)
          };
          return [audioContext.state,shotBuffer.duration,a.findIndex(x=>Math.abs(x)>.01)/shotBuffer.sampleRate]
        }'''),flush=True)
        if touch:page.tap('[data-key=KeyA]')
        else:page.keyboard.press('a')
        page.wait_for_timeout(240)
        hits=page.evaluate('hits')
        assert len(hits)==1 and hits[0][3:5]==[179,436],hits
        page.evaluate('hits.length=0')
        page.keyboard.down('a')
        page.wait_for_function('hits.length>=14',timeout=4000)
        page.keyboard.up('a')
        count=page.evaluate('hits.length')
        page.wait_for_timeout(200)
        shots=page.evaluate('hits')
        assert count==len(shots)
        assert all(abs(q[0]-p[0]-100)<.01 for p,q in zip(shots,shots[1:])),shots
        print('touch' if touch else 'desktop',len(shots),'shots, wall intervals', [round(q[5]-p[5]) for p,q in zip(shots,shots[1:])],flush=True)
        page.keyboard.press('p')
        assert page.evaluate('paused')
        page.keyboard.down('a')
        page.keyboard.up('a')
        page.keyboard.press('p')
        page.keyboard.press('m')
        page.keyboard.press('a')
        page.wait_for_timeout(250)
        assert page.evaluate('hits.length')==count
        page.keyboard.press('m')
        page.keyboard.press('Space')
        page.wait_for_timeout(120)
        page.keyboard.press('a')
        page.wait_for_timeout(150)
        assert page.evaluate('hits.at(-1)[3]===172 && hits.at(-1)[4]===Math.trunc(hits.at(-1)[2])+36')
        page.close()
    browser.close()
