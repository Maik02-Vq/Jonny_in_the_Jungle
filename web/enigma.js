'use strict';
// ---- Scena 8: l'enigma SUN -------------------------------------------------------
// Le lettere volano davanti al tempio e Jonny le colpisce saltando. Se sbaglia cadono
// frecce, ognuna annunciata a terra. Con SUN tutto crolla e si apre il raggio.
const PORTA_X=425,DISCO_Y=219,SUOLO=492,PAROLA='SUN',LATO=75;
const CASE_X=[189,307,425,543,661],CASA_Y=300,INCAVI=[[355,130],[425,130],[495,130]];
const RAGGIO_L=150;
const mescola=l=>random.sample(l,l.length);

function preparaEnigma(g){
 const posti=mescola([0,1,2,3,4]);
 g.enigma={da:due,fase:'gioco',faseDa:due,parola:'',errori:0,frecce:[],pezzi:[],libero:true,
  // Escono dal disco del portone e vanno al loro posto.
  tessere:['S','U','N','C','D'].map((l,i)=>({l,i,x:PORTA_X,y:DISCO_Y,x0:PORTA_X,y0:DISCO_Y,da:due+250+i*110,posto:posti[i],stato:'viaggio',giro:0}))}
}
const casaTessera=t=>[CASE_X[t.posto]+Math.sin(due/900+t.i*1.7)*17,CASA_Y+Math.sin(due/640+t.i*2.3)*11];
function parti(t,ritardo=0){t.stato='viaggio';t.x0=t.x;t.y0=t.y;t.da=due+ritardo}
function cambiaFase(e,fase){e.fase=fase;e.faseDa=due}

function muoviTessere(g,e){
 for(const t of e.tessere){
  if(t.stato==='viaggio'){
   const u=max(0,min(1,(due-t.da)/620)),k=dolce(u),[x,y]=casaTessera(t);
   t.x=tra(t.x0,x,k);t.y=tra(t.y0,y,k)-46*Math.sin(u*Math.PI);t.giro=(1-u)*Math.sin(u*9)*.5;t.scala=t.y0===DISCO_Y?max(.15,k):1;
   if(u===1)t.stato='vola'
  }else if(t.stato==='vola'){[t.x,t.y]=casaTessera(t);t.scala=1;t.giro=Math.sin(due/760+t.i*1.9)*.09}
  else if(t.stato==='giusta'){ // sale nell'incavo sopra il portone
   const u=min(1,(due-t.da)/520),k=dolce(u),[x,y]=INCAVI[t.incavo];
   t.x=tra(t.x0,x,k);t.y=tra(t.y0,y,k);t.scala=tra(1,.68,k);t.giro=u<1?u*Math.PI*2:0
  }else if(t.stato==='sbagliata'){
   t.giro=Math.sin(due/22)*.16;t.x=t.x0+Math.sin(due/17)*4;
   if(due-t.da>520)parti(t)
  }else if(t.stato==='cade'&&due>=t.da){
   t.vy+=.62;t.y+=t.vy;t.x+=t.vx;t.giro+=t.vg;
   if(t.y>=SUOLO-16+t.i*5){spezzaTessera(g,e,t);t.stato='rotta'}
  }
 }
}
function spezzaTessera(g,e,t){
 const n=5,l=LATO*t.scala/n,o=50/n,suolo=t.y+LATO*t.scala*.36;
 for(let a=0;a<n;a++)for(let b=0;b<n;b++)
  e.pezzi.push({img:t.l,sx:a*o,sy:b*o,l,x:t.x+(a-2)*l,y:t.y+(b-2)*l,suolo:suolo+random.uniform(-7,9),vx:(a-2)*.75+random.uniform(-1.3,1.3),vy:(b-3)*.9-random.uniform(.4,3.6),da:due,vita:random.uniform(900,1900)});
 schegge(g,t.x,suolo-6,14,['#e8dcb8','#b9a77a','#8a7650'],3.4);scuoti(g,3,240,true)
}
function prendiTessera(g,e,t){
 e.libero=false;
 if(t.l===PAROLA[e.parola.length]){
  e.parola+=t.l;
  Object.assign(t,{stato:'giusta',da:due,x0:t.x,y0:t.y,incavo:e.parola.length-1});
  suono('runa_'+e.parola.length,.5);schegge(g,t.x,t.y,16,['#fff6c0','#ffd84a','#ffae27'],3);
  if(e.parola===PAROLA)cambiaFase(e,'vittoria');
  return
 }
 // Sbagliato: le lettere si rimescolano e il tempio si difende.
 e.errori++;e.parola='';suono('enigma_errore',.6);scuoti(g,4,420,true);cambiaFase(e,'errore');
 const posti=mescola([0,1,2,3,4]);
 e.tessere.forEach((q,i)=>{q.posto=posti[i];if(q===t)Object.assign(q,{stato:'sbagliata',da:due,x0:q.x,y0:q.y});else parti(q,250)});
 lanciaFrecce(g,e)
}
// Una freccia mira a Jonny, le altre vanno in corsie diverse, larghe 72 punti.
function lanciaFrecce(g,e){
 const sua=max(60,min(740,g.jonny_x+34)),corsie=Array.from({length:10},(_,i)=>76+i*72).filter(x=>abs(x-sua)>70);
 const altre=mescola(corsie).slice(0,min(6,2+e.errori)).map(x=>x+random.randint(-9,9));
 [sua,...altre].forEach((x,i)=>e.frecce.push({x,y:-100,da:due+450+i*170,vy:8.5,piantata:null}))
}
function muoviFrecce(g,e){
 for(const f of e.frecce){
  if(f.piantata||due<f.da+600)continue;
  if(!f.via){f.via=true;suono('freccia_cade',.3,120)}
  f.vy+=.12;f.y+=f.vy; // y e' la punta
  if(f.y>g.jonny_y+16&&f.y-34<g.jonny_y+88&&abs(f.x-g.jonny_x-34)<20){
   if(!invulnerabile(g))g.life-=10;
   f.via='colpito';f.piantata=due-1e6;schegge(g,f.x,f.y-10,8,['#a9713c','#5fae3c','#e8e8f0'],2);continue
  }
  if(f.y>=SUOLO){f.y=SUOLO;f.piantata=due;suono('freccia_pianta',.45,60);for(let i=0;i<5;i++)schegge(g,f.x,SUOLO,1,['#c9b48a','#8d7a5a'],1.6)}
 }
 e.frecce=e.frecce.filter(f=>!f.piantata||due-f.piantata<1500)
}
// Restituisce vero quando Jonny ha perso tutta la vita.
function aggiornaEnigma(g){
 if(!g.enigma)preparaEnigma(g);
 const e=g.enigma,ctx=g.screen.ctx,t=()=>due-e.faseDa; // si ricalcola: la fase puo' cambiare qui sotto
 if(g.jonny_y>=400)e.libero=true; // una lettera per salto
 muoviTessere(g,e);muoviFrecce(g,e);
 if(e.fase==='errore'&&t()>1250)cambiaFase(e,'gioco');
 if(e.fase==='gioco'&&e.libero){
  const q=e.tessere.filter(t=>t.stato==='vola'&&abs(t.x-g.jonny_x-34)<LATO/2+14&&g.jonny_y+6<t.y+LATO/2-4&&g.jonny_y+90>t.y-LATO/2+4)
   .sort((a,b)=>abs(a.x-g.jonny_x-34)-abs(b.x-g.jonny_x-34))[0];
  if(q)prendiTessera(g,e,q)
 }
 if(e.fase==='vittoria'&&t()>1150){ // giuste e sbagliate: cadono tutte
  cambiaFase(e,'crollo');suono('lettere_crollo',.8);
  e.tessere.sort((a,b)=>b.y-a.y).forEach((q,i)=>Object.assign(q,{stato:'cade',da:due+i*70,vy:-1.5,vx:random.uniform(-.7,.7),vg:random.uniform(-.09,.09)}))
 }
 if(e.fase==='crollo'&&t()>2100){cambiaFase(e,'raggio');suono('raggio',.85)}
 if(e.fase==='raggio'){
  if(t()>330&&!e.botto){e.botto=true;scuoti(g,7,520,true)}
  if(t()>900&&abs(g.jonny_x+34-PORTA_X)<RAGGIO_L/2-22){cambiaFase(e,'sale');e.vy=0;g.is_jumping=false;g.jump_count=15;g.scatto=null;suono('ascesa',.75)}
 }
 if(e.fase==='sale'){
  g.is_jumping=false;g.jump_count=15;
  g.jonny_x+=(PORTA_X-34+Math.sin(t()/330)*6-g.jonny_x)*.1;
  e.vy=min(6.5,e.vy+.05);g.jonny_y-=t()>250?e.vy:0;
  if(g.jonny_y<-110)e.finito??=due
 }
 disegnaEnigma(g,e,ctx);
 return g.life<=0
}
function tastiEnigma(g){
 if(g.enigma?.fase==='sale')g.keys={}
}

// ---- Disegno ---------------------------------------------------------------------
function soleInciso(ctx,forza){ // il disco del portone diventa un sole: e' l'indizio
 ctx.save();ctx.globalCompositeOperation='lighter';
 alone(ctx,PORTA_X,DISCO_Y,84+7*Math.sin(due/420),'255,190,70',.5*forza);
 ctx.translate(PORTA_X,DISCO_Y);ctx.rotate(due/6000);
 for(let i=0;i<12;i++){
  ctx.rotate(Math.PI/6);ctx.globalAlpha=min(1,forza*(i%2?.45:.7)*(.75+.25*Math.sin(due/300+i)));ctx.fillStyle='#ffca55';
  const l=i%2?15:25;ctx.beginPath();ctx.moveTo(34,-6);ctx.lineTo(34+l,0);ctx.lineTo(34,6);ctx.fill()
 }
 ctx.globalAlpha=min(1,.8*forza);ctx.strokeStyle='#ffd873';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,27,0,7);ctx.stroke();ctx.restore()
}
function disegnaTessera(ctx,t,luce,rosso){
 if(t.stato==='rotta'||due<t.da&&t.y0===DISCO_Y&&t.stato==='viaggio')return;
 const l=LATO*(t.scala??1);
 if(t.stato!=='giusta'){ // ombra a terra
  const v=max(0,min(1,(t.y-150)/340));ctx.globalAlpha=.12+.2*v;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(t.x,SUOLO-2,l*.42,6,0,0,7);ctx.fill();ctx.globalAlpha=1
 }
 if(luce>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,t.x,t.y,l*1.05,'255,205,90',luce);ctx.restore()}
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(t.x,t.y);ctx.rotate(t.giro);
 ctx.fillStyle='#1c0f18';ctx.fillRect(-l/2-3,-l/2-3,l+6,l+8);
 ctx.fillStyle='#8a6a38';ctx.fillRect(-l/2,l/2-1,l,5); // spessore della pietra
 ctx.drawImage(images['lettera_'+t.l.toLowerCase()+'.png'].img,-l/2,-l/2,l,l);
 if(rosso){ctx.globalAlpha=.45;ctx.fillStyle='#e8241c';ctx.fillRect(-l/2,-l/2,l,l)}
 if(luce>.3){ctx.globalAlpha=min(.4,luce*.45);ctx.globalCompositeOperation='lighter';ctx.fillStyle='#ffb52e';ctx.fillRect(-l/2,-l/2,l,l)}
 ctx.restore()
}
function disegnaFreccia(ctx,f){
 if(f.via==='colpito'||due<f.da)return;
 if(!f.piantata){ // avviso a terra: dove cadra'
  const k=min(1,(due-f.da)/600),b=Math.floor(due/90)%2;
  ctx.globalAlpha=.35+.35*k;ctx.fillStyle='#12060a';ctx.beginPath();ctx.ellipse(f.x,SUOLO,8+12*k,3+3*k,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(due<f.da+600){ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(f.x-12,SUOLO-31);ctx.lineTo(f.x+12,SUOLO-31);ctx.lineTo(f.x,SUOLO-11);ctx.fill();ctx.fillStyle=b?'#ff5a36':'#ffd84a';ctx.beginPath();ctx.moveTo(f.x-7,SUOLO-28);ctx.lineTo(f.x+7,SUOLO-28);ctx.lineTo(f.x,SUOLO-16);ctx.fill();return}
 }
 const eta=f.piantata?due-f.piantata:0;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=eta>1000?max(0,1-(eta-1000)/500):1;
 ctx.translate(f.x,f.y+(f.piantata?7:0));if(f.piantata)ctx.rotate(Math.sin(eta/16)*.09*Math.exp(-eta/170));
 if(!f.piantata){ctx.globalAlpha=.3;ctx.fillStyle='#ffffff';ctx.fillRect(-4,-170,2,80);ctx.fillRect(3,-150,2,56);ctx.globalAlpha=1}
 ctx.drawImage(images['freccia_destra.png'].img,21,2,8,47,-10,-117,20,117);
 ctx.restore()
}
function disegnaPezzi(ctx,e){
 e.pezzi=e.pezzi.filter(p=>due-p.da<p.vita);
 ctx.save();ctx.imageSmoothingEnabled=false;
 for(const p of e.pezzi){
  p.vy+=.42;p.x+=p.vx;p.y+=p.vy;
  if(p.y>p.suolo){p.y=p.suolo;p.vy*=-.34;p.vx*=.6;if(abs(p.vy)<.8)p.vy=0}
  const u=(due-p.da)/p.vita,l=p.l*(1-.55*u); // si consumano in polvere
  ctx.globalAlpha=min(1,3*(1-u));ctx.drawImage(images['lettera_'+p.img.toLowerCase()+'.png'].img,p.sx,p.sy,10,10,int(p.x-l/2),int(p.y-l/2),l,l)
 }
 ctx.restore()
}
// Dietro a Jonny: bracieri, sole, incavi, lettere, frecce.
function disegnaEnigma(g,e,ctx){
 const t=due-e.faseDa,vinta=['vittoria','crollo','raggio','sale'].includes(e.fase),luminoso=e.fase==='raggio'||e.fase==='sale';
 const buio=e.fase==='vittoria'?.25*min(1,t/600):e.fase==='crollo'?.25:luminoso?.25+.25*min(1,t/500+(e.fase==='sale'?1:0)):0;
 if(buio){ctx.fillStyle='rgba(8,5,20,'+buio+')';ctx.fillRect(0,0,800,600)}
 [[169,383],[682,383]].forEach(([x,y],i)=>{
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y-22,72+6*Math.sin(due/110+i),'255,140,45',.36+.08*Math.sin(due/77+i*2));ctx.restore();fiamma(ctx,due,x,y,.72,i*20)
 });
 soleInciso(ctx,vinta?1.1:.72+.16*Math.sin(due/520)+min(.3,e.errori*.12));
 raggioPortone(ctx,e);
 INCAVI.forEach(([x,y],i)=>{ // incavi vuoti: tre lettere
  ctx.fillStyle='rgba(12,8,18,.72)';ctx.fillRect(x-28,y-28,56,56);
  ctx.strokeStyle=i===e.parola.length&&!vinta?(Math.floor(due/300)%2?'#ffd84a':'#c98a2e'):'#c98a2e';ctx.lineWidth=3;ctx.strokeRect(x-28.5,y-28.5,57,57)
 });
 // Dopo un errore la lettera giusta ogni tanto brilla; dopo due brilla sempre.
 const aiuto=!vinta&&e.errori&&e.fase==='gioco'?(e.errori>1?.75+.25*Math.sin(due/170):max(0,Math.sin(due/520))**3):0;
 for(const q of e.tessere){
  const giusta=q.stato==='giusta',luce=giusta?(vinta?.9:.55):q.stato==='vola'&&q.l===PAROLA[e.parola.length]?aiuto*.8:0;
  disegnaTessera(ctx,q,luce,q.stato==='sbagliata')
 }
 disegnaPezzi(ctx,e);
 for(const f of e.frecce)disegnaFreccia(ctx,f);
 if(luminoso)disegnaRaggio(g,e,ctx,false);
 if(e.fase==='gioco'&&due-e.da<6500&&due-e.da>900)avviso(g,'JUMP INTO THE LETTERS',530);
 else if(e.fase==='gioco'&&e.errori>1)avviso(g,'WHAT LIGHTS UP THE DAY?',530);
 else if(e.fase==='raggio'&&t>2200)avviso(g,'STEP INTO THE LIGHT',540)
}
let fascioLuce,striscie;
function preparaRaggio(){
 fascioLuce=blank(200,8);
 let c=fascioLuce.getContext('2d'),l=c.createLinearGradient(0,0,200,0);
 for(const [p,t] of[[0,'255,150,30,0'],[.16,'255,175,55,.2'],[.3,'255,200,90,.5'],[.42,'255,232,160,.8'],[.5,'255,250,225,.95'],[.58,'255,232,160,.8'],[.7,'255,200,90,.5'],[.84,'255,175,55,.2'],[1,'255,150,30,0']])l.addColorStop(p,'rgba('+t+')');
 c.fillStyle=l;c.fillRect(0,0,200,8);
 striscie=blank(150,512);c=striscie.getContext('2d');
 for(let i=0;i<46;i++){
  const x=int(caso(i)*150),h=30+caso(i+50)*150,y=caso(i+99)*512,centro=1-abs(x-75)/75;
  c.fillStyle='rgba(255,248,210,'+(.12+.4*centro*caso(i+7)).toFixed(2)+')';
  for(const d of[-512,0])c.fillRect(x,int(y+d),i%3?2:3,h)
 }
}
// Il raggio e' in due strati: il fascio dietro a Jonny, bagliore e scintille davanti.
function disegnaRaggio(g,e,ctx,davanti){
 if(!fascioLuce)preparaRaggio();
 const sale=e.fase==='sale',t=due-e.faseDa+(sale?5000:0),arriva=min(1,t/330),apre=dolce((t-330)/650),battito=1+.05*Math.sin(due/140);
 const largo=(10+(RAGGIO_L+40)*apre)*battito*(e.finito?1.6:1),alto=SUOLO*arriva;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
 if(!davanti){
  for(let i=0;i<12;i++){ // lame di luce che girano dall'alto
   const a=Math.PI/2+(i-5.5)*.25+Math.sin(due/1900+i)*.07;
   ctx.globalAlpha=apre*(.07+.05*Math.sin(due/400+i*2));ctx.fillStyle='#ffd873';ctx.beginPath();ctx.moveTo(PORTA_X,-40);
   ctx.lineTo(PORTA_X+Math.cos(a-.045)*760,-40+Math.sin(a-.045)*760);ctx.lineTo(PORTA_X+Math.cos(a+.045)*760,-40+Math.sin(a+.045)*760);ctx.fill()
  }
  ctx.globalAlpha=.85;ctx.drawImage(fascioLuce,PORTA_X-largo/2,0,largo,alto);
  if(apre>0){
   ctx.beginPath();ctx.rect(PORTA_X-largo*.39,0,largo*.78,SUOLO);ctx.save();ctx.clip();
   const s=(due*.42)%512;ctx.globalAlpha=.75*apre;ctx.drawImage(striscie,PORTA_X-largo*.39,-s,largo*.78,512);ctx.drawImage(striscie,PORTA_X-largo*.39,512-s,largo*.78,512);ctx.restore();
   ctx.save();ctx.translate(PORTA_X,SUOLO);ctx.scale(1,.24);alone(ctx,0,0,190*apre*battito,'255,205,100',.95);ctx.restore(); // pozza di luce
   for(let i=0;i<3;i++){const u=(due/1500+i/3)%1;ctx.globalAlpha=.75*apre*(1-u);ctx.strokeStyle='#fff0b0';ctx.lineWidth=3-2*u;ctx.beginPath();ctx.ellipse(PORTA_X,SUOLO,40+110*u,(40+110*u)*.2,0,0,7);ctx.stroke()}
  }
 }else{
  ctx.globalAlpha=(sale?.22:.3)*apre;ctx.drawImage(fascioLuce,PORTA_X-largo*.36,0,largo*.72,SUOLO);
  for(let i=0;i<44;i++){ // scintille che salgono
   const u=(due/(1500+caso(i)*1500)+caso(i+20))%1,l=2+caso(i+60)*3;
   ctx.globalAlpha=apre*Math.sin(u*Math.PI);ctx.fillStyle=i%3?'#ffe08a':'#ffffff';
   ctx.fillRect(PORTA_X+(caso(i+40)-.5)*largo*.86+Math.sin(due/420+i)*6,SUOLO-u*(SUOLO+30),l,l*(sale?3:1.6))
  }
  if(sale){ // due spirali di luce attorno a Jonny
   for(let i=0;i<26;i++){
    const f=i/26,a=due/150+f*9+(i%2)*Math.PI,x=PORTA_X+Math.cos(a)*(34+10*f),y=g.jonny_y+100-f*110+Math.sin(a)*8;
    ctx.globalAlpha=.9*(1-f*.6)*min(1,(due-e.faseDa)/500);ctx.fillStyle=i%3?'#ffd84a':'#fffbe0';ctx.fillRect(x-2,y-2,4,4)
   }
   alone(ctx,g.jonny_x+34,g.jonny_y+50,86,'255,235,170',.28)
  }
  const lampo=t>330&&t<700?1-(t-330)/370:0; // il raggio tocca terra
  if(lampo){ctx.globalAlpha=lampo*.8;ctx.fillStyle='#fff3c8';ctx.fillRect(0,0,800,600)}
 }
 ctx.restore()
}
// Dopo Jonny.
function disegnaDavantiEnigma(g){
 const ctx=g.screen.ctx,e=g.enigma,id=g.current_background;
 if(id!==8){
  if(e){g.arrivoLuce=e.finito?due:null;g.enigma=null}
  const u=g.arrivoLuce!=null?(due-g.arrivoLuce)/900:1; // nella scena 9 si esce dalla luce
  if(id===9&&u<1){ctx.globalAlpha=1-u;ctx.fillStyle='#fff6d8';ctx.fillRect(0,0,800,600);ctx.globalAlpha=1}
  return
 }
 if(!e)return;
 if(e.fase==='raggio'||e.fase==='sale')disegnaRaggio(g,e,ctx,true);
 if(e.finito){ctx.globalAlpha=min(1,(due-e.finito)/420);ctx.fillStyle='#fff6d8';ctx.fillRect(0,0,800,600);ctx.globalAlpha=1}
}
