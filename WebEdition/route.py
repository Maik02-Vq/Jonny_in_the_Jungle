"""Every checkpoint: it restarts in the right place, can be retried and leads to the next one. Then the saved game."""
from test import check,serve,root
from playwright.sync_api import sync_playwright
def route(p):
    p.add_script_tag(path=str(root/'bot.js'))
    points=p.evaluate('''()=>{
      pause(true);
      window.advance=(n=1)=>{for(let i=0;i<n;i++){
         now=due;step();
         if(![game.jonny_x,game.jonny_y,game.life,game.score].every(Number.isFinite))throw Error('Invalid state')
      }};
      // The game as it would be at a given point: with the weapons and the vehicles won so far.
      window.saved=id=>{const n=indicePunto(id),da=q=>n>=indicePunto(q);return{
        versione:1,id,punti:1230,pietra:da('ponte')?2:da('golem_vinto')?1:0,schianto:true,balestra:da('balestra'),barra:false,
        aliante:da('18')?{tipo:'veloce',dritta:true,stelle:2}:null,
        canoa:da('14')?{presi:[...LISTA_CANOA],qualita:1,riparata:da('canoa')}:null,
        tesori:TESORI.map(n=>game[n].map(()=>0))
      }};
      return PUNTI.map(q=>[q.id,q.scena])
    }''')
    seen=0
    for i,(id,scene) in enumerate(points):
        last=i+1==len(points)
        try:
            result=p.evaluate('''([id,scene,next])=>{
              clearKeys();riparti(saved(id));advance(30);
              const at=()=>{if(game.punto.id!==id||game.current_background!==scene||game.life!==100||game.score!==1230)throw Error('Wrong restart '+[game.punto.id,game.current_background,game.life,game.score])};
              at();
              // Game Over and TRY AGAIN. Where nothing can hurt Jonny, zero life does not end the game.
              game.life=0;for(let j=0;j<200&&!game.fine;j++)advance();
              const died=!!game.fine;
              if(died){const dead=game;advance(110);paused=false;input('Enter',true);for(let j=0;j<60&&game===dead;j++)advance();input('Enter',false);paused=true;advance(20);at()}
              // From here on only the keys: the bot must reach the next checkpoint.
              clearKeys();Object.assign(bot,{premuti:{},morti:{},memoria:{}});riparti(saved(id));
              const n=gioca(16000,()=>next&&indicePunto(game.punto.id)>=indicePunto(next));
              if(next?!playing||indicePunto(game.punto.id)<indicePunto(next):playing)throw Error('Stuck');
              return [died,n,playing&&game.life,JSON.stringify(bot.morti)]
            }''',[id,scene,None if last else points[i+1][0]])
            print(id,result,flush=True);seen+=1
        except Exception as e:print('FAILED',id,str(e)[:450],p.evaluate('playing&&[game.current_background,game.punto?.id,game.jonny_x,game.jonny_y,game.life]'),flush=True)
    assert seen==len(points)
def saving():
    """The saved game: reload and CONTINUE, broken data, a frame where the browser refuses to save, and a phone."""
    with serve() as url,sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',headless=True)
        ready=lambda f:f.wait_for_function('playing',timeout=60000)
        point="{versione:1,id:'%s',punti:%s,pietra:1,aliante:null,canoa:null,tesori:[]}"
        c=b.new_context(viewport={'width':1280,'height':860});p=c.new_page()
        p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
        p.goto(url);p.wait_for_timeout(500)
        assert p.evaluate("localStorage.length===0&&$('continua').hidden")
        p.click('#play');ready(p)
        p.evaluate('riparti(%s);salvaPartita(game.punto)'%(point%('duskar',900)))
        p.reload();p.wait_for_timeout(500)
        assert p.evaluate("!$('continua').hidden")
        p.click('#continua');ready(p);p.wait_for_timeout(300)
        r=p.evaluate('[game.punto.id,game.current_background,game.score,game.pietra]');print('continue',r,flush=True)
        assert r==['duskar',10,900,1]
        # A new game does not lose the old one until it reaches a checkpoint of its own.
        p.reload();p.wait_for_timeout(500);p.click('#play');ready(p);p.wait_for_timeout(300)
        assert p.evaluate("game.score===0&&game.current_background===0&&partita.id==='duskar'")
        # Nothing is left once the story is over.
        p.evaluate('run=(function*(){throw finished})()');p.wait_for_function('!playing')
        assert p.evaluate("localStorage.length===0&&$('continua').hidden")
        for broken in ['null','{"versione":9}','{bad','{"versione":1,"id":"zz"}']:
            p.evaluate('v=>localStorage.setItem(CHIAVE_PARTITA,v)',broken);p.reload();p.wait_for_timeout(300)
            assert p.evaluate("partita===null&&$('continua').hidden"),broken
        c.close()
        # Sandboxed frame: no storage at all, the game must still run and offer CONTINUE from memory.
        c=b.new_context(viewport={'width':1280,'height':860});p=c.new_page()
        p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
        p.route('**/frame.html',lambda r:r.fulfill(content_type='text/html',body='<iframe sandbox="allow-scripts" src="/index.html" style="width:1100px;height:800px"></iframe>'))
        p.goto(url+'frame.html');p.wait_for_timeout(1000);f=p.frames[1]
        assert f.evaluate("(()=>{try{localStorage;return false}catch{return true}})()")
        f.click('#play',force=True);ready(f)
        f.evaluate("riparti(%s);game.current_background=10"%(point%('9',7)));f.wait_for_function("partita?.id==='duskar'",timeout=10000)
        f.evaluate('run=(function*(){throw alMenu})()');f.wait_for_function("!playing&&!$('continua').hidden",timeout=10000)
        print('no storage: CONTINUE from memory',flush=True);c.close()
        # Phone: CONTINUE on the title, then TRY AGAIN and MENU on the Game Over screen, by touch.
        phone={k:v for k,v in pw.devices['iPhone 13 landscape'].items() if k!='default_browser_type'}
        c=b.new_context(**phone);p=c.new_page()
        p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
        p.goto(url);p.evaluate('salvaPartita(%s)'%(point%('duskar',900)));p.reload();p.wait_for_timeout(1500)
        p.tap('#continua');ready(p);p.wait_for_timeout(500)
        assert p.evaluate("game.punto.id==='duskar'")
        box=p.locator('#canvas').bounding_box()
        touch=lambda x:p.touchscreen.tap(box['x']+x/800*box['width'],box['y']+556/800*box['width'])
        for x in (262,538):
            p.evaluate('game.life=0');p.wait_for_function('game.fine',timeout=20000);p.wait_for_timeout(1900);touch(x)
            p.wait_for_function("!game.fine&&playing&&game.punto.id==='duskar'" if x==262 else '!playing',timeout=10000)
        print('phone: CONTINUE, TRY AGAIN, MENU',flush=True)
        b.close()
if __name__=='__main__':
    check(route)
    saving()
