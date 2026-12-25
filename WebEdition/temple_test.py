"""Exercise the temple through input after entering scene 7, in the standalone file."""
from test import root
from playwright.sync_api import sync_playwright
import sys
which=sys.argv[1] if len(sys.argv)>1 else 'v3'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    p=browser.new_page()
    p.goto((root/f'Jonny-Web-{which}.html').resolve().as_uri())
    p.click('#play')
    p.wait_for_function('playing')
    p.evaluate('''()=>{
      pause(true);$('paused').hidden=true;
      window.advance=n=>{for(let i=0;i<n;i++){now=due;step()}};
      window.temple=()=>{
       clearKeys();reset(true);advance(1);
       game.current_background=7;game.jonny_x=100;game.jonny_y=400;
       keys.ArrowRight=true;keys.KeyS=true;advance(94);keys.ArrowRight=false;
      };
      window.report=()=>[game.current_background,game.score,game.treasures4[0].collected,
        game.shake_screen,game.rocks_falling,game.falling_rocks.length,game.jonny_x,game.jonny_y];
      temple();
    }''')
    for scenario in ['walk','jump']:
        r=p.evaluate('''mode=>{
         temple();
         const before=report();
         if(mode==='jump'){keys.Space=true;advance(1);keys.Space=false}
         else keys.ArrowRight=true;
         const offsets=new Set(),draw=game.screen.blit;
         game.screen.blit=function(img,pos){
           if(img===game.background_images[7])offsets.add(String(pos));
           draw.call(this,img,pos)
         };
         advance(66);game.screen.blit=draw;
         return [before,report(),offsets.size]
        }''',scenario)
        print(which,scenario,r,flush=True)
        if which=='v3':
            assert r[0][1:6]==[0,False,False,False,0]
            if scenario=='walk':assert r[1][1:6]==r[0][1:6] and r[2]==1
            else:assert r[1][1:6]==[100,True,True,True,2] and r[2]>10
        if scenario=='jump':
            p.locator('canvas').screenshot(path=root/f'temple-{which}.png')
    if which=='v3':
        assert p.evaluate('''()=>{
          const rock=game.falling_rocks[0],start=rock.y;
          advance(5);if(rock.y!==start+10)return false;
          keys.Space=true;advance(400);
          if(game.score!==100||game.falling_rocks.includes(rock)||game.falling_rocks.length>8)return false;
          keys.Space=false;keys.ArrowRight=true;advance(120);
          if(game.shake_screen||game.rocks_falling||game.falling_rocks.length)return false;
          clearKeys();reset(true);advance(1);
          if(!Array.isArray(game.treasures)||game.treasures.length!==4)return false;
          game.jonny_x=300;keys.Space=true;advance(25);
          return game.score===50&&game.treasures[0].collected&&!game.treasures4[0].collected;
        }''')
    browser.close()
