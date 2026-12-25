'use strict';
// ---- Scenette 7-11: Duskar sconfitto, Jana col padre, la canoa, il guerriero sul ponte, la scalata
// Stessi pezzi e stessa regia di scenette.js (ritagli in scenette.py).
Object.assign(DURATA,{7:12800,8:15600,9:12600,10:14200,11:14600});

// Pezzo a strisce ancorato in alto: piu' scende, piu' ondeggia (capelli, frange).
function pezzoAlVento(ctx,n,nome,t,forza,fase=0){
 const [x,y,w,h,px,py,X,Y]=SCENETTE[n][nome],img=images['scenetta_'+n+'.png'].img;
 for(let r=0;r<h;r+=4){
  const l=min(4,h-r),k=max(0,(r-py)/h)**1.3*forza;
  ctx.drawImage(img,x,y+r,w,l,X-px+(Math.sin(t/520+fase-r/46)*.75+Math.sin(t/230+fase-r/25)*.25)*k,Y-py+r,w,l+.6)
 }
}
function raggiera(ctx,x,y,t,forza,tinta='#ffe08a',n=16,da=70,a=620){
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(x,y);ctx.rotate(t/6500);ctx.fillStyle=tinta;
 for(let i=0;i<n;i++){
  ctx.globalAlpha=forza*(i%2?.5:1)*(.8+.2*Math.sin(t/330+i*1.7));ctx.rotate(Math.PI*2/n);
  ctx.beginPath();ctx.moveTo(da,-4);ctx.lineTo(a,-a*.07);ctx.lineTo(a,a*.07);ctx.lineTo(da,4);ctx.fill()
 }
 ctx.restore()
}
// La bestia d'ombra va in cenere un quadretto alla volta, dall'alto.
let cenere;
function prepara_cenere(){
 const [x,y,w,h]=SCENETTE[7].bestia,c=blank(w,h),q=c.getContext('2d',{willReadFrequently:true});
 q.drawImage(images['scenetta_7.png'].img,x,y,w,h,0,0,w,h);
 const d=q.getImageData(0,0,w,h).data;cenere=[];
 for(let v=0;v<h;v+=9)for(let u=0;u<w;u+=9)if(d[(min(h-1,v+4)*w+min(w-1,u+4))*4+3]>90)cenere.push([u,v,caso(u*7+v*13),caso(u+v*31)])
}
SCENETTA[7]=(ctx,t,st)=>{
 if(!cenere)prepara_cenere();
 const via=fascia01(t,2600,4400),largo=fascia01(t,6200,8600),alba=fascia01(t,3400,7600);
 inquadra(ctx,tra(tra(628,410,via),400,largo),tra(tra(320,215,via),300,largo),tra(tra(2.05,1.65,via),1,largo));
 sfondoScena(ctx,7);
 ctx.save();ctx.globalCompositeOperation='lighter'; // il sole che torna
 alone(ctx,412,312,tra(150,330,alba)+7*onda(t,2.2),'255,190,80',.25+.5*alba);alone(ctx,412,312,tra(90,190,alba),'255,250,220',.3+.5*alba);ctx.restore();
 if(alba>0)raggiera(ctx,412,312,t,.17*alba,'#ffd870',18,120,700);
 ctx.save();ctx.globalCompositeOperation='lighter'; // riflessi sulla lava
 for(let i=0;i<54;i++){const a=onda(t,2.2+2*caso(i),i*2.4);if(a>.15){ctx.globalAlpha=.65*a;ctx.fillStyle=i%2?'#fff0a8':'#ffb04a';const giu=caso(i+7),x=i%3?345+caso(i)*110:520+caso(i)*200*(.4+giu),y=i%3?408+giu*78:470+giu*70;ctx.fillRect(int(x),int(y),4+caso(i+3)*10,3)}}
 ctx.restore();
 const [bx,by,bw,bh,bpx,bpy,BX,BY]=SCENETTE[7].bestia,img=images['scenetta_7.png'].img,X=BX-bpx,Y=BY-bpy,trema=t>500&&t<2600?2.2*Math.sin(t/23):0;
 for(const [u,v,r,s] of cenere){
  const via2=1500+v*8+r*900,k=(t-via2)/(900+700*s);
  if(k>=1)continue;
  if(k<=0){ctx.drawImage(img,bx+u,by+v,9,9,X+u+trema,Y+v,9.4,9.4);continue}
  ctx.globalAlpha=1-k;ctx.fillStyle=k<.25?'#ffd27a':k<.5?'#e8622a':'#3a1a2c';const l=9*(1-k*.7);
  ctx.fillRect(X+u+(30+90*s)*k*k+10*Math.sin(k*9+r*6),Y+v-150*k*(.4+s),l,l)
 }
 ctx.globalAlpha=1;
 if(t<3000){const o=(1-fascia01(t,1700,2700))*(.7+.3*onda(t,17));ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,637,233,20,'255,70,20',o);alone(ctx,646,232,18,'255,70,20',o);ctx.restore()}
 // Jonny: respira, alza il dito al cielo, spara in aria e strizza l'occhio.
 const r=onda(t,1.9),su=1.7*r,sparo=t-5600,rinc=sparo>0?20*Math.exp(-sparo/190):0,pompa=t>6500?5*Math.max(0,onda(t,5.2)):0;
 pezzoScena(ctx,7,'corpo',0,0,0,1,1+.0035*r);
 const ap=onda(t,1.5)*1.3+rinc;
 pezzoScena(ctx,7,'pistola',ap,0,-su);
 pezzoScena(ctx,7,'braccio',onda(t,1.3,1)*1.6+pompa*.35,0,-su-pompa);
 if(sparo>0&&sparo<1400){
  const c=Math.cos(ap*RAD),s=Math.sin(ap*RAD),dx=186-354,dy=140-256,mx=354+dx*c-dy*s,my=256-su+dx*s+dy*c;
  if(sparo<130){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,mx-10,my-6,78,'255,210,100',1);ctx.restore();ctx.fillStyle='#fffbe0';ctx.fillRect(mx-22,my-15,20,14);ctx.fillRect(mx-34,my-22,12,10)}
  for(let i=0;i<8;i++){const v=min(1,sparo/1400+i*.03);ctx.globalAlpha=.5*(1-v);ctx.fillStyle='#fff0dc';const l=5+v*16;ctx.fillRect(mx-12-v*26*(i%3)+7*Math.sin(v*5+i),my-8-v*70-i*4,l,l)}
  ctx.globalAlpha=1
 }
 const cenno=t>8700&&t<10200?4.5*Math.sin((t-8700)/1500*Math.PI):0;
 ctx.save();ctx.translate(412,186-su);ctx.rotate((onda(t,1.05)*1.2+cenno)*RAD);ctx.translate(-412,-186);
 pezzoScena(ctx,7,'testa');
 const chiusi=t%3100<120,occhiolino=t>9000&&t<9900;
 if(chiusi||occhiolino){ctx.fillStyle='#f6c890';if(chiusi)ctx.fillRect(393,141,18,10);ctx.fillRect(425,145,13,11);ctx.fillStyle='#3a1a16';if(chiusi)ctx.fillRect(394,147,16,3);ctx.fillRect(426,151,12,3)}
 ctx.restore();
 for(let i=0;i<34;i++){const u=(t/1000*(.1+.11*caso(i))+caso(i+5))%1;ctx.globalAlpha=1-u;ctx.fillStyle=i%2?'#ffb04a':'#ffe08a';ctx.fillRect(caso(i+8)*800+24*Math.sin(u*9+i),600-u*580,3,3)}
 ctx.globalAlpha=1;
 const ombra=.44*(1-fascia01(t,2400,5200));
 if(ombra>.01){ctx.fillStyle='rgba(24,2,26,'+ombra+')';ctx.fillRect(-50,-50,900,700)}
 if(volta2(st,'crollo',t>1500))suono('duskar_morte',.55);
 if(volta2(st,'alba',t>3500))suono('sole',.6);
 if(volta2(st,'sparo',sparo>0))suono('soldato_sparo',.4)
};
const volta2=(st,nome,ora)=>ora&&!st[nome]&&(st[nome]=true); // una volta sola per scenetta

// Jana col padre: l'illustrazione sta sopra, le parole nella fascia nera in fondo.
const FASCIA_Y=522;
SCENETTA[8]=(ctx,t,st)=>{
 ctx.save();ctx.beginPath();ctx.rect(0,0,800,FASCIA_Y);ctx.clip();
 const a=fascia01(t,2300,4600),b=fascia01(t,7000,9800);
 inquadra(ctx,tra(tra(500,300,a),400,b),tra(tra(170,215,a),300,b),tra(tra(2.1,2,a),1,b));
 sfondoScena(ctx,8);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,400,250,300+14*onda(t,.8),'255,214,110',.24+.05*onda(t,1.3));raggiera(ctx,400,262,t,.05,'#fff0b0',14,40,720);
 for(let i=0;i<46;i++){const v=onda(t,1.6+2*caso(i),i*2.1);if(v>0){ctx.globalAlpha=.75*v;ctx.fillStyle=i%2?'#fff3c0':'#ffc66a';const y=430+caso(i+9)*120;ctx.fillRect(10+caso(i)*170,int(y),6+18*caso(i+4)*(y/560),2)}}
 ctx.restore();
 ctx.strokeStyle='#5a3428';ctx.lineWidth=2;
 for(let i=0;i<6;i++){const x=-60+t*.05-i*22,y=112+abs(i-2)*9+4*onda(t,1,i),v=5*onda(t,9,i);ctx.beginPath();ctx.moveTo(x-8,y-v);ctx.lineTo(x,y);ctx.lineTo(x+8,y-v);ctx.stroke()}
 const r=onda(t,1.7),r2=onda(t,1.5,1.2),vicini=fascia01(t,4800,6600)*4+fascia01(t,10000,11500)*3;
 // Il padre: penne al vento, sguardo alla figlia.
 ombraCollo(ctx,'#120d18',[[455,190],[560,190],[566,285],[462,292]],-vicini);
 pezzoScena(ctx,8,'padre',0,-vicini,0,1+.0015*r2,1+.005*r2);
 const px=-vicini,py=-1.9*r2-1.9,ta=onda(t,.9)*.9-2.6*fascia01(t,4300,5600);
 pezzoScena(ctx,8,'piume',ta,px,py,1+.006*onda(t,2.3),1+.004*onda(t,2));
 ctx.save();ctx.translate(505+px,240+py);ctx.rotate(ta*RAD);ctx.translate(-505,-240);
 if(t%3700<130||t>1500&&t<1620)palpebre(ctx,[[471,163,11],[511,159,12]],'#9c6038');
 if(t>1300)sorriso(ctx,487,199,fascia01(t,1300,1900));
 ctx.restore();
 // Jana: foglie, capelli, corpo e viso su tempi diversi.
 const jx=vicini,jy=-1.7*r-1.7,tb=onda(t,1.05,.5)*1.1+3*fascia01(t,5000,6400);
 pezzoScena(ctx,8,'foglie',onda(t,1.25)*1.5+tb,jx,jy,1+.008*onda(t,2.6),1+.008*onda(t,2.1));
 ombraCollo(ctx,'#4a2016',[[270,200],[235,212],[210,246],[208,270],[262,276]],jx);
 ombraCollo(ctx,'#2a0f12',[[262,232],[340,240],[346,276],[334,292],[266,290]],jx);
 ctx.save();ctx.translate(jx,jy);pezzoAlVento(ctx,8,'chioma',t,11);ctx.restore();
 pezzoScena(ctx,8,'jana',0,jx,0,1+.0015*r,1+.0055*r);
 ctx.save();ctx.translate(296+jx,272+jy);ctx.rotate(tb*RAD);ctx.translate(-296,-272);
 pezzoScena(ctx,8,'viso');
 if((t+900)%2900<130||t>5900&&t<6350)palpebre(ctx,[[280,223,14],[317,227,10]],'#c98a5e');
 ctx.restore();
 for(let i=0;i<26;i++){ // petali e lucciole
  const u=(t/1000*(.05+.05*caso(i))+caso(i+5))%1;ctx.globalAlpha=.85*Math.sin(u*Math.PI);ctx.fillStyle=i%3?'#ffe9a0':'#8fe060';ctx.fillRect(caso(i+8)*820-40+u*90+16*Math.sin(u*8+i),60+u*470*caso(i+2),i%3?3:6,3)
 }
 ctx.globalAlpha=1;ctx.restore();
 ctx.fillStyle='#0e0712';ctx.fillRect(0,FASCIA_Y,800,600-FASCIA_Y);
 if(volta2(st,'musica',t>300))suono('abbraccio',.5);
 if(volta2(st,'gioia',t>5200))suono('jana_gioia',.35)
};
// Fondo scuro dietro un viso che si muove: niente cielo fra mento e collo.
function ombraCollo(ctx,tinta,punti,dx){ctx.fillStyle=tinta;ctx.beginPath();for(const [x,y] of punti)ctx.lineTo(x+dx,y);ctx.fill()}
function palpebre(ctx,occhi,tinta){
 for(const [x,y,l] of occhi){ctx.fillStyle=tinta;ctx.beginPath();ctx.ellipse(x,y,l,4.8,0,0,7);ctx.fill();ctx.strokeStyle='#2c1210';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-l,y+1);ctx.quadraticCurveTo(x,y+6,x+l,y+1);ctx.stroke()}
}
function sorriso(ctx,x,y,k){ // gli angoli della bocca salgono
 ctx.strokeStyle='rgba(70,24,18,'+.85*k+')';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x-17,y-5*k);ctx.quadraticCurveTo(x,y+5,x+19,y-6*k);ctx.stroke()
}

// Jonny in piedi, scenette 9 e 10: respira, gira la testa, foulard al vento, batte le ciglia.
function jonnyInPiedi(ctx,n,t,testa,mano=0){
 const r=onda(t,1.8),su=1.1*r+1.1,[,,,,,,X,Y]=SCENETTE[n].testa_jonny;
 pezzoScena(ctx,n,'nodo',7*onda(t,2.3)+4*onda(t,5.1,1),0,-su,1+.06*onda(t,3.1),1);
 if(n===9)pezzoScena(ctx,9,'mano',mano,0,-su*.8);
 pezzoScena(ctx,n,'jonny',0,0,0,1,1+.0042*(r+1));
 ctx.save();ctx.translate(X,Y-su);ctx.rotate(testa*RAD);ctx.translate(-X,-Y);
 pezzoScena(ctx,n,'testa_jonny');
 if(t%3300<130){
  const [a,b,y,l1,l2]=n===9?[398,416,212,10,8]:[240,260,264,12,8];
  ctx.fillStyle=n===9?'#fbd598':'#fdd285';ctx.fillRect(a,y,l1,10);ctx.fillRect(b,y,l2,10);
  ctx.fillStyle='#3a1a16';ctx.fillRect(a,y+6,l1,2);ctx.fillRect(b,y+6,l2,2)
 }
 ctx.restore()
}
// La canoa: Jonny la mostra con la mano; la camera si allarga piano mentre la canoa dondola.
SCENETTA[9]=(ctx,t,st)=>{
 const guarda=fascia01(t,3300,4700),largo=fascia01(t,7600,11500); // prima Jonny, poi la canoa rotta, poi tutto il fiume
 inquadra(ctx,tra(tra(400,500,guarda),400,largo),tra(tra(245,372,guarda),300,largo),tra(tra(1.5,1.3,guarda),1,largo));sfondoScena(ctx,9);
 ctx.save();ctx.globalCompositeOperation='lighter';
 alone(ctx,620,150,230+10*onda(t,.9),'255,226,140',.24+.05*onda(t,1.4)); // luce tra gli alberi
 for(let i=0;i<120;i++){ // luccichii: fitti nella scia del sole, radi ai lati; mai addosso a Jonny
  const v=onda(t,1.5+2.2*caso(i),i*2.3);if(v<=0)continue;
  const sole=i<74,y=sole?288+caso(i+9)**1.2*170:316+caso(i+9)*140,x=sole?470+(caso(i)-.5)*(60+(y-288)*1.5):60+caso(i)*180;
  if(!sole&&y<356&&x<300||x<468&&x>300||y>370&&x>455&&x<505)continue;
  ctx.globalAlpha=(sole?.85:.45)*v;ctx.fillStyle=sole?'#fff6cf':'#dff6ff';ctx.fillRect(int(x),int(y),4+14*caso(i+4)*(y/400),2)
 }
 ctx.restore();
 const indica=fascia01(t,3000,3800),stupore=t>4300&&t<5600?Math.sin((t-4300)/1300*Math.PI):0; // guarda la canoa, la indica, poi china il capo
 jonnyInPiedi(ctx,9,t,onda(t,.9)*1.2+5*indica+3*stupore,2.5*onda(t,1.6)+(t<3000?5*onda(t,4.2)*fascia01(t,700,1100)*(1-fascia01(t,2300,2900)):0)+13*indica);
 pezzoScena(ctx,9,'palma',onda(t,1.1)*2.6);pezzoScena(ctx,9,'fronda',onda(t,1,1)*2.2);
 pezzoScena(ctx,9,'canoa',1.1*onda(t,1.2,.8),1.4*onda(t,.8),2.2*onda(t,1.5));
 ctx.strokeStyle='rgba(225,250,255,.55)';ctx.lineWidth=2;for(let i=0;i<3;i++){const u=(t/2600+i/3)%1;ctx.globalAlpha=.6*(1-u)*min(1,u*6);ctx.beginPath();ctx.ellipse(680,560,96+46*u,16+12*u,.3,.1,Math.PI*.62);ctx.stroke()}ctx.globalAlpha=1;
 pezzoScena(ctx,9,'palo');
 const lampo=(t-4300)/1000;if(lampo>0&&lampo<1)for(let i=0;i<7;i++){const k=lampo*1.5-i*.08;if(k>0&&k<1)stella(ctx,562+i*34,374+i*22,Math.round(9*Math.sin(k*Math.PI)))}
 const fx=250+70*onda(t,.6),fy=250+40*onda(t,1.3),l=abs(onda(t,13))*7+2;ctx.fillStyle='#26122c';ctx.fillRect(fx-1,fy-5,2,10);ctx.fillStyle='#ffb52e';ctx.fillRect(fx-l-1,fy-6,l,7);ctx.fillRect(fx+1,fy-6,l,7);ctx.fillStyle='#ff7a2a';ctx.fillRect(fx-l*.7-1,fy+1,l*.7,5);ctx.fillRect(fx+1,fy+1,l*.7,5);
 pezzoScena(ctx,9,'foglia1',onda(t,1.05,1)*1.7);pezzoScena(ctx,9,'foglia2',onda(t,1.1,2)*2);
 foglieCadenti(ctx,4,560);
 if(volta2(st,'acqua',t>900))suono('acqua_tuffo',.35);
 if(volta2(st,'trovata',t>4200))suono('reliquia_appare',.35)
};

// Il guerriero alato sul ponte (scena 17): Jonny lo guarda in faccia, il manto di foglie si gonfia, la lancia si alza e gli occhi si accendono.
SCENETTA[10]=(ctx,t,st)=>{
 const lui=fascia01(t,3000,4400),largo=fascia01(t,7200,9800),sfida=fascia01(t,9900,10500); // Jonny, poi il guerriero, poi tutti e due
 inquadra(ctx,tra(tra(255,520,lui),400,largo),tra(tra(330,235,lui),300,largo),tra(tra(1.9,1.7,lui),1,largo));
 sfondoScena(ctx,10);
 pezzoScena(ctx,10,'chioma',onda(t,.9)*1.5,0,0,1+.01*onda(t,1.7),1);pezzoScena(ctx,10,'ramo',onda(t,1.1,2)*2.2);
 pezzoScena(ctx,10,'felce1',onda(t,1.2)*1.8);pezzoScena(ctx,10,'felce2',onda(t,1.1,1)*1.8);
 ctx.save();ctx.globalCompositeOperation='lighter'; // raggi di sole tra i rami
 const raggio=ctx.createLinearGradient(0,20,0,430);raggio.addColorStop(0,'rgba(255,243,176,1)');raggio.addColorStop(1,'rgba(255,243,176,0)');ctx.fillStyle=raggio;
 for(let i=0;i<5;i++){ctx.globalAlpha=.1+.07*onda(t,.7+.2*caso(i),i*1.9);const x=150+i*42,l=16+caso(i)*20;ctx.beginPath();ctx.moveTo(x,20);ctx.lineTo(x+l,20);ctx.lineTo(x+l*2.4+210,430);ctx.lineTo(x+190,430);ctx.fill()}
 ctx.restore();
 jonnyInPiedi(ctx,10,t,onda(t,.8)*.9-3.5*fascia01(t,1500,2300)); // alza lo sguardo verso di lui
 const r=onda(t,1.35),su=1.6*r+1.6,vento=5+3*onda(t,.6);
 pezzoScena(ctx,10,'gambe');
 ombraCollo(ctx,'#0d1c0d',[[528,132],[545,142],[556,152],[560,196],[528,192]],0);
 pezzoScena(ctx,10,'penne',onda(t,1.5)*2.4+onda(t,3.7)*.8,0,-su,1+.012*onda(t,2.2),1+.02*r);
 ctx.save();ctx.translate(0,-su);pezzoAlVento(ctx,10,'manto',t,vento);
 pezzoScena(ctx,10,'lancia',onda(t,1.1)*.9+8*sfida+(sfida===1?.5*onda(t,9):0),1.2*onda(t,.9));
 const [,,,,,,X,Y]=SCENETTE[10].testa;
 ctx.translate(X,Y);ctx.rotate((onda(t,.75,1)*1.1-2.5*fascia01(t,4300,5200)+1.5*sfida)*RAD);ctx.translate(-X,-Y);
 pezzoScena(ctx,10,'testa');
 const occhi=fascia01(t,5000,5700)*(.78+.22*onda(t,3.2));
 if(occhi>0){
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,467,150,8,'255,150,30',.5*occhi);alone(ctx,489,149,11,'255,150,30',.6*occhi);ctx.restore();
  ctx.globalAlpha=occhi;ctx.fillStyle='#ffb52e';ctx.fillRect(466,148,2,4);ctx.fillRect(486,148,6,4);ctx.fillStyle='#fff3b0';ctx.fillRect(488,148,2,2);ctx.globalAlpha=1
 }
 ctx.restore();
 foglieCadenti(ctx,10,560);
 if(volta2(st,'ponte',t>700))suono('corda',.35);
 if(volta2(st,'lancia',t>9900)){suono('fendente',.3);suono('guerriero_grido',.35)}
};
// La scalata: dal fiume lasciato alle spalle alla frusta tesa, poi lassu' chi lo aspetta.
SCENETTA[11]=(ctx,t,st)=>{
 const su=fascia01(t,2600,4600),alto=fascia01(t,6500,8300),largo=fascia01(t,10300,12600);
 const X=tra(tra(tra(620,330,su),590,alto),400,largo),Y=tra(tra(tra(430,250,su),160,alto),300,largo),Z=tra(tra(tra(2.1,1.55,su),1.9,alto),1,largo);
 inquadra(ctx,X,Y,Z);sfondoScena(ctx,11);
 ctx.save();ctx.globalCompositeOperation='lighter';
 alone(ctx,610,130,190+12*onda(t,.8),'255,240,170',.2+.06*onda(t,1.2)); // il sole dietro al ponte
 for(let i=0;i<64;i++){ // luccichii sul fiume, che scendono con la corrente
  const v=onda(t,1.6+2*caso(i),i*2.3);if(v<=0)continue;
  const u=(caso(i+9)+t/26000)%1,y=404+u*180,x=628-46*u+(caso(i)-.5)*(34+120*u);
  if(y>474&&y<530&&x>586)continue;
  ctx.globalAlpha=.75*v;ctx.fillStyle=i%3?'#e6fff6':'#fff6cf';ctx.fillRect(int(x/2)*2,int(y/2)*2,2*int(2+5*caso(i+4)*(.4+u)),2)
 }
 const raggio=ctx.createLinearGradient(0,20,0,420);raggio.addColorStop(0,'#fff3b0');raggio.addColorStop(1,'rgba(255,243,176,0)');ctx.fillStyle=raggio;
 for(let i=0;i<4;i++){ // raggi fra i rami
  ctx.globalAlpha=.07+.05*onda(t,.6+.2*caso(i),i*1.9);const x=540+i*52;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+20,0);ctx.lineTo(x-70,420);ctx.lineTo(x-130,420);ctx.fill()
 }
 ctx.restore();
 for(let i=0;i<3;i++){ // uccelli lontani sopra la valle
  const x=460+(t/32+i*46)%380,y=236-i*13-10*Math.sin(t/900+i),a=onda(t,7,i*2)*4;ctx.fillStyle='#2f5a48';ctx.fillRect(int(x),int(y),3,2);ctx.fillRect(int(x-4),int(y-a),4,2);ctx.fillRect(int(x+3),int(y-a),4,2)
 }
 pezzoScena(ctx,11,'canoa',1.6*onda(t,1.1),1.2*onda(t,.7),1.5*onda(t,1.5));
 pezzoScena(ctx,11,'liana2',2.2*onda(t,1));
 const sfida=fascia01(t,8500,9100);
 pezzoScena(ctx,11,'guerriero',0,0,0,1+.02*onda(t,1.6,1),1+.022*onda(t,1.6));
 if(sfida>0){const f=sfida*(.75+.25*onda(t,3));ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,607,119,7,'255,140,40',.7*f);alone(ctx,613,119,7,'255,140,40',.7*f);ctx.restore();ctx.globalAlpha=f;ctx.fillStyle='#fff0b0';ctx.fillRect(606,118,2,2);ctx.fillRect(612,118,2,2);ctx.globalAlpha=1}
 pezzoScena(ctx,11,'scala',1.1*onda(t,.85)+.3*onda(t,2.1));
 // Tira: il braccio e la frusta vanno insieme, il cuoio freme sotto il peso.
 const tira=Math.max(0,onda(t,1.7)),sforzo=tira*tira,freme=t>5000&&t<5700?.35*onda(t,38):0;
 pezzoScena(ctx,11,'frusta',.45*sforzo+freme,0,0,1,1);
 pezzoScena(ctx,11,'nodo',9*onda(t,2.4)+5*onda(t,5.3,1),0,-sforzo);
 pezzoScena(ctx,11,'braccio',-.9*sforzo-freme*.6,0,-.6*sforzo);
 const [,,,,,,TX,TY]=SCENETTE[11].testa;
 ctx.save();ctx.translate(TX,TY-1.2*sforzo);ctx.rotate((1.1*onda(t,.8)+1.6*sforzo+2.6*fascia01(t,5400,6300))*RAD);ctx.translate(-TX,-TY);
 pezzoScena(ctx,11,'testa');
 if(t%3400<130){ctx.fillStyle='#f2b077';ctx.fillRect(330,212,10,10);ctx.fillRect(346,212,14,10);ctx.fillStyle='#3a1a16';ctx.fillRect(330,218,10,2);ctx.fillRect(346,218,14,2)}
 ctx.restore();
 for(let i=0;i<9;i++){ // sassolini e polvere che si staccano sotto gli scarponi
  const giro=t/1500+caso(i),u=giro%1,n=Math.floor(giro)*9+i,piede=i%3?[300,446]:[424,524],x=piede[0]-20+caso(n)*28+(caso(n+3)-.3)*26*u,y=piede[1]+260*u*u;
  ctx.globalAlpha=1-u*.7;ctx.fillStyle=i%2?'#b99a6a':'#6e5a3e';const l=caso(n+5)>.6?4:2;ctx.fillRect(int(x/2)*2,int(y/2)*2,l,l)
 }
 ctx.globalAlpha=1;
 pezzoScena(ctx,11,'palma',2.2*onda(t,1.05));
 pezzoScena(ctx,11,'foglia1',2.2*onda(t,1.1,1));pezzoScena(ctx,11,'foglia2',2*onda(t,1,2));
 pezzoScena(ctx,11,'felce1',2.4*onda(t,1.2));pezzoScena(ctx,11,'felce2',2.2*onda(t,1.1,1));
 foglieCadenti(ctx,8,560);
 if(volta2(st,'acqua',t>300))suono('acqua_tuffo',.25);
 if(volta2(st,'frusta',t>3300))game.jonny_whip_sound?.play?.();
 if(volta2(st,'corda',t>5000))suono('corda',.45);
 if(volta2(st,'sassi',t>6000))suono('ramo',.2);
 if(volta2(st,'guerriero',t>8500))suono('guerriero_grido',.3)
};
