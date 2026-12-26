'use strict';
// ---- Schermata iniziale: Jonny appeso alla frusta al tramonto, Duskar sul vulcano, il menu di legno ----
// Lo sfondo e i pezzi mobili sono in titolo.webp e titolo_pezzi.webp (titolo.py). Qui il gioco non
// gira ancora, quindi il tempo e' quello vero e non quello della partita.
const MENU_Y=571,MENU_H=42; // con una partita salvata i cartelli sono quattro, un po' piu' stretti
const TRE={voci:['comandi','play','suono'],x:[160,400,640],l:208},QUATTRO={voci:['comandi','continua','play','suono'],x:[103,301,499,697],l:192};
const menuOra=()=>partita?QUATTRO:TRE;
const titolo={scelta:1,pannello:false,gira:false,da:0,chiude:0};
const RIGHE=[['ARROWS','MOVE'],['SPACE','JUMP'],['A','SHOOT'],['S','WHIP'],['ENTER','CONTINUE'],['P','PAUSE']];

async function preparaTitolo(){
 for(const [id,fai] of[['comandi',()=>pannelloTitolo(!titolo.pannello)],['suono',()=>{toggleSound()}]])$(id).onclick=fai;
 for(const id of QUATTRO.voci)$(id).onfocus=$(id).onpointerenter=()=>{if(!loading)titolo.scelta=menuOra().voci.indexOf(id)};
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
 }catch(e){console.warn('Title art not available',e);if(!titolo.gira)$('stage').classList.add('guasto')} // solo allora servono i pulsanti normali
}
function apriTitolo(){
 if(!$('stage').classList.contains('pronto')||titolo.gira||playing)return;
 pannelloTitolo(false);$('continua').hidden=!partita;$('stage').classList.toggle('salvata',!!partita);Object.assign(titolo,{gira:true,scelta:1,da:performance.now(),chiude:0});requestAnimationFrame(quadroTitolo)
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
 if(passo){titolo.scelta=mod(titolo.scelta+passo,menuOra().voci.length);if(menuOra().voci.includes(document.activeElement?.id))document.activeElement.blur();return true}
 if(['Enter','Space'].includes(key)){const voce=$(menuOra().voci[titolo.scelta]);if(!e.repeat&&!voce.disabled)voce.click();return true}
 return false
}
function pannelloTitolo(apri){
 titolo.pannello=apri;$('stage').classList.toggle('pannello',apri);$('comandi').setAttribute('aria-expanded',String(apri))
}
function chiudiTitolo(){ // una dissolvenza breve, poi comincia la scenetta del paracadute
 if(!titolo.gira)return;
 titolo.chiude=performance.now();
 return new Promise(ok=>setTimeout(ok,260)) // il timer vale anche se la scheda e' nascosta
}

// ---- Disegno ------------------------------------------------------------------------------------
function pezzoTitolo(ctx,nome,gradi=0,dx=0,dy=0){
 const [x,y,w,h,px,py,X,Y]=TITOLO[nome];
 ctx.save();ctx.translate(X+dx,Y+dy);if(gradi)ctx.rotate(gradi*RAD);ctx.drawImage(images['titolo_pezzi.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
// La luce viene da qui: cratere, lanterne, torce, sole basso.
const LUMI=[[265,262,120,'255,110,30',1.3,.34],[500,340,170,'255,170,80',.5,.12],[61,300,70,'255,150,50',5.3,.4],[734,330,62,'255,150,50',6.1,.36]];
const VENE=[[[263,268],[270,290],[284,308],[287,330],[301,346],[325,361]],[[258,268],[243,284],[235,300],[232,318],[218,329]],[[272,268],[286,288],[305,310],[312,328]],[[252,268],[238,278],[214,292],[207,306]]]; // colate sul vulcano
function disegnaTitolo(ctx,t,ora){
 ctx.drawImage(images['titolo.png'].img,0,0,800,600);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,r,c,v,a] of LUMI)alone(ctx,x,y,r*(1+.05*onda(t,v,x)),c,a*(1+.35*onda(t,v,x)));ctx.restore();
 cascata(ctx,t,92,122,298,398,18,30);cascata(ctx,t+400,176,216,436,548,14,34);cascata(ctx,t+800,674,679,358,410,-8,8);
 for(let i=0;i<7;i++){const u=(t/3200+i/7)%1,l=10+20*u;ctx.globalAlpha=.16*Math.sin(u*Math.PI);ctx.fillStyle='#e8eef8';ctx.fillRect(int(150+i*22+10*Math.sin(u*5+i)),int(560-40*u),int(l),int(l*.6))} // vapore delle cascate
 ctx.globalAlpha=1;
 for(let i=0;i<14;i++){const a=onda(t,1.6+caso(i)*1.6,i*2.2);if(a>.1){ctx.globalAlpha=.7*a;ctx.fillStyle='#ffe6a8';ctx.fillRect(int(462+caso(i+3)*50),int(502+i*5),int(8+16*caso(i+7)),2)}}ctx.globalAlpha=1; // il sole sul fiume
 duskarTitolo(ctx,t);
 fuocoTitolo(ctx,t,60,328,24,62,3);fuocoTitolo(ctx,t,734,350,22,56,11);
 for(const [nome,x,y,f] of[['lampada1',115,226,0],['lampada2',718,248,2]]){
  const g=3*onda(t,1.05,f),a=g*RAD,py=y-(nome==='lampada1'?80:52),l=y-py;pezzoTitolo(ctx,nome,g);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x-Math.sin(a)*l,py+Math.cos(a)*l,46,'255,180,80',.42+.07*onda(t,6,f)+.05*onda(t,13,f));ctx.restore()
 }
 for(let i=0;i<6;i++){ // foglie nel vento
  const u=(t/(9000+4000*caso(i))+caso(i+15))%1,x=840-u*900,y=160+caso(i+11)*260+46*Math.sin(u*9+i*2),a=t/420+i;
  ctx.globalAlpha=1;ctx.save();ctx.translate(int(x),int(y));ctx.rotate(Math.sin(a)*.9);const l=1+int(2.9*abs(Math.cos(a*.7)));ctx.fillStyle='#22320f';ctx.fillRect(-8,-1,16,3);ctx.fillRect(-5,-l,10,2*l+1);ctx.fillStyle=i%2?'#7fbe3c':'#559a30';ctx.fillRect(-5,0,9,1);ctx.fillRect(-3,1-l,6,2*l-1);ctx.restore()
 }
 jonnyTitolo(ctx,t);
 pezzoTitolo(ctx,'palma',2.4*onda(t,1.1,1));pezzoTitolo(ctx,'foglia1',1.5*onda(t,.9));pezzoTitolo(ctx,'foglia2',-1.4*onda(t,.8,2));
 for(let i=0;i<30;i++){ // scintille portate dal vento, dal vulcano verso Jonny
  const u=(t/1000*(.07+.08*caso(i))+caso(i+5))%1,x=250+caso(i+9)*60+u*(520*caso(i+2)-60)+18*Math.sin(u*11+i),y=300-caso(i+4)*60-u*(220*caso(i+6)-120),l=caso(i+8)>.7?5:3;
  ctx.globalAlpha=Math.sin(u*Math.PI)*(.65+.35*onda(t,9,i));ctx.fillStyle=i%3?'#ffb04a':'#ffe9a0';ctx.fillRect(int(x),int(y),l,l>3?3:l)
 }
 ctx.globalAlpha=1;pezzoTitolo(ctx,'titolo');
 riflessoTitolo(ctx,t);
 if(titolo.pannello)pannelloComandi(ctx,t);else menuTitolo(ctx,t);
 const via=titolo.chiude?fascia01(ora-titolo.chiude,0,240):0,entra=1-fascia01(t,0,500);
 if(via){ctx.fillStyle='rgba(0,0,0,'+via+')';ctx.fillRect(0,0,800,600)}
 if(entra>0){ctx.fillStyle='rgba(4,12,16,'+entra+')';ctx.fillRect(0,0,800,600)}
}
function fuocoTitolo(ctx,t,x,y,larga,alta,seme){ // lingue di fuoco a quadretti, larghe alla base
 const n=int(larga/4);
 for(let i=0;i<=n;i++){
  const u=2*i/n-1,h=alta*(1-abs(u)**1.7*.8)*(.55+.27*onda(t,7+3*caso(i+seme),i*2.1+seme)+.18*onda(t,13,i*1.3)),X=int((x-larga/2+i*4)/2)*2;
  for(let k=0;k*4<h;k++){const v=k*4/h,q=v+abs(u)*.45;ctx.fillStyle=q<.3?'#ffe98a':q<.55?'#ffb03a':q<.85?'#f0641e':'#a82a18';ctx.fillRect(X+int(1.5*onda(t,5,k*.6+seme))*2*(v>.4),int(y-k*4),4,4)}
 }
}
function duskarTitolo(ctx,t){ // respira, alza il muso, la lava gli cola attorno
 const r=.5+.5*onda(t,1.15),ruggito=fascia01(t%9000,4200,4700)*(1-fascia01(t%9000,6300,7000));
 for(let i=0;i<9;i++){const u=(t/4200+i/9)%1,l=16+34*u;ctx.globalAlpha=.34*Math.sin(u*Math.PI);ctx.fillStyle=i%2?'#2a1a24':'#3a2028';ctx.fillRect(int((300+70*u+12*Math.sin(u*7+i)-l/2)/2)*2,int((150-150*u-l/2)/2)*2,int(l),int(l))}
 ctx.globalAlpha=1;fuocoTitolo(ctx,t,228,166,44,58,21);fuocoTitolo(ctx,t,288,150,62,60,31);fuocoTitolo(ctx,t,324,182,30,50,41);fuocoTitolo(ctx,t,177,222,16,40,61);
 const [x,y,w,h,px,py,X,Y]=TITOLO.duskar,foglio=images['titolo_pezzi.png'].img,k=1+.016*r+.02*ruggito;
 ctx.save();ctx.translate(X,Y);ctx.scale(1+.008*r+.012*ruggito,k);ctx.drawImage(foglio,x,y,w,h,-px,-py,w,h);
 const m=TITOLO.muso;ctx.translate(m[6]-X,m[7]-Y);ctx.rotate((1.6*onda(t,.7)-5*ruggito)*RAD);ctx.scale(1.03,1.03+.05*ruggito);ctx.drawImage(foglio,m[0],m[1],m[2],m[3],-m[4],-m[5],m[2],m[3]);
 ctx.globalCompositeOperation='lighter';const o=.55+.25*onda(t,3)+.6*ruggito,g=2.2*Math.sign(onda(t,.55,1))*min(1,3*abs(onda(t,.55,1))); // gli occhi si spostano
 for(const [ex,ey] of[[284,108],[300,111]]){alone(ctx,ex-m[6]+g*.4,ey+56-m[7],11+5*ruggito,'255,150,40',o);ctx.fillStyle='#fff6c0';ctx.globalAlpha=min(1,.5+o*.5);ctx.fillRect(int(ex-m[6]+g)-2,ey+56-m[7]-1,4,3);ctx.globalAlpha=1}
 alone(ctx,0,-6,20+16*ruggito,'255,180,50',.3+.5*ruggito);ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter'; // colate: la luce scende lungo le vene
 VENE.forEach((v,k)=>{for(let i=0;i<4;i++){const u=(t/3600+i/4+k*.13)%1*(v.length-1),n=int(u),[a,b]=v[n],[c,d]=v[min(n+1,v.length-1)];alone(ctx,tra(a,c,u-n),tra(b,d,u-n),9,'255,190,70',.75*(1-u/v.length))}});ctx.restore();
 for(let i=0;i<10;i++){const q=(t/1500+caso(i))%1,a=(caso(i+3)-.5)*2.2;ctx.globalAlpha=1-q;ctx.fillStyle=i%2?'#ffd060':'#ff7a2a';ctx.fillRect(int(265+a*70*q),int(262-150*q+190*q*q),4,4)}
 ctx.globalAlpha=1
}
function jonnyTitolo(ctx,t){ // dondola appeso: frusta e corpo girano attorno al nodo sul ramo
 const [, , , , , ,X,Y]=TITOLO.jonny,a=.5+1.5*onda(t,1.15);
 ctx.save();ctx.translate(X,Y);ctx.rotate(a*RAD);ctx.translate(-X,-Y);
 pezzoTitolo(ctx,'foulard',7*onda(t,5.2)+5*onda(t,8.3,1));pezzoTitolo(ctx,'corda');pezzoTitolo(ctx,'jonny');
 if(t%3700<130)for(const [x,y,l,h] of[[501,281,12,12],[519,284,10,12]]){ctx.fillStyle='#f0b98a';ctx.fillRect(x,y,l,h);ctx.fillStyle='#5a2a1c';ctx.fillRect(x,y+h/2,l,2)}
 const b=(t-3200)%5200; // un lampo di tramonto corre sulla canna
 if(b>0&&b<520){const u=b/520,x=int(603+26*u),y=int(335-16*u),l=5*Math.sin(u*Math.PI);ctx.fillStyle='#ffffff';ctx.fillRect(x-1,y-l,2,2*l+1);ctx.fillRect(x-l,y-1,2*l+1,2)}
 ctx.restore()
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
function menuTitolo(ctx,t){ // cartelli in fila; il primo scelto e' CONTINUE, o NEW GAME se non c'e' niente da riprendere
 const u=fascia01(t,400,950),sale=60*(1-u)*(1-u);if(u<=0)return;
 if(!ombra_){ombra_=ctx.createLinearGradient(0,505,0,600);ombra_.addColorStop(0,'rgba(2,10,16,0)');ombra_.addColorStop(1,'rgba(2,10,16,.6)')}
 ctx.globalAlpha=u;ctx.fillStyle=ombra_;ctx.fillRect(0,505,800,95);
 const {voci,x:posti,l}=menuOra(),nomi={comandi:'CONTROLS',continua:'CONTINUE',play:'NEW GAME',suono:muted?(l<200?'NO SOUND':'SOUND OFF'):'SOUND ON'};
 posti.forEach((x,i)=>{
  const scelta=titolo.scelta===i,nome=loading&&scelta?null:nomi[voci[i]],Y=int(MENU_Y+sale)+(scelta?Math.round(1.4*onda(t,4)):0);
  if(scelta){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,Y,130,'255,190,70',.2+.06*onda(t,4));ctx.restore()}
  ctx.globalAlpha=u*(loading&&!scelta?.55:1);ctx.drawImage(asse(l,MENU_H,scelta),x-l/2-4,Y-MENU_H/2-4);
  if(!nome){ // caricamento dentro il cartello
   const v=bar.value||0;ctx.fillStyle='#26122c';ctx.fillRect(x-74,Y-9,148,18);ctx.fillStyle='#ffd84a';ctx.fillRect(x-71,Y-6,int(142*v),12);ctx.fillStyle='#fff3b0';ctx.fillRect(x-71,Y-6,int(142*v),3)
  }else{const s=scelta?scritta(nome,3,'#ffffff','#ffd84a'):scritta(nome,3,'#ffe8b0','#e8a848');ctx.drawImage(s,int(x-s.width/2),int(Y-s.height/2))}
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
