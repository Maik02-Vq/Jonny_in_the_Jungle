'use strict';
// ---- Duskar: marionetta di fuoco e combattimento della scena 10 ------------------
// I pezzi (duskar_dati.js) vengono da boss_fermo.png: ogni posa e' un elenco di angoli.
const DUSKAR_ALTO=150,TERRA_D=494,CENTRO_D=165,VITA_D=[175,215];
const POSA={busto:0,testa:0,bs:0,bd:0,gs:0,gd:0,su:0,giu:0,acc:0,fuoco:1}; // acc: si accovaccia, coi piedi fermi
const miscela=(a,b,u)=>{const c={};for(const k in POSA)c[k]=tra(a[k]??POSA[k],b[k]??POSA[k],u);return c};

let foglioCaldo=null,rovente=false; // rovente: la stessa posa tutta arancio, per colpi e morte
function pezzoDuskar(ctx,nome,a=0,sx=1,sy=1,storto=0){
 const [x,y,w,h,px,py,X,Y]=DUSKAR[nome];
 ctx.save();ctx.translate(X,Y);ctx.rotate(a*RAD);ctx.transform(sx,0,storto,sy,0,0);
 ctx.drawImage(rovente?foglioCaldo:images['duskar_pezzi.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
function arroventa(ctx,quanto,disegna){
 disegna();
 if(quanto<=0)return;
 if(!foglioCaldo){
  const f=images['duskar_pezzi.png'].img;foglioCaldo=blank(f.width,f.height);
  const c=foglioCaldo.getContext('2d');c.drawImage(f,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,176,84,.88)';c.fillRect(0,0,f.width,f.height)
 }
 rovente=true;ctx.save();ctx.globalAlpha=min(1,quanto);disegna();ctx.restore();rovente=false
}
// Fuoco a scintille piccole, come quello disegnato sul corpo di Duskar.
const FUOCO=['#fffbe0','#ffe07a','#ffb03a','#f4731f','#c9321a','#6e1218'];
function fuochino(ctx,t,x,y,k=1,seme=0){
 if(rovente)return;
 for(let n=0;n<26;n++){
  const v=caso(n*3+seme),u=(t/(520+260*v)+caso(n+seme))%1,l=max(2,((1-u)*(4+4*v)+1)*min(1.3,k)),largo=(caso(n*5+seme)-.5)*52*(1-u*.72);
  ctx.globalAlpha=u>.8?(1-u)*5:1;ctx.fillStyle=FUOCO[min(5,int(u*4.6+v*1.3))];
  ctx.fillRect(int(x+(largo+Math.sin(t/140+n)*3*u)*k),int(y-(u*(40+44*v))*k-l/2),l,l)
 }
 ctx.globalAlpha=1
}
// cx = centro del corpo, y = cima della figura (i piedi stanno 344 punti sotto), dir = -1 guarda a sinistra.
// inMano(x,y) disegna quello che Duskar stringe, fra il corpo e le dita.
function disegnaDuskar(ctx,cx,y,dir,posa={},inMano=null){
 const p={...POSA,...posa},base=ctx.getTransform(),t=due,f=p.fuoco,corte=1-p.acc/120;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(cx,y+p.giu+p.acc);ctx.scale(-dir,1);ctx.translate(-CENTRO_D,0);
 pezzoDuskar(ctx,'gamba_d',p.gd,1,corte,.02*Math.sin(t/170));
 pezzoDuskar(ctx,'gamba_s',p.gs,1,corte,.02*Math.sin(t/150+2));
 for(const [x,X,a,i] of[[108,150,p.gs,3],[252,214,p.gd,23]]){ // il fuoco segue i piedi
  const c=Math.cos(a*RAD),s=Math.sin(a*RAD),px=X+(x-X)*c-116*corte*s,py=224+(x-X)*s+116*corte*c;
  fuochino(ctx,t,px-22*c,py-22*s,1.05*f,i);fuochino(ctx,t+200,px+22*c,py+22*s,1.05*f,i+9)
 }
 ctx.save();ctx.translate(...VITA_D);ctx.rotate(p.busto*RAD);ctx.translate(-VITA_D[0],-VITA_D[1]-p.su);
 pezzoDuskar(ctx,'tronco',0,1,1+.012*Math.sin(t/420));
 pezzoDuskar(ctx,'braccio_d',p.bd);
 fuochino(ctx,t+90,212,98,.55*f,41);
 // La chioma ondeggia, il viso resta fermo sotto le fiamme.
 ctx.save();ctx.translate(168,100);ctx.rotate(p.testa*RAD);ctx.translate(-168,-100);
 pezzoDuskar(ctx,'testa',1.5*Math.sin(t/190),1,1+.05*Math.sin(t/90),.1*Math.sin(t/140));
 if(!rovente){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.3*min(1.6,f);pezzoDuskar(ctx,'testa',3*Math.sin(t/130+1),1.06,1.08,.16*Math.sin(t/110+2));ctx.restore()}
 pezzoDuskar(ctx,'viso');
 if(!rovente){ctx.save();ctx.globalCompositeOperation='lighter';const l=.5+.25*Math.sin(t/160)+.3*(f-1);alone(ctx,143,85,20,'255,120,40',l);alone(ctx,129,87,13,'255,120,40',l);ctx.restore()}
 ctx.restore();
 let mano;
 if(inMano){
  ctx.save();ctx.translate(130,130);ctx.rotate(p.bs*RAD);
  const q=base.inverse().multiply(ctx.getTransform()).transformPoint({x:-88,y:44});ctx.restore();
  mano=[q.x,q.y];ctx.save();ctx.setTransform(base);inMano(q.x,q.y);ctx.restore()
 }
 pezzoDuskar(ctx,'braccio_s',p.bs);
 ctx.restore();ctx.restore();
 return mano
}
// Fiammate che salgono da terra, con durata: scia della corsa, colpi, crepe.
function vampata(d,x,k=1,vita=520,y=TERRA_D){d.vampe.push({x,y,k,vita,da:due,seme:random.randint(0,90)})}
function disegnaVampe(ctx,d){
 d.vampe=d.vampe.filter(v=>due-v.da<v.vita);
 for(const v of d.vampe){const u=(due-v.da)/v.vita;fuochino(ctx,due+v.seme*40,v.x,v.y,v.k*Math.sin(Math.PI*min(1,.12+u*.88))**.6,v.seme)}
}

// ---- Combattimento -----------------------------------------------------------------
const CARICA_V=11,CARICA_L=36,AFFONDO=122,DANNO_CORSA=15,DANNO_PUGNO=12;
const RUGGITO={busto:9,testa:-12,bs:48,bd:-34,fuoco:1.6},COLPO_SU={busto:10,testa:-6,bs:74,bd:12,gs:6,gd:-5},COLPO_GIU={busto:-20,testa:8,bs:-30,bd:-26,gs:12,gd:-10,su:-6,fuoco:1.5};
function preparaDuskar(g){
 g.boss_life=100;g.boss_state='lotta';
 g.duskar={da:due,x:600,dir:-1,stato:'entra',statoDa:due,passi:0,corse:0,attesa:1500,vampe:[],life:100,colpito:-1e9}
}
function statoDuskar(d,stato){d.stato=stato;d.statoDa=due;d.fatto=false}
const infuriato=g=>g.boss_life<=50;
function posaDuskar(g,d,t){
 const respiro=Math.sin(due/420),fermo={su:1.5*respiro,bs:2.5*Math.sin(due/420-.6),bd:-2*Math.sin(due/420-.9),testa:1.5*Math.sin(due/600),fuoco:infuriato(g)?1.4:1};
 if(d.stato==='entra')return miscela(fermo,RUGGITO,Math.sin(Math.PI*fascia01(t,150,1500)));
 if(d.stato==='cammina'){
  const s=Math.sin(d.passi),c=abs(Math.cos(d.passi));
  return{...fermo,gs:-13*s,gd:13*s,bs:fermo.bs+9*s,bd:-11*s,su:-4+5*c,busto:-3}
 }
 if(d.stato==='pugno'){
  if(t<430)return miscela(fermo,COLPO_SU,fascia01(t,0,300));
  if(t<530)return miscela(COLPO_SU,COLPO_GIU,(t-430)/100);
  return miscela(COLPO_GIU,fermo,fascia01(t,700,1050))
 }
 if(d.stato==='prepara'){const u=fascia01(t,0,650);return miscela(fermo,{busto:-24,testa:14,bs:-24,bd:22,gs:10,gd:-8,giu:AFFONDO,fuoco:1.9},u)}
 if(d.stato==='carica'){const s=Math.sin(t/62);return{busto:-26+3*s,testa:15,bs:34*s-8,bd:-34*s,giu:AFFONDO+4*abs(s),fuoco:2}}
 if(d.stato==='emerge')return miscela({busto:-14,giu:350,fuoco:2},fermo,fascia01(t,80,620));
 if(d.stato==='morte'){
  const u=fascia01(t,300,1900),s=Math.sin(t/35)*(1-u*.5);
  return{busto:tra(8,-30,u)+2*s,testa:tra(-14,26,u)+3*s,bs:tra(40,-34,u),bd:tra(-30,16,u),gs:8*u,gd:-7*u,giu:95*u,fuoco:tra(1.9,.5,u)}
 }
 return fermo
}
function colpisciJonny(g,danno){if(!invulnerabile(g))g.life-=danno}
function mossaDuskar(g,d,t){
 const jx=g.jonny_x+32,dx=jx-d.x,dist=abs(dx);
 if(d.stato==='entra'){if(t>1700)statoDuskar(d,'cammina')}
 else if(d.stato==='cammina'){
  if(dist>30)d.dir=dx<0?-1:1;
  if(dist>145){d.x+=d.dir*(infuriato(g)?2.3:1.7);d.passi+=infuriato(g)?.13:.1;if(Math.floor(d.passi/Math.PI)!==d.orma){d.orma=Math.floor(d.passi/Math.PI);vampata(d,d.x-d.dir*30,.6,420);suono('golem_passo',.22,200)}}
  if(dist<185&&t>420)statoDuskar(d,'pugno');
  else if(t>d.attesa){statoDuskar(d,'prepara');d.corse=infuriato(g)?2:1;suono('duskar_carica',.75)}
 }else if(d.stato==='pugno'){
  if(!d.verso){d.verso=true;suono('duskar_pugno',.6)}
  if(t>=470&&!d.fatto){
   d.fatto=true;scuoti(g,6,320,true);
   for(let i=0;i<5;i++)vampata(d,d.x+d.dir*(70+i*34),1.25-i*.14,430+i*70);
   const avanti=dx*d.dir;if(avanti>-30&&avanti<205&&g.jonny_y>290)colpisciJonny(g,DANNO_PUGNO)
  }
  if(t>1080){d.verso=false;d.attesa=random.randint(500,1100);statoDuskar(d,'cammina')}
 }else if(d.stato==='prepara'){
  if(t<350&&dist>30)d.dir=dx<0?-1:1;
  if(Math.floor(t/70)!==d.sbuffo){d.sbuffo=Math.floor(t/70);vampata(d,d.x+random.randint(-80,80),1.1,360)}
  if(t>780){statoDuskar(d,'carica');suono('corsa_fuoco',.7);scuoti(g,4,900,true)}
 }else if(d.stato==='carica'){
  d.x+=d.dir*(CARICA_V+(infuriato(g)?2:0));
  if(Math.floor(t/50)!==d.sbuffo){d.sbuffo=Math.floor(t/50);vampata(d,d.x-d.dir*70,1.5,560)}
  if(!d.fatto&&abs(jx-d.x)<CARICA_L+18&&g.jonny_y>290){d.fatto=true;colpisciJonny(g,DANNO_CORSA)}
  if(d.x<-170||d.x>970){
   d.corse--;
   if(d.corse>0){d.dir=-d.dir;statoDuskar(d,'ritorna')}
   else{ // rispunta dal lato piu' lontano da Jonny
    d.x=jx<400?670:130;d.dir=d.x>400?-1:1;statoDuskar(d,'emerge');suono('duskar_emerge',.55)
   }
  }
 }else if(d.stato==='ritorna'){ // la seconda corsa, annunciata dal bordo
  if(Math.floor(t/60)!==d.sbuffo){d.sbuffo=Math.floor(t/60);vampata(d,d.dir>0?random.randint(0,60):random.randint(740,800),1.3,360)}
  if(t>620){statoDuskar(d,'carica');suono('corsa_fuoco',.7);scuoti(g,4,900,true)}
 }else if(d.stato==='emerge'){
  if(Math.floor(t/60)!==d.sbuffo&&t<520){d.sbuffo=Math.floor(t/60);vampata(d,d.x+random.randint(-90,90),1.5,460)}
  if(t>900){d.attesa=random.randint(infuriato(g)?900:1500,infuriato(g)?1700:2600);statoDuskar(d,'cammina')}
 }else if(d.stato==='morte'){
  g.life=max(g.life,1);
  if(t<2300&&Math.floor(t/150)!==d.sbuffo){
   d.sbuffo=Math.floor(t/150);const x=d.x+random.randint(-80,80),y=random.randint(260,470);
   schegge(g,x,y,12,['#fff6c0','#ffc04a','#ef3524','#2a1020'],4);d.scoppi.push({x,y,da:due});scuoti(g,4,150)
  }
  if(t>2300&&!d.fatto){
   d.fatto=true;scuoti(g,11,800);
   for(let i=0;i<9;i++)schegge(g,d.x+random.randint(-70,70),random.randint(300,480),9,['#fff6c0','#ffc04a','#ef6a2a','#2a1020','#4a2030'],7);
   for(let i=0;i<7;i++)vampata(d,d.x-120+i*40,1.6,900+i*60)
  }
 }
}
function pallottoleDuskar(g,d){
 const corre=d.stato==='carica',alto=corre?300:220;
 g.boss_fermo_x=d.x-150;g.boss_fermo_y=corre?DUSKAR_ALTO+AFFONDO:DUSKAR_ALTO; // la frusta (combattimento.js) usa questi
 if(d.stato==='morte'||d.stato==='ritorna')return;
 for(const b of g.bullets.slice())if(abs(b.x-d.x)<68&&b.y>alto){
  g.boss_life-=DANNI.colpo.duskar;schegge(g,b.x,b.y,6,LAMPO,2.6);py_remove(g.bullets,b)
 }
}
function aggiornaDuskar(g){
 if(g.boss_state==='completed'&&g.duskar)return; // gia' sconfitto: resta solo il suo regno
 if(!g.duskar)preparaDuskar(g);
 const d=g.duskar,ctx=g.screen.ctx;
 if(d.stato!=='morte'){
  pallottoleDuskar(g,d);
  if(g.boss_life<d.life)d.colpito=due;
  d.life=max(0,g.boss_life);
  if(d.life<=50&&!d.furia){d.furia=true;if(d.life)suono('duskar_risata',.6)}
  if(g.boss_life<=0){g.boss_life=0;d.scoppi=[];statoDuskar(d,'morte')}
 }
 if(d.spinta){const u=(due-d.spinta.da)/260;if(u>=1||!['cammina','pugno','prepara'].includes(d.stato))d.spinta=null;else d.x=max(130,min(670,d.x+d.spinta.v*(1-u)))} // respinto dallo schianto
 mossaDuskar(g,d,due-d.statoDa);
 const t=due-d.statoDa,p=posaDuskar(g,d,t),trema=d.stato==='prepara'?2*Math.sin(t/14):d.stato==='morte'?4*Math.sin(t/19):0;
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,d.x,DUSKAR_ALTO+190+p.giu*.6,(210+12*Math.sin(due/120))*min(1.4,p.fuoco),'255,90,20',d.stato==='morte'&&d.fatto?0:.4);ctx.restore();
 if(d.stato==='pugno'&&t<470||d.stato==='prepara'){ // dove colpira'
  ctx.save();ctx.globalAlpha=.3+.25*Math.sin(t/45);ctx.fillStyle='#ff3a14';
  if(d.stato==='pugno')ctx.fillRect(d.dir<0?d.x-205:d.x+20,TERRA_D-2,185,8);else ctx.fillRect(d.dir<0?0:d.x,TERRA_D-2,d.dir<0?d.x:800-d.x,8);
  ctx.restore()
 }
 if(d.stato!=='ritorna'&&!(d.stato==='morte'&&d.fatto)){
  ctx.save();ctx.beginPath();ctx.rect(-400,-400,1600,400+TERRA_D+4);ctx.clip(); // quando affonda, il suolo lo nasconde
  arroventa(ctx,due-d.colpito<80?.6:d.stato==='morte'?min(1,t/2300)*(.7+.3*Math.sin(t/30)):0,()=>disegnaDuskar(ctx,d.x+trema,DUSKAR_ALTO,d.dir,p));
  ctx.restore()
 }
 if(p.giu>40||d.stato==='carica'){ // la lava ribolle attorno a lui
  for(let i=-2;i<3;i++)fuochino(ctx,due+i*70,d.x+i*42-(d.stato==='carica'?d.dir*14*abs(i):0),TERRA_D+4,1.5-.16*abs(i),i*9+30)
 }
 disegnaVampe(ctx,d);
 if(d.stato==='morte'){
  d.scoppi=d.scoppi.filter(s=>due-s.da<260);
  for(const s of d.scoppi){const u=(due-s.da)/260;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x,s.y,30+70*u,'255,220,140',1-u);ctx.restore()}
  if(d.fatto){const u=(t-2300)/900;if(u<1){ctx.fillStyle='rgba(255,236,190,'+(.85*(1-u)**2)+')';ctx.fillRect(0,0,800,600);ctx.strokeStyle='rgba(255,190,80,'+(1-u)+')';ctx.lineWidth=14*(1-u)+2;ctx.beginPath();ctx.ellipse(d.x,TERRA_D-70,60+520*u,30+170*u,0,0,7);ctx.stroke()}}
 }
 barraNemico(g,d,480,32,300,'DUSKAR');
 const eta=due-d.da;
 if(d.stato==='prepara'||d.stato==='ritorna')avviso(g,'JUMP!',150,5);
 else if(eta<3600&&eta>1300)avviso(g,'JUMP OVER HIS FIRE RUN',545,2);
 if(eta<600){ctx.fillStyle='rgba(0,0,0,'+(1-eta/600)+')';ctx.fillRect(0,0,800,600)}
 if(!d.urlo&&eta>150){d.urlo=true;suono('duskar_risata',.7);scuoti(g,4,900)}
}
const duskarMorto=g=>g.duskar?.stato==='morte'&&due-g.duskar.statoDa>3500;
