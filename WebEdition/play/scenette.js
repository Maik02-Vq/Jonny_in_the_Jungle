'use strict';
// ---- Scenette animate ---------------------------------------------------------
// Illustrazioni divise in pezzi da scenette.py: qui si muovono Jonny, i personaggi
// e le piante. Il testo compare una frase alla volta; Invio salta la scenetta.
const FRASE_MS=38,PAUSA_MS=1500;
const fascia01=(t,a,b)=>dolce((t-a)/(b-a)),onda=(t,v,f=0)=>Math.sin(t/1000*v+f);

function spezza(frase,largo){
 if(frase.length<=largo)return[frase];
 let a=0; // due righe lunghe circa uguali
 for(let i=0;i<frase.length;i++)if(frase[i]===' '&&abs(i-frase.length/2)<abs(a-frase.length/2))a=i;
 return[frase.slice(0,a),frase.slice(a+1)]
}
function didascalia(ctx,frase,quante,alto){
 const y=alto?8:526,righe=spezza(frase,42);
 ctx.fillStyle='rgba(14,7,18,.8)';ctx.fillRect(0,y,800,66);
 ctx.fillStyle='#c98a2e';ctx.fillRect(0,y,800,2);ctx.fillRect(0,y+64,800,2);
 let resto=quante;
 righe.forEach((r,i)=>{
  const s=scritta(r,3),n=max(0,min(r.length,resto)),l=n===r.length?s.width:n*18+1;resto-=r.length+1;
  if(n)ctx.drawImage(s,0,0,l,s.height,int(400-s.width/2),y+(righe.length>1?4+i*29:19),l,s.height)
 })
}
function* scenetta(g,numero,frasi){
 const ctx=g.screen.ctx,tempi=[];
 let fine=900;
 for(const f of frasi){tempi.push(fine);fine+=f.length*FRASE_MS+PAUSA_MS}
 fine=max(fine+900,DURATA[numero]);
 const stato={},da=due;
 spostaTela(0,0);
 for(;;){
  const t=due-da;
  let salta=g.phase==='intro'&&g.skipIntro;
  for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  if(salta||t>=fine)break;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
  SCENETTA[numero](ctx,t,stato);
  ctx.restore();ctx.imageSmoothingEnabled=false;
  const i=tempi.findLastIndex(v=>t>=v);
  if(i>=0)didascalia(ctx,frasi[i],Math.floor((t-tempi[i])/FRASE_MS),numero===2);
  if(t>1500){ctx.globalAlpha=.55+.25*onda(t,4);const s=scritta('ENTER > SKIP',1,'#ffffff','#d8c9a0');ctx.drawImage(s,int(792-s.width*1.5),numero===2?580:8,s.width*1.5,s.height*1.5);ctx.globalAlpha=1}
  const buio=max(1-t/700,(t-fine+600)/600);
  if(buio>0){ctx.fillStyle='rgba(0,0,0,'+min(1,buio)+')';ctx.fillRect(0,0,800,600)}
  yield 1000/60
 }
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,800,600);
 yield 60
}
// Pezzo ruotato attorno al suo perno e spostato di (dx,dy).
function pezzoScena(ctx,n,nome,a=0,dx=0,dy=0,sx=1,sy=1){
 const [x,y,w,h,px,py,X,Y]=SCENETTE[n][nome];
 ctx.save();ctx.translate(X+dx,Y+dy);ctx.rotate(a*RAD);ctx.scale(sx,sy);
 ctx.drawImage(images['scenetta_'+n+'.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
const sfondoScena=(ctx,n)=>ctx.drawImage(images['scenetta_'+n+'_sfondo.png'].img,0,0,800,600);
function inquadra(ctx,x,y,z){ // punto al centro e ingrandimento, senza uscire dal quadro
 const l=400/z,h=300/z;x=max(l,min(800-l,x));y=max(h,min(600-h,y));
 ctx.translate(400,300);ctx.scale(z,z);ctx.translate(-x,-y)
}
function cascata(ctx,t,x1,x2,y1,y2,storta=0,n=26){
 for(let i=0;i<n;i++){
  const u=(t/1000*(.7+caso(i)*.5)+caso(i+20))%1,y=y1+(y2-y1)*u,x=x1+caso(i+40)*(x2-x1)+storta*u;
  ctx.globalAlpha=(.25+.5*caso(i+60))*Math.sin(u*Math.PI)**.5;ctx.fillStyle=i%3?'#ffffff':'#a8e4ff';ctx.fillRect(x,y,2,8+(y2-y1)*.08)
 }
 ctx.globalAlpha=1
}
const CORDE=[[222,322],[240,311],[262,301],[285,293],[312,286],[345,279],[372,277],[400,277],[424,281],[450,287],[472,295],[500,307],[525,322],[542,333]];
function cordeVela(ctx,v=1){
 ctx.strokeStyle='rgba(244,248,255,.88)';ctx.lineWidth=1.3;ctx.beginPath();
 CORDE.forEach(([x,y],i)=>{ctx.moveTo(390+(x-390)*v,300+(y-300)*v);ctx.lineTo(i<7?375:421,414)});ctx.stroke()
}
const LUCI=[[430,345],[402,384],[470,372],[430,420],[330,440],[352,478],[446,470],[330,548],[380,575],[438,545],[468,508],[520,568],[590,578],[640,590],[300,430],[418,396]];
const DURATA={1:12500,2:12500,3:12500,4:12500,5:12500};
const SCENETTA={
 1(ctx,t){ // Jonny si lancia dall'aereo
  const k=fascia01(t,1900,4600);
  inquadra(ctx,tra(560,400,k),tra(120,300,k),tra(1.75,1,k));
  sfondoScena(ctx,1);
  cascata(ctx,t,90,108,300,450,28);cascata(ctx,t+500,713,732,250,452);cascata(ctx,t+900,578,588,240,298,0,10);
  LUCI.forEach(([x,y],i)=>{const a=onda(t,2+caso(i)*2,i*2);if(a>.1){ctx.globalAlpha=a*.8;ctx.fillStyle='#eaffff';const l=6+caso(i+5)*14;ctx.fillRect(x-l/2,y,l,2);ctx.fillRect(x-l/4+4,y+5,l/2,1)}});ctx.globalAlpha=1;
  pezzoScena(ctx,1,'aereino',0,-120+t*.016,20-t*.002);
  ctx.strokeStyle='#26323c';ctx.lineWidth=1.6;
  for(let i=0;i<5;i++){ // stormo
   const x=880-t*.045-i*17,y=165+abs(i-2)*8+onda(t,1,i)*3,a=onda(t,11,i)*4;
   ctx.beginPath();ctx.moveTo(x-6,y-a);ctx.lineTo(x,y);ctx.lineTo(x+6,y-a);ctx.stroke()
  }
  const ax=250-t*.062,ay=onda(t,1.7)*4;
  const aereo=()=>pezzoScena(ctx,1,'aereo',onda(t,1.1)*1.6,ax,ay);
  if(t>=2050)aereo();
  if(t>1500){
   // cade, apre il paracadute e scende dondolando
   const u=fascia01(t,1500,5200),v=t<3000?0:min(1,1-Math.exp(-(t-3000)/170)*Math.cos((t-3000)/95)),x0=430+250-1500*.062,s=tra(.13,1,u),w=max(0,t-3000);
   const calma=fascia01(t,4300,6000),cade=min(1,(t-1500)/1500);
   // Lo strappo: la vela lo tira indietro e in su, il corpo continua in avanti.
   const X=tra(tra(x0,405,cade),510,1-Math.exp(-w/330))-122*fascia01(t,4300,6600)+onda(t,.8)*16*calma;
   const Y=78+150*cade*cade-62*fascia01(t,2990,3700)+90*fascia01(t,3900,6600)+onda(t,.55)*9*calma+max(0,t-9500)*.02;
   const a=(w?44*Math.exp(-w/800)*Math.sin(w/330+.35):0)+onda(t,1.25,.6)*3.6*calma;
   ctx.save();ctx.translate(X,Y);ctx.scale(s,s);ctx.rotate(a*RAD);ctx.translate(-388,-250);
   if(!v&&t>2450){ // la vela esce dallo zaino e si allunga dietro di lui
    const k=(t-2450)/550;ctx.save();ctx.translate(400,425);ctx.rotate((38+6*onda(t,17))*RAD);
    for(let i=0;i<22;i++){ // stoffa che sbatte nel vento, piu' larga in fondo
     const u=i/21,x=Math.sin(u*7-t/45)*15*u*k,l=(5+17*u)*k;
     ctx.fillStyle='#33262e';ctx.fillRect(x-l/2-2,-(u*135+8)*k,l+4,9*k);ctx.fillStyle=i%4<2?'#9c8576':'#6f5a56';ctx.fillRect(x-l/2,-(u*135+8)*k,l,9*k)
    }
    ctx.restore()
   }
   if(v>.03){
    cordeVela(ctx,v);
    ctx.strokeStyle='#221420';ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(375,412);ctx.lineTo(383,435);ctx.moveTo(421,412);ctx.lineTo(415,435);ctx.stroke();
    pezzoScena(ctx,1,'vela',0,0,0,v,.45+.55*v+.015*onda(t,5))
   }
   const g=onda(t,1.25,1.7)*9+(1-v)*onda(t,14)*22;
   ctx.translate(397,432);ctx.rotate(onda(t,1.25,1.2)*2.5*RAD+(1-v)*onda(t,6)*.35);ctx.translate(-397,-432);
   pezzoScena(ctx,1,'gamba1',g);pezzoScena(ctx,1,'gamba2',g*.8+3*onda(t,2.1));pezzoScena(ctx,1,'corpo');
   ctx.restore()
  }
  if(t<2050)aereo(); // Jonny esce da dietro la fusoliera
  pezzoScena(ctx,1,'palma1',onda(t,1.3)*2.4+onda(t,2.9)*.7);pezzoScena(ctx,1,'palma4',onda(t,1.2,2)*2.2);
  pezzoScena(ctx,1,'palma2',onda(t,1.15,.8)*2.2+onda(t,2.6)*.6);pezzoScena(ctx,1,'palma3',onda(t,1,1.6)*1.7+onda(t,2.3)*.5)
 },
 2(ctx,t){ // Jonny arriva alla capanna: dentro c'e' qualcuno
  const z=tra(1.14,1,fascia01(t,0,6500));
  inquadra(ctx,400,420,z);sfondoScena(ctx,2);
  const luce=fascia01(t,6600,7100)*(.8+.12*onda(t,13)+.08*onda(t,31));
  if(luce>0){ // si accende una lampada e passa un'ombra
   const ombra=355+(t-7600)*.034;
   ctx.save();ctx.beginPath();ctx.rect(364,361,17,12);ctx.rect(384,361,17,12);ctx.rect(364,376,17,11);ctx.rect(384,376,17,11);ctx.clip();
   ctx.globalAlpha=luce;ctx.fillStyle='#ffc04a';ctx.fillRect(360,355,45,40);ctx.fillStyle='#ffe9a0';ctx.fillRect(374,362,16,24);
   if(t>7600){ctx.globalAlpha=.92;ctx.fillStyle='#1c0c12';ctx.beginPath();ctx.arc(ombra,369,6,0,7);ctx.fill();ctx.fillRect(ombra-9,374,18,20);ctx.fillRect(ombra-9,363,18,3)}
   ctx.restore();ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,382,374,70,'255,160,50',.38*luce);ctx.restore()
  }
  pezzoScena(ctx,2,'felce3',onda(t,1.2)*2.4);pezzoScena(ctx,2,'felce2',onda(t,1.05,1)*2);pezzoScena(ctx,2,'felce1',onda(t,1.1,2)*1.3);
  const via=430,passoMs=5000,p=min(1,max(0,(t-300)/passoMs)),x=-via*(1-p),w=p<1?min(1,(1-p)*12):0,f=p*via/92*2*Math.PI;
  const s=Math.sin(f),c=Math.cos(f),giu=56*(1-Math.cos(25*s*RAD))*w-(1-w)*(.8+.8*onda(t,2.4));
  ctx.fillStyle='rgba(12,6,10,.45)';ctx.beginPath();ctx.ellipse(408+x,580,56,6,0,0,7);ctx.fill();
  const gamba=(n,hx,hy,kx,ky,riposo,rs,verso,avvicina)=>{ // anca e ginocchio
   const th=25*s*verso,b=40*max(0,-c*verso),d=(th-riposo)*w,ds=(th+b-rs)*w,r=d*RAD,ox=kx-hx,oy=ky-hy;
   const X=x+avvicina*w,Y=giu*(w?1:0);
   const gx=hx+ox*Math.cos(r)-oy*Math.sin(r)-kx,gy=hy+ox*Math.sin(r)+oy*Math.cos(r)-ky;
   pezzoScena(ctx,2,'stinco'+n,ds,X+gx,Y+gy);pezzoScena(ctx,2,'coscia'+n,d,X,Y)
  };
  const visto=fascia01(t,7900,8150);
  pezzoScena(ctx,2,'sinistra',(18*s+6)*w,x,giu);
  gamba(1,390,520,374,547,30.6,8,1,9);gamba(2,420,520,438,545,-35.8,-3,-1,-9);
  pezzoScena(ctx,2,'busto',2*w,x,giu);
  pezzoScena(ctx,2,'testa',(3+1.5*Math.sin(2*f))*w+(1-w)*(onda(t,.9)*1.6-4*visto),x,giu-2*visto);
  pezzoScena(ctx,2,'destra',-24*s*w+(1-w)*(onda(t,1.2)*2-9*visto),x,giu);
  if(p<1&&p>0&&Math.floor(f/Math.PI)!==Math.floor((f-.12)/Math.PI)){ctx.fillStyle='#d9c49a';for(let i=0;i<4;i++)ctx.fillRect(390+x+caso(i+f)*40,574-caso(i)*8,3,3)}
  if(t>7950&&t<9800){const y=432-26*min(1,(t-7950)/140);ctx.fillStyle='#26122c';ctx.fillRect(449,y-36,18,30);ctx.fillRect(449,y-4,18,16);ctx.fillStyle='#ffe45c';ctx.fillRect(453,y-32,10,22);ctx.fillRect(453,y,10,8);ctx.fillStyle='#ff8a2a';ctx.fillRect(453,y-16,10,6)}
  foglieCadenti(ctx,5,560)
 },
 3(ctx,t,st){ // Jonny accanto al Golem sconfitto
  inquadra(ctx,380,300,tra(1.1,1,fascia01(t,0,7000)));sfondoScena(ctx,3);
  // gli occhi del Golem si spengono piano
  const vivo=max(0,1-t/5200)*(.65+.35*onda(t,9))+(t>8800&&t<9050?.7:0);
  if(vivo>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,463,455,26,'255,90,20',.8*vivo);alone(ctx,563,446,32,'255,90,20',.9*vivo);ctx.restore();ctx.globalAlpha=vivo;ctx.fillStyle='#ffd24a';ctx.fillRect(459,453,8,4);ctx.fillRect(557,444,11,4);ctx.globalAlpha=1}
  for(let i=0;i<9;i++){ // polvere che si alza dalle rocce
   const u=(t/4200+caso(i))%1;ctx.globalAlpha=.4*Math.sin(u*Math.PI);ctx.fillStyle='#d9d2b8';const l=4+u*7;ctx.fillRect(420+caso(i+7)*340+u*20,505-u*90,l,l)
  }
  ctx.globalAlpha=1;
  pezzoScena(ctx,3,'fronda1',onda(t,1)*.9);pezzoScena(ctx,3,'fronda2',onda(t,1.1,1)*1);
  const u=fascia01(t,600,6400),fx=tra(120,47,u)+onda(t,1.7)*46*(1-u),fy=tra(-60,146,u)+onda(t,2.3)*30*(1-u); // si posa sul fiore
  pezzoScena(ctx,3,'farfalla',onda(t,1.3)*10*(1-u),fx,fy,.25+.75*abs(onda(t,u<1?11:2.2)));
  const r=onda(t,1.9),su=1.6*r;
  pezzoScena(ctx,3,'fascia',onda(t,2.6)*6+4,0,-su*.5);
  pezzoScena(ctx,3,'jonny',0,0,0,1,1+.0045*r);
  // solleva la pistola, la fa rinculare e soffia via il fumo
  const alza=1-fascia01(t,300,1500),gira=16*Math.exp(-max(0,t-1900)/160)*(t>1900?1:0);
  const ab=38*alza-gira+onda(t,1.9,.5)*1.2,cs=Math.cos(ab*RAD),sn=Math.sin(ab*RAD),bx=360-318,by=66-240,mx=318+bx*cs-by*sn,my=240-su+bx*sn+by*cs;
  pezzoScena(ctx,3,'braccio',ab,0,-su);
  if(t>1900&&t<2030){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,mx,my-10,60,'255,200,90',.95);ctx.restore();ctx.fillStyle='#fff6c0';ctx.fillRect(mx-6,my-26,12,24)}
  if(t>1950)for(let i=0;i<7;i++){
   const v=((t-1950)/1700+i/7)%1,forza=max(.25,1-(t-1950)/6000);
   ctx.globalAlpha=.5*forza*(1-v);ctx.fillStyle='#f0f4ee';const l=4+v*13;ctx.fillRect(mx-l/2+Math.sin(v*5+i)*7,my-v*62-l/2,l,l)
  }
  ctx.globalAlpha=1;
  const ta=onda(t,1.05)*1.5+(t>6200&&t<7600?4*Math.sin((t-6200)/1400*Math.PI):0);
  ctx.save();ctx.translate(256,188-su);ctx.rotate(ta*RAD);ctx.translate(-256,-188);pezzoScena(ctx,3,'testa');
  if(t%2700<130||(t>4300&&t<4420)){ctx.fillStyle='#fdbd8c';ctx.fillRect(238,140,20,13);ctx.fillRect(275,145,17,13);ctx.fillStyle='#4a2320';ctx.fillRect(239,149,18,3);ctx.fillRect(276,154,15,3)}
  ctx.restore();
  foglieCadenti(ctx,7,560)
 },
 4(ctx,t){ // Jana indica il tempio dove e' rinchiuso suo padre
  const via=fascia01(t,2600,5200);
  inquadra(ctx,tra(640,400,via),tra(210,300,via),tra(1.6,1,via));sfondoScena(ctx,4);
  // nel buio della finestra si aprono due occhi, poi si accende la fessura della porta
  const occhi=fascia01(t,6300,6800)*(t%2300<120?0:1);
  if(occhi>0){ctx.globalAlpha=occhi;ctx.fillStyle='#ffcf4a';const g=Math.round(onda(t,.9)*4);ctx.fillRect(196+g,172,6,3);ctx.fillRect(209+g,172,6,3);ctx.globalAlpha=1}
  const luce=fascia01(t,9000,9900)*(.75+.2*onda(t,11));
  if(luce>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,203,312,95,'255,180,70',.55*luce);ctx.restore();ctx.globalAlpha=luce;ctx.fillStyle='#ffe28a';ctx.fillRect(202,264,2,96);ctx.fillRect(162,360,82,2);ctx.globalAlpha=1}
  for(let i=0;i<5;i++){const u=(t/7000+caso(i))%1;ctx.globalAlpha=.5*Math.sin(u*Math.PI);ctx.fillStyle='#eaffd8';ctx.fillRect(250+caso(i+4)*220+20*onda(t,.8,i),420-u*260,3,3)}
  ctx.globalAlpha=1;
  const salto=t%3400<360?-7*Math.sin((t%3400)/360*Math.PI):0;
  pezzoScena(ctx,4,'bestia',onda(t,1.2)*4,0,salto,1,1+.02*onda(t,5));
  pezzoScena(ctx,4,'foglia1',onda(t,1.1)*3);pezzoScena(ctx,4,'foglia2',onda(t,1,1)*2.2);
  const r=onda(t,1.9),su=1.8*r;
  pezzoScena(ctx,4,'corpo',0,0,0,1,1+.0032*r);
  pezzoScena(ctx,4,'foglia3',onda(t,1.05,2)*1.8);
  const punta=5*Math.exp(-max(0,t-5200)/500)*Math.sin(max(0,t-5200)/110)*(t>5200?1:0);
  pezzoScena(ctx,4,'braccio',onda(t,1.6,.6)*1.4+punta,0,-su*.6);
  const cenno=t>3400&&t<4700?3*Math.sin((t-3400)/210):0;
  ctx.save();ctx.translate(640,262-su*.8);ctx.rotate((onda(t,1.05)*1.3+cenno)*RAD);ctx.translate(-640,-262);
  pezzoScena(ctx,4,'testa');
  if(t%2900<130||t>5600&&t<5720){ // sbatte gli occhi
   for(const [x,y,l] of[[576,195,14],[625,196,17]]){ctx.fillStyle='#f0a870';ctx.beginPath();ctx.ellipse(x,y,l,10,0,0,7);ctx.fill();ctx.strokeStyle='#3a1a16';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y+2,l-1,6,0,.15,Math.PI-.15);ctx.stroke()}
  }
  const parla=t>900&&t<11200?abs(onda(t,8.5))*(onda(t,1.7)>-.55?1:0):0;
  if(parla>.25){ctx.fillStyle='#7c2f2a';ctx.beginPath();ctx.ellipse(596,234,12,3+5*parla,0,0,7);ctx.fill();ctx.fillStyle='#3d1014';ctx.beginPath();ctx.ellipse(596,234.5,9,1.5+4*parla,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(590,232-2.6*parla,12,2.5)}
  ctx.restore();
  pezzoScena(ctx,4,'fiori',onda(t,1.15)*2.2);pezzoScena(ctx,4,'foglia4',onda(t,1.1,1)*1.8);pezzoScena(ctx,4,'foglia5',onda(t,1,2)*1.6);
  foglieCadenti(ctx,5,560)
 },
 5(ctx,t){ // Jonny davanti alla porta con i tre simboli
  const via=fascia01(t,300,6200);
  inquadra(ctx,tra(425,400,via),tra(430,300,via),tra(1.7,1,via));sfondoScena(ctx,5);
  const simboli=[[165,118,'90,190,255',6500],[428,62,'255,200,90',7200],[685,118,'90,190,255',7900]],acceso=fascia01(t,9000,10500);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [x,y,tinta,da] of simboli){
   const k=fascia01(t,da,da+350),lampo=t>da&&t<da+500?1-(t-da)/500:0;
   if(k)alone(ctx,x,y,58+40*lampo,tinta,.55*k+.15*onda(t,3,x)*k+.4*lampo)
  }
  alone(ctx,425,301,110+60*acceso+5*onda(t,2.6),'255,205,90',.3+.1*onda(t,2.6)+.45*acceso);
  if(acceso>0)for(let i=0;i<14;i++){ // raggi dal sole della porta
   ctx.save();ctx.translate(425,301);ctx.rotate(i*Math.PI/7+t/2600);ctx.globalAlpha=acceso*(i%2?.1:.18);ctx.fillStyle='#ffd870';
   ctx.beginPath();ctx.moveTo(60,-3);ctx.lineTo(480,-26);ctx.lineTo(480,26);ctx.lineTo(60,3);ctx.fill();ctx.restore()
  }
  [[67,415],[775,415]].forEach(([x,y],i)=>alone(ctx,x,y,95+8*onda(t,9,i),'255,150,50',.42+.1*onda(t,13,i*2)+.06*onda(t,29,i)));
  ctx.restore();
  [[67,428],[775,428]].forEach(([x,y],i)=>{ // fiamme dei bracieri
   for(let n=0;n<16;n++){
    const u=(t/640+caso(n+i*20))%1,l=(1-u)*13+2;ctx.globalAlpha=1-u*.75;ctx.fillStyle=u<.25?'#fff6c0':u<.55?'#ffc04a':'#ef6a2a';
    ctx.fillRect(x+(caso(n+i*9)-.5)*34*(1-u*.6)+onda(t,7,n)*3-l/2,y-u*72-l/2,l,l)
   }
  });
  for(let i=0;i<20;i++){const u=(t/5200+caso(i))%1;ctx.globalAlpha=.7*Math.sin(u*Math.PI);ctx.fillStyle='#ffe08a';ctx.fillRect(180+caso(i+3)*490+14*onda(t,1,i),560-u*420,2,2)}
  ctx.globalAlpha=1;
  const r=onda(t,1.8),su=1.1*r,alza=fascia01(t,6200,7000)*(1-fascia01(t,8300,8900));
  pezzoScena(ctx,5,'corpo',0,0,0,1,1+.005*r);
  pezzoScena(ctx,5,'braccio',onda(t,1.5)*2.2-15*alza,0,-su);
  pezzoScena(ctx,5,'testa',onda(t,.9)*1.8-7*fascia01(t,6400,6700)*(1-fascia01(t,7000,7300))+7*fascia01(t,7700,8000)*(1-fascia01(t,8600,8900)),0,-su-2*acceso)
 }
};
