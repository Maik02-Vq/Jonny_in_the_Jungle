'use strict';
// ---- Parte 2: il Capitano attacca la citta' di Karu -------------------------------------------------------------------
// Dopo le lanterne del belvedere. Tre tratti: la strada in fiamme (da destra a sinistra), la torre da scalare con la frusta mentre
// il fuoco sale, i tetti che si inclinano perche' tre catene tirano la citta'. Poi arriva il Capitano, solo la sagoma: il suo aspetto
// e il duello sono da decidere. Le x sono nel fondale, non sullo schermo. Disegni: p2_attacco.py.
if(PARTE2)for(const n of['attacco','torre','ripiano','capitano'])files['p2_'+n+'.png']??='p2_'+n+'.webp';

// --- Il fuoco: tre fiamme vive su una tela piccola, ingrandite a quadretti. Le usano tutti i tratti
const FUOCO_W=26,FUOCO_H=36,TINTE_FUOCO=[null,[122,26,24,170],[178,42,22,240],[222,78,24,255],[246,128,32,255],[255,178,52,255],[255,222,104,255],[255,250,205,255]];
let fuocoA;
const TAVOLA_A=Array.from({length:4096},(_,i)=>caso(i+11));
function rumoreA(x,y){ // onde morbide
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),n=(p,r)=>TAVOLA_A[(p*67+r*131)&4095];
 return tra(tra(n(i,j),n(i+1,j),u),tra(n(i,j+1),n(i+1,j+1),u),v)
}
function fuocoVivo(){
 const W=FUOCO_W*3,f=fuocoA??=(()=>{const c=blank(W,FUOCO_H);return{c,x:c.getContext('2d'),d:new ImageData(W,FUOCO_H),da:-1e9}})();
 if(due>=f.da&&due-f.da<66)return f.c;
 f.da=due;const T=due/1000;
 for(let y=0;y<FUOCO_H;y++)for(let i=0;i<W;i++){
  const k=int(i/FUOCO_W),alto=1-(y+.5)/FUOCO_H,x=(i%FUOCO_W+.5)/FUOCO_W*2-1+.22*alto*Math.sin(T*3.1+k*2+alto*4),n=.65*rumoreA(i*.21+k*40,y*.15+T*4.6)+.35*rumoreA(i*.45+k*70,y*.32+T*7.4);
  const v=1.32-alto*1.12-abs(x)**2.2*1.05-n*(.25+.95*alto)-max(0,.05+.3*x*x-alto)*7,q=v<=0?0:min(7,1+int(v*7.4)),t=TINTE_FUOCO[q],p=(y*W+i)*4;
  if(t)f.d.data.set(t,p);else f.d.data[p+3]=0
 }
 f.x.putImageData(f.d,0,0);return f.c
}
function fiammaA(ctx,x,y,w,h,i=0){ // x = centro, y = base
 if(x<-w||x>800+w||h<3)return;
 const c=fuocoVivo();ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y-h*.3,max(w,h)*.8,'255,120,40',.3+.08*Math.sin(due/70+i*3));ctx.restore();
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));if(i%2)ctx.scale(-1,1);ctx.drawImage(c,(i%3)*FUOCO_W,0,FUOCO_W,FUOCO_H,-w/2,-h,w,h);ctx.restore()
}
function faville(ctx,n,cam=0){for(let i=0;i<n;i++){const u=mod(due/(2600+1900*caso(i))+caso(i+7),1);ctx.globalAlpha=1-u;ctx.fillStyle=i%3?'#ff9a3a':'#ffe08a';const l=i%4?3:4;ctx.fillRect(int(mod(1000*caso(i+30)-cam*1.1+60*u+18*Math.sin(due/300+i),860)-30),int(620-640*u),l,l)}ctx.globalAlpha=1}

// --- Strada: a ogni abitante la sua ondata. Un muro di fuoco chiude la via finche' non e' salvo
const POSTI_A=[
 {n:'mercante',x:1010,muro:850,soldati:[-150,110],grazie:'My gems can burn.\nYou saved ME!'},
 {n:'bambina',x:730,muro:560,soldati:[-190,-60,150],grazie:"Karu's serpent will come!\nI know it!"},
 {n:'erborista',x:440,muro:285,soldati:[-160,130,210],dona:true,grazie:'A moonpetal potion, for you!\nDrink it and go on, Jonny!'},
 {n:'fabbra',x:166,muro:null,soldati:[120,220,300,390],grazie:'They are CHAINING the roofs!\nClimb the old tower, quick!'}
];
const INCENDI_A=[[60,300,120,150],[210,250,90,110],[398,190,110,140],[560,330,100,120],[655,230,80,90],[770,300,130,160],[1010,330,110,130],[1190,270,140,170]]; // tetti e balconi
function sfondoStradaA(ctx,q){
 sfondoCitta(ctx,q);
 ctx.save();ctx.globalCompositeOperation='multiply';const s=ctx.createLinearGradient(0,0,0,600);s.addColorStop(0,'#5a4a94');s.addColorStop(.55,'#c4688a');s.addColorStop(1,'#d08a78');ctx.fillStyle=s;ctx.fillRect(0,0,800,600);ctx.restore();
 INCENDI_A.forEach(([x,y,w,h],i)=>{
  const X=x-q.cam;if(X<-150||X>950)return;
  for(let k=0;k<7;k++){const u=mod(due/3400+k/7+i*.13,1),l=(20+60*u)*w/110;ctx.globalAlpha=.42*Math.sin(u*Math.PI);ctx.fillStyle=u<.25?'#6a3040':'#2a2036';ctx.fillRect(int(X-l/2+70*u+10*Math.sin(due/500+k)),int(y-h*.5-190*u-l/2),int(l),int(l))}
  ctx.globalAlpha=1;fiammaA(ctx,X,y,w,h,i)
 });
 rivoltaP2(ctx,q); // la gente che si ribella (parte2_rivolta.js)
 for(const p of POSTI_A){const m=q.muri?.[p.n];if(!p.muro||m==='via')continue;const u=m?1-fascia01(due-m,300,900):1;for(let k=0;k<3;k++)fiammaA(ctx,p.muro-q.cam+(k-1)*30,TERRA_P2+6,74,(k===1?200:150)*u,k);
  if(m)for(let k=0;k<12;k++){const t=(due-m)/1500-k*.03;if(t<0||t>1)continue;ctx.globalAlpha=.7*(1-t);ctx.fillStyle='#dfe6f4';const l=14+34*t;ctx.fillRect(int(p.muro-q.cam-50+100*caso(k)-l/2),int(TERRA_P2-30-150*t-l/2),int(l),int(l))}ctx.globalAlpha=1;
  if(m&&due-m>1500)q.muri[p.n]='via'
 }
}
// La pozione blu, fatta con i fiori dei giardini: vola dalle mani dell'erborista a quelle di Jonny, che la beve e guarisce
const POZIONE_A=[900,1550,2050,3300]; // lanciata, presa, bevuta, finito l'effetto
function boccettaA(ctx,x,y,a,k=1){
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,34*k+4*Math.sin(due/90),'80,170,255',.8);ctx.restore();
 ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);ctx.scale(k,k);
 for(const [c,X,Y,w,h] of[['#141a3a',-4,-15,8,7],['#141a3a',-9,-8,18,18],['#141a3a',-7,-10,14,22],['#8a5a32',-2,-14,4,4],['#cfe8ff',-2,-9,4,3],['#2f7bff',-7,-4,14,12],['#5ab8ff',-7,-4,14,4],['#e8f8ff',-5,-2,3,6]]){ctx.fillStyle=c;ctx.fillRect(X,Y,w,h)}
 ctx.restore()
}
function pozioneA(g,q,ctx,una,s,u){
 const [via,presa,beve,fine]=POZIONE_A,x=g.jonny_x+34,y=g.jonny_y+30;if(u<via-250||u>fine)return;
 if(una('pozione',u>via))suono('fendente',.3);
 if(u<presa){const k=max(0,(u-via)/(presa-via));boccettaA(ctx,tra(s.x-q.cam+s.verso*30,x,k),tra(TERRA_P2-62,y,k)-30*Math.sin(k*Math.PI),k*6.283,1.2);return}
 if(una('presa',true))suono('presa',.5);
 if(u<beve){q.pozione=[x,y-14*fascia01(u,presa,beve-200),-1.1*fascia01(u,presa+120,beve-120)];return}
 q.pozione=null;
 if(una('bevuta',true)){suono('reliquia_appare',.5);g.pienaDa=g.life;schegge(g,x,y,26,['#5ab8ff','#2f7bff','#e8f8ff'],4.5)}
 const k=(u-beve)/(fine-beve);if(g.life>0)g.life=g.vita=max(g.life,tra(g.pienaDa,vitaPiena(g),dolce(k*1.6)));
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y+18,90+10*Math.sin(due/80),'80,170,255',.75*(1-k));ctx.restore();
 for(let i=0;i<14;i++){const w=mod(k*2.2+i/14,1),l=i%3?5:8;ctx.globalAlpha=(1-w)*(1-k*.6);ctx.fillStyle=i%2?'#5ab8ff':'#cfe8ff';ctx.fillRect(int(x+44*Math.sin(i*2.4+w*3)-l/2),int(y+62-120*w),l,l)}ctx.globalAlpha=1
}
function vitaStradaA(g,q,ctx,una,jx,t,vivi){
 const n=q.nave;n.x=tra(n.x,500+130*Math.sin(due/3600),.012);n.y=tra(n.y,70,.02);n.k=1.5;
 if(una('gridano',t>2700&&!q.frase))diceP2(q,'BURN IT DOWN!\nBRING ME THE FEATHER!',2600,()=>[n.x+70,n.y+96]);
 const p=POSTI_A[q.posto],s=p&&q.gente.find(s=>s.n===p.n);if(!p)return;
 if(!s.lotta){
  if(t>1500&&abs(jx-p.x)<330){s.lotta=due;q.prossima=due+2600;p.soldati.forEach((dx,i)=>calaSoldato(q,max(20,min(720,p.x+dx-q.cam-PERNO_S)),{da:due+i*520}));if(!q.frase)diceP2(q,['HELP!','JONNY! OVER HERE!','THE HERBS ARE ON FIRE!','GET OFF MY FORGE!'][q.posto],1900,boccaC(q,s),q.posto?undefined:'mercante')}
  return
 }
 if(!s.salvo){
  if(due>q.prossima&&vivi.length){q.prossima=due+2500;bombaP2(q,max(40,min(760,g.jonny_x+34+casoP2(-90,90))))}
  if(due-s.lotta>p.soldati.length*520+900&&!vivi.length){ // salvo: un secchio d'acqua sul fuoco, poi scappa
   s.salvo=due;s.trema=false;q.salvati++;g.score+=150;diceP2(q,p.grazie,p.muro?2700:3600,boccaC(q,s));lasciaGemme(q,s.x-q.cam,TERRA_P2-80,4);suono('vittoria',.3);if(p.muro){s.verso=-1;s.secchio=due}
  }
  return
 }
 const u=due-s.salvo;
 if(s.secchio){const v=(u-250)/520;if(v>0&&v<1){const x=tra(s.x-20,p.muro,v)-q.cam,y=TERRA_P2-50-90*Math.sin(v*Math.PI);for(let i=0;i<14;i++){ctx.fillStyle=i%3?'#7fc4ff':'#ffffff';ctx.fillRect(int(x+40*(caso(i)-.5)+i*2),int(y+26*(caso(i+9)-.5)),5,5)}}if(una('acqua'+p.n,v>=1)){q.muri[p.n]=due;suono('acqua_tuffo',.6);scuoti(g,3,200)}}
 const dopo=p.dona?POZIONE_A[3]+200:2300;if(p.dona)pozioneA(g,q,ctx,una,s,u);
 if(una('va'+p.n,u>(p.dona?dopo:s.secchio?2300:700))){s.muta=s.unito=true;s.va=SCENE_R.find(r=>r.n===p.n).x;s.vel=3.4} // chi e' salvo non sparisce: si unisce agli altri (parte2_rivolta.js)
 if(una('via'+p.n,u>dopo))q.posto++
}

// --- Torre: S vicino a un anello e la frusta tira su. Sotto sale il fuoco, dall'alto cadono travi accese
const PIANI_A=[[430,668,290],[132,366,580],[434,668,870],[372,690,1160]],ANELLI_A=[[386,262],[410,552],[390,842],[326,1132]],SALITA_A=936,TERRA_TORRE=540,PRESA_A=245,FUOCO_DANNO=15,FUOCO_SOTTO=210; // vita persa nel fuoco; quanto sta sotto la pedana quando si riparte
function scorriSuP2(g,q,dy){ // la camera sale: tutto scende
 q.su+=dy;TERRA_P2+=dy;const f=g.frusta;
 for(const l of[g.bullets,g.schegge,g.animazione?.polvere,g.arco?.dardi,f?.onde,f?.numeri,q.soldati,q.volanti,q.pallottole,q.gemme,q.scoppi,q.travi])for(const p of l??[]){p.y+=dy;if(p.suolo!=null)p.suolo+=dy;p.scia?.forEach(s=>{s[1]+=dy})}
 if(g.colpito)g.colpito.y+=dy
}
function sfondoTorre(ctx,q){
 ctx.drawImage(disP2('torre'),0,936-int(q.su),800,600,0,0,800,600);
 const im=disP2('ripiano');
 PIANI_A.forEach(([a,b,h],i)=>{const y=int(TERRA_P2-h);if(y<-120||y>640)return;
  for(let x=a;x<b;x+=234){const w=min(234,b-x);ctx.drawImage(im,0,0,w,im.height,x,y-6,w,im.height)}
  ctx.fillStyle='#1a0f1c';for(const x of[a,b-4])ctx.fillRect(x,y-4,4,30)});
 const an=disP2('anello');
 ANELLI_A.forEach(([x,h],i)=>{const y=TERRA_P2-h;if(y<-60||y>660)return;const vicino=q.mira===i;
  ctx.fillStyle='#1a0f1c';ctx.fillRect(x-7,int(y)-74,14,30);ctx.fillStyle='#7a4a28';ctx.fillRect(x-4,int(y)-71,8,24);
  if(vicino){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,62,'255,220,90',.8+.2*Math.sin(due/80));ctx.restore()}
  ctx.drawImage(an,int(x-40),int(y-71));if(onda(due,1.3,i)>.8)stella(ctx,x+16,int(y-14),6)})
}
function guardiaA(q,x,piano,da=due){const h=PIANI_A[piano][2];q.soldati.push({x:x-PERNO_S,y:TERRA_P2-h-94,suolo:TERRA_P2-h,piano,vita:100,i:q.soldati.length,stato:'riposo',da,verso:-1,colpito:-1e9})}
function muoviGuardiaA(g,q,s){ // sta sul suo ripiano e spara quando Jonny e' alla sua altezza
 const t=due-s.da,sx=s.x+PERNO_S,vai=stato=>{s.stato=stato;s.da=due};s.verso=g.jonny_x+34<sx?-1:1;
 if(s.stato==='riposo'){if(t>650&&abs(g.jonny_y-s.y)<70)vai('mira')}
 else if(s.stato==='mira'){if(t>AVVISO_S+120){vai('colpo');const [x,y]=boccaSoldato(s.x,s.y,s.verso);q.pallottole.push({x,y,vx:s.verso*5,vy:0});suono('soldato_sparo',.4)}}
 else if(t>COLPO_S+500)vai('riposo')
}
function vitaTorre(g,q,ctx,una,jx,t,vivi){
 const mano=()=>g.jonny_y+26,premeS=keys.KeyS||tap.KeyS,colpoS=premeS&&!q.sGiu;q.sGiu=premeS;
 if(una('gemme',true))for(const [x,h] of[[500,330],[550,330],[600,330],[180,620],[230,620],[280,620],[500,910],[550,910],[600,910]])q.gemme.push({x,y:TERRA_P2-h,vx:0,vy:0,da:due-500,ferma:true});
 if(una('g1',q.su>150))guardiaA(q,190,1);
 if(una('g2',q.su>420)){guardiaA(q,620,2);volanteP2(q,{x:-90,y:120,tx:90,ty:170,attesa:1500})}
 if(una('g3',q.su>700)){volanteP2(q,{x:890,y:90,tx:710,ty:150,attesa:1100})}
 if(q.sopra!=null||!g.is_jumping)q.lasciato=null; // fra un anello e l'altro serve un appoggio
 q.mira=-1;let meglio=PRESA_A;
 if(!q.tiro)ANELLI_A.forEach(([x,h],i)=>{const d=Math.hypot(x-jx,TERRA_P2-h-mano());if(d<meglio&&TERRA_P2-h<mano()-30&&(q.lasciato==null||due-q.lascia>1500&&q.lasciato===i)){meglio=d;q.mira=i}});
 if(colpoS&&q.mira>=0){q.tiro={i:q.mira,da:due,x:g.jonny_x,alto:q.alto};q.sopra=null;q.usati=(q.usati||0)+1;g.is_jumping=true;g.jump_count=1;g.jonny_whip_sound.stop();g.jonny_whip_sound.play();suono('corda',.6)}
 if(q.tiro){
  const T=q.tiro,[x,h]=ANELLI_A[T.i],u=max(0,(due-T.da-110)/330),k=min(1,u*u*(3-2*u));q.alto=tra(T.alto,h-108,u>1?1:k);g.jonny_x=tra(T.x,x-34,u>1?1:k);
  lineaFrusta(ctx,g.jonny_x+34+6*(g.animazione?.verso??1),g.jonny_y+22,x,TERRA_P2-h+18,due-T.da<200?9*(1-(due-T.da)/200):0);
  if(u>=1){q.tiro=null;q.lasciato=T.i;q.lascia=due;g.jump_count=14;suono('jonny_salto',.5);schegge(g,x,TERRA_P2-h+18,8,LAMPO,2.6)}
 }
 // il fuoco sale, sempre a ridosso; chi lo tocca rimbalza in alto
 if(t>3200)q.fuoco=min(925,max(q.fuoco+.62,q.alto-430));
 for(const s of q.soldati)if(s.vita>0&&s.suolo>(q.fuocoY??900)+10)ferisciP2(g,q,s,200,s.x+PERNO_S,s.y+60); // il fuoco prende anche loro

 const y=q.fuocoY=min(TERRA_P2-q.fuoco,592);
 if(!g.is_jumping&&!q.tiro)q.base=q.sopra; // l'ultima pedana dove ha messo i piedi (null: il suolo)
 if(!q.tiro&&g.jonny_y+88>y){ // nel fuoco: perde vita e riparte da li', col fuoco piu' in basso
  suono('corsa_fuoco',.5);suono('jonny_caduta',.4);schegge(g,jx,y,16,['#ffe45c','#ff8a2a','#ef3524'],4);
  const [a,b,h]=PIANI_A[q.base??-1]??[104,276,0];scorriSuP2(g,q,-min(q.su,max(0,TERRA_P2-h-430)));q.fuoco=min(q.fuoco,h-FUOCO_SOTTO);q.fuocoY=min(TERRA_P2-q.fuoco,592);q.travi=[];q.pallottole=[];q.trave=due+2200;
  Object.assign(q,{alto:h+60,sopra:null,slancio:0,lasciato:null,entrato:due});Object.assign(g,{jonny_x:(a+b)/2-34,jonny_y:TERRA_P2-PIEDI-h-60,is_jumping:true,jump_count:-1,planata:null,colpito:null});feritoP2(g,FUOCO_DANNO,g.jonny_x)
 }
 // travi accese: prima l'avviso, poi cadono
 if(q.su>120&&q.su<880&&due>(q.trave??0)){q.trave=due+2700;q.travi.push({x:max(150,min(650,jx+casoP2(-70,70))),y:-60,da:due})}
 q.travi=q.travi.filter(b=>{
  const s=due-b.da;if(s<750){b.y=-60;const z=scritta('!',5,'#ffffff','#ff4a30');if(Math.floor(due/90)%2)ctx.drawImage(z,int(b.x-z.width/2),14);return true}
  b.y+=6.6;const a=s/260;fiammaA(ctx,b.x,b.y+8,64,92,1);ctx.save();ctx.translate(int(b.x),int(b.y));ctx.rotate(.4*Math.sin(a));for(const [w,h,c] of[[62,20,'#1a0f1c'],[58,16,'#5a3018'],[58,5,'#c0602a']]){ctx.fillStyle=c;ctx.fillRect(-w/2,-h/2,w,h)}ctx.restore();
  if(!g.inScena&&abs(b.x-jx)<44&&b.y>g.jonny_y&&b.y<g.jonny_y+90){feritoP2(g,9,b.x);schegge(g,b.x,b.y,16,['#ffe45c','#ff8a2a','#5a3018'],4);suono('legno_spezza',.5);return false}
  return b.y<y+30
 })
}
function davantiTorre(ctx,q){
 const y=int(q.fuocoY??620);if(y>598)return;
 for(let i=0;i<8;i++)fiammaA(ctx,50+i*100,y+46,150,120+22*Math.sin(due/300+i*2),i);
 if(y<600){ctx.fillStyle='#ffb43a';ctx.fillRect(0,y+34,800,600);ctx.fillStyle='#ffe08a';ctx.fillRect(0,y+60,800,600)}
}

// --- Tetti: tre catene tirano la citta'. Chi tiene lo scudo lo porta via solo Karu, quando la balestra lo segna
const CATENE_A=[{x:430,su:[1000,150],pende:-.055,soldati:[-150],scudi:[70]},{x:730,su:[1070,170],pende:.085,soldati:[-170,150],scudi:[-60]},{x:985,su:[1180,180],pende:-.115,soldati:[-280,-170],scudi:[-80,60]}];
const CAM_TETTI=[76,404],SU_TETTI=69,COLPI_CATENA=4;
function catenaA(ctx,x0,y0,x1,y1,molla,luce){
 const n=int(Math.hypot(x1-x0,y1-y0)/15),a=Math.atan2(y1-y0,x1-x0);
 for(let i=0;i<=n;i++){const u=i/n,x=tra(x0,x1,u)+molla*Math.sin(u*Math.PI)*.4,y=tra(y0,y1,u)+molla*Math.sin(u*Math.PI);ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);ctx.fillStyle='#140c18';if(i%2){ctx.fillRect(-11,-4,22,8);ctx.fillStyle=luce||'#4c5068';ctx.fillRect(-9,-2,18,4)}else{ctx.fillRect(-11,-8,22,16);ctx.fillStyle=luce||'#767c98';ctx.fillRect(-9,-6,18,12);ctx.fillStyle='#140c18';ctx.fillRect(-5,-2,10,4)}ctx.restore()}
}
function sfondoAttacco(ctx,q){
 const c=q.cam;ctx.drawImage(disP2('attacco'),-int(c),-SU_TETTI);
 [[700,430,90,110],[655,495,60,60],[262,378,50,40],[1150,520,120,90],[1235,455,90,110]].forEach(([x,y,w,h],i)=>fiammaA(ctx,x-c,y-SU_TETTI+12,w,h,i));
 sbandaNave(ctx,q);
 (q.catene??[]).forEach((k,i)=>{
  const x=k.x-c,[sx,sy]=k.su,X=sx-c,t=k.rotta?due-k.rotta:0,h=due-(k.colpita??-1e9);if(t>1400)return;
  if(t){const u=t/1400;ctx.globalAlpha=1-u*u;catenaA(ctx,tra(x,X-160,u),tra(TERRA_P2-10,sy+120+260*u,u),X,sy-SU_TETTI,60*u);ctx.globalAlpha=1;return}
  if(i>q.catena+1)return;
  const u=q.catena===i?1:0,entra=k.da?min(1,(due-k.da)/420):0;if(!k.da)return;
  const px=tra(X,x,entra),py=tra(sy-SU_TETTI,TERRA_P2-10,entra);catenaA(ctx,px,py,X,sy-SU_TETTI,(h<220?7*Math.sin(due/14):2*Math.sin(due/60))+30*(1-entra),h<90?'#ffffff':null);
  ctx.fillStyle='#140c18';ctx.fillRect(int(px-17),int(py-16),34,28);ctx.fillStyle='#8a90a8';ctx.fillRect(int(px-13),int(py-12),26,8);ctx.fillStyle='#5a607c';ctx.fillRect(int(px-13),int(py-4),26,12); // l'arpione nelle assi
  if(k.incrinata)crepaCatena(ctx,k,px,py);
  if(entra>=1&&u&&!k.scudi_vivi){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,px,py-50,50,'255,220,90',.4+.25*Math.sin(due/110));ctx.restore()}
 })
}
function calaScudo(q,x,i){calaSoldato(q,x,{scudo:true,dist:0,fermo:false,verso:-1,i,nato:due})}
function muoviScudo(g,q,s,k){ // sta davanti alla catena; se Jonny si avvicina lo spinge via
 const t=due-s.da,jx=g.jonny_x+34,sx=s.x+PERNO_S,d=abs(jx-sx),posto=k.x-q.cam+s.lato0;
 if(s.stato==='corda'){muoviSoldatoP2(g,q,s);return}
 s.verso=jx<sx?-1:1;if(s.segnato)return;
 const meta=abs(jx-(k.x-q.cam))<190?posto+(jx-posto)*.35:posto,r=meta-sx;s.stato=abs(r)>5?'corre':'riposo';if(abs(r)>5)s.x+=Math.sign(r)*1.7;
 if(d<44&&q.alto<80&&due-(s.botta??-1e9)>1000){s.botta=due;feritoP2(g,8,sx);g.jonny_x+=s.verso*46;suono('urto_scafo',.4);scuoti(g,4,160)}
}
function parataA(g,q,s,x,y){if(due-(s.para??-1e9)<120)return;s.para=due;suono('coltello',.4);schegge(g,x,y,9,['#ffffff','#c8d0e8','#ffe45c'],3.4);if(!q.fatti.segna){q.fatti.segna=true;q.avvisaScudo=due}}
function segnaA(g,q,s,d){ // d: il dardo, che si ferma sullo scudo
 if(s.segnato||s.stato==='corda')return;s.segnato=due;g.score+=40;suono('sole',.6);schegge(g,s.x+PERNO_S,s.y+40,16,['#fff3b0','#ffd84a','#ff9a2a'],4);if(d&&q.tappa==='attacco')d.via=true;
 if(q.tappa==='attacco'&&q.catena===1)scopriScudo(g,q,s);if(!q.fatti.vede){q.fatti.vede=true;q.karuDice=due}}
function disegnaScudo(ctx,s){
 if(s.vita<=0||s.stato==='corda'&&s.y<-90)return;
 const h=due-(s.para??-1e9),x=int(s.x+PERNO_S+s.verso*(20+(h<140?-5:0))),y=int(s.y+20);
 formaScudo(ctx,x,y,h<80);
 if(s.segnato){const u=due-s.segnato,k=min(1,u/200),Y=s.y-26,X=s.x+PERNO_S;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X,Y,44*k,'255,200,80',.9);ctx.restore();ctx.save();ctx.translate(int(X),int(Y));ctx.rotate(u/400);ctx.fillStyle='#ffd84a';for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillRect(-2,-22*k,4,9*k)}ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(0,0,9*k,0,7);ctx.fill();ctx.restore()}
}
function bottiA(g,q,ctx){ // rotolano in discesa; frusta o pistola li spezzano
 if(q.pende&&q.catene.some((k,i)=>i===q.catena&&k.da)&&abs(q.pende)>.04&&due>(q.botteDa??0)){q.botteDa=due+casoP2(2300,3000);const v=q.pende>0?1:-1;q.botti.push({x:v>0?-40:840,v:v*1.5,a:0});suono('legno_gira',.25)}
 const jx=g.jonny_x+34,im=images['passaggio_pezzi.png'].img,[a,c,w,h]=PEZZI_PASSAGGIO.botte;
 q.botti=q.botti.filter(b=>{
  b.v+=q.pende*.42;b.v=max(-5.4,min(5.4,b.v));b.x+=b.v;b.a+=b.v/BOTTE_R;const y=TERRA_P2-BOTTE_R;if(b.x<-70||b.x>870)return false;
  ctx.save();ctx.translate(int(b.x),y);ctx.rotate(b.a);ctx.drawImage(im,a,c,w,h,-w/2,-h/2,w,h);ctx.restore();
  const rompi=()=>{suono('legno_spezza',.5);schegge(g,b.x,y,14,['#a86a34','#6d3d1c','#d99a54'],3.6);return false},i=g.bullets.findIndex(p=>abs(p.x-b.x)<BOTTE_R+9&&abs(p.y-y)<BOTTE_R+16),v=g.animazione?.verso??1,f=due-g.last_whip_time;
  if(i>=0){g.bullets.splice(i,1);g.score+=10;return rompi()}
  if(g.last_whip_time>0&&f>130&&f<330&&(b.x-jx)*v>-10&&(b.x-jx)*v<118){g.score+=10;return rompi()}
  if(!g.inScena&&abs(b.x-jx)<BOTTE_R+12&&q.alto<BOTTE_R*1.4){feritoP2(g,9,b.x);return rompi()}
  return true
 })
}
function vitaAttacco(g,q,ctx,una,jx,t,vivi){
 q.catene??=CATENE_A.map(k=>({...k,vita:COLPI_CATENA}));
 const k=q.catene[q.catena],c=q.cam;
 if(una('primo',t>2700))diceP2(q,'JONNY! THEY ARE PULLING US DOWN!\nBREAK THE CHAINS!',3000,()=>[190,262]);
 if(k&&!k.da&&t>(q.catena?1500:1700)&&abs(jx-k.x)<460){k.da=due;suono('duskar_impatto',.5);suono('corda',.6);scuoti(g,9,500);
  k.soldati.forEach((dx,i)=>calaSoldato(q,max(10,min(720,k.x+dx-c-PERNO_S)),{da:due+500+i*500}));k.scudi.forEach((dx,i)=>{calaScudo(q,k.x+dx-c-PERNO_S,i);Object.assign(q.soldati.at(-1),{lato0:dx,da:due+800+i*400})})}
 if(k?.da){
  k.scudi_vivi=q.soldati.some(s=>s.vita>0&&(s.scudo||s.mio))||due-k.da<1500;
  q.frustate=colpita=>{const x=k.x-q.cam;if(k.rotta||q.presa?.gira||due-k.da<500||!colpita(k,x-26,TERRA_P2-130,52,130))return;
   if(q.soldati.some(s=>s.vita>0&&s.mio))return; // la frusta adesso serve per lui
   k.colpita=due;if(k.scudi_vivi){const s=q.soldati.find(s=>s.vita>0&&s.scudo);if(s)parataA(g,q,s,x,TERRA_P2-60);return}
   k.vita--;suono('coltello',.6);suono('golem_colpito',.3);scuoti(g,5,180);schegge(g,x,TERRA_P2-60,14,['#ffffff','#ffe45c','#ff9a2a','#8a90a8'],4.5);
   if(k.vita<=0){k.rotta=due;q.frustate=null;g.score+=250;suono('eruzione',.45);suono('corda',.7);scuoti(g,12,800);lasciaGemme(q,x,TERRA_P2-60,6);q.catena++;q.da=due;spezzaA(g,q,k);q.botti.forEach(b=>{b.v*=.3})}};
 }
 const meta=k?.da&&!k.rotta?k.pende+.012*Math.sin(due/900):0;pendeA(q,meta);
 if(abs(q.pende)>.03&&!g.inScena)g.jonny_x+=q.pende*(g.is_jumping?5:11); // si scivola
 for(const s of q.soldati)if(s.vita>0&&s.scudo&&!s.mio)muoviScudo(g,q,s,k??q.catene[2]);
 if(una('vede',q.karuDice&&due-q.karuDice>150))diceP2(q,'I SEE HIM!',1500,()=>q.boccaK??[60,220]);
 if(una('grido',!k&&t>350)){suono('mostro_ruggito',.7);scuoti(g,8,500)}
 if(una('liberi',!k&&t>700))diceP2(q,'THE CHAINS ARE GONE!\nTHE GREAT ALBATROSS FLIES!',2900,()=>[190,262]);
 if(!k&&t>4700&&!q.frase&&!vivi.length&&!g.is_jumping){q.fase='capitano';q.da=due;q.frase=null;g.inScena=true;clearKeys();q.botti=[]}
}

// --- Il Capitano: scende sull'argano, controluce. Si vede solo la sagoma
function sagomaCapitano(ctx,x,y){ // x = centro, y = piedi; guarda a sinistra
 const im=disP2('capitano'),w=im.width,h=im.height;
 for(let r=0;r<h;r+=2){const v=max(0,r/h-.45)*5*Math.sin(due/330-r*.03);ctx.drawImage(im,0,r,w,2,int(x-w/2+(r<h-26?v:0)),int(y-h+r+2),w,2)} // l'orlo del cappotto si muove
 const X=x-w/2+26,Y=y-h+20;ctx.fillStyle='#ff4a30';ctx.fillRect(int(X),int(Y),4,3);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X+2,Y+1,22,'255,70,40',.65+.25*Math.sin(due/240));ctx.restore()
}
const TEMPI_VESPER=[5200,8950,12100,21700,29000]; // prima battuta, cartello col nome, seconda, terza, risale alla nave
function capitanoA(g,q,ctx,una,t){
 const meta=640,k=t-TEMPI_VESPER[4],y=tra(-60,TERRA_P2,dolce((t-1500)/3000)-(k>0?1.3*dolce(k/3000):0));q.pende=tra(q.pende,0,.05);
 const b=fascia01(t,200,1500);ctx.fillStyle='rgba(14,6,26,'+.46*b+')';ctx.fillRect(-120,-120,1040,840);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.34*b+.04*Math.sin(due/80))*(1-fascia01(k,1200,2800));ctx.fillStyle='#ffb070';ctx.beginPath();ctx.moveTo(meta-26,-40);ctx.lineTo(meta-104,TERRA_P2+8);ctx.lineTo(meta+104,TERRA_P2+8);ctx.lineTo(meta+26,-40);ctx.fill();ctx.restore();
 if(una('luce',t>200)){suono('ombra',.7);scuoti(g,3,1500)}
 if(t>1500){ // l'argano: due catene e una pedana di ferro
  for(const l of[-40,40])catenaA(ctx,meta+l,y-4,meta+l*.5,-60,0);
  ctx.fillStyle='#140c18';ctx.fillRect(meta-54,int(y),108,14);ctx.fillStyle='#5a607c';ctx.fillRect(meta-51,int(y)+3,102,5);
  sagomaCapitano(ctx,meta,y)
 }
 if(una('giu',t>4500)){suono('duskar_impatto',.5);scuoti(g,7,350)}
 const bocca=()=>[meta-10,TERRA_P2-118];
 if(tap.Enter&&t>TEMPI_VESPER[0]+300){const poi=TEMPI_VESPER.find(x=>x>t);if(poi){q.da-=poi-t;q.frase=null}} // Invio: la battuta dopo
 if(una('d1',t>TEMPI_VESPER[0]))diceP2(q,'So you are the boy.',2300,bocca);
 if(una('d2',t>TEMPI_VESPER[2]))diceP2(q,'My men. My chains. My patience.\nYou break everything, kid.',3500,bocca);
 if(una('d3',t>TEMPI_VESPER[3])){diceP2(q,'Give me the golden feather.\nOr I drop this bird from the sky.',4200,bocca);suono('fendente',.5)}
 if(k>0)q.salita=salitaV(g,q,ctx,una,due-(q.daSale??=due)) // Karu porta via la gente, Jonny sale alla nave (parte2_finale.js)
}

// --- I tratti e il ciclo
const TAPPE_A=[
 {id:'p2_attacco',nome:'CITY ON FIRE',sotto:'SAVE THE PEOPLE',terra:567,sfondo:sfondoStradaA,vive:vitaStradaA,piani:()=>[],larga:1280},
 {id:'p2_torre',nome:'THE OLD TOWER',sotto:'CLIMB BEFORE THE FIRE',terra:TERRA_TORRE,sfondo:sfondoTorre,vive:vitaTorre,piani:()=>PIANI_A,davanti:davantiTorre},
 {id:'p2_catene',nome:'THE LEANING ROOFS',sotto:'BREAK THE CHAINS',terra:555,sfondo:sfondoAttacco,vive:vitaAttacco,piani:()=>[]}
];
function entraA(g,q,i){
 const T=TAPPE_A[i];q.parteA=i;q.fatti={};
 Object.assign(q,{tappa:'attacco',fase:'lotta',da:due,entrato:due,alto:0,sopra:null,abisso:false,appeso:null,slancio:0,mira:-1,frase:null,parla:null,blocca:false,frustate:null,passa:null,soldati:[],volanti:[],bombe:[],pallottole:[],gemme:[],scoppi:[],scarabei:[],ganci:[],frecce:[],mire:[],
  cam:i===0?480:i===2?CAM_TETTI[0]:0,su:0,pende:0,posto:0,salvati:0,muri:{},pozione:null,fuoco:-160,base:null,fuocoY:null,tiro:null,travi:[],botti:[],catena:0,catene:null,mosseR:null,uniti:{},fugaR:null,presa:null,scudiGiu:[],rimbalzo:null,lento:null,luce:null,sbanda:null,fuoriBordo:null,salita:false,daSale:null,karuT:0,karuPrima:null,karuCorre:false,karuVia:false,karuDice:null,avvisaScudo:null,trave:0,usati:0,
  gente:i?[]:POSTI_A.map((p,k)=>({n:p.n,x:p.x,verso:1,casa:1,trema:true,muta:true,seme:k,detto:0,parlato:0,nato:due,prima:0,dice:[]}))});
 q.insegna=g.pistole2?'SOLD':'CLOSED';q.nave.bersaglio=false;q.nave.rotta=null;if(!i)Object.assign(q.nave,{x:1100,y:40,k:1.5});
 TERRA_P2=T.terra;Object.assign(g,{jonny_x:i===0?700:i===1?190:40,jonny_y:TERRA_P2-PIEDI,is_jumping:false,jump_count:15,inScena:false,scatto:null,schegge:[]});g.bullets.length=0;if(g.arco?.dardi)g.arco.dardi=[];g.animazione=null
}
const inclinaA=(ctx,q)=>{ctx.save();if(abs(q.pende)>.0005){ctx.translate(400,TERRA_P2);ctx.rotate(q.pende);ctx.translate(-400,-TERRA_P2)}};
function* attaccoP2(g,q,parti=0,caduta=false){ // caduta: ci arriva dal belvedere, precipitando (parte2_armi.js)
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o);
 Object.assign(g,{life:vitaPiena(g),vita:vitaPiena(g),colpito:null});g.arco=null;clearKeys();spostaTela(0,0);entraA(g,q,parti);if(caduta)yield* cadutaA(g,q);
 while(true){
  const T=TAPPE_A[q.parteA],t=due-q.da,torre=q.parteA===1,tetti=q.parteA===2,fine=q.fase==='capitano';pygame.event.get();
  g.keys=q.passa?torre?{}:{[q.passa.verso>0?'ArrowRight':'ArrowLeft']:true}:fine&&g.jonny_x>300?{ArrowLeft:true}:fine&&g.jonny_x<230?{ArrowRight:true}:g.inScena?{}:{...keys,...tap};
  if(torre&&(q.mira>=0||q.tiro))delete g.keys.KeyS;
  if(q.presa?.gira||q.soldati.some(s=>s.vita>0&&s.scoperto&&s.mio&&!q.presa&&abs(s.x+PERNO_S-g.jonny_x-34)<VICINO_S))delete g.keys.KeyS; // S prende il soldato (parte2_scudi.js)
  if(q.presa?.gira)g.keys={};
  if(!q.passa&&!torre){ // la camera segue nei due versi
   const [da,a]=tetti?CAM_TETTI:[0,480];
   if(g.jonny_x>(tetti?400:430)&&q.cam<a)scorriP2(g,q,min(g.jonny_x-(tetti?400:430),a-q.cam,8));
   if(g.jonny_x<(tetti?300:370)&&q.cam>da)scorriP2(g,q,-min((tetti?300:370)-g.jonny_x,q.cam-da,8));
   if(tetti&&fine)scorriP2(g,q,(200-q.cam)*.03)
  }
  if(torre&&g.jonny_y<300&&q.su<SALITA_A)scorriSuP2(g,q,min((300-g.jonny_y)*.12,SALITA_A-q.su));
  advanceBullets(g);inclinaA(ctx,q);T.sfondo(ctx,q);
  const jx=g.jonny_x+34+(torre?0:q.cam),vivi=[...q.soldati,...q.volanti].filter(s=>s.vita>0);
  if(q.parteA===0)disegnaNaveP2(ctx,q.nave,g.jonny_x+34+50*Math.sin(due/700));
  for(const s of q.gente){if(s.sfondo)continue;muoviAbitante(g,q,s,-999);if(s.unito&&s.va==null){s.sfondo=true;q.uniti[s.n]=due;continue}if(s.trema&&!s.cammina){ctx.save();ctx.translate(int(1.6*Math.sin(due/28+s.seme)),0);disegnaAbitante(ctx,q,s);ctx.restore()}else disegnaAbitante(ctx,q,s)}
  if(tetti)scudiA(g,q,ctx);
  if(!q.passa&&!fine)T.vive(g,q,ctx,una,jx,t,vivi);
  if(fine)capitanoA(g,q,ctx,una,t);
  for(const s of q.soldati)if(s.vita>0&&due>=s.da&&!s.scudo&&!s.mio){if(torre)muoviGuardiaA(g,q,s);else muoviSoldatoP2(g,q,s)}
  for(const s of q.volanti)if(s.vita>0)muoviVolante(g,q,s);
  q.soldati=q.soldati.filter(s=>s.vita>0?s.x>-300&&s.y<760:due-s.morto<(s.lancio?1900:1000));q.volanti=q.volanti.filter(s=>s.vita>0?s.y<700:due-s.morto<1300);
  for(const s of q.soldati)if(due>=s.da&&!s.mio){disegnaSoldatoP2(ctx,s);if(s.scudo)disegnaScudo(ctx,s)}
  for(const s of q.volanti)disegnaVolante(ctx,s);
  if(tetti&&!fine)bottiA(g,q,ctx);
  frustataColpisce(g);aggiornaFrusta(g);
  if(!q.tiro)muoviJonnyQ(g,q,q.passa?-90:torre?104:q.parteA===0?max(6,(POSTI_A.find(p=>p.muro&&!q.muri[p.n])?.muro??-1e3)-q.cam+16):6,q.passa?920:torre?640:760,T.piani());
  else g.jonny_y=TERRA_P2-PIEDI-q.alto;
  muoviBombe(g,q,ctx);muoviGemme(g,q,ctx);pallottoleP2(g,q);
  if(!q.passa&&!g.inScena){
   if(q.parteA===0&&q.posto>=POSTI_A.length&&g.jonny_x<=10)q.passa={da:due,verso:-1};
   if(torre&&q.sopra===3&&!q.volanti.some(s=>s.vita>0)&&q.fatti.g3)q.passa={da:due,verso:1};
   if(q.passa){g.inScena=true;clearKeys();q.frase=null;q.pallottole=[]}
  }
  drawPlayerAndFire(g);if(q.pozione)boccettaA(ctx,...q.pozione);dardiAlba(g);dardiP2(g,q);
  for(const b of q.pallottole)pallottola(ctx,b.x,b.y,b.vx,b.vy);
  disegnaScoppiP2(ctx,q);disegnaSchegge(g);T.davanti?.(ctx,q);disegnaDanni(g);disegnaNumeriFrusta(g);
  ctx.restore();faville(ctx,fine?14:26,q.cam);
  disegnaHud(g);fraseP2(ctx,q);
  if(fine){const [,nome]=TEMPI_VESPER;if(t>nome&&t<nome+3000)fasciaTitolo(ctx,t-nome,'CAPTAIN VESPER','THE IRON AIRSHIP','#ff7a5a')}
  else if(!q.passa)avvisiA(g,q,ctx,t,vivi);
  const buio=q.passa?fascia01(due-q.passa.da,60,460):1-fascia01(due-q.entrato,0,420);if(buio>0){ctx.fillStyle='rgba(20,6,16,'+buio+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);
  if(g.life<=0){spostaTela(0,0);yield* g.game_over()}
  yield* passoA(q);
  if(q.passa&&due-q.passa.da>480)entraA(g,q,q.parteA+1);
  if(fine&&q.salita)return
 }
}
function avvisiA(g,q,ctx,t,vivi){
 const T=TAPPE_A[q.parteA];
 if(t<(q.parteA===1?1700:2600)&&!q.catena){fasciaTitolo(ctx,t,T.nome,T.sotto,'#ff9a4a');return}
 if(q.parteA===0){
  if(q.posto>=POSTI_A.length||!vivi.length&&!q.gente[q.posto].lotta){ctx.save();ctx.translate(800,0);ctx.scale(-1,1);frecciaDestra(ctx,730,400);ctx.restore()}
  if(q.posto>=POSTI_A.length)consiglio(g,'TO THE OLD TOWER')
 }else if(q.parteA===1){if(q.usati<2)consiglio(g,q.mira>=0?'S: GRAB THE GOLDEN RING':'GET CLOSER TO THE GOLDEN RING');else if(q.sopra===3)consiglio(g,'CLEAR THE SKY FIRST')}
 else{
  const k=q.catene?.[q.catena],scudo=q.soldati.some(s=>s.vita>0&&s.scudo&&!s.segnato);
  if(q.frase&&k?.da)return; // la nuvoletta di Karu sta nello stesso posto
  if(k?.da&&scudo)consiglio(g,conPistole(g)?'D: SWAP TO THE CROSSBOW':g.arco?.tesa!=null?(g.arco.piena?'NOW LET GO!':'KEEP HOLDING A...'):'HOLD A: MARK THE SHIELD FOR KARU');
  else if(k?.da&&!k.scudi_vivi)consiglio(g,'S: WHIP THE CHAIN');
  else if(k&&!k.da&&!vivi.length&&q.catena)frecciaDestra(ctx,730,360)
 }
}
