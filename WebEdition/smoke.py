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
    # Duskar non si salta: tenendo la freccia destra si resta nella scena 10 (TT-011)
    print('duskar',p.evaluate('''()=>{
      scene(10,{jonny_x:100});
      for(let i=0;i<420;i++){game.life=1000;keys.ArrowRight=true;advance(1)}
      if(game.current_background!==10||game.jonny_x!==720)throw Error('walked past Duskar: '+game.current_background+' '+game.jonny_x);
      return [game.current_background,game.jonny_x]
    }'''),flush=True)
    # Lo scatto (due tocchi, il secondo tenuto) vale in ogni scena a piedi (TT-017)
    print('sprint',p.evaluate('''()=>{
      const out=[];paused=false;
      for(const id of [0,1,2,3,4,5,6,8,9,10,11,12,13,14,17,23]){
        scene(id,{jonny_x:200});for(let i=0;i<40;i++){events.push({type:1,key:'Enter'});advance(5)}
        if(id===4)advance(400);
        const key=id===2?'ArrowUp':'ArrowRight',pos=()=>id===2?-game.sentiero.p:game.jonny_x;
        if(id===2)game.agguato.vinto=true;else game.jonny_x=id===1?20:200; // nella 1 a 170 c'e' un ostacolo da saltare
        input(key,true);advance(3);input(key,false);advance(3);const from=pos();input(key,true);advance(12);
        const run=pos()-from;input(key,false);advance(2);
        if(run<(id===2?45:70)||game.scatto)throw Error('no sprint in scene '+id+': '+run);
        out.push(id)
      }
      paused=true;return out
    }'''),flush=True)
    print('restart',p.evaluate('''()=>{
     // Game Over, then TRY AGAIN: back to the last checkpoint with full life.
     scene(0);advance(5);game.current_background=1;advance(5);
     game.life=1;game.rocks=[{x:game.jonny_x,y:game.jonny_y,dx:0,dy:0}];
     for(let i=0;i<300&&!game.fine;i++)advance(1);
     if(!game.fine)throw Error('no Game Over');
     const dead=game;advance(90);events.push({type:1,key:'Enter'});tap.Enter=true;
     for(let i=0;i<90&&game===dead;i++)advance(1);
     if(game===dead||game.life!==100||game.current_background!==1)throw Error('no retry');
     return [game.life,game.current_background,game.jonny_x]
    }'''))
    print('Karu',p.evaluate('''()=>{
     riparti({versione:1,id:'portale',punti:0,pietra:2,tesori:[]});
     for(let i=0;i<1500&&game.current_background!==23;i++){if(i%60===59)events.push({type:1,key:'Enter'});advance(1)}
     if(game.current_background!==23)throw Error('no gate');
     return [game.current_background,game.jonny_x,game.jonny_y]
    }'''))
    print('credits',p.evaluate('''()=>{
     riparti({versione:1,id:'balestra',punti:0,pietra:2,balestra:true,tesori:[]});
     keys.ArrowRight=true;
     for(let i=0;i<6000&&playing;i++){keys.ArrowRight=true;advance(1)}
     if(playing)throw Error('no credits');
     return [playing,$('cover').hidden]
    }'''))
if __name__=='__main__':check(smoke,sys.argv[1] if len(sys.argv)>1 else 'chrome')
