'use strict';
// ---- Duskar: marionetta di fuoco e combattimento della scena 10 ------------------
// I pezzi (duskar_dati.js) vengono da boss_fermo.png: ogni posa e' un elenco di angoli.
const DUSKAR_ALTO=150,TERRA_D=494,CENTRO_D=165,VITA_D=[175,215];
const POSA={busto:0,testa:0,bs:0,bd:0,gs:0,gd:0,su:0,giu:0,acc:0,fuoco:1}; // acc: si accovaccia, coi piedi fermi
const miscela=(a,b,u)=>{const c={};for(const k in POSA)c[k]=tra(a[k]??POSA[k],b[k]??POSA[k],u);return c};

let crostaD=null; // la crosta di lava addosso a Duskar nel combattimento: {c:[prima meta', seconda meta'], brace, cuore}
let foglioCaldo=null,rovente=false; // rovente: la stessa posa tutta arancio, per colpi e morte
function pezzoDuskar(ctx,nome,a=0,sx=1,sy=1,storto=0){
 const [x,y,w,h,px,py,X,Y]=DUSKAR[nome];
 ctx.save();ctx.translate(X,Y);ctx.rotate(a*RAD);ctx.transform(sx,0,storto,sy,0,0);
 ctx.drawImage(rovente?foglioCaldo:images['duskar_pezzi.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
// Un pezzo del corpo e, sopra, le sue lastre di roccia (c da 0 a 1: mentre ricresce) e le fessure che brillano.
function corpoDuskar(ctx,nome,...come){
 pezzoDuskar(ctx,nome,...come);if(!crostaD)return;
 crostaD.c.forEach((c,i)=>{if(c<=0)return;ctx.save();ctx.globalAlpha*=min(1,c*1.4);pezzoDuskar(ctx,'c'+(i+1)+'_'+nome,...come);ctx.restore()});
 const b=crostaD.brace*max(...crostaD.c);if(b>0&&!rovente){ctx.save();ctx.globalAlpha*=min(1,b);pezzoDuskar(ctx,'k_'+nome,...come);ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.6;pezzoDuskar(ctx,'k_'+nome,...come);ctx.restore()}
}
const PETTO_D=[168,132];
function cuoreNelPetto(ctx,c){ // il petto aperto: buio, brace, e il cuore che batte (via: quanto e' gia' uscito)
 const [x,y]=PETTO_D,b=max(0,Math.sin(due/150))**3;ctx.save();ctx.fillStyle='#16060f';
 for(let k=-24;k<24;k+=3){const l=Math.round(Math.sqrt(max(0,24*24-k*k))*c.aperto/3)*3+(k%2?3:0);ctx.fillRect(x-l,y+k,2*l,3)}
 ctx.globalCompositeOperation='lighter';alone(ctx,x,y,(54+16*b)*c.aperto,'255,110,30',.7);ctx.globalCompositeOperation='source-over';
 if(!c.preso)sassoDuskar(ctx,'cuore',x-(c.esce??0),y,.08*Math.sin(due/120),c.aperto*(1+.12*b));ctx.restore()
}
function sassoDuskar(ctx,nome,x,y,a=0,k=1){ // scorie, pezzi roventi, cuore: dove si vuole
 const [X,Y,w,h,px,py]=DUSKAR[nome];ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);ctx.drawImage(images['duskar_pezzi.png'].img,X,Y,w,h,-px,-py,w,h);ctx.restore()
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
 corpoDuskar(ctx,'gamba_d',p.gd,1,corte,.02*Math.sin(t/170));
 corpoDuskar(ctx,'gamba_s',p.gs,1,corte,.02*Math.sin(t/150+2));
 for(const [x,X,a,i] of[[108,150,p.gs,3],[252,214,p.gd,23]]){ // il fuoco segue i piedi
  const c=Math.cos(a*RAD),s=Math.sin(a*RAD),px=X+(x-X)*c-116*corte*s,py=224+(x-X)*s+116*corte*c;
  fuochino(ctx,t,px-22*c,py-22*s,1.05*f,i);fuochino(ctx,t+200,px+22*c,py+22*s,1.05*f,i+9)
 }
 ctx.save();ctx.translate(...VITA_D);ctx.rotate(p.busto*RAD);ctx.translate(-VITA_D[0],-VITA_D[1]-p.su);
 corpoDuskar(ctx,'tronco',0,1,1+.012*Math.sin(t/420));
 if(crostaD?.cuore){cuoreNelPetto(ctx,crostaD.cuore);const q=base.inverse().multiply(ctx.getTransform()).transformPoint({x:PETTO_D[0]-(crostaD.cuore.esce??0),y:PETTO_D[1]});crostaD.cuore.dove=[q.x,q.y]}
 corpoDuskar(ctx,'braccio_d',p.bd);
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
 corpoDuskar(ctx,'braccio_s',p.bs);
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
// Duskar e' coperto di lava indurita: tutto rimbalza. Dopo la corsa di fuoco si ferma ad ansimare e la crosta si crepa:
// lo schianto della frusta (S tenuto) la spacca, e per qualche secondo lo si puo' ferire. Poi la crosta ricresce.
// Da meta' vita (giro 2) ha due strati, uno schianto ciascuno, e lancia pezzi roventi da saltare o rompere.
// Alla fine cade in ginocchio e Jonny gli strappa il cuore di brace (cuoreDuskar).
const CARICA_V=11,CARICA_L=36,AFFONDO=122,DANNO_CORSA=15,DANNO_PUGNO=12,DANNO_ROVENTE=10,META_D=50;
const ANSIMA_MS=[0,4400,5400],SCOPERTO_MS=5200,SPACCA_MIN=.6; // quanto deve essere carico lo schianto
const RUGGITO={busto:9,testa:-12,bs:48,bd:-34,fuoco:1.6},COLPO_SU={busto:10,testa:-6,bs:74,bd:12,gs:6,gd:-5},COLPO_GIU={busto:-20,testa:8,bs:-30,bd:-26,gs:12,gd:-10,su:-6,fuoco:1.5};
const SCORIE=['#c6b8ac','#9e8f88','#766868','#52454c'];
function preparaDuskar(g){
 const meta=!!g.duskarMeta;g.duskarMeta=false;g.pietra=max(1,g.pietra||0); // senza la pietra la crosta non si romperebbe
 g.boss_life=meta?META_D:100;g.boss_state='lotta';
 g.duskar={da:due,x:600,dir:-1,stato:'entra',statoDa:due,passi:0,corse:0,attesa:meta?900:1500,vampe:[],life:g.boss_life,colpito:-1e9,giro:meta?2:1,crosta:meta?2:1,veste:[0,0],rotte:0,lanci:1,scorie:[],massi:[],invano:-1e9,fatti:{},onde:[]}
}
function statoDuskar(d,stato){d.stato=stato;d.statoDa=due;d.fatto=false}
const infuriato=g=>g.duskar.giro===2;
function posaDuskar(g,d,t){
 const respiro=Math.sin(due/420),fermo={su:1.5*respiro,bs:2.5*Math.sin(due/420-.6),bd:-2*Math.sin(due/420-.9),testa:1.5*Math.sin(due/600),fuoco:infuriato(g)?1.4:1};
 const ansa=Math.sin(due/165),ansima={busto:-21+4*ansa,testa:16-5*ansa,acc:50,bs:-22+3*ansa,bd:-26,gs:12,gd:-10,su:2.5*ansa,fuoco:.55};
 const stordito={busto:7+5*Math.sin(due/240),testa:-14+9*Math.sin(due/200),acc:44,bs:34+8*Math.sin(due/230),bd:-46+6*Math.sin(due/260),gs:10,gd:-12,fuoco:.9};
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
 if(d.stato==='lancia'){ // si strappa un pezzo dal petto, lo alza, lo scaglia
  const q=t%LANCIA_MS,strappa={busto:-8,testa:12,bs:-52,bd:-18,fuoco:1.6};
  if(q<330)return miscela(fermo,strappa,fascia01(q,0,240));
  if(q<LANCIA_VIA-90)return miscela(strappa,COLPO_SU,fascia01(q,330,LANCIA_VIA-160));
  if(q<LANCIA_VIA+20)return miscela(COLPO_SU,COLPO_GIU,(q-LANCIA_VIA+90)/110);
  return miscela(COLPO_GIU,fermo,fascia01(q,LANCIA_VIA+120,LANCIA_MS))
 }
 if(d.stato==='prepara'){const u=fascia01(t,0,650);return miscela(fermo,{busto:-24,testa:14,bs:-24,bd:22,gs:10,gd:-8,giu:AFFONDO,fuoco:1.9},u)}
 if(d.stato==='carica'){const s=Math.sin(t/62);return{busto:-26+3*s,testa:15,bs:34*s-8,bd:-34*s,giu:AFFONDO+4*abs(s),fuoco:2}}
 if(d.stato==='emerge')return miscela({busto:-14,giu:350,fuoco:2},fermo,fascia01(t,80,620));
 if(d.stato==='ansima'){const b=due-(d.botta??-1e9);return miscela(miscela(fermo,ansima,fascia01(t,0,380)),stordito,b<500?1-b/500:0)}
 if(d.stato==='scoperto')return miscela(COLPO_SU,stordito,fascia01(t,0,350));
 if(d.stato==='ricresce')return miscela(stordito,miscela(fermo,RUGGITO,Math.sin(Math.PI*fascia01(t,250,1000))),fascia01(t,0,350));
 if(d.stato==='furia')return miscela(stordito,miscela(fermo,RUGGITO,Math.sin(Math.PI*fascia01(t,500,2300))),fascia01(t,200,800));
 if(d.stato==='cuore')return miscela(stordito,{busto:4+2*ansa,testa:22+3*ansa,acc:58,bs:-30,bd:20,gs:14,gd:-12,su:2*ansa,fuoco:.5},fascia01(t,0,700));
 if(d.stato==='morte'){
  const u=fascia01(t,300,1900),s=Math.sin(t/35)*(1-u*.5);
  return{busto:tra(8,-30,u)+2*s,testa:tra(-14,26,u)+3*s,bs:tra(40,-34,u),bd:tra(-30,16,u),gs:8*u,gd:-7*u,giu:95*u,fuoco:tra(1.9,.5,u)}
 }
 return fermo
}
function colpisciJonny(g,danno){if(!invulnerabile(g))g.life-=danno}

// --- La crosta: rimbalzi, rotture, scorie che volano
function rimbalza(g,d,x,y){ // non sente niente
 schegge(g,x,y,5,['#ffffff',...SCORIE],3);suono('masso',.14,130);d.invano=due;d.invani=(d.invani||0)+1
}
function spaccaCrosta(g,d){
 const k=d.crosta--;d.veste[k-1]=0;d.rotte++;d.colpito=d.botta=due;g.score+=50;
 suono('masso',.95);suono('eruzione',.45);scuoti(g,11,420,true);schegge(g,d.x,330,34,['#fff6c0','#ffc04a','#ff7a2a',...SCORIE],7);
 for(let i=0;i<22;i++)d.scorie.push({n:'scoria'+i%3,x:d.x+random.randint(-60,60),y:random.randint(220,440),vx:random.uniform(-6.5,6.5),vy:random.uniform(-9,-2),a:random.uniform(0,6),va:random.uniform(-.2,.2),da:due,vita:random.uniform(1100,1900)});
 if(d.crosta)d.statoDa=max(d.statoDa,due-(ANSIMA_MS[2]-3600)); // mezza rotta: il tempo per un altro schianto c'e'
 else{statoDuskar(d,'scoperto');suono('mostro_ruggito',.55)}
}
// La frusta su Duskar. centro = punto dello schianto (null: frustata normale)
function duskarFrustato(g,colpita,danno,centro){
 const d=g.duskar;
 for(const m of d.massi)if(!m.via&&colpita(m,m.x-26,m.y-26,52,52))rompiRovente(g,d,m);
 if(['ritorna','furia','cuore','morte'].includes(d.stato))return;
 const ferito=d.stato==='scoperto';if(!colpita('duskar',d.x-80,g.boss_fermo_y+40,160,310,ferito?danno:0))return;
 if(ferito){g.boss_life-=danno;return}
 if(d.stato==='ansima'&&centro!=null&&(g.frusta?.schianto?.forza??1)>=SPACCA_MIN){spaccaCrosta(g,d);return}
 rimbalza(g,d,d.x+(g.jonny_x+34<d.x?-50:50),g.jonny_y+45)
}
function disegnaScorie(ctx,d){
 d.scorie=d.scorie.filter(s=>due-s.da<s.vita);
 for(const s of d.scorie){
  s.vy+=.42;s.x+=s.vx;s.y+=s.vy;s.a+=s.va;if(s.y>TERRA_D-6&&s.vy>0){s.y=TERRA_D-6;s.vy*=-.38;s.vx*=.6;s.va*=.5}
  ctx.globalAlpha=min(1,(s.vita-due+s.da)/300);sassoDuskar(ctx,s.n,s.x,s.y,s.a)
 }
 ctx.globalAlpha=1
}
// --- Pezzi roventi: volano ad arco, poi rotolano a saltelli verso Jonny. Si saltano o si rompono (pistola o frusta)
const LANCIA_MS=980,LANCIA_VIA=620,ROVENTE_R=26;
function lanciaRovente(g,d){
 const [x,y]=d.mano??[d.x+d.dir*70,230],dist=max(150,abs(g.jonny_x+34-x)),T=max(16,(dist-150)/7.4);
 d.massi.push({x,y,vx:d.dir*7.4,vy:(TERRA_D-ROVENTE_R-y-.24*T*T)/T,a:0,da:due});suono('fendente',.6);suono('corsa_fuoco',.3)
}
function rompiRovente(g,d,m){
 m.via=true;g.score+=20;suono('masso',.5);schegge(g,m.x,m.y,20,['#fff6c0','#ffc04a','#ff7a2a',...SCORIE],5.5);
 for(let i=0;i<6;i++)d.scorie.push({n:'scoria'+i%2,x:m.x,y:m.y,vx:random.uniform(-4,4),vy:random.uniform(-6,-1),a:0,va:random.uniform(-.2,.2),da:due,vita:800})
}
function muoviRoventi(g,d,ctx){
 for(const m of d.massi){
  m.vy+=.48;m.x+=m.vx;m.y+=m.vy;m.a+=m.vx*.03;
  if(m.y>TERRA_D-ROVENTE_R){m.y=TERRA_D-ROVENTE_R;m.vy=-4.6;vampata(d,m.x,.7,380);suono('masso',.22,90);schegge(g,m.x,TERRA_D-4,5,SCORIE,2.6)}
  if(m.x<-60||m.x>860)m.via=true;
  const b=g.bullets.find(b=>abs(b.x-m.x)<34&&abs(b.y-m.y)<44);
  if(b&&!m.via){py_remove(g.bullets,b);rompiRovente(g,d,m)}
  if(!m.via&&abs(m.x-g.jonny_x-34)<34&&m.y>g.jonny_y&&m.y-14<g.jonny_y+PIEDI&&!invulnerabile(g)){colpisciJonny(g,DANNO_ROVENTE);rompiRovente(g,d,m)}
  if(m.via)continue;
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,m.x,m.y,62+6*Math.sin(due/50),'255,150,50',.8);ctx.restore();
  for(const q of[2.6,1.2])fuochino(ctx,due+q*90,m.x-m.vx*q,m.y+10-m.vy*q,q>2?.6:.9,11);sassoDuskar(ctx,'rovente',m.x,m.y,m.a)
 }
 d.massi=d.massi.filter(m=>!m.via)
}

function mossaDuskar(g,d,t){
 const jx=g.jonny_x+32,dx=jx-d.x,dist=abs(dx);
 if(d.stato==='entra'){if(t>1700)statoDuskar(d,'cammina')}
 else if(d.stato==='cammina'){
  if(dist>30)d.dir=dx<0?-1:1;
  if(dist>145){d.x+=d.dir*(infuriato(g)?2.3:1.7);d.passi+=infuriato(g)?.13:.1;if(Math.floor(d.passi/Math.PI)!==d.orma){d.orma=Math.floor(d.passi/Math.PI);vampata(d,d.x-d.dir*30,.6,420);suono('golem_passo',.22,200)}}
  if(dist<185&&t>420)statoDuskar(d,'pugno');
  else if(infuriato(g)&&d.lanci&&dist>260&&t>350){d.lanci=0;d.tiri=0;statoDuskar(d,'lancia');suono('duskar_carica',.5)}
  else if(t>d.attesa){statoDuskar(d,'prepara');d.corse=infuriato(g)?2:1;suono('duskar_carica',.75)}
 }else if(d.stato==='pugno'){
  if(!d.verso){d.verso=true;suono('duskar_pugno',.6)}
  if(t>=470&&!d.fatto){
   d.fatto=true;scuoti(g,6,320,true);
   for(let i=0;i<5;i++)vampata(d,d.x+d.dir*(70+i*34),1.25-i*.14,430+i*70);
   const avanti=dx*d.dir;if(avanti>-30&&avanti<205&&g.jonny_y>290)colpisciJonny(g,DANNO_PUGNO)
  }
  if(t>1080){d.verso=false;d.attesa=random.randint(500,1100);statoDuskar(d,'cammina')}
 }else if(d.stato==='lancia'){
  const n=g.boss_life<=META_D/2?3:2,q=Math.floor(t/LANCIA_MS);
  if(t%LANCIA_MS<200&&dist>30)d.dir=dx<0?-1:1;
  if(volta(d,'strappo'+q+'_'+d.statoDa,t%LANCIA_MS>240)){suono('masso',.4);schegge(g,d.x+d.dir*20,300,10,['#ffc04a','#ff7a2a',...SCORIE],3.4)}
  if(d.tiri===q&&t%LANCIA_MS>=LANCIA_VIA){d.tiri++;lanciaRovente(g,d)}
  if(t>=n*LANCIA_MS){d.attesa=900;statoDuskar(d,'cammina')}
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
    d.x=jx<400?640:160;d.dir=d.x>400?-1:1;statoDuskar(d,'emerge');suono('duskar_emerge',.55)
   }
  }
 }else if(d.stato==='ritorna'){ // la seconda corsa, annunciata dal bordo
  if(Math.floor(t/60)!==d.sbuffo){d.sbuffo=Math.floor(t/60);vampata(d,d.dir>0?random.randint(0,60):random.randint(740,800),1.3,360)}
  if(t>620){statoDuskar(d,'carica');suono('corsa_fuoco',.7);scuoti(g,4,900,true)}
 }else if(d.stato==='emerge'){
  if(Math.floor(t/60)!==d.sbuffo&&t<520){d.sbuffo=Math.floor(t/60);vampata(d,d.x+random.randint(-90,90),1.5,460)}
  if(t>700){statoDuskar(d,'ansima');suono('duskar_carica',.35);suono('masso',.35)}
 }else if(d.stato==='ansima'){ // senza fiato: la crosta si crepa e brilla
  if(Math.floor(t/330)!==d.sbuffo){d.sbuffo=Math.floor(t/330);schegge(g,d.x+random.randint(-50,50),random.randint(240,420),4,['#ffe07a','#ff8a2a'],2)}
  if(t>ANSIMA_MS[d.giro]){d.attesa=infuriato(g)?1500:1900;d.lanci=1;statoDuskar(d,'cammina');suono('duskar_risata',.45)}
 }else if(d.stato==='scoperto'){
  if(Math.floor(t/260)!==d.sbuffo){d.sbuffo=Math.floor(t/260);vampata(d,d.x+random.randint(-60,60),.7,380)}
  if(t>SCOPERTO_MS){statoDuskar(d,'ricresce');suono('duskar_emerge',.5)}
 }else if(d.stato==='ricresce'||d.stato==='furia'){
  const lungo=d.stato==='furia'?2500:d.giro===2?1600:1100;d.crosta=d.giro;
  if(Math.floor(t/55)!==d.sbuffo){d.sbuffo=Math.floor(t/55);vampata(d,d.x+random.randint(-90,90),d.stato==='furia'?1.7:1.2,420)}
  if(d.stato==='furia'&&volta(d,'urlo2',t>600)){suono('mostro_ruggito',.8);suono('duskar_risata',.6);suono('eruzione',.5);scuoti(g,8,1500,true)}
  if(d.giro===2&&t>600&&t<1500){ // il ruggito spinge via Jonny: serve spazio per i pezzi roventi
   if(volta(d,'onda'+d.statoDa,true)){d.onde.push(due);if(d.stato==='ricresce'){suono('mostro_ruggito',.5);scuoti(g,6,700,true)}}
   if(dist<340)g.jonny_x=max(0,min(720,g.jonny_x+(dx<0?-1:1)*9*(1-fascia01(t,1100,1500))))
  }
  if(t>lungo){d.attesa=infuriato(g)?1300:1700;d.lanci=1;statoDuskar(d,'cammina')}
 }
}
function pallottoleDuskar(g,d){
 const corre=d.stato==='carica',alto=corre?300:220;
 g.boss_fermo_x=d.x-150;g.boss_fermo_y=corre?DUSKAR_ALTO+AFFONDO:DUSKAR_ALTO; // la frusta usa questi
 if(['ritorna','cuore','morte'].includes(d.stato))return;
 for(const b of g.bullets.slice())if(abs(b.x-d.x)<68&&b.y>alto){
  py_remove(g.bullets,b);
  if(d.stato==='scoperto'){g.boss_life-=DANNI.colpo.duskar*forzaColpo(b);if(b.fucile)numeroFrusta(g,b.x,b.y-20,DANNI.colpo.duskar*3,false);schegge(g,b.x,b.y,6,LAMPO,2.6)}
  else rimbalza(g,d,b.x,b.y)
 }
}
function vestiDuskar(d,t){ // le lastre: quante, quanto cresciute, quanto brillano le fessure
 const cresce=d.stato==='entra'?fascia01(t,350,1300):d.stato==='ricresce'?fascia01(t,200,950):d.stato==='furia'?fascia01(t,700,2100):1;
 d.veste=[0,1].map(i=>d.giro===1?(d.crosta?cresce:0):d.crosta>i?cresce:0);
 const v=.5+.5*Math.sin(due/(d.stato==='ansima'?85:300));
 return{c:d.veste,brace:d.stato==='ansima'?fascia01(t,0,500)*(.65+.35*v):cresce<1?1-cresce*.8:d.giro===2?.16+.1*v:0}
}
const vicinoAlCuore=(g,d)=>abs(d.x-g.jonny_x-34)<300;
function aggiornaDuskar(g){
 if(g.boss_state==='completed'&&g.duskar)return; // gia' sconfitto: resta solo il suo regno
 if(!g.duskar)preparaDuskar(g);
 const d=g.duskar,ctx=g.screen.ctx;
 if(d.stato!=='cuore'){
  pallottoleDuskar(g,d);
  const fondo=d.giro===1?META_D:1;g.boss_life=max(fondo,g.boss_life); // a meta' cambia; all'ultimo punto cade in ginocchio
  if(g.boss_life<d.life)d.colpito=due;
  d.life=g.boss_life;
  if(d.stato==='scoperto'&&d.life<=fondo){
   d.massi=[];
   if(d.giro===1){d.giro=2;statoDuskar(d,'furia')}
   else{statoDuskar(d,'cuore');suono('mostro_ruggito',.6);suono('golem_passo',.8);scuoti(g,9,500,true)}
  }
 }
 mossaDuskar(g,d,due-d.statoDa);
 const t=due-d.statoDa,p=posaDuskar(g,d,t),trema=d.stato==='prepara'||d.stato==='furia'?2*Math.sin(t/14):d.stato==='ansima'&&t>ANSIMA_MS[d.giro]-700?2*Math.sin(t/16):0;
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,d.x,DUSKAR_ALTO+190+p.giu*.6,(210+12*Math.sin(due/120))*min(1.4,p.fuoco),'255,90,20',.4);ctx.restore();
 if(d.stato==='pugno'&&t<470||d.stato==='prepara'){ // dove colpira'
  ctx.save();ctx.globalAlpha=.3+.25*Math.sin(t/45);ctx.fillStyle='#ff3a14';
  if(d.stato==='pugno')ctx.fillRect(d.dir<0?d.x-205:d.x+20,TERRA_D-2,185,8);else ctx.fillRect(d.dir<0?0:d.x,TERRA_D-2,d.dir<0?d.x:800-d.x,8);
  ctx.restore()
 }
 if(d.stato!=='ritorna'){
  const inMano=d.stato==='lancia'&&t%LANCIA_MS>240&&t%LANCIA_MS<LANCIA_VIA;
  crostaD=vestiDuskar(d,t);if(d.stato==='cuore')crostaD.cuore={aperto:fascia01(t,250,700)};
  ctx.save();ctx.beginPath();ctx.rect(-400,-400,1600,400+TERRA_D+4);ctx.clip(); // quando affonda, il suolo lo nasconde
  arroventa(ctx,due-d.colpito<80?.6:d.stato==='scoperto'?.16+.12*Math.sin(due/90):0,()=>{const m=disegnaDuskar(ctx,d.x+trema,DUSKAR_ALTO,d.dir,p,inMano?(x,y)=>{if(!rovente)sassoDuskar(ctx,'rovente',x,y-6,t/200,fascia01(t%LANCIA_MS,240,330))}:null);if(m)d.mano=m});
  ctx.restore();crostaD=null
 }
 if(p.giu>40||d.stato==='carica'){ // la lava ribolle attorno a lui
  for(let i=-2;i<3;i++)fuochino(ctx,due+i*70,d.x+i*42-(d.stato==='carica'?d.dir*14*abs(i):0),TERRA_D+4,1.5-.16*abs(i),i*9+30)
 }
 disegnaVampe(ctx,d);disegnaScorie(ctx,d);muoviRoventi(g,d,ctx);
 d.onde=d.onde.filter(o=>due-o<620);for(const o of d.onde)for(const q of[0,.22]){const u=(due-o)/620-q;if(u>0){ctx.strokeStyle='rgba(255,214,140,'+.8*(1-u)+')';ctx.lineWidth=12*(1-u)+2;ctx.beginPath();ctx.ellipse(d.x+d.dir*20,DUSKAR_ALTO+110,40+460*u,30+300*u,0,0,7);ctx.stroke()}}
 if(d.stato==='scoperto')for(let i=0;i<3;i++){const a=due/260+i*2.1;stella(ctx,d.x-d.dir*14+44*Math.cos(a),DUSKAR_ALTO+58+10*Math.sin(a),5)} // stelle da stordito
 barraNemico(g,d,480,32,300,'DUSKAR');
 for(let i=0;i<d.giro;i++){ctx.globalAlpha=d.crosta>i?1:.25;sassoDuskar(ctx,'scoria2',500+i*36,68);ctx.globalAlpha=1} // quanti strati di crosta ha addosso
 consigliDuskar(g,d,ctx,t);
 const eta=due-d.da;
 if(eta<600){ctx.fillStyle='rgba(0,0,0,'+(1-eta/600)+')';ctx.fillRect(0,0,800,600)}
 if(!d.urlo&&eta>150){d.urlo=true;suono('duskar_risata',.7);scuoti(g,4,900)}
}
function consigliDuskar(g,d,ctx,t){
 const eta=due-d.da,vicino=abs(d.x-g.jonny_x-34)<235;
 if(d.stato==='prepara'||d.stato==='ritorna')avviso(g,'JUMP!',150,5);
 else if(d.stato==='ansima'&&d.rotte<4){
  const f=g.frusta,gira=f?.gira!=null,piena=gira&&due-f.gira>=GIRA_PIENA;
  consiglio(g,!gira?d.crosta===1&&d.giro===2?'ONE MORE! HOLD S':'HOLD S TO SMASH HIS CRUST':!piena?'KEEP HOLDING...':vicino?'LET GO NOW!':'GET CLOSER!')
 }else if(d.stato==='scoperto'&&d.rotte<4&&t<2600)consiglio(g,'NOW! HIT HIM!');
 else if(d.stato==='lancia'&&!d.massiVisti){if(t>1700)d.massiVisti=true;avviso(g,'JUMP OR SHOOT THE BURNING ROCKS',545,2)}
 else if(!d.rotte&&d.invani>2&&due-d.invano<1500)consiglio(g,'THE CRUST STOPS EVERYTHING');
 else if(eta<3600&&eta>1300&&d.giro===1)avviso(g,'JUMP OVER HIS FIRE RUN',545,2);
 if(d.stato==='cuore'&&t>700){
  const [x,y]=[max(90,min(710,d.x)),196];
  if(!vicinoAlCuore(g,d))consiglio(g,'GET CLOSER!');
  else{const s=scritta('TEAR OUT HIS BURNING HEART',3),l=s.width+62,X=400-l/2;ctx.fillStyle='rgba(14,6,16,.72)';ctx.fillRect(X-14,y-94,l+28,62);tastoLettera(ctx,'S',int(X+23),y-63,due%700<200);ctx.drawImage(s,int(X+62),int(y-63-s.height/2));if(tap.KeyS)d.strappa=true}
 }
}
const duskarMorto=g=>!!g.duskar?.strappa;

// ---- La fine: la frusta si aggancia al cuore di brace, tre strattoni, il cuore vola nella pietra e la accende; lo
// schianto della pietra accesa fa esplodere Duskar.
const TIRI_D=[820,1240,1660],FUORI_D=1960,ACCESA_D=2620,BOTTO_D=3900+CADE_PIETRA;
function* cuoreDuskar(g){
 const ctx=g.screen.ctx,d=g.duskar,x0=g.jonny_x;let verso=x0+34<d.x?1:-1;
 if(d.x-verso*150-34<20||d.x-verso*150-34>700)verso=-verso;
 const x=int(d.x-verso*150-34),cuore={aperto:1};d.dir=-verso;d.scoppi=[];g.pietra=1;
 if(g.animazione)g.animazione.verso=verso;
 yield* scenaFrusta(g,6300,(t,una,f)=>{
  const jx=g.jonny_x=tra(x0,x,min(1,t/420)),tiro=TIRI_D.filter(q=>t>q).length,q=tiro?t-TIRI_D[tiro-1]:1e9,strappo=q<200?1-q/200:0,fuori=t>=FUORI_D,morto=t>=BOTTO_D;
  const buio=fascia01(t,0,400)*(1-fascia01(t,3300,3800));ctx.fillStyle='rgba(14,2,12,'+.5*buio+')';ctx.fillRect(0,0,800,600);
  if(tiro&&una('tiro'+tiro,q<120)){suono('corda',.8);suono('masso',.35);scuoti(g,5+2*tiro,240);const [X,Y]=cuore.dove??[d.x,290];schegge(g,X,Y,14,['#fff6c0','#ffc04a','#ff7a2a',...SCORIE],4.5)}
  cuore.esce=tiro*7+9*strappo;
  if(una('fuori',fuori)){cuore.preso=true;g.boss_life=0;d.life=0;suono('mostro_ruggito',.7);suono('eruzione',.5);scuoti(g,12,700);const [X,Y]=cuore.dove;d.volo=[X,Y];schegge(g,X,Y,34,['#fffbe0','#ffe45c','#ff8a2a','#ef3524'],6.5);f.gira=due;f.fase=0;f.piena=due-1e4}
  // Duskar: in ginocchio, poi arde e si contorce fino allo schianto
  if(!morto){
   const m=max(0,t-FUORI_D),base=miscela(posaDuskar(g,{...d,stato:'cuore'},900),{busto:16,testa:-20,acc:50,bs:40,bd:-40,gs:12,gd:-10,fuoco:1.2},.75*strappo);
   const p=fuori?miscela(base,{busto:6+5*Math.sin(t/33),testa:-22+8*Math.sin(t/41),acc:40,bs:56+8*Math.sin(t/37),bd:-50,gs:8,gd:-8,fuoco:2.2},fascia01(m,0,260)):base;
   crostaD={c:[0,0],brace:0,cuore};ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,d.x,DUSKAR_ALTO+200,220,'255,90,20',.4+.3*fascia01(m,0,900));ctx.restore();
   arroventa(ctx,fuori?min(.9,m/1900)*(.7+.3*Math.sin(t/30)):strappo*.5,()=>disegnaDuskar(ctx,d.x+(fuori?3*Math.sin(t/17):-verso*10*strappo),DUSKAR_ALTO,d.dir,p));crostaD=null;
   if(fuori&&Math.floor(m/170)!==d.sbuffo){d.sbuffo=Math.floor(m/170);const X=d.x+random.randint(-80,80),Y=random.randint(230,460);schegge(g,X,Y,10,['#fff6c0','#ffc04a','#ef3524','#2a1020'],4);d.scoppi.push({x:X,y:Y,da:due})}
  }else if(una('botto',true)){
   d.stato='morte';d.fatto=true;d.statoDa=due;suono('duskar_impatto',.9);suono('eruzione',.8);scuoti(g,14,900,true);
   for(let i=0;i<9;i++)schegge(g,d.x+random.randint(-70,70),random.randint(260,480),9,['#fff6c0','#ffc04a','#ef6a2a','#2a1020','#4a2030'],7);
   for(let i=0;i<7;i++)vampata(d,d.x-120+i*40,1.6,900+i*60);
   for(let i=0;i<26;i++)d.scorie.push({n:'scoria'+i%3,x:d.x+random.randint(-60,60),y:random.randint(220,440),vx:random.uniform(-8,8),vy:random.uniform(-11,-3),a:0,va:random.uniform(-.2,.2),da:due,vita:random.uniform(1200,2000)})
  }
  d.scoppi=d.scoppi.filter(s=>due-s.da<260);for(const s of d.scoppi){const u=(due-s.da)/260;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x,s.y,30+70*u,'255,220,140',1-u);ctx.restore()}
  disegnaVampe(ctx,d);disegnaScorie(ctx,d);
  if(una('accesa',t>ACCESA_D)){g.pietra=2;f.scia=[];suono('duskar_emerge',.7);suono('reliquia_appare',.4);scuoti(g,8,500);const [X,Y]=f.dove;schegge(g,X,Y,34,['#fffbe0','#ffe45c','#ff8a2a','#ef3524'],6)}
  if(una('giu',t>BOTTO_D-CADE_PIETRA)){f.gira=null;lanciaPietra(g,f,1)}
  if(una('urto',morto)&&f.schianto){f.schianto.x=g.jonny_x+34+f.schianto.verso*LUNGO_SCHIANTO;impattoPietra(g,f,f.schianto.x,1)}
  if(f.schianto&&due-f.schianto.da>SCHIANTO_MS)f.schianto=null;
  ondeFrusta(ctx,f);
  if(t>ACCESA_D&&t<ACCESA_D+1100)raggiera(ctx,x+34,396,t,.14*(1-fascia01(t,ACCESA_D+600,ACCESA_D+1100)),'#ff9a3a',16,60,620);
  // Jonny: corre, lancia la frusta, tira, e con la pietra accesa schianta
  if(t<420&&abs(x-x0)>6)fotogramma('corsa',Math.floor(t/45)%12,ctx,int(jx),400,x>x0?1:-1);
  else if(!fuori){
   if(una('frusta',true)){g.jonny_whip_sound.stop();g.jonny_whip_sound.play();suono('fendente',.5)}
   const n=strappo>.15?0:1,[mx,my]=MANI.schianta[n],indietro=verso*8*tiro/3+verso*9*strappo,u=min(1,max(0,(t-450)/150)),[X,Y]=cuore.dove??[d.x,290],hx=jx-indietro+34+verso*(mx-34),hy=400+my;
   if(una('presa',u>=1)){suono('presa',.8);schegge(g,X,Y,12,LAMPO,3)}
   fotogramma('schianta',n,ctx,int(jx-indietro),400,verso);lineaFrusta(ctx,hx,hy,tra(hx,X,u),tra(hy,Y,u),u<1?14*(1-u):1.5*(1-strappo));disegnaPietra(ctx,tra(hx,X,u),tra(hy,Y,u),t/90,1,.7)
  }else disegnaJonny(g,int(jx),400);
  if(fuori&&t<ACCESA_D){ // il cuore vola ad arco fino alla pietra che gira
   const u=(t-FUORI_D)/(ACCESA_D-FUORI_D),e=u*u*(3-2*u),[X,Y]=f.dove??[jx+34,380],cx=tra(d.volo[0],X,e),cy=tra(d.volo[1],Y,e)-120*Math.sin(u*Math.PI);
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,cx,cy,64,'255,130,40',.8);ctx.restore();fuochino(ctx,due,cx,cy+12,.8,5);sassoDuskar(ctx,'cuore',cx,cy,u*9,1.15-.5*u)
  }
  if(t>ACCESA_D&&t<ACCESA_D+250){ctx.fillStyle='rgba(255,220,150,'+.7*(1-(t-ACCESA_D)/250)+')';ctx.fillRect(0,0,800,600)}
  if(morto){const u=(t-BOTTO_D)/900;if(u<1){ctx.fillStyle='rgba(255,236,190,'+(.85*(1-u)**2)+')';ctx.fillRect(0,0,800,600);ctx.strokeStyle='rgba(255,190,80,'+(1-u)+')';ctx.lineWidth=14*(1-u)+2;ctx.beginPath();ctx.ellipse(d.x,TERRA_D-70,60+520*u,30+170*u,0,0,7);ctx.stroke()}}
  if(t>ACCESA_D+100)fasciaTitolo(ctx,t-ACCESA_D-100,'DUSKAR\u2019S EMBER','YOUR WHIP NOW BURNS','#ff5a1a')
 });
 g.pietra=2;g.boss_life=0;d.life=0;d.stato='morte';d.fatto=true
}
