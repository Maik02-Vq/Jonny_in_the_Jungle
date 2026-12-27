'use strict';
// ---- Scenette animate ---------------------------------------------------------
// Illustrazioni divise in pezzi da scenette.py: qui si muovono Jonny, i personaggi
// e le piante. Il testo compare una frase alla volta; Invio salta la scenetta.
const FRASE_MS=38,PAUSA_MS=1500,PAUSA_VOCE=100; // PAUSA_VOCE: in piu' al respiro che c'e' gia' dopo ogni voce
let scartoScena=0; // quanto i disegni sono indietro sul tempo vero: vento, acqua e fuoco non rallentano
const IN_ALTO=[2,6]; // scenette con il testo in alto
const fascia01=(t,a,b)=>dolce((t-a)/(b-a)),onda=(t,v,f=0)=>Math.sin((t+scartoScena)/1000*v+f);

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
 // Ogni verso dura quanto la voce del narratore, e si scrive col suo passo. Le scenette con i tempi fissi (tutte
 // tranne la 1, la 5 e la 16, che seguono i versi) si disegnano su una linea del tempo che rallenta insieme ai versi.
 const ctx=g.screen.ctx,tempi=[],prima=[],conVersi=[1,5,16].includes(numero);
 let fine=900,finePrima=900;
 tempi.passo=[];
 frasi.forEach((f,i)=>{
  const sua=f.length*FRASE_MS+PAUSA_MS+(SOSTA[numero]?.[i]??0),voce=durataVoce(f);
  tempi.push(fine);prima.push(finePrima);tempi.passo.push(max(FRASE_MS,.8*voce/f.length));
  finePrima+=sua;fine+=max(sua,voce?voce+PAUSA_VOCE:0)
 });
 const ora=[...tempi,fine];prima.push(finePrima);
 const linea=t=>{ // dal tempo vero a quello dei disegni
  if(conVersi||t<=ora[0])return t;
  const i=ora.findLastIndex(v=>t>=v);
  return prima[i]+(t-ora[i])*(i<frasi.length?(prima[i+1]-prima[i])/(ora[i+1]-ora[i]):1)
 };
 fine+=max(900,DURATA[numero]-finePrima);
 const stato={},da=due;
 spostaTela(0,0);
 for(;;){
  const t=due-da;
  let salta=g.phase==='intro'&&g.skipIntro;
  for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  if(salta||t>=fine)break;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
  const td=linea(t);scartoScena=t-td;SCENETTA[numero](ctx,td,stato,frasi,tempi);scartoScena=0;
  ctx.restore();ctx.imageSmoothingEnabled=false;
  const i=tempi.findLastIndex(v=>t>=v);
  passoScenetta=passoVoci;if(i>=0)parla(frasi[i]);
  if(i>=0&&numero!==5)didascalia(ctx,frasi[i],Math.floor((t-tempi[i])/tempi.passo[i]),IN_ALTO.includes(numero));
  if(t>1500){ctx.globalAlpha=.55+.25*onda(t,4);const s=scritta('ENTER > SKIP',1,'#ffffff','#d8c9a0');ctx.drawImage(s,int(792-s.width*1.5),IN_ALTO.includes(numero)?580:8,s.width*1.5,s.height*1.5);ctx.globalAlpha=1}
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
 t+=scartoScena;
 for(let i=0;i<n;i++){
  const u=(t/1000*(.7+caso(i)*.5)+caso(i+20))%1,y=y1+(y2-y1)*u,x=x1+caso(i+40)*(x2-x1)+storta*u;
  ctx.globalAlpha=(.25+.5*caso(i+60))*Math.sin(u*Math.PI)**.5;ctx.fillStyle=i%3?'#ffffff':'#a8e4ff';ctx.fillRect(x,y,2,8+(y2-y1)*.08)
 }
 ctx.globalAlpha=1
}
const CORDE=[[262,200],[272,186],[285,178],[298,170],[312,163],[330,154],[350,148],[372,143],[424,143],[446,148],[464,153],[480,160],[494,168],[506,180],[520,188],[541,180]];
function cordeVela(ctx,v=1){ // dal bordo della vela ai due moschettoni sopra le spalle
 for(const [tinta,largo] of[['#2a1c18',2.6],['#8a6a50',1]]){
  ctx.strokeStyle=tinta;ctx.lineWidth=largo;ctx.beginPath();
  CORDE.forEach(([x,y],i)=>{ctx.moveTo(395+(x-395)*v,150+(y-150)*v);ctx.lineTo(i<8?348:452,264)});ctx.stroke()
 }
}
const LUCI=[[430,330],[470,350],[440,400],[330,460],[300,480],[480,420],[350,520],[420,560],[460,590],[380,440],[500,350],[520,330],[400,480],[340,560],[470,520],[410,360]];
// Fiamma di un braciere, a quadretti.
function fiamma(ctx,t,x,y,k=1,seme=0){
 const t0=t;t+=scartoScena;
 for(let n=0;n<16;n++){
  const u=(t/640+caso(n+seme))%1,l=((1-u)*13+2)*k;ctx.globalAlpha=1-u*.75;ctx.fillStyle=u<.25?'#fff6c0':u<.55?'#ffc04a':'#ef6a2a';
  ctx.fillRect(x+((caso(n+seme*.45)-.5)*34*(1-u*.6)+onda(t0,7,n)*3)*k-l/2,y-u*72*k-l/2,l,l)
 }
 ctx.globalAlpha=1
}
// Verso scolpito in rilievo nell'oro: le lettere affiorano una dopo l'altra.
const PASSO_L=15,incisi=new Map(),PAROLE_LUCE=/GOLDEN PIECES|LIGHT/g;
function rilievo(testo){
 let c=incisi.get(testo);
 if(c)return c;
 c=blank(testo.length*30+20,60);incisi.set(testo,c); // al doppio, poi rimpicciolito
 const x=c.getContext('2d'),q=5;
 const punti=(dx,dy,tinta)=>{x.fillStyle=tinta;for(let i=0;i<testo.length;i++)LETTERE[testo[i]]?.forEach((col,cx)=>{for(let y=0;y<7;y++)if(col>>y&1)x.fillRect(8+i*30+cx*q+dx,8+y*q+dy,q,q)})};
 for(const [dx,dy] of[[6,7],[4,5],[5,2],[2,5]])punti(dx,dy,'#2a1208');
 for(const d of[3,2,1])punti(d,d,'#8a4d17');
 punti(-2,-2,'#fffbe0');punti(-1,-1,'#ffeaa0');
 const s=x.createLinearGradient(0,8,0,43);s.addColorStop(0,'#ffe9a0');s.addColorStop(1,'#eeb347');punti(0,0,s);
 return c
}
function versoInciso(ctx,riga,cx,y,quante,acceso){
 if(quante<=0)return;
 const testo=riga.toUpperCase(),c=rilievo(testo),x=int(cx-testo.length*PASSO_L/2),fatte=min(testo.length,quante);
 const intere=max(0,min(testo.length,Math.floor(quante-3)));
 ctx.imageSmoothingEnabled=true;
 const taglio=intere===testo.length?c.width:8+intere*30-2;
 if(intere)ctx.drawImage(c,0,0,taglio,60,x-4,y-4,taglio/2,30);
 for(let i=intere;i<fatte;i++){ // lettere che stanno uscendo dalla pietra
  const k=max(0,min(1,(quante-i)/3));
  ctx.globalAlpha=k;ctx.drawImage(c,6+i*30,0,30,60,x-1+i*PASSO_L,y-4+3*(1-k),15,30);
  ctx.fillStyle='#ffe9a8';for(let n=0;n<3;n++){const v=(1-k)*.4+caso(i*3+n)*.6;ctx.globalAlpha=(1-k)*.9;ctx.fillRect(x+i*PASSO_L+caso(i+n*7)*13,y+14+v*16,2,2)}
 }
 ctx.globalAlpha=1;
 if(acceso>0){ // le parole che contano brillano insieme al sole
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const m of testo.matchAll(PAROLE_LUCE)){
   const l=m[0].length*PASSO_L,a=x+m.index*PASSO_L;
   ctx.globalAlpha=acceso*(.45+.25*Math.sin(due/260));ctx.drawImage(c,6+m.index*30,0,l*2,60,a-1,y-4,l,30);
   alone(ctx,a+l/2,y+9,l*.62,'255,205,90',.35*acceso)
  }
  ctx.restore()
 }
 ctx.imageSmoothingEnabled=true
}
const VERSI_LEGGENDA=['The sun was once a bird, they say.','It left one golden feather, and flew away.','Jonny stole the map that shows the way.','At dawn he jumps. It ends today.'];
const SOSTA={1:[0,0,7600]}; // ms in piu' su una frase: qui la mappa, da guardare con calma
const DURATA={1:23400,2:12500,3:12500,4:12500,5:14800,6:13800};
const SCENETTA={
 1(ctx,t0,stato,frasi,tempi){ // la leggenda, poi Jonny si lancia dall'aereo. t = 1500 quando si butta, sull'ultima frase
  const t=t0-(tempi[3]-1350),k=fascia01(t,1900,4600),a=fascia01(t0,tempi[1]+500,tempi[2]),b=fascia01(t,-900,900);
  inquadra(ctx,tra(tra(tra(430,590,a),560,b),400,k),tra(tra(tra(200,330,a),120,b),300,k),tra(tra(tra(1.2,1.6,a),1.75,b),1,k));
  sfondoScena(ctx,1);
  cascata(ctx,t,90,106,300,446,22);cascata(ctx,t+500,710,732,252,456);cascata(ctx,t+900,576,588,240,300,0,10);cascata(ctx,t+300,243,250,256,312,0,7);cascata(ctx,t+700,192,197,252,308,0,6);
  for(let i=0;i<9;i++){const u=(t/6500+i/9)%1,l=8+22*u;ctx.globalAlpha=.5*(1-u)*min(1,u*6);ctx.fillStyle=i%2?'#8d8790':'#b3adb0';ctx.fillRect(int(152+62*u+5*Math.sin(u*9+i)-l/2),int(122-74*u-l/2),l,l)} // il vulcano fuma
  ctx.globalAlpha=1;
  LUCI.forEach(([x,y],i)=>{const a=onda(t,2+caso(i)*2,i*2);if(a>.1){ctx.globalAlpha=a*.8;ctx.fillStyle='#eaffff';const l=6+caso(i+5)*14;ctx.fillRect(int(x-l/2),y,l,2);ctx.fillRect(int(x-l/4+4),y+6,l/2,2)}});ctx.globalAlpha=1;
  leggenda(ctx,t0,tempi);
  pezzoScena(ctx,1,'aereino',0,-70+t*.012,8-t*.002);
  ctx.strokeStyle='#26323c';ctx.lineWidth=2;
  for(let i=0;i<5;i++){ // stormo
   const x=880-t*.045-i*17,y=165+abs(i-2)*8+onda(t,1,i)*3,a=onda(t,11,i)*4;
   ctx.beginPath();ctx.moveTo(x-6,y-a);ctx.lineTo(x,y);ctx.lineTo(x+6,y-a);ctx.stroke()
  }
  const ax=250-t*.062,ay=onda(t,1.7)*4;
  const aereo=()=>pezzoScena(ctx,1,'aereo',onda(t,1.1)*1.6,ax,ay);
  if(t>=2050)aereo();
  if(t>1500){
   // cade, apre il paracadute e scende dondolando. Il gruppo e' appeso al centro della vela (398,140).
   const u=fascia01(t,1500,5200),v=t<3000?0:min(1,1-Math.exp(-(t-3000)/170)*Math.cos((t-3000)/95)),x0=430+250-1500*.062,s=tra(.11,1,u),w=max(0,t-3000);
   const calma=fascia01(t,4300,6000),cade=min(1,(t-1500)/1500);
   // Lo strappo: la vela lo tira indietro e in su, il corpo continua in avanti.
   const X=tra(tra(x0,405,cade),510,1-Math.exp(-w/330))-112*fascia01(t,4300,6600)+onda(t,.8)*16*calma;
   const Y=84+130*cade*cade-86*fascia01(t,2990,3700)+12*fascia01(t,3900,6600)+onda(t,.55)*9*calma+max(0,t-9500)*.006;
   const a=(w?44*Math.exp(-w/800)*Math.sin(w/330+.35):0)+onda(t,1.25,.6)*3.2*calma;
   ctx.save();ctx.translate(X,Y);ctx.scale(s,s);ctx.rotate(a*RAD);ctx.translate(-398,-140);
   if(!v&&t>2450){ // la vela esce dallo zaino e si allunga dietro di lui
    const k=(t-2450)/550;ctx.save();ctx.translate(404,290);ctx.rotate((38+6*onda(t,17))*RAD);
    for(let i=0;i<22;i++){ // stoffa che sbatte nel vento, piu' larga in fondo
     const u=i/21,x=Math.sin(u*7-t/45)*28*u*k,l=(10+30*u)*k;
     ctx.fillStyle='#2c1c1a';ctx.fillRect(x-l/2-3,-(u*240+14)*k,l+6,15*k);ctx.fillStyle=i%4<2?'#a8794e':'#74503a';ctx.fillRect(x-l/2,-(u*240+14)*k,l,15*k)
    }
    ctx.restore()
   }
   if(v>.03){
    cordeVela(ctx,v);
    pezzoScena(ctx,1,'vela',0,0,0,v,.45+.55*v+.012*onda(t,5))
   }
   const g=onda(t,1.25,1.7)*7+(1-v)*onda(t,14)*20;
   ctx.translate(400,268);ctx.rotate(onda(t,1.25,1.2)*2*RAD+(1-v)*onda(t,6)*.35);ctx.translate(-400,-268);
   pezzoScena(ctx,1,'gamba2',g*.8+3*onda(t,2.1));pezzoScena(ctx,1,'gamba1',g*.7);pezzoScena(ctx,1,'corpo');
   ctx.restore()
  }
  if(t<2050)aereo(); // Jonny esce da dietro la fusoliera
  pezzoScena(ctx,1,'palma1',onda(t,1.3)*2.4+onda(t,2.9)*.7);pezzoScena(ctx,1,'palma4',onda(t,1.2,2)*2.2);
  pezzoScena(ctx,1,'palma2',onda(t,1.15,.8)*2.2+onda(t,2.6)*.6);pezzoScena(ctx,1,'palma3',onda(t,1,1.6)*1.7+onda(t,2.3)*.5);
  mappaSrotolata(ctx,t0,tempi,stato)
 },
 2(ctx,t){ // Jonny arriva alla capanna, di spalle: dentro c'e' qualcuno
  const z=tra(1.12,1,fascia01(t,0,6500));
  inquadra(ctx,400,420,z);sfondoScena(ctx,2);
  const forza=.72+.14*onda(t,13)+.1*onda(t,31),spenta=t>6500&&t<6900||t>7060&&t<7180; // la lampada trema, si spegne un attimo e passa un'ombra
  ctx.save();ctx.beginPath();for(const [x,y,l,h] of[[361,363,15,12],[379,364,13,10],[361,378,15,13],[379,378,13,13]])ctx.rect(x,y,l,h);ctx.clip();
  if(spenta){ctx.fillStyle='rgba(24,8,14,.86)';ctx.fillRect(355,355,45,45)}
  else{ctx.globalAlpha=.35*forza;ctx.fillStyle='#fff0a8';ctx.fillRect(355,355,45,45)}
  if(t>7300&&t<8900){const o=350+(t-7300)*.032;ctx.globalAlpha=.94;ctx.fillStyle='#1c0c12';ctx.beginPath();ctx.arc(o,370,7,0,7);ctx.fill();ctx.fillRect(o-10,376,20,24);ctx.fillRect(o-11,364,22,3)}
  ctx.restore();
  if(!spenta){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,376,376,74,'255,170,60',.34*forza);ctx.restore()}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#dfffe8'; // luce che filtra fra i tronchi
  for(let i=0;i<5;i++){ctx.globalAlpha=.05+.04*onda(t,.6+.2*caso(i),i*2);const x=[180,300,420,530,690][i];ctx.beginPath();ctx.moveTo(x,60);ctx.lineTo(x+26,60);ctx.lineTo(x-40,430);ctx.lineTo(x-120,430);ctx.fill()}ctx.restore();
  pezzoScena(ctx,2,'felce4',onda(t,1.2)*2.4);pezzoScena(ctx,2,'felce3',onda(t,1.05,1)*2);pezzoScena(ctx,2,'felce1',onda(t,1.1,2)*2);pezzoScena(ctx,2,'felce2',onda(t,1.2,.7)*1.8);pezzoScena(ctx,2,'fiore',onda(t,1.1,1.5)*2.4);
  // Cammina verso la casa: entra dal basso, vicino a noi, e rimpicciolisce a ogni passo.
  const p=min(1,max(0,(t-300)/5000)),q=1-(1-p)**1.5,w=p<1?min(1,(1-p)*9):0,f=p*7.5*Math.PI,s=Math.sin(f),k=tra(2.05,1,q),X=tra(-90,0,q),Y=tra(430,0,q);
  const r=(1-w)*(.8+.8*onda(t,2.2)),su=5*abs(Math.cos(f))*w+r,ondeggia=2.2*s*w,visto=fascia01(t,8300,8550);
  ctx.save();ctx.translate(410+X,580+Y);ctx.scale(k,k);ctx.translate(-410,-580);
  ctx.fillStyle='rgba(12,6,10,.42)';ctx.beginPath();ctx.ellipse(412,577,58,7,0,0,7);ctx.fill();
  const passoS=max(0,s)*w,passoD=max(0,-s)*w; // il piede che si alza accorcia la gamba, l'altro regge
  pezzoScena(ctx,2,'gamba_s',0,3*passoS,-3-su*.5-7*passoS,1,1-.13*passoS+su*.004);
  pezzoScena(ctx,2,'gamba_d',0,-3*passoD,-3-su*.5-7*passoD,1,1-.13*passoD+su*.004);
  ctx.translate(410,470);ctx.rotate(ondeggia*.6*RAD);ctx.translate(-410,-470-su);
  pezzoScena(ctx,2,'braccio_s',-2*w+3*s*w,0,-3*passoD,1,1-.08*passoD);
  pezzoScena(ctx,2,'braccio_d',2*w+3*s*w+(1-w)*(onda(t,1.2)*1.4)-9*visto,0,-3*passoS,1,1-.08*passoS);
  pezzoScena(ctx,2,'busto');
  pezzoScena(ctx,2,'testa',-ondeggia*.8+(1-w)*(onda(t,.9)*1.6-7*visto),0,-2*visto);
  ctx.restore();
  if(p<1&&p>0&&abs(s)<.25){ctx.fillStyle='#d9c49a';for(let i=0;i<6;i++)ctx.fillRect(int(410+X+(caso(i+Math.floor(f))-.5)*110*k),int(576+Y-caso(i)*12*k),4,4)}
  if(t>8300&&t<10200){const y=330-26*min(1,(t-8300)/140);ctx.fillStyle='#26122c';ctx.fillRect(404,y-36,18,30);ctx.fillRect(404,y-4,18,16);ctx.fillStyle='#ffe45c';ctx.fillRect(408,y-32,10,22);ctx.fillRect(408,y,10,8);ctx.fillStyle='#ff8a2a';ctx.fillRect(408,y-16,10,6)}
  pezzoScena(ctx,2,'felce5',onda(t,1.15,2.2)*2.2);
  foglieCadenti(ctx,6,560)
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
  const ab=38*alza-gira+onda(t,1.9,.5)*1.2,cs=Math.cos(ab*RAD),sn=Math.sin(ab*RAD),bx=360-318,by=97-240,mx=318+bx*cs-by*sn,my=240-su+bx*sn+by*cs;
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
 5(ctx,t,st,frasi,tempi){ // il portone dorato: camera ferma, l'indovinello affiora dalla lastra
  ctx.drawImage(images['portone.png'].img,0,0,800,600);
  const fineTesto=tempi.at(-1)+frasi.at(-1).length*tempi.passo.at(-1),acceso=fascia01(t,fineTesto+200,fineTesto+1300);
  const simboli=[[165,118,'90,190,255'],[425,60,'255,200,90'],[685,118,'90,190,255']];
  ctx.save();ctx.globalCompositeOperation='lighter';
  simboli.forEach(([x,y,tinta],i)=>{ // si accendono mentre si legge il terzo verso
   const da=tempi[2]+i*330,k=fascia01(t,da,da+350),lampo=t>da&&t<da+500?1-(t-da)/500:0;
   if(k)alone(ctx,x,y,58+40*lampo,tinta,.55*k+.15*onda(t,3,x)*k+.4*lampo)
  });
  alone(ctx,425,234,96+70*acceso+5*onda(t,2.6),'255,205,90',.32+.1*onda(t,2.6)+.45*acceso);
  if(acceso>0)for(let i=0;i<14;i++){ // raggi dal sole del portone
   ctx.save();ctx.translate(425,234);ctx.rotate(i*Math.PI/7+t/2600);ctx.globalAlpha=acceso*(i%2?.07:.13);ctx.fillStyle='#ffd870';
   ctx.beginPath();ctx.moveTo(56,-3);ctx.lineTo(520,-28);ctx.lineTo(520,28);ctx.lineTo(56,3);ctx.fill();ctx.restore()
  }
  [[67,415],[775,415]].forEach(([x,y],i)=>alone(ctx,x,y,95+8*onda(t,9,i),'255,150,50',.42+.1*onda(t,13,i*2)+.06*onda(t,29,i)));
  ctx.restore();
  [[67,428],[775,428]].forEach(([x,y],i)=>fiamma(ctx,t,x,y,1,i*20));
  frasi.forEach((f,i)=>{
   if(t<tempi[i])return;
   if(st.verso!==i&&(st.verso??-1)<i){st.verso=i;suono('incisione',.5)}
   let resto=(t-tempi[i])/tempi.passo[i];
   spezza(f,22).forEach((r,j)=>{versoInciso(ctx,r,425,300+(i*2+j)*24,resto,acceso);resto-=r.length+1})
  });
  if(acceso>0&&!st.sole){st.sole=true;suono('sole',.55)}
  for(let i=0;i<20;i++){const u=(t/5200+caso(i))%1;ctx.globalAlpha=.7*Math.sin(u*Math.PI);ctx.fillStyle='#ffe08a';ctx.fillRect(130+caso(i+3)*560+14*onda(t,1,i),560-u*420,2,2)}
  ctx.globalAlpha=1;
  const r=onda(t,1.8),su=1.1*r,alza=fascia01(t,1500,2300)*(1-fascia01(t,fineTesto,fineTesto+600)),X=-274,Y=10;
  ctx.fillStyle='rgba(12,6,10,.5)';ctx.beginPath();ctx.ellipse(420+X,572+Y,62,9,0,0,7);ctx.fill();
  pezzoScena(ctx,5,'corpo',0,X,Y,1,1+.005*r);
  pezzoScena(ctx,5,'braccio',onda(t,1.5)*2.2-13*alza,X,Y-su);
  pezzoScena(ctx,5,'testa',onda(t,.9)*1.8+7*fascia01(t,900,1400)-3*acceso,X,Y-su-2*acceso)
 }
};
// Duskar si risveglia dal buio, spegne il sole nel suo vortice, ride; Jonny gli cammina incontro.
SCENETTA[6]=(ctx,t,stato)=>{
 const largo=fascia01(t,700,3300),fine=fascia01(t,8600,11500),ride=t>1700&&t<4200||t>10300,riso=ride?max(0,Math.sin(t/62))*9:1.5+1.5*Math.sin(t/500);
 inquadra(ctx,372+6*onda(t,.7),tra(tra(240,300,largo),330,fine),tra(tra(3.1,1.03,largo),1.12,fine));
 sfondoScena(ctx,6);
 // Il vortice gira: braci in orbita sull'ellisse, dietro di lui.
 for(let i=0;i<70;i++){
  const giro=i%2,a=t/1000*(giro?1.5:.95)+caso(i)*6.283,r=(giro?.55:1)*(.93+.14*caso(i+9)),x=372+Math.cos(a)*355*r,y=112+Math.sin(a)*86*r,l=3+caso(i+4)*5;
  ctx.globalAlpha=.45+.55*caso(i+20);ctx.fillStyle=i%3?'#ff7a2a':'#ffd27a';ctx.fillRect(x-l,y-l/2,l*2.4,l)
 }
 ctx.globalAlpha=1;
 const sole=1-fascia01(t,4300,7300); // l'ultimo sole, risucchiato
 if(sole>.02){
  const a=(1-sole)*9,r=120*(1-sole),x=372+Math.cos(a)*r*1.6*sole,y=66+Math.sin(a)*r*.5*sole;
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,150*sole,'255,190,70',.7);alone(ctx,x,y,60*sole,'255,250,220',1);ctx.restore()
 }
 for(let i=1;i<6;i++)pezzoScena(ctx,6,'f'+i,9*onda(t,1.6,i*2),7*onda(t,.8,i),11*onda(t,1.15,i*1.7),1,1+.07*onda(t,6,i));
 pezzoScena(ctx,6,'corpo',0,0,0,1+.006*onda(t,1.9),1+.014*onda(t,1.9));
 chiomaDuskar(ctx,t,.9);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22+.12*onda(t,9);chiomaDuskar(ctx,t+400,1.3);ctx.restore();
 const su=1.6*onda(t,1.9)-(ride?2*Math.sin(t/62):0);
 ctx.fillStyle='#4a0610';ctx.beginPath();ctx.moveTo(322,252+su);ctx.lineTo(422,252+su);ctx.lineTo(400,292+su+riso);ctx.lineTo(346,292+su+riso);ctx.fill();
 pezzoScena(ctx,6,'mascella',0,0,su+riso);pezzoScena(ctx,6,'viso',0,0,su);
 const acceso=fascia01(t,350,1100)*(.55+.2*onda(t,5)+(ride?.3:0));
 ctx.save();ctx.globalCompositeOperation='lighter';for(const x of[342,400]){alone(ctx,x,223+su,30,'255,60,20',acceso);alone(ctx,x,223+su,12,'255,240,200',acceso)}ctx.restore();
 for(let i=0;i<12;i++)fuochino(ctx,t+i*130,i*74,598,1.5+.6*caso(i),i*12);
 for(let i=0;i<30;i++){const u=(t/1000*(.12+.12*caso(i))+caso(i+5))%1;ctx.globalAlpha=1-u;ctx.fillStyle=i%2?'#ffb04a':'#ff5a2a';ctx.fillRect(caso(i+8)*800+26*Math.sin(u*9+i),600-u*560,3,3)}
 ctx.globalAlpha=1;
 if(t>7700){ // Jonny, controluce, avanza sul ciglio e si pianta con le mani ai fianchi
  const k=(t-7700)/2700,x=tra(-120,178,min(1,k)),fermo=k>=1,q=t-10400;
  ctx.fillStyle='#0c060e';ctx.beginPath();ctx.moveTo(-60,640);ctx.lineTo(-60,508);for(let i=0;i<=9;i++)ctx.lineTo(-20+i*34,508+(i%2?3:0)+(i>7?(i-7)*22:0));ctx.lineTo(330,640);ctx.fill();
  for(let i=0;i<34;i++){ctx.fillStyle=i%3?'#1d0f1c':'#2c1422';ctx.fillRect(int(caso(i)*270-20),int(518+caso(i+50)*70),10+int(caso(i+9)*26),5)}
  ctx.fillStyle='#e8622a';for(let i=0;i<8;i++)ctx.fillRect(-20+i*34,507+(i%2?3:0),30,2);
  ctx.save();ctx.translate(x,372);ctx.scale(1.42,1.42);
  const passi=ANIM.serie.corsa[1];
  if(!fermo)fotogramma('corsa',Math.floor(t/75)%passi,ctx,0,0);else if(q<170)fotogramma('atterra',1,ctx,0,0);else fotogramma('fianchi',Math.floor(q/210)%8,ctx,0,0); // mani ai fianchi: ora ti sfido
  ctx.restore();
 }
 if(!stato.risata&&t>1700){stato.risata=true;suono('duskar_risata',.8)}
 if(!stato.sole&&t>4300){stato.sole=true;suono('voragine',.4)}
 if(!stato.risata2&&t>10900){stato.risata2=true;suono('duskar_risata',.7)}
 if(t<1300){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(0,0,0,'+.75*(1-fascia01(t,500,1300))+')';ctx.fillRect(0,0,800,600)}
};
function chiomaDuskar(ctx,t,forza){ // a strisce: piu' lontano dal viso, piu' ondeggia
 const [x,y,w,h,px,py,X,Y]=SCENETTE[6].chioma,sx=X-px,alto=Y-py,img=images['scenetta_6.png'].img;
 for(let r=0;r<h;r+=5){
  const l=min(5,h-r),k=min(1,abs(alto+r-240)/170+.12)*forza;
  ctx.drawImage(img,x,y+r,w,l,sx+Math.sin(t/210+r/21)*6*k,alto+r+Math.sin(t/160+r/30)*2*k,w,l+.6)
 }
}
