'use strict';
// ---- Karu, il boss finale (scena 22): battaglia in volo ----------------------------------------------------------------
// Usa il volo di volo.js: stesso deltaplano, stesse frecce. Quattro fasi:
//  isole     duello di frecce: quelle di Karu e quelle di Jonny si annullano; colpite le radici, l'isola crolla
//  serpente  Karu in groppa: attraversa il cielo a onda e ad anelli; si colpiscono solo le piume che brillano
//  tempesta  solo una freccia passata nel fulmine incrina la maschera
//  finale    in karu_finale.js: salto, frusta, corsa sulla schiena, schianto, resa
const DANNO_K={freccia:7,corpo:8,testa:10,pioggia:8};
const ISOLE_K={isola1:{largo:94,fondo:100,radici:[0,74],piedi:-10},isola2:{largo:150,fondo:152,radici:[36,128],piedi:-74}};
function nuovoKaru(){
 return{fatti:{},da:due,fase:'arrivo',faseDa:due,life:100,frecce:[],piogge:[],isole:[],cadute:[],su:0,x:0,y:0,posa:'fermo',arco:null,perse:0,giro:0,crepe:0,piume:[8,17,26,35,44,53].map(anello=>({anello,vita:2,persa:false})),fuoriMax:560}
}
const faseK=(k,fase)=>{k.fase=fase;k.faseDa=due;k.arco=null;k.passo=0};
function rattoppaK(g,v,k,quanto=35){ // tra una fase e l'altra il deltaplano si rimette in sesto
 if(g.life>=vitaPiena(g))return;const p=min(vitaPiena(g)-g.life,quanto);g.life+=p;g.vita=g.life;const [cx,cy]=centroV(v);dilloV(v,cx,cy-50,'PATCHED +'+Math.round(p),3,'#ffffff','#7fe06a')
}
// --- L'arciere: mira (linea tratteggiata), scocca, riprende fiato. Uguale sulle isole e in groppa
function arciereK(g,v,k,arco,{pausa,mira,tipi,vel=8.4}){
 const a=k.arco??={stato:'posa',da:due,n:0},t=due-a.da,[cx,cy]=centroV(v);
 if(a.stato==='posa'){if(t>pausa){a.stato='mira';a.da=due;a.tipo=tipi[a.n++%tipi.length];a.mx=cx;a.my=cy;suono('corda',.35)}}
 else if(a.stato==='mira'){
  if(t<mira-190){a.mx=tra(a.mx,cx,.2);a.my=tra(a.my,cy,.2)}
  if(t>mira){
   a.stato='scocca';a.da=due;suono('fendente',.5);
   if(a.tipo==='pioggia'){for(let i=0;i<4;i++)k.piogge.push({x:max(40,min(620,cx+(i-1.5)*105+random.randint(-14,14))),da:due+350+i*130})}
   else for(const q of a.tipo==='tre'?[-.2,0,.2]:a.tipo==='due'?[-.07,.07]:[0])scoccaK(k,arco,Math.atan2(a.my-arco[1],a.mx-arco[0])+q,vel)
  }
 }else if(t>300){a.stato='posa';a.da=due}
 return a.stato==='mira'?(a.tipo==='pioggia'?'su':'mira'):a.stato==='scocca'?(a.tipo==='pioggia'?'su2':'scocca'):null
}
const scoccaK=(k,[x,y],a,vel)=>k.frecce.push({x,y,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel,da:due});
function cozzo(g,v,x,y){ // due frecce che si incontrano a mezz'aria
 schegge(g,x,y,14,['#ffffff','#ffe45c','#c98a2e','#8a4a24'],5);suono('legno_incastro',.5,60);suono('fendente',.25,60);g.score+=15;v.cozzi=(v.cozzi??0)+1;
 v.scoppi.push({x,y,da:due,k:.55});dilloV(v,x,y-16,'CLASH +15',2)
}
function frecceK(g,v,k){
 const [cx,cy]=centroV(v);
 for(const f of k.frecce){
  f.x+=f.vx;f.y+=f.vy;if(f.x<-90||f.x>900||f.y<-90||f.y>690)f.via=true;
  for(const d of v.dardi)if(!d.via&&!f.via&&Math.hypot(d.x+16-f.x,d.y-f.y)<30){f.via=true;if(!d.elettrica)d.via=true;cozzo(g,v,(d.x+f.x)/2,(d.y+f.y)/2)}
  if(!f.via&&dentroV(f.x,f.y,cx,cy,52,30)&&ferisciV(g,v,DANNO_K.freccia,f.x,f.y))f.via=true
 }
 k.frecce=k.frecce.filter(f=>!f.via);
 for(const p of k.piogge){
  const t=due-p.da-800;if(t<0)continue;if(p.y==null){p.y=-80;suono('fendente',.2,60)}p.y+=12.5;
  for(const d of v.dardi)if(!d.via&&!p.via&&abs(d.x+16-p.x)<22&&abs(d.y-p.y)<62){p.via=d.via=true;cozzo(g,v,p.x,d.y)}
  if(!p.via&&abs(cx-p.x)<44&&abs(cy-p.y)<74&&ferisciV(g,v,DANNO_K.pioggia,p.x,cy-20))p.via=true;if(p.y>690)p.via=true
 }
 k.piogge=k.piogge.filter(p=>!p.via)
}
// --- Fase 1: le isole
const isolaK=(nome,x,y,vita,o={})=>({nome,x:x+420,y,x0:x,y0:y,vita,tutta:vita,verso:1,k:1,seme:random.uniform(0,6),stato:'sta',da:due,colpitaDa:-1e9,peso:0,...o});
const radiciK=i=>{const [rx,ry]=ISOLE_K[i.nome].radici;return[i.x+rx*i.verso*i.k,i.y+ry*i.k]};
const piediK=i=>[i.x+ISOLE_K[i.nome].piedi*i.verso,i.y+2];
function saltaK(k,n){k.salto={da:due,x0:k.x,y0:k.y,n};k.arco=null;suono('fendente',.4)}
function crollaK(g,v,k,i){
 i.stato='crolla';i.da=due;v.gelo=6;scuoti(g,10,700);suono('masso',.8);suono('eruzione',.5);k.crolli=(k.crolli??0)+1;
 const [x,y]=radiciK(i);schegge(g,x,y-30,34,['#b57a45','#6e4526','#7fc742','#4c9a3a','#ffe0a0'],7);dilloV(v,i.x,i.y-30,'THE ISLAND FALLS!',4,'#e8ffb0','#5fd12f');g.score+=150;
 const n=k.isole.indexOf(i);
 if(k.isole.length===2&&k.crolli===2)k.isole.push(isolaK('isola2',625,300,12));
 if(k.su===n){const altra=k.isole.findIndex(j=>j.stato==='sta');if(altra>=0)saltaK(k,altra);else k.cade=due}
}
const FASI_K={
 arrivo(g,v,k,t){
  if(!k.isole.length){k.isole.push(isolaK('isola1',540,190,8),isolaK('isola1',690,372,8,{verso:-1}));v.cartello={da:due+900,ms:3300,y:330,righe:[['KARU',9,'#fff3b0','#5fd12f',0],['GUARDIAN OF THE GOLDEN FEATHER',3,undefined,undefined,420]]};suono('guerriero_grido',.5)}
  if(t>3400){faseK(k,'isole');v.consiglio=['SHOOT THE GLOWING ROOTS UNDER THE ISLAND!',5200]}
 },
 isole(g,v,k,t){
  const i=k.isole[k.su];k.fuoriMax=k.isole.length>2?250:300;
  if(k.cade){if(due-k.cade>1500){faseK(k,'richiamo')}return}
  if(k.salto)return;
  const n=k.crolli??0,posa=k.stordito&&due-k.stordito<520?null:arciereK(g,v,k,[k.x-44,k.y-82],n===0?{pausa:850,mira:720,tipi:['una','una','tre']}:n===1?{pausa:700,mira:660,tipi:['tre','una','pioggia','due']}:{pausa:520,mira:600,tipi:['tre','pioggia','due','tre','una'],vel:9.6});
  k.posa=posa??'fermo';
  // risponde alle frecce di Jonny: ne manda una incontro
  if(!(k.arco?.stato==='mira')&&due-(k.contro??0)>750)for(const d of v.dardi)if(!d.vista&&d.x>k.x-330&&d.x<k.x-70){d.vista=true;if(random.random()<.42){k.contro=due;k.arco={stato:'scocca',da:due,n:k.arco?.n??0,tipo:'una'};const da=[k.x-44,k.y-82];scoccaK(k,da,Math.atan2(d.y+d.vy*9-da[1],d.x+d.vx*9-da[0]),11);suono('fendente',.4);break}}
  if(n===0&&t>14000&&!k.aiuto){k.aiuto=true;v.consiglio=['THE ROOTS GLOW GREEN: FLY LOWER AND SHOOT THEM',4600]}
  void i
 },
 richiamo(g,v,k,t){ // Karu e' caduto: un fischio, un'ombra, e il serpente lo riprende al volo
  if(volta(k,'fischio',t>200)){suono('guerriero_grido',.6);cambiaCielo(v,2,0,500)}
  if(volta(k,'avviso',t>900)){suono('mostro_ruggito',.8);scuoti(g,8,1400);k.ombra=due;v.cartello={da:due,ms:2300,y:240,righe:[['WARNING!',8,'#ffffff','#ef3524',0]]};rattoppaK(g,v,k)}
  if(t>3400){k.fuoriMax=560;faseK(k,'serpente');nuovoPassaggio(g,v,k)}
 },
 serpente(g,v,k,t){
  const s=k.s;if(!s)return;
  if(due<s.parte)return;
  if(volta(s,'entrato',true)){suono('mostro_ruggito',.55);scuoti(g,4,400)}
  const furia=k.perse>=k.piume.length;s.passi+=s.vel*(furia?1.7:1);s.dx-=s.scorre;s.bocca=tra(s.bocca,.25+.25*Math.sin(due/260)+(furia?.5:0),.1);
  serpenteUrta(g,v,k,s);
  const p=puntoS(s,SELLA_S),[cx]=centroV(v),davanti=p&&(p.x-cx)*s.verso>150&&p.x>30&&p.x<790;
  k.posa=!furia&&p&&s.cav?.arco&&(davanti||k.arco?.stato==='mira')?arciereK(g,v,k,s.cav.arco,{pausa:max(620,1150-k.perse*90),mira:560,tipi:['una','una','due','tre'],vel:8+k.perse*.3})??'scocca':'scocca';
  if(s.strada.buchi)for(const b of s.strada.buchi)if(!b.preso&&b[0]+s.dx<cx&&s.passi>PUNTO_S*b.passo+120){b.preso=true;const [,cy]=centroV(v);if(abs(cy-b[1])<74&&due-v.feritoDa>700){g.score+=50;suono('gemma',.4);dilloV(v,cx,cy-54,'THROUGH! +50',3,'#ffffff','#ffd84a')}}
  if(s.passi>LUNGO_S*s.k+500&&!anelliS(s).some(p=>!fuoriS(p,60))){if(furia)faseK(k,'annuvola');else nuovoPassaggio(g,v,k)}
 },
 annuvola(g,v,k,t){
  if(volta(k,'nubi',t>100)){k.s=null;cambiaCielo(v,3,1);suono('eruzione',.5);rattoppaK(g,v,k);v.cartello={da:due+500,ms:2900,y:220,righe:[['THE STORM OF KARU',6,'#ffffff','#6ad0ff',0]]}}
  if(t>1500&&!v.nubi.length)nubeK(v);
  if(t>3000){k.s=nuovoSerpente([[0,0],[1,1]],{k:.92,furia:true,crepe:0});k.testa={x:1180,y:250};k.fuoriMax=330;faseK(k,'tempesta');k.mossa={fatti:{},stato:'libra',da:due,n:0};v.consiglio=['SHOOT THROUGH THE CLOUD TO BREAK THE MASK!',5600];suono('mostro_ruggito',.7);scuoti(g,8,700)}
 },
 tempesta(g,v,k,t){
  const m=k.mossa,q=due-m.da,h=k.testa,[cx,cy]=centroV(v),s=k.s,r=k.crepe;let hx=596+22*Math.sin(due/620),hy=max(196,min(350,cy*.55+95+34*Math.sin(due/480))),molle=.05;
  if(due-(k.nubeDa??0)>2700&&v.nubi.filter(c=>c.x>260).length<2)nubeK(v,cy);
  k.posa='scocca';
  if(m.stato==='libra'){
   s.bocca=tra(s.bocca,.2+.12*Math.sin(due/300),.1);
   if(due-(s.toccato??0)>900)k.posa=arciereK(g,v,k,s.cav?.arco??[700,200],{pausa:900-r*130,mira:600,tipi:['una','tre','due'],vel:8.6+r*.5})??'scocca';
   if(q>3300-r*350&&k.arco?.stato!=='mira'){m.n++;m.stato=m.n%2?'carica':'folgori';m.da=due;k.arco=null;if(m.stato==='carica'){suono('mostro_ruggito',.6);m.my=cy}else suono('guerriero_grido',.45)}
  }else if(m.stato==='carica'){ // si ritrae a spalancare la bocca, poi morde lungo la linea
   hx=690;hy=m.my-6;molle=.13;s.bocca=tra(s.bocca,1,.14);if(q<560)m.my=tra(m.my,cy,.14);
   if(q>860){m.stato='scatta';m.da=due;m.x0=h.x;m.y0=h.y;suono('mostro_ruggito',.75);suono('fendente',.5);s.sprona=due}
  }else if(m.stato==='scatta'){const u=min(1,q/300);h.x=tra(m.x0,96,u*u*(3-2*u));h.y=tra(m.y0,m.my,dolce(u*1.6));s.bocca=u<.8?1:0;if(u>=1&&volta(m,'morso'+m.n,true)){suono('masso',.5);scuoti(g,6,220)}if(q>420){m.stato='torna';m.da=due}}
  else if(m.stato==='torna'){molle=.06;s.bocca*=.9;if(q>900){m.stato='libra';m.da=due}}
  else if(m.stato==='folgori'){if(volta(m,'f'+m.n,true)){folgoreV(v,cx);folgoreV(v,cx+(cx>230?-130:130),430);if(r>1)folgoreV(v,cx+(cx>230?90:-90),800)}s.bocca=tra(s.bocca,.8,.1);if(q>1700){m.stato='libra';m.da=due}}
  if(m.stato!=='scatta'){h.x=tra(h.x,hx,molle);h.y=tra(h.y,hy,molle)}
  cobraK(s,h);serpenteUrta(g,v,k,s);
  // la freccia carica sente la maschera e ci piega verso
  const volto=s.cav?.volto;if(volto)for(const d of v.dardi)if(d.elettrica&&d.x<volto[0]-10&&d.x>volto[0]-430){const w=Math.atan2(volto[1]-d.y,volto[0]-d.x-14);d.vy=tra(d.vy,Math.sin(w)*17,.16)}
 },
 spaccata(g,v,k,t){ // la maschera va in pezzi: per un attimo tutto si ferma sul volto di Karu
  const h=k.testa;k.posa='volto';h.x=tra(h.x,500,.05);h.y=tra(h.y,250,.05);cobraK(k.s,h);k.s.bocca=tra(k.s.bocca,t>1900?1:.1,.08);
  if(volta(k,'urlo',t>2100)){suono('mostro_ruggito',.9);scuoti(g,10,900)}
  if(volta(k,'colpo',t>2500)){k.saettaDa=due;suono('eruzione',.7);suono('raggio',.8);suono('legno_spezza',.9);scuoti(g,14,700);v.feritoDa=due;const [cx,cy]=centroV(v);schegge(g,cx,cy-30,40,['#7fc742','#4c9a3a','#ffffff','#9fe4ff','#8a4a24'],8);piumeV(v,cx,cy-30,14,['#7fc742','#4c9a3a','#a7d95a'],6)}
  if(t>2900)faseK(k,'finale')
 }
};
const nubeK=(v,cy=250)=>{v.karu.nubeDa=due;nubeV(v,max(120,min(430,cy+random.choice([-70,0,70]))),{vel:1.9,giro:6400,da:due-random.randint(0,900),g:1.08})};
function cobraK(s,h){ // collo alzato come un cobra: la strada si rifa' a ogni fotogramma, dalla coda alla testa
 const o=t=>Math.sin(due/520+t),P=[[900,800],[850+16*o(0),640],[800+22*o(.7),500],[858+16*o(1.4),h.y+150],[800+10*o(2),h.y+16],[tra(h.x,800,.55),h.y-20],[h.x,h.y]],n=P.length-1;
 s.strada=stradaS(u=>{const f=min(n-1e-6,u*n),i=Math.floor(f),q=f-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)],w=j=>.5*(2*b[j]+(c[j]-a[j])*q+(2*a[j]-5*b[j]+4*c[j]-d[j])*q*q+(3*b[j]-a[j]-3*c[j]+d[j])*q**3);return[w(0),w(1),0]},190);
 s.passi=(s.strada.length-2)*PUNTO_S+s.strada.resto+30*s.k // la lunghezza vera, non a scatti di un punto: se no testa e Karu saltellano
}
function nuovoPassaggio(g,v,k){
 const n=k.giro++,[,cy]=centroV(v),tipo=['onda','cerchi','dietro','cerchi'][n%4],o={vel:6.6+k.perse*.62,scorre:0,piume:k.piume,parte:due+(tipo==='dietro'?1550:1150)};
 if(tipo==='onda'){const giu=cy<260;k.s=nuovoSerpente(ondaS(giu?390:190,100,1.5),o)}
 else if(tipo==='dietro'){k.s=nuovoSerpente(ondaS(cy<260?400:180,84,1.4,-150,1150),{...o,verso:-1});v.dietro=due;suono('serpente_sibilo',.5)}
 else{
  const c=[max(210,min(370,cy))];for(let i=1;i<5;i++)c.push(max(200,min(385,c[i-1]+random.choice([-1,1])*random.randint(40,80))));
  k.s=nuovoSerpente(cerchiS(c),{...o,vel:o.vel+3,scorre:.6});for(const b of k.s.strada.buchi){let m=1e9;k.s.strada.forEach(([x,,z],j)=>{const d=abs(x-b[0])+(z>0?0:500);if(d<m){m=d;b.passo=j}})}
  if(volta(k,'cerchi',true))v.consiglio=['FLY THROUGH THE MIDDLE OF THE COILS!',4200]
 }
 if(n===0){v.consiglio=['ONLY THE GLOWING FEATHERS CAN BE HIT!',5000];v.cartello={da:due,ms:2600,y:110,righe:[['THE FEATHERED SERPENT',5,'#ffffff','#38c08a',0]]}}
 k.s.tipo=tipo;k.arco=null
}
function serpenteUrta(g,v,k,s){
 const [cx,cy]=centroV(v),h=s.testaOra;
 if(h&&s.quadro&&abs(testaS(s)?.z??1)<.4&&dentroV(h.x-Math.cos(h.a)*34,h.y-Math.sin(h.a)*34,cx,cy,96,62))ferisciV(g,v,DANNO_K.testa,cx+20,cy);
 for(const p of anelliS(s))if(abs(p.z)<.42&&dentroV(p.x,p.y,cx,cy,40+34*p.k,22+34*p.k)&&ferisciV(g,v,DANNO_K.corpo,(p.x+cx)/2,(p.y+cy)/2)){v.vy+=cy<p.y?-5:5;break}
}
// --- Dove finiscono le frecce di Jonny. Vero = la freccia si ferma
function colpisciKaru(g,v,d){
 const k=v.karu,x=d.x+16,y=d.y;
 if(k.fase==='isole'||k.fase==='arrivo'){
  for(const i of k.isole){
   if(i.stato!=='sta'||i.x>i.x0+60)continue;const [rx,ry]=radiciK(i),q=ISOLE_K[i.nome],dx=abs(x-i.x),dy=y-i.y;
   if(k.fase==='isole'&&dentroV(x,y,rx,ry+44*i.k,50,54)){
    const c=d.elettrica?2:1;i.vita-=c;i.colpitaDa=due;k.life-=c*30/28;suono('legno_spezza',.5,60);suono('mostro_colpito',.25,60);schegge(g,x,y,12,['#b8f04a','#7fc742','#c98a2e','#fffbe0'],4.5);scuoti(g,3,130);
    if(i.vita<=0)crollaK(g,v,k,i);return true
   }
   if(dy>6&&dy<q.fondo*i.k&&dx<q.largo*i.k*(1-dy/(q.fondo*i.k)*.8)){schegge(g,x,y,7,['#b57a45','#6e4526','#d9b88a'],3);suono('masso',.18,90);if(volta(k,'roccia',true))v.consiglio=['ROCK STOPS ARROWS. AIM AT THE ROOTS BELOW!',3600];return true}
  }
  if(k.fase==='isole'&&!k.salto&&!k.cade&&dentroV(x,y,k.x,k.y-62,30,58)){k.stordito=due;k.arco=null;const i=k.isole[k.su];g.score+=30;schegge(g,x,y,10,['#7fc742','#4c9a3a','#ffe45c'],4);suono('guerriero_grido',.25,300);dilloV(v,k.x,k.y-140,'+30',2);if(i.vita>1){i.vita--;k.life-=30/28}return true}
  return false
 }
 const s=k.s;if(!s)return false;
 if(k.fase==='serpente'){
  for(const f of k.piume){
   if(f.persa||f.x==null||due-(f.quando??0)>60||!dentroV(x,y,f.x,f.y,40,40))continue;
   f.vita-=d.elettrica?2:1;f.colpitaDa=due;schegge(g,x,y,12,['#ffffff','#ffe45c','#ffd84a'],5);suono('mostro_colpito',.4,60);
   if(f.vita<=0){
    f.persa=true;k.perse++;k.life-=5;v.gelo=7;scuoti(g,7,350);g.score+=100;suono('mostro_ruggito',.55);suono('reliquia_appare',.3);s.colpitoDa=due;s.vel+=.7;s.sprona=due;
    k.cadute.push({x:f.x,y:f.y,vx:-2,vy:-5,a:0,da:due});piumeV(v,f.x,f.y,14,['#ffd84a','#f0b032','#fffbe0','#ef5a32'],5);v.scoppi.push({x:f.x,y:f.y,da:due,k:1});
    const r=k.piume.length-k.perse;dilloV(v,f.x,f.y-30,r?r+(r>1?' FEATHERS LEFT':' FEATHER LEFT'):'ALL FEATHERS DOWN!',r?3:4,'#ffffff','#ffd84a')
   }
   return true
  }
  const h=s.testaOra;if(h&&(testaS(s)?.z??0)>-.3&&dentroV(x,y,h.x-Math.cos(h.a)*30,h.y-Math.sin(h.a)*30,70,38)){schegge(g,x,y,6,['#ffffff','#d9a441'],3);suono('legno_no',.3,90);return true}
  return false
 }
 if(k.fase==='tempesta'&&s.cav?.volto){
  const [mx,my]=s.cav.volto;
  if(d.elettrica&&dentroV(x,y,mx,my,58,64)){
   k.crepe++;s.crepe=k.crepe;k.life-=10;s.karuColpito=due;s.toccato=due;s.colpitoDa=due;v.gelo=12;scuoti(g,12,600);suono('raggio',.8);suono('masso',.5);suono('mostro_ruggito',.6);g.score+=200;k.lampoDa=due;
   schegge(g,mx,my,30,['#ffffff','#9fe4ff','#4aa8ff','#c98a2e'],8);v.scoppi.push({x:mx,y:my,da:due,k:1.8,blu:true});dilloV(v,mx,my-50,k.crepe>2?'THE MASK BREAKS!':'THE MASK CRACKS! '+k.crepe+' OF 3',3,'#ffffff','#6ad0ff');v.nubi.forEach(c=>c.vel=6);k.nubeDa=due+700;k.arco=null;k.mossa={...k.mossa,stato:'carica',da:due+350,my:centroV(v)[1],n:k.mossa.n+1}; // risponde subito con un morso
  
   if(k.crepe>2){faseK(k,'spaccata');k.schegge=due;k.frecce=[];k.piogge=[];v.nubi.forEach(c=>c.vel=6);k.rotta=[mx,my];s.crepe=0;v.consiglio=null;v.pioggia=.6}
   return true
  }
  if(!d.elettrica&&dentroV(x,y,mx,my+34,34,72)){schegge(g,x,y,7,['#ffffff','#d9a441'],3.4);suono('legno_no',.45,80);dilloV(v,mx,my-40,'NO EFFECT',2,'#ffffff','#a8a08c');if(due-(k.detto??0)>7000){k.detto=due;v.consiglio=['CHARGE THE ARROW: SHOOT IT THROUGH A CLOUD!',3400]}return true}
  const h=s.testaOra;if(!d.elettrica&&h&&dentroV(x,y,h.x-Math.cos(h.a)*30,h.y-Math.sin(h.a)*30,66,36)){schegge(g,x,y,6,['#ffffff','#d9a441'],3);suono('legno_no',.3,90);return true}
 }
 return false
}
// --- Disegno
function disegnaIsolaK(ctx,i,t){
 const scossa=due-i.colpitaDa<220?4*Math.sin(due/14):0,x=int(i.x+scossa),y=int(i.y),q=ISOLE_K[i.nome],rovina=1-i.vita/i.tutta;
 if(i.stato==='sta'){
  const [rx,ry]=radiciK(i),p=.5+.5*Math.sin(due/170+i.seme);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,rx,ry+40*i.k,62+10*p,'150,255,90',.42+.25*p);ctx.restore();
  lampeggia(ctx,due-i.colpitaDa<100?1:0,()=>pezzoK(ctx,'radici',int(rx+scossa),int(ry),.05*Math.sin(due/420+i.seme),i.k*i.verso,i.k*(1+.03*p)));
  pezzoK(ctx,i.nome,x,y,0,i.k*i.verso,i.k);
  if(rovina>.3){ctx.strokeStyle='#1e1014';ctx.lineWidth=3;for(let n=0;n<Math.floor(rovina*5);n++){const a=x+(caso(n+int(i.seme*9))-.5)*q.largo*1.1,b=y+22;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+8*(n%2?1:-1),b+18);ctx.lineTo(a+3,b+34);ctx.stroke()}}
  if(rovina>0)for(let n=0;n<4;n++){const u=(due/700+n/4)%1;if(caso(n+Math.floor(due/700+n/4))>rovina)continue;ctx.globalAlpha=1-u;ctx.fillStyle=n%2?'#b57a45':'#6e4526';ctx.fillRect(int(x+(caso(n*3)-.5)*q.largo),int(y+50+130*u*u),6,6)}ctx.globalAlpha=1;return
 }
 const u=due-i.da;if(u>2600)return;const [X,Y,w,h,px,py]=KARU[i.nome],pezzi=5; // si spacca in lastroni
 for(let n=0;n<pezzi;n++){
  const s=n-(pezzi-1)/2,r=max(0,u-abs(s)*70),larga=Math.ceil(w/pezzi),lx=n*larga;
  ctx.save();ctx.translate(x+i.verso*(lx+larga/2-px)*i.k+s*i.verso*r*.035,y+.00085*r*r);ctx.rotate(s*i.verso*r/2400);ctx.scale(i.k*i.verso,i.k);ctx.drawImage(images['karu_pezzi.png'].img,X+lx,Y,min(larga,w-lx),h,-larga/2,-py,min(larga,w-lx),h);ctx.restore()
 }
 if(u<900)for(let n=0;n<16;n++){const a=caso(n)*6.28,f=u/900,r=26+20*caso(n+3);ctx.globalAlpha=.6*(1-f);ctx.fillStyle=n%2?'#e8d3ae':'#b98f62';ctx.fillRect(int(x+Math.cos(a)*(40+130*f)-r/2),int(y+50+Math.sin(a)*(20+60*f)-r/2),int(r),int(r))}ctx.globalAlpha=1
}
function muoviIsoleK(g,v,k){
 for(const i of k.isole){
  if(i.stato!=='sta')continue;i.x+=(i.x0-i.x)*.035;i.peso*=.93;i.y=i.y0+7*Math.sin(due/900+i.seme)+i.peso
 }
 const i=k.isole[k.su];if(!i)return;
 if(k.salto){
  const s=k.salto,j=k.isole[s.n],u=min(1,(due-s.da)/760),[x,y]=piediK(j);k.x=tra(s.x0,x,u);k.y=tra(s.y0,y,u)-170*Math.sin(u*Math.PI);k.posa='su2';
  if(u>=1){k.salto=null;k.su=s.n;j.peso=16;suono('golem_passo',.5);scuoti(g,4,200);schegge(g,x,y,14,['#7fc742','#b57a45','#e8d3ae'],3)}
 }else if(k.cade){const u=due-k.cade;k.y+=min(15,u/60);k.x-=.6;k.gira=u/500}
 else if(i.stato==='sta')[k.x,k.y]=piediK(i)
}
function disegnaKaruInPiedi(ctx,k){
 const botta=k.stordito&&due-k.stordito<520,r=Math.sin(due/260),aria=k.salto||k.cade,tira=k.arco?.stato==='mira'?min(1,(due-k.arco.da)/300):0;
 ctx.save();ctx.translate(int(k.x+(botta?4*Math.sin(due/18):0)),int(k.y));ctx.rotate(k.gira?-k.gira:aria?-.16:.05*tira+(botta?.14:0));
 for(let i=0;i<8;i++){const u=i/7;pezzoK(ctx,'foglia'+i%2,tra(12,28,Math.sin(u*2.6)),tra(-108,-34,u),.15+.7*u*.7+(.13+(aria?.4:.1))*Math.sin(due/110-i*.9),.95+.2*u,1)}
 lampeggia(ctx,botta&&due-k.stordito<110?1:0,()=>pezzoK(ctx,'karu_'+(k.posa==='volto'?'fermo':k.posa),0,0,0,1,aria?1:1+.012*r));ctx.restore()
}
function lineaMiraK(ctx,k,arco){
 const a=k.arco;if(a?.stato!=='mira'||a.tipo==='pioggia')return;const acceso=Math.floor(due/80)%2;
 ctx.save();ctx.strokeStyle=acceso?'rgba(255,60,40,.8)':'rgba(255,200,60,.55)';ctx.lineWidth=3;ctx.setLineDash([11,10]);ctx.lineDashOffset=due/12;
 const w=Math.atan2(a.my-arco[1],a.mx-arco[0]),L=Math.hypot(a.mx-arco[0],a.my-arco[1]);for(const q of a.tipo==='tre'?[-.2,0,.2]:a.tipo==='due'?[-.07,.07]:[0]){ctx.beginPath();ctx.moveTo(...arco);ctx.lineTo(arco[0]+Math.cos(w+q)*L,arco[1]+Math.sin(w+q)*L);ctx.stroke()}ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,arco[0],arco[1],18+16*min(1,(due-a.da)/600),'255,120,40',.9);ctx.restore()
}
function disegnaFrecciaK(ctx,x,y,a,k=.78){
 ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI);ctx.scale(k,k);ctx.drawImage(images['freccia_karu.png'].img,-18,-11,90,22);ctx.restore()
}
function dietroKaru(g,ctx,v,k){
 if(k.ombra!=null&&k.fase==='richiamo')ombraSerpente(ctx,(due-k.ombra)/2500);
 for(const i of k.isole)disegnaIsolaK(ctx,i);
 if(['arrivo','isole'].includes(k.fase)&&k.isole.length&&k.y<760){disegnaKaruInPiedi(ctx,k);lineaMiraK(ctx,k,[k.x-44,k.y-82])}
 const s=k.s;
 if(s&&due>=(s.parte??0)){
  const anelli=s.tipo==='cerchi';
  if(k.fase==='serpente'){disegnaSerpentone(ctx,s,anelli?'dietro':undefined);karuInGroppa(ctx,s,k.posa,anelli?'dietro':undefined)}
  else{disegnaSerpentone(ctx,s);karuInGroppa(ctx,s,k.posa)}
  for(const f of k.piume)if(!f.persa&&s.anelli.some(p=>p.i===f.anello&&!fuoriS(p,20)))f.quando=due;
  if(s.cav?.arco&&k.fase!=='spaccata')lineaMiraK(ctx,k,s.cav.arco)
 }else if(s&&k.fase==='serpente'){ // da dove entra
  const [x,y]=s.strada[0],lato=x>400?1:-1,q=Math.floor(due/110)%2;ctx.globalAlpha=q?1:.35;ctx.fillStyle='#ef3524';ctx.beginPath();const X=lato>0?792:8,Y=s.tipo==='cerchi'?s.strada.buchi[0][1]:y;ctx.moveTo(X-lato*46,Y);ctx.lineTo(X,Y-32);ctx.lineTo(X,Y+32);ctx.fill();ctx.globalAlpha=1
 }
 if(s?.strada.buchi&&k.fase==='serpente')s.strada.buchi.forEach((b,i)=>{ // la via in mezzo agli anelli
  const x=b[0]+s.dx;if(b.preso||x<-20||x>840)return;const q=.5+.5*Math.sin(due/140-i);ctx.globalAlpha=.45+.4*q;ctx.fillStyle='#ffe45c';for(const o of[-14,2,18]){ctx.beginPath();ctx.moveTo(x+o+10,b[1]-13);ctx.lineTo(x+o,b[1]);ctx.lineTo(x+o+10,b[1]+13);ctx.lineTo(x+o+4,b[1]+13);ctx.lineTo(x+o-7,b[1]);ctx.lineTo(x+o+4,b[1]-13);ctx.fill()}ctx.globalAlpha=1
 });
 const m=k.mossa;if(k.fase==='tempesta'&&m?.stato==='carica'){const a=Math.floor(due/80)%2;ctx.save();ctx.strokeStyle=a?'rgba(255,60,40,.85)':'rgba(255,200,60,.6)';ctx.lineWidth=4;ctx.setLineDash([16,11]);ctx.lineDashOffset=due/10;ctx.beginPath();ctx.moveTo(k.testa.x-70,k.testa.y);ctx.lineTo(20,m.my);ctx.stroke();ctx.restore();const w=scritta('!',6,'#ffffff','#ef3524');ctx.drawImage(w,int(k.testa.x-70),int(k.testa.y-110))}
}
function davantiKaru(g,ctx,v,k){
 const s=k.s;
 if(s?.tipo==='cerchi'&&k.fase==='serpente'&&due>=s.parte){disegnaSerpentone(ctx,s,'davanti');karuInGroppa(ctx,s,k.posa,'davanti')}
 for(const c of k.cadute){c.vy+=.22;c.x+=c.vx;c.y+=c.vy;c.a+=.13;ctx.globalAlpha=max(0,1-(due-c.da)/1800);pezzoK(ctx,'bersaglio',c.x,c.y,c.a,1.1,1.1);ctx.globalAlpha=1}k.cadute=k.cadute.filter(c=>due-c.da<1800);
 for(const f of k.frecce){ctx.globalAlpha=.4;ctx.fillStyle='#ff8a2a';ctx.fillRect(int(f.x-f.vx*3-2),int(f.y-f.vy*3-2),5,5);ctx.fillRect(int(f.x-f.vx*5-1),int(f.y-f.vy*5-1),4,4);ctx.globalAlpha=1;disegnaFrecciaK(ctx,f.x,f.y,Math.atan2(f.vy,f.vx))}
 for(const p of k.piogge){const t=due-p.da;if(t<0)continue;if(p.y==null){ctx.globalAlpha=Math.floor(due/70)%2?1:.4;ctx.fillStyle='#ef3524';ctx.beginPath();ctx.moveTo(p.x-15,66);ctx.lineTo(p.x+15,66);ctx.lineTo(p.x,92);ctx.fill();ctx.globalAlpha=.13;ctx.fillRect(int(p.x-13),0,26,600);ctx.globalAlpha=1}else disegnaFrecciaK(ctx,p.x,p.y+40,Math.PI/2,1)}
 if(k.schegge!=null&&k.rotta){ // le due meta' della maschera volano via
  const t=due-k.schegge,[x,y]=k.rotta;if(t<1700)for(const [n,q] of[['maschera_sx',-1],['maschera_dx',1]]){ctx.globalAlpha=min(1,(1700-t)/300);pezzoK(ctx,n,x+q*(8+t*.075),y-t*.12+.00024*t*t,q*t/300,1.15,1.15)}ctx.globalAlpha=1
 }
 if(k.saettaDa!=null&&due-k.saettaDa<420){const [cx,cy]=centroV(v);saetta(ctx,cx+90,-20,cx,cy-30,5,3);saetta(ctx,cx+40,-20,cx-20,cy-30,45,1.4)}
 const lampo=k.lampoDa!=null?1-(due-k.lampoDa)/260:0,l2=k.saettaDa!=null?1-(due-k.saettaDa)/400:0;if(max(lampo,l2)>0){ctx.globalAlpha=.5*max(lampo,l2);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,800,600);ctx.globalAlpha=1}
 if(!['arrivo','spaccata','finale'].includes(k.fase))barraNemico(g,k,480,32,300,'KARU');
 if(k.fase==='serpente'){for(const [i,f] of k.piume.entries()){ctx.globalAlpha=f.persa?.28:1;pezzoK(ctx,'bersaglio',500+i*46,86,.2,.42,.42)}ctx.globalAlpha=1}
 if(k.fase==='tempesta')for(let i=0;i<3;i++){ctx.globalAlpha=i<k.crepe?.35:1;for(const n of['maschera_sx','maschera_dx'])pezzoK(ctx,n,560+i*56+(n.endsWith('dx')&&i<k.crepe?5:0),86,i<k.crepe&&n.endsWith('dx')?.3:0,.8,.8)}ctx.globalAlpha=1
}
// L'ombra del serpente dietro le nuvole: serve anche al volo che porta a Karu
let ombraS;
function ombraSerpente(ctx,u,y=210,forza=.42,verso=1){
 if(u<=0||u>=1)return;
 const s=ombraS??=nuovoSerpente(ondaS(0,46,3.2,900,-1250),{k:.52});s.passi=tra(100,s.strada.length*PUNTO_S+LUNGO_S*s.k,u);s.dy=y;s.quadro=0;
 const c=ombraS.tela??=blank(400,200),x=c.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,400,200);x.save();x.scale(.5,.5);x.translate(0,200-y);disegnaSerpentone(x,s);x.restore();x.globalCompositeOperation='source-in';x.fillStyle='#123048';x.fillRect(0,0,400,200);
 ctx.save();ctx.globalAlpha=forza*min(1,Math.sin(u*Math.PI)*2);ctx.imageSmoothingEnabled=false;if(verso<0){ctx.translate(800,0);ctx.scale(-1,1)}ctx.drawImage(c,0,y-200,800,400);ctx.restore()
}
function primoPianoK(ctx,k,fermo){ // l'inquadratura si stringe sul volto quando la maschera cade (da chiamare prima di disegnare)
 const t=due-k.faseDa,z=1+1.25*fascia01(t,150,650)*(1-fascia01(t,1750,2150)),p=k.s?.cav?.volto;if(!p)return;
 const c=k.lente??=[...p];if(!fermo){c[0]=tra(c[0],p[0],.2);c[1]=tra(c[1],p[1],.2)} // lo segue morbida
 const w=800/z,h=600/z;ctx.scale(z,z);ctx.translate(-max(0,min(800-w,c[0]-w*.55)),-max(0,min(600-h,c[1]-h*.42)))
}
function* karuVolo(g,inizio){
 const v=g.volo=nuovoVolo(g),k=v.karu=nuovoKaru(),ctx=g.screen.ctx;
 v.entra=true;v.fondo=inizio==='tempesta'?2:1;g.schegge=[];g.scossa=null;g.bullets.length=0;g.current_background=22;g.animazione=null;g.colpito=null;g.boss_karu.defeated=false;g.boss_karu.life=100;g.treasures10[0].collected=false;clearKeys();
 if(inizio==='serpente'){faseK(k,'richiamo');k.life=70}else if(inizio==='tempesta'){faseK(k,'annuvola');k.life=40;k.perse=6}else if(inizio==='finale'){faseK(k,'finale');k.life=10;v.fondo=3;v.entra=false;v.x=150;v.y=200}
 while(k.fase!=='finale'){
  pygame.event.get();g.keys={...keys,...tap};
  if(k.fase==='spaccata')g.keys={};
  if(v.gelo>0)v.gelo--;
  else{
   pilotaV(g,v);if(v.x>k.fuoriMax&&!v.entra){v.x=tra(v.x,k.fuoriMax,.2);v.vx=min(0,v.vx)}
   scoccaV(g,v);muoviIsoleK(g,v,k);FASI_K[k.fase](g,v,k,due-k.faseDa);
   for(const c of v.nubi)muoviNube(g,v,c);v.nubi=v.nubi.filter(c=>!c.via);frecceK(g,v,k);urtiV(g,v)
  }
  [g.jonny_x,g.jonny_y]=[v.x,v.y];ctx.save();if(k.fase==='spaccata')primoPianoK(ctx,k,v.gelo>0);disegnaVolo(g,v);ctx.restore();
  const buio=1-(due-v.da)/500;if(buio>0){ctx.fillStyle='rgba(0,0,0,'+min(1,buio)+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);yield 1000/60;
  if(g.life<=0){spostaTela(0,0);yield* g.game_over()}
 }
 yield* finaleKaru(g,v,k);
 g.volo=null;g.scossa=null;spostaTela(0,0);clearKeys();g.keys={};g.schegge=[];g.colpito=null;g.boss_karu.defeated=true;g.boss_karu.life=0
}
