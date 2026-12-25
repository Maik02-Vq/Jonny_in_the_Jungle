'use strict';
// ---- Scena 3: la capanna -------------------------------------------------------
// Il tavolo e' un ostacolo su cui si puo' saltare; la scaletta porta al soppalco,
// dove Jonny cammina dietro la ringhiera e raccoglie le gemme.
const TERRA_Y=400,TAVOLO_Y=364,TAVOLO_X=88,FIANCO_X=128,SOPPALCO_Y=170,SCALA_X=660,SOPPALCO=[108,700];
const casaDi=g=>g.current_background===3?g.casa:null;
const sulSoppalco=g=>casaDi(g)?.piano==='soppalco';
// Prima del movimento: sulla scala e sul soppalco alcuni tasti non valgono.
function tastiCapanna(g){
 const c=casaDi(g);
 if(!c)return;
 if(c.piano==='scala'){
  if(g.keys.Space){c.piano='aria';c.vy=0} // si lascia andare
  c.su=g.keys.ArrowUp?1:g.keys.ArrowDown?-1:0;
  if(g.jonny_y<TERRA_Y-6)g.keys.ArrowLeft=g.keys.ArrowRight=false
 }
 if(c.piano==='scala'||c.piano==='soppalco'||c.piano==='aria'&&g.jonny_y<TERRA_Y-100&&!g.is_jumping)g.keys.Space=false
}
// Dopo il movimento e il salto.
function muoviCapanna(g){
 if(g.current_background!==3){g.casa=null;return}
 const k=g.keys;
 let c=g.casa;
 if(!c){
  c=g.casa={piano:'terra',vy:0,fase:0};
  if(g.jonny_x<FIANCO_X){g.jonny_x=165;g.jonny_y=TERRA_Y}
 }
 const vicino=abs(g.jonny_x-SCALA_X)<34;
 if(c.piano==='scala'){
  g.is_jumping=false;g.jump_count=15;
  if(g.jonny_y>=TERRA_Y-6&&(k.ArrowLeft||k.ArrowRight)&&!k.ArrowUp){c.piano='terra';g.jonny_y=TERRA_Y;return}
  g.jonny_x+=max(-4,min(4,SCALA_X-g.jonny_x));
  g.jonny_y-=(c.su??0)*2.5;c.fase=mod(c.fase+(c.su??0)*.11,8);
  if(g.jonny_y<=SOPPALCO_Y){g.jonny_y=SOPPALCO_Y;c.piano='soppalco'}
  else if(g.jonny_y>=TERRA_Y){g.jonny_y=TERRA_Y;c.piano='terra'}
  return
 }
 if(c.piano==='soppalco'){
  g.is_jumping=false;g.jump_count=15;g.jonny_y=SOPPALCO_Y;
  g.jonny_x=max(SOPPALCO[0],min(SOPPALCO[1],g.jonny_x));
  if(k.ArrowDown&&vicino){c.piano='scala';c.su=0;g.jonny_y=SOPPALCO_Y+3}
  return
 }
 if(k.ArrowUp&&vicino&&!g.is_jumping&&c.piano==='terra'){c.piano='scala';c.su=1;g.scatto=null;return}
 // Terra, tavolo o aria.
 const sopra=g.jonny_x<=TAVOLO_X,scende=!g.is_jumping||g.jump_count<0;
 if(sopra&&scende&&g.jonny_y>=TAVOLO_Y&&(c.prima??TERRA_Y)<=TAVOLO_Y+1){
  if(c.piano==='aria')atterraCapanna(g);
  g.jonny_y=TAVOLO_Y;g.is_jumping=false;g.jump_count=15;c.piano='tavolo';c.vy=0
 }else if(g.jonny_y>=TERRA_Y){g.jonny_y=TERRA_Y;c.piano='terra';c.vy=0}
 else if(!g.is_jumping){c.piano='aria';c.vy=min(13,c.vy+.9);g.jonny_y=min(TERRA_Y,g.jonny_y+c.vy)}
 else{c.piano='aria';c.vy=0}
 // Il fianco del tavolo ferma chi sta piu' in basso del piano.
 if(g.jonny_y>TAVOLO_Y+2&&g.jonny_x<FIANCO_X)g.jonny_x=g.jonny_x>TAVOLO_X-10&&c.piano==='aria'?min(FIANCO_X,g.jonny_x+7):FIANCO_X;
 c.prima=g.jonny_y
}
function atterraCapanna(g){if(g.animazione)sollevaPolvere(g.animazione,g.jonny_x+32,g.jonny_y+94,6,1.2)}
function disegnaSullaScala(g,x,y){
 const n=ANIM.serie.scala[1];
 fotogramma('scala',Math.floor(mod(g.casa.fase,n)),g.screen.ctx,x,y);
 if(g.animazione)g.animazione.y=y
}
// Ringhiera davanti a Jonny e freccia che invita a salire.
function disegnaDavantiCapanna(g){
 const c=g.casa,ctx=g.screen.ctx;
 if(!c)return;
 if(c.piano==='soppalco')ctx.drawImage(images['ringhiera.png'].img,0,160);
 if(!g.nemico.alive&&c.piano!=='scala'&&c.piano!=='soppalco'&&g.treasures1.some(t=>!t.collected)){
  const y=335+Math.round(Math.sin(due/220)*5),x=694;
  ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(x-17,y+17);ctx.lineTo(x+17,y+17);ctx.lineTo(x,y-4);ctx.fill();ctx.fillRect(x-8,y+15,16,17);
  ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(x-12,y+14);ctx.lineTo(x+12,y+14);ctx.lineTo(x,y);ctx.fill();ctx.fillRect(x-5,y+13,10,16)
 }
}
