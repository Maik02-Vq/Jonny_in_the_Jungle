"""Exercise the bat cave through input after entering scene 7, in the standalone file."""
from test import root
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    p=browser.new_page()
    p.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
    p.goto((root/'Jonny-Web-v3.html').resolve().as_uri())
    p.click('#play')
    p.wait_for_function('playing',timeout=60000)
    p.evaluate('''()=>{
      pause(true);$('paused').hidden=true;
      window.advance=n=>{for(let i=0;i<n;i++){now=due;step()}};
      window.point=(id,extra={})=>{clearKeys();riparti({versione:1,id,punti:0,pietra:1,tesori:[]});Object.assign(game,extra);advance(1)};
      window.bats=()=>game.pipistrelli.filter(p=>p.alive).length;
    }''')
    # The bats guard the idol: while they live it cannot be taken and the way out is sealed.
    print('bats',p.evaluate('''()=>{
      point('7',{life:1000});const all=bats();
      if(!all)throw Error('no bats');
      Object.assign(game,{jonny_x:380,jonny_y:300});advance(4);
      if(game.fuga||game.treasures4[0].collected)throw Error('idol taken with the bats alive');
      keys.ArrowRight=true;advance(300);
      if(game.current_background!==7||game.jonny_x>GROTTA_X+3)throw Error('left without the idol');
      return [all,game.jonny_x,game.score]
    }'''),flush=True)
    # Without the bats, jumping at the idol starts the rockfall; walking under it does not.
    print('idol',p.evaluate('''()=>{
      point('7');for(const b of game.pipistrelli)b.alive=false;advance(200);
      const before=game.score;
      keys.ArrowRight=true;while(game.jonny_x<380)advance(1);keys.ArrowRight=false;advance(5);
      if(game.fuga)throw Error('idol taken from the ground');
      keys.Space=true;advance(1);keys.Space=false;
      for(let i=0;i<60&&!game.fuga;i++)advance(1);
      if(!game.fuga||game.score!==before+100)throw Error('no rockfall');
      return [game.fuga.massi.length,game.score]
    }'''),flush=True)
    p.locator('canvas').screenshot(path=root/'temple-v3.png')
    # Walking, the rocks catch Jonny; running (two taps to the right) he gets out.
    for run in (False,True):
        r=p.evaluate('''run=>{
          point('fuga');paused=false; // while paused the keys do not count
          if(run){input('ArrowRight',true);advance(3);input('ArrowRight',false);advance(3)}
          input('ArrowRight',true);
          let falling=0;
          for(let i=0;i<2400&&!game.fine&&game.current_background===7;i++){
            advance(1);falling=Math.max(falling,game.fuga?.massi.length??0);
            if(i%60===59){events.push({type:1,key:'Enter'});}
          }
          paused=true;return [!!game.fine,game.current_background,falling,game.life]
        }''',run)
        print('run' if run else 'walk',r,flush=True)
        assert r[2]>3 and (r[1]==8 and not r[0] if run else r[0] and r[1]==7),r
    # Leaving the cave, the next scene starts still.
    assert p.evaluate("game.fuga===null&&!game.scossa&&!game.is_jumping")
    browser.close()
