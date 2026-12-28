'use strict';
// ---- Parte 2: la citta' di Karu sul dorso dell'albatros --------------------------------------------------------------
// Dopo il volo Jonny scende dal serpente e gira a piedi, un quartiere dopo l'altro (parte2_quartieri.js). Chi gli sta vicino parla da solo;
// le armi sono sempre in mano a Jonny; gli abitanti, se un colpo li sfiora, si abbassano e protestano.
// Le botteghe sono chiuse: cosa vendono e' ancora da decidere. Disegni: p2_citta.py. Il fondale non va mai specchiato.
if(PARTE2)for(const n of['citta','mulino','panno0','panno1','panno2','martello','giocattolo','bambina','anziana','fabbra','erborista','guardia','mercante'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
SUOLI_P2.citta=567;
const LARGA_C=1280,USCITA_C=1236;
// x nella strada; verso: il disegno guarda a destra
const GENTE_C=[
 {n:'fabbra',x:166,verso:1,dice:[]}, // vende la seconda pistola: le parole sono in parte2_armi.js
 {n:'bambina',x:480,verso:1,da:436,a:528,dice:['You rode the serpent?!\nLook, I have a flying bird too!']},
 {n:'mercante',x:794,verso:-1,dice:['Green gems! Keep them safe.\nThere are thieves in the sky.','I sell everything!\nWell... not today.']},
 {n:'guardia',x:1118,verso:-1,dice:['The iron airship is still out there.\nMeet me at the lookout.']}
];
const FIAMME_C=[[385,230,1],[385,385,1],[262,440,.9],[523,407,.8],[695,417,.9],[980,432,.8],[660,443,.7],[12,268,1],[627,302,.9],[1250,400,1]]; // lanterne e finestre
const PANNI_C=[[403,222],[449,235],[499,226]];
const boccaC=(q,s)=>()=>[s.x-q.cam+s.verso*12,TERRA_P2-disP2(s.n).height+10];

function cartelloC(ctx,x,y,corda,testo,seme){ // una tavoletta appesa, dondola col vento
 const s=scritta(testo,2),w=s.width+22,h=s.height+12;
 ctx.save();ctx.translate(int(x),int(y));ctx.rotate(.045*Math.sin(due/620+seme));
 ctx.fillStyle='#3a2416';for(const l of[-1,1])ctx.fillRect(int(l*(w/2-9))-1,0,3,corda);
 for(const [m,c] of[[0,'#26122c'],[2,'#6b4326'],[4,'#8a5a32']]){ctx.fillStyle=c;ctx.fillRect(int(-w/2)+m,corda+m,w-2*m,h-2*m)}
 ctx.fillStyle='#734826';ctx.fillRect(int(-w/2)+4,corda+int(h/2),w-8,2);ctx.drawImage(s,int(-s.width/2),corda+6);ctx.restore()
}
function sfondoCitta(ctx,q){
 const cam=int(q.cam),ora=due;
 ctx.drawImage(disP2('citta'),cam,0,800,600,0,0,800,600);
 ctx.save();ctx.translate(-cam,0);
 const chiude=mod(ora,5200),p=chiude<340?Math.sin(chiude/340*Math.PI):0; // l'albatros sbatte l'occhio
 if(p>.05){ctx.save();ctx.beginPath();ctx.ellipse(969,60,23,18,.12,0,7);ctx.clip();ctx.fillStyle='#d9c3cc';ctx.fillRect(944,40,52,40*p);ctx.fillStyle='#5a3a48';ctx.fillRect(944,int(40+40*p)-3,52,3);ctx.restore()}
 for(let i=0;i<6;i++){const u=mod(ora/4200+i/6,1),l=8+22*u;ctx.globalAlpha=.34*(1-u)*min(1,u*6);ctx.fillStyle='#efe2ea';ctx.beginPath();ctx.arc(128+60*u*u+6*Math.sin(ora/500+i),34-70*u,l,0,7);ctx.fill()}ctx.globalAlpha=1; // il camino
 ctx.save();ctx.translate(721,87);ctx.rotate(ora/1500);ctx.drawImage(disP2('mulino'),-72,-72);ctx.restore();
 PANNI_C.forEach(([x,y],i)=>{const im=disP2('panno'+i),h=im.height;for(let r=0;r<h;r+=2)ctx.drawImage(im,0,r,im.width,2,x+Math.round(5*(r/h)*Math.sin(ora/300-r*.07-i*.8)),y+r,im.width,2)});
 ctx.globalCompositeOperation='lighter';
 FIAMME_C.forEach(([x,y,k],i)=>alone(ctx,x,y,46*k,'255,170,70',.3+.1*Math.sin(ora/(140+40*caso(i))+i*2)+.06*Math.sin(ora/53+i)));
 alone(ctx,112,452,120+10*Math.sin(ora/90),'255,120,40',.4+.1*Math.sin(ora/70)); // la fucina
 for(let i=0;i<9;i++){const u=mod(ora/900+caso(i),1);ctx.globalAlpha=1-u;ctx.fillStyle=u<.4?'#ffe45c':'#ff8a2a';ctx.fillRect(int(92+42*caso(i+20)+8*Math.sin(ora/200+i)),int(462-64*u),3,3)}
 ctx.restore();ctx.globalAlpha=1;
 cartelloC(ctx,250-cam,330,14,q.insegna??'CLOSED',0);cartelloC(ctx,846-cam,404,10,'CLOSED',2)
}
function piumeC(ctx,q){ // piume portate dal vento, davanti a tutto
 for(let i=0;i<5;i++){const x=mod(due*(.07+.03*caso(i))+caso(i+9)*1000-q.cam*1.15,960)-80,y=120+80*i+40*Math.sin(due/900+i*2);ctx.save();ctx.translate(int(x),int(y));ctx.rotate(.6*Math.sin(due/500+i));ctx.globalAlpha=.85;ctx.fillStyle='#8a7a94';ctx.fillRect(-8,-1,18,4);ctx.fillStyle='#ffffff';ctx.fillRect(-8,-3,14,4);ctx.fillRect(-5,-4,8,2);ctx.restore()}
}

// --- Gli abitanti: respirano, sbattono gli occhi, si voltano verso Jonny
function muoviAbitante(g,q,s,jx){
 const d=jx-s.x,vicino=abs(d)<(s.da?100:130);
 s.cammina=false;
 if(s.va!=null){const r=s.va-s.x;if(abs(r)>5){s.cammina=true;s.verso=r<0?-1:1;s.x+=s.verso*(s.vel??2.2);return}s.va=null;s.da=null}
 if(vicino&&abs(d)>6)s.verso=d<0?-1:1;
 else if(!vicino&&s.da){s.cammina=true;if(s.x>s.a)s.verso=-1;else if(s.x<s.da)s.verso=1;s.x+=s.verso*1.5}
 else if(!vicino)s.verso=s.casa;
 s.batte=s.n==='fabbra'&&!vicino
}
function disegnaAbitante(ctx,q,s){
 const im=disP2(s.n),w=im.width/2,h=im.height,sx=s.x-q.cam;if(sx<-90||sx>890)return;
 const parla=q.frase&&q.parla===s,occhio=mod(due+s.seme*900,3300+s.seme*420)<130?w:0,v=int(h*.6),passo=due/75;
 const giu=parla?+(Math.sin(due/75)>.2):+(Math.sin(due/430+s.seme*2)>0),su=s.cammina?int(2.5*abs(Math.sin(passo))):0;
 ctx.fillStyle='rgba(30,12,20,.32)';ctx.beginPath();ctx.ellipse(int(sx),TERRA_P2+1,w*.36,5,0,0,7);ctx.fill();
 ctx.save();ctx.translate(int(sx),TERRA_P2+3);ctx.scale(s.verso,1);ctx.translate(-int(w/2),-h);
 if(s.cammina){ // i due stivali vanno per conto loro
  const p=int(h*.8),m=int(w*.45),a=Math.sin(passo),b=-a;
  ctx.drawImage(im,occhio,p,m,h-p,int(3*Math.cos(passo)),p-int(5*max(0,a)),m,h-p);ctx.drawImage(im,occhio+m,p,w-m,h-p,m-int(3*Math.cos(passo)),p-int(5*max(0,b)),w-m,h-p);
  ctx.drawImage(im,occhio,0,w,p+1,0,-su,w,p+1)
 }else{ctx.drawImage(im,occhio,v,w,h-v,0,v,w,h-v);ctx.drawImage(im,occhio,0,w,v,0,giu,w,v)}
 if(s.n==='fabbra'){ // alza il martello, poi picchia: il ferro e' sull'incudine
  const f=s.ferro&&due-s.ferro,vera=f>=0&&f<2*COLPO_M,t=vera?mod(f,COLPO_M)*1250/COLPO_M:mod(due-s.nato,1250),a=!(s.ferro?vera:s.batte)?0:t<560?-1.5*dolce(t/560):t<700?-1.5:t<790?tra(-1.5,-.35,(t-700)/90):tra(-.35,0,(t-790)/460);
  ctx.save();ctx.translate(50,57+giu);ctx.rotate(a);ctx.drawImage(disP2('martello'),-1,-11);ctx.restore();
  if(s.batte&&!s.ferro&&t>=780&&s.prima<780){s.scintille=due;suono('legno_incastro',.12)}
  s.prima=t
 }
 if(s.n==='bambina'&&!s.senza){ctx.save();ctx.translate(43,49+(s.cammina?-su:giu));ctx.rotate(s.cammina?-.25+.35*Math.sin(due/110):.12*Math.sin(due/300));ctx.drawImage(disP2('giocattolo'),-6,-15);ctx.restore()}
 ctx.globalCompositeOperation='lighter';
 if(s.n==='erborista'){alone(ctx,49,39+giu,26+4*Math.sin(due/260),'70,190,255',.55);for(let i=0;i<3;i++){const u=mod(due/1100+i/3,1);ctx.globalAlpha=1-u;ctx.fillStyle='#bff4ff';ctx.fillRect(int(48+4*Math.sin(due/180+i*2)),int(27-22*u),2,2)}}
 if(s.n==='anziana')alone(ctx,57,35+giu,26+3*Math.sin(due/120),'255,190,80',.5);
 ctx.restore();ctx.globalAlpha=1;
 const f=due-(s.scintille??-1e9);if(f<260){ctx.fillStyle='#fff3b0';for(let i=0;i<8;i++){const a=-Math.PI*caso(i+3),r=f*.16*(.5+caso(i));ctx.fillRect(int(sx+s.verso*42+Math.cos(a)*r),int(TERRA_P2-66+Math.sin(a)*r+f*f*.0003),3,3)}}
}

// Il serpente intero, piccolo e nitido: si disegna a parte, poi si rimpicciolisce. X,Y = dove sta Karu.
// Risponde falso quando anche la punta della coda e' uscita a destra: chi lo fa andare via lo disegna fino a li'.
let telaDrago;
function dragoPiccolo(g,q,X,Y,k,a,conJonny){
 const ctx=g.screen.ctx,W=2560,H=560,ox=1480,oy=180;telaDrago??=blank(W,H);const c=telaDrago.getContext('2d');
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.translate(ox,-oy);
 tuttoS=true;disegnaDrago(c,q);tuttoS=false;
 if(conJonny){g.screen.context=c;disegnaJonny(g,430,int(dorsoP2(q,464)-PIEDI));g.screen.context=ctx}
 ctx.save();ctx.translate(X,Y);ctx.rotate(a);ctx.scale(k,k);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(telaDrago,-600-ox,oy-470);ctx.restore();
 const p=puntoS(q.serpe,LUNGO_S-8)??q.serpe.anelli.at(-1);
 return X+((p.x-600)*Math.cos(a)-(p.y-470)*Math.sin(a)-KARU.coda[2]*q.serpe.k)*k<800
}
function voloViaC(g,q){ // posati Jonny e la frase, Karu riparte: resta legato alla strada, dietro alla gente, finche' la coda non e' uscita
 const v=q.volo;if(!v)return;
 const s=(due-v.da)/1000;
 if(!dragoPiccolo(g,q,v.x+210*s*s-q.cam,v.y+7*Math.sin(due/400)-26*s*s,.6,-.1*dolce(s/1.6)))q.volo=null
}
function continuaP2(g,ctx,t){ // la fascia di chiusura, poi il buio
 const a=fascia01(t,0,600),s=scritta('TO BE CONTINUED...',5,'#ffffff','#7dffa0'),m=scritta('GEMS: '+(g.gemme||0),3,'#ffffff','#7dffa0'),b=fascia01(t,3300,4100);
 ctx.globalAlpha=.66*a;ctx.fillStyle='#12081e';ctx.fillRect(0,236,800,104);ctx.globalAlpha=a;ctx.drawImage(s,int(400-s.width/2),252);ctx.drawImage(m,int(400-m.width/2),302);ctx.globalAlpha=1;
 if(b>0){ctx.fillStyle='rgba(0,0,0,'+b+')';ctx.fillRect(0,0,800,600)}
}

// Un colpo passa vicino a un abitante: nessuno si fa male, ma lo dice
const PROTESTE_C=['WATCH IT!','NOT HERE, HERO!','HEY! MIND MY HAT!'];
function protestaC(g,q){
 if(q.passa||q.fase!=='gira'||due-(q.protesta??-1e9)<5000||q.frase&&due-q.frase.da<1800)return;
 for(const o of[...g.bullets,...(g.arco?.dardi??[])]){
  const s=q.gente.find(s=>!s.muta&&s.va==null&&abs(schermoC(q,s.x)-o.x)<24&&o.y>TERRA_P2-110&&o.y<TERRA_P2);
  if(s){q.protesta=due;diceP2(q,PROTESTE_C[q.proteste=((q.proteste??-1)+1)%PROTESTE_C.length],1500,boccaC(q,s));return}
 }
}
const ARRIVO_C=1700; // ms: il serpente si ferma sopra la strada
function* cittaP2(g,q,parti=0){
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o),nato=due;
 Object.assign(q,{tappa:'citta',giu:0,dx:0,calma:1,karuPosa:'su',vuoto:false,soldati:[],ganci:[],bombe:[],viste:new Set(),favori:new Set(g.favoriP2??FAVORI_C.slice(0,parti)),piani:[]});
 q.nave.bersaglio=false;
 Object.assign(g,{life:vitaPiena(g),vita:vitaPiena(g),colpito:null});g.arco=null;clearKeys();spostaTela(0,0);entraQuartiere(g,q,parti);
 if(!parti){q.fase='scende';q.entrato=q.scendeDa=null;Object.assign(g,{jonny_x:430,jonny_y:-200,inScena:true})}
 while(true){
  const t=due-q.da,Q=QUARTIERI_C[q.quart],larga=Q.larga??LARGA_C,saluto=q.fase==='saluto',cammina=q.passa?q.passa.verso>0:saluto&&g.jonny_x+34+q.cam<905;pygame.event.get();
  g.keys=q.passa?{[q.passa.verso>0?'ArrowRight':'ArrowLeft']:true}:saluto?(cammina?{ArrowRight:true}:{}):g.inScena?{}:{...keys,...tap};
  if(q.abisso||vicinoFabbra(g,q))delete g.keys.KeyS;if(q.appeso){delete g.keys.KeyA;delete tap.KeyA} // nei giardini S aggancia gli anelli
  if(!q.passa&&!q.blocca){
   if(g.jonny_x>380&&q.cam<larga-800)scorriP2(g,q,min(g.jonny_x-380,larga-800-q.cam,q.abisso?14:8));
   if(g.jonny_x<300&&q.cam>0&&!saluto)scorriP2(g,q,-min(300-g.jonny_x,q.cam,q.abisso?14:8))
  }
  advanceBullets(g);
  Q.sfondo(ctx,q);voloViaC(g,q);
  const jx=g.jonny_x+34+q.cam;
  if(q.fase==='scende'){ // il serpente si ferma sopra la strada, Jonny salta giu'
   // prima parla, fermo; poi Jonny salta; solo quando e' a terra Karu riparte (voloViaC)
   const X=tra(-260,430,dolce(t/ARRIVO_C)),Y=tra(180,290,dolce(t/ARRIVO_C))+7*Math.sin(due/400),K=.6;
   if(una('casa',t>ARRIVO_C))diceP2(q,'THIS IS MY HOME, JONNY.\nMEET MY PEOPLE.',2700,()=>q.bocca);
   if(q.frase)chiamaEnter=due;if(tap.Enter&&t>ARRIVO_C+300)q.frase=null;
   if(q.fatti.casa&&!q.frase)q.scendeDa??=due;
   const u=q.scendeDa==null?0:min(1,(due-q.scendeDa)/620),x0=X-102,y0=Y+(dorsoP2(q,464)-470-PIEDI)*K;
   q.bocca=[X-14,Y-92];
   dragoPiccolo(g,q,X,Y,K,0,u<=0);for(const s of q.gente){muoviAbitante(g,q,s,-999);disegnaAbitante(ctx,q,s)}
   if(u>0){
    if(una('salto',true)){suono('jonny_salto',.5);q.salto=[x0+34*K-34,y0]}
    g.is_jumping=u<1;g.jump_count=int(tra(8,-14,u));g.jonny_x=tra(q.salto[0],286,u);g.jonny_y=tra(q.salto[1],TERRA_P2-PIEDI,u*u)-46*Math.sin(u*Math.PI);
    const k=tra(K,1,u);ctx.save();ctx.translate(g.jonny_x+34,g.jonny_y);ctx.scale(k,k);disegnaJonny(g,-34,0);ctx.restore();
    if(u>=1&&una('atterra',true)){suono('golem_passo',.35);scuoti(g,3,160);if(g.animazione)sollevaPolvere(g.animazione,320,TERRA_P2-2,10,1.6)}
   }
   fraseP2(ctx,q);applicaScossa(g);piumeC(ctx,q);const n=1-fascia01(due-nato,0,600);if(n>0){ctx.fillStyle='rgba(255,226,190,'+n+')';ctx.fillRect(0,0,800,600)}
   if(u>=1){ // il verso del serpente e un colpo d'aria, senza parole
    q.volo={da:due,x:X,y:290};suono('serpente_sibilo',.4);suono('mostro_ruggito',.25);suono('fendente',.35);if(g.animazione)sollevaPolvere(g.animazione,430,TERRA_P2-2,14,2.4);
    q.fase='gira';q.da=due;q.frase=null;g.inScena=false;g.is_jumping=false;g.jump_count=15;clearKeys()}
   yield 1000/60;continue
  }
  for(const s of q.gente){muoviAbitante(g,q,s,s.muta||s.ferro?-999:jx);disegnaAbitante(ctx,q,s)}
  q.mire=[];if(!q.passa&&!saluto)Q.vive(g,q,ctx,una,jx);
  proveFabbra(g,q,ctx);fabbraVende(g,q,ctx);
  frustataColpisce(g);protestaC(g,q);
  aggiornaFrusta(g);muoviJonnyQ(g,q,q.passa?-90:6,q.passa?920:760,Q.piani(q));
  muoviGemme(g,q,ctx);
  // chi e' vicino parla: ogni volta che si torna, la battuta dopo
  const chi=g.is_jumping||q.alto>30||q.passa||saluto?null:q.gente.filter(s=>!s.muta&&s.va==null&&abs(s.x-jx)<(s.n==='fabbra'?104:66)).sort((a,b)=>abs(a.x-jx)-abs(b.x-jx))[0];
  if(chi&&chi!==q.parla&&!(q.frase&&due-q.frase.da<900)){q.parla=chi;chi.parlato=due;diceP2(q,chi.dice[chi.detto++%chi.dice.length],4200,boccaC(q,chi))}
  else if(q.parla&&!chi&&abs(q.parla.x-jx)>220){if(q.frase&&due-q.frase.da>1500&&!q.parla.muta)q.frase=null;if(!q.frase)q.parla=null}
  if(!q.passa&&!saluto&&!q.blocca&&!g.inScena){
   if(jx>larga-LARGA_C+USCITA_C&&q.quart<QUARTIERI_C.length-1)q.passa={da:due,verso:1};
   else if(q.quart&&g.jonny_x<=8&&q.cam<=0&&g.keys.ArrowLeft&&due-q.entrato>600)q.passa={da:due,verso:-1};
   if(q.passa){g.inScena=true;clearKeys();q.frase=null}
  }
  if(saluto)salutoC(g,q,ctx,una,t);
  yield* chiudiQuadroP2(g,q,ctx,()=>{
   Q.davanti?.(ctx,q);piumeC(ctx,q);if(q.quart===2)contaFiori(ctx,q);favoriHud(g,ctx,q);
   if(saluto){const l=fascia01(t,CANNONE_C+800,CANNONE_C+1250);if(l>0){ctx.fillStyle='rgba(255,214,150,'+l+')';ctx.fillRect(0,0,800,600)}} // il primo colpo di cannone
   if(saluto)q.velo=t<SCENETTA_C?fascia01(t,SCENETTA_C-450,SCENETTA_C-30):1-fascia01(t,SCENETTA_C,SCENETTA_C+600); // buio prima e dopo la scenetta
   lampoCostume(g,ctx);
   if(!saluto&&!q.passa){
    const cura=q.gente.some(s=>s.detto);
    if(q.nuovo&&t<3000)fasciaTitolo(ctx,t,Q.nome,Q.sotto,'#7dffa0');
    else if(avvisoProve(g,q))consiglio(g,avvisoProve(g,q));
    else if(Q.avviso?.(g,q))consiglio(g,Q.avviso(g,q));
    else if(!q.frase){
     if(!q.quart&&!cura)consiglio(g,'WALK UP TO PEOPLE TO TALK');
     else if(!q.quart&&q.volanti.some(s=>s.stato==='gira'&&s.vita>0))consiglio(g,'S: WHIP THE THIEF!');
     else if(q.quart===1&&q.uccello?.stato==='pala'&&q.sopra===2)consiglio(g,'S: WHIP THE WOODEN BIRD!');
     else if(q.quart===3&&q.blocca)consiglio(g,q.spie.fatte===3&&g.pistole2?'D: SWAP WEAPON':q.spie.fatte?SPIE_C-q.spie.fatte+' TO GO':conPistole(g)?'JUMP AND HOLD A':'HOLD A: THE CROSSBOW AIMS BY ITSELF');
     else if(q.quart===3&&venderebbe(g)&&(g.gemme||0)>=PREZZO_PISTOLA&&t<9000)consiglio(g,'THE BLACKSMITH IS BACK IN THE STREET');
     if(q.quart<3&&q.favori.has(FAVORI_C[q.quart]))frecciaDestra(ctx,730,400)
    }
   }
   const buio=q.passa?fascia01(due-q.passa.da,60,460):q.entrato?1-fascia01(due-q.entrato,0,420):0;
   if(buio>0){ctx.fillStyle='rgba(30,12,40,'+buio+')';ctx.fillRect(0,0,800,600)}
  });
  if(q.pergamena){q.pergamena=false;yield* pergamenaP2(g,q,ctx);continue}
  if(q.passa&&due-q.passa.da>480)entraQuartiere(g,q,q.quart+q.passa.verso,q.passa.verso<0);
  if(saluto&&t>SCENETTA_C-30&&una('scenetta',true)){ // le lanterne si vedono da lontano: poi si riprende da qui, anche con Invio
   const prima=due;g.colpito=null;yield* scenetta(g,16,VERSI_LANTERNE);
   q.brano='silenzio';q.frase=null;q.da+=due-prima;q.lanterneDa+=due-prima;for(const s of q.gente)s.parlato+=due-prima;clearKeys();spostaTela(0,0)
  }
  if(q.fase==='saluto'&&due-q.da>CANNONE_C+1300){q.abisso=false;return}
 }
}
