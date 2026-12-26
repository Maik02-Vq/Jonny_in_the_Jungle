'use strict';
// ---- Scena 9: il padre di Jana e la trappola di Duskar -----------------------------
// Finche' Jonny non libera il padre (S vicino a lui) non succede nulla. Poi Duskar
// scende nel fuoco, parla, afferra Jonny e lo trascina nel suo regno.
const PADRE=[400,350],VICINO_X=290,TAGLIA_X=374,DUSKAR_X=500,DIETRO_X=150,PADRE_X=478; // PADRE_X: dove atterra, tutto sulle lastre
const TEMPI_TAGLIO=[620,1120,1620],FASI_T=['legato','taglio','libero','discesa','arrivo','parla','presa','pugno','voragine'];
const DICE=[['I am Duskar.\nThe sun dies behind me.',3000],['You brought me the sun disc.\nI will put out its light!',2900],['You freed the bait...\nNow you are MINE!',2700]]; // frase, durata minima
const SENTE='No\u2026 he felt it.\nHe is HERE!'

function faseTrappola(e,fase){e.fase=fase;e.faseDa=due}
function volta(e,nome,ora){return ora&&!e.fatti[nome]&&(e.fatti[nome]=true)}
function nuvoletta(ctx,testo,x,y,quante,punta,chi){ // x = centro, y = bordo alto, punta = dove indica; chi parla, se la stessa battuta ha due voci
 parla(testo,chi);
 const righe=testo.split('\n');ctx.save();ctx.font='bold 19px Arial, sans-serif';ctx.textBaseline='middle';
 const w=max(...righe.map(r=>ctx.measureText(r).width))+36,h=righe.length*24+20,l=x-w/2;
 ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=2.5;ctx.lineJoin='round';
 ctx.beginPath();ctx.roundRect(l,y,w,h,12);ctx.fill();ctx.stroke();
 const px=max(l+24,min(l+w-24,punta[0]));
 ctx.beginPath();ctx.moveTo(px-11,y+h-1.5);ctx.lineTo(punta[0],punta[1]);ctx.lineTo(px+11,y+h-1.5);ctx.fill();
 ctx.beginPath();ctx.moveTo(px-11,y+h);ctx.lineTo(punta[0],punta[1]);ctx.lineTo(px+11,y+h);ctx.stroke();
 ctx.fillStyle='#000';let resto=quante;
 righe.forEach((r,i)=>{if(resto>0)ctx.fillText(r.slice(0,resto),l+18,y+22+i*24);resto-=r.length});ctx.restore()
}
function tastoLettera(ctx,lettera,x,y,giu){
 const d=giu?4:0;
 ctx.fillStyle='#26122c';ctx.fillRect(x-23,y-23,46,46);ctx.fillStyle='#8a5a1e';ctx.fillRect(x-20,y+12,40,8);
 ctx.fillStyle=giu?'#ffe45c':'#fff3b0';ctx.fillRect(x-20,y-20+d,40,33);
 const s=scritta(lettera,3,'#5a2a12','#26122c','#fff3b0');ctx.drawImage(s,int(x-s.width/2)+1,int(y-16+d))
}
function cordaVola(e,x,y,n){
 for(let i=0;i<n;i++)e.corde.push({x:x+random.uniform(-10,10),y,vx:random.uniform(-2.6,2),vy:random.uniform(-5,-1.5),a:random.uniform(0,6),va:random.uniform(-.35,.35),l:random.randint(9,18),da:due,suolo:random.randint(484,497)})
}
function disegnaCorde(ctx,e){
 e.corde=e.corde.filter(c=>due-c.da<2600);
 for(const c of e.corde){
  c.vy+=.34;c.x+=c.vx;c.y+=c.vy;c.a+=c.va;
  if(c.y>c.suolo){c.y=c.suolo;c.vy=0;c.vx*=.3;c.va=0;c.a*=.7}
  ctx.save();ctx.globalAlpha=min(1,(2600-(due-c.da))/500);ctx.translate(int(c.x),int(c.y));ctx.rotate(c.a);
  ctx.fillStyle='#3a1a14';ctx.fillRect(-c.l/2-1,-2,c.l+2,4);ctx.fillStyle='#b9713e';ctx.fillRect(-c.l/2,-1,c.l,2);
  ctx.fillStyle='#6d3d24';for(let i=-c.l/2+2;i<c.l/2;i+=5)ctx.fillRect(i,-1,2,2);ctx.restore()
 }
}
// Il busto si torce e tira, poi il padre riprende fiato; il masso e le gambe restano legati.
function disegnaPadre(ctx,e,t){
 const ciclo=(t/1000)%3.1,sforzo=e.fase==='taglio'?.35:ciclo<1.9?Math.sin(ciclo/1.9*Math.PI)**.5:0,fiato=Math.sin(t/260)*(1-sforzo);
 const a=sforzo*(9*Math.sin(t/92)+4*Math.sin(t/41)),tira=sforzo*abs(Math.sin(t/92));
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(...PADRE);
 pezzoDuskar(ctx,'padre_base',.8*sforzo*Math.sin(t/46));
 pezzoDuskar(ctx,'padre_busto',a,1+.03*tira,1-.05*tira+.012*fiato,-.09*Math.sin(t/92)*sforzo);
 if(sforzo>.5)for(let i=0;i<3;i++){ // gocce e segni dello sforzo
  const u=(t/520+i/3)%1,lato=i%2?1:-1;ctx.globalAlpha=1-u;ctx.fillStyle='#bfeaff';ctx.fillRect(int(70+lato*(18+16*u)),int(44-14*u+26*u*u),3,4)
 }
 ctx.restore();
 if(sforzo>.8&&Math.floor(t/92)%4===0)sollevaPolvere(e,452+caso(Math.floor(t/90))*50,488,1,.7);
 disegnaPolvere(e,ctx)
}
function disegnaPadreLibero(g,ctx,x,y,alfa=1,sy=1){
 const img=images['amako_padre.png'].img;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alfa;ctx.translate(x,y);ctx.scale(1,sy);ctx.drawImage(img,-30,-103,60,103);ctx.restore()
}
function ombraRossa(ctx,k){
 if(k<=0)return;
 ctx.fillStyle='rgba(28,2,10,'+.62*k+')';ctx.fillRect(0,0,800,600)
}
function polvereDalSoffitto(ctx,t,k){
 ctx.fillStyle='#8d7a6a';
 for(let i=0;i<26*k;i++){const u=(t/900+caso(i))%1;ctx.globalAlpha=.8*(1-u);ctx.fillRect(int(caso(i+40)*800),int(u*u*470),2+i%4,2+i%4)}
 ctx.globalAlpha=1
}
let colonna;
function colonnaFuoco(ctx,x,larga,alfa){ // dal soffitto al suolo
 if(!colonna){
  colonna=blank(128,8);const c=colonna.getContext('2d'),l=c.createLinearGradient(0,0,128,0);
  for(const [p,t] of[[0,'255,60,10,0'],[.2,'255,80,20,.45'],[.38,'255,170,50,.8'],[.5,'255,246,205,1'],[.62,'255,170,50,.8'],[.8,'255,80,20,.45'],[1,'255,60,10,0']])l.addColorStop(p,'rgba('+t+')');
  c.fillStyle=l;c.fillRect(0,0,128,8)
 }
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alfa;ctx.imageSmoothingEnabled=true;
 const w=larga*(1+.06*Math.sin(due/40)),orlo=w*.09;
 alone(ctx,x,TERRA_D-4,w*.95,'255,110,35',.7*alfa);
 ctx.save();ctx.beginPath();ctx.rect(x-w/2,-10,w,TERRA_D+10-orlo);ctx.ellipse(x,TERRA_D-orlo,w/2,orlo,0,0,7);ctx.clip();ctx.drawImage(colonna,x-w/2,-10,w,TERRA_D+12);ctx.restore();
 ctx.fillStyle='#ffe9a8';for(let i=0;i<22;i++){const u=(due/430+caso(i))%1;ctx.globalAlpha=alfa*.8*(1-u*.5);ctx.fillRect(int(x+(caso(i+9)-.5)*w*.7),int(u*TERRA_D),3,10+18*caso(i+3))}
 ctx.restore()
}
const ALZATO={busto:6,testa:-6,bs:26,bd:-22,fuoco:1.8},PUGNO_SU={busto:14,testa:-10,bs:20,bd:-120,su:4,fuoco:2},PUGNO_TERRA={busto:32,testa:-24,bs:8,bd:2,gs:8,gd:-10,acc:62,fuoco:2.2};
const JONNY_PRESO=(ctx,x,y,a)=>{ // stretto nel pugno: spuntano busto e braccia
 ctx.save();ctx.translate(x,y);ctx.rotate(a*RAD);fotogramma('colpito_aria',0,ctx,-36,-76,1);ctx.restore()
};
function vicinoAlPadre(g){return g.jonny_x>=VICINO_X&&!g.is_jumping}
function tastiTrappola(g){
 const e=g.trappola;
 if(!e||g.current_background!==9)return;
 if(e.fase!=='legato'){g.keys={};return}
 if(vicinoAlPadre(g)&&g.keys.KeyS){ // qui S libera, non frusta
  delete g.keys.KeyS;g.scatto=null;g.is_jumping=false;g.jump_count=15;g.jonny_y=400;
  e.x0=g.jonny_x;e.jonny=true;faseTrappola(e,'taglio');suono('coltello',.5)
 }
}
// Restituisce vero quando Jonny e' stato inghiottito dalla voragine.
function aggiornaTrappola(g){
 if(!g.trappola)g.trappola={da:due,fase:'legato',faseDa:due,corde:[],polvere:[],vampe:[],fatti:{},jonny:false,cx:DUSKAR_X};
 const e=g.trappola,ctx=g.screen.ctx,t=due-e.faseDa,indice=FASI_T.indexOf(e.fase);
 const buio=e.fase==='libero'?fascia01(t,700,1700):indice>2?1:0;
 ombraRossa(ctx,buio);
 if(buio)polvereDalSoffitto(ctx,due,buio);
 if(e.raggio>0&&e.fase!=='voragine')disegnaCrepe(ctx,e,e.raggio,1);
 if(e.fase==='legato'){
  disegnaPadre(ctx,e,due-e.da);
  if(due-e.da>700)nuvoletta(ctx,'Do not free me\u2026 It\u2019s a trap.\nHe wants this to happen!',430,226,(due-e.da-700)/32,[466,386]);
  if(Math.floor((due-e.da)/3100)!==e.gemito){e.gemito=Math.floor((due-e.da)/3100);suono('padre_sforzo',.3)}
  if(vicinoAlPadre(g)){
   tastoLettera(ctx,'S',500,345,due%700<200);const s=scritta('FREE HIM',2);ctx.drawImage(s,530,int(345-s.height/2))
  }
  return false
 }
 if(e.fase==='taglio'){
  disegnaPadre(ctx,e,due-e.da);
  g.jonny_x=tra(e.x0,TAGLIA_X,min(1,t/260));
  TEMPI_TAGLIO.forEach((q,i)=>{if(volta(e,'corda'+i,t>=q)){cordaVola(e,PADRE[0]+68,PADRE[1]+78+i*8,3+i);schegge(g,PADRE[0]+62,PADRE[1]+82,6,['#ffffff','#ffe9a8','#b9713e'],2.4);suono('corda',.55);scuoti(g,1.5,90)}});
  if(t<260)fotogramma('corsa',Math.floor(t/45)%12,ctx,int(g.jonny_x),400);else fotogramma('taglia',Math.floor(t/62)%6,ctx,TAGLIA_X,400);
  if(t>=1900)faseTrappola(e,'libero')
 }else if(e.fase==='libero'){
  // Salta giu' dal masso, e subito la terra comincia a tremare.
  const u=min(1,t/480);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(...PADRE);pezzoDuskar(ctx,'sasso');ctx.restore();
  disegnaPadreLibero(g,ctx,tra(470,PADRE_X,u)+(t>900?1.5*Math.sin(t/20):0),tra(452,TERRA_D,u)-54*Math.sin(u*Math.PI),min(1,t/120),u<1?1:1-.06*max(0,1-(t-480)/160));
  fotogramma('fermo',Math.floor(t/160)%8,ctx,TAGLIA_X,400);
  if(volta(e,'trema',t>700)){suono('terremoto',.7);scuoti(g,4,4700,true)}
  if(t>520)nuvoletta(ctx,SENTE,500,306,(t-520)/30,[PADRE_X+4,392]);
  if(t>=max(2100,520+durataVoce(SENTE))||tap.Enter&&t>900){faseTrappola(e,'discesa');suono('duskar_discesa',.85)}
 }else if(e.fase==='discesa'){
  // Una colonna di fuoco inghiotte il padre; dentro scende Duskar, lento, poi piomba a terra.
  const larga=tra(20,230,fascia01(t,0,650)),ruba=fascia01(t,350,1000);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(...PADRE);pezzoDuskar(ctx,'sasso');ctx.restore();
  colonnaFuoco(ctx,DUSKAR_X,larga,.9);
  if(ruba<1)disegnaPadreLibero(g,ctx,PADRE_X+3*Math.sin(t/17),TERRA_D-26*ruba,1-ruba,1+.25*ruba);
  if(ruba>0&&ruba<1)for(let i=0;i<4;i++)fuochino(ctx,due+i*90,PADRE_X-34+i*22,TERRA_D,1.5,i*11);
  const giu=t<2500?tra(-420,20,fascia01(t,700,2500)):tra(20,DUSKAR_ALTO,min(1,(t-2500)/110)**2);
  if(t>650)disegnaDuskar(ctx,DUSKAR_X,giu+4*Math.sin(t/160),-1,{busto:4,testa:10,bs:46,bd:-38,gs:16,gd:-12,fuoco:1.7});
  fotogramma('fermo',Math.floor(t/160)%8,ctx,TAGLIA_X,400);
  if(t>=2620){
   faseTrappola(e,'arrivo');suono('duskar_impatto',.95);scuoti(g,12,900,true);
   for(let i=0;i<7;i++)schegge(g,PADRE[0]+45+i*9,460,7,['#c9c6a4','#8d8a76','#4a4460','#2b2440'],6); // il masso va in frantumi
   for(let i=-4;i<5;i++)vampata(e,DUSKAR_X+i*42,1.7-.14*abs(i),700+abs(i)*90)
  }
 }else if(e.fase==='arrivo'){
  // Impatto: onda di fuoco, Jonny balza indietro, Duskar si rialza e ruggisce.
  if(t<900){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-t/900);ctx.strokeStyle='#ffb24a';ctx.lineWidth=16*(1-t/900)+2;ctx.beginPath();ctx.ellipse(DUSKAR_X,TERRA_D-6,60+t*.75,10+t*.07,0,0,7);ctx.stroke();ctx.restore()}
  avanzaCrepe(g,e,170);
  colonnaFuoco(ctx,DUSKAR_X,230*(1-min(1,t/500)),.9*(1-min(1,t/500)));
  const alza=fascia01(t,250,800),urla=Math.sin(Math.PI*fascia01(t,700,2000));
  disegnaDuskar(ctx,DUSKAR_X+(urla>.3?2*Math.sin(t/16):0),DUSKAR_ALTO,-1,miscela(miscela({busto:-26,testa:18,bs:-30,bd:-24,gs:12,gd:-10,giu:26,fuoco:2},{fuoco:1.3},alza),RUGGITO,urla));
  if(volta(e,'risata',t>650)){suono('duskar_risata',.9);scuoti(g,4,1200)}
  const u=min(1,max(0,t-40)/560);
  g.jonny_x=tra(TAGLIA_X,DIETRO_X,u);
  const y=400-96*Math.sin(u*Math.PI);
  if(u<1)fotogramma('salto',min(4,Math.floor(u*5)),ctx,int(g.jonny_x),int(y),1);
  else{if(volta(e,'terra',true))sollevaPolvere(e,DIETRO_X+32,492,12,2);const v=t-600;if(v<220)fotogramma('atterra',v<120?0:1,ctx,DIETRO_X,400);else fotogramma('fermo',Math.floor(t/160)%8,ctx,DIETRO_X,400)}
  disegnaPolvere(e,ctx);
  if(t<220){ctx.fillStyle='rgba(255,240,200,'+.9*(1-t/220)+')';ctx.fillRect(0,0,800,600)}
  if(t>=2200)faseTrappola(e,'parla')
 }else if(e.fase==='parla'){
  e.riga??={i:0,da:due};
  const i=e.riga.i,[testo,ms]=DICE[i],q=due-e.riga.da,durata=max(ms,durataVoce(testo)),scritto=e.riga.tutto||q/42>=testo.length;
  avanzaCrepe(g,e,[q<1300?170:235,q<400?235:q<2500?300:365,q<1500?365:420][i]); // verso Jonny, un pezzo alla volta
  const muove=durata>ms?durata-600:1500,detto=min(1,q/1500),parlando=q<muove;
  disegnaDuskar(ctx,DUSKAR_X,DUSKAR_ALTO,-1,{su:1.5*Math.sin(t/420),busto:i?-4:0,testa:(parlando?4*Math.sin(q/75):0)-2,bs:(i?22:10)*Math.sin(Math.PI*detto)+2*Math.sin(t/400),bd:-3*Math.sin(t/430),fuoco:1.2+.2*Math.sin(t/200)});
  fotogramma('fermo',Math.floor(t/160)%8,ctx,DIETRO_X,400);
  nuvoletta(ctx,testo,410,88,e.riga.tutto?999:q/42,[462,206]);
  if(scritto)segnoEnter(ctx,410,66);
  if(q>=durata||tap.Enter&&t>300){ // Invio: prima finisce di scrivere, poi la frase dopo
   if(q<durata&&!scritto)e.riga.tutto=true;
   else if(i<DICE.length-1)e.riga={i:i+1,da:due};
   else{faseTrappola(e,'presa');suono('duskar_carica',.7)}
  }
 }else if(e.fase==='presa'){
  // Si avventa, lo afferra e lo solleva.
  const va=fascia01(t,0,380),su=fascia01(t,560,1150),preso=t>=380;
  e.cx=tra(DUSKAR_X,302,va);
  const posa=miscela(miscela({fuoco:1.3},{busto:-24,testa:12,bs:-34,bd:20,gs:16,gd:-12,fuoco:1.7},va),ALZATO,su);
  avanzaCrepe(g,e,420);
  if(!preso)fotogramma('fermo',0,ctx,DIETRO_X,400);
  disegnaDuskar(ctx,e.cx,DUSKAR_ALTO,-1,posa,preso?(x,y)=>JONNY_PRESO(ctx,x,y,14*Math.sin(t/70)):null);
  if(volta(e,'afferra',preso)){suono('presa',.8);scuoti(g,7,300);schegge(g,DIETRO_X+34,440,16,['#ffffff','#ffe45c','#ff6a2a'],4)}
  if(t>=1300)faseTrappola(e,'pugno')
 }else if(e.fase==='pugno'){
  // Con Jonny in alto nella sinistra, carica il destro e lo pianta nel pavimento.
  const carica=fascia01(t,0,420),giu=min(1,max(0,t-520)/90),botto=t>=610;
  if(botto)avanzaCrepe(g,e,900);
  disegnaDuskar(ctx,e.cx+(botto?0:carica*2*Math.sin(t/14)),DUSKAR_ALTO,-1,miscela(miscela(ALZATO,PUGNO_SU,carica),PUGNO_TERRA,giu),(x,y)=>JONNY_PRESO(ctx,x,y,18*Math.sin(t/60)));
  if(volta(e,'urlo',t>120))suono('duskar_pugno',.6);
  if(volta(e,'pugno',botto)){
   suono('duskar_impatto',.95);scuoti(g,14,700,true);
   for(let i=0;i<4;i++)schegge(g,PUGNO_X-30+i*20,478,9,['#ffe9a8','#ff9a35','#c99a6a','#6b4038'],7);
   for(let i=-2;i<3;i++)vampata(e,PUGNO_X+i*30,1.4-.2*abs(i),420)
  }
  if(botto&&t<760){ctx.fillStyle='rgba(255,236,190,'+.55*(1-(t-610)/150)+')';ctx.fillRect(0,0,800,600)}
  if(t>=860){faseTrappola(e,'voragine');suono('voragine',.95);scuoti(g,8,1900,true)}
 }else{
  // Le lastre si staccano una dopo l'altra; quelle sotto i suoi piedi per ultime, e lui va giu' con loro.
  const v=max(0,t-CEDE_MS)/1000,giu=v>0?20*v+500*v*v:0,su=fascia01(t,60,600);
  disegnaCrepe(ctx,e,900,1);
  const orlo=disegnaBuco(ctx,e,t),k=min(1,t/700);
  ctx.save();ctx.clip(orlo);
  lastreCheCadono(ctx,t);
  disegnaDuskar(ctx,e.cx+2*Math.sin(t/18),DUSKAR_ALTO+giu,-1,miscela(miscela(PUGNO_TERRA,{busto:4,testa:-10,bs:30,bd:-30,fuoco:2},su),{busto:-6,testa:-14,bs:48,bd:-60,gs:12,gd:-12,fuoco:2},min(1,v*2)),(x,y)=>JONNY_PRESO(ctx,x,y,22*Math.sin(t/62)));
  sassiInAria(ctx,t+250);
  ctx.restore();
  for(let i=0;i<8;i++)fuochino(ctx,due+i*80,130+i*52,536+4*caso(i),1.1*fascia01(t,200+abs(i-5)*70,600+abs(i-5)*70),i*13);
  if(volta(e,'ride',t>500))suono('duskar_risata',.8);
  const buio2=fascia01(t,1550,1950);if(buio2){ctx.fillStyle='rgba(0,0,0,'+buio2+')';ctx.fillRect(0,0,800,600)}
  if(t>=2000)return true
 }
 disegnaCorde(ctx,e);disegnaVampe(ctx,e);
 return false
}

// ---- La caduta negli inferi ----------------------------------------------------------
const POZZO_MS=3300,REGNO_MS=4300;
function* cadutaInferi(g){
 const ctx=g.screen.ctx,da=due,e={fatti:{},vampe:[]},pozzo=images['pozzo.png'].img;
 let strada=0;
 g.trappola=null;spostaTela(0,0);suono('caduta',.85);
 for(;;){
  const t=due-da;
  let salta=false;for(const ev of pygame.event.get())if(ev.type===pygame.KEYDOWN&&ev.key===pygame.K_RETURN)salta=true;
  if(salta||t>=POZZO_MS+REGNO_MS)break;
  ctx.save();
  if(t<POZZO_MS)disegnaPozzo(ctx,t,strada+=7+t*.009,pozzo);
  else disegnaRegno(g,ctx,t-POZZO_MS,e);
  ctx.restore();
  const s=scritta('ENTER > SKIP',1,'#ffffff','#d8c9a0');ctx.globalAlpha=.7;ctx.drawImage(s,int(792-s.width*1.5),580,s.width*1.5,s.height*1.5);ctx.globalAlpha=1;
  applicaScossa(g);
  yield 1000/60
 }
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,800,600);g.scossa=null;spostaTela(0,0);yield 60
}
function disegnaPozzo(ctx,t,strada,pozzo){
 const u=t/POZZO_MS;
 ctx.imageSmoothingEnabled=false;ctx.fillStyle='#12060f';ctx.fillRect(0,0,800,600);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,400,640,tra(260,760,u),'255,90,25',tra(.4,1,u));alone(ctx,400,650,tra(120,420,u),'255,200,90',tra(.2,.9,u*u));ctx.restore();
 const parete=(k,v,alfa)=>{ // tre strati: piu' e' vicino, piu' corre
  const w=800*k,h=600*k,y=-((strada*v)%h);ctx.globalAlpha=alfa;for(let q=y;q<600;q+=h)ctx.drawImage(pozzo,400-w/2,q,w,h)
 };
 parete(.72,.45,.5);parete(1,.9,1);ctx.globalAlpha=1;
 ctx.fillStyle='#ffcf7a';for(let i=0;i<34;i++){const v=(strada*(.0022+caso(i)*.0016)+caso(i+7))%1;ctx.globalAlpha=.25+.5*caso(i+3);ctx.fillRect(int(190+caso(i+11)*420),int(640-v*700),2,14+34*caso(i+5))}
 ctx.globalAlpha=1;
 pietreNelPozzo(ctx,t,false);
 ctx.save();ctx.translate(410+38*Math.sin(t/520),320+16*Math.sin(t/300)+tra(-420,0,fascia01(t,0,700)));ctx.rotate((-16+9*Math.sin(t/430))*RAD);ctx.scale(.9,.9);
 disegnaDuskar(ctx,0,-190,-1,{busto:-12,testa:16,bs:-22+8*Math.sin(t/210),bd:-46+10*Math.sin(t/150),gs:14+7*Math.sin(t/140),gd:-12-7*Math.sin(t/160),fuoco:2},(x,y)=>JONNY_PRESO(ctx,x,y,-20+26*Math.sin(t/95)));
 ctx.restore();
 pietreNelPozzo(ctx,t,true);
 ctx.save();ctx.globalAlpha=.9;parete(1.5,1.7,.95);ctx.restore();
 const lampo=fascia01(t,POZZO_MS-420,POZZO_MS);if(lampo){ctx.fillStyle='rgba(255,226,160,'+lampo+')';ctx.fillRect(0,0,800,600)}
 if(t<350){ctx.fillStyle='rgba(0,0,0,'+(1-t/350)+')';ctx.fillRect(0,0,800,600)}
}
// Il regno: la camera parte dal vulcano, la cometa cade e la camera la segue fino a terra.
function disegnaRegno(g,ctx,t,e){
 const cam=fascia01(t,500,1750),cade=max(0,min(1,(t-700)/950)),terra=t>=1650;
 ctx.imageSmoothingEnabled=true;inquadra(ctx,tra(413,400,cam),tra(110,300,cam),tra(2.1,1,cam));
 g.background_images[10]&&ctx.drawImage(g.background_images[10].img,0,0,800,600);
 paesaggi[10](ctx);
 if(volta(e,'eruzione',true)){suono('duskar_impatto',.5);e.lapilli=Array.from({length:34},(_,i)=>({vx:(caso(i)-.5)*7,vy:-4-caso(i+30)*6,l:3+int(caso(i+60)*4)}))}
 for(const l of e.lapilli){const k=t/16.7*.55,x=413+l.vx*k,y=70+l.vy*k+.09*k*k;if(y<470){ctx.fillStyle=k%6<3?'#ffd76a':'#ff6a2a';ctx.fillRect(int(x),int(y),l.l,l.l)}}
 if(cade>0&&!terra){
  const x=tra(640,470,cade),y=tra(-80,440,cade**1.6),k=tra(.25,.7,cade);
  ctx.save();ctx.globalCompositeOperation='lighter';for(let i=9;i>=0;i--)alone(ctx,x+i*9*k,y-i*30*k,(64-i*4)*k,i<3?'255,220,130':'255,90,25',.75-i*.06);ctx.restore();
  for(let i=0;i<4;i++)fuochino(ctx,due+i*60,x+i*8,y-i*22,1.6*k,i*15)
 }
 if(volta(e,'botto',terra)){suono('duskar_impatto',.95);scuoti(g,12,900,true);for(let i=-5;i<6;i++)vampata(e,500+i*44,1.9-.14*abs(i),900+abs(i)*80)}
 if(terra){
  const q=t-1650,volo=min(1,q/620),posa=miscela({busto:-26,testa:18,bs:-30,bd:-24,gs:12,gd:-10,giu:26,fuoco:2},RUGGITO,fascia01(q,250,900));
  disegnaDuskar(ctx,tra(500,600,fascia01(q,300,1000)),DUSKAR_ALTO,-1,posa);
  // Jonny viene scagliato via, rotola e si rialza.
  const x=tra(440,100,volo),y=400-130*Math.sin(volo*Math.PI);
  if(volo<1){ctx.save();ctx.translate(x+34,y+50);ctx.rotate(-volo*Math.PI*2);fotogramma('colpito_aria',0,ctx,-34,-50);ctx.restore()}
  else{const v=q-620;fotogramma(v<900?'colpito':v<1150?'atterra':'fermo',v<900?1:v<1150?1:0,ctx,100,400)}
  disegnaVampe(ctx,e);
  if(q<200){ctx.fillStyle='rgba(255,236,190,'+.9*(1-q/200)+')';ctx.fillRect(0,0,800,600)}
  if(volta(e,'ride',q>500))suono('duskar_risata',.8)
 }
 ctx.setTransform(1,0,0,1,0,0);
 if(t>300&&t<REGNO_MS-300){const s=scritta("DUSKAR'S REALM",5,'#ffe9a8','#ef3524');ctx.globalAlpha=min(1,(t-300)/500,(REGNO_MS-300-t)/400);ctx.drawImage(s,int(400-s.width/2),96);ctx.globalAlpha=1}
 const luce=max(0,1-t/500);if(luce){ctx.fillStyle='rgba(255,226,160,'+luce+')';ctx.fillRect(0,0,800,600)}
 const buio=fascia01(t,REGNO_MS-500,REGNO_MS);if(buio){ctx.fillStyle='rgba(0,0,0,'+buio+')';ctx.fillRect(0,0,800,600)}
}
// Fuori dalle scene 9 e 10 non resta nulla: rientrando si ricomincia.
function pulisciTrappola(g){
 if(g.current_background!==9)g.trappola=null;
 if(g.current_background!==10)g.duskar=null
}
