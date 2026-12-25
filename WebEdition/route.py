"""Exercise narrative and boss transitions with controlled state, not a balance test."""
from test import check
def route(p):
    p.evaluate('''()=>{
      pause(true);reset(true);
      window.advance=(n=1)=>{for(let i=0;i<n;i++){
         now=due;step();
         if(!Number.isFinite(game.jonny_x+game.jonny_y+game.life+game.score))throw Error('Invalid state')
      }};
      window.gotoScene=(id,x=100,y=400)=>{
       clearKeys();reset(true);advance();Object.assign(game,{current_background:id,jonny_x:x,jonny_y:y,life:1000})
      };
      window.enter=()=>{events.push({type:1,key:'Enter'}); keys.Enter=true;advance();keys.Enter=false;advance()};
    }''')
    for test,cmd in {
     'duel':'gotoScene(4); keys.KeyA=true;advance(450);if(game.duello_indiano1.alive)throw Error("duel");keys.ArrowRight=true;advance(220)',
     'golem':'gotoScene(5,200);advance();game.jonny_x=20;keys.KeyA=true;advance(900);if(game.golem_data.alive)throw Error("golem")',
     'puzzle':'gotoScene(8);advance();for(const c of "SUN"){[game.jonny_x,game.jonny_y]=game.letter_positions[game.letters.indexOf(c)];advance()};game.jonny_x=340;game.jonny_y=400;advance(180);if(game.current_background!==9)throw Error("puzzle");advance(1200);if(game.current_background!==10)throw Error("Duskar")',
     'Duskar':'gotoScene(10);advance();game.boss_life=0;advance(150);if(game.boss_state!=="completed")throw Error("boss")',
     'rescue':'gotoScene(11,575);advance();for(let i=0;i<5;i++)enter();game.jonny_x=375;game.jonny_y=150;advance(130);if(game.current_background!==12)throw Error("rescue");game.jonny_x=440;game.jonny_y=350;advance();for(let i=0;i<8;i++)enter();advance(400)',
     'bridge':'gotoScene(17,370,330);advance(650);if(!game.mostro_volante_attivo)throw Error("bridge");game.mostro_volante_vita=0;advance(750);if(game.current_background!==18)throw Error("flight")',
     'Karu':'gotoScene(22,110,230);keys.KeyA=true;advance(1200);if(!game.boss_karu.defeated)throw Error("Karu")'
    }.items():
        try:print(test,p.evaluate('()=>{'+cmd+';return [game.current_background,game.life,game.score]}'),flush=True)
        except Exception as e:print('FAILED',test,str(e)[:450],p.evaluate('[game.current_background,game.jonny_x,game.jonny_y,game.life,game.boss_karu.life]'),flush=True)
if __name__=='__main__':check(route)
