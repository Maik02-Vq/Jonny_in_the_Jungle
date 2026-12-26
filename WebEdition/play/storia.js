'use strict';
// ---- Il filo della storia ------------------------------------------------------------------------
// Jonny cerca la piuma d'oro lasciata dall'uccello del sole. La strada la mostra il disco del sole, in tre pezzi:
// la cornice (la reliquia di Jana), il volto (l'idolo della grotta) e la luce (il dono di Akamu).
// Disco e piume vengono da storia.py.
const OMBRA_FINALE=true; // l'ombra dell'albatros e il dirigibile che la segue, prima dei titoli, aggancio alla parte 2: false toglie tutti e due
const DISCO_HUD=[274,67],DISCO_PICCOLO=44,CENTRO_DISCO=[47,50]; // centro dell'incavo nel disegno da 100x100
const VOLO_D=850,ETICHETTA_D=3000;
// Quanti pezzi si hanno in una scena, o in un punto di ripresa (ripresa.js): non serve salvarli a parte.
const discoScena=id=>id>11?3:id>7?2:id>6?1:0,discoPunto=p=>p.id==='fuga'?2:discoScena(p.scena);

function disegnaDisco(ctx,x,y,l,n,{luce=n>2?1:0,cornice=n>0,volto=n>1}={}){ // l = lato della cornice
 const k=l/100,img=images['disco_pezzi.png'].img,[cx,cy]=CENTRO_DISCO;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.imageSmoothingEnabled=l!==100;
 if(luce>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,0,0,(92+7*Math.sin(due/210)),'255,196,70',.75*luce);ctx.restore()}
 if(cornice||luce>0){
  ctx.fillStyle='#26121a';ctx.beginPath();ctx.arc(0,0,23.5,0,7);if(cornice)ctx.fill();
  if(luce>0){ctx.globalAlpha=luce;ctx.fillStyle='#ff9a1f';ctx.beginPath();ctx.arc(0,0,23.5,0,7);ctx.fill();ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.arc(0,-1,20,0,7);ctx.fill();ctx.fillStyle='#fffbe0';ctx.beginPath();ctx.arc(-1,-4,13,0,7);ctx.fill();ctx.globalAlpha=1}
 }
 if(cornice)ctx.drawImage(img,0,0,100,100,-cx,-cy,100,100);
 if(volto)ctx.drawImage(img,100,0,100,100,-cx,-cy,100,100);
 if(luce>0){ctx.globalCompositeOperation='lighter';alone(ctx,0,0,42,'255,226,130',.34*luce)}
 ctx.restore()
}
// Un pezzo nuovo: parte da dove si trovava e va a incastrarsi nel disco accanto alla barra della vita.
function prendiPezzo(g,n,x,y){g.disco=n;g.pezzo={n,x,y,da:null,fatti:{}}}
function disegnaDiscoHud(g,c){
 if(!g.disco||g.tempioSole?.disco||g.arrivo)return;
 const [x,y]=DISCO_HUD,p=g.pezzo;
 if(p)p.da??=due;
 const t=p?due-p.da:1e9;
 if(p&&t>VOLO_D+ETICHETTA_D){g.pezzo=null}
 const vola=t<VOLO_D,colpo=vola?0:max(0,1-(t-VOLO_D)/320),prima=vola?g.disco-1:g.disco;
 if(prima)disegnaDisco(c,x,y,DISCO_PICCOLO*(1+.45*colpo),prima);
 if(!p)return;
 if(vola){
  const u=dolce(t/VOLO_D),X=tra(p.x,x,u),Y=tra(p.y,y,u)-70*Math.sin(u*Math.PI),l=tra(100,DISCO_PICCOLO,u);
  c.save();c.globalCompositeOperation='lighter';
  (p.scia??=[]).push([X,Y]);if(p.scia.length>18)p.scia.shift();
  p.scia.forEach(([a,b],i)=>{c.globalAlpha=.6*i/18;c.fillStyle=i%3?'#ffd84a':'#fff6d0';const q=2+i/3;c.fillRect(int(a-q/2+4*Math.sin(i*5)),int(b-q/2+4*Math.cos(i*3)),int(q),int(q))});c.globalAlpha=1;
  alone(c,X,Y,l*.9,'255,214,90',.6);c.restore();
  disegnaDisco(c,X,Y,l,0,{cornice:p.n===1,volto:p.n===2,luce:0});return
 }
 if(volta(p,'preso',true)){suono('legno_incastro',.45);suono('runa_'+p.n,.5);schegge(g,x,y,14,['#ffffff','#ffe45c','#ff9a2a'],4)}
 const q=t-VOLO_D,a=min(1,q/200,(ETICHETTA_D-q)/300),s=scritta('SUN DISC '+p.n+' OF 3',2,'#ffffff','#ffd84a');
 if(a>0){c.save();c.globalAlpha=a;c.fillStyle='rgba(20,8,22,.7)';c.fillRect(x+26,y-13,s.width+16,26);c.drawImage(s,x+34,int(y-s.height/2));c.restore()}
}
// Scena 8: i due pezzi svegliano il sole del portone.
function raggioPortone(ctx,e){
 const t=due-e.da,u=fascia01(t,350,800),via=1-fascia01(t,1900,2500);
 if(e.fase!=='gioco'||u<=0||via<=0)return;
 const [x,y]=DISCO_HUD,X=tra(x,PORTA_X,u),Y=tra(y,DISCO_Y,u);
 e.fatti??={};if(volta(e,'raggio',true))suono('sole',.5);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(const [l,c,a] of[[18,'#ff9a2a',.2],[8,'#ffc84a',.4],[2.5,'#fff6d0',.95]]){ctx.globalAlpha=a*via*(.85+.15*Math.sin(due/60));ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
 ctx.globalAlpha=1;alone(ctx,x,y,46,'255,214,90',.7*via);if(u>=1)alone(ctx,PORTA_X,DISCO_Y,130,'255,214,110',.8*via);ctx.restore()
}

// ---- Scena 11: Akamu da' l'ultimo pezzo, il disco si completa e indica il cielo ---------------------------
const DISCO_T=[415,146],TEMPI_D={volto:900,luce:1700,raggio:2300,parla:4300};
// Vero quando il disco e' intero e Akamu puo' parlare.
function completaDisco(g,c){
 const ctx=g.screen.ctx,d=c.disco,t=due-d.da,[X,Y]=DISCO_T,T=TEMPI_D,una=(n,ora)=>volta(d,n,ora),[hx,hy]=DISCO_HUD;
 if(tap.Enter&&t>400&&t<T.parla){d.da=due-T.parla;return false}
 const f=fascia01(t,0,600),acceso=fascia01(t,T.luce,T.luce+350),su=fascia01(t,T.raggio,T.raggio+500);
 ctx.fillStyle='rgba(30,10,26,'+.5*f*(1-.45*su)+')';ctx.fillRect(0,0,800,600);
 if(su>0){ // il raggio buca il soffitto e sale
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [w,a,k] of[[120,.14,'#ff9a2a'],[66,.26,'#ffc84a'],[22,.75,'#fff6d0']]){ctx.globalAlpha=a*su*(.88+.12*Math.sin(due/70+w));ctx.fillStyle=k;const q=w*su*(1+.05*Math.sin(due/110));ctx.beginPath();ctx.moveTo(X-q*.32,Y);ctx.lineTo(X-q*.6,-4);ctx.lineTo(X+q*.6,-4);ctx.lineTo(X+q*.32,Y);ctx.fill()}
  for(let i=0;i<22;i++){const u=(due/(500+caso(i)*500)+caso(i+20))%1;ctx.globalAlpha=su*Math.sin(u*Math.PI);ctx.fillStyle=i%3?'#ffe08a':'#ffffff';ctx.fillRect(int(X+(caso(i+40)-.5)*70),int(Y-u*(Y+20)),3,7)}
  ctx.restore();raggiera(ctx,X,Y,due*1.4,.2*su,'#ffd870',18,60,900)
 }
 const u1=fascia01(t,0,800),u2=fascia01(t,250,T.volto),u3=fascia01(t,T.volto,T.luce),l=112*(1+.25*max(0,1-abs(t-T.luce-80)/220)),y=Y+(t>T.parla-900?3*Math.sin(due/360):0);
 const cx=tra(hx,X,u1),cy=tra(hy,y,u1)-40*Math.sin(u1*Math.PI),k=tra(DISCO_PICCOLO,l,u1);
 disegnaDisco(ctx,cx,cy,k,1,{luce:acceso,volto:u2>=1});
 if(u2<1){const a=u2*7;disegnaDisco(ctx,tra(hx,X,u2)+60*Math.sin(u2*Math.PI)*Math.cos(a),tra(hy,Y,u2)+60*Math.sin(u2*Math.PI)*Math.sin(a),tra(DISCO_PICCOLO,l,u2),0,{volto:true,luce:0})}
 if(u3<1){ // la luce: dalle mani di Jonny al cuore del disco
  const px=tra(g.jonny_x+34,X,u3),py=tra(g.jonny_y-26,Y,u3),r=tra(40,24,u3);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,px,py,r*2.4,'255,214,110',.8);ctx.restore();ctx.drawImage(g.tesoro5_image.img,px-r,py-r,2*r,2*r)
 }
 if(una('volto',t>T.volto)){suono('legno_incastro',.6);suono('runa_2',.5);schegge(g,X,Y,16,['#ffffff','#ffe45c','#ff9a2a'],5)}
 if(una('luce',t>T.luce)){suono('runa_3',.6);suono('sole',.7);suono('vittoria',.5);scuoti(g,9,420);schegge(g,X,Y,50,['#ffffff','#ffe45c','#ff9a2a'],10)}
 if(una('raggio',t>T.raggio)){suono('raggio',.6);scuoti(g,4,1500)}
 for(const da of[T.luce,T.raggio]){const u=(t-da)/650;if(u>0&&u<1){ctx.save();ctx.globalAlpha=1-u;ctx.strokeStyle='#fff2c0';ctx.lineWidth=12*(1-u)+1;ctx.beginPath();ctx.arc(X,Y,50+420*u,0,7);ctx.stroke();ctx.restore()}}
 const lampo=1-(t-T.luce)/260;if(lampo>0&&lampo<=1){ctx.fillStyle='rgba(255,250,225,'+.7*lampo+')';ctx.fillRect(0,0,800,600)}
 if(t>T.luce+250&&t<T.parla){const z=min(1,(t-T.luce-250)/180),s=scritta('THE SUN DISC IS WHOLE!',5,'#ffffff','#ffb21f');ctx.globalAlpha=z*(1-fascia01(t,T.parla-350,T.parla));ctx.drawImage(s,int(400-s.width/2),228);ctx.globalAlpha=1}
 return t>T.parla
}

// ---- L'uccello del sole ------------------------------------------------------------------------------
// Fatto di nuvole a quadretti: apre = 0 ali raccolte, 1 spalancate. Ogni apertura si disegna una volta sola.
const UCCELLO_L=320,UCCELLO_H=220,PASSI_U=20,figureU=new Map();
function figuraUccello(passo,tinte){ // tinte: luce, corpo, ombra
 const chiave=passo+tinte[0];let c=figureU.get(chiave);if(c)return c;
 c=blank(UCCELLO_L,UCCELLO_H);figureU.set(chiave,c);
 const x=c.getContext('2d'),a=passo/PASSI_U,X0=UCCELLO_L/2,Y0=118;
 const palla=(X,Y,r,t)=>{x.fillStyle=t;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
 const penna=(X,Y,v,l,r)=>{ // un ciuffo lungo di nuvola che si assottiglia: ombra, corpo, luce
  for(const [t,giu,q] of[[tinte[2],1.6,1],[tinte[1],0,.92],[tinte[0],-1.4,.56]])for(let j=0;j<=l;j+=2){const u=j/l,b=v+.22*u*Math.sign(Math.cos(v)||1);palla(X+Math.cos(b)*j,Y+Math.sin(b)*j+giu,max(.7,r*q*(1-.72*u*u)*(1+.13*Math.sin(j*.75+X))),t)}
 };
 for(const i of[-2,2,-1,1,0])penna(X0,Y0+22,Math.PI/2-i*.24,62-abs(i)*7,6.5); // coda
 for(const s of[-1,1])for(let i=14;i>=0;i--){ // ali: dal polso alla spalla, le penne lunghe fuori
  const u=i/14,bx=8+tra(16,70,a)*u,by=-10+tra(22,-46,a)*Math.sin(u*1.45),v=tra(1.45-.12*u,tra(1.4,-.5,u**1.25),a),l=tra(44,26+66*Math.sin(.42+u*1.95),.35+.65*a);
  penna(X0+s*bx,Y0+by,s>0?v:Math.PI-v,l,6.6-1.4*u)
 }
 for(const [t,giu,q] of[[tinte[2],2,0],[tinte[1],0,0],[tinte[0],-2,-2.6]]){
  for(const s of[-1,1])for(let i=0;i<18;i++){const u=i/17;palla(X0+s*(6+tra(14,66,a)*u),Y0-10+tra(20,-46,a)*Math.sin(u*1.45)+giu,8.5-3*u+q+1.1*Math.sin(i*1.9),t)} // dorso dell'ala
  for(let j=0;j<9;j++){const u=j/8;palla(X0,Y0-18+u*44+giu,8+7*Math.sin(u*Math.PI)+q,t)} // corpo
  for(let j=0;j<7;j++)palla(X0+4*Math.sin(j*.5),Y0-20-j*5+giu,8.5-j*.55+q,t); // collo
  palla(X0+4,Y0-54+giu,8.5+q,t);palla(X0+9,Y0-53+giu,6.5+q,t)
 }
 x.fillStyle=tinte[2];x.beginPath();x.moveTo(X0+14,Y0-58);x.lineTo(X0+28,Y0-50);x.lineTo(X0+13,Y0-48);x.fill();x.fillRect(X0+8,Y0-57,3,3); // becco e occhio
 for(let i=0;i<3;i++)penna(X0+1,Y0-60,-1.75-i*.42,17-2*i,2.6); // ciuffo
 return c
}
let sbuffoU;
function nuvolettaU(ctx,x,y,k,tinte){ // nuvoletta a quadretti dello stesso colore dell'uccello
 if(!sbuffoU){sbuffoU=blank(60,34);const c=sbuffoU.getContext('2d');for(const [t,giu,q] of[[tinte[2],3,0],[tinte[1],0,0],[tinte[0],-2,-3]]){c.fillStyle=t;for(const [X,Y,r] of[[12,21,7],[22,15,9],[34,13,10],[45,19,8],[29,22,8]]){c.beginPath();c.arc(X,Y+giu,r+q,0,7);c.fill()}}}
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(sbuffoU,int(x-30*k),int(y-17*k),int(60*k),int(34*k));ctx.restore()
}
function uccelloSole(ctx,x,y,k,apre,alfa,tinte=['#fffdf0','#ffe9b0','#f0b060']){
 if(alfa<=0)return;
 const c=figuraUccello(Math.round(max(0,min(1,apre))*PASSI_U),tinte);
 ctx.save();ctx.globalAlpha*=min(1,alfa);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,int(x-UCCELLO_L*k/2),int(y-118*k),int(UCCELLO_L*k),int(UCCELLO_H*k));ctx.restore()
}

// ---- Scena 23: dopo i tre soli le nuvole diventano l'uccello del sole, poi passa l'ombra ----------------------
const ORO_U=['#fff8dc','#ffd98a','#d9823a'],TEMPI_U={nasce:2600,apre:4200,aperto:6200,via:9000,ombra:10200,nave:13000};
const DURATA_FINALE=OMBRA_FINALE?16900:10600;
function finaleUccello(ctx,t){ // dietro alle isole vicine e a Jonny; il sole sorge alle sue spalle
 const T=TEMPI_U,nasce=fascia01(t,T.nasce,T.apre),apre=fascia01(t,T.apre,T.aperto),via=fascia01(t,T.via,T.via+1300),forza=nasce*(1-via);
 if(forza<=0)return;
 const x=390,y=tra(240,190,apre)-150*via,sy=tra(560,190,fascia01(t,T.apre-300,T.aperto+300));
 ctx.fillStyle='rgba(70,20,40,'+.34*forza+')';ctx.fillRect(0,0,800,600);
 raggiera(ctx,x,sy,t,.2*apre*(1-via),'#ffd070',20,80,900);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,sy,330,'255,150,50',.6*apre*(1-via));ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(0,0,800,386);ctx.clip();ctx.globalAlpha=min(1,apre*4)*(1-via);for(const [r,c] of[[148,'#ff8a2a'],[138,'#ffb23a'],[120,'#ffd45a'],[92,'#ffe88a']]){ctx.fillStyle=c;for(let j=-r;j<r;j+=4){const l=Math.round(Math.sqrt(r*r-j*j)/4)*4;ctx.fillRect(x-l,int(sy+j),2*l,4)}}ctx.restore();
 for(let i=0;i<26;i++){ // le nuvole arrivano da ogni parte
  const u=fascia01(t,T.nasce-900+i*40,T.apre+i*20),a=caso(i)*6.28,R=420*(1-u);if(u<=0||u>=1)continue;ctx.save();ctx.globalAlpha=.8*Math.sin(u*Math.PI);pezzoI(ctx,'nuvola'+i%3,x+Math.cos(a)*R,y+Math.sin(a)*R*.5,0,.8,.8);ctx.restore()
 }
 const batte=t>T.aperto?.09*(1-Math.cos((t-T.aperto)/330)):0;
 uccelloSole(ctx,x,y+8*Math.sin(t/330+1)*apre,tra(1.4,2,apre),apre-batte*(1+1.6*via),forza,ORO_U);
 for(let i=0;i<14;i++){const u=(t/9000+i/14)%1,s=i%2?1:-1,X=x+s*(30+250*u*apre+20*caso(i)),Y=y+(i<6?74:26)+52*Math.sin(u*2.6+i)-30*apre*u+8*Math.sin(t/500+i);ctx.globalAlpha=.9*forza*Math.sin(u*Math.PI);nuvolettaU(ctx,X,Y,1+.9*caso(i+3),ORO_U)}ctx.globalAlpha=1;
 for(let i=0;i<30;i++){const u=(t/1000*(.14+.1*caso(i))+caso(i+5))%1;ctx.globalAlpha=forza*Math.sin(u*Math.PI);ctx.fillStyle=i%3?'#ffe88a':'#ffffff';ctx.fillRect(int(x+(caso(i+8)-.5)*560),int(y+170-u*330),4,4)}ctx.globalAlpha=1
}
function ombraAlbatros(ctx,t){ // enorme: prima si spegne la luce, poi passa la sagoma
 if(!OMBRA_FINALE)return;
 const q=t-TEMPI_U.ombra;if(q<=0)return;
 const u=q/3200,scuro=Math.sin(Math.PI*min(1,q/3000));
 ctx.fillStyle='rgba(8,18,34,'+.3*max(0,scuro)+')';ctx.fillRect(0,0,800,600);
 const img=images['ombra_albatros.png'].img,w=img.width,h=img.height;
 ctx.save();ctx.globalAlpha=.66;ctx.imageSmoothingEnabled=false;ctx.translate(tra(-900,1700,u),300-50*Math.sin(u*Math.PI));ctx.transform(5.6,.12,-.7,3.9*(1+.05*Math.sin(q/420)),0,0);ctx.drawImage(img,-w/2,-h/2);ctx.restore();
 ctx.fillStyle='#d8fff0';for(let i=0;i<26;i++){const v=(q/(420+300*caso(i))+caso(i+4))%1;ctx.globalAlpha=.35*max(0,scuro)*Math.sin(v*Math.PI);ctx.fillRect(int(-120+v*1040),int(60+caso(i+9)*480),int(40+70*caso(i+2)),2)}ctx.globalAlpha=1 // vento
}

// ---- Vignetta 1: la leggenda. L'uccello di luce lascia cadere la piuma; dove tocca terra, all'alba, brilla ----
const BAGLIORE_1=[590,352];
function leggenda(ctx,t,tempi){
 const [gx,gy]=BAGLIORE_1,vola=fascia01(t,tempi[1]+900,tempi[2]-200),cade=fascia01(t,tempi[1]+300,tempi[2]-300),brilla=fascia01(t,tempi[3]-1500,tempi[3]-700);
 ctx.fillStyle='rgba(255,150,70,'+.17*(1-fascia01(t,tempi[3]+1500,tempi[3]+4500))+')';ctx.fillRect(0,0,800,600); // luce dell'alba
 const vis=fascia01(t,250,1300)*(1-vola);
 if(vis>0){
  const x=430+230*vola,y=122-110*vola+4*onda(t,1.4),k=tra(1.05,.4,vola);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,190*k,'255,190,80',.6*vis);ctx.restore();raggiera(ctx,x,y,t,.10*vis,'#ffe08a',14,40,300);
  uccelloSole(ctx,x,y,k,fascia01(t,500,2300)*(.86+.14*Math.cos(t/260)),vis*.95)
 }
 if(cade>0&&cade<1){
  const x=tra(436,gx,cade)+34*Math.sin(cade*13)*(1-cade),y=tra(150,gy,cade),img=game.tesoro10_image.img;
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,40,'255,224,110',.85);ctx.restore();
  ctx.save();ctx.translate(x,y);ctx.rotate(.7*Math.sin(cade*13+1));ctx.drawImage(img,-20,-20,40,40);ctx.restore()
 }
 if(brilla>0){
  const v=.8+.2*onda(t,3);ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [w,a] of[[46,.16],[24,.26],[8,.6]]){ctx.globalAlpha=a*brilla*v;ctx.fillStyle='#ffc060';ctx.beginPath();ctx.moveTo(gx-w*.3,gy);ctx.lineTo(gx-w*.55,gy-330*brilla);ctx.lineTo(gx+w*.55,gy-330*brilla);ctx.lineTo(gx+w*.3,gy);ctx.fill()}
  ctx.globalAlpha=1;alone(ctx,gx,gy,96*v,'255,160,60',.85*brilla);alone(ctx,gx,gy,34,'255,250,215',brilla);ctx.restore();
  for(let i=0;i<7;i++){const z=onda(t,2.1,i*1.3);if(z>0)stella(ctx,gx+Math.cos(i*2.4)*(16+8*i),gy-6+Math.sin(i*2.4)*(9+4*i),Math.round(6*z*brilla))}
 }
}
// ---- La mappa rubata alla Capitana: il sole, la strada, la piuma. Disegnata una volta, usata grande e piccola.
let mappaCarta;
function carta(){
 if(mappaCarta)return mappaCarta;
 const w=150,h=100,c=blank(w,h),x=c.getContext('2d'),q=(t,a,b,l=1,m=1)=>{x.fillStyle=t;x.fillRect(Math.round(a),Math.round(b),l,m)};
 for(let i=0;i<w;i++){ // bordi strappati e bruciati
  const su=2+Math.round(2*caso(i>>2)+caso(i)),giu=h-3-Math.round(2*caso((i>>2)+90)+caso(i+50));
  q('#3a1c14',i,su,1,giu-su);q('#8a5a2c',i,su+1,1,giu-su-2);q('#e0b673',i,su+3,1,giu-su-6)
 }
 for(let j=0;j<h;j++){const a=Math.round(2*caso((j>>2)+200)+caso(j+300)),b=Math.round(2*caso((j>>2)+400)+caso(j+500));x.clearRect(0,j,a,1);x.clearRect(w-b,j,b,1);if(j>4&&j<h-5){q('#3a1c14',a,j);q('#8a5a2c',a+1,j,2);q('#3a1c14',w-b-1,j);q('#8a5a2c',w-b-3,j,2)}}
 for(let i=0;i<150;i++){const a=6+caso(i*3)*(w-14),b=7+caso(i*3+1)*(h-16);q(i%3?'#d3a561':'#edc98a',a,b,2+i%3,1)}
 for(const k of[50,100]){q('#c4924f',k,5,1,h-11);q('#f0d29a',k+1,5,1,h-11)} // le pieghe
 const ink='#5a2c1c';
 for(const [a,b,r] of[[24,74,9],[36,77,7],[112,30,8],[124,33,6]])for(let i=0;i<r;i++){q(ink,a-i,b-r+i);q(ink,a+i,b-r+i);if(i>r/2)q('#a8703a',a+i-2,b-r+i,2)} // monti
 for(let i=0;i<88;i++)q('#3f7f94',56+i*.42+7*Math.sin(i/11),8+i,2,1); // il fiume
 for(const [a,b] of[[20,30],[30,22],[44,38],[86,78],[98,84],[120,72],[131,80]]){q(ink,a,b,1,6);for(const [i,j] of[[-3,1],[-2,0],[-1,-1],[1,-1],[2,0],[3,1]])q('#4c7a34',a+i,b+j)} // palme
 for(let i=0;i<24;i++)if(i%2===0){const u=i/23;q('#a02c20',16+92*u,58+16*Math.sin(u*5)-14*u,3,2)} // la strada
 x.fillStyle='#b0601a';x.beginPath();x.arc(118,52,14,0,7);x.fill();x.fillStyle='#f08a2a';x.beginPath();x.arc(118,52,12,0,7);x.fill(); // il sole con la piuma in mezzo
 for(let i=0;i<12;i++){const a=i*Math.PI/6;for(let r=16;r<(i%2?19:22);r++)q('#c07a1c',118+Math.cos(a)*r,52+Math.sin(a)*r)}
 const piuma=game.tesoro10_image?.img;if(piuma){x.imageSmoothingEnabled=true;x.drawImage(piuma,105,39,26,26)}
 return mappaCarta=c
}
function mappaSrotolata(ctx,t,tempi){ // sulla terza frase: si apre dal rotolo, la strada si accende fino al sole
 const da=tempi[2]-250,via=tempi[3]-1500,a=fascia01(t,da,da+450),apre=fascia01(t,da+300,da+1050),su=fascia01(t,via,via+500);
 if(a<=0||su>=1)return;
 const c=carta(),k=3,w=150*k,h=100*k,l=max(26,w*apre),y=112+60*(1-a)-430*su+3*onda(t,1.2);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=a;ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='rgba(20,8,16,'+.45*(1-su)+')';ctx.fillRect(0,0,800,600);
 ctx.translate(400,y+h/2);ctx.rotate(-2.2*RAD+.6*RAD*onda(t,.9));ctx.translate(-400,-h/2);
 ctx.fillStyle='rgba(10,4,10,.4)';ctx.fillRect(400-l/2+9,12,l,h-6);
 ctx.drawImage(c,75-l/k/2,0,l/k,100,400-l/2,0,l,h);
 const z=fascia01(t,da+1200,via-250);
 if(z>0&&apre>=1){
  for(let i=0;i<24;i+=2){const u=i/23;if(u<=z){ctx.fillStyle='#ff4a30';ctx.fillRect(175+k*(16+92*u)|0,k*(58+16*Math.sin(u*5)-14*u)|0,9,6)}}
  if(z>=.98){ctx.globalCompositeOperation='lighter';alone(ctx,175+118*k,52*k,70+8*onda(t,6),'255,200,70',.7);ctx.globalCompositeOperation='source-over';stella(ctx,175+118*k,52*k-26,12)}
 }
 for(const s of[-1,1]){const x=400+s*l/2-9; // i due rotoli
  ctx.fillStyle='#3a1c14';ctx.fillRect(x-2,-6,22,h+12);ctx.fillStyle='#b98544';ctx.fillRect(x,-4,18,h+8);ctx.fillStyle='#edc98a';ctx.fillRect(x+4,-4,5,h+8);ctx.fillStyle='#8a5a2c';ctx.fillRect(x+14,-4,4,h+8)}
 ctx.restore()
}
function mappaInMano(ctx,t,v){ // la tiene nel pugno mentre scende; il pugno si ridisegna davanti
 const X=456,Y=306,n=11,c=carta(),w=84,h=56,vento=(1-v)*9+3;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(X,Y);ctx.rotate((-9+4*onda(t,1.9))*RAD);
 for(let i=0;i<n;i++){const u=i/n,dy=Math.sin(u*5-t/130)*vento*u;ctx.drawImage(c,150*u,0,150/n+.5,100,-7+w*u,-h*.5+dy,w/n+.7,h)}
 ctx.restore();
 ctx.save();ctx.beginPath();ctx.ellipse(X-1,Y+9,14,24,0,0,7);ctx.clip();pezzoScena(ctx,1,'corpo');ctx.restore()
}
