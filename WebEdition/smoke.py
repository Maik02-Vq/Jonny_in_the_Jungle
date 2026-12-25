from test import check,root
import sys
def smoke(p):
    p.keyboard.press('p')
    assert p.evaluate('paused')
    p.keyboard.press('p')
    p.keyboard.press('m')
    assert p.evaluate('muted')
    p.keyboard.press('f')
    p.wait_for_function('document.fullscreenElement!==null',timeout=2000)
    p.keyboard.press('f')
    p.wait_for_timeout(200)
    print(p.evaluate('''()=>{
      pause(true);
      window.advance=(n)=>{for(let i=0;i<n;i++){now=due;step()}};
      window.scene=(id,setup={})=>{
        clearKeys();reset(true);advance(1);Object.assign(game,{current_background:id,life:1000,jonny_x:120,jonny_y:400},setup)
      };
      return [Object.keys(images).length,Object.keys(soundBank).length,soundBank['tema_giungla.mp3'].readyState]
    }'''))
    fails=[]
    for i in range(24):
        try:
            print(i,p.evaluate('''id=>{
                scene(id);
                advance(8);
                const start=game.current_background;
                Object.assign(keys,{ArrowRight:true,KeyA:true,KeyS:true});
                for(let j=0;j<320;j++){
                  keys.Space=j%75<20;keys.ArrowUp=j%150<45;keys.ArrowDown=j%150>105;
                  if(j%45===0)events.push({type:1,key:'Enter'});
                  advance(1);
                  if(![game.jonny_x,game.jonny_y,game.life,game.score].every(Number.isFinite))throw Error('Nonfinite at '+j);
                }
                return [start,game.current_background,game.score,game.life,game.jonny_x,game.jonny_y]
            }''',i),flush=True)
        except Exception as e:
            print(i,str(e)[:600],flush=True);fails.append(i)
    print('failures',fails,flush=True)
    assert not fails
    print('restart',p.evaluate('''()=>{
     scene(0,{life:1,jonny_x:game.snake.x,jonny_y:400});
     game.snake.x=game.jonny_x;
     advance(120);return [game.life,game.current_background,game.jonny_x]
    }'''))
    print('Karu',p.evaluate('''()=>{
     scene(22);game.boss_karu.life=0;advance(200);
     if(!game.boss_karu.treasure_spawned)throw Error('no treasure');
     game.jonny_x=game.boss_karu.treasure_x;game.jonny_y=game.boss_karu.treasure_y;
     advance(3);events.push({type:1,key:'Enter'});advance(350);
     return [game.current_background,game.jonny_x,game.jonny_y]
    }'''))
    print('credits',p.evaluate('''()=>{
     scene(23,{jonny_x:720});keys.ArrowRight=true;
     for(let i=0;i<500&&playing;i++)advance(1);
     return [playing,$('cover').hidden]
    }'''))
if __name__=='__main__':check(smoke,sys.argv[1] if len(sys.argv)>1 else 'chrome')
