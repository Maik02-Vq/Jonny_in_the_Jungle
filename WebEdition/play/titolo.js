'use strict';
// ---- Schermata iniziale: Jonny sulla roccia, il tempio lontano e il menu di legno ---------------
// Lo sfondo e i pezzi mobili sono in titolo.webp e titolo_pezzi.webp (titolo.py). Qui il gioco non
// gira ancora, quindi il tempo e' quello vero e non quello della partita.
const MENU=['play','comandi','suono'],MENU_X=640,MENU_Y=[391,458,525],MENU_L=220;
const titolo={scelta:0,pannello:false,gira:false,da:0,salto:0,fine:null,polvere:[]};
const RIGHE=[['ARROWS','MOVE'],['SPACE','JUMP'],['A','SHOOT'],['S','WHIP'],['ENTER','CONTINUE'],['P','PAUSE']];

async function preparaTitolo(){
 for(const [id,fai] of[['comandi',()=>pannelloTitolo(!titolo.pannello)],['suono',()=>{toggleSound()}]])$(id).onclick=fai;
 MENU.forEach((id,i)=>{$(id).onfocus=$(id).onpointerenter=()=>{if(!loading)titolo.scelta=i}});
 const carica=async chiave=>{
  if(images[chiave])return;
  const file=files[chiave],img=new Image();img.src=file.startsWith('data:')?file:'assets/'+file;await img.decode();
  images[chiave]??=new Surface(window.createImageBitmap?await createImageBitmap(img).catch(()=>img):img)
 };
 try{
  await carica('titolo.png');await carica('titolo_pezzi.png');
  $('stage').classList.add('pronto');apriTitolo();
  // Intanto si preparano le immagini del gioco, una alla volta: NEW GAME parte prima.
  for(const chiave in files)if(!chiave.endsWith('.mp3')&&!loading&&!playing)await carica(chiave).catch(noop)
 }catch(e){console.warn('Title art not available',e)} // restano i pulsanti normali
}
function apriTitolo(){
 if(!$('stage').classList.contains('pronto')||titolo.gira||playing)return;
 pannelloTitolo(false);Object.assign(titolo,{gira:true,da:performance.now(),salto:0,polvere:[]});requestAnimationFrame(quadroTitolo)
}
function quadroTitolo(t){
 if(playing){titolo.gira=false;return}
 const ctx=screenSurface.ctx;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;
 disegnaTitolo(ctx,max(0,t-titolo.da),t);ctx.restore();
 requestAnimationFrame(quadroTitolo)
}
function tastoTitolo(key,e){ // vero se il tasto e' stato usato dal menu
 if(loading||!titolo.gira)return loading;
 if(titolo.pannello){if(['Enter','Space'].includes(key)&&!e.repeat)pannelloTitolo(false);return key!=='KeyF'&&key!=='KeyM'}
 const passo={ArrowDown:1,ArrowUp:-1}[key];
 if(passo){titolo.scelta=mod(titolo.scelta+passo,MENU.length);if(MENU.includes(document.activeElement?.id))document.activeElement.blur();return true}
 if(['Enter','Space'].includes(key)){if(!e.repeat&&!$(MENU[titolo.scelta]).disabled)$(MENU[titolo.scelta]).click();return true}
 return false
}
function pannelloTitolo(apri){
 titolo.pannello=apri;$('stage').classList.toggle('pannello',apri);$('comandi').setAttribute('aria-expanded',String(apri))
}
function saltoTitolo(){ // Jonny salta fuori dall'inquadratura, poi parte la scenetta del paracadute
 if(!titolo.gira)return;
 titolo.salto=performance.now();suono('fendente',.4);
 return new Promise(ok=>{titolo.fine=ok;setTimeout(ok,1150)}) // il timer vale anche se la scheda e' nascosta
}

// ---- Disegno ------------------------------------------------------------------------------------
function pezzoTitolo(ctx,nome,gradi=0,dx=0,dy=0){
 const [x,y,w,h,px,py,X,Y]=TITOLO[nome];
 ctx.save();ctx.translate(X+dx,Y+dy);if(gradi)ctx.rotate(gradi*RAD);ctx.drawImage(images['titolo_pezzi.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
function disegnaTitolo(ctx,t,ora){
 ctx.drawImage(images['titolo.png'].img,0,0,800,600);
 ctx.save();ctx.globalCompositeOperation='lighter';
 alone(ctx,394,212,92+5*onda(t,.7),'150,225,255',.26+.05*onda(t,.7));                        // luna
 alone(ctx,400,212,26+3*onda(t,5),'255,190,80',.55+.12*onda(t,7.3));                         // porta del tempio
 for(const [x,y,r,c,v] of[[54,164,46,'90,170,255',1.3],[656,364,50,'90,210,255',1.1],[596,394,44,'255,170,60',1.9],[155,69,40,'255,190,90',1.6]])alone(ctx,x,y,r*(1+.07*onda(t,v,x)),c,.3+.16*onda(t,v,x));
 ctx.restore();
 const g=3.2*onda(t,1.05),a=g*RAD,lx=723+176*Math.sin(-a),ly=-6+176*Math.cos(a);             // lanterna appesa
 pezzoTitolo(ctx,'lanterna',g);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,lx,ly,56,'255,170,60',.42+.07*onda(t,6)+.05*onda(t,13));ctx.restore();
 const c=(t+2600)%7600,gira=c<1700?-9*Math.sin(min(1,c/260)*Math.PI/2)*(1-fascia01(c,1350,1700)):0; // ogni tanto il tucano gira la testa
 pezzoTitolo(ctx,'becco',gira);
 lucciolaTitolo(ctx,t,0,9);
 jonnyTitolo(ctx,t,titolo.salto?ora-titolo.salto:-1);
 pezzoTitolo(ctx,'fiore',.9*onda(t,1.1,1));pezzoTitolo(ctx,'foglia1',1.3*onda(t,.9));pezzoTitolo(ctx,'foglia2',-1.3*onda(t,.8,2));
 lucciolaTitolo(ctx,t,9,16);
 scrittaTitolo(ctx,t);
 if(titolo.pannello)pannelloComandi(ctx,t);else menuTitolo(ctx,t);
 const via=titolo.salto?fascia01(ora-titolo.salto,700,1080):0,entra=1-fascia01(t,0,500);
 if(via){ctx.fillStyle='rgba(0,0,0,'+via+')';ctx.fillRect(0,0,800,600)}
 if(entra>0&&!titolo.salto){ctx.fillStyle='rgba(4,12,16,'+entra+')';ctx.fillRect(0,0,800,600)}
}
function lucciolaTitolo(ctx,t,da,a){
 for(let i=da;i<a;i++){
  const x=60+caso(i)*690+34*Math.sin(t/1000*(.3+.2*caso(i+3))+i*2),y=300+caso(i+9)*270+22*Math.sin(t/1000*(.4+.2*caso(i+5))+i),l=max(0,onda(t,1.2+caso(i+2),i*3));
  if(l<.05)continue;
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,13,'210,255,120',.5*l);ctx.restore();ctx.globalAlpha=l;ctx.fillStyle='#f4ffc0';ctx.fillRect(int(x)-1,int(y)-1,3,3);ctx.globalAlpha=1
 }
}
function jonnyTitolo(ctx,t,salto){
 const r=onda(t,1.7),su=1.2*r,k=salto>0?fascia01(salto,0,200):0,v=salto>200?(salto-200)/1000:0;
 if(v>1)return;
 ctx.save();ctx.translate(190,551);
 if(v){ctx.translate(150*v,-1180*v+420*v*v);ctx.rotate(10*v*RAD);ctx.scale(1-.12*min(1,v*5),1+.12*min(1,v*5))} // si allunga nel balzo
 else ctx.scale(1+.07*k,1-.13*k);
 ctx.translate(-190,-551);
 if(cambiato(titolo,'stacco',v>0)&&v>0)for(let i=0;i<18;i++)titolo.polvere.push([190+(caso(i)-.5)*150,548,(caso(i+4)-.5)*190,-70-caso(i+8)*150,i%3]);
 fazzoletto(ctx,t);
 const braccio=1.6*onda(t,1.7,.6)-(v?20:0),testa=1.1*onda(t,1.1);
 for(const orlo of['orlo_','']){
  pezzoTitolo(ctx,orlo+'fascia',2*onda(t,1.7),0,0);pezzoTitolo(ctx,orlo+'jonny');
  if(orlo)frusta(ctx,t,braccio,su);
  pezzoTitolo(ctx,orlo+'braccio',braccio,0,-su);pezzoTitolo(ctx,orlo+'testa',testa,0,-su)
 }
 ctx.restore();
 if(titolo.polvere.length)for(const [x,y,vx,vy,c] of titolo.polvere){ctx.globalAlpha=max(0,1-v*1.6);ctx.fillStyle=['#96d64a','#8a949a','#4a9e34'][c];ctx.fillRect(int(x+vx*v),int(y+vy*v+260*v*v),5,5)}
 ctx.globalAlpha=1
}
function fazzoletto(ctx,t){ // le punte del foulard nel vento, dietro il collo
 for(const [dy,l,f] of[[0,46,0],[7,36,1.3]])for(const [bordo,tinta] of[[2,'#4a2a10'],[0,dy?'#c9971f':'#e8c02c']]){
  ctx.fillStyle=tinta;
  for(let i=0;i<l;i+=3){const u=i/l,y=301+dy+u*10+u*9*Math.sin(t/210-u*4.5+f),h=9-5*u;ctx.fillRect(int(164-i)-(bordo?1:0),int(y-h/2)-bordo,3+(bordo?2:0),int(h)+2*bordo)}
 }
}
function frusta(ctx,t,gradi,su){ // arrotolata nel pugno: manico in alto, giri che pendono e punta libera
 const [,,,,,,X,Y]=TITOLO.braccio,a=gradi*RAD,dx=PUGNO[0]-X,dy=PUGNO[1]-Y,vento=(1.7*onda(t,.8)+.8*onda(t,1.7,1))*RAD,giri=[];
 for(let i=2;i>=0;i--){ // dal giro piu' lontano al piu' vicino
  const rx=17+4*i,ry=33+6*i,q=[];
  for(let k=0;k<=46;k++){const u=k/46*Math.PI*2-Math.PI/2;q.push([-3+3*i+rx*Math.cos(u)*(1+.12*Math.sin(u)),8+ry+ry*Math.sin(u)])}
  giri.push(q)
 }
 const coda=[];for(let k=0;k<=34;k++){const u=k/34;coda.push([12+30*u+9*Math.sin(u*3.1+t/900),30+118*u-16*u*u*u+6*Math.sin(u*5-t/700)*u])}
 const fine=coda[34];for(let k=1;k<=16;k++){const u=k/16*4.4;coda.push([fine[0]+9*Math.sin(u)*(1-k/40),fine[1]+9-9*Math.cos(u)*(1-k/40)])}
 giri.unshift(coda);
 ctx.save();ctx.translate(X,Y-su);ctx.rotate(a);ctx.translate(dx,dy);
 const manico=(piu,tinta)=>{ctx.fillStyle=tinta;for(let i=-9;i<=17;i++)quadro(ctx,i*1.1,-i*2.1,9+piu)};
 manico(9,'#c4ffe8');manico(4,'#26122c');manico(0,'#7a3a20');
 for(let i=-8;i<=17;i+=3){ctx.fillStyle='#c98a4a';ctx.fillRect(Math.round(i*1.1-4),Math.round(-i*2.1-1),8,2)} // fasciatura
 for(const [i,l] of[[18,13],[-9,11]]){ctx.fillStyle='#26122c';quadro(ctx,i*1.1,-i*2.1,l+3);ctx.fillStyle='#e8b040';quadro(ctx,i*1.1,-i*2.1,l-2);ctx.fillStyle='#fff0a0';ctx.fillRect(Math.round(i*1.1-4),Math.round(-i*2.1-4),4,3)}
 ctx.rotate(-a+vento);
 for(const q of giri)tratto(ctx,q,q===coda,5,'#c4ffe8');
 for(const q of giri){tratto(ctx,q,q===coda,2.4,'#26122c');tratto(ctx,q,q===coda,-1.6,'#96502a');treccia(ctx,q,q===coda)}
 ctx.restore()
}
const PUGNO=[287,288];
function quadro(ctx,x,y,l){ctx.fillRect(Math.round(x-l/2),Math.round(y-l/2),Math.round(l),Math.round(l))}
function tratto(ctx,q,coda,piu,tinta){ctx.fillStyle=tinta;q.forEach(([x,y],i)=>quadro(ctx,x,y,max(1.6,(coda?7.4*(1-i/q.length*.72):7.6)+piu)))}
function treccia(ctx,q,coda){ctx.fillStyle='#dc9a56';for(let i=1;i<q.length;i+=3)if(!coda||i<q.length*.8)ctx.fillRect(Math.round(q[i][0]-2),Math.round(q[i][1]-2),3,2)}
let lucido;
function scrittaTitolo(ctx,t){
 const u=fascia01(t,150,750),dy=-190*(1-u)*(1-u)+(u>=1?-7*Math.exp(-(t-750)/160)*Math.sin((t-750)/55):0),[x,y,w,h,px,py]=TITOLO.titolo,img=images['titolo_pezzi.png'].img;
 const X=int(400-w/2),Y=int(104-py+dy);ctx.drawImage(img,x,y,w,h,X,Y,w,h);
 const b=(t-1500)%6500; // un riflesso attraversa le lettere
 if(b>0&&b<900){
  lucido??=blank(w,h);const q=lucido.getContext('2d'),c=b/900*(w+140)-70;
  q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.drawImage(img,x,y,w,h,0,0,w,h);q.globalCompositeOperation='source-in';
  const l=q.createLinearGradient(c-34,0,c+34,18);l.addColorStop(0,'rgba(255,255,230,0)');l.addColorStop(.5,'rgba(255,255,230,.85)');l.addColorStop(1,'rgba(255,255,230,0)');q.fillStyle=l;q.fillRect(0,0,w,h);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(lucido,X,Y);ctx.restore()
 }
}
const assi={};
function asse(l,h,scelta){ // cartello di legno, disegnato una volta sola
 const chiave=[l,h,scelta].join();if(assi[chiave])return assi[chiave];
 const c=assi[chiave]=blank(l+8,h+8),x=c.getContext('2d');x.translate(4,4);
 const sagoma=(m,t)=>{x.fillStyle=t;x.fillRect(-m,3-m,l+2*m,h-6+2*m);x.fillRect(3-m,-m,l-6+2*m,h+2*m)};
 sagoma(4,scelta?'#ffe45c':'#26122c');if(scelta)sagoma(1,'#26122c');sagoma(-2,'#8a4e24');
 for(let y=2;y<h-3;y+=3)for(let i=2;i<l-2;i+=6){const v=caso(Math.floor(i/30)+y*7)*.6+caso(i+y*3)*.4;x.fillStyle=v>.72?'#a8652f':v<.24?'#6e3a1c':'#8f5227';x.fillRect(i,y,min(6,l-2-i),3)}
 x.fillStyle='#c98a4a';x.fillRect(4,2,l-8,3);x.fillStyle='#4c2614';x.fillRect(4,h-5,l-8,3);
 for(const i of[11,l-16])for(const y of[int(h/2)-3]){x.fillStyle='#26122c';x.fillRect(i-1,y-1,7,7);x.fillStyle='#d8dce0';x.fillRect(i,y,5,5);x.fillStyle='#fff';x.fillRect(i,y,2,2)}
 return c
}
function menuTitolo(ctx,t){
 const u=fascia01(t,500,1050),scende=-26*(1-u)*(1-u);if(u<=0)return;
 ctx.globalAlpha=u;
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.34*u;ctx.drawImage(ombraMenu(),500,330,300,270);ctx.restore();
 for(const x of[MENU_X-62,MENU_X+66])for(const [l,c] of[[6,'#26122c'],[2,'#d8b070']]){ctx.fillStyle=c;ctx.fillRect(x-l/2,312,l,MENU_Y[2]-312+scende)} // corde al ramo del tucano
 const nomi=[loading?null:'NEW GAME','CONTROLS','SOUND '+(muted?'OFF':'ON')];
 MENU_Y.forEach((y,i)=>{
  const scelta=titolo.scelta===i&&!(loading&&i),h=52,Y=int(y+scende)+(scelta?Math.round(1.4*onda(t,4)):0),c=asse(MENU_L,h,scelta);
  if(scelta){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,MENU_X,Y,130,'255,190,70',.2+.06*onda(t,4));ctx.restore()}
  ctx.globalAlpha=u*(loading&&i?.55:1);ctx.drawImage(c,MENU_X-MENU_L/2-4,Y-h/2-4);
  if(!nomi[i]){ // caricamento dentro il cartello
   const v=bar.value||0;ctx.fillStyle='#26122c';ctx.fillRect(MENU_X-78,Y-9,156,18);ctx.fillStyle='#ffd84a';ctx.fillRect(MENU_X-75,Y-6,int(150*v),12);ctx.fillStyle='#fff3b0';ctx.fillRect(MENU_X-75,Y-6,int(150*v),3)
  }else{const s=scelta?scritta(nomi[i],3,'#ffffff','#ffd84a'):scritta(nomi[i],3,'#ffe8b0','#e8a848');ctx.drawImage(s,int(MENU_X-s.width/2),int(Y-s.height/2))}
  ctx.globalAlpha=u;
  if(scelta&&!loading){const x=MENU_X-MENU_L/2-20+Math.round(3*onda(t,5));for(let k=0;k<4;k++){ctx.fillStyle='#26122c';ctx.fillRect(x-14+k*4-2,Y-14+k*4-2,8,32-8*k);}for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#ffd84a':'#fff3b0';ctx.fillRect(x-14+k*4,Y-12+k*4,4,24-8*k)}}
 });
 ctx.globalAlpha=1
}
let ombra_;
function ombraMenu(){ // un po' di buio dietro il menu, cosi' si legge sulla giungla
 if(!ombra_){ombra_=blank(65,70);const q=ombra_.getContext('2d'),l=q.createLinearGradient(0,0,65,0);l.addColorStop(0,'rgba(2,10,16,0)');l.addColorStop(.35,'rgba(2,10,16,1)');l.addColorStop(1,'rgba(2,10,16,1)');q.fillStyle=l;q.fillRect(0,0,65,70);q.globalCompositeOperation='destination-in';const v=q.createLinearGradient(0,0,0,70);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.3,'#000');q.fillStyle=v;q.fillRect(0,0,65,70)}
 return ombra_
}
function pannelloComandi(ctx,t){
 ctx.fillStyle='rgba(2,10,16,.6)';ctx.fillRect(0,0,800,600);
 ctx.drawImage(asse(680,376,false),56,192);ctx.fillStyle='rgba(38,18,44,.5)';ctx.fillRect(72,208,656,352);
 const al=(testo,x,y,k,...c)=>{const s=scritta(testo,k,...c);ctx.drawImage(s,int(x-s.width/2),int(y-s.height/2))};
 al('CONTROLS',400,234,4,'#ffffff','#ffd84a');
 RIGHE.forEach(([tasto,cosa],i)=>{
  const x=i%2?418:88,y=288+Math.floor(i/2)*58;if(TOCCO){if(tasto==='SPACE')tasto='JUMP';if(tasto==='P')tasto='II';if(tasto==='ARROWS')tasto='PAD'}
  if(tasto.length===1)tastoLettera(ctx,tasto,x+70,y,0);else tastoLargo(ctx,tasto,x+70,y,0);
  const s=scritta(cosa,3);ctx.drawImage(s,x+154,int(y-s.height/2))
 });
 al('ON THE RIVER   S: HIT   A: BLOCK',400,468,2,'#e8ffe8','#8fe0d0');
 al(TOCCO?'TAP TO GO BACK':'ENTER: BACK',400,518+Math.round(1.5*onda(t,4)),3,'#ffffff','#ffd84a')
}
