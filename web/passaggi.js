'use strict';
// ---- Da una scena all'altra senza cambiare schermata ---------------------------
// Fra due scene di lato c'e' un tratto di mondo (passaggi.py): la prima scena, il tratto, la seconda, una accanto all'altra.
// La camera parte quando Jonny passa la meta' dello schermo, corre piu' di lui, e quando la seconda scena riempie lo schermo il gioco riprende li'.
// Chi torna indietro ritrova la scena appena lasciata (non durante l'inseguimento).
// Le x degli oggetti sono quelle del mondo: il tratto comincia a 800, dove finisce la prima scena.
const PASSAGGI={
 0:{verso:1,largo:1000,sinistra:'tronco',tesori:[[1200,285],[1530,255]],piante:[[1080,4]],ragni:[1300,1490,1680]},
 3:{verso:4,largo:1300,sinistra:'muro',fuga:true},
 4:{verso:5,largo:1570,sinistra:'tronco',tremori:[1250,1620,2000],tesori:[[1385,205],[1965,205]],piante:[[1530,3],[2095,2]],
  massi:[['basso',980],['medio',1165],['alto',1335],['basso',1700],['alto',1890]],sassi:[1105,1480,1655,2235]},
 5:{verso:6,largo:3652,sinistra:'tronco',tronchi:[2592],villaggio:true,tesori:[[1545,235],[3110,225],[3985,215]],piante:[[2100,3],[4020,2]]}
};
const PEZZI_ROCCE={basso:[0,0,202,69],medio:[204,0,182,94],alto:[388,0,165,133],sassi:[0,292,101,55]},ORLO_MASSO=9; // l'erba in cima arriva sopra i piedi
const PEZZI_PASSAGGIO={tronco:[0,0,288,635],muro:[290,0,112,633],riva:[404,0,555,127],botte:[402,140,56,57],rotta:[460,140,66,69]};
const PARTE_PASSAGGIO=490,ARRIVO_PASSAGGIO=100,BOTTE_R=28,DANNO_BOTTE=8;
function pezzoPassaggio(ctx,nome,x,y){const [a,b,w,h]=PEZZI_PASSAGGIO[nome];ctx.drawImage(images['passaggio_pezzi.png'].img,a,b,w,h,int(x),int(y),w,h)}
function disegnaRiva(ctx){pezzoPassaggio(ctx,'riva',-50,453)} // scena 1: terra sotto i piedi, prima del pontile

// Una scena vista da fuori: il fondale vivo e quello che ci sta fermo dentro, spostati di dx
function scenaAccanto(g,id,dx){
 if(dx>=800||dx<=-800)return;
 const ctx=g.screen.ctx,prima=g.current_background,x=g.jonny_x;
 ctx.save();ctx.beginPath();ctx.rect(max(0,dx),0,min(800,800+dx)-max(0,dx),600);ctx.clip();ctx.translate(dx,0);
 g.current_background=id;g.jonny_x=x-dx;
 disegnaSfondo(g);disegnaPaesaggio(g);
 if(id===0&&g.snake_alive&&g.nemiciAnimati)disegnaSerpente(g);
 if(id===3){disegnaQuadro(g);if(g.covo?.finestra)finestraRotta(ctx)}
 if(id===4){if(g.duello?.battuto)disegnaFerito(ctx,g.duello);disegnaAmico(g)}
 if(id===6){disegnaJana(g);for(const t of g.treasures3)if(!t.collected)disegnaTesoro(g,t,t.x===550?g.tesoro3_image:g.tesoro2_image)}
 if(id===5)for(const t of g.treasures2)if(!t.collected)disegnaTesoro(g,t,g.tesoro2_image);
 if(id<2)for(const t of g.treasures)if(t.background===id&&!t.collected)disegnaTesoro(g,t,g.treasure_image);
 if(id===1){
  disegnaCespugli(g,g.bushes,false);for(const w of g.woods)g.screen.blit(g.wood_image,[w.x,w.y]);
  if(g.mostro_scimmia_data.alive){g.nemiciAnimati??={};fotogramma('scimmia',Math.floor(due/130)%8,ctx,g.mostro_scimmia_data.x,g.woods[1].y-115,1,50)}
 }
 if(id===0){g.screen.blit(g.legenda_image,[600,20]);g.draw_scrolling_text()}if(id===1)g.screen.blit(g.legenda1_image,[600,20]);if(id===4)g.screen.blit(g.legenda2_image,[600,20]);if(id===5)g.screen.blit(g.legenda3_image,[600,20]);
 g.current_background=prima;g.jonny_x=x;ctx.restore()
}
// Il soldato con la mappa: salta giu' dalla finestra, corre, fa cadere due botti e sale verso il ponte di corde
function muoviFuga(g,s,P){
 if(!s.fuga&&s.cam<290)return; // salta giu' quando la passerella e' gia' in vista
 const f=s.fuga??={x:1130,y:-120,vy:0,da:due,botti:0},piede=800+P.largo+205;
 if(f.y<400){f.vy+=.9;f.y=min(400,f.y+f.vy);if(f.y>=400){suono('golem_passo',.35);scuoti(g,4,180);f.corre=due}return}
 if(f.sale==null){
  f.x+=due-f.corre<380?0:max(g.scatto?5.6:3.4,min(8,(s.x+330-f.x)*.09));
  if(f.botti<2&&f.x>[1330,1690][f.botti]){f.botti++;s.botti.push({x:f.x-10,vx:-2.6-.5*f.botti,y:0,vy:3.4,a:0});suono('legno_no',.5);if(f.botti===1)suono('soldato_ride',.5)}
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
const SUOLO_PASSAGGIO=498;
function pezzoRoccia(ctx,nome,x,sotto){const [a,b,w,h]=PEZZI_ROCCE[nome];if(x>-w&&x<800)ctx.drawImage(images['rocce.png'].img,a,b,w,h,int(x),sotto-h,w,h)}
// Verso il Golem: passi lontani, sempre piu' forti, che fanno cadere sassolini
function tremaPassaggio(g,s,n){
 scuoti(g,3+2*n,260+90*n);suono('golem_passo',.2+.12*n);if(n===3)suono('golem_ruggito',.3);
 for(let i=0;i<8+5*n;i++)s.sassolini.push({x:random.uniform(20,780),y:random.uniform(-160,-10),v:0,l:random.randint(4,9),c:random.choice(SASSI),b:0})
}
function cadonoSassolini(ctx,s,dx){
 s.sassolini=s.sassolini.filter(p=>{
  p.x-=dx;p.v+=.38;p.y+=p.v;if(p.y>492){if(p.b++>1)return false;p.y=492;p.v*=-.32}
  ctx.fillStyle='#26122c';ctx.fillRect(int(p.x)-1,int(p.y)-1,p.l+2,p.l+2);ctx.fillStyle=p.c;ctx.fillRect(int(p.x),int(p.y),p.l,p.l);return true
 })
}
// Il villaggio Maya fra il Golem e Jana: stoffe stese, fuoco sotto la pentola, fumo, gente che saluta e festeggia quando Jonny libera la strada dai rovi.
// Le x sono quelle del disegno (mondo-800); 'gira' = da che parte guarda la figura disegnata, 0 = non si volta
const PEZZI_VILLAGGIO={anziano:[0,0,44,95],donna:[46,0,40,96],bimbo:[88,0,54,80],vasaio:[144,0,44,98],macina:[190,0,70,86],bimba:[262,0,42,77],rossa:[306,0,59,82],gialla:[367,0,58,83],verde:[427,0,59,80],
 s_giu:[488,0,63,57],s_su:[553,0,62,74],s_cima:[617,0,54,61],s_atterra:[673,0,60,64],s_batte_1:[735,0,55,72],s_batte_2:[792,0,52,71],s_ferma:[846,0,53,71],s_saluta:[901,0,61,71]}; // s_ = la scimmietta della scena 12
const GENTE_VILLAGGIO=[['bimba',470,-1],['vasaio',782,-1],['anziano',1030,1],['donna',2235,-1],['macina',2700,0],['bimbo',3010,0]];
const STOFFE_VILLAGGIO=[['rossa',1571,311],['gialla',1639,319],['verde',1704,314]],FUMI_VILLAGGIO=[[446,112,1.25],[2524,362,.7],[2830,132,1.1]],PIEDI_VILLAGGIO=486;
// A strisce, dal fermo al mobile: 'piega' dice di quanto si sposta la striscia alta v (0 in alto, 1 in basso)
function piegato(ctx,nome,x,y,piega,verso=1,perno=null){
 const [a,b,w,h]=PEZZI_VILLAGGIO[nome],sin=-(perno??w/2),im=images['villaggio.png'].img;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.scale(verso,1);
 for(let r=0;r<h;r+=4){const q=min(4,h-r);ctx.drawImage(im,a,b+r,w,q,Math.round(sin+piega(r/h)),r-h,w,q)}
 ctx.restore()
}
function disegnaVillaggio(g,s,ctx){
 const o=800-s.cam,vede=(x,m)=>x+o>-m&&x+o<800+m,liberi=s.piante.filter(b=>b.cut).length;
 if(liberi!==(s.liberi??0)){s.liberi=liberi;s.festa=due}
 const festa=s.festa!=null&&due-s.festa<2600;
 ctx.save();
 for(const [x,y,k] of FUMI_VILLAGGIO)if(vede(x,120))for(let i=0;i<7;i++){ // sbuffi quadrati, piu' larghi e chiari salendo
  const u=(due/5200+i/7)%1,l=int((5+17*u)*k);ctx.globalAlpha=.34*min(1,u*7)*(1-u);ctx.fillStyle=u<.4?'#dfe6ea':'#f4f8fa';
  ctx.fillRect(int(x+o+k*(26*u*u+5*Math.sin(u*9+i))-l/2),int(y-96*k*u-l/2),l,l)
 }
 ctx.globalAlpha=1;
 if(vede(2524,80)){ // fiamme fra la legna
  for(let i=0;i<7;i++){const h=9+7*Math.sin(due/95+i*2.1)+5*Math.sin(due/61+i*3.7),x=2524+o-36+i*11;for(const [c,k,l] of [['#e2471c',1,8],['#ff9a2b',.66,6],['#ffe27a',.34,4]]){const q=max(2,int(h*k));ctx.fillStyle=c;ctx.fillRect(int(x+4-l/2),429-q,l,q)}}
 }
 for(const [i,[n,x,y]] of STOFFE_VILLAGGIO.entries())if(vede(x,80)){ // appese in alto: si muove l'orlo
  const [,,w,h]=PEZZI_VILLAGGIO[n],f=due/620-i*.8;piegato(ctx,n,x+o+w/2,y+h,v=>v*v*(4.5*Math.sin(f-v*1.6)+1.5*Math.sin(f*2.3)))
 }
 ctx.restore();
 const bimba=statoVillaggio(g,s).bimba,corre=bimba.stato==='corre'; // lei si muove: baratti.js
 for(const [i,[n,posto,gira]] of GENTE_VILLAGGIO.entries()){
  const x=n==='bimba'?bimba.x:posto;if(!vede(x,60))continue;
  const X=x+o,verso=n==='bimba'?bimba.verso*gira:gira&&abs(g.jonny_x+34-X)<330?((g.jonny_x+34>X?1:-1)*gira):1,t=due+i*730;
  let salto=0,piega=v=>(1-v)*1.6*Math.sin(t/760); // respira
  if(n==='macina')piega=v=>v<.62?(1-v)*7*Math.sin(t/250):0;
  else if(n==='bimba'&&corre){salto=9*abs(Math.sin(due/75));piega=v=>(1-v)*-7}
  else if(n==='bimbo'||n==='bimba'&&(festa||bimba.stato!=='aspetta')){salto=(festa?17:7)*abs(Math.sin(t/(festa?150:210)));piega=v=>v<.45?3*Math.sin(t/120)*(1-v):0}
  else if(festa)salto=5*abs(Math.sin(t/170));
  if(n==='anziano'){salto=0;if(abs(g.jonny_x+34-X)<150)piega=v=>v<.42?5+3*Math.sin(due/330):v<.6?3:0} // china il capo a chi passa
  ctx.fillStyle='rgba(60,30,20,.28)';ctx.fillRect(int(X-19),PIEDI_VILLAGGIO-3,38,5);
  piegato(ctx,n,X,PIEDI_VILLAGGIO-salto,piega,verso)
 }
}
// Vero quando Jonny, andando a destra, deve lasciare la scena: a meta' schermo se li' non c'e' piu' niente da fare, se no al bordo
function prontoPassaggio(g){
 const id=g.current_background;if(!PASSAGGI[id]||!g.keys.ArrowRight||g.casa&&g.casa.piano!=='terra')return false;
 const bordo=800-80-g.velocity;let da=bordo;
 if(id===0&&!g.snake_alive||id===3&&g.covo?.furto?.finito)da=PARTE_PASSAGGIO;
 if(id===4){if(!g.duello?.battuto||g.duello_indiano1.alive)return false;if(due-g.duello.quando>2500)da=max(PARTE_PASSAGGIO,min(bordo,g.amico_indiano_data.x+105))} // prima si parla col saggio
 if(id===5){
  if(!g.treasures2.every(t=>t.collected)){if(g.jonny_x>=bordo-6)consiglio(g,'GET THE TREASURE FIRST');return false}
  if(g.golem_data.alive)return false;da=PARTE_PASSAGGIO
 }
 return g.jonny_x>=da
}
// Porta Jonny nella scena seguente, o lo lascia in questa se torna indietro
function* passaggio(g,da){
 const P=PASSAGGI[da],parte=max(PARTE_PASSAGGIO,g.jonny_x);
 const ctx=g.screen.ctx,fine=800+P.largo,arrivo=fine+ARRIVO_PASSAGGIO,strada=images['passaggio_'+da+'.png'].img;
 const s=(g.passaggi??={})[da]??={botti:[],tesori:(P.tesori??[]).map(([x,y],i)=>({x,y,preso:!!g.passaggiPresi?.[da]?.[i]})),ragni:(P.ragni??[]).map(nuovoRagno),piante:(P.piante??[]).map(([wx,tipo])=>({wx,x:900,tipo})),tremori:0,sassolini:[]};
 Object.assign(s,{x:g.jonny_x,cam:0,alto:max(0,400-g.jonny_y)});
 const massi=(P.massi??[]).map(([n,x])=>({n,x,w:PEZZI_ROCCE[n][2],h:PEZZI_ROCCE[n][3]-ORLO_MASSO}));
 const suolo=x=>massi.reduce((h,m)=>x+48>m.x+14&&x+20<m.x+m.w-14?max(h,m.h):h,0); // sotto i piedi: 0 o la cima di un masso
 const occupa=(b,x)=>!b.cut&&x+58>b.wx+4&&x+10<b.wx+96;
 g.passaggio=s;
 g.rocks.length=0;spostaTela(0,0);
 while(true){
  pygame.event.get();g.current_background=P.fuga?P.verso:da;g.keys={...keys,...tap};advanceBullets(g);
  const k=g.keys;
  let x=max(P.fuga?parte:0,min(arrivo,s.x+(k.ArrowRight?g.velocity:0)-(k.ArrowLeft?g.velocity:0)));
  if(suolo(x)>s.alto+12||s.alto<70&&s.piante.some(b=>occupa(b,x)&&!occupa(b,s.x)))x=s.x; // massi e piante si saltano, le piante si tagliano anche
  const dentro=s.alto<70&&s.piante.find(b=>occupa(b,x));if(dentro)x+=x+34<dentro.wx+50?-6:6; // chi ci cade sopra scivola di lato
  s.x=x;
  const terra=suolo(s.x);
  if(!g.is_jumping&&s.alto>terra){g.is_jumping=true;g.jump_count=-3} // oltre il bordo di un masso
  if(!g.is_jumping){if(k.Space){g.is_jumping=true;g.jump_sound.stop();g.jump_sound.play()}}
  else{s.alto+=g.jump_count**2*.2*(g.jump_count>0?1:-1);if(g.jump_count<=0&&s.alto<=terra){s.alto=terra;g.is_jumping=false;g.jump_count=15}else g.jump_count=max(-16,g.jump_count-1)}
  if(s.x<parte-8&&!g.is_jumping){g.jonny_x=s.x;g.jonny_y=400;g.current_background=da;g.passaggio=null;return}
  if(!barattoConS(g,s)&&k.KeyS&&due-g.last_whip_time>g.whip_cooldown&&!machete(g)&&puoFrustare(g)){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
  const u=max(0,min(1,(s.x-parte)/(arrivo-parte)));
  const cam=max(0,min(fine,s.x-tra(parte,ARRIVO_PASSAGGIO,u))),dx=cam-s.cam;s.cam=cam;
  for(const l of[g.bullets,g.schegge,g.animazione?.polvere,g.frusta?.scia,g.frusta?.onde,...s.piante.map(b=>b.foglie),...g.bushes.map(b=>b.foglie)])for(const p of l??[])p.x-=dx; // quello che vola resta fermo nel mondo
  g.jonny_x=s.x-cam;g.jonny_y=400-s.alto;
  scenaAccanto(g,da,-cam);scenaAccanto(g,P.verso,fine-cam);
  const a=max(0,int(cam)-800),b=min(P.largo,int(cam));if(b>a)ctx.drawImage(strada,a,0,b-a,600,800+a-int(cam),0,b-a,600);
  if(P.sinistra==='muro'){ // la parete della capanna, con l'uscita aperta
   const x=int(744-cam+56*max(0,1-cam/40));if(x>-120&&x<800){ctx.fillStyle='rgba(28,15,18,.62)';ctx.fillRect(x+8,376,96,122);const [m,n,w,h]=PEZZI_PASSAGGIO.muro,im=images['passaggio_pezzi.png'].img;
    ctx.drawImage(im,m,n,w,384,x,-6,w,384);ctx.drawImage(im,m,n+500,w,110,x,494,w,110);ctx.fillStyle='#26122c';ctx.fillRect(x+2,372,108,14);ctx.fillStyle='#a8682e';ctx.fillRect(x+4,374,104,9);ctx.fillStyle='#d99a54';ctx.fillRect(x+4,374,104,3)}
  }
  if(P.villaggio)disegnaVillaggio(g,s,ctx);
  if(P.tremori&&s.tremori<P.tremori.length&&s.x>P.tremori[s.tremori])tremaPassaggio(g,s,++s.tremori);
  for(const m of massi)pezzoRoccia(ctx,m.n,m.x-cam,SUOLO_PASSAGGIO);
  for(const v of P.sassi??[])pezzoRoccia(ctx,'sassi',v-cam,SUOLO_PASSAGGIO+6);
  for(const b of s.piante)b.x=b.wx-cam;
  disegnaCespugli(g,s.piante);
  for(const t of s.tesori)if(!t.preso){
   const x=t.x-cam;if(x>-60&&x<860)disegnaTesoro(g,{...t,x},g.treasure_image);
   if(abs(g.jonny_x-x)<50&&abs(g.jonny_y-t.y)<50){t.preso=true;g.score+=50;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play()}
  }
  if(da===0)for(const t of g.treasures)if(t.background===0&&!t.collected&&abs(s.x-t.x)<50&&abs(g.jonny_y-t.y)<50){t.collected=true;g.score+=50;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play()}
  if(P.fuga){muoviFuga(g,s,P);disegnaMappaInFuga(ctx,s,P);muoviBotti(g,s,ctx)}
  if(P.villaggio)baratti(g,s,ctx);
  drawPlayerAndFire(g);aggiornaFrusta(g);muoviRagni(g,s,ctx);disegnaSchegge(g);cadonoSassolini(ctx,s,dx);
  // i tronchi in primo piano coprono le giunte: il primo entra da destra, l'ultimo esce a sinistra a scena gia' ripresa (troncoVia)
  if(P.sinistra==='tronco'&&cam<960)pezzoPassaggio(ctx,'tronco',656-cam+144*max(0,1-cam/60),-14);
  for(const x of P.tronchi??[])if(x-cam>-150&&x-cam<950)pezzoPassaggio(ctx,'tronco',x-cam-144,-14); // copre la giunta fra due disegni
  if(fine-cam<960)pezzoPassaggio(ctx,'tronco',fine-cam-144,-14);
  if(P.villaggio)paroleVilla(g,s,ctx);
  if(P.fuga&&s.cam<900&&s.fuga?.corre)s.avviso='AFTER HIM!';
  if(s.avviso){s.scrive=true;consiglio(g,s.avviso);s.scrive=false;s.avviso=null}
  disegnaHud(g);disegnaDanni(g);disegnaNumeriFrusta(g);applicaScossa(g);
  if(g.life<=0){spostaTela(0,0);g.passaggio=null;g.current_background=da;yield* g.game_over()}
  if(s.x>=arrivo&&!g.is_jumping)break;
  yield 1000/60
 }
 chiudeVillaggio(g,s);
 g.bullets.length=0;g.rocks.length=0;g.last_whip_time=0;g.schegge=[];g.jonny_x=ARRIVO_PASSAGGIO;g.jonny_y=400;g.current_background=P.verso;g.passaggio=null;
 if(P.fuga)g.inseguito=true;
 g.troncoVia=due
}
function troncoVia(g){ // appena arrivati: il tronco davanti scivola via
 if(g.troncoVia==null)return;const u=(due-g.troncoVia)/650;if(u>=1){g.troncoVia=null;return}
 pezzoPassaggio(g.screen.ctx,'tronco',-144-150*u*(2-u),-14)
}
