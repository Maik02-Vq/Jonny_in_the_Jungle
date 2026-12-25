'use strict';
// ---- Schermata iniziale: la copertina di sera, Jonny di spalle con la pistola e il menu di legno ----
// Lo sfondo e i pezzi mobili sono in titolo.webp e titolo_pezzi.webp (titolo.py). Qui il gioco non
// gira ancora, quindi il tempo e' quello vero e non quello della partita.
const MENU=['comandi','play','suono'],MENU_X=[160,400,640],MENU_Y=571,MENU_L=208,MENU_H=42;
const titolo={scelta:1,pannello:false,gira:false,da:0,salto:0,fine:null,polvere:[]};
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
 pannelloTitolo(false);Object.assign(titolo,{gira:true,scelta:1,da:performance.now(),salto:0,polvere:[]});requestAnimationFrame(quadroTitolo)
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
 const passo={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[key];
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
const LUMI=[[394,206,96,'150,225,255',.7,.2],[213,425,48,'255,170,60',5.3,.42],[152,69,40,'255,190,90',1.6,.3],[54,164,46,'90,170,255',1.3,.3],[656,364,50,'90,210,255',1.1,.3],[597,395,50,'255,170,60',1.9,.32],[296,286,18,'255,170,60',2.3,.4],[296,381,16,'255,170,60',2.9,.35],[686,464,46,'255,200,110',1.2,.16]];
function disegnaTitolo(ctx,t,ora){
 ctx.drawImage(images['titolo.png'].img,0,0,800,600);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,r,c,v,a] of LUMI)alone(ctx,x,y,r*(1+.06*onda(t,v,x)),c,a*(1+.4*onda(t,v,x)));       // luna, torcia e luci
 ctx.restore();
 const g=3.2*onda(t,1.05),a=g*RAD,lx=723+176*Math.sin(-a),ly=-6+176*Math.cos(a);             // lanterna appesa
 pezzoTitolo(ctx,'lanterna',g);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,lx,ly,56,'255,170,60',.42+.07*onda(t,6)+.05*onda(t,13));ctx.restore();
 const c=(t+2600)%7600,gira=c<1700?-9*Math.sin(min(1,c/260)*Math.PI/2)*(1-fascia01(c,1350,1700)):0; // ogni tanto il tucano gira la testa
 pezzoTitolo(ctx,'becco',gira);
 lucciolaTitolo(ctx,t,0,9);
 jonnyTitolo(ctx,t,titolo.salto?ora-titolo.salto:-1);
 pezzoTitolo(ctx,'fiore',.9*onda(t,1.1,1));pezzoTitolo(ctx,'foglia1',1.3*onda(t,.9));pezzoTitolo(ctx,'foglia2',-1.3*onda(t,.8,2));
 lucciolaTitolo(ctx,t,9,16);
 riflessoTitolo(ctx,t);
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
 const r=onda(t,1.7),su=.9+.9*r,k=salto>0?fascia01(salto,0,200):0,v=salto>200?(salto-200)/1000:0;
 if(v)pezzoTitolo(ctx,'vuoto');
 if(v<=1){
  ctx.save();ctx.translate(398,545);
  if(v){ctx.translate(150*v,-1180*v+420*v*v);ctx.rotate(10*v*RAD);ctx.scale(1-.12*min(1,v*5),1+.12*min(1,v*5))} // si allunga nel balzo
  else ctx.scale(1+.07*k,1-.13*k);
  ctx.translate(-398,-545);
  if(cambiato(titolo,'stacco',v>0)&&v>0)for(let i=0;i<18;i++)titolo.polvere.push([398+(caso(i)-.5)*120,540,(caso(i+4)-.5)*190,-70-caso(i+8)*150,i%3]);
  pezzoTitolo(ctx,'gambe');pezzoTitolo(ctx,'pistola',.8*r,0,-su);pezzoTitolo(ctx,'busto',0,0,-su);pezzoTitolo(ctx,'testa',1.2*onda(t,.6),0,-su);
  const b=(t-3200)%5200; // un lampo di luna corre sulla canna
  if(b>0&&b<520){const u=b/520,x=int(478+38*u),y=int(452-su),l=4*Math.sin(u*Math.PI);ctx.fillStyle='#ffffff';ctx.fillRect(x-1,y-l,2,2*l+1);ctx.fillRect(x-l,y-1,2*l+1,2)}
  ctx.restore()
 }
 if(titolo.polvere.length&&v<=1)for(const [x,y,vx,vy,c] of titolo.polvere){ctx.globalAlpha=max(0,1-v*1.6);ctx.fillStyle=['#96d64a','#c8e060','#4a9e34'][c];ctx.fillRect(int(x+vx*v),int(y+vy*v+260*v*v),5,5)}
 ctx.globalAlpha=1
}
let lucido;
function riflessoTitolo(ctx,t){ // un riflesso attraversa le lettere, che fanno parte dello sfondo
 const b=(t-900)%6500;if(b<=0||b>=900)return;
 const [x,y,w,h,px,py,X,Y]=TITOLO.titolo,img=images['titolo_pezzi.png'].img;
 lucido??=blank(w,h);const q=lucido.getContext('2d'),c=b/900*(w+140)-70;
 q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.drawImage(img,x,y,w,h,0,0,w,h);q.globalCompositeOperation='source-in';
 const l=q.createLinearGradient(c-34,0,c+34,18);l.addColorStop(0,'rgba(255,255,230,0)');l.addColorStop(.5,'rgba(255,255,230,.85)');l.addColorStop(1,'rgba(255,255,230,0)');q.fillStyle=l;q.fillRect(0,0,w,h);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(lucido,X-px,Y-py);ctx.restore()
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
let ombra_;
function menuTitolo(ctx,t){ // tre cartelli in fila, NEW GAME sotto Jonny
 const u=fascia01(t,400,950),sale=60*(1-u)*(1-u);if(u<=0)return;
 if(!ombra_){ombra_=ctx.createLinearGradient(0,505,0,600);ombra_.addColorStop(0,'rgba(2,10,16,0)');ombra_.addColorStop(1,'rgba(2,10,16,.6)')}
 ctx.globalAlpha=u;ctx.fillStyle=ombra_;ctx.fillRect(0,505,800,95);
 const nomi=['CONTROLS',loading?null:'NEW GAME','SOUND '+(muted?'OFF':'ON')];
 MENU_X.forEach((x,i)=>{
  const scelta=loading?i===1:titolo.scelta===i,Y=int(MENU_Y+sale)+(scelta?Math.round(1.4*onda(t,4)):0);
  if(scelta){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,Y,130,'255,190,70',.2+.06*onda(t,4));ctx.restore()}
  ctx.globalAlpha=u*(loading&&i!==1?.55:1);ctx.drawImage(asse(MENU_L,MENU_H,scelta),x-MENU_L/2-4,Y-MENU_H/2-4);
  if(!nomi[i]){ // caricamento dentro il cartello
   const v=bar.value||0;ctx.fillStyle='#26122c';ctx.fillRect(x-74,Y-9,148,18);ctx.fillStyle='#ffd84a';ctx.fillRect(x-71,Y-6,int(142*v),12);ctx.fillStyle='#fff3b0';ctx.fillRect(x-71,Y-6,int(142*v),3)
  }else{const s=scelta?scritta(nomi[i],3,'#ffffff','#ffd84a'):scritta(nomi[i],3,'#ffe8b0','#e8a848');ctx.drawImage(s,int(x-s.width/2),int(Y-s.height/2))}
  ctx.globalAlpha=u
 });
 ctx.globalAlpha=1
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
