'use strict';
// ---- Scene 6 e 7: Jana, la grotta dei pipistrelli, la trappola e la fuga -------

// Corsa veloce: due tocchi rapidi sulla stessa freccia, il secondo tenuto premuto. Vale sempre, tranne in canoa e in volo;
// il gioco la spiega qui, nella fuga dalla frana. Sul sentiero della scena 2, in prospettiva, anche con su e giu'.
// Passa da input(), quindi vale anche per i pulsanti sullo schermo.
const DOPPIO_TOCCO=320,PASSO_JONNY=3,PASSO_SCATTO=6,SENZA_SCATTO=new Set([15,16,18,19,20,21,22]);
const frecceScatto=g=>g.current_background===2?['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']:['ArrowRight','ArrowLeft'];
function toccoFreccia(g,key){
 if(!frecceScatto(g).includes(key))return;
 const t=g.toccoFreccia;
 if(t&&t.key===key&&due-t.da<DOPPIO_TOCCO)g.scatto=key;
 g.toccoFreccia={key,da:due}
}
// Chiamata a ogni fotogramma prima del movimento.
function aggiornaScatto(g){
 const f=g.fuga;
 if(f?.morte)g.keys={};
 else if(f?.salvo){g.keys={ArrowRight:true};g.scatto='ArrowRight'}
 if(g.scatto&&(!g.keys[g.scatto]||!frecceScatto(g).includes(g.scatto)||SENZA_SCATTO.has(g.current_background)||g.is_on_canoa))g.scatto=null;
 g.velocity=g.scatto?PASSO_SCATTO:PASSO_JONNY
}

// ---- Jana --------------------------------------------------------------------
function disegnaJana(g){
 const j=g.jana_data,ctx=g.screen.ctx,dx=g.jonny_x-j.x,y=j.y-10,t=due/1000;
 let serie='jana',i=Math.floor(due/170)%8;
 if(j.image==='profilo'){serie='jana_parla';i=Math.floor(due/130)%8}
 else if(!j.interacted){serie='jana_aiuto';i=Math.floor(due/95)%8}
 ctx.fillStyle='rgba(20,24,10,.32)';ctx.beginPath();ctx.ellipse(j.x+32,y+93,27,5,0,0,7);ctx.fill();
 const salta=serie==='jana_aiuto'?Math.round(max(0,Math.sin(t*5.2))*7):0; // saltella per farsi vedere
 fotogramma(serie,i,ctx,j.x,y-salta,serie==='jana_parla'&&dx>0?-1:1,serie==='jana_parla'?27:32)
}
// La reliquia del sole avvolge Jonny e lo porta nella grotta.
function* risucchio(g){
 prendiPezzo(g,1,400,290); // la reliquia di Jana e' il primo pezzo del disco
 const ctx=g.screen.ctx,x0=g.jonny_x+34,y0=g.jonny_y+48,durata=1500,da=due;
 spostaTela(0,0);
 for(let t=0;t<durata;t=due-da){
  const u=t/durata,x=tra(x0,400,dolce(min(1,u*1.6))),y=tra(y0,290,dolce(min(1,u*1.6))),k=1-.85*max(0,(u-.55)/.45)**2;
  disegnaSfondo(g);disegnaPaesaggio(g);
  ctx.fillStyle='rgba(16,8,24,'+.55*min(1,u*2.4)+')';ctx.fillRect(0,0,800,600);
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<12;i++){ // raggi del sole
   ctx.save();ctx.rotate(i*Math.PI/6+t/900);ctx.globalAlpha=min(1,u*3)*(i%2?.16:.26);ctx.fillStyle='#ffcf4a';
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(520,-34);ctx.lineTo(520,34);ctx.fill();ctx.restore()
  }
  ctx.globalAlpha=1;alone(ctx,0,0,150+20*Math.sin(t/60),'255,214,90',.7);ctx.restore();
  for(let i=0;i<22;i++){ // scintille a spirale
   const v=(t/700+caso(i))%1,a=i*2.4+t/260+v*4,r=(1-v)*190;stella(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,i%3?2:4)
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(u*u*Math.PI*6);ctx.scale(k,k);fotogramma('salto',2,ctx,-34,-48);ctx.restore();
  if(u>.8){ctx.fillStyle='rgba(255,246,210,'+(u-.8)/.2+')';ctx.fillRect(0,0,800,600)}
  yield 1000/60
 }
 g.is_jumping=false;g.jump_count=15
}

// ---- La grotta ----------------------------------------------------------------
const FIACCOLE=[[248,214,.7],[249,349,1.1],[517,349,1.2],[605,353,.55]],PIEDISTALLO=[420,322];
const GROTTA_X=656; // senza la reliquia non si esce
function luciGrotta(ctx){
 ctx.save();ctx.globalCompositeOperation='lighter';
 FIACCOLE.forEach(([x,y,k],i)=>alone(ctx,x,y,54*k+5*Math.sin(due/90+i*3),'255,150,50',.34+.08*Math.sin(due/130+i*2)+.05*Math.sin(due/47+i)));
 ctx.restore();
 FIACCOLE.forEach(([x,y,k],i)=>{ // lingue di fuoco che salgono
  for(let n=0;n<7;n++){
   const u=(due/520+caso(n+i*9))%1,l=max(1,Math.round((1-u)*6*k));
   ctx.globalAlpha=1-u*.8;ctx.fillStyle=u<.3?'#fff0a0':u<.6?'#ffb03a':'#e8542a';
   ctx.fillRect(int(x+(caso(n+i*5)-.5)*9*k+Math.sin(due/110+n)*2-l/2),int(y+6*k-u*24*k),l,l+1)
  }
 });
 for(let i=0;i<26;i++){ // pulviscolo nel fascio di luce
  const u=(due/1000*(.02+caso(i)*.03)+caso(i+30))%1,v=caso(i+60),x=tra(450,330,u)+(v-.5)*tra(40,110,u)+Math.sin(due/900+i)*6,y=tra(40,420,u);
  ctx.globalAlpha=.25+.45*max(0,Math.sin(due/500+i*1.7));ctx.fillStyle='#f4ffe8';ctx.fillRect(int(x),int(y),2,2)
 }
 ctx.globalAlpha=1;
 for(let i=0;i<3;i++){ // gocce dal soffitto
  const u=(due/2600+caso(i+3))%1,x=[118,472,700][i],y=[330,120,280][i];
  if(u<.32){ctx.fillStyle='#bfe9f2';ctx.fillRect(x,int(y+(480-y)*(u/.32)**2),2,6)}
  else if(u<.42){ctx.globalAlpha=1-(u-.32)*10;ctx.fillStyle='#d8f6ff';const r=(u-.32)*120;ctx.fillRect(int(x-r),482,3,2);ctx.fillRect(int(x+r),482,3,2);ctx.globalAlpha=1}
 }
}
function disegnaPiedistallo(ctx,giu=0){
 const [x,y]=PIEDISTALLO,p=(tinta,a,b,l,h)=>{ctx.fillStyle=tinta;ctx.fillRect(x-a,y+b+giu,l,h)};
 ctx.save();ctx.beginPath();ctx.rect(x-60,0,120,478);ctx.clip();
 p('#1a1420',42,0,84,16);p('#a48a5c',39,3,78,10);p('#d9c08a',39,3,78,3);
 p('#1a1420',30,16,60,150);p('#7d6847',27,16,54,150);p('#a48a5c',27,16,14,150);p('#57482f',17,16,10,150);
 for(let i=0;i<5;i++)p('#3a2e20',27,38+i*26,54,3);
 p('#3a2e20',9,48,18,18);p('#d9a441',6,51,12,12);p('#3a2e20',3,54,6,6); // il sole inciso
 ctx.restore();
 ctx.fillStyle='#1a1420';ctx.fillRect(x-38,474,76,6);ctx.fillStyle='#8a744d';ctx.fillRect(x-36,470,72,6)
}
let ombraTrappola;
function buio(ctx,x,y,alfa){ // ombra nera che lascia in luce solo la reliquia
 if(!ombraTrappola){
  ombraTrappola=blank(400,300);
  const c=ombraTrappola.getContext('2d'),l=c.createRadialGradient(200,150,14,200,150,120);
  l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(.3,'rgba(4,0,8,.35)');l.addColorStop(.65,'rgba(4,0,8,.86)');l.addColorStop(1,'rgba(2,0,5,1)');
  c.fillStyle=l;c.fillRect(0,0,400,300)
 }
 ctx.save();ctx.globalAlpha=alfa;ctx.imageSmoothingEnabled=true;ctx.drawImage(ombraTrappola,x-560,y-420,1120,840);ctx.restore()
}
function avviso(g,testo,y=120,k=3){
 const s=scritta(testo,k);g.screen.ctx.drawImage(s,int(400-s.width/2),y)
}
const vivi=g=>g.pipistrelli.filter(p=>p.alive);
function preparaGrotta(g){
 g.grotta={da:due,liberi:null};
 g.nemico.bullets.length=0;
 // Sei pipistrelli appesi al soffitto; si svegliano a coppie.
 g.pipistrelli=[[560,28,0],[660,34,0],[250,36,1],[620,26,1],[180,30,2],[480,34,2]].map(([x,y,gruppo],i)=>(
  {x,y,casa:[x,y],gruppo,i,alive:true,stato:'dorme',da:due,verso:1,morto:null}))
}
function disegnaReliquia(g,ctx,x,y,accesa){
 const img=g.tesoro4_image,su=accesa?Math.round(Math.sin(due/420)*4)-4:0;
 if(accesa){
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+40,y+40+su,95+8*Math.sin(due/200),'255,190,60',.6);ctx.restore();
  ctx.imageSmoothingEnabled=false;ctx.drawImage(brillio(img.img),Math.floor((due/1000*.6)%1*LAMPI)*100,0,100,100,x,y+su,80,80);
  for(let i=0;i<4;i++){const v=(due/900+i/4)%1,n=int(due/900+i/4)+i*13;stella(ctx,x+8+caso(n)*64,y+6+caso(n+5)*64+su,Math.round(Math.sin(v*Math.PI)*5))}
 }else g.screen.blit(img,[x,y])
}
// Chiamata subito dopo lo sfondo della scena 7.
function drawTemple(g){
 const ctx=g.screen.ctx,idolo=g.treasures4[0];
 if(!g.grotta)preparaGrotta(g);
 idolo.x=380;idolo.y=250;
 if(g.fuga){disegnaGalleria(g,ctx);return}
 const s=g.grotta;
 luciGrotta(ctx);disegnaPiedistallo(ctx);
 if(s.liberi===null){
  if(!vivi(g).length)s.liberi=due;
  disegnaReliquia(g,ctx,idolo.x,idolo.y,false);
  ctx.globalAlpha=.35;ctx.fillStyle='#0a0612';ctx.fillRect(384,254,72,72);ctx.globalAlpha=1;
  return
 }
 // Vinti i pipistrelli la grotta si spegne: qualcosa non va in quella reliquia.
 const u=min(1,(due-s.liberi)/900),vicino=max(0,1-abs(g.jonny_x-idolo.x)/220),respiro=.5+.5*Math.sin(due/(420-200*vicino));
 buio(ctx,420,290,u*(.82+.1*respiro*vicino));
 disegnaReliquia(g,ctx,idolo.x,idolo.y,true);
 // Si puo' prendere subito, appena le due figure si toccano.
 if(g.jonny_x+58>idolo.x+8&&g.jonny_x+12<idolo.x+72&&g.jonny_y+8<idolo.y+72&&g.jonny_y+94>idolo.y+8){iniziaFuga(g);return}
 if(u<1)return;
 const n=3+Math.round(vicino*9); // polvere che cola dal soffitto sopra il tesoro
 for(let i=0;i<n;i++){const v=(due/900+caso(i+70))%1;ctx.globalAlpha=.7*(1-v);ctx.fillStyle='#c9b48a';ctx.fillRect(int(345+caso(i+80)*150),int(40+v*v*420),2,3+int(v*4))}
 ctx.globalAlpha=1;
 if(vicino>.35&&Math.floor(due/700)!==s.tremito){s.tremito=Math.floor(due/700);scuoti(g,1.4,260,true)}
}

// ---- Pipistrelli ----------------------------------------------------------------
const PICCHIATA=1900,AVVISO=480;
function muoviPipistrello(g,p){
 const t=due-p.da,passa=stato=>{p.stato=stato;p.da=due};
 if(p.stato==='sveglia'){ // si stacca dal soffitto
  const u=min(1,t/700);p.y=p.casa[1]+70*u+30*Math.sin(u*Math.PI);
  if(u===1){p.cx=p.x;p.cy=p.y;p.pausa=700+p.i*330;passa('vola')}
 }else if(p.stato==='vola'){
  p.x=max(70,min(680,p.cx+Math.sin(t/760+p.i)*46-Math.sin(p.i)*46));p.y=p.cy+Math.sin(t/330)*13;
  p.verso=g.jonny_x>p.x?1:-1;
  // Uno alla volta: gli altri aspettano il loro turno.
  if(t>p.pausa&&!g.pipistrelli.some(q=>q.alive&&(q.stato==='punta'||q.stato==='picchia'&&due-q.da<900)))passa('punta')
 }else if(p.stato==='punta'){
  p.y+=-.5;
  if(t>AVVISO){
   const lato=p.x<g.jonny_x?1:-1,dx=max(210,abs(g.jonny_x-p.x));
   Object.assign(p,{x0:p.x,y0:p.y,dx:lato*dx,verso:lato});passa('picchia')
  }
 }else if(p.stato==='picchia'){
  const u=t/PICCHIATA;
  p.x=p.x0+2*p.dx*u;p.y=p.y0+(g.jonny_base+4-p.y0)*Math.sqrt(max(0,Math.sin(min(1,u)*Math.PI)));
  if(u>=1||p.x<-70||p.x>790){
   p.x=max(70,min(680,p.x));p.cx=p.x;p.y=p.cy=min(p.y,120+p.i%3*25);p.pausa=900+random.randint(0,900);passa('vola')
  }
 }
}
// Vero quando Jonny ha perso tutta la vita (o e' stato preso dalla frana).
function aggiornaGrotta(g){
 if(g.fuga)return aggiornaFuga(g);
 const ctx=g.screen.ctx,s=g.grotta;
 g.jonny_base=400;
 g.jonny_x=min(g.jonny_x,GROTTA_X);
 g.jonny_rect=pygame.Rect(g.jonny_x+12,g.jonny_y+8,46,86);
 const svegli=vivi(g),gruppo=svegli.length?min(...svegli.map(p=>p.gruppo)):3;
 for(const p of g.pipistrelli){
  if(p.alive){
   if(p.stato==='dorme'&&p.gruppo<=gruppo&&due-s.da>1100+p.i%2*500){p.stato='sveglia';p.da=due}
   if(p.stato!=='dorme')muoviPipistrello(g,p);
   for(const b of g.bullets)if(p.stato!=='dorme'&&b.x>p.x-4&&b.x<p.x+84&&b.y>p.y-6&&b.y<p.y+84){
    p.alive=false;py_remove(g.bullets,b);schegge(g,p.x+40,p.y+40,16,['#3a2145','#6b3f7d','#1d1026','#ffae27']);break
   }
   if(p.alive&&g.jonny_rect.colliderect(pygame.Rect(p.x+16,p.y+14,48,48))&&!invulnerabile(g)&&!p.morso){g.life-=10;p.morso=true}
   if(p.stato==='vola')p.morso=false;
  }
  if(!p.alive&&p.morto===null){p.morto=due;p.giro=random.choice([-1,1]);g.score+=100}
  disegnaPipistrello(g,ctx,p)
 }
 if(s.liberi===null){
  if(due-s.da<3600&&Math.floor(due/260)%4)avviso(g,'BATS! SHOOT OR WHIP THEM',110);
  else if(g.jonny_x>=GROTTA_X)avviso(g,'THE BATS GUARD THE WAY',110)
 }else if(g.jonny_x>=GROTTA_X)avviso(g,'THE WAY IS SEALED. TAKE THE SECOND PIECE',110);
 return g.life<=0
}
function disegnaPipistrello(g,ctx,p){
 const x=int(p.x),y=int(p.y);
 if(p.morto!==null){ // cade avvitandosi e svanisce a terra
  const t=due-p.morto;
  if(t>1100)return;
  const v=p.spinta??[0,0],giu=min(t*t*(p.spinta?.0021:.0011)-v[1]*t,max(0,428-p.y)); // la pietra lo sbalza via
  ctx.save();ctx.globalAlpha=t<700?1:max(0,1-(t-700)/400);
  ctx.translate(x+40+v[0]*t,y+36+giu);ctx.rotate(p.giro*min(t,650)/170);
  lampeggia(ctx,t<90?1:0,()=>fotogramma('pipistrello_morto',Math.floor(t/110)%2,ctx,-40,-36,1,40));ctx.restore();return
 }
 if(p.stato==='dorme'){fotogramma('pipistrello_dorme',Math.floor(due/600+p.i*.5)%2,ctx,x,y,1,40);return}
 const t=due-p.da,punta=p.stato==='punta',picchia=p.stato==='picchia'&&t<PICCHIATA*.42;
 ctx.fillStyle='rgba(0,0,0,'+(.1+.16*max(0,min(1,p.y/400))).toFixed(2)+')';ctx.beginPath();ctx.ellipse(x+40,490,24,5,0,0,7);ctx.fill();
 fotogramma(picchia?'pipistrello_picchia':'pipistrello',picchia?Math.floor(due/60)%2:Math.floor(due/(punta?28:58)+p.i*3)%8,ctx,x+(punta?int(Math.sin(due/18)*2):0),y,p.verso,40);
 if(punta){ // occhi accesi: sta per attaccare
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+40,y+20,26,'255,40,40',.8);ctx.restore();
  const s=scritta('!',3,'#ffd0b0','#ef3524');ctx.drawImage(s,x+32,y-26)
 }
}

// ---- La fuga --------------------------------------------------------------------
// Presa la reliquia la grotta crolla. La galleria scorre, la frana insegue Jonny:
// camminando lo raggiunge, correndo no. I massi cadono dove arriverebbe camminando.
const FUGA_LUNGA=1900,GRAZIA=3800,FRANA=4.35,CADUTA=850;
function iniziaFuga(g){
 prendiPezzo(g,2,420,290);g.treasures4[0].collected=true;g.score+=100;g.jonny_treasure_sound.play();
 g.fuga={da:due,cam:0,frana:-330,massi:[],prossimo:due+900,corso:false,salvo:false,morte:null,n:0};
 schegge(g,420,290,20,LAMPO,4);scuoti(g,7,700,true)
}
function endQuake(g){ // Jonny e' uscito: la scena seguente comincia da ferma
 g.fuga=null;g.scatto=null;g.scossa=null;spostaTela(0,0);g.is_jumping=false;g.jump_count=15;g.jonny_y=500
}
function disegnaGalleria(g,ctx){
 const f=g.fuga,img=g.background_images[7].img,u=min(1,(due-f.da)/700);
 for(let n=Math.floor(f.cam/800);n<=Math.floor((f.cam+799)/800);n++){ // il tempio e il suo specchio si alternano
  const x=int(n*800-f.cam);
  ctx.save();ctx.translate(x,0);if(n%2){ctx.translate(800,0);ctx.scale(-1,1)}
  ctx.drawImage(img,0,0,800,600);luciGrotta(ctx);
  if(n===0)disegnaPiedistallo(ctx,u*70);
  ctx.restore()
 }
 ctx.fillStyle='rgba(6,0,10,.28)';ctx.fillRect(0,0,800,600);
 const luce=max(0,(f.cam-FUGA_LUNGA+700)/700); // l'uscita
 if(luce>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,820+(1-luce)*300,380,330,'255,220,140',.85);ctx.restore()}
 for(const m of f.massi)if(!m.rotto){ // l'ombra a terra avvisa dove cade
  const v=min(1,(due-m.da)/CADUTA),x=m.x-f.cam;
  ctx.fillStyle='rgba(10,0,6,'+(.25+.45*v)+')';ctx.beginPath();ctx.ellipse(x,488,12+30*v,3+6*v,0,0,7);ctx.fill();
  if(Math.floor(due/90)%2){ctx.strokeStyle='#ef3524';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,488,42,9,0,0,7);ctx.stroke()}
 }
}
function masso(f,x){f.massi.push({x,da:due,r:random.randint(27,36),giro:random.uniform(-4,4),rotto:0})}
function aggiornaFuga(g){
 const f=g.fuga,t=due-f.da;
 if(f.morte)return due-f.morte>1000;
 if(g.scatto)f.corso=true;
 if(!f.salvo){
  scuoti(g,2.6,400);
  if(g.jonny_x>330&&f.cam<FUGA_LUNGA){const d=min(g.jonny_x-330,FUGA_LUNGA-f.cam);f.cam+=d;g.jonny_x-=d}
  if(f.cam>=FUGA_LUNGA&&g.jonny_x>420){f.salvo=true;f.massi=f.massi.filter(m=>m.rotto)}
 }
 const x=f.cam+g.jonny_x+34,corre=!!g.scatto;
 if(t>GRAZIA&&!f.salvo)f.frana=max(f.frana+FRANA,x-375-260*max(0,1-(t-GRAZIA)/900)); // sempre alle calcagna
 if(due>f.prossimo&&!f.salvo){
  // I primi massi cadono lontano: servono a capire. Poi mirano a chi cammina o sta fermo.
  f.n++;f.prossimo=due+(t<GRAZIA-CADUTA?420:330);
  if(t<GRAZIA-CADUTA)masso(f,x+(f.n%2?190+caso(f.n)*120:-170-caso(f.n)*60));
  else{
   const cammina=CADUTA/1000*60*PASSO_JONNY;
   if(!corre)masso(f,x+(g.keys.ArrowRight?cammina:0)+random.randint(-12,12));
   else masso(f,x+random.randint(-20,60)); // gli cade alle spalle
   if(f.n%2)masso(f,x+cammina*2+190+caso(f.n)*90)
  }
 }
 let preso=!f.salvo&&t>GRAZIA&&f.frana>x-14;
 for(const m of f.massi){
  if(m.rotto)continue;
  const v=(due-m.da)/CADUTA,y=-60+518*v*v;
  if(t>GRAZIA-200&&abs(m.x-x)<m.r+13&&y+m.r>g.jonny_y+14&&y-m.r<g.jonny_y+92)preso=true;
  if(v>=1||preso&&abs(m.x-x)<m.r+13){
   m.rotto=due;
   schegge(g,m.x-f.cam,470,12,['#8f8a80','#5b5550','#c9c2b2','#3a2e36'],4)
  }
 }
 f.massi=f.massi.filter(m=>(!m.rotto||due-m.rotto<2600)&&m.x-f.cam>-120);
 if(preso){
  f.morte=due;g.life=0;g.vita=0;g.is_jumping=false;
  schegge(g,g.jonny_x+34,g.jonny_y+50,26,['#8f8a80','#5b5550','#c9c2b2','#ef3524'],5);scuoti(g,12,500)
 }
 return false
}
function disegnaMasso(g,ctx,x,y,r,giro){
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.rotate(Math.round(giro*4)/4);ctx.drawImage(g.rock_image.img,-r,-r,2*r,2*r);ctx.restore()
}
function disegnaTravolto(g,ctx,x){ // steso sotto i massi
 const t=due-g.fuga.morte,k=min(1,t/160);
 ctx.save();ctx.translate(x+34,494);ctx.rotate(-1.45*k);fotogramma('colpito',2,ctx,-34,-94+14*k);ctx.restore();
 [[-30,24,0],[18,28,60],[52,22,130],[-4,30,200]].forEach(([dx,r,da])=>{const v=min(1,(t-da)/190);if(v>0)disegnaMasso(g,ctx,x+34+dx,490-r+4-(1-v*v)*300,r,dx+v)})
}
// Davanti a Jonny: massi, polvere, frana e scritte.
function disegnaFuga(g){
 const f=g.fuga,ctx=g.screen.ctx;
 if(!f)return;
 const t=due-f.da;
 for(const m of f.massi){
  const x=m.x-f.cam;
  if(!m.rotto){const v=min(1,(due-m.da)/CADUTA);disegnaMasso(g,ctx,x,-60+518*v*v,m.r,m.giro*v*2);continue}
  const u=(due-m.rotto)/2600;ctx.globalAlpha=u<.7?1:(1-u)/.3; // frammenti a terra
  disegnaMasso(g,ctx,x-16,482,10,1);disegnaMasso(g,ctx,x+12,484,8,2);disegnaMasso(g,ctx,x+30,486,5,3);
  if(u<.16)for(let i=0;i<6;i++){ctx.globalAlpha=.5*(1-u/.16);ctx.fillStyle='#d9c49a';const l=8+u*110;ctx.fillRect(int(x-40+i*15-l/2),int(478-caso(i)*22-u*120-l/2),l,l)}
  ctx.globalAlpha=1
 }
 for(let i=0;i<34;i++){ // sassolini e polvere dal soffitto
  const v=(due/(600+caso(i)*500)+caso(i+50))%1;ctx.globalAlpha=.8*(1-v*.6);ctx.fillStyle=i%3?'#c9b48a':'#6b6259';
  ctx.fillRect(int(mod(caso(i+9)*860-f.cam*(.8+caso(i)*.4),860)-30),int(30+v*v*470),2+i%3,3+i%4)
 }
 ctx.globalAlpha=1;
 const x=f.frana-f.cam+(f.morte?60*min(1,(due-f.morte)/300):0);
 if(x>-160&&!f.salvo){ // la frana: buio, polvere e massi che rotolano
  const l=ctx.createLinearGradient(x-90,0,x+30,0);l.addColorStop(0,'#07030a');l.addColorStop(1,'rgba(7,3,10,0)');
  ctx.fillStyle=l;ctx.fillRect(0,0,max(0,x+30),600);
  for(let i=0;i<26;i++){const u=(due/500+caso(i))%1,r=10+u*26;ctx.globalAlpha=.55*(1-u);ctx.fillStyle=i%2?'#a8956e':'#6e604a';ctx.fillRect(int(x-20+u*60-r/2+caso(i+3)*20),int(60+caso(i+6)*430-r/2-u*20),int(r),int(r))}
  ctx.globalAlpha=1;
  for(let i=0;i<9;i++){const u=(due/(420+i*31)+caso(i))%1;disegnaMasso(g,ctx,x-34-caso(i+4)*70+u*34,80+i*44+u*46,22+caso(i)*18,due/140+i)}
 }
 if(f.morte)return;
 if(t<GRAZIA&&!f.corso||!g.scatto&&!f.salvo){ // finche' non corre glielo si ricorda
  const s=scritta('RUN!',8,'#ffd0b0','#ef3524'),k=1+.06*Math.sin(due/70);
  ctx.fillStyle='rgba(12,6,16,.6)';ctx.fillRect(0,108,800,140);
  ctx.drawImage(s,400-s.width*k/2,150-s.height*k/2,s.width*k,s.height*k);
  avviso(g,'TAP   TWICE AND HOLD',206);
  const batte=due%900,giu=batte<110||batte>220;frecciaTasto(ctx,284,205,giu)
 }
}
function frecciaTasto(ctx,x,y,giu){ // tasto freccia destra che si preme due volte
 const d=giu?2:0;
 ctx.fillStyle='#26122c';ctx.fillRect(x,y,34,30);ctx.fillStyle=giu?'#ffe45c':'#fff3b0';ctx.fillRect(x+3,y+2+d,28,24-d);
 ctx.fillStyle='#26122c';ctx.fillRect(x+8,y+12+d,9,5);ctx.beginPath();ctx.moveTo(x+16,y+6+d);ctx.lineTo(x+26,y+14+d);ctx.lineTo(x+16,y+22+d);ctx.fill()
}
