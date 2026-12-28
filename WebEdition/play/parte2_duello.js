'use strict';
// ---- Parte 2: il duello con la Capitana, sul ponte del dirigibile al tramonto ----------------------------------------
// Tre giri, ognuno con la sua regola e il suo punto di salvataggio. 0 la sciabola: para tutto, ma dopo un affondo a vuoto la lama resta
// nel legno e la frusta gliela porta via. 1 l'occhio: il raggio segue Jonny e chiama una cannonata; va attirata sulle torrette.
// 2 il ponte crolla: lei lancia l'uncino e, mentre lo riavvolge, l'occhio si scopre; ci vuole una freccia carica.
// I consigli arrivano a gradini: prima si vede, poi lo dice lei, poi una scritta (aiutaV). Tutto si vince anche con una pistola sola.
// q.ves = lei (x nel fondale, y = quanto e' sollevata dal suolo). Disegni: p2_duello.py. Il finale e' in parte2_finale.js.
if(PARTE2)for(const n of['capitana','mantello','sciabola','nave_ponte','nave_cielo','bandiere','pezzo_a','pezzo_b','pezzo_c','cannone','cannone_rotto','uncino','spiaggia','maschera'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
if(PARTE2){ // suoni del duello, come in suoni.js: volume chiesto dal gioco, poi i file col loro
 Object.assign(VARIANTI,{occhio:[.6,['occhio',.86]],parata:[.5,['parata_1',.96],['parata_2',.42],['parata_3',.57]],spada_legno:[.7,['spada_legno_1',.34],['spada_legno_2',.32]],raggio_occhio:[.35,['raggio_occhio',.13]],
  cannone_lontano:[.5,['cannone_lontano',.15]],cannone:[.55,['cannone_1',.3],['cannone_2',.31]],esplosione:[.7,['esplosione_1',.45],['esplosione_2',.44]],torretta:[.8,['torretta',.52]],uncino:[.6,['uncino',.5]],
  catena:[.5,['catena_1',.37],['catena_2',.28],['catena_3',.36]],vetro:[.8,['vetro',.75]],colpo_giacca:[.3,['colpo_giacca_1',.78],['colpo_giacca_2',.42]],tuffo:[.8,['tuffo',.65]],
  capitana_affondo:[.55,['capitana_affondo_1',.34],['capitana_affondo_2',.35],['capitana_affondo_3',.36]],capitana_colpita:[.5,['capitana_colpita_1',.3],['capitana_colpita_2',.29],['capitana_colpita_3',.2]],capitana_sconfitta:[.8,['capitana_sconfitta_1',.35],['capitana_sconfitta_2',.34]]});
 for(const n of['occhio','parata','spada_legno','raggio_occhio','cannone_lontano','cannone','esplosione','torretta','uncino','catena','vetro','colpo_giacca','tuffo','capitana_affondo','capitana_colpita','capitana_sconfitta'])for(const [f] of VARIANTI[n].slice(1))files['s_'+f+'.mp3']??='s_'+f+'.mp3';
 GRIDA.push('capitana_affondo','capitana_colpita','capitana_sconfitta');A_RAFFICA.push('esplosione')
}
const TERRA_V=505,CAM_V=198,GIRI_V=['p2_duello','p2_duello_2','p2_duello_3'];
const TITOLI_V=['ROUND 1: THE SABER','ROUND 2: THE EYE','ROUND 3: THE FALLING DECK'];
const aiutiV={}; // giri persi: al tentativo dopo il consiglio scritto c'e' subito

// --- Lei
function nuovaV(x,o={}){return{x,y:0,verso:-1,posa:'guardia',stato:'guardia',da:due,vita:100,life:100,colpita:-1e9,para:-1e9,copre:-1e9,passo:0,...o}}
const vaiV=(v,stato,posa)=>{v.stato=stato;v.da=due;if(posa)v.posa=posa};
const DESTRE_V=['piuma','terra']; // disegnate verso destra
const segnoV=v=>DESTRE_V.includes(v.posa)?v.verso:-v.verso; // da che parte si gira il disegno
// La camminata: conta la strada fatta, non il tempo, cosi' i piedi non scivolano; se indietreggia va al contrario
const PASSI_PV=[0,9,14,27,34,47],STRADA_PV=58,FERMO_PV=70,ALZA_PV=230; // da quale punto vale ogni fotogramma; quando si ferma: ultimo passo, poi la sciabola sale
function camminaV(g,q){ // dopo che si e' mossa: strada, tacco e punta della sciabola sulle assi
 const v=q.ves,dx=v.x-(v.xPrima??v.x);v.xPrima=v.x;
 if(!v.cammina){if(v.camminava){v.camminava=false;v.fermaDa=v.stato==='guardia'&&due-v.para>240?due:-1e9}return}
 const prima=Math.floor((v.strada??=0)/STRADA_PV);v.camminava=true;v.strada+=dx*v.verso;const x=v.x-q.cam;
 if(Math.floor(v.strada/STRADA_PV)!==prima){suono('golem_passo',.13);schegge(g,x+16*v.verso,TERRA_P2-3,3,['#d8b48a','#a8845c'],1.6)}
 if(due>(v.striscia??0)){v.striscia=due+casoP2(70,210);schegge(g,x+54*v.verso,TERRA_P2-4,2,['#ffffff','#ffe45c','#ff9a2a'],1.9)}
}
// Il braccio davanti all'occhio, quando le sparano: lo alza, resta coperta finche' arrivano colpi, lo riabbassa. Mai mentre usa l'uncino
const ALZA_C=80,TIENE_C=500,ABBASSA_C=300;
function copriV(v){if(due-v.copre>TIENE_C+ABBASSA_C)v.copreDa=due;v.copre=due}
const coperta=v=>due-v.copre<TIENE_C+ABBASSA_C&&!['lancia','tira','accusa'].includes(v.stato);
function posaV(v){ // quella che si disegna
 if(coperta(v))return due-v.copreDa<ALZA_C?'copre1':due-v.copre<TIENE_C?'copre2':'copre3';
 if(v.posa!=='guardia'||v.stato!=='guardia')return v.posa;
 if(v.cammina){const s=mod(v.strada??0,STRADA_PV);return'passo'+PASSI_PV.findLastIndex(p=>p<=s)}
 return due-(v.fermaDa??-1e9)<FERMO_PV?'passo3':v.posa
}
function occhioV(q){const v=q.ves,[,,h,p,ox,oy]=POSE_V[posaV(v)];return[v.x-q.cam+(ox-p)*segnoV(v),TERRA_P2-v.y-h+oy]}
const boccaV=q=>()=>{const [x,y]=occhioV(q);return[x-4*q.ves.verso,y-22]};
function disegnaV(ctx,q){
 const v=q.ves,posa=posaV(v),[sx,w,h,p]=POSE_V[posa],x=int(v.x-q.cam+(posa==='copre2'&&due-v.para<60?-2*v.verso:0)),y=int(TERRA_P2-v.y),im=disP2('capitana'),ma=disP2('mantello'),k=segnoV(v),fermo=['guardia','punta','uncino','terra','piuma','disarmata'].includes(posa),resp=fermo?.008*Math.sin(due/290):0;
 if(!v.vola){ctx.fillStyle='rgba(20,8,26,.4)';ctx.beginPath();ctx.ellipse(x,y-1,38,6,0,0,7);ctx.fill()}
 ctx.save();ctx.translate(x+(v.trema?2*Math.sin(due/22):0),y+2);if(v.piega)ctx.rotate(v.piega);ctx.scale(k,1+resp);ctx.imageSmoothingEnabled=false;
 lampeggia(ctx,due-v.colpita<90?1:0,()=>{
  ctx.drawImage(im,sx,0,w,h,-p,-h,w,h);
  if(!posa.startsWith('passo')){const forte=v.stato==='affondo'?2.5:1;for(let r=int(h*.52);r<h;r+=3){const u=(r/h-.52)/.48;ctx.drawImage(ma,sx,r,w,3,int(-p+(4.5*u*Math.sin(due/190-r*.09)+2.5*u)*forte),r-h,w,3)}} // il cappotto al vento
 });
 ctx.restore();
 const alza=(due-(v.fermaDa??-1e9)-FERMO_PV)/(ALZA_PV-FERMO_PV); // la sciabola torna su: una scia chiara dal ponte alla guardia
 if(posa==='guardia'&&alza>0&&alza<1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,240,210,'+.8*(1-alza)+')';ctx.lineCap='round';for(let i=0;i<3;i++){ctx.lineWidth=7-2*i;ctx.beginPath();ctx.ellipse(x+14*v.verso,y-68,44-5*i,70-4*i,0,v.verso<0?Math.PI*.62:Math.PI*.38,v.verso<0?Math.PI*(.62+.72*alza):Math.PI*(.38-.72*alza),v.verso>0);ctx.stroke()}ctx.restore()}
 if(['rotto','piuma','terra','copre2'].includes(posa))return;
 const [ox,oy]=occhioV(q);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,ox,oy,16+4*Math.sin(due/210)+(posa==='copre3'?14*(1-(due-v.copre-TIENE_C)/ABBASSA_C):0),'255,60,30',posa==='copre1'?.35:.6);
 if(v.stato==='avviso'){const u=(due-v.da)/AVVISO_V,l=30+46*Math.sin(u*Math.PI);alone(ctx,ox,oy,l,'255,70,30',1);alone(ctx,ox,oy,l*.4,'255,240,200',1)}ctx.restore();
 if(v.stato==='avviso'){stella(ctx,ox,oy,int(10+18*Math.sin((due-v.da)/AVVISO_V*Math.PI)));const z=scritta('!',5,'#ffffff','#ff4a30');ctx.drawImage(z,int(x-z.width/2),int(y-h-44+3*Math.sin(due/40)))}
}
function paraV(g,q,x,y){const v=q.ves;if(due-v.para>110){v.para=due;v.parati=(v.parati||0)+1;suono('parata',.5);schegge(g,x,y,9,['#ffffff','#ffe45c','#ff9a2a'],3.6);if(q.giro<2&&v.parati%7===0)provaV(q)}}
function feriscV(g,q,quanto,x,y){
 const v=q.ves;v.vita=max(v.minimo??0,v.vita-quanto);v.colpita=due;schegge(g,x,y,10,['#ffffff','#ffe45c','#c42c30','#7a1420'],3.6);g.score+=10;suono('capitana_colpita',.5,650);suono('colpo_giacca',.3,90)
}
// Pallottole e dardi che la raggiungono: che cosa succede lo decide il giro. fa(danno,x,y,dardo) vero = il colpo si ferma li'
function colpiV(g,q,fa){
 const v=q.ves,x=v.x-q.cam,y=TERRA_P2-v.y,h=POSE_V[v.posa][2],dentro=(a,b)=>abs(a-x)<27&&b>y-h+4&&b<y-4;
 for(let i=g.bullets.length-1;i>=0;i--){const b=g.bullets[i],da=b.vistaV?b.x-7*b.verso:g.jonny_x+34;b.vistaV=true;if((dentro(b.x,b.y)||dentro((da+b.x)/2,b.y))&&fa(6*forzaColpo(b),b.x,b.y,null))g.bullets.splice(i,1)}
 for(const d of g.arco?.dardi??[])if(!d.colpiti.has(v)&&dentro(d.x,d.y)&&fa(30*d.forza,d.x,d.y,d)){d.colpiti.add(v);d.via=true;suono('sole',.3)}
}

// --- I consigli. prove = tentativi andati a vuoto in questo giro
const DICE_V=['Bullets?\nMy blade stops them all.','Where my eye looks,\nmy cannons fire.','Stay away from my eye!'];
const provaV=q=>{q.prove++};
function riuscitoV(q){q.prove=0;q.capito=true;q.scrittaV=false;q.luce=null}
function aiutaV(g,q){
 if(q.prove>=2&&!q.detto&&!q.frase){q.detto=true;diceP2(q,DICE_V[q.giro],2600,boccaV(q))}
 if(q.prove>=4||aiutiV[q.giro]&&!q.capito)q.scrittaV=true;
 q.luce=null;if(!q.scrittaV||g.inScena)return;
 if(q.giro===0){consiglio(g,q.ves.stato==='piantata'?'NOW! S TAKES HER SWORD':'JUMP HER LUNGE, THEN S TAKES HER SWORD');if(q.ves.stato==='piantata')q.luce='luce-s'}
 else if(q.giro===1)consiglio(g,'LEAD HER EYE TO THE GUNS');
 else if(conPistole(g)){consiglio(g,'D: SWAP TO THE CROSSBOW');q.avvisaScudo=due}
 else{consiglio(g,g.arco?.piena?'NOW LET GO!':'HOLD A, AIM AT THE RED EYE');q.luce='luce-a'}
}

// --- Il ponte della nave
const BANDIERE_V=[[250,92],[858,108]],LAMPIONI_V=[[182,331],[979,327]];
function sfondoPonteV(ctx,q){
 const c=int(q.cam),b=disP2('bandiere');ctx.drawImage(disP2('nave_ponte'),-c,0);
 for(const [x,w] of BANDIERE_V){if(x-c>800||x+w-c<0)continue;for(let y=0;y<300;y+=3){const u=max(0,y-118)/180;ctx.drawImage(b,x,y,w,3,x-c+(u?Math.round(9*u*Math.sin(due/260-y*.035)):0),y,w,3)}}
 ctx.save();ctx.globalCompositeOperation='lighter';LAMPIONI_V.forEach(([x,y],i)=>alone(ctx,x-c,y,54+3*Math.sin(due/90+i*2),'255,170,70',.42+.06*Math.sin(due/47+i)));alone(ctx,902-c,307,130,'255,190,90',.22+.05*Math.sin(due/900));ctx.restore();
 for(let i=0;i<14;i++){const u=mod(due/5200+caso(i),1),s=i%3,l=(10+34*u);ctx.globalAlpha=.34*Math.sin(u*Math.PI);ctx.fillStyle=u<.3?'#4a3a5c':'#2a2242';ctx.fillRect(int([20,57,120][s]-c+90*u+7*Math.sin(due/500+i)-l/2),int(178-120*u-l/2),int(l),int(l))}ctx.globalAlpha=1; // il fumo dei fumaioli
 for(let i=0;i<3;i++){const n=nuvolaTramonto(i),x=mod(i*470-due*(.02+.008*i),1500)-300;ctx.globalAlpha=.5;ctx.drawImage(n,int(x-c*.3),int(372+16*i),int(n.width*1.1),int(n.height*.8))}ctx.globalAlpha=1;
 ctx.drawImage(disP2('nave_ponte'),0,415,998,251,-c,415,998,251) // il parapetto e le assi davanti alle nuvole
}
function pedanaV(ctx,x,y){ // la pedana dell'argano: x schermo, y = dove appoggia i piedi
 for(const l of[-40,40])catenaA(ctx,x+l,y-4,x+l*.6,-60,0);
 ctx.fillStyle='#140c18';ctx.fillRect(int(x-54),int(y),108,16);ctx.fillStyle='#5a607c';ctx.fillRect(int(x-51),int(y)+3,102,5);ctx.fillStyle='#c98a2e';for(let i=0;i<5;i++)ctx.fillRect(int(x-46+i*22),int(y)+10,4,3)
}
function sciabolaV(ctx,x,y,a){const im=disP2('sciabola');ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);ctx.imageSmoothingEnabled=false;ctx.scale(1.15,1.15);ctx.drawImage(im,-im.width/2,-im.height/2);ctx.restore()}

// --- Giro 1: la sciabola
const AVVISO_V=640,AFFONDO_V=290,PIANTATA_V=2700,APERTA_V=3200,FINESTRA_V=55;
function giroSciabola(g,q,ctx,una,t){
 const v=q.ves,s=due-v.da,jx=g.jonny_x+34+q.cam,d=abs(jx-v.x);v.cammina=false;
 if(!['affondo','piantata','riprende','disarmata'].includes(v.stato))v.verso=jx<v.x?-1:1;
 if(v.stato==='guardia'){
  v.posa=due-v.para<200?'parata':'guardia';v.attesa??=1500;
  const r=d-235;if(abs(r)>(v.camminava?18:44)&&due-v.para>240){v.x+=v.verso*Math.sign(r)*(r>0?2.1:1.6);v.cammina=true}
  v.x=max(110,min(890,v.x));
  if(s>v.attesa&&d<400&&!g.inScena){v.attesa=casoP2(900,1500);vaiV(v,'avviso','guardia');suono('occhio',.6)}
 }else if(v.stato==='avviso'){
  if(due-v.para<120)v.posa='parata';else v.posa='guardia';v.x-=v.verso*.45;v.piega=-v.verso*.05*min(1,s/300);
  if(s>AVVISO_V){v.piega=0;v.x0=v.x;v.x1=max(110,min(890,jx+v.verso*120));if(abs(v.x1-v.x0)<150)v.x1=max(110,min(890,v.x0+v.verso*230));v.preso=false;vaiV(v,'affondo','affondo');suono('capitana_affondo',.55);suono('fendente',.6);for(let i=0;i<8;i++)schegge(g,v.x-q.cam,TERRA_P2-4,1,['#c08a4c','#8a5a32'],2.4)}
 }else if(v.stato==='affondo'){
  const u=min(1,s/AFFONDO_V);v.x=tra(v.x0,v.x1,1-(1-u)**2);
  ctx.save();ctx.globalAlpha=.3*(1-u);const [sx,w,h,p]=POSE_V.affondo;for(const k of[1,2,3]){ctx.save();ctx.translate(int(tra(v.x0,v.x,1-k*.22)-q.cam),TERRA_P2+2);ctx.scale(-v.verso,1);ctx.drawImage(disP2('capitana'),sx,0,w,h,-p,-h,w,h);ctx.restore()}ctx.restore();
  if(!v.preso&&(jx-v.x)*v.verso>-30&&(jx-v.x)*v.verso<112&&q.alto<82){v.preso=true;feritoP2(g,14,v.x-q.cam)}
  if(u>=1){if(v.preso){vaiV(v,'guardia','guardia');v.attesa=900;provaV(q)}else{v.lama=null;vaiV(v,'piantata','piantata');suono('spada_legno',.7);scuoti(g,4,180);schegge(g,v.x-q.cam+v.verso*54,TERRA_P2-4,14,['#c08a4c','#8a5a32','#5a3018'],3.6)}}
 }else if(v.stato==='piantata'){
  v.trema=mod(s,620)<260;const lx=v.x-q.cam+v.verso*50,ly=TERRA_P2-32;v.lama=[lx,ly];
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,lx,ly,52+10*Math.sin(due/90),'255,230,130',.6);ctx.restore();
  if(s>PIANTATA_V){v.trema=false;vaiV(v,'guardia','guardia');v.attesa=1000;suono('fendente',.3);schegge(g,lx,TERRA_P2-4,8,['#c08a4c','#5a3018'],3);provaV(q)}
 }else if(v.stato==='disarmata'){
  v.verso=jx<v.x?-1:1;if(s>260&&s<1500&&v.x>90&&v.x<910)v.x-=v.verso*.8;v.trema=false;
  if(s>APERTA_V||v.vita<=v.minimo&&v.minimo>0){v.x0=v.x;v.x1=v.spada.x1;vaiV(v,'riprende','disarmata')}
 }else if(v.stato==='riprende'){ // un balzo fino alla sciabola
  const u=min(1,s/620);v.x=tra(v.x0,v.x1,u);v.y=88*Math.sin(u*Math.PI);v.verso=v.x1<v.x0?-1:1;v.vola=true;
  if(u>=1){v.y=0;v.vola=false;v.spada=null;v.minimo=null;vaiV(v,'guardia','guardia');v.attesa=1100;suono('parata',.35);sollevaV(g,v.x-q.cam)}
 }
 q.frustate=colpita=>{
  if(v.stato==='piantata'&&v.lama&&colpita(v,v.x-q.cam-84,TERRA_P2-120,168,120)){ // la frusta le porta via la sciabola
   const lato=jx<v.x?-1:1,via=v.x-lato*210; // la lama vola lontano da Jonny; se li' finisce il ponte, dall'altra parte
   v.trema=false;v.minimo=max(0,v.vita-FINESTRA_V);v.spada={x0:v.x+v.verso*50,x1:via<80||via>920?v.x+lato*210:via,da:due};vaiV(v,'disarmata','disarmata');v.verso=lato;
   suono('coltello',.7);suono('parata',.6);scuoti(g,6,220);g.score+=100;schegge(g,v.lama[0],v.lama[1],18,['#ffffff','#ffe45c','#c8d0e8'],5);diceP2(q,'My sword!',1500,boccaV(q));riuscitoV(q)
  }else if(v.stato==='disarmata'&&v.vita>v.minimo&&colpita(v,v.x-q.cam-30,TERRA_P2-125,60,120))feriscV(g,q,g.pietra?16:10,v.x-q.cam,TERRA_P2-70)
  else if((v.stato==='guardia'||v.stato==='avviso')&&colpita(v,v.x-q.cam-30,TERRA_P2-125,60,120))paraV(g,q,v.x-q.cam+v.verso*26,TERRA_P2-70)
 };
 colpiV(g,q,(danno,x,y)=>{
  if(v.stato==='disarmata'){if(v.vita>v.minimo||!v.minimo)feriscV(g,q,danno,x,y);return true}
  if(v.stato==='piantata'){schegge(g,x,y,5,['#ffffff','#c42c30'],2.6);suono('colpo_giacca',.25,90);return true} // la giacca foderata di ferro: conta solo toglierle la lama
  if(v.stato==='riprende')return false;
  paraV(g,q,x,y);return true
 });
 const p=v.spada;
 if(p){const u=min(1,(due-p.da)/720),x=tra(p.x0,p.x1,u)-q.cam,y=u<1?TERRA_P2-34-170*Math.sin(u*Math.PI):TERRA_P2-30;sciabolaV(ctx,x,y,u<1?u*15:Math.PI+.28);if(u>=1){if(una('pianta'+p.da,true))suono('spada_legno',.5);if(onda(due,3)>.3)stella(ctx,x+5,y-16,8)}}
 if(v.stato==='piantata'&&v.lama){const [x,y]=v.lama;for(let i=0;i<3;i++){const z=Math.sin(due/110+i*2.1);if(z>0)stella(ctx,int(x-v.verso*(i*11-10)),int(y+18-i*20),int(6+8*z))}}
 return v.vita<=0
}
function sollevaV(g,x){for(let i=0;i<10;i++)schegge(g,x+casoP2(-26,26),TERRA_P2-3,1,['#d8b48a','#a8845c'],2)}

// --- Giro 2: l'occhio che chiama i cannoni
const SEGUE_V=2300,FERMA_V=720,CADE_V=330,ALTA_V=150,CASSA_V=430;
function cannonataV(g,q,x){ // la palla arriva dove guardava l'occhio
 const X=x-q.cam,jx=g.jonny_x+34;scoppioP2(g,q,X,TERRA_P2-24,1.35);suono('esplosione',.7);scuoti(g,11,420);g.schegge&&schegge(g,X,TERRA_P2-10,20,['#8a5a32','#5a3018','#ffb43a'],5.5);
 if(!g.inScena&&abs(jx-X)<74&&q.alto<92)feritoP2(g,14,X);
 for(const s of q.soldati)if(s.vita>0&&s.stato!=='corda'&&abs(s.x+PERNO_S-X)<100){s.scudo=false;lanciaSoldato(g,q,s,s.x+PERNO_S<X?-1:1,-18)}
 if(q.cassa&&abs(q.cassa.x-x)<70){q.cassa=null;suono('legno_spezza',.7);schegge(g,X,TERRA_P2-30,26,['#a86a34','#6d3d1c','#d99a54'],6);lasciaGemme(q,X,TERRA_P2-40,3)}
 const T=q.torri.find(T=>!T.rotta&&abs(T.x-x)<76);if(!T)return false;
 T.rotta=due;q.palle=q.palle.filter(p=>p.di!==T);scoppioP2(g,q,T.x-q.cam,TERRA_P2-60,1.7);suono('torretta',.8);scuoti(g,16,800);schegge(g,T.x-q.cam,TERRA_P2-60,40,['#ffffff','#ffe45c','#ff9a2a','#5a5a70','#33334a'],7.5);g.score+=300;lasciaGemme(q,T.x-q.cam,TERRA_P2-60,5);
 feriscV(g,q,50,...occhioV(q));return true
}
function torrettaV(g,q,ctx,T,i){
 const x=T.x-q.cam,jx=g.jonny_x+34,im=disP2(T.rotta?'cannone_rotto':'cannone'),t=due-(T.colpo??-1e9),rinculo=t<260?9*(1-t/260):0;
 if(!T.rotta){T.verso=tra(T.verso??-1,jx<x?-1:1,.18);
  if(!g.inScena&&!T.carica&&due>(T.prossimo??=due+1800+1700*i)&&abs(jx-x)>120&&q.palle.length<1){T.carica=due;suono('soldato_ricarica',.35)}
  if(T.carica&&due-T.carica>700){T.carica=null;T.colpo=due;T.prossimo=due+casoP2(3300,4300);const s=T.verso<0?-1:1;q.palle.push({x:x+s*76,y:TERRA_P2-66,v:s*4.4,di:T});suono('cannone',.55);scuoti(g,4,180)}}
 ctx.save();ctx.translate(int(x-Math.sign(T.verso||-1)*rinculo),TERRA_P2+3);ctx.imageSmoothingEnabled=false;ctx.scale(T.rotta?1:-(abs(T.verso)<.2?.2*Math.sign(T.verso||-1):T.verso),1);ctx.drawImage(im,-im.width*.6,-im.height);ctx.restore();
 if(T.carica){const s=T.verso<0?-1:1,u=(due-T.carica)/700;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+s*78,TERRA_P2-66,16+30*u,'255,140,50',.9*u);ctx.restore()}
 if(T.rotta){fiammaA(ctx,x+4,TERRA_P2-34,54,64+8*Math.sin(due/120),i);for(let k=0;k<6;k++){const u=mod(due/1900+k/6,1),l=8+26*u;ctx.globalAlpha=.4*(1-u);ctx.fillStyle='#241a2c';ctx.fillRect(int(x-l/2+16*Math.sin(due/400+k)),int(TERRA_P2-70-130*u),int(l),int(l))}ctx.globalAlpha=1}
}
function palleV(g,q,ctx){
 q.palle=q.palle.filter(p=>{p.x+=p.v;if(p.x<-30||p.x>830)return false;if(!g.inScena&&toccaJonny(g,p.x,p.y,8)){feritoP2(g,12,p.x);suono('masso',.4);return false}
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x-p.v*3,p.y,24,'255,130,50',.5);ctx.restore();for(const [r,c] of[[11,'#0e0a14'],[9,'#3a3a50'],[4,'#7a7e98']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(int(p.x-(r<5?3:0)),int(p.y-(r<5?3:0)),r,0,7);ctx.fill()}return true})
}
function giroOcchio(g,q,ctx,una,t){
 const v=q.ves,jx=g.jonny_x+34+q.cam,sale=dolce((t-300)/1500),R=q.raggio;v.x=890;v.y=ALTA_V*sale;v.verso=-1;v.vola=true;v.posa=due-v.colpita<700?'disarmata':'punta';
 pedanaV(ctx,v.x-q.cam,TERRA_P2-v.y);if(una('sale',t>300)){suono('catena',.5);suono('corda',.4)}
 const c=q.cassa;if(c){const im=images['passaggio_pezzi.png'].img,[a,b,w,h]=PEZZI_PASSAGGIO.botte;for(const [dx,dy] of[[-26,0],[28,0],[0,-50]])ctx.drawImage(im,a,b,w,h,int(c.x-q.cam+dx-w/2),TERRA_P2-h+3+dy,w,h)}
 q.torri.forEach((T,i)=>torrettaV(g,q,ctx,T,i));palleV(g,q,ctx);
 colpiV(g,q,(danno,x,y)=>{paraV(g,q,x,y);return true});
 if(sale>=1&&!R)q.raggio={stato:'mostra',x:760,da:due};
 if(R){
  const s=due-R.da,vai=k=>{R.stato=k;R.da=due};
  if(R.stato==='mostra'){R.x=tra(760,CASSA_V,dolce(s/1500));if(s>1500){vai('ferma');suono('occhio',.6);suono('cannone_lontano',.5)}} // la prima volta fa vedere come funziona, su una pila di barili
  else if(R.stato==='segue'){if(!g.inScena)R.x+=max(-2.75,min(2.75,jx-R.x));if(una('ronza'+R.da,true))suono('raggio_occhio',.35);if(s>SEGUE_V){vai('ferma');suono('occhio',.6);suono('cannone_lontano',.5)}}
  else if(R.stato==='ferma'&&s>FERMA_V)vai('cade');
  else if(R.stato==='cade'&&s>CADE_V){
   const primo=!q.fatti.prima;q.fatti.prima=true;const giusto=cannonataV(g,q,R.x);vai('pausa');
   if(giusto){riuscitoV(q);if(v.vita>0){q.frase=null;diceP2(q,'My guns!\nYou little pest!',2200,boccaV(q));q.ondaV=due+1600}}else if(!primo)provaV(q)
  }else if(R.stato==='pausa'&&s>(v.vita<60?800:1200))vai('segue');
  if(R.stato!=='pausa'){
   const [ox,oy]=occhioV(q),X=R.x-q.cam,Y=TERRA_P2+4,ferma=R.stato!=='segue'&&R.stato!=='mostra',k=ferma?(Math.floor(due/60)%2?1:.45):.7;
   ctx.save();ctx.globalCompositeOperation='lighter';for(const [l,a] of[[11,.16],[5,.35],[2,.95]]){ctx.globalAlpha=a*k;ctx.strokeStyle=l<3?'#ffd0b0':'#ff3a22';ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(X,Y);ctx.stroke()}ctx.globalAlpha=1;alone(ctx,ox,oy,34,'255,60,30',.9);ctx.restore();
   ctx.save();ctx.translate(X,Y);ctx.globalAlpha=k;ctx.strokeStyle='#ff3a22';ctx.lineWidth=3;const z=ferma?1-.25*min(1,s/FERMA_V):1+.06*Math.sin(due/120);ctx.beginPath();ctx.ellipse(0,0,56*z,11*z,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,26*z,5*z,0,0,7);ctx.stroke();ctx.fillStyle='#ff3a22';for(const [a,b,w,h] of[[-70*z,-1,22,3],[48*z,-1,22,3],[-1,-17*z,3,8],[-1,9*z,3,8]])ctx.fillRect(a,b,w,h);ctx.restore();
   if(R.stato==='cade'){const u=s/CADE_V,x=X+130*(1-u),y=tra(-60,TERRA_P2-10,u);ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<8;i++)alone(ctx,x+i*7,y-i*30,20-i*2,'255,150,60',.5-.05*i);ctx.restore();ctx.fillStyle='#0e0a14';ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill();ctx.fillStyle='#7a7e98';ctx.fillRect(int(x-6),int(y-7),5,5)}
  }
 }
 // soldati: pochi alla volta, e dopo la prima torretta anche uno scudo davanti alla seconda
 const vivi=q.soldati.filter(s=>s.vita>0);
 q.ondaV??=due+9000;
 if(!g.inScena&&due>q.ondaV&&vivi.length<1){q.ondaV=due+10500;const lati=jx<500?[640,740]:[60,170];lati.forEach((x,i)=>calaSoldato(q,x,{da:due+i*600}));if(v.vita<60){const T=q.torri.find(T=>!T.rotta);if(T){calaScudo(q,T.x-q.cam-PERNO_S,0);Object.assign(q.soldati.at(-1),{lato0:-74,da:due+900})}}}
 for(const s of vivi)if(s.scudo&&due>=s.da)muoviScudo(g,q,s,{x:(q.torri.find(T=>!T.rotta)??q.torri[0]).x});
 return v.vita<=0
}

// --- Giro 3: il ponte crolla. pezzi: [disegno, x del bordo sinistro nel fondale, da dove a dove si cammina, altezza, dove sta il piano nel disegno]
const PEZZI_V=[['pezzo_a',-132,-20,176,0,40],['pezzo_c',300,310,408,18,36],['pezzo_c',528,538,636,64,36],['pezzo_b',716,724,905,34,42]],CADE_P=1500,TORNA_V=3600,TIRA_V=3500,CAM_3=100;
const pianiV=q=>q.pezzi?q.pezzi.map(p=>[p.x0+p.dx,p.x1+p.dx,p.stato==='via'?-9e3:p.h-p.giu,0]):[];
function sfondoCrolloV(ctx,q){
 const c=q.cam;ctx.drawImage(disP2('nave_cielo'),int(-c*.5),0);
 for(let i=0;i<4;i++){const n=nuvolaTramonto(i%3),x=mod(i*420-due*(.05+.02*i),1500)-320;ctx.globalAlpha=.75;ctx.drawImage(n,int(x-c*.6),int(520+18*(i%2)),int(n.width*(1.4+.2*i)),int(n.height*1.4))}ctx.globalAlpha=1;
 for(let i=0;i<9;i++){const u=mod(due/(3000+1500*caso(i))+caso(i+4),1);ctx.save();ctx.translate(int(900*caso(i+12)-c*.8),int(-40+700*u));ctx.rotate(due/(260+200*caso(i))+i);ctx.fillStyle='#1c0f22';const l=8+16*caso(i+7);ctx.fillRect(-l,-3,2*l,6);ctx.fillStyle='#5a3426';ctx.fillRect(-l+2,-2,2*l-4,3);ctx.restore()} // assi che cadono
}
function disegnaPezziV(g,q,ctx){
 q.pezzi.forEach((p,i)=>{
  const [n,x]=PEZZI_V[i],im=disP2(n),X=x+p.dx-q.cam,Y=TERRA_P2-p.h+p.giu-PEZZI_V[i][5];if(p.stato==='via')return;
  for(const u of i===3?[.12,.9]:i?[.16,.84]:[.62])catenaA(ctx,X+im.width*u,Y+20,X+im.width*u+(u-.5)*26,-30,0); // appesi al pallone
  const sc=p.preso?3*Math.sin(due/26):0;ctx.save();ctx.translate(int(X+im.width/2+sc),int(Y+im.height/2));ctx.rotate(p.gira||0);ctx.drawImage(im,-im.width/2,-im.height/2);ctx.restore();
  fiammaA(ctx,X+im.width-(i===0?30:22),Y+62,30,40,i);if(i===0)fiammaA(ctx,X+150,Y+66,26,34,2)
 })
}
function occhioAperto(q){return q.ves.stato==='tira'}
function giroCrollo(g,q,ctx,una,t){
 const v=q.ves,s=due-v.da,jx=g.jonny_x+34+q.cam,casa=q.pezzi[3];v.verso=-1;v.x=785;v.y=casa.h-casa.giu;
 q.pezzi.forEach((p,i)=>{
  if(p.molla&&due>p.molla){p.molla=null;p.preso=false;p.stato='cade';p.da=due;suono('legno_spezza',.7);suono('esplosione',.4);scuoti(g,8,420)}
  const u=due-p.da;p.dx=i===3?0:5*Math.sin(due/1300+i*2);
  if(p.stato==='sta'){p.giu=5*Math.sin(due/900+i*1.7);p.gira=.012*Math.sin(due/800+i)}
  else if(p.stato==='cade'){p.giu=u*u*.00042;p.gira=(i%2?1:-1)*u*.0002;if(p.giu>560){p.stato='via';p.da=due}}
  else if(p.stato==='via'&&u>TORNA_V-1200){p.stato='torna';p.da=due;suono('catena',.4)} // la catena regge: il rottame rimbalza su
  else if(p.stato==='torna'){p.giu=560*(1-dolce(u/1300));p.gira=0;if(u>1300)p.stato='sta'}
 });
 const [ox,oy]=occhioV(q),bocca=[v.x-q.cam-66,TERRA_P2-v.y-POSE_V.uncino[2]+26],spara=v.stato==='mira'||v.stato==='lancia'||v.stato==='tira';if(v.stato!=='accusa')v.posa='uncino';
 q.mire=[[ox,oy]];
 if(v.stato==='attesa'){if(s>v.attesa&&!g.inScena){vaiV(v,'mira');suono('soldato_ricarica',.5)}}
 else if(v.stato==='mira'){
  if(s<620){const su=q.sopra;let i=su!=null&&su<3?su:q.pezzi.slice(0,3).map((p,i)=>[p.stato==='sta'?abs((p.x0+p.x1)/2-jx):1e9,i]).sort((a,b)=>a[0]-b[0])[0][1];if(q.pezzi[i].stato!=='sta')i=[0,1,2].find(k=>q.pezzi[k].stato==='sta')??0;v.mira=i;const p=q.pezzi[i];v.mx=max(p.x0+20,min(p.x1-14,jx))}
  const p=q.pezzi[v.mira],X=v.mx-q.cam,Y=TERRA_P2-p.h+p.giu-30;ctx.save();ctx.globalAlpha=.35+.35*(Math.floor(due/70)%2);ctx.strokeStyle='#ff5a30';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.lineDashOffset=-due/20;ctx.beginPath();ctx.moveTo(...bocca);ctx.lineTo(X,Y);ctx.stroke();ctx.restore();
  if(s>1050){vaiV(v,'lancia');v.preso=false;suono('uncino',.6);suono('capitana_affondo',.45);scuoti(g,3,140)}
 }else if(v.stato==='lancia'){
  const p=q.pezzi[v.mira],X=v.mx-q.cam,Y=TERRA_P2-p.h+p.giu-(s<200?30:12),l=Math.hypot(X-bocca[0],Y-bocca[1]),u=min(1,s*.62/l),x=tra(bocca[0],X,u),y=tra(bocca[1],Y,u);v.gancio=[x,y];
  if(!v.preso&&!g.inScena&&toccaJonny(g,x,y,6)){v.preso=true;feritoP2(g,14,x)}
  if(u>=1){vaiV(v,'tira');p.preso=true;suono('spada_legno',.6);suono('catena',.6);scuoti(g,5,220);schegge(g,x,y,14,['#c08a4c','#8a5a32','#ffb43a'],4)}
 }else if(v.stato==='tira'){
  const p=q.pezzi[v.mira],u=s/TIRA_V;v.gancio=[v.mx+p.dx-q.cam,TERRA_P2-p.h+p.giu-12];p.gira=.05*u*(1+.4*Math.sin(due/50));
  if(una('tira'+int(s/900)+v.da,true))suono('catena',.3);
  if(Math.floor(due/90)%3===0)schegge(g,ox,oy,1,['#ff5a30','#ffe45c','#ffffff'],3.2);
  if(s>TIRA_V){p.preso=false;p.stato='cade';p.da=due;suono('legno_spezza',.7);suono('esplosione',.4);scuoti(g,8,420);vaiV(v,'attesa');v.attesa=casoP2(900,1400);v.gancio=null;provaV(q)}
 }else if(v.stato==='accusa'&&s>1300){vaiV(v,'attesa','uncino');v.attesa=800}
 if(v.gancio&&(v.stato==='lancia'||v.stato==='tira')){const [x,y]=v.gancio;catenaA(ctx,bocca[0],bocca[1],x+14,y-6,v.stato==='tira'?3*Math.sin(due/30):16);const im=disP2('uncino');ctx.save();ctx.translate(int(x),int(y));ctx.rotate(Math.atan2(y-bocca[1],x-bocca[0])-Math.PI/2);ctx.drawImage(im,-im.width/2,-im.height+16);ctx.restore()}
 // l'occhio: scoperto solo mentre riavvolge, e solo una freccia carica lo rompe
 for(const d of g.arco?.dardi??[])if(!d.via&&!d.colpiti.has(v)&&Math.hypot(d.x-ox,d.y-oy)<40){
  d.colpiti.add(v);d.via=true;
  if(occhioAperto(q)&&d.forza>=.9){
   const p=q.pezzi[v.mira];v.gancio=null;feriscV(g,q,50,ox,oy);if(v.vita>0)p.molla=due+1100;else p.preso=false /* l'uncino strappato si porta via il rottame: bisogna planare altrove */;suono('vetro',.8);suono('sole',.6);scuoti(g,12,520);g.score+=300;schegge(g,ox,oy,34,['#ffffff','#ff5a30','#ffe45c','#c98a2e'],7);riuscitoV(q);if(v.vita>0)vaiV(v,'accusa','disarmata')
  }else{copriV(v);paraV(g,q,ox-14,oy)}
 }
 colpiV(g,q,(danno,x,y,d)=>{if(d)return false;if(y<oy+34&&due-(v.sprecoDa??-1e9)>700){v.sprecoDa=due;if(v.stato!=='accusa'&&(v.sprechi=(v.sprechi??0)+1)%5===0)provaV(q)}if(y<oy+34||coperta(v))copriV(v);if(coperta(v))paraV(g,q,ox+casoP2(-8,14),oy+casoP2(-4,16));else paraV(g,q,x,y);return true});
 q.frustate=null;
 // chi cade risale su un rottame, ammaccato
 if(g.jonny_y>640&&!g.inScena){
  suono('jonny_caduta',.4);feritoP2(g,16,g.jonny_x);if(g.life>0){const i=[0,1,2].find(k=>q.pezzi[k].stato==='sta')??0,p=q.pezzi[i];if(p.stato!=='sta')Object.assign(p,{stato:'sta',giu:0,preso:false,molla:null});Object.assign(g,{is_jumping:false,jump_count:15,planata:null,jonny_x:(p.x0+p.x1)/2-34-q.cam});q.sopra=i;q.alto=p.h;suono('corda',.6)}
 }
 return v.vita<=0
}

// --- Il ciclo
const INIZIO_V=[760,890,785];
function entraV(g,q,i){
 Object.assign(q,{tappa:'duello',giro:i,quart:null,fase:'lotta',da:due,entrato:due,fatti:{},cam:i===2?48:i===1?CAM_V:60,su:0,pende:0,alto:0,sopra:null,abisso:i===2,appeso:null,slancio:0,mira:-1,frase:null,parla:null,frustate:null,passa:null,soldati:[],volanti:[],bombe:[],pallottole:[],gemme:[],scoppi:[],scarabei:[],ganci:[],frecce:[],mire:[],gente:[],presa:null,avvisaScudo:null,
  ves:nuovaV(INIZIO_V[i],i===1?{posa:'punta',stato:'punta'}:i===2?{posa:'uncino',stato:'attesa',attesa:1600}:{}),prove:0,detto:false,capito:false,scrittaV:false,luce:null,raggio:null,palle:[],torri:i===1?[{x:300},{x:655}]:[],cassa:i===1?{x:CASSA_V+50}:null,ondaV:null,finito:null,
  pezzi:i===2?PEZZI_V.map(([,,x0,x1,h])=>({x0,x1,h,dx:0,giu:0,gira:0,stato:'sta',da:due})):null});
 q.nave.bersaglio=false;TERRA_P2=i===2?470:TERRA_V;
 Object.assign(g,{costume:true,life:vitaPiena(g),vita:vitaPiena(g),colpito:null,jonny_x:i===2?30:i===1?148:150,is_jumping:false,jump_count:15,planata:null,inScena:i===0,scatto:null,schegge:[]});if(i===2)q.sopra=0;
 g.jonny_y=TERRA_P2-PIEDI;g.bullets.length=0;if(g.arco?.dardi)g.arco.dardi=[];g.animazione=null
}
function* duelloP2(g,q,giro=0){
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o);g.arco=null;clearKeys();spostaTela(0,0);entraV(g,q,giro);
 while(true){
  const t=due-q.da,v=q.ves,i=q.giro,crollo=i===2,fine=q.finito;pygame.event.get();
  g.keys=g.inScena?{}:{...keys,...tap};
  const meta=crollo?max(48,min(CAM_3,(g.jonny_x+q.cam-180)*.3)):max(0,min(CAM_V,(g.jonny_x+34+q.cam+v.x)/2-400)),dx=(meta-q.cam)*.06;if(abs(dx)>.05)scorriV(g,q,dx); // la camera tiene in vista tutti e due
  advanceBullets(g);if(crollo){sfondoCrolloV(ctx,q);disegnaPezziV(g,q,ctx)}else sfondoPonteV(ctx,q);
  if(i===0&&una('intro',t>0)){q.alto=560;g.is_jumping=true;g.jump_count=-6}
  if(i===0&&g.inScena){
   if(!aiutiV[0]&&una('dice',t>1500))diceP2(q,'No serpent. No friends.\nJust you, boy.',2600,boccaV(q));
   if(t>1900&&tap.Enter)q.frase=null;chiamaEnter=q.frase?due:chiamaEnter;
   if(t>(aiutiV[0]?900:1700)&&!q.frase){g.inScena=false;clearKeys();q.via=due;v.da=due}
  }else q.via??=due;
  if(crollo&&una('rompe',t>700))diceP2(q,'You are breaking\nmy ship!',2400,boccaV(q));
  let vinto=false;
  if(i===1)vinto=giroOcchio(g,q,ctx,una,t); // la pedana e le torrette stanno dietro a lei
  if(i===0)vinto=giroSciabola(g,q,ctx,una,t);
  if(crollo)vinto=giroCrollo(g,q,ctx,una,t);
  camminaV(g,q);disegnaV(ctx,q);
  if(vinto&&!fine){q.finito=due;q.frase=null;q.frustate=null;v.trema=false;v.copre=-1e9;q.luce=null;q.palle=[];q.pallottole=[];for(const s of q.soldati)if(s.vita>0){s.scudo=false;lanciaSoldato(g,q,s)}aiutiV[i]=false;fineGiroV(g,q)}
  for(const s of q.soldati)if(s.vita>0&&due>=s.da&&!s.scudo)muoviSoldatoP2(g,q,s);
  q.soldati=q.soldati.filter(s=>s.vita>0?s.x>-300:due-s.morto<(s.lancio?1900:1000));
  for(const s of q.soldati)if(due>=s.da){disegnaSoldatoP2(ctx,s);if(s.scudo)disegnaScudo(ctx,s)}
  frustataColpisce(g);aggiornaFrusta(g);
  if(una('atterra',i===0&&t>300&&!g.is_jumping)){suono('golem_passo',.4);scuoti(g,4,200)}
  muoviJonnyQ(g,q,crollo?-30:6,crollo?800-68:732,pianiV(q));
  muoviGemme(g,q,ctx);pallottoleP2(g,q);
  drawPlayerAndFire(g);
  dardiAlba(g);dardiP2(g,q);
  for(const b of q.pallottole)pallottola(ctx,b.x,b.y,b.vx,b.vy);
  disegnaScoppiP2(ctx,q);disegnaSchegge(g);disegnaDanni(g);disegnaNumeriFrusta(g);faville(ctx,crollo?22:i?12:5,q.cam);
  if(fine)chiudiGiroV(g,q,ctx,due-fine);
  disegnaHud(g);
  if(!fine||i<2){v.life=((2-i)*100+max(0,v.vita))/3;v.scia??=v.life/100;barraNemico(g,v,500,40,270,'CAPTAIN VESPER');ctx.fillStyle='#1a0d14';for(const k of[1,2])ctx.fillRect(500+90*k-1,40,3,10)}
  const n=due-(q.via??due);if(q.via&&n<2400&&!fine)fasciaTitolo(ctx,n,'CAPTAIN VESPER',TITOLI_V[i],'#ff7a5a');else if(!fine)aiutaV(g,q);
  fraseP2(ctx,q);
  const buio=fine&&due-fine>FINE_V[i]-420?fascia01(due-fine,FINE_V[i]-420,FINE_V[i]-20):1-fascia01(due-q.entrato,0,420);if(buio>0){ctx.fillStyle=(i===1&&fine||i===2&&!fine?'rgba(255,214,150,':'rgba(20,6,16,')+buio+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);
  if(g.life<=0){aiutiV[i]=true;q.luce=null;spostaTela(0,0);yield* g.game_over()}
  yield 1000/60;
  if(fine&&due-fine>FINE_V[i]){if(i===2)return;entraV(g,q,i+1)}
 }
}
const scorriV=(g,q,dx)=>{scorriP2(g,q,dx);for(const p of q.palle)p.x-=dx};
const FINE_V=[1900,3000,4300]; // quanto dura il passaggio al giro dopo
function fineGiroV(g,q){
 const v=q.ves,i=q.giro;g.inScena=true;clearKeys();suono('capitana_colpita',.6);
 if(i===0){v.stato='fuga';v.da=due;v.posa='disarmata';v.verso=-1;v.x0=v.x}
 if(i===1){suono('esplosione',.8);scuoti(g,18,2600)}
 if(i===2){v.posa='rotto';v.stato='rotto';suono('capitana_sconfitta',.8);q.frase=null}
}
function chiudiGiroV(g,q,ctx,t){
 const v=q.ves,i=q.giro,una=(k,o)=>volta(q,k,o);
 if(i===0){const u=min(1,t/800);v.stato='fuga';v.x=tra(v.x0,890,u);v.y=70*Math.sin(u*Math.PI);v.vola=u<1;v.verso=u<1?1:-1} // balza verso l'argano
 if(i===1){for(let k=0;k<9;k++)if(una('botto'+k,t>k*290)){scoppioP2(g,q,60+700*caso(k+3),TERRA_P2-20-60*caso(k),1.4);suono(k%2?'esplosione':'legno_spezza',.6)}if(una('sirena',t>500))suono('eruzione',.5)}
 if(i===2){
  v.posa='rotto';v.trema=t<1400;if(una('occhio',t>350))diceP2(q,'My eye!\nI cannot see!',2400,boccaV(q));
  const [x,y]=occhioV(q);for(let k=0;k<5;k++){const u=mod(due/700+k/5,1),l=5+12*u;ctx.globalAlpha=.6*(1-u);ctx.fillStyle='#2a2230';ctx.fillRect(int(x+10*u-l/2),int(y-10-50*u),int(l),int(l))}ctx.globalAlpha=1
 }
}
