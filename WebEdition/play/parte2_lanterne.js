'use strict';
// ---- Parte 2, scenetta 16: le lanterne della festa rivelano la citta' al Capitano ----------------------------
// Fra il belvedere e l'attacco (cittaP2). Quattro disegni, uno per verso; pezzi e sfondi da p2_lanterne.py.
// Segue i versi: il disegno cambia poco prima che il narratore attacchi il suo.
const VERSI_LANTERNE=['The lanterns rise, the people sing,','And Jonny rests beneath a wing.','Her spies are gone, her eyes are blind,','But golden lights are easy to find.'];
DURATA[16]=14100;
const PASSA_L=500,PRIMA_L=480; // la dissolvenza fra due disegni, e quanto prima del verso comincia
// Jonny seduto col costume dell'albatros (p2_spalle.py): le piume le ha avute poco prima
if(PARTE2)files['p2_spalle.png']??='p2_spalle.webp';
const SPALLE_L={"corpo": [0, 0, 200, 146, 90, 148, 280, 424], "testa": [202, 0, 156, 128, 84, 120, 284, 294]};
function pezzoL(ctx,nome,a=0,dx=0,dy=0,k=1,foglio='lanterne_pezzi',dati=LANTERNE_D){
 const [x,y,l,h,px,py,X,Y]=dati[nome];
 ctx.save();ctx.translate(X+dx,Y+dy);ctx.rotate(a*RAD);ctx.scale(k,k);ctx.drawImage(disP2(foglio),x,y,l,h,-px,-py,l,h);ctx.restore()
}
function luceL(ctx,punti,tinta,forza){ // finestre e lampade che tremano
 ctx.save();ctx.globalCompositeOperation='lighter';punti.forEach(([x,y,r],i)=>alone(ctx,x,y,r,tinta,forza*(.7+.18*onda(due,7,i*2)+.12*onda(due,17,i))));ctx.restore()
}
function lanternaL(ctx,x,y,l,dondola=0,alfa=1){ // l = larghezza a schermo
 const nome=l>22?'lanterna0':l>13?'lanterna1':'lanterna2',[X,Y,w,h,px,py]=LANTERNE_D[nome],k=l/w;
 ctx.save();ctx.globalAlpha=alfa;ctx.globalCompositeOperation='lighter';alone(ctx,x,y,l*1.7,'255,140,50',.42*alfa);ctx.globalCompositeOperation='source-over';
 ctx.translate(x,y);ctx.rotate(dondola);ctx.scale(k,k);ctx.drawImage(disP2('lanterne_pezzi'),X,Y,w,h,-px,-py,w,h);ctx.restore()
}
const LAMPADE_L=[[40,106,34],[146,160,44],[166,174,40],[78,226,40],[86,384,54],[160,380,34],[184,272,34],[702,392,40],[772,390,36],[770,316,28],[712,328,26],[12,240,60],[36,246,50]];
const GENTE_L=['a0','a1','a2','b0','b1','b2','b3','b4','c0','c1'];
const NUOVE_L=Array.from({length:20},(_,i)=>({x:252+292*caso(i+3),da:-1800+430*i,l:9+17*caso(i+50)**2,v:.045+.03*caso(i+80)}));
const QUADRI_L=[
 (ctx,t,u)=>{ // la festa: le lanterne salgono dietro a Jonny e alla bambina
  inquadra(ctx,400,tra(300,281,u),tra(1,1.067,u));ctx.drawImage(disP2('lanterne1'),0,0,800,600);
  luceL(ctx,LAMPADE_L,'255,170,70',.3);
  for(const [i,[x,y,l]] of LANTERNE_CIELO.entries())if(l<18)lanternaL(ctx,x+3*onda(t,.8,i),y-t*(.007+l*.0007),l);
  for(const [i,s] of NUOVE_L.entries()){const e=t-s.da;if(e>0)lanternaL(ctx,s.x+9*onda(e,.9,i),404-e*s.v,s.l,.06*onda(e,1.6,i),min(1,e/500))}
  for(const [i,[x,y,l]] of LANTERNE_CIELO.entries())if(l>=18)lanternaL(ctx,x+5*onda(t,.7,i)-5*Math.sin(i),y-t*(.007+l*.0007),l,.05*onda(t,1.3,i));
  GENTE_L.forEach((n,i)=>pezzoL(ctx,'gente_'+n,0,0,-2*Math.round(2.4*max(0,onda(t,5.2+caso(i),i*1.9)))));
  pezzoL(ctx,'pale',t*.035);pezzoL(ctx,'davanti');
  const r=onda(t,1.7),su=fascia01(t,700,2200);
  if(game.costume){pezzoL(ctx,'corpo',0,0,-.7*r-.7,1,'spalle',SPALLE_L);pezzoL(ctx,'testa',-2.4*su+.8*onda(t,1.1),0,-1.2*r-.8,1,'spalle',SPALLE_L)}
  else{pezzoL(ctx,'jonny',0,0,-.7*r-.7);pezzoL(ctx,'testa',-3*su+.8*onda(t,1.1),0,-1.2*r-.8)}
  const salta=fascia01(t,1500,1800)*max(0,onda(t,6.4))*(1-fascia01(t,3400,3900)); // la bambina indica, tutta contenta
  pezzoL(ctx,'braccio',5*onda(t,3.4)*(.4+su*.6),0,-3*salta);pezzoL(ctx,'bimba',0,0,-1.6*salta);pezzoL(ctx,'bimba_t',2.6*onda(t,2.1,1)-2*su,0,-3*salta-.5*r)
 },
 (ctx,t,u)=>{ // da lontano: l'albatros nel buio, con la scia di luci dietro
  inquadra(ctx,tra(450,400,u),tra(262,300,u),tra(1.143,1,u));ctx.drawImage(disP2('lanterne2'),0,0,800,600);
  for(const [x,y,s] of[[514,42,7],[704,68,8],[180,30,5],[620,100,5],[330,52,5]]){const z=onda(t,1.7,x);if(z>.2)stella(ctx,x,y,int(s*z))}
  const bx=tra(-26,34,u),by=6*onda(t,1.35),batte=onda(t,2.7);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.save();ctx.translate(bx+350,345);ctx.scale(1,.26);alone(ctx,0,0,300,'255,170,70',.2+.05*onda(t,2.2));ctx.restore();alone(ctx,bx+440,by+160,150,'255,160,60',.11+.02*onda(t,3));ctx.restore();
  for(let i=0;i<120;i++){ // ogni luce nasce sul dorso e resta indietro
   const d=(caso(i)*470+t*.045)%470,q=d/470,x=bx+424-d,y=by*(1-q)+168+(d<210?25*Math.sin(d/210*Math.PI*.62):25*Math.sin(.62*Math.PI)-(d-210)*.42)+(caso(i+200)-.5)*(8+d*.3)+3*onda(t,1.2,i),k=min(1,d/22)*min(1,(470-d)/90),l=i%5?i%3?2:4:7;
   if(l>6)lanternaL(ctx,x,y,l,0,k);else{ctx.globalAlpha=k*(.65+.35*onda(t,3.2,i));ctx.fillStyle=i%2?'#ffb347':'#ffe08a';ctx.fillRect(int(x),int(y),l,l+1);ctx.globalAlpha=1}
  }
  pezzoL(ctx,'coda',-5*batte,bx,by);pezzoL(ctx,'ala',7*batte,bx,by-1.5*batte);pezzoL(ctx,'uccello',.8*onda(t,1.35,1),bx,by);
  pezzoL(ctx,'nuvole',0,14-t*.007,8,1.07)
 },
 (ctx,t,u)=>{ // sotto le nuvole il dirigibile aspetta; la luce della festa filtra fin laggiu'
  inquadra(ctx,tra(375,425,u),tra(319,281,u),1.067);const su=3*onda(t,.9);ctx.translate(0,su);ctx.drawImage(disP2('lanterne3'),0,0,800,600);
  const p=.5+.5*onda(t,2.1);
  ctx.save();ctx.beginPath();[[532,0],[800,0],[800,480],[742,410],[600,300],[592,226],[520,170],[430,170],[500,90]].forEach(q=>ctx.lineTo(...q));ctx.clip();ctx.globalCompositeOperation='lighter';
  alone(ctx,642,62,120+34*p,'255,190,100',.3+.3*p);alone(ctx,642,62,54,'255,236,180',.2+.3*p);
  for(let i=0;i<7;i++){const a=(58+i*13+4*onda(t,.6,i))*RAD,f=.05+.05*onda(t,1.1,i*2.3)+.04*p;if(f<=0)continue;const c=ctx.createRadialGradient(642,66,20,642,66,330);c.addColorStop(0,'rgba(255,206,130,'+f*1.5+')');c.addColorStop(1,'rgba(255,206,130,0)');ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(642,66);ctx.lineTo(642+300*Math.cos(a-.045),66+300*Math.sin(a-.045));ctx.lineTo(642+300*Math.cos(a+.045),66+300*Math.sin(a+.045));ctx.fill()}
  ctx.restore();
  const tira=max(0,onda(t,2.4))**2; // tirano la catena tutti insieme
  pezzoL(ctx,'s1',-.9*tira,-1.6*tira);pezzoL(ctx,'s2',-1.1*tira,-2*tira);pezzoL(ctx,'s3',-1.1*tira,-2*tira);
  pezzoL(ctx,'gancio',3.2*onda(t,1.5));pezzoL(ctx,'arpione',tra(3.4,0,fascia01(t,900,3300))+.25*onda(t,9)*(1-fascia01(t,3000,3400)));
  {const [x,y,l,h,px,py,X,Y]=LANTERNE_D.telo,im=disP2('lanterne_pezzi');for(let r=0;r<h;r+=4){const k=r/h;ctx.drawImage(im,x,y+r,l,min(4,h-r),X-px+13*k*Math.sin(t/300-k*4.6)+7*k,Y-py+r+2*k*Math.sin(t/240-k*3),l,min(4,h-r)+.8)}} // il telo rosso al vento
  luceL(ctx,[[46,376,30],[358,418,24],[542,444,20],[658,460,18],[738,474,14]],'255,190,90',.3);
  for(let i=0;i<9;i++){const l=1180,x=l-(caso(i+4)*l+t*(.05+.02*(i%3)))%l-190;ctx.globalAlpha=.85;const d=LANTERNE_D['banco'+i%2];pezzoL(ctx,'banco'+i%2,0,x-d[6],430+24*(i%3)+.05*(400-x)-d[7],1.25)} // banchi di nuvole davanti allo scafo
  ctx.globalAlpha=1
 },
 (ctx,t,u)=>{ // il cannocchiale: nella lente la citta', piena di luci
  inquadra(ctx,tra(420,484,u)+1.5*onda(t,1.3),tra(268,246,u)+1.5*onda(t,1.7,1),tra(1.12,1.438,u));ctx.drawImage(disP2('lanterne4'),0,0,800,600);
  ctx.save();ctx.beginPath();ctx.arc(487,222,118,0,7);ctx.clip();const dy=4*onda(t,1.2),k=tra(1,1.1,u);
  pezzoL(ctx,'lente',.8*onda(t,.8),3*onda(t,.7),dy,k);
  for(let i=0;i<26;i++){const v=.012+.012*caso(i+9),y=(caso(i)*150+t*v)%150,x=487+(caso(i+30)-.5)*190+4*onda(t,1,i),f=Math.sin(y/150*Math.PI);lanternaL(ctx,x,262-y+dy,4+6*caso(i+60)**2,0,min(1,f*2))}
  ctx.restore();pezzoL(ctx,'vetro');
  luceL(ctx,[[262,268,34],[300,336,30],[330,38,40],[420,56,44]],'255,180,70',.26); // la luce che batte su guanto e ottone
  const g=(t/2600%1)*6.283;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,487+134*Math.cos(g),222+134*Math.sin(g),30,'255,225,140',.5);ctx.restore();
  if(onda(t,1.9)>.5)stella(ctx,404,112,int(10*onda(t,1.9)))
 }
];
let telaL=null;
SCENETTA[16]=(ctx,t,st,frasi,tempi)=>{
 const da=tempi.map((v,i)=>i?v-PRIMA_L:0),fine=tempi[3]+durataVoce(frasi[3])+1900,i=da.findLastIndex(v=>t>=v);
 const quadro=(c,n)=>{c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';QUADRI_L[n](c,t-da[n],dolce((t-da[n])/((da[n+1]??fine)+PASSA_L-da[n])));c.restore()};
 const u=i?(t-da[i])/PASSA_L:1;
 if(u<1){
  if(!telaL){telaL=document.createElement('canvas');telaL.width=800;telaL.height=600}
  quadro(ctx,i-1);quadro(telaL.getContext('2d'),i);ctx.globalAlpha=u;ctx.drawImage(telaL,0,0,800,600);ctx.globalAlpha=1
 }else quadro(ctx,i);
 if(i>1){if(game.parte2)game.parte2.brano='silenzio';suono('rombo',.45,4300)}
 if(i===2){if(volta2(st,'catena',t>da[2]+700))suono('metallo',.16);if(volta2(st,'arpione',t>da[2]+1100))suono('legno_gira',.25)}
};
