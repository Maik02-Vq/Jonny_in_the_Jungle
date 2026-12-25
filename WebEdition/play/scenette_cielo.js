'use strict';
// ---- Scenette 12-15: il ponte dopo la vittoria, il deltaplano riparato, Karu e le piume, il portale
// Stessi pezzi e stessa regia di scenette.js (ritagli in scenette.py).
Object.assign(DURATA,{12:13200,13:14600,14:14200,15:15200});

// Palpebre chiuse per un attimo: rettangoli x,y,larghezza,altezza sopra agli occhi.
function batti(ctx,occhi,tinta){
 for(const [x,y,l,h] of occhi){ctx.fillStyle=tinta;ctx.fillRect(x,y,l,h);ctx.fillStyle='#3a1a16';ctx.fillRect(x+1,y+h-4,l-2,2)}
}
// Testa di Jonny con foulard al vento: guarda = gradi, su = quanto lo alza il respiro.
function testaJonny(ctx,n,t,guarda,su,occhi,tinta,vento=1){
 const [,,,,,,X,Y]=SCENETTE[n].testa;
 pezzoScena(ctx,n,'nodo',(8*onda(t,2.3)+5*onda(t,5.3,1))*vento,0,-su,1+.1*onda(t,3.1)*vento,1);
 ctx.save();ctx.translate(X,Y-su);ctx.rotate(guarda*RAD);ctx.translate(-X,-Y);
 pezzoScena(ctx,n,'testa');
 if(occhi&&t%3300<130)batti(ctx,occhi,tinta);
 ctx.restore()
}
// Sbuffi di fumo a quadretti: da = nascita, dir = gradi verso cui parte.
function sbuffo(ctx,t,da,x,y,dir,forza=1,seme=0){
 const u=(t-da)/1500;if(u<0||u>1)return;
 for(let i=0;i<11;i++){
  const v=min(1,u*(1+.5*caso(i+seme))),a=(dir+(caso(i+seme+4)-.5)*50)*RAD,s=(24+74*caso(i+seme+8))*forza*(1-(1-v)**2.4),l=Math.round((7+17*caso(i+seme+2))*(.5+v)*forza/2)*2;
  ctx.globalAlpha=.85*(1-v);ctx.fillStyle=v<.35?'#4a4450':v<.65?'#7f7a80':'#b9b4b0';
  ctx.fillRect(Math.round((x+Math.cos(a)*s-l/2)/2)*2,Math.round((y+Math.sin(a)*s-34*v*v*forza-l/2)/2)*2,l,l)
 }
 ctx.globalAlpha=1
}
function scintille(ctx,t,da,x,y,n=12,seme=0){
 const u=(t-da)/520;if(u<0||u>1)return;
 for(let i=0;i<n;i++){const a=caso(i+seme)*6.283,s=(20+58*caso(i+seme+9))*u;ctx.globalAlpha=1-u;ctx.fillStyle=i%3?'#ffd76a':'#fffbe0';ctx.fillRect(int(x+Math.cos(a)*s),int(y+Math.sin(a)*s*.8+70*u*u),4,4)}
 ctx.globalAlpha=1
}
function raggiObliqui(ctx,t,x0,n,passo,storta,fondo,tinta='255,246,190'){
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createLinearGradient(0,0,0,fondo);g.addColorStop(0,'rgba('+tinta+',1)');g.addColorStop(1,'rgba('+tinta+',0)');ctx.fillStyle=g;
 for(let i=0;i<n;i++){ctx.globalAlpha=.09+.06*onda(t,.7+.2*caso(i),i*1.9);const x=x0+i*passo,l=14+caso(i)*22;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+l,0);ctx.lineTo(x+l*2.2+storta,fondo);ctx.lineTo(x+storta-10,fondo);ctx.fill()}
 ctx.restore()
}

// Il guerriero e' a terra: gli si spengono gli occhi, lo spirito delle foglie torna alla giungla; Jonny resta sul ponte con la frusta.
SCENETTA[12]=(ctx,t,st)=>{
 const su=fascia01(t,3300,5300),largo=fascia01(t,8000,10800);
 inquadra(ctx,tra(tra(405,432,su),400,largo),tra(tra(452,222,su),300,largo),tra(tra(2.2,1.9,su),1,largo));
 sfondoScena(ctx,12);
 raggiObliqui(ctx,t,330,5,52,-70,430);
 [[1,0],[2,1],[3,2],[4,3],[5,4],[6,5]].forEach(([n,f])=>pezzoScena(ctx,12,'foglia'+n,3.2*onda(t,1.5,f*1.3)+1.4*onda(t,3.7,f)));
 const vivo=(1-fascia01(t,1200,3000))*(.65+.35*onda(t,15)); // due braci che si spengono
 if(vivo>.01){
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,388,452,22,'255,110,30',.8*vivo);alone(ctx,421,443,24,'255,110,30',.8*vivo);ctx.restore();
  ctx.globalAlpha=vivo;ctx.fillStyle='#ffd76a';ctx.fillRect(384,449,8,6);ctx.fillRect(417,440,8,6);ctx.globalAlpha=1
 }
 for(let i=0;i<2;i++)for(let k=0;k<5;k++){const u=((t-2300)/2200-k*.12);if(u<=0||u>=1)continue;const l=3+7*u;ctx.globalAlpha=.4*(1-u);ctx.fillStyle='#e8e4dc';ctx.fillRect((i?421:388)+7*Math.sin(u*7+k+i)-l/2,(i?440:449)-70*u-l/2,l,l)}
 ctx.globalAlpha=1;
 const spirito=fascia01(t,2400,4200); // lucine verdi che salgono in spirale verso la luce
 if(spirito>0){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<30;i++){
   const u=((t-2400)/6400*(.7+.5*caso(i))+caso(i+3))%1,x=tra(360+caso(i+6)*190,425,u*u)+(26-18*u)*Math.sin(u*11+i),y=tra(480,60,u);
   if(u>(t-2400)/2600)continue;
   const l=2*Math.round(1+2.4*(1-u));ctx.globalAlpha=spirito*Math.sin(u*Math.PI)*.95;alone(ctx,x,y,13,'150,255,120',.35*ctx.globalAlpha);ctx.fillStyle=i%3?'#c8ff9a':'#fffbd0';ctx.fillRect(x-l/2,y-l/2,l,l)
  }
  ctx.restore()
 }
 const r=onda(t,1.8),alza=1.1*r+1.1;
 pezzoScena(ctx,12,'frusta',3*onda(t,1.7)+7*Math.sin(max(0,t-6100)/150)*Math.exp(-max(0,t-6100)/700)*(t>6100),0,-alza*.4);
 const giu=5*fascia01(t,5000,5800)-9*fascia01(t,6500,7300); // guarda il guerriero, poi rialza la testa
 pezzoScena(ctx,12,'nodo',9*onda(t,2.4),0,-alza*.6);
 pezzoScena(ctx,12,'testa',onda(t,.9)*1.1+giu,0,-alza);
 foglieCadenti(ctx,9,560);
 if(volta2(st,'spento',t>1300))suono('guerriero_grido',.22);
 if(volta2(st,'spirito',t>2700))suono('reliquia_appare',.35);
 if(volta2(st,'frusta',t>6100))suono('corda',.3)
};

// Il deltaplano: Jonny stringe l'ultimo bullone, il motore tossisce tre volte, poi l'elica parte davvero.
const COLPI_M=[3900,5000,6000],PARTE_M=7000;
function angoloElica(t){
 let a=t*.42; // gira gia' al minimo: l'ha accesa Jonny con la frusta
 for(const c of COLPI_M)if(t>c){const u=min(1,(t-c)/620);a+=170*(1-(1-u)**3)} // a ogni colpo di tosse prende un po' di spinta
 if(t>PARTE_M){const s=(t-PARTE_M)/1000;a+=s<2?260*s*s:1040+1040*(s-2)}
 return a
}
SCENETTA[13]=(ctx,t,st)=>{
 const mot=fascia01(t,2800,3900),largo=fascia01(t,7600,10200),gira=fascia01(t,PARTE_M,PARTE_M+1900),trema=gira*1.4*Math.sin(t/19);
 inquadra(ctx,tra(tra(300,500,mot),400,largo),tra(tra(320,270,mot),300,largo)+trema*.6,tra(tra(1.75,1.5,mot),1,largo));
 sfondoScena(ctx,13);
 pezzoScena(ctx,13,'nuvola',0,-18+t*.0042,0);pezzoScena(ctx,13,'nuvola2',0,-10+t*.003,0);
 const vento=1+2.2*gira;
 pezzoScena(ctx,13,'liana1',2.6*onda(t,1.2)*vento+5*gira,0,0,1,1);pezzoScena(ctx,13,'foglie',5*onda(t,1.4,1)*vento-4*gira);
 pezzoScena(ctx,13,'liana2',2.4*onda(t,1.1,2)*vento-5*gira);pezzoScena(ctx,13,'liana3',2.6*onda(t,1.3,.6)*vento-5*gira);
 // Motore: bagliore, fumo dallo scarico, scintille.
 const caldo=max(...COLPI_M.map(c=>t>c?Math.exp(-(t-c)/420):0),gira*(.6+.2*onda(t,34)));
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,474,396,52,'255,150,50',.75*caldo);alone(ctx,520,430,80,'255,110,30',.45*caldo);ctx.restore();
 COLPI_M.forEach((c,i)=>{sbuffo(ctx,t,c,584,382,-35,1+.35*i,i*20);sbuffo(ctx,t,c+90,456,452,200,.6+.25*i,i*20+7);scintille(ctx,t,c,486,398,14,i*9)});
 if(t>PARTE_M)for(let i=0;i<5;i++)sbuffo(ctx,t,PARTE_M+Math.floor((t-PARTE_M-i*300)/1500)*1500+i*300,586,380,-18,1-.4*fascia01(t,9500,12000),i*13);
 // Elica: ferma, a scatti, poi un disco che luccica.
 const a=angoloElica(t),veloce=fascia01(t,PARTE_M+700,PARTE_M+2000);
 if(veloce>0){
  ctx.save();ctx.translate(469,211);ctx.rotate(-41*RAD);
  for(const [q,o,c] of[[1,.2,'#ffcf8a'],[.93,.16,'#d9822e'],[.6,.14,'#8a4a1c']]){ctx.globalAlpha=o*veloce;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,0,166*q,166*q,0,0,7);ctx.fill()}
  ctx.strokeStyle='#ffe6b0';ctx.lineWidth=2;ctx.globalAlpha=.55*veloce;ctx.beginPath();ctx.ellipse(0,0,165,165,0,0,7);ctx.stroke();ctx.restore()
 }
 for(let i=0;i<(veloce>.3?5:1);i++){ctx.globalAlpha=i?(.34-.05*i)*veloce:1-.45*veloce;pezzoScena(ctx,13,'elica',a-i*24)}
 ctx.globalAlpha=1;
 if(gira>0){ // aria spinta verso sinistra: foglie e strisce
  for(let i=0;i<20;i++){const v=.7+.7*caso(i),u=(t/1000*v+caso(i+4))%1,x=430-u*520,y=130+caso(i+8)*330+20*Math.sin(u*8+i);ctx.globalAlpha=gira*Math.sin(u*Math.PI)*(i%2?.9:.4);
   if(i%2){ctx.fillStyle=i%4>1?'#8fdc3a':'#3f9a2a';ctx.fillRect(int(x),int(y),5+int(4*abs(Math.sin(t/70+i))),5)}else{ctx.fillStyle='#ffffff';ctx.fillRect(int(x),int(y),50+int(50*caso(i+2)),2)}}
  ctx.globalAlpha=1
 }
 // Jonny: stringe con la chiave, guarda il motore tossire, poi alza il pugno.
 const r=onda(t,1.8),su=1.2*r+1.2,stringe=t<3000?6*Math.sin(t/170)*(Math.sin(t/900)>-.3):0,sussulto=COLPI_M.reduce((s,c)=>s+(t>c?-5*Math.exp(-(t-c)/220):0),0),festa=fascia01(t,PARTE_M+1500,PARTE_M+2100);
 pezzoScena(ctx,13,'braccio',onda(t,1.5)*1.4+stringe+sussulto*1.5-13*festa+3*festa*onda(t,9),0,-su*.6);
 if(t<3000&&Math.sin(t/900)>-.3)scintille(ctx,t%534,0,412,306,5,Math.floor(t/534)*5);
 testaJonny(ctx,13,t,onda(t,.9)*1.1+sussulto+2.4*mot-4*festa,su,[[268,281,18,12],[300,283,12,12]],'#fbdd97',vento);
 if(volta2(st,'chiave',t>500))suono('legno_incastro',.3);
 COLPI_M.forEach((c,i)=>{if(volta2(st,'colpo'+i,t>c)){suono('masso',.25+.08*i);suono('fendente',.25)}});
 if(volta2(st,'parte',t>PARTE_M))suono('eruzione',.35);
 if(volta2(st,'festa',t>PARTE_M+1600))suono('reliquia_appare',.4)
};

// Karu parla delle piume: Jonny ascolta, le piume si accendono e girano, l'isola sale e scende.
const PIUME_K=[['blu',472,170,'90,190,255'],['gialla',528,140,'255,220,90'],['rossa',533,220,'255,110,60'],['arancio',478,246,'255,190,70']];
SCENETTA[14]=(ctx,t,st)=>{
 const a=fascia01(t,2600,4100),b=fascia01(t,6000,7600),largo=fascia01(t,9400,12000);
 inquadra(ctx,tra(tra(tra(280,480,a),690,b),400,largo),tra(tra(tra(270,205,a),215,b),300,largo),tra(tra(tra(1.8,1.75,a),1.7,b),1,largo));
 sfondoScena(ctx,14);
 pezzoScena(ctx,14,'nuvola',0,-14+t*.0036,0);pezzoScena(ctx,14,'nuvola2',0,-8+t*.0024,0);
 [['isola0',5,0],['isola1',6,1],['isola3',4,2.4],['isola2',7,3.5]].forEach(([n,h,f])=>pezzoScena(ctx,14,n,0,0,h*onda(t,.75,f)));
 const luce=fascia01(t,3300,4600),giro=fascia01(t,4300,6200);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,505,192,120+8*onda(t,2),'255,240,170',.35*luce);if(luce>0)raggiera(ctx,505,192,t,.06*luce,'#fff0b0',12,30,190);ctx.restore();
 PIUME_K.forEach(([n,x,y,tinta],i)=>{ // dondolano, poi danzano piano attorno al centro
  const g=giro*18*onda(t,.7)*RAD,ox=x-505,oy=y-192,X=ox*Math.cos(g)-oy*Math.sin(g)-ox,Y=ox*Math.sin(g)+oy*Math.cos(g)-oy+6*onda(t,1.2,i*1.6);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+X,y+Y,46+5*onda(t,2.4,i),tinta,.3+.35*luce);ctx.restore();
  pezzoScena(ctx,14,n,7*onda(t,1.1,i*1.9)+giro*18*onda(t,.7),X,Y,1+.03*onda(t,2,i),1)
 });
 for(let i=0;i<22;i++){const v=onda(t,1.8+caso(i)*2,i*2.1);if(v<=0)continue;ctx.globalAlpha=v*(.35+.65*luce);ctx.fillStyle=i%2?'#fff6c0':'#ffe27a';const l=i%3?3:5;ctx.fillRect(int(505+(caso(i+3)-.5)*190),int(192+(caso(i+7)-.5)*210),l,l)}
 ctx.globalAlpha=1;
 const iy=5*onda(t,.9),parla=t>7300&&t<9800?3*Math.sin((t-7300)/260):0,occhi=fascia01(t,7000,7700)*(.75+.25*onda(t,3.4));
 ctx.save();ctx.translate(0,iy);pezzoScena(ctx,14,'isola');
 const [,,,,,,X,Y]=SCENETTE[14].maschera;
 ctx.translate(X,Y);ctx.rotate((onda(t,.9)*.8+parla*.7)*RAD);ctx.translate(-X,-Y);pezzoScena(ctx,14,'maschera');
 if(occhi>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,701,120,13,'255,200,60',.8*occhi);alone(ctx,733,121,15,'255,200,60',.85*occhi);ctx.restore();ctx.globalAlpha=occhi;ctx.fillStyle='#fff3a0';ctx.fillRect(698,118,6,6);ctx.fillRect(730,118,8,8);ctx.globalAlpha=1}
 ctx.restore();
 pezzoScena(ctx,14,'tetto',1.6*onda(t,1.1));
 const r=onda(t,1.7),su=1.3*r+1.3;
 testaJonny(ctx,14,t,onda(t,.8)*.9-3.2*fascia01(t,1300,2200)+2.4*fascia01(t,9800,10800),su,[[283,219,20,16],[319,221,16,16]],'#fdbf77');
 pezzoScena(ctx,14,'felce1',2.2*onda(t,1.1));pezzoScena(ctx,14,'felce2',2.4*onda(t,1.2,1));
 foglieCadenti(ctx,5,560);
 if(volta2(st,'piume',t>3400))suono('reliquia_appare',.4);
 if(volta2(st,'karu',t>7100))suono('incisione',.4)
};

// Il portale: la piuma dei tre colori scende verso la mano di Jonny mentre Karu si allontana nella luce.
const PORTALE=[633,235,128,202];
SCENETTA[15]=(ctx,t,st)=>{
 const a=fascia01(t,3200,5200),largo=fascia01(t,8400,11200),[cx,cy,rx,ry]=PORTALE;
 inquadra(ctx,tra(tra(632,360,a),400,largo),tra(tra(230,310,a),300,largo),tra(tra(1.6,1.6,a),1,largo));
 sfondoScena(ctx,15);
 pezzoScena(ctx,15,'nuvola',0,-10+t*.003,0);pezzoScena(ctx,15,'isoletta',0,0,5*onda(t,.8));pezzoScena(ctx,15,'liana',2.4*onda(t,1.2));
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<46;i++){ // vortice dentro al portale
  const v=t/1000*(.5+.5*caso(i))+caso(i)*6.283,q=.25+.68*caso(i+5);ctx.globalAlpha=.22+.25*caso(i+9);ctx.fillStyle=i%3?'#ffe27a':'#fffbe0';const x=cx+Math.cos(v)*rx*.86*q,y=cy+Math.sin(v)*ry*.9*q;ctx.fillRect(int(x),int(y),8+int(14*caso(i+2)),2)
 }
 alone(ctx,cx,cy,250+12*onda(t,1.3),'255,190,60',.26+.07*onda(t,2.1));ctx.restore();
 ctx.globalAlpha=1;
 const iy=5*onda(t,.85),occhi=.7+.3*onda(t,3);
 ctx.save();ctx.translate(0,iy);pezzoScena(ctx,15,'isola');
 const [,,,,,,X,Y]=SCENETTE[15].maschera;
 ctx.translate(X,Y);ctx.rotate((onda(t,.8)*1.1+4*fascia01(t,1200,1900)*(1-fascia01(t,2300,3000)))*RAD);ctx.translate(-X,-Y);pezzoScena(ctx,15,'maschera'); // un cenno d'addio
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,611,150,16,'255,240,130',.8*occhi);alone(ctx,640,150,16,'255,240,130',.8*occhi);ctx.restore();ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<70;i++){ // braci che corrono sul bordo e si staccano
  const v=t/1000*(.7+.5*caso(i))*(i%5?1:-1)+caso(i)*6.283,f=(t/1700+caso(i+6))%1,q=1.02+.34*f*caso(i+3);ctx.globalAlpha=(1-f)*.95;ctx.fillStyle=i%3?'#ffc23a':'#fff6c0';const l=2*Math.round(1+2*caso(i+1));
  ctx.fillRect(int(cx+Math.cos(v)*rx*q),int(cy+Math.sin(v)*ry*q),l,l)
 }
 if(t%900<150){ // saette sottili lungo l'anello
  const n=Math.floor(t/900),v0=caso(n)*6.283;ctx.globalAlpha=.9;ctx.strokeStyle='#fffbe0';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<9;i++){const v=v0+i*.13,q=.9+.08*(caso(n*9+i)-.5);ctx.lineTo(cx+Math.cos(v)*rx*q,cy+Math.sin(v)*ry*q)}ctx.stroke()
 }
 ctx.globalAlpha=.10+.07*onda(t,1.9);ctx.fillStyle='#ffd23a';ctx.beginPath();ctx.moveTo(498,236);ctx.lineTo(498,286);ctx.lineTo(330,440);ctx.lineTo(310,390);ctx.fill();ctx.restore();ctx.globalAlpha=1;
 // La piuma esce dal portale e scende a foglia morta.
 const u=fascia01(t,4300,8400),px=tra(120,0,u)+(1-u)*46*Math.sin(t/420),py=tra(-190,0,u)+7*onda(t,1.2)*u,vis=fascia01(t,4300,4800);
 if(vis>0){
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,457+px,404+py,82+7*onda(t,2),'255,225,120',.6*vis);if(u>.9)raggiera(ctx,457+px,404+py,t,.12*fascia01(t,8300,9300),'#ffe9a0',12,34,150);ctx.restore();
  ctx.globalAlpha=vis;pezzoScena(ctx,15,'piuma',(1-u)*30*Math.sin(t/420+1)+5*onda(t,1),px,py);ctx.globalAlpha=1;
  for(let i=0;i<10;i++){const k=(t/1100+caso(i))%1;ctx.globalAlpha=vis*(1-k);ctx.fillStyle=['#ff8a3a','#ffe27a','#7fd0ff','#a7e05a'][i%4];ctx.fillRect(int(457+px+(caso(i+4)-.5)*70),int(420+py-20+70*k),4,4)}
  ctx.globalAlpha=1
 }
 pezzoScena(ctx,15,'tetto',1.6*onda(t,1.1));
 const r=onda(t,1.8),su=1.2*r+1.2,tende=fascia01(t,5600,7600);
 pezzoScena(ctx,15,'braccio',onda(t,1.5)*1.5-9+9*tende+2*Math.sin(t/300)*(1-tende),-4+4*tende,-su*.7);
 testaJonny(ctx,15,t,onda(t,.9)*1.1-4*(1-fascia01(t,5200,7600))+3*fascia01(t,7600,8600),su,[[288,232,16,12],[316,234,10,13]],'#fdc47a');
 pezzoScena(ctx,15,'pianta1',1.7*onda(t,1));pezzoScena(ctx,15,'pianta2',1.6*onda(t,1.1,1));pezzoScena(ctx,15,'felce',2*onda(t,1.2,2));
 foglieCadenti(ctx,5,560);
 if(volta2(st,'portale',t>300))suono('voragine',.3);
 if(volta2(st,'piuma',t>4400))suono('reliquia_appare',.45);
 if(volta2(st,'dono',t>8400))suono('abbraccio',.45)
};
