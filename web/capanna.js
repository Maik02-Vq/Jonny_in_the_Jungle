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
 if(furtoInCorso(g)){g.keys={};delete tap.KeyA;return}
 if(c.piano==='scala'){
  if(g.keys.Space){c.piano='aria';c.vy=0} // si lascia andare
  c.su=g.keys.ArrowUp?1:g.keys.ArrowDown?-1:0;
  if(g.jonny_y<TERRA_Y-6)g.keys.ArrowLeft=g.keys.ArrowRight=false
 }
 if(vicinoAlQuadro(g)&&!g.armeggia&&g.keys.KeyS)g.armeggia={da:null}; // qui S sposta il quadro
 if(g.armeggia){armeggia(g,c);return}
 if(g.quadro&&c.piano==='soppalco'&&g.jonny_x>598&&g.treasures1.some(t=>!t.collected))delete g.keys.KeyS; // accanto all'ingranaggio niente frusta
 if(c.piano==='soppalco'&&g.keys.Space&&!c.vs&&!c.h){c.vs=8.6;suono('fendente',.2);if(g.animazione)sollevaPolvere(g.animazione,g.jonny_x+32,SOPPALCO_Y+92,5,1)} // un saltello: il soffitto e' basso
 if(c.piano==='scala'||c.piano==='soppalco'||c.piano==='aria'&&g.jonny_y<TERRA_Y-100&&!g.is_jumping)g.keys.Space=false
}
// Jonny si mette davanti al quadro, lo scosta e gira a mano l'ingranaggio finche' le gemme sono giu'.
function armeggia(g,c){
 const a=g.armeggia,d=ARMEGGIA_X-g.jonny_x;
 g.keys={};delete tap.KeyA;delete tap.Space;
 if(!a.da){
  if(abs(d)>4)g.keys[d>0?'ArrowRight':'ArrowLeft']=true;
  else if(!c.h){g.jonny_x=ARMEGGIA_X;a.da=due;g.quadro={da:due};suono('quadro',.7)}
  return
 }
 const t=due-a.da;
 a.scatti??=0;if(a.scatti<SFORZI.length&&t>SFORZI[a.scatti]){a.scatti++;suono('legno_gira',.3)}
 if(t>CALA_DA+CALA_MS)g.armeggia=null
}
const alQuadro=g=>g.current_background===3&&!!g.armeggia?.da;
function disegnaArmeggio(g,x,y){
 const t=due-g.armeggia.da,ctx=g.screen.ctx;
 if(t<440)fotogramma('sposta_quadro',min(3,int(t/110)),ctx,x,y);
 else fotogramma('manovella',int(mod(giroArgano(t)/(2*Math.PI),1)*8+.5)%8,ctx,x,y);
 if(g.animazione){g.animazione.y=y;g.animazione.verso=1}
}
// Dopo il movimento e il salto.
function muoviCapanna(g){
 if(g.current_background!==3){g.casa=null;return}
 disegnaQuadro(g);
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
  if(c.vs!=null&&(c.h=max(0,(c.h??0)+c.vs))>0){c.vs-=.55;g.is_jumping=true;g.jump_count=int(max(-14,min(14,c.vs*1.7)))}
  else{c.h=0;c.vs=null;g.is_jumping=false;g.jump_count=15}
  g.jonny_y=SOPPALCO_Y-c.h;
  g.jonny_x=max(SOPPALCO[0],min(SOPPALCO[1],g.jonny_x));
  if(k.ArrowDown&&vicino&&!c.h){c.piano='scala';c.su=0;g.jonny_y=SOPPALCO_Y+3}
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
// Le gemme pendono dal soffitto, fuori portata: il quadro nasconde l'argano che le cala.
const QUADRO=[645,147,73,62],GEMMA_SU=62,GEMMA_GIU=150,CALA_DA=1050,CALA_MS=1700,ARMEGGIA_X=630,SFORZI=[520,780];
// Angolo dell'ingranaggio: due strattoni a vuoto, e' duro, poi gira. La mano di Jonny segue il piolo.
const giroArgano=t=>t<CALA_DA?-.9+SFORZI.reduce((s,d)=>s+(t>d&&t<d+240?.5*Math.sin((t-d)/240*Math.PI):0),0):-.9+min(t-CALA_DA,CALA_MS)/150;
const vicinoAlQuadro=g=>sulSoppalco(g)&&covoVinto(g)&&!g.quadro&&g.jonny_x>598&&g.treasures1.some(t=>!t.collected);
const gemmeGiu=g=>!!g.quadro&&due-g.quadro.da>CALA_DA+CALA_MS;
function disegnaQuadro(g){
 const ctx=g.screen.ctx,casa=images['casa.png'].img,k=casa.width/800,[x,y,w,h]=QUADRO,q=g.quadro,t=q?due-q.da:0;
 if(!q){ // un riflesso ogni tanto: quel quadro non e' come gli altri
  const u=(due%3200)/900;
  if(u<1){ctx.save();ctx.beginPath();ctx.rect(x+5,y+5,w-10,h-10);ctx.clip();ctx.globalAlpha=.5;ctx.fillStyle='#fff6d0';const a=x-40+u*(w+60);ctx.beginPath();ctx.moveTo(a,y);ctx.lineTo(a+15,y);ctx.lineTo(a-8,y+h);ctx.lineTo(a-23,y+h);ctx.fill();ctx.restore()}
  return
 }
 const u=min(1,t/420),v=1-Math.exp(-t/90)*Math.cos(t/60),gira=giroArgano(t);
 ctx.fillStyle='#1c0d14';ctx.fillRect(x,y,w,h);ctx.fillStyle='#3a2018';ctx.fillRect(x+3,y+3,w-6,3);ctx.fillRect(x+w-6,y+3,3,h-6); // la nicchia
 ctx.save();ctx.translate(x+w-24,y+h/2);ctx.rotate(gira);
 ctx.fillStyle='#8a5a1e';for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillRect(-3,-19,6,7)}
 ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.fillStyle='#d99a34';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.fillStyle='#4a2a12';ctx.fillRect(-2,-10,4,20);ctx.fillRect(-10,-2,20,4);
 ctx.fillStyle='#26122c';ctx.beginPath();ctx.arc(11,0,5,0,7);ctx.fill();ctx.fillStyle='#e8b45a';ctx.beginPath();ctx.arc(11,0,3,0,7);ctx.fill();ctx.restore(); // il piolo
 for(const d of SFORZI){const p=(t-d)/420;if(p>0&&p<1){ctx.fillStyle='rgba(222,178,120,'+(1-p)+')';for(let i=0;i<5;i++)ctx.fillRect(int(x+w-34+i*6),int(y+h/2+10+p*(26+i*5)),3,3)}} // polvere che cade
 ctx.save();ctx.translate(x+10-24*dolce(u),y+4);ctx.rotate((8*v+(t>420?1.2*Math.sin(t/210)*Math.exp(-(t-420)/900):0))*RAD);ctx.fillStyle='rgba(20,8,10,.45)';ctx.fillRect(-6,3,w,h);
 ctx.drawImage(casa,x*k,y*k,w*k,h*k,-10,-4,w,h);ctx.restore()
}
function disegnaGemma(g,t){
 const ctx=g.screen.ctx,i=g.treasures1.indexOf(t);
 if(g.quadro&&!g.quadro.cala&&due-g.quadro.da>CALA_DA){g.quadro.cala=true;suono('carrucola',.6)}
 const u=g.quadro?fascia01(due-g.quadro.da,CALA_DA+i*130,CALA_DA+CALA_MS-260+i*130):0,oscilla=(u>0&&u<1?5:2.2)*Math.sin(due/420+i*1.7);
 t.y=tra(GEMMA_SU,GEMMA_GIU,u);
 const x=t.x+25+oscilla,alto=t.y+8;
 ctx.strokeStyle='#26122c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(t.x+25,0);ctx.lineTo(x,alto);ctx.stroke();ctx.strokeStyle='#c98a4e';ctx.lineWidth=2.5;ctx.stroke();
 ctx.fillStyle='#6d3d24';for(let y=4;y<alto;y+=8)ctx.fillRect(int(tra(t.x+25,x,y/alto))-1,y,3,2);
 if(u<=0){ // in ombra sotto il tetto: si vedono ma non si raggiungono
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(gemmaInOmbra(g),int(x-25),int(t.y),50,50);ctx.restore();
  const v=(due/1700+i/3)%1;if(v<.35)stella(ctx,x-9+i*7,t.y+17,Math.round(5*Math.sin(v/.35*Math.PI)));return
 }
 const vero=t.x;t.x=vero+oscilla;disegnaTesoro(g,t,g.tesoro1_image);t.x=vero
}
let ombraGemma;
function gemmaInOmbra(g){
 if(ombraGemma)return ombraGemma;
 ombraGemma=blank(50,50);const c=ombraGemma.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(g.tesoro1_image.img,0,0,50,50);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(24,10,30,.28)';c.fillRect(0,0,50,50);return ombraGemma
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
 if(c.piano==='soppalco'&&!g.quadro&&g.treasures1.some(t=>!t.collected)){
  if(vicinoAlQuadro(g)){tastoLettera(ctx,'S',748,124,due%700<200);const s=scritta('MOVE THE PAINTING',2);ctx.drawImage(s,int(790-s.width),74)}
 }
 if(!g.nemico.alive&&c.piano!=='scala'&&c.piano!=='soppalco'&&g.treasures1.some(t=>!t.collected)){
  const y=335+Math.round(Math.sin(due/220)*5),x=694;
  ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(x-17,y+17);ctx.lineTo(x+17,y+17);ctx.lineTo(x,y-4);ctx.fill();ctx.fillRect(x-8,y+15,16,17);
  ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(x-12,y+14);ctx.lineTo(x+12,y+14);ctx.lineTo(x,y);ctx.fill();ctx.fillRect(x-5,y+13,10,16)
 }
}
