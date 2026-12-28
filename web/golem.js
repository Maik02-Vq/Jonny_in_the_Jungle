'use strict';
// ---- Golem (scena 5) ---------------------------------------------------------
// Un solo pupazzo con anche, ginocchia, spalle e testa mobili. Le coordinate
// sono quelle dello sprite 200x300 rivolto a sinistra.
// La battaglia ha tre stadi, un terzo della vita ciascuno:
//  1 coperto di foglie: la frusta gliele strappa, i proiettili quasi non lo sentono; da lontano lancia massi;
//  2 pietra nuda: si copre il petto con le braccia, e lo scopre solo dopo ogni pugno a terra;
//  3 senza un braccio: carica a testa bassa, sbatte contro il bordo e resta stordito; la frusta gli strappa la pietra.
const SORGE=1400,CROLLA=1700,ALZA=430,COLPO=530,TORNA=1050,PASSO_GOLEM=150;
const SCOPERTO=1650,PRENDE_MASSO=500,LANCIA_MASSO=1110,FINE_MASSO=1500,VOLA_MASSO=820; // ms
const PUNTA=900,SBATTE=420,STORDITO=2600,CAMBIO=[0,0,1500,1900];
const DANNI_GOLEM={frusta:[0,3.4,4.3,5.7],colpo:[0,.5,1.9,1.5]}; // per stadio, su 100
const FERITE={pugno:20,onda:10,masso:10,carica:15},SOGLIA_GOLEM=[100,200/3,100/3,0];
const FOGLIAME=['#a6e22e','#5cb82c','#2e7d32','#ff7a3c','#f0356f'],SASSI=['#c9cbb8','#8f8c86','#5b5560'];
const SPOGLIA=['braccio','coscia','capo','stinco','braccio2','coscia2','piede','stinco2','piede2','tronco']; // in che ordine perde le foglie
const PETTO=[-20,-73]; // la pietra, dal perno del tronco
const RAD=Math.PI/180,dolce=u=>{u=max(0,min(1,u));return u*u*(3-2*u)},tra=(a,b,u)=>a+(b-a)*u;

const golemVivo=d=>d.alive&&d.life>0&&d.nato!=null&&due-d.nato>=SORGE&&d.mossa!=='cambio';
const golemVulnerabile=g=>golemVivo(g.golem_data);
function golemScoperto(d){ // il petto e' in vista e la pietra si puo' colpire
 const t=due-d.da;
 return d.stadio===2?d.mossa==='pugno'&&t>COLPO+120&&t<COLPO+SCOPERTO:d.stadio===3&&d.mossa==='stordito'
}
// --- Pose: ogni mossa da' gli angoli, montaGolem mette insieme i pezzi
const posaG=(su,busto,vicino,lontano,testa,p1=[64,270,0],p2=[136,270,0])=>({su,busto,vicino,lontano,testa,p1,p2});
function mischiaPose(a,b,u){const r={};for(const k in b)r[k]=Array.isArray(b[k])?b[k].map((v,i)=>tra(a[k][i],v,u)):tra(a[k],b[k],u);return r}
function chiaviG(t,punti){ // [ms, posa] in ordine
 let i=0;while(i<punti.length-1&&t>=punti[i+1][0])i++;
 if(i===punti.length-1)return punti[i][1];
 return mischiaPose(punti[i][1],punti[i+1][1],dolce((t-punti[i][0])/(punti[i+1][0]-punti[i][0])))
}
function passoGolem(u){ // caviglia: x, y, inclinazione del piede
 u=mod(u,1);
 if(u<.62)return[50+93*u/.62,270,0];
 const v=(u-.62)/.38,e=dolce(v);
 return[143-93*e,270-24*Math.sin(v*Math.PI),(v<.5?-16:12)*Math.sin(v*Math.PI)]
}
function camminaGolem(d){
 const f=d.fase||0,o=Math.cos((f-.02)*2*Math.PI),p=posaG(3-4*Math.cos((f-.06)*4*Math.PI),-3+1.5*Math.sin(f*4*Math.PI),4-19*o,10+19*o,2*Math.sin(f*4*Math.PI+1),passoGolem(f),passoGolem(f+.5));
 if(d.stadio===2){p.busto-=5;p.vicino=99+3*o;p.lontano=70-3*o;p.testa+=5} // a braccia chiuse sul petto
 return p
}
function pugnoGolem(d,t){ // alza le braccia, le abbatte, resta piegato un attimo e si rialza
 const a=dolce(t/ALZA),b=t<ALZA?0:min(1,(t-ALZA)/(COLPO-ALZA))**2,q=dolce(t/200),c=camminaGolem(d);
 const giu=posaG(tra(tra(0,-4,a),38,b),tra(tra(-3,12,a),-40,b),tra(tra(0,168,a),38,b),tra(tra(8,176,a),30,b),tra(tra(0,-8,a),20,b),[tra(c.p1[0],64,q),tra(c.p1[1],270,q),c.p1[2]*(1-q)],[tra(c.p2[0],136,q),tra(c.p2[1],270,q),c.p2[2]*(1-q)]);
 if(d.stadio!==2)return mischiaPose(giu,posaG(0,-3,0,8,0),dolce((t-COLPO-170)/(TORNA-COLPO-170)));
 // Lo sforzo lo lascia senza fiato: le braccia cadono e il petto resta scoperto.
 const fiato=Math.sin(t/150),aperto=posaG(9+3*fiato,-3+2*fiato,-34+3*fiato,-22,13+3*fiato);
 return mischiaPose(mischiaPose(giu,aperto,dolce((t-COLPO-90)/230)),posaG(0,-8,99,70,5),dolce((t-COLPO-SCOPERTO)/260))
}
function posaMossa(d){
 const t=due-(d.da??due),m=d.mossa;
 if(m==='pugno')return pugnoGolem(d,t);
 if(m==='masso'){
  const giu=posaG(40,-46,46,36,18),su=posaG(-3,12,172,160,-8);
  return chiaviG(t,[[0,camminaGolem(d)],[400,giu],[PRENDE_MASSO,giu],[860,su],[LANCIA_MASSO-130,posaG(-3,16,182,170,-10)],[LANCIA_MASSO+40,posaG(8,-24,66,56,8)],[FINE_MASSO,posaG(0,-3,4,10,0)]])
 }
 if(m==='cambio'){
  const x=Math.sin(due*.09)*2.5;
  return d.stadio===2?chiaviG(t,[[0,d.prima??camminaGolem(d)],[330,posaG(24,-22,46,40,18)],[640,posaG(-4,15+x,150,142,-16)],[1200,posaG(-4,15+x,146,140,-14)],[CAMBIO[2],posaG(0,-8,99,70,5)]])
   :chiaviG(t,[[0,d.prima??camminaGolem(d)],[300,posaG(20,14,20,-30,-10)],[820,posaG(50,-34,0,34,22)],[1200,posaG(-4,15+x,0,126,-18)],[1650,posaG(-4,15+x,0,120,-16)],[CAMBIO[3],posaG(0,-3,0,10,0)]])
 }
 if(m==='punta'){ // a testa bassa, raspa il terreno col piede
  const u=mod(t/300,1);
  return posaG(50+2*Math.sin(t/60),-58,0,-62,34,[46+34*(u<.5?u*2:2-u*2),270-(u<.5?0:9*Math.sin((u-.5)*2*Math.PI)),0],[152,270,0])
 }
 if(m==='carica')return posaG(48+4*Math.sin((d.fase||0)*4*Math.PI),-60,0,-70+8*Math.sin((d.fase||0)*4*Math.PI),36,passoGolem(d.fase||0),passoGolem((d.fase||0)+.5));
 if(m==='sbatte')return posaG(26,16,0,96,-22,[70,270,0],[150,270,0]);
 if(m==='stordito'){ // seduto sulle gambe, dondola
  const o=Math.sin(t/330),tira=d.tirato!=null&&due-d.tirato<220?1-(due-d.tirato)/220:0;
  return posaG(56+2*o,3+4*o-14*tira,0,14+7*o,12*Math.sin(t/330+1)-10*tira,[62,270,0],[158,272,0])
 }
 return camminaGolem(d)
}
function posaGolem(d){
 const p=posaMossa(d),t=due-(d.da??-1e9);
 return montaGolem(d.ora=d.prima&&t<170?mischiaPose(d.prima,p,dolce(t/170)):p)
}
function montaGolem({su,busto,vicino,lontano,testa,p1,p2}){
 const ax=118,ay=165+su,cs=Math.cos(busto*RAD),sn=Math.sin(busto*RAD),da=(x,y)=>[ax+x*cs-y*sn,ay+x*sn+y*cs];
 const gamba=(hx,[cx,cy,piede],n)=>{
  const hy=ay+3,dx=cx-hx,dy=cy-hy,L1=57.8,L2=73,l=min(Math.hypot(dx,dy),L1+L2-1),base=Math.atan2(dy,dx);
  const k=base+Math.acos(max(-1,min(1,(L1*L1+l*l-L2*L2)/(2*L1*l)))),gx=hx+L1*Math.cos(k),gy=hy+L1*Math.sin(k);
  const s=Math.atan2(cy-gy,cx-gx);
  return[['piede'+n,cx,cy,piede],['stinco'+n,gx,gy,s/RAD-88.4],['coscia'+n,hx,hy,k/RAD-149.9]]
 };
 const capo=da(-30,-113),s1=da(40,-81),s2=da(-46,-73);
 return[['braccio2',...s2,lontano],...gamba(110,p2,'2'),['tronco',ax,ay,busto],['capo',...capo,busto*.6+testa],...gamba(122,p1,''),['braccio',...s1,vicino]]
}
function bassoPezzo(nome,a){ // quanto scende sotto il perno, ruotato di a gradi
 const [,,w,h,px,py]=GOLEM[nome],c=Math.cos(a*RAD),s=Math.sin(a*RAD);
 return .9*max(...[[-px,-py],[w-px,-py],[-px,h-py],[w-px,h-py]].map(([x,y])=>x*s+y*c))
}
const senzaFoglie=d=>d.stadio>1?SPOGLIA.length:Math.floor((SOGLIA_GOLEM[0]-d.life)/(SOGLIA_GOLEM[0]-SOGLIA_GOLEM[1])*(SPOGLIA.length-1)+1e-6);
function disegnaPezziGolem(ctx,d,pezzi,furia=null){
 const nudi=senzaFoglie(d);
 for(const [nome,x,y,a] of pezzi){
  if(nome==='braccio'&&d.senzaBraccio)continue;
  const [sx,sy,w,h,px,py]=GOLEM[nome],foglio=images[SPOGLIA.indexOf(nome)<nudi?'golem_nudo.png':'golem_pezzi.png'].img;
  ctx.save();ctx.translate(x,y);ctx.rotate(a*RAD);ctx.drawImage(foglio,sx,sy,w,h,-px,-py,w,h);
  if(nome==='tronco'&&d.stadio>1)pietraNelPetto(ctx,d);
  if(nome==='capo'&&furia!==null)occhiGolem(ctx,furia);
  ctx.restore()
 }
}
function pietraNelPetto(ctx,d){
 const [x,y]=PETTO,aperto=golemScoperto(d);
 ctx.fillStyle='#1a0d14';for(let k=-18;k<18;k+=3){const l=Math.round(Math.sqrt(max(0,18*18-k*k))/3)*3;ctx.fillRect(x-l,y+k,2*l,3)}
 if(d.pietra)return;
 const b=.5+.5*Math.sin(due/(aperto?70:210));
 if(aperto){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,58+16*b,'255,190,70',.75);alone(ctx,x,y,30,'255,245,190',.6);ctx.restore()}
 disegnaPietra(ctx,x,y,0,0,1.02+(aperto?.14*b:0))
}
function occhiGolem(ctx,furia){
 ctx.globalCompositeOperation='lighter';
 alone(ctx,-18,-14,10+12*furia,furia?'255,50,20':'255,170,40',.45+.4*furia);
 ctx.globalCompositeOperation='source-over';
 ctx.fillStyle=furia?'#ff3a1c':'#ffc23c';ctx.fillRect(-21,-18,6,8);ctx.fillRect(-31,-15,2,8);
 ctx.fillStyle='#fff6c8';ctx.fillRect(-20,-16,2,3)
}
const lato=(d,x)=>d.x+(d.verso<0?x:200-x); // da coordinate del pupazzo a schermo
function puntoGolem(d,nome,px,py){ // un punto di un pezzo, a schermo
 const [,x,y,a]=montaGolem(d.ora??posaMossa(d)).find(p=>p[0]===nome),c=Math.cos(a*RAD),s=Math.sin(a*RAD);
 return[lato(d,x+px*c-py*s),d.y+y+px*s+py*c]
}
const petto=d=>puntoGolem(d,'tronco',...PETTO);
function cambiaMossa(d,mossa){d.prima=d.ora;d.mossa=mossa;d.da=due;d.attacco=mossa==='pugno'?due:null;d.battuto=false}
const corpoJonny=g=>pygame.Rect(g.jonny_x+20,g.jonny_y+8,32,86);
function feritoDalGolem(g,danno){ // il lampeggio di Jonny vale anche qui
 if(invulnerabile(g)||g.life<=0)return false;
 g.life-=danno;return g.life<=0
}

// --- Chi colpisce il Golem. arma: 'frusta' o 'colpo'
function ferisceGolem(g,arma,x,y){
 const d=g.golem_data;if(!golemVivo(d))return false;
 let danno=DANNI_GOLEM[arma][d.stadio];
 if(d.stadio>1&&!golemScoperto(d)){ // la roccia non sente niente
  schegge(g,x,y,5,['#ffffff',...SASSI],3);suono('masso',.16,120);d.invano=due;return true
 }
 d.colpito=due;
 if(d.stadio===1){
  const prima=senzaFoglie(d);if(arma==='frusta')d.frustato=true;
  d.life=max(SOGLIA_GOLEM[1],d.life-danno);schegge(g,x,y,arma==='frusta'?9:3,FOGLIAME,3);
  for(let i=prima;i<min(SPOGLIA.length-1,senzaFoglie(d));i++)strappaFoglie(g,d,SPOGLIA[i],22);
  if(d.life<=SOGLIA_GOLEM[1]+.01)nuovoStadio(g,d,2)
 }else if(d.stadio===2){
  const [px,py]=petto(d);schegge(g,px,py,arma==='frusta'?16:8,[...LAMPO,...SASSI],4);
  d.life=max(SOGLIA_GOLEM[2],d.life-danno);if(d.life<=SOGLIA_GOLEM[2]+.01)nuovoStadio(g,d,3)
 }else{
  const [px,py]=petto(d);schegge(g,px,py,arma==='frusta'?18:6,[...LAMPO,...SASSI],4);
  if(arma==='frusta'){d.tirato=due;suono('corda',.5);scuoti(g,4,160)}
  d.life=arma==='frusta'?max(0,d.life-danno):max(1,d.life-danno); // la pietra viene via solo con la frusta
 }
 return true
}
const golemSparato=(g,r)=>r.colliderect(g.golem_rect)&&ferisceGolem(g,'colpo',r.x,r.y);
function golemFrustato(g,colpita){
 const d=g.golem_data,r=g.golem_rect;
 for(const m of d.massi??[])if(!m.rotto&&m.da!=null&&colpita(m,m.x-26,m.y-26,52,52))rompiMasso(g,m);
 if(r?.w&&golemVivo(d)&&colpita('golem',r.x,r.y,r.w,r.h))ferisceGolem(g,'frusta',g.jonny_x+34+(g.animazione?.verso??1)*70,g.jonny_y+50)
}
function strappaFoglie(g,d,nome,n){
 const [,,w,h,px,py]=GOLEM[nome];d.foglie??=[];suono('ramo',.35,90);
 for(let i=0;i<n;i++){const [x,y]=puntoGolem(d,nome,random.uniform(-px*.8,(w-px)*.8),random.uniform(-py*.6,(h-py)*.9));d.foglie.push({x,y,vx:random.uniform(-3.4,3.4),vy:random.uniform(-4.4,-.6),da:due,vita:random.uniform(900,1900),s:random.random(),fiore:i%9===4,tinta:random.choice(FOGLIAME.slice(0,3))})}
}
function nuovoStadio(g,d,n){
 d.stadio=n;d.life=SOGLIA_GOLEM[n-1];cambiaMossa(d,'cambio');d.fatti={};d.massi=(d.massi??[]).filter(m=>m.da!=null)
}
// --- Massi: strappati dal terreno, lanciati ad arco dove si trova Jonny
function mascheraMasso(){ // disegnato punto per punto, una volta sola
 if(pietre.masso)return pietre.masso;
 const c=blank(34,32),x=c.getContext('2d'),facce=[[-8,-7,0],[3,-9,.6],[10,-1,1.9],[-10,4,1.4],[1,1,1.1],[7,9,2.7],[-5,10,2.4]],tinte=['#dedccc','#b6b2a8','#8e8886','#645c66'];
 for(let j=0;j<32;j++)for(let i=0;i<34;i++){
  const a=i-16.5,b=j-15.5,g=Math.atan2(b,a),r=14+1.3*Math.sin(3*g+1)+.8*Math.sin(7*g),l=Math.hypot(a,b);if(l>r)continue;
  const o=facce.map(f=>[Math.hypot(f[0]-a,f[1]-b),f[2]]).sort((p,q)=>p[0]-q[0]),crepa=o[1][0]-o[0][0]<1.1;
  x.fillStyle=l>r-1.7||crepa?'#2c1e36':b<-5-3*Math.sin(a*.7)?['#a6e22e','#5cb82c','#2e7d32'][int(caso(i*7+j*13)*3)]:tinte[max(0,min(3,Math.round(o[0][1]+(a+b)/22+.5*(caso(i*31+j*7)-.5))))];x.fillRect(i,j,1,1)
 }
 return pietre.masso=c
}
function disegnaMassoGolem(ctx,x,y,a,k=1.75){ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.rotate(a);ctx.scale(k,k);ctx.drawImage(mascheraMasso(),-17,-16);ctx.restore()}
function rompiMasso(g,m){m.rotto=true;schegge(g,m.x,m.y,20,[...SASSI,...FOGLIAME.slice(0,3)],5);suono('masso',.4);g.score+=10}
function maniGolem(d){const [a,b]=[puntoGolem(d,'braccio',14,104),puntoGolem(d,'braccio2',14,104)];return[(a[0]+b[0])/2,(a[1]+b[1])/2]}
function massiGolem(g,d,ctx){ // vero se Jonny ha finito la vita
 let morto=false;
 for(const m of d.massi){
  if(m.da==null){ // in mano: esce dalla terra e sale sopra la testa
   if(d.mossa!=='masso'){m.rotto=true;continue}
   [m.x,m.y]=maniGolem(d);m.a=due/900;disegnaMassoGolem(ctx,m.x,m.y,m.a);continue
  }
  const u=(due-m.da)/VOLA_MASSO;m.x=tra(m.x0,m.x1,u);m.y=tra(m.y0,m.y1,u)-4*150*u*(1-u);m.a+=.16*Math.sign(m.x1-m.x0);
  const q=min(1,u*1.6); // dove cade: l'ombra si stringe
  ctx.save();ctx.globalAlpha=.25+.4*q;ctx.fillStyle='#1a0d14';ctx.beginPath();ctx.ellipse(m.x1,TERRA+8,44-16*q,8-2*q,0,0,7);ctx.fill();ctx.globalAlpha=Math.floor(due/80)%2?.9:.45;ctx.strokeStyle='#ff5a2a';ctx.lineWidth=3;ctx.stroke();ctx.restore();
  disegnaMassoGolem(ctx,m.x,m.y,m.a);
  for(const b of g.bullets)if(!m.rotto&&abs(b.x-m.x)<28&&abs(b.y-m.y)<28){rompiMasso(g,m);py_remove(g.bullets,b);break}
  if(m.rotto)continue;
  if(corpoJonny(g).colliderect(pygame.Rect(m.x-20,m.y-20,40,40))){rompiMasso(g,m);morto=feritoDalGolem(g,FERITE.masso)||morto}
  else if(u>=1){
   m.rotto=true;scuoti(g,6,260,true);suono('masso',.55);schegge(g,m.x,TERRA,26,[...SASSI,'#8a5a34','#5e3a26'],6);
   if(!g.is_jumping&&abs(g.jonny_x+35-m.x)<46)morto=feritoDalGolem(g,FERITE.masso)||morto
  }
 }
 d.massi=d.massi.filter(m=>!m.rotto);return morto
}
// --- Il fiore che cura: uno alla fine di ogni stadio, resta finche' Jonny non lo prende
function lasciaFiore(d,x){(d.fiori??=[]).push({x0:x,x:max(120,min(680,x+(x<400?150:-150))),da:due});suono('reliquia_appare',.4)}
function fioriGolem(g,d,ctx){
 for(const f of d.fiori??[]){
  const t=due-f.da,u=min(1,t/750),x=tra(f.x0,f.x,u),y=u<1?tra(300,462,u)-4*70*u*(1-u):462+4*Math.sin(t/260),q=.5+.5*Math.sin(t/150);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,54+10*q,'255,110,170',.6);alone(ctx,x,y,26,'255,240,220',.6);ctx.restore();
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.rotate(.2*Math.sin(t/400));ctx.drawImage(fioreRosa(),-25,-25,50,50);ctx.restore();
  for(const [l,s,c] of[[9,17,'#143a12'],[5,13,'#ffffff']]){ctx.fillStyle=c;ctx.fillRect(int(x+28-l/2),int(y+18-s/2),l,s);ctx.fillRect(int(x+28-s/2),int(y+18-l/2),s,l)}
  if(u>=1&&g.life>0&&abs(g.jonny_x+35-x)<44&&g.jonny_y>330){
   f.preso=true;const c=min(20,100-g.life);g.life+=c;g.vita=g.life;d.cura={da:due,x,testo:c>0?'+'+Math.round(c)+' LIFE':'FULL LIFE'};g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();schegge(g,x,y,24,['#ffffff','#ff9ac8','#f0356f','#c9ff8a'],6)
  }
 }
 if(d.fiori)d.fiori=d.fiori.filter(f=>!f.preso);
 const c=d.cura,t=c?due-c.da:1e9;
 if(t<1100){const s=scritta(c.testo,4,'#ffffff','#5fd12f');ctx.globalAlpha=min(1,(1100-t)/300);ctx.drawImage(s,int(c.x-s.width/2),int(380-50*(1-(1-t/1100)**2)));ctx.globalAlpha=1}
}
function fioreRosa(){ // cinque petali come quelli che ha addosso, disegnati una volta sola
 if(pietre.fiore)return pietre.fiore;
 const c=blank(19,19),x=c.getContext('2d');
 for(let j=0;j<19;j++)for(let i=0;i<19;i++){
  const a=i-9,b=j-9,l=Math.hypot(a,b),g=Math.atan2(b,a)+Math.PI/2,p=Math.abs(Math.cos(g*2.5)),r=5+4.2*p;if(l>r)continue;
  x.fillStyle=l>r-1.1?'#5a0d3a':l<1.8?'#fff3b0':l<2.9?'#ffb52e':p<.34?'#b8175a':l>6.2?'#ff86b0':b+a*.4<0?'#ff5c94':'#f0356f';x.fillRect(i,j,1,1)
 }
 return pietre.fiore=c
}
// --- Le mosse
function muoviGolem(g,d){ // vero se Jonny ha finito la vita
 const jx=g.jonny_x+40,t=due-d.da,centro=d.x+100,dx=jx-centro;let morto=false;
 if(d.mossa==='pugno'){
  if(t>=COLPO&&!d.battuto){
   d.battuto=true;scuoti(g,13,700,true);g.terra={x:lato(d,10),da:due,preso:false};
   g.golem_attack_sound.stop();g.golem_attack_sound.play();
   schegge(g,lato(d,10),d.y+292,30,['#8a5a34','#5e3a26','#7fc742',...SASSI],6);
   if(!g.is_jumping&&pygame.Rect(g.jonny_x,g.jonny_y,80,100).colliderect(pygame.Rect(d.x,d.y,200,300)))morto=feritoDalGolem(g,FERITE.pugno) // saltando si evita
  }
  if(t>=(d.stadio===2?COLPO+SCOPERTO+260:TORNA)){cambiaMossa(d,'cammina');d.riposo=due}
 }else if(d.mossa==='masso'){
  const m=d.massi.at(-1);
  if(t>=PRENDE_MASSO&&!d.preso){d.preso=true;d.massi.push({da:null,a:0});schegge(g,lato(d,20),TERRA,18,['#8a5a34','#5e3a26','#7fc742'],4);suono('masso',.3)}
  if(t>=LANCIA_MASSO&&d.preso&&m?.da==null){Object.assign(m,{da:due,x0:m.x,y0:m.y,x1:max(40,min(760,jx-5)),y1:TERRA-14});suono('fendente',.5)}
  if(t>=FINE_MASSO){d.preso=false;d.ultimoMasso=due;cambiaMossa(d,'cammina');d.riposo=due}
 }else if(d.mossa==='cambio')cambioGolem(g,d,t);
 else if(d.mossa==='punta'){
  if(Math.floor(due/50)%3===0)schegge(g,lato(d,60),d.y+294,2,['#d9c49a','#b89b6c','#8a5a34'],2.6);
  if(volta(d,'sbuffa'+d.cariche,t>PUNTA-420)){suono('golem_ruggito',.5);scuoti(g,3,300,true)}
  if(t>=PUNTA)cambiaMossa(d,'carica')
 }else if(d.mossa==='carica'){
  d.x+=d.verso*7;const prima=mod(d.fase||0,.5);d.fase=mod((d.fase||0)+7/210,1);
  if(mod(d.fase,.5)<prima){suono('golem_passo',.5);scuoti(g,3,130,true);schegge(g,lato(d,90),d.y+295,8,['#d9c49a','#b89b6c','#7fc742'],3)}
  morto=urtoCarica(g,d);
  if(d.verso<0?d.x<=-34:d.x>=634){
   const muro=d.verso<0?8:792;scuoti(g,16,600);suono('masso',.9);suono('golem_colpito',.6);schegge(g,muro,d.y+190,40,[...SASSI,...FOGLIAME],7);
   for(let i=0;i<14;i++)(d.foglie??=[]).push({x:random.uniform(20,780),y:random.uniform(-60,10),vx:random.uniform(-1,1),vy:1,da:due,vita:2600,s:random.random(),tinta:random.choice(FOGLIAME.slice(0,3))});
   d.verso*=-1;d.rimbalza=d.x;d.cariche++;cambiaMossa(d,'sbatte') // si volta e cade all'indietro, col petto verso il centro
  }
 }else if(d.mossa==='sbatte'){
  d.x=d.rimbalza+d.verso*70*dolce(t/SBATTE);if(t>=SBATTE){cambiaMossa(d,'stordito');scuoti(g,6,250,true);suono('golem_passo',.6)}
 }else if(d.mossa==='stordito'){
  if(t>=STORDITO+(d.life<=6?900:0)){cambiaMossa(d,'cammina');d.riposo=due}
 }else{
  const pronto=due-(d.riposo??-1e9),lontano=abs(dx);
  if(lontano>24)d.verso=dx<0?-1:1;
  if(d.stadio===3){
   if(pronto>520){d.verso=dx<0?-1:1;if(d.verso<0?d.x<180:d.x>420)d.verso*=-1;cambiaMossa(d,'punta')} // corre sempre dalla parte dove c'e' spazio
   return false
  }
  if(lontano<150&&pronto>(d.stadio===1?620:380)||d.stadio===2&&pronto>3600){cambiaMossa(d,'pugno');return false}
  if(d.stadio===1&&lontano>250&&pronto>500&&due-(d.ultimoMasso??-1e9)>1900){d.preso=false;cambiaMossa(d,'masso');return false}
  if(lontano<100)return false;
  const v=d.stadio===1?1.7:2.5,x=max(40,min(560,d.x+d.verso*v));
  if(x!==d.x){
   d.x=x;const prima=mod(d.fase||0,.5);d.fase=mod((d.fase||0)+v/PASSO_GOLEM,1);
   if(mod(d.fase,.5)<prima){suono('golem_passo',.4);scuoti(g,1.5,130,true);schegge(g,lato(d,45),d.y+295,5,['#d9c49a','#b89b6c','#7fc742'],1.6)}
  }
 }
 return morto
}
function cambioGolem(g,d,t){
 if(d.stadio===2){
  if(volta(d,'esplode',t>640)){for(const n of SPOGLIA)strappaFoglie(g,d,n,9);strappaFoglie(g,d,'tronco',40);scuoti(g,10,600);suono('golem_ruggito',.8);suono('runa_1',.4);d.colpito=due;lasciaFiore(d,d.x+100)}
 }else{
  if(volta(d,'braccio',t>300)){
   const [x,y]=puntoGolem(d,'braccio',0,0);d.senzaBraccio=true;d.perso={x,y,vx:-d.verso*3.2,vy:-6,a:0,verso:d.verso};
   scuoti(g,12,500);suono('masso',.9);suono('golem_colpito',.7);schegge(g,x,y,40,[...SASSI,...LAMPO],7);d.colpito=due
  }
  if(volta(d,'urla',t>1050)){suono('golem_ruggito',.9);scuoti(g,8,700);lasciaFiore(d,d.x+100)}
 }
 if(t>=CAMBIO[d.stadio]){d.cariche=0;cambiaMossa(d,'cammina');d.riposo=due}
}
// Chi salta passa sopra; chi gli ricade sulla schiena rimbalza e risale.
function urtoCarica(g,d){
 const j=corpoJonny(g),r=pygame.Rect(d.x+42,d.y+182,116,118);
 if(g.is_jumping&&g.jump_count<0&&j.x+32>r.x-12&&j.x<r.x+r.w+12&&g.jonny_y+94>d.y+118&&g.jonny_y+94<d.y+232){
  g.jump_count=-g.jump_count-1;suono('golem_passo',.5);schegge(g,g.jonny_x+34,g.jonny_y+94,10,SASSI,3);return false
 }
 return j.colliderect(r)&&feritoDalGolem(g,FERITE.carica)
}
function braccioPerso(d,ctx){
 const p=d.perso;if(!p)return;const fondo=d.y+286;
 if(!p.fermo){p.vy+=.5;p.x+=p.vx;p.y+=p.vy;p.a+=p.verso*7;if(p.y>=fondo){p.y=fondo;p.vy*=-.35;p.vx*=.5;if(abs(p.vy)<1.6){p.fermo=due;p.a=90*p.verso}}}
 const [sx,sy,w,h,px,py]=GOLEM.braccio;ctx.save();ctx.globalAlpha=p.fermo?max(0,1-(due-p.fermo-2500)/900):1;ctx.translate(int(p.x),int(p.y));ctx.scale(p.verso<0?1:-1,1);ctx.rotate(p.a*p.verso*-1*RAD);ctx.drawImage(images['golem_nudo.png'].img,sx,sy,w,h,-px,-py,w,h);ctx.restore();
 if(p.fermo&&due-p.fermo>3400)d.perso=null
}
function foglieGolem(d,ctx){
 if(!d.foglie?.length)return;
 d.foglie=d.foglie.filter(f=>due-f.da<f.vita&&f.y<504);
 for(const f of d.foglie){
  f.vx*=.95;f.vy=min(2.1,f.vy+.14);f.x+=f.vx+Math.sin(due/170+f.s*7)*1.3;f.y+=f.vy;
  const l=Math.round(3+4*Math.abs(Math.sin(due/120+f.s*9)));ctx.globalAlpha=min(1,(f.vita-due+f.da)/300);
  if(f.fiore){ctx.fillStyle=f.s<.5?'#f0356f':'#ff7a3c';ctx.fillRect(int(f.x)-6,int(f.y)-2,12,5);ctx.fillRect(int(f.x)-2,int(f.y)-6,5,12);ctx.fillStyle='#ffe45c';ctx.fillRect(int(f.x)-1,int(f.y)-1,3,3)}
  else{ctx.fillStyle='#1d4a22';ctx.fillRect(int(f.x)-l/2-1,int(f.y)-1,l+3,5);ctx.fillStyle=f.tinta;ctx.fillRect(int(f.x)-l/2,int(f.y),l+1,3)}
 }
 ctx.globalAlpha=1
}
function stelleGolem(d,ctx){ // stordito: le stelle girano sopra la testa
 const [x,y]=puntoGolem(d,'capo',6,-58);
 for(let i=0;i<5;i++){const a=due/260+i*1.2566;stella(ctx,x+Math.cos(a)*44,y+Math.sin(a)*12,Math.sin(a)>0?7:5)}
}
function consiglioGolem(ctx,testo){ // in basso: in alto c'e' la sua barra
 const s=scritta(testo,3),x=int(400-s.width/2);ctx.fillStyle='rgba(14,6,16,.76)';ctx.fillRect(x-14,536,s.width+28,s.height+16);ctx.drawImage(s,x,544)
}
function consigliGolem(d,ctx){
 const t=due-d.nato;
 if(d.stadio===1){if(!d.frustato&&t>SORGE+500&&mod(t-SORGE-500,11000)<6000)consiglioGolem(ctx,'WHIP THE LEAVES OFF: S')}
 else if(d.stadio===2){
  if(golemScoperto(d))consiglioGolem(ctx,'NOW! HIT THE STONE');
  else if(d.invano&&due-d.invano<2200)consiglioGolem(ctx,'WAIT: HE DROPS HIS ARMS AFTER A PUNCH')
 }else if(d.stadio===3){
  if(d.cariche<2&&(d.mossa==='punta'||d.mossa==='carica'))consiglioGolem(ctx,'JUMP OVER HIM!');
  else if(d.mossa==='stordito')consiglioGolem(ctx,'WHIP THE STONE OUT: S')
 }
}
function barraGolem(g){ // tre tratti, uno per stadio
 const d=g.golem_data,x=int(max(10,min(590,d.x))),y=d.y-26,c=g.screen.ctx;
 barraNemico(g,d,x,y,200,'GOLEM');
 for(const i of[1,2]){const X=x+int(200*i/3);c.fillStyle='#1a0d14';c.fillRect(X-3,y-3,6,16);c.fillStyle='#ffe45c';c.fillRect(X-1,y-1,2,12)}
}

// Muove e disegna il Golem. Restituisce vero se Jonny ha finito la vita.
function aggiornaGolem(g){
 const d=g.golem_data,ctx=g.screen.ctx;
 if(d.nato==null){d.nato=due;d.stadio??=1;d.mossa??='cammina';d.da??=due;d.verso??=-1;d.fatti??={};d.massi=[];d.cariche=0;if(d.stadio===3)d.senzaBraccio=true}
 const eta=due-d.nato,ox=d.x,oy=d.y;
 g.golem_rect=!golemVivo(d)?pygame.Rect(0,0,0,0):d.mossa==='carica'||d.mossa==='punta'?pygame.Rect(d.x+42,d.y+150,116,150):pygame.Rect(d.x+20,d.y,160,300);

 if(d.life<=0){crollaGolem(g,d,ctx);return false}
 if(eta<SORGE){ // esce dalla terra
  const u=dolce(eta/(SORGE-150)),trema=eta<SORGE-150?Math.round(Math.sin(eta*.09)*2):0;
  if(eta<30)scuoti(g,4,SORGE-200);
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,oy+299);ctx.clip();
  ctx.translate(ox+trema+(d.verso<0?0:200),oy+310*(1-u));ctx.scale(d.verso<0?1:-1,1);
  disegnaPezziGolem(ctx,d,posaGolem(d),d.stadio===3?1:0);ctx.restore();
  if(Math.floor(due/33)%2)schegge(g,ox+random.uniform(20,180),oy+296,3,['#8a5a34','#5e3a26','#7fc742'],3.4);
  return false
 }
 let morto=muoviGolem(g,d);
 const salto=d.mossa==='sbatte'?Math.round(26*Math.sin(min(1,(due-d.da)/SBATTE)*Math.PI)):0;
 ctx.fillStyle='rgba(25,15,35,.32)';ctx.beginPath();ctx.ellipse(d.x+100,oy+297,88,8,0,0,7);ctx.fill();
 braccioPerso(d,ctx);
 const pezzi=posaGolem(d),furia=d.stadio===3?1:d.mossa==='pugno'&&due-d.da<COLPO||d.mossa==='masso'&&due-d.da<LANCIA_MASSO?dolce((due-d.da)/ALZA):d.mossa==='cambio'?1:0;
 ctx.save();ctx.translate(int(d.x)+(d.verso<0?0:200),oy-salto);ctx.scale(d.verso<0?1:-1,1);
 if(due-(d.colpito??-1e9)<70)lampeggia(ctx,.7,()=>disegnaPezziGolem(ctx,d,pezzi,0));
 else disegnaPezziGolem(ctx,d,pezzi,d.mossa==='stordito'?0:furia);ctx.restore();
 if(d.mossa==='stordito')stelleGolem(d,ctx);
 morto=massiGolem(g,d,ctx)||morto;morto=ondaColpisce(g)||morto;
 foglieGolem(d,ctx);fioriGolem(g,d,ctx);
 if(!morto&&g.life>0)consigliGolem(d,ctx);
 if(d.stadio===1&&random.random()<.03)schegge(g,d.x+random.uniform(50,150),oy+random.uniform(20,120),1,FOGLIAME,1);
 return morto||g.life<=0
}
// La frusta strappa la pietra: vola fuori e si ferma a terra (da li' la riprende cuorePietra, in frusta.js), lui va in pezzi.
function crollaGolem(g,d,ctx){
 if(d.crollo==null){
  d.crollo=due;d.stadio=3;d.senzaBraccio=true;d.resti=posaGolem(d);d.massi=[];d.fiori=[];
  const [x0,y0]=petto(d);d.pietra={x0,y0,x:max(70,min(730,x0+(g.jonny_x+34<x0?-1:1)*95))};
  scuoti(g,9,700);g.golem_attack_sound.stop();g.golem_attack_sound.play();suono('corda',.6);schegge(g,x0,y0,40,[...LAMPO,...SASSI],7)
 }
 const t=due-d.crollo,p=d.pietra;
 ctx.save();ctx.globalAlpha=1-dolce((t-CROLLA+450)/450);
 ctx.translate(d.x+(d.verso<0?0:200),d.y);ctx.scale(d.verso<0?1:-1,1);
 const pezzi=d.resti.map(([nome,x,y,a],i)=>{
  const u=max(0,t-350-(i*83%260))/1000,segno=i%2?-1:1,cade=y+900*u*u,v=min(1,u/.42);
  const gradi=a+segno*(nome==='capo'?150:nome==='tronco'?70:55)*v,fondo=max(y,300-bassoPezzo(nome,gradi));
  return[nome,x+segno*(14+i*4)*v,min(cade,fondo),gradi]
 });
 disegnaPezziGolem(ctx,d,pezzi);ctx.restore();foglieGolem(d,ctx);
 if(t<1100&&Math.floor(due/50)%2)schegge(g,d.x+random.uniform(30,170),d.y+random.uniform(150,290),3,[...SASSI,...FOGLIAME],2.5);
 const u=min(1,t/800),x=tra(p.x0,p.x,u),y=tra(p.y0,484,u)-4*105*u*(1-u);
 if(t<330){ // il cuoio tira ancora
  const v=x<g.jonny_x+34?-1:1;lineaFrusta(ctx,g.jonny_x+34+v*22,g.jonny_y+42,x,y,4*(1-t/330))
 }
 if(t<140){ctx.fillStyle='rgba(255,240,200,'+.6*(1-t/140)+')';ctx.fillRect(0,0,800,600)}
 if(volta(d,'cade',u>=1)){suono('masso',.4);scuoti(g,4,180,true);schegge(g,x,488,10,['#d9c49a','#b89b6c','#7fc742'],3)}
 disegnaPietra(ctx,x,y,u*7*Math.sign(p.x-p.x0),0,1.15)
}
// Il pugno a terra manda un'onda nel terreno: solleva zolle, piante e chi non salta.
const TERRA=488,ONDA=950;
function altezzaTerra(g,x){
 const o=g.terra,t=o?due-o.da:1e9;
 if(t>=ONDA)return 0;
 const d=(abs(x-o.x)-t*.72)/34;
 return 24*Math.exp(-d*d)*(1-t/ONDA)
}
function ondaColpisce(g){
 const o=g.terra;if(!o||o.preso||due-o.da<40||g.is_jumping||altezzaTerra(g,g.jonny_x+35)<7)return false;
 o.preso=true;return feritoDalGolem(g,FERITE.onda)
}
function ondaTerra(g){
 const o=g.terra,t=o?due-o.da:1e9;
 if(t>=ONDA)return;
 const ctx=g.screen.ctx,sfondo=sfondi[5].img;
 for(let x=0;x<800;x+=8){
  const h=Math.round(altezzaTerra(g,x+4));
  if(h<1)continue;
  ctx.drawImage(sfondo,x,TERRA,8,600-TERRA,x,TERRA-h,8,600-TERRA+h);
  ctx.fillStyle='rgba(60,32,20,'+h/40+')';ctx.fillRect(x,TERRA-h+3,8,h);
  if(h>6&&random.random()<.09)schegge(g,x,TERRA-h+4,1,['#d9c49a','#b89b6c','#8a5a34','#7fc742'],2.6)
 }
}
const golemCrollato=g=>{const d=g.golem_data;return d.crollo!=null&&due-d.crollo>=CROLLA};
