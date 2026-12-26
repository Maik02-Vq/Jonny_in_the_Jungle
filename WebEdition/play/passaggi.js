'use strict';
// ---- Da una scena all'altra senza cambiare schermata ---------------------------
// Fra due scene di lato c'e' un tratto di mondo (passaggi.py): la prima scena, il tratto, la seconda, una accanto all'altra.
// Jonny non si ferma mai; la camera corre un po' piu' di lui e quando la seconda scena riempie lo schermo il gioco riprende li'.
const PASSAGGI={0:{verso:1,largo:1000,sinistra:'tronco'},3:{verso:4,largo:1300,sinistra:'muro',fuga:true}};
const PEZZI_PASSAGGIO={tronco:[0,0,288,635],muro:[290,0,112,633],riva:[404,0,555,127],botte:[402,140,56,57],rotta:[460,140,66,69]};
const PARTE_PASSAGGIO=720,ARRIVO_PASSAGGIO=100,BOTTE_R=28,DANNO_BOTTE=8;
function pezzoPassaggio(ctx,nome,x,y){const [a,b,w,h]=PEZZI_PASSAGGIO[nome];ctx.drawImage(images['passaggio_pezzi.png'].img,a,b,w,h,int(x),int(y),w,h)}
function disegnaRiva(ctx){pezzoPassaggio(ctx,'riva',-76,453)} // scena 1: terra sotto i piedi, prima del pontile

// Una scena vista da fuori: il fondale vivo e quello che ci sta fermo dentro, spostati di dx
function scenaAccanto(g,id,dx){
 if(dx>=800||dx<=-800)return;
 const ctx=g.screen.ctx,prima=g.current_background,x=g.jonny_x;
 ctx.save();ctx.beginPath();ctx.rect(max(0,dx),0,min(800,800+dx)-max(0,dx),600);ctx.clip();ctx.translate(dx,0);
 g.current_background=id;g.jonny_x=x-dx;
 disegnaSfondo(g);disegnaPaesaggio(g);
 if(id===0&&g.snake_alive&&g.nemiciAnimati)disegnaSerpente(g);
 if(id===3){disegnaQuadro(g);if(g.covo?.finestra)finestraRotta(ctx)}
 if(id===4)disegnaAmico(g);
 if(id<2)for(const t of g.treasures)if(t.background===id&&!t.collected)disegnaTesoro(g,t,g.treasure_image);
 if(id===1){
  disegnaCespugli(g);for(const w of g.woods)g.screen.blit(g.wood_image,[w.x,w.y]);
  if(g.mostro_scimmia_data.alive){g.nemiciAnimati??={};fotogramma('scimmia',Math.floor(due/130)%8,ctx,g.mostro_scimmia_data.x,g.woods[1].y-115,1,50)}
 }
 if(id===0)g.screen.blit(g.legenda_image,[600,20]);if(id===1)g.screen.blit(g.legenda1_image,[600,20]);
 g.current_background=prima;g.jonny_x=x;ctx.restore()
}
// Il soldato con la mappa: salta giu' dalla finestra, corre, fa cadere due botti e sale verso il ponte di corde
function muoviFuga(g,s,P){
 const f=s.fuga??={x:1130,y:-120,vy:0,da:due,botti:0},piede=800+P.largo+205;
 if(f.y<400){f.vy+=.9;f.y=min(400,f.y+f.vy);if(f.y>=400){suono('golem_passo',.35);scuoti(g,4,180);f.corre=due}return}
 if(f.sale==null){
  f.x+=due-f.corre<380?0:max(g.scatto?5.6:3.4,min(8,(s.x+330-f.x)*.09));
  if(f.botti<2&&f.x>[1330,1690][f.botti]){f.botti++;s.botti.push({x:f.x-10,vx:-2.6-.5*f.botti,y:0,vy:3.4,a:0});suono('legno_no',.5);if(f.botti===1)suono('soldato_voce_2',.5)}
  if(f.x>=piede)f.sale=due
 }
}
function disegnaMappaInFuga(ctx,s,P){
 const f=s.fuga;if(!f)return;
 let x=f.x,y=f.y,k=1,v=1;
 if(f.sale!=null){ // le due rampe di scale della scena 4
  const o=800+P.largo,t=(due-f.sale)/900;if(t>=2)return;
  if(t<1){x=tra(f.x,o+52,t);y=tra(400,236,t);v=-1;k=1-.12*t}else{x=tra(o+52,o+190,t-1);y=tra(236,142,t-1);k=.88-.1*(t-1)}
 }
 const X=x-s.cam;if(X<-60||X>860)return;
 figuraSoldato(ctx,'corsa',f.corre==null?2:due-f.corre<380?0:Math.floor(due/62)%8,X-PERNO_S,y,v,k);
 ctx.save();ctx.translate(X-4*k*v,y+94-86*k);ctx.rotate((-14+8*Math.sin(due/60))*RAD);ctx.drawImage(carta(),-26*k,-34*k,52*k,35*k);ctx.restore()
}
function muoviBotti(g,s,ctx){
 s.botti=s.botti.filter(b=>{
  if(b.rotta){const t=due-b.rotta;if(t>520)return false;ctx.save();ctx.globalAlpha=1-fascia01(t,200,520);pezzoPassaggio(ctx,'rotta',b.x-s.cam-33,494-52-14*Math.sin(min(1,t/260)*Math.PI));ctx.restore();return true}
  b.x+=b.vx;b.a+=b.vx/BOTTE_R;b.vy-=.32;b.y+=b.vy;if(b.y<=0){b.y=0;b.vy=abs(b.vy)>1.4?abs(b.vy)*.55:0;if(b.vy)suono('legno_incastro',.12)}
  const x=b.x-s.cam,y=494-BOTTE_R-b.y;if(b.x<900)return false; // finisce contro la casa
  ctx.save();ctx.translate(x,y);ctx.rotate(b.a);const [a,c,w,h]=PEZZI_PASSAGGIO.botte;ctx.drawImage(images['passaggio_pezzi.png'].img,a,c,w,h,-w/2,-h/2,w,h);ctx.restore();
  const jx=g.jonny_x+34,rompi=()=>{b.rotta=due;suono('legno_spezza',.5);schegge(g,x,y,14,['#a86a34','#6d3d1c','#d99a54'],3.6)};
  const i=g.bullets.findIndex(p=>abs(p.x-x)<BOTTE_R+8&&abs(p.y-y)<BOTTE_R+6);if(i>=0){g.bullets.splice(i,1);g.score+=10;rompi();return true}
  const f=due-g.last_whip_time,v=g.animazione?.verso??1;if(g.last_whip_time>0&&f>130&&f<330&&(x-jx)*v>-10&&(x-jx)*v<118){g.score+=10;rompi();return true}
  if(abs(x-jx)<BOTTE_R+10&&g.jonny_y+94>y-BOTTE_R+8){g.life-=DANNO_BOTTE;g.colpoDa=x>jx?1:-1;rompi()}
  return true
 })
}
// Chiamata dal gioco quando Jonny esce a destra dalla scena
function* passaggio(g,da){
 const P=PASSAGGI[da];if(!P)return;
 const ctx=g.screen.ctx,fine=800+P.largo,arrivo=fine+ARRIVO_PASSAGGIO,strada=images['passaggio_'+da+'.png'].img;
 const s={x:g.jonny_x,cam:0,alto:max(0,400-g.jonny_y),botti:[],tesori:P.fuga?[]:[{x:1200,y:285},{x:1530,y:255}]};
 g.bullets.length=0;g.rocks.length=0;g.last_whip_time=0;spostaTela(0,0);
 while(true){
  pygame.event.get();g.current_background=P.fuga?P.verso:da;g.keys={...keys,...tap};advanceBullets(g);
  const k=g.keys;
  if(k.ArrowRight)s.x+=g.velocity;if(k.ArrowLeft)s.x-=g.velocity;
  s.x=max(690,min(arrivo,s.x));
  if(!g.is_jumping){if(k.Space){g.is_jumping=true;g.jump_sound.stop();g.jump_sound.play()}}
  else{s.alto+=g.jump_count**2*.2*(g.jump_count>0?1:-1);if(g.jump_count<=0&&s.alto<=0){g.is_jumping=false;g.jump_count=15}else g.jump_count=max(-16,g.jump_count-1)}
  if(!g.is_jumping)s.alto=0;
  if(k.KeyS&&due-g.last_whip_time>g.whip_cooldown&&puoFrustare(g)){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
  const u=max(0,min(1,(s.x-PARTE_PASSAGGIO)/(arrivo-PARTE_PASSAGGIO)));
  const cam=max(0,min(fine,s.x-tra(PARTE_PASSAGGIO,ARRIVO_PASSAGGIO,u))),dx=cam-s.cam;s.cam=cam;
  for(const l of[g.bullets,g.schegge,g.animazione?.polvere,g.frusta?.scia,g.frusta?.onde])for(const p of l??[])p.x-=dx; // quello che vola resta fermo nel mondo
  g.jonny_x=s.x-cam;g.jonny_y=400-s.alto;
  scenaAccanto(g,da,-cam);scenaAccanto(g,P.verso,fine-cam);
  const a=max(0,int(cam)-800),b=min(P.largo,int(cam));if(b>a)ctx.drawImage(strada,a,0,b-a,600,800+a-int(cam),0,b-a,600);
  if(P.sinistra==='muro'){ // la parete della capanna, con l'uscita aperta
   const x=int(744-cam+56*max(0,1-cam/40));if(x>-120&&x<800){ctx.fillStyle='rgba(28,15,18,.62)';ctx.fillRect(x+8,376,96,122);const [m,n,w,h]=PEZZI_PASSAGGIO.muro,im=images['passaggio_pezzi.png'].img;
    ctx.drawImage(im,m,n,w,384,x,-6,w,384);ctx.drawImage(im,m,n+500,w,110,x,494,w,110);ctx.fillStyle='#26122c';ctx.fillRect(x+2,372,108,14);ctx.fillStyle='#a8682e';ctx.fillRect(x+4,374,104,9);ctx.fillStyle='#d99a54';ctx.fillRect(x+4,374,104,3)}
  }
  for(const t of s.tesori)if(!t.preso){
   const x=t.x-cam;if(x>-60&&x<860)disegnaTesoro(g,{...t,x},g.treasure_image);
   if(abs(g.jonny_x-x)<50&&abs(g.jonny_y-t.y)<50){t.preso=true;g.score+=50;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play()}
  }
  if(P.fuga){muoviFuga(g,s,P);disegnaMappaInFuga(ctx,s,P);muoviBotti(g,s,ctx)}
  drawPlayerAndFire(g);aggiornaFrusta(g);disegnaSchegge(g);
  // i tronchi in primo piano coprono le giunte: il primo entra da destra, l'ultimo esce a sinistra a scena gia' ripresa (troncoVia)
  if(P.sinistra==='tronco'&&cam<960)pezzoPassaggio(ctx,'tronco',656-cam+144*max(0,1-cam/60),-14);
  if(fine-cam<960)pezzoPassaggio(ctx,'tronco',fine-cam-144,-14);
  if(P.fuga&&s.cam<500&&s.fuga?.corre)consiglio(g,'AFTER HIM!');
  disegnaHud(g);disegnaDanni(g);disegnaNumeriFrusta(g);applicaScossa(g);
  if(g.life<=0){spostaTela(0,0);g.current_background=da;yield* g.game_over()}
  if(s.x>=arrivo&&!g.is_jumping)break;
  yield 1000/60
 }
 g.bullets.length=0;g.rocks.length=0;g.last_whip_time=0;g.schegge=[];g.jonny_y=400;g.current_background=da;
 if(P.fuga)g.inseguito=true;
 g.troncoVia=due
}
function troncoVia(g){ // appena arrivati: il tronco davanti scivola via
 if(g.troncoVia==null)return;const u=(due-g.troncoVia)/650;if(u>=1){g.troncoVia=null;return}
 pezzoPassaggio(g.screen.ctx,'tronco',-144-150*u*(2-u),-14)
}
