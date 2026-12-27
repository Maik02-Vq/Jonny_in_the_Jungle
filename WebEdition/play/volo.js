'use strict';
// ---- Il volo col deltaplano (scene 18-21: quattro tratti di un volo solo, vedi volo_tratti.js) -------------------------------
// Paesaggio che scorre, balestra a tamburo mossa dall'elica, uccelli e nuvole temporalesche.
// A = una freccia; A tenuto e lasciato = tre a ventaglio; S = giravolta (per un attimo non lo si tocca).
// Una freccia che attraversa una nuvola si carica: il fulmine salta da un uccello all'altro.
const TIPI_V={ // il deltaplano riparato nel giochino: cambia come risponde, quanto corre e quanto resiste
 veloce:{spinta:.62,freno:.905,max:7.2,corsa:1.22,danno:1.25},
 stabile:{spinta:.74,freno:.83,max:4.7,corsa:1,danno:.8}
};
const TENUTA_V=480,PASSO_V=150,RITENUTA_V=300,GIRO_V=540,SCOSSA_V=1000,CATENA_V=2600,CENTRO_V=[85,62];
const pezzoVolo=(ctx,nome,x,y,a=0,sx=1,sy=1)=>{
 const [X,Y,w,h,px,py]=VOLO[nome];
 ctx.save();ctx.translate(x,y);if(a)ctx.rotate(a*RAD);ctx.scale(sx,sy);ctx.drawImage(images['volo_pezzi.png'].img,X,Y,w,h,-px,-py,w,h);ctx.restore()
};
// --- Il deltaplano: x,y = angolo dello sprite da 160x120, come nelle vecchie scene
function disegnaBalestra(ctx,o){ // sei frecce in cerchio attorno a un tamburo di legno
 const n=6,tende=o.tende??0,gira=(o.tamburo??0)*Math.PI/3,cariche=o.frecce??6;
 const posto=i=>{const a=gira+i*Math.PI/3;return[Math.sin(a)*12,Math.cos(a)]};
 const freccia=i=>{const [y,z]=posto(i);if(i>=cariche)return;ctx.globalAlpha*=z<0?.75:1;pezzoVolo(ctx,'freccia',8-(i===0?9*tende:0),y,0,1,.7+.3*abs(z));ctx.globalAlpha=o.alfa??1};
 for(let i=0;i<n;i++)if(posto(i)[1]<0)freccia(i);
 ctx.fillStyle='#26122c';ctx.fillRect(-15,-10,28,20);ctx.fillStyle='#8a4a24';ctx.fillRect(-13,-8,24,16);ctx.fillStyle='#b9713e';ctx.fillRect(-13,-8,24,5);ctx.fillStyle='#5e2d18';ctx.fillRect(-13,4,24,4);
 for(const x of[-13,7]){ctx.fillStyle='#26122c';ctx.fillRect(x-1,-14,6,28);ctx.fillStyle='#c98a2e';ctx.fillRect(x,-13,4,26);ctx.fillStyle='#ffe08a';ctx.fillRect(x,-13,4,6)}
 for(let i=0;i<n;i++)if(posto(i)[1]>=0)freccia(i);
 const nodo=11-20*tende,punta=5*tende; // archetto davanti: le punte si piegano quando la corda e' tesa
 ctx.strokeStyle='#efe6cc';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(13-punta,-21);ctx.lineTo(nodo,0);ctx.lineTo(13-punta,21);ctx.stroke();
 for(const [l,t] of[[6,'#26122c'],[3.4,'#c0702e']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(13-punta,-22);ctx.quadraticCurveTo(24,-12,21,0);ctx.quadraticCurveTo(24,12,13-punta,22);ctx.stroke()}
}
function disegnaDeltaplanoV(ctx,x,y,o={}){
 const [cx,cy]=CENTRO_V,t=due,giro=o.giro??0,vivo=o.motore??1,sy=Math.cos(giro*2*Math.PI),k=o.k??1,tipo=o.tipo??'veloce';
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=o.alfa??1;ctx.translate(x+cx,y+cy);ctx.rotate((o.a??0)*RAD);ctx.scale(k,k*(abs(sy)<.32?.32*(sy<0?-1:1):sy));
 // cinghia dall'elica al tamburo
 for(const [l,c] of[[4,'#26122c'],[2,'#7a5a3a']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(-58,4);ctx.lineTo(37,22);ctx.moveTo(-58,13);ctx.lineTo(37,38);ctx.stroke()}
 const nastro=(t/9*vivo)%12;ctx.fillStyle='#e0b070';for(let i=0;i<8;i++){const u=(i*12+nastro)/96;ctx.fillRect(int(tra(-58,37,u)),int(tra(4,22,u))-1,4,2);ctx.fillRect(int(tra(37,-58,u)),int(tra(38,13,u))-1,4,2)}
 pezzoVolo(ctx,'telaio',0,0);
 // elica vista di taglio
 const pala=vivo>.5?1:abs(Math.cos(t/260));ctx.save();ctx.translate(-64,8);
 if(vivo>.5){ctx.globalAlpha*=.3;ctx.fillStyle='#ffcf8a';ctx.beginPath();ctx.ellipse(0,0,7,30,0,0,7);ctx.fill();ctx.globalAlpha=(o.alfa??1)}
 const h=vivo>.5?30*abs(Math.cos(t/23)):28*pala;ctx.fillStyle='#26122c';ctx.fillRect(-4,int(-h-1),7,int(2*h+2));ctx.fillStyle='#d9822e';ctx.fillRect(-3,int(-h),5,int(2*h));ctx.fillStyle='#ffc070';ctx.fillRect(-3,int(-h),2,int(2*h));ctx.fillStyle='#4a4450';ctx.fillRect(-6,-4,9,8);ctx.restore();
 const chi=o.ossa?'pilota_ossa':o.colpito?'pilota_occhi':o.festa?'pilota_festa':'pilota';
 if(!o.vuoto)pezzoVolo(ctx,chi,19,35+(vivo>.5?.8*Math.sin(t/60):0),-(o.a??0)*.25);
 pezzoVolo(ctx,'cesta',0,0);pezzoVolo(ctx,'manubrio',0,0);
 ctx.save();ctx.translate(51,30);disegnaBalestra(ctx,o);ctx.restore();
 // quello che Jonny ha appeso per bilanciare le ali dondola sotto la foglia
 const dond=(o.dond??0)+5*Math.sin(t/260);
 for(const [nome,X,Y,q,f] of tipo==='stabile'?[['foglia_g',-55,-33,.52,0],['foglia_g',-28,-29,.46,1.2],['sacca',-76,-36,.4,2]]:[['foglia_p',-55,-33,.7,0],['foglia_p',-28,-29,.62,1.2]]){
  const [aX,aY,w,hh,px,py]=ALIANTE[nome];ctx.save();ctx.translate(X,Y);ctx.rotate((dond+3*Math.sin(t/190+f))*RAD);ctx.fillStyle='#5a2a16';ctx.fillRect(-1,-4,2,8);ctx.scale(q,q);ctx.drawImage(images['aliante_pezzi.png'].img,aX,aY,w,hh,-px,-py+4,w,hh);ctx.restore()
 }
 const batte=1.6*Math.sin(t/70)*vivo+(o.va??0)*-.9;pezzoVolo(ctx,'ala_'+tipo,5,-29,batte,1,1+.05*Math.sin(t/110));
 const rovina=o.rovina??0;ctx.fillStyle='#2f7a2a'; // strappi della foglia: piu' danni, piu' brandelli che sventolano
 for(let i=0;i<Math.floor(rovina*7);i++){const X=-70+i*22+6*caso(i),l=16+18*caso(i+3);for(let j=0;j<l;j+=3){const q=3*Math.sin(t/60+j/4+i)*j/l;ctx.fillStyle=j%2?'#5cae34':'#1d5a28';ctx.fillRect(int(X-j*1.1),int(-31+4*caso(i)+j*.5+q),5,4)}}
 ctx.restore()
}
// --- Uccelli: x,y = spalla; fase = battito; ali = 0 aperte, 1 raccolte (picchiata)
function disegnaUccello(ctx,tipo,x,y,{k=1,fase=0,a=0,ali=0,verso=1}={}){
 if(tipo==='tuono')return disegnaTuonoPezzi(ctx,x,y,{k,fase,a,ali});
 const s=Math.sin(fase),giu=s<0?s*.72:s,sy=tra(abs(giu)<.14?.14*(giu<0?-1:1):giu,.42,ali),gradi=tra(-6+16*s,68,ali),sx=tra(1,.92,ali);
 ctx.save();ctx.translate(x,y-7*s*k*(1-ali));ctx.scale(k*verso,k);ctx.rotate(a*RAD);
 if(tipo==='falco')pezzoVolo(ctx,'falco_ala2',-4,-6,-gradi*.7*(1-ali)+ali*70,sx*tra(1,.6,ali),sy);
 else{ctx.save();ctx.globalAlpha*=.8;pezzoVolo(ctx,tipo+'_ala',-6*(tipo==='corvo'?.6:1),-2,-gradi-20*(1-ali),.86,sy*.94);ctx.restore()}
 pezzoVolo(ctx,tipo+'_corpo',0,0,3*s);
 pezzoVolo(ctx,tipo+'_ala',0,0,gradi*.7,sx,sy);
 ctx.restore()
}
function piumeV(v,x,y,n,tinte,forza=4){
 for(let i=0;i<n;i++){const a=random.uniform(0,6.283),f=forza*random.uniform(.4,1.3);v.piume.push({x,y,vx:Math.cos(a)*f-1,vy:Math.sin(a)*f-1.5,a:random.uniform(0,6),va:random.uniform(-.16,.16),l:random.randint(7,15),da:due,vita:random.uniform(700,1700),tinta:random.choice(tinte),seme:random.uniform(0,6)})}
}
function disegnaPiume(ctx,v){
 v.piume=v.piume.filter(p=>due-p.da<p.vita);
 for(const p of v.piume){
  p.vx=p.vx*.95-.06;p.vy=p.vy*.93+.07;p.x+=p.vx+.9*Math.sin(due/180+p.seme);p.y+=p.vy;p.a+=p.va*(1+abs(p.vx)*.3);
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.globalAlpha=min(1,(p.vita-due+p.da)/300);ctx.fillStyle='#1c1016';ctx.fillRect(-p.l/2-1,-3,p.l+2,6);ctx.fillStyle=p.tinta;ctx.fillRect(-p.l/2,-2,p.l,4);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(-p.l/2,-1,p.l,1);ctx.restore()
 }
}
function saetta(ctx,x0,y0,x1,y1,seme,l=1){ // fulmine a spezzate, cambia ogni 45 ms
 const n=max(3,Math.ceil(Math.hypot(x1-x0,y1-y0)/22)),s=Math.floor(due/45)*7+seme,L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L;
 ctx.save();ctx.lineJoin='miter';for(const [w,c] of[[9*l,'rgba(70,150,255,.35)'],[4.5*l,'#8fd8ff'],[2*l,'#ffffff']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<=n;i++){const u=i/n,q=i&&i<n?(caso(i*3+s)-.5)*34*l:0;ctx.lineTo(tra(x0,x1,u)+nx*q,tra(y0,y1,u)+ny*q)}ctx.stroke()}ctx.restore()
}
// --- Paesaggio
// Il cielo cambia sempre per gradi. v.cieli = gli strati ancora in vista, dal piu' vecchio al piu' nuovo:
// ognuno copre piano il precedente, anche se il cambio dopo comincia prima che questo sia finito.
const CAMBIO_CIELO=3200;
function cambiaCielo(v,fondo,pioggia,attesa=0){
 cieliV(v).push({fondo,pioggia,da:due+attesa});v.fondo=fondo
}
function cieliV(v){
 if(v.cieli?.at(-1).fondo!==v.fondo)v.cieli=[{fondo:v.fondo,da:-1e9}]; // cielo messo di colpo: inizio, o dietro un lampo bianco
 return v.cieli
}
const quantoCielo=c=>fascia01(due-c.da,0,CAMBIO_CIELO);
const cieloSereno=v=>cieliV(v).reduce((q,c)=>{const u=quantoCielo(c);return q*(1-u)+(c.fondo===1?u:0)},0);
function fondoVolo(ctx,v){
 const strati=cieliV(v);
 for(const c of strati)if(c.pioggia!=null&&due>=c.da){v.pioggia=c.pioggia;c.pioggia=null} // la pioggia va col suo cielo
 while(strati.length>1&&quantoCielo(strati[1])>=1)strati.shift();
 strati.forEach((c,i)=>{const u=i?quantoCielo(c):1;if(u>0){ctx.globalAlpha=u;strisceV(ctx,v,c.fondo)}});ctx.globalAlpha=1
}
function strisceV(ctx,v,quale){
 const im=images['volo_fondo'+quale+'.png'].img,{largo:L,righe,fasce}=FONDO_V,s=v.corsa,giu=(v.y-240)*.05;
 const striscia=(k,vel,y)=>{const h=righe[k+1]-righe[k];let x=-mod(Math.round(s*vel),L);for(;x<800;x+=L)ctx.drawImage(im,0,righe[k],L,h,x,Math.round(y),L,h)};
 striscia(0,.055,-giu*.3);if(quale===2)naveLontana(ctx,v);
 if(quale===1)for(let i=0;i<4;i++){const w=VOLO['bianca'+i%3][2],x=mod(900+i*340-s*(.16+.03*i),1300)-w;pezzoVolo(ctx,'bianca'+i%3,int(x),int(70+caso(i)*170-giu*.6))}
 [[1,.2],[2,.42],[3,.78],[4,1.35]].forEach(([k,vel],i)=>striscia(k,vel,fasce[i][0]-giu*(.5+.35*i)+4));
 const sotto=fasce[3][1]-giu*1.55+4;if(sotto<600){ctx.fillStyle=quale===3?'#0c1626':'#0f2a26';ctx.fillRect(0,sotto,800,600-sotto)}
}
function davantiVolo(ctx,v){ // nuvole vicine e strisce d'aria
 const sereno=cieloSereno(v);if(sereno>0)for(let i=0;i<2;i++){const giro=Math.floor((v.corsa*2.3+i*900)/1900),x=1100-mod(v.corsa*2.3+i*900,1900),y=caso(giro*3+i)>.5?-18+20*caso(giro+i):604;ctx.globalAlpha=.92*sereno;pezzoVolo(ctx,'bianca2',int(x),int(y),0,2,2)}
 ctx.globalAlpha=.5;ctx.fillStyle='#f4fffb';for(let i=0;i<16;i++){const w=900+500*caso(i),x=900-mod(v.corsa*(3.2+2*caso(i+5))+caso(i+2)*1200,1200),l=26+60*caso(i+9)*v.passo;ctx.globalAlpha=.18+.25*caso(i+w%3);ctx.fillRect(int(x),int(60+caso(i+7)*500),int(l),2)}ctx.globalAlpha=1;pioggiaV(ctx,v)
}
// --- Regole
function nuovoVolo(g){
 const tipo=g.aliante?.tipo??'veloce';
 return{da:due,tipo,T:TIPI_V[tipo],x:-190,y:330,vx:0,vy:0,a:-8,va:0,frecce:6,tamburo:0,meta:0,ricarica:due,ultima:-1e9,premuta:null,dardi:[],nemici:[],nubi:[],piume:[],lampi:[],cadono:[],scritte:[],corsa:0,passo:1,mult:1,multDa:-1e9,massimo:1,abbattuti:0,giroDa:-1e9,scossaDa:-1e9,feritoDa:-1e9,evento:0,gelo:0,tratto:0,inizio:due,fondo:1,pioggia:0,folgori:[],sfere:[],scoppi:[]}
}
const centroV=v=>[v.x+CENTRO_V[0]+8,v.y+CENTRO_V[1]+10];
const inGiro=v=>due-v.giroDa<GIRO_V,scosso=v=>due-v.scossaDa<SCOSSA_V;
function dilloV(v,x,y,testo,k=2,alto='#fff3b0',basso='#f2a51f'){v.scritte.push({x,y,testo,k,alto,basso,da:due})}
function ferisciV(g,v,danno,x,y){
 if(due-v.feritoDa<1100||inGiro(v)||v.fine)return false;
 v.feritoDa=due;danno=Math.round(danno*v.T.danno);g.life-=danno;g.vita=g.life;v.mult=1;suono('jonny_colpito',.5);suono('legno_spezza',.35);scuoti(g,7,260);
 schegge(g,x,y,16,['#ffffff','#ffe45c','#8fdc3a','#3f9a2a'],5);piumeV(v,x,y,5,['#7fc742','#4c9a3a','#a7d95a'],3);dilloV(v,x,y-40,'-'+danno,3,'#ffd0b0','#ef3524');v.va+=random.choice([-1,1])*3;return true
}
function scossaV(g,v,danno=10){ // scheletro in vista, motore spento, quota persa
 if(scosso(v)||due-v.scossaDa<=SCOSSA_V+900||inGiro(v)||v.fine)return false;
 const [cx,cy]=centroV(v);
 v.scossaDa=due;v.mult=1;v.premuta=null;v.pronto=false;const d=Math.round(danno*v.T.danno);g.life-=d;g.vita=g.life;v.feritoDa=due;v.vy=1;v.vx*=.3;suono('raggio',.7);suono('jonny_colpito',.4);scuoti(g,8,500);dilloV(v,cx,cy-60,'-'+d,3,'#ffffff','#6ad0ff');return true
}
function scoccaV(g,v){
 const premi=tap.KeyA,tiene=!!g.keys.KeyA||!!keys.KeyA,puo=!scosso(v)&&!inGiro(v)&&!v.fine;
 const lancia=(gradi,i=0)=>{const a=(v.a*.55+gradi)*RAD,c=Math.cos(v.a*RAD),s=Math.sin(v.a*RAD),x=v.x+CENTRO_V[0]+74*c-30*s,y=v.y+CENTRO_V[1]+74*s+30*c;v.dardi.push({x,y,vx:Math.cos(a)*14+v.vx*.3,vy:Math.sin(a)*14,da:due,scia:[]})};
 if(premi&&puo){
  v.premuta=due;
  if(due-v.ultima>=PASSO_V&&v.frecce>0){lancia(0);v.frecce--;v.meta++;v.ultima=due;v.ricarica=due;suono('fendente',.3,60);suono('legno_gira',.22,60)}
  else if(!v.frecce)suono('legno_no',.25,150)
 }
 v.carico=tiene&&v.premuta!=null&&puo?min(1,max(0,due-v.premuta-120)/(TENUTA_V-120)):0;
 if(v.carico>=1&&!v.pronto){v.pronto=true;suono('pezzo',.25)}
 if(!tiene&&v.premuta!=null){
  if(v.pronto&&puo&&v.frecce>0){const n=min(3,v.frecce);(n===3?[-13,0,13]:n===2?[-6,6]:[0]).forEach(lancia);v.frecce-=n;v.meta+=n;v.ultima=due;v.ricarica=due;suono('fendente',.55);suono('legno_incastro',.4);scuoti(g,2.5,120)}
  v.premuta=null;v.pronto=false
 }
 if(v.frecce<6&&due-v.ricarica>RITENUTA_V&&!scosso(v)){v.frecce++;v.ricarica=due}
 v.tamburo+=(v.meta-v.tamburo)*.35;if(v.carico>0)v.tamburo+=0;
}
function pilotaV(g,v){
 const T=v.T,sc=scosso(v),libero=!sc&&!v.entra&&!v.fine;
 const lx=libero?(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0):0,ly=libero?(g.keys.ArrowDown?1:0)-(g.keys.ArrowUp?1:0):0;
 if(tap.KeyS&&libero&&due-v.giroDa>GIRO_V+350){v.giroDa=due;suono('fendente',.5);v.vx+=lx*3;v.vy+=ly*3}
 const peso=corviPresi(v);
 v.vx=(v.vx+lx*T.spinta*(1-.13*peso))*T.freno;v.vy=(v.vy+ly*T.spinta*(1-.13*peso)+.06*peso)*T.freno;
 if(sc)v.vy=min(4.2,v.vy+.42);
 else if(!lx&&!ly)v.vy+=.05*Math.sin(due/420);
 if(v.entra){const u=fascia01(due-v.da,300,2500);v.x=tra(-190,110,u);v.y=tra(350,220,u);if(u>=1)v.entra=false}
 else if(v.fine){v.vx=min(9,v.vx+.16);v.x+=v.vx;v.vy=tra(v.vy,-1.2,.05);v.y+=v.vy}
 else{v.x=max(6,min(560,v.x+v.vx));v.y=max(18,min(424,v.y+v.vy));if(v.x<=6||v.x>=560)v.vx=0;if(v.y<=18||v.y>=424)v.vy=0}
 const meta=v.entra?-7:sc?16+6*Math.sin(due/50):v.vy*3.3+v.vx*.9-peso*4.5+(peso?3*Math.sin(due/70):0);v.va=(v.va+(meta-v.a)*.07)*.72;v.a+=v.va;
 v.passo=tra(v.passo,T.corsa*(sc?.45:1)*(1+v.vx*.03),.05);v.corsa+=3.4*v.passo;
 v.dond=tra(v.dond??0,-v.a*.8-v.vx*4,.12)
}
// --- Nemici
const RAGGI_V={falco:[46,24],condor:[44,24],corvo:[28,18],tuono:[62,46]},TINTE_V={falco:['#c0602a','#f0c48a','#8a3a1c','#f4efe2','#8d8b9a'],condor:['#2a2430','#3c3442','#1c181e','#5a5060','#e0d6c0'],corvo:['#26305a','#3c4a80','#141a34'],tuono:['#0f5f8c','#1c86b4','#0a3a5c','#dfe6cc']};
const nuovoUccello=(tipo,x,y,o={})=>({tipo,x,y,k:.85,vita:1,fase:random.uniform(0,6),batte:.17,a:0,ali:0,da:due,punti:50,stato:'vola',colpitoDa:-1e9,...o});
function formazioneV(v,n,x,y,o={}){for(let i=0;i<n;i++){const l=Math.ceil(i/2)*(i%2?1:-1);v.nemici.push(nuovoUccello('condor',x+abs(l)*62,y+l*44,{k:.72,y0:y+l*44,vx:-3.1,onda:26,sfasa:abs(l)*.5,...o}))}}
const falcoV=(v,y,o={})=>v.nemici.push(nuovoUccello('falco',920,y,{stato:'arriva',k:.9,punti:100,metaX:640+random.randint(0,60),metaY:y,...o}));
function muoviUccello(g,v,n){
 const t=due-n.da,[cx,cy]=centroV(v);n.fase+=n.batte;
 if(n.stato==='vola'){n.x+=n.vx??-3;n.y=(n.y0??n.y)+(n.onda??0)*Math.sin(t/520-(n.sfasa??0));n.a=4*Math.cos(t/520);if(n.x<-120)n.via=true}
 else if(n.stato==='arriva'){n.x+=(n.metaX-n.x)*.045;n.y=tra(n.y,n.metaY+16*Math.sin(t/300),.06);if(t>(n.attesa??1100)){n.stato='mira';n.da=due;suono('pipistrello_verso',.4,200)}}
 else if(n.stato==='mira'){ // si alza, apre gli artigli, un segnale rosso dice dove colpira'
  n.y-=.9;n.a=tra(n.a,-14,.1);n.batte=.42;n.mx=tra(n.mx??cx,cx,.12);n.my=tra(n.my??cy,cy,.12);
  if(t>(n.capo?620:780)){n.stato='picchia';n.da=due;n.batte=.05;n.xm=n.x;n.ym=n.y;const L=Math.hypot(n.mx-n.x,n.my-n.y)||1;n.dx=(n.mx-n.x)/L;n.dy=(n.my-n.y)/L;n.vel=4;suono('pipistrello_picchia',.5,150)}
 }else if(n.stato==='picchia'){
  n.vel=min(n.capo?15:13.5,n.vel+.75);n.x+=n.dx*n.vel;n.y+=n.dy*n.vel;n.ali=tra(n.ali,1,.2);n.a=tra(n.a,-Math.atan2(n.dy,-n.dx)/RAD*1,.25);
  if(n.x<-90||n.y>560||n.y<-90){if(n.capo){n.stato='torna';n.da=due;n.x=920;n.y=random.randint(110,330);n.ali=0;n.a=0}else n.via=true}
 }else if(n.stato==='torna'){n.batte=.2;n.x+=(630-n.x)*.05;n.y=tra(n.y,200+90*Math.sin(due/700),.04);n.a=0;if(t>(n.giri%2?1500:700)){n.giri=(n.giri??0)+1;n.stato='mira';n.da=due;n.mx=n.my=null;suono('pipistrello_verso',.45)}}
 else if(n.stato==='fulminato'){if(t>(n.dopo??0))abbattiV(g,v,n,true)}
 else if(MOSSE_V[n.stato])MOSSE_V[n.stato](g,v,n,t,cx,cy)
}
function abbattiV(g,v,n,elettrica){
 n.via=true;v.abbattuti++;v.mult=due-v.multDa<CATENA_V?min(9,v.mult+1):1;v.multDa=due;v.massimo=max(v.massimo,v.mult);
 const p=n.punti*v.mult;g.score+=p;const grande=n.capo?2.2:1;
 dilloV(v,n.x,n.y-20,(v.mult>1?'X'+v.mult+' ':'')+p,min(4,2+v.mult*.35),elettrica?'#ffffff':'#fff3b0',elettrica?'#6ad0ff':'#f2a51f');
 piumeV(v,n.x,n.y,Math.round(16*grande),TINTE_V[n.tipo],5*grande);schegge(g,n.x,n.y,12,elettrica?['#ffffff','#9fe4ff','#4aa8ff']:LAMPO,5*grande);
 v.scoppi.push({x:n.x,y:n.y,da:due,k:n.k*grande,blu:elettrica});scuoti(g,n.capo?11:3.4,n.capo?600:150);v.gelo=n.capo?9:2;
 v.cadono.push({tipo:n.tipo,x:n.x,y:n.y,vx:-1.5,vy:-3.5,k:n.k,a:n.a,va:random.choice([-1,1])*random.uniform(7,13),da:due,blu:elettrica});
 suono(n.capo?'mostro_morte':'pipistrello_morte',n.capo?.6:.4,40);if(n.dopoMorte)n.dopoMorte()
}
function catenaV(g,v,n){ // il fulmine salta sugli uccelli vicini
 const presi=[n];let ora=n;n.stato='fulminato';n.da=due;n.dopo=60;suono('raggio',.5);
 for(let i=1;i<6;i++){
  const p=v.nemici.filter(m=>!presi.includes(m)&&!m.via&&m.stato!=='fulminato'&&m.stato!=='preso'&&m.tipo!=='tuono'&&m.x<850).map(m=>[m,Math.hypot(m.x-ora.x,m.y-ora.y)]).sort((a,b)=>a[1]-b[1])[0];
  if(!p||p[1]>270)break;
  const m=p[0];v.lampi.push({da:ora,a:m,quando:due+i*85,seme:i*13});
  if(m.vita>4){m.vita-=4;m.colpitoDa=due+i*85;break}
  m.stato='fulminato';m.da=due;m.dopo=60+i*85;presi.push(m);ora=m
 }
 if(presi.length>1){v.catena=max(v.catena??0,presi.length);dilloV(v,400,190,'CHAIN X'+presi.length+'!',4+presi.length*.4,'#ffffff','#6ad0ff');if(presi.length>=3)v.stormo=due}
}
const dentroV=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
function urtiV(g,v){
 const [cx,cy]=centroV(v);
 for(const d of v.dardi){
  d.scia.push([d.x,d.y]);if(d.scia.length>7)d.scia.shift();
  d.x+=d.vx;d.y+=d.vy;d.vy+=.035;if(d.x>840||d.y<-30||d.y>610)d.via=true;
  for(const c of v.nubi)if(!d.elettrica&&dentroV(d.x+14,d.y,c.x,c.y,72*c.k,42*c.k)){d.elettrica=true;d.vy*=.4;d.vx=17;suono('raggio',.35,60);schegge(g,d.x,d.y,10,['#ffffff','#9fe4ff','#4aa8ff'],4);c.botta=due}
  if(!d.via&&colpisciCielo(g,v,d))d.via=true;
  if(!d.via)for(const n of v.nemici){
   if(n.via||n.nascosto||n.stato==='fulminato'||n.stato==='preso'||n.stato==='muore'||n.x>(n.capo?830:780))continue;const [rx,ry]=RAGGI_V[n.tipo],k=n.k*(d.elettrica?1.3:1.08);
   if(!dentroV(d.x+12,d.y,n.x,n.y+8*n.k,rx*k+8,ry*k+8))continue;
   d.via=true;n.colpitoDa=due;n.vita-=(d.elettrica?4:1)*(n.stato==='stordito'?2:1);schegge(g,d.x+12,d.y,8,LAMPO,3.6);
   if(n.vita<=0){if(n.tipo==='tuono')muoreTuono(g,v,n);else if(d.elettrica)catenaV(g,v,n);else abbattiV(g,v,n)}
   else{suono('mostro_colpito',.35,60);piumeV(v,n.x,n.y,4,TINTE_V[n.tipo],3);if(d.elettrica){v.lampi.push({da:n,a:n,quando:due,seme:3});suono('raggio',.4)}}
   break
  }
 }
 v.dardi=v.dardi.filter(d=>!d.via);
 for(const n of v.nemici)if(!n.via&&!n.nascosto&&!['fulminato','preso','punta','muore'].includes(n.stato)&&dentroV(n.x,n.y+6*n.k,cx,cy,34+RAGGI_V[n.tipo][0]*.62*n.k,26+RAGGI_V[n.tipo][1]*.7*n.k)&&ferisciV(g,v,n.stato==='picchia'?12:8,(n.x+cx)/2,(n.y+cy)/2)&&!n.capo&&n.vita<=1&&n.stato!=='picchia'){n.via=true;piumeV(v,n.x,n.y,12,TINTE_V[n.tipo],4)}
 v.nemici=v.nemici.filter(n=>!n.via);pericoliV(g,v,cx,cy);
 for(const c of v.nubi){
  const fulmina=c.stato==='scarica'&&abs(cx-c.x)<30*c.k+20&&cy>c.y;
  if((dentroV(cx,cy,c.x,c.y,72*c.k+22,40*c.k+18)||fulmina)&&scossaV(g,v))c.botta=due
 }
}
// --- Nuvole: ferme, poi si gonfiano e lampeggiano, poi scaricano sotto di se'
function muoviNube(g,v,c){
 c.x-=(c.vel??1.5)*v.passo;c.y=c.y0+8*Math.sin(due/900+c.seme);const t=(due-c.da)%c.giro,p=c.stato;
 c.stato=t<c.giro-1500?'calma':t<c.giro-520?'gonfia':'scarica';c.u=c.stato==='gonfia'?(t-c.giro+1500)/980:c.stato==='scarica'?1:0;
 c.k=c.g*(1+.2*c.u+(c.stato==='gonfia'?.03*Math.sin(due/28):0));
 if(p!==c.stato&&c.x<840&&c.x>-60){if(c.stato==='scarica'){suono('eruzione',.3);suono('raggio',.45);scuoti(g,3,200)}else if(c.stato==='gonfia')suono('voragine',.14)}
 if(c.x<-170)c.via=true
}
const nubeV=(v,y,o={})=>v.nubi.push({x:930,y,y0:y,g:1,k:1,u:0,da:due-random.randint(0,900),giro:3600,seme:random.uniform(0,6),stato:'calma',botta:-1e9,...o});
function disegnaNube(ctx,c){
 const im=images['nuvola.png'].img,lampo=c.stato==='gonfia'&&Math.floor(due/70)%2||c.stato==='scarica'&&Math.floor(due/45)%2||due-c.botta<120;
 if(c.stato==='scarica'){saetta(ctx,c.x,c.y+20,c.x+14*Math.sin(c.seme*5+Math.floor(due/90)),640,3+c.seme*9,1.5);saetta(ctx,c.x-20,c.y+20,c.x-54,c.y+150,40,.8);saetta(ctx,c.x+20,c.y+20,c.x+60,c.y+130,70,.8);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,c.x,c.y,190,'120,190,255',.5);ctx.restore()}
 const disegna=()=>{ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.k,c.k*(1+.06*c.u*Math.sin(due/40)));ctx.drawImage(im,-100,-78,200,150);ctx.restore()};
 lampeggia(ctx,lampo?.75:0,disegna);
 if(c.stato!=='calma'||due%700<120){for(let i=0;i<(c.stato==='gonfia'?3:1);i++){const a=caso(i+Math.floor(due/120))*6.28;saetta(ctx,c.x+30*Math.cos(a),c.y+14*Math.sin(a),c.x+88*c.k*Math.cos(a),c.y+52*c.k*Math.sin(a),i*9,.55)}}
}
// --- Il primo tratto: gli eventi in ordine, col momento in cui partono (secondi)
const TRATTO_1=[
 [2.6,(g,v)=>{v.consiglio=['ARROWS: FLY     A: SHOOT AN ARROW',4200]}],
 [4,(g,v)=>formazioneV(v,1,860,220)],[5.6,(g,v)=>formazioneV(v,1,860,330)],
 [8,(g,v)=>{formazioneV(v,3,870,230);v.consiglio=['HOLD A, THEN LET GO: THREE ARROWS',3800]}],
 [13,(g,v)=>{falcoV(v,170);v.consiglio=['RED SIGNAL: A HAWK DIVES! DODGE OR PRESS S TO ROLL',3800]}],
 [17.5,(g,v)=>{falcoV(v,130);falcoV(v,330,{attesa:1700})}],
 [22.5,(g,v)=>{nubeV(v,240,{x:900,vel:.95,giro:5200,da:due});formazioneV(v,5,1000,240,{vx:-1.9,onda:12});v.consiglio=['SHOOT THROUGH THE STORM CLOUD!',5200]}],
 [32,(g,v)=>{nubeV(v,150);formazioneV(v,5,1010,190,{vx:-2.2,onda:20})}],
 [34,(g,v)=>serpeV(v,170,1)],
 [36,(g,v)=>{nubeV(v,330,{vel:1.8});falcoV(v,150,{attesa:1400})}],
 [41,(g,v)=>{nubeV(v,200,{vel:1.3});formazioneV(v,7,1040,240,{vx:-2,onda:26});}],
 [47,(g,v)=>{falcoV(v,110);falcoV(v,230,{attesa:1650});falcoV(v,350,{attesa:2250})}],
 [53,(g,v)=>{if(aspettaV(v))return false;
  v.nemici.push(nuovoUccello('falco',930,190,{capo:true,stato:'torna',giri:0,k:1.55,vita:9,tutta:9,punti:400,batte:.2,dopoMorte:()=>{v.piumaSacra={x:640,y:190,da:due,quale:6};v.boss=null}}));v.boss=v.nemici.at(-1);v.consiglio=['THE HAWK LEADER!',2400];suono('pipistrello_verso',.5);scuoti(g,5,400);nubeV(v,320,{x:1250,vel:.9,giro:4200});nubeV(v,140,{x:2300,vel:1,giro:4000})}],
 [54,(g,v)=>!v.boss&&!v.piumaSacra&&g.treasures6[0].collected?(fineTratto(g,v),true):false]
];
function piumaV(g,v,ctx){ // la piuma sacra scende piano e resta in vista finche' Jonny non la prende
 const p=v.piumaSacra;if(!p)return;const [cx,cy]=centroV(v),t=due-p.da,d=Math.hypot(cx-p.x,cy-p.y);
 p.y=min(400,p.y+1.1);p.x=tra(p.x,430+130*Math.sin(t/900),.02);if(d<150){p.x+=(cx-p.x)*.09;p.y+=(cy-p.y)*.09}
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x,p.y,70+8*Math.sin(t/160),'255,224,110',.6);ctx.restore();
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(.3*Math.sin(t/380));const im=g['tesoro'+p.quale+'_image'];ctx.drawImage(im.img,-40,-40,80,80);ctx.restore();
 for(let i=0;i<4;i++){const q=onda(due,1.9,i*1.7);if(q>0)stella(ctx,p.x+Math.cos(i*1.6+t/900)*46,p.y+Math.sin(i*1.6+t/900)*40,Math.round(5*q))}
 if(d<54){v.piumaSacra=null;g['treasures'+p.quale][0].collected=true;g.score+=150;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();dilloV(v,p.x,p.y-30,'SKY FEATHER +150',3,'#ffffff','#ffd84a');schegge(g,p.x,p.y,30,['#ffffff','#ffe45c','#ffd84a'],7);v.festa=due}
}
function disegnaVolo(g,v){
 const ctx=g.screen.ctx;ctx.imageSmoothingEnabled=false;fondoVolo(ctx,v);
 if(v.serpe!=null)ombraSerpente(ctx,(due-v.serpe)/6500,v.serpeY,.34,v.serpeVerso); // il serpente di Karu, lontano, dietro le nuvole
 for(const c of v.nubi)disegnaNube(ctx,c);
 // segnale delle picchiate
 for(const n of v.nemici)if(n.stato==='mira'){
  const acceso=Math.floor(due/80)%2;ctx.save();ctx.strokeStyle=acceso?'rgba(255,60,40,.85)':'rgba(255,200,60,.6)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-due/12;ctx.beginPath();ctx.moveTo(n.x-30,n.y);ctx.lineTo(n.mx,n.my);ctx.stroke();ctx.setLineDash([]);
  const r=30-12*min(1,(due-n.da)/700);ctx.beginPath();ctx.arc(n.mx,n.my,r,0,7);ctx.stroke();ctx.restore();const s=scritta('!',6,'#ffffff','#ef3524');ctx.drawImage(s,int(n.x-s.width/2),int(n.y-96*n.k))
 }
 for(const c of v.cadono){c.vy+=.36;c.x+=c.vx;c.y+=c.vy;c.a+=c.va;ctx.save();ctx.globalAlpha=max(0,1-(due-c.da)/1100);disegnaUccello(ctx,c.tipo,c.x,c.y,{k:c.k,fase:-1.1+.6*Math.sin(due/50),a:c.a});ctx.restore();if(c.blu&&due-c.da<420)saetta(ctx,c.x-26,c.y-14,c.x+26,c.y+16,c.va*9,.5)}
 v.cadono=v.cadono.filter(c=>due-c.da<1100&&c.y<680);
 cieloV(g,ctx,v);
 for(const n of v.nemici){
  if(n.nascosto||n.stato==='preso')continue;if(n.tipo==='tuono'){disegnaTuono(ctx,v,n);continue}
  if(n.stato==='picchia')for(let i=1;i<4;i++){ctx.save();ctx.globalAlpha=.24-.06*i;disegnaUccello(ctx,n.tipo,n.x-n.dx*i*26,n.y-n.dy*i*26,{k:n.k,fase:n.fase,a:n.a,ali:n.ali});ctx.restore()}
  const botta=due>=n.colpitoDa&&due-n.colpitoDa<110;
  lampeggia(ctx,botta||n.stato==='fulminato'&&Math.floor(due/40)%2?1:0,()=>disegnaUccello(ctx,n.tipo,n.x+(botta?6:0),n.y,{k:n.k,fase:n.fase,a:n.a,ali:n.ali}));
  if(n.stato==='fulminato')for(let i=0;i<2;i++)saetta(ctx,n.x-34+i*10,n.y-20+i*24,n.x+34-i*8,n.y+18-i*30,i*17+n.x%9,.6);
  if(n.capo){cornice(ctx,int(n.x-50),int(n.y-98),100,8);ctx.fillStyle='#ef3524';ctx.fillRect(int(n.x-50),int(n.y-98),100*max(0,n.vita/n.tutta),8);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(int(n.x-50),int(n.y-98),100*max(0,n.vita/n.tutta),2)}
 }
 v.lampi=v.lampi.filter(l=>due-l.quando<260);for(const l of v.lampi)if(due>=l.quando&&l.da!==l.a)saetta(ctx,l.da.x,l.da.y,l.a.x,l.a.y,l.seme,1.5);
 for(const s of v.scoppi){const u=(due-s.da)/260;if(u>1)continue;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x,s.y,110*s.k*(.5+u),s.blu?'110,190,255':'255,190,80',1-u);ctx.restore();ctx.globalAlpha=1-u;ctx.strokeStyle='#ffffff';ctx.lineWidth=6*(1-u)+1;ctx.beginPath();ctx.arc(s.x,s.y,80*s.k*Math.sqrt(u),0,7);ctx.stroke();ctx.globalAlpha=1}v.scoppi=v.scoppi.filter(s=>due-s.da<260);
 piumaV(g,v,ctx);cureV(g,v,ctx);disegnaPiume(ctx,v);
 for(const d of v.dardi){
  const a=Math.atan2(d.vy,d.vx)/RAD;d.scia.forEach(([x,y],i)=>{ctx.globalAlpha=.1*(i+1);ctx.fillStyle=d.elettrica?'#8fd8ff':'#ff8a2a';ctx.fillRect(int(x-20),int(y-2),24,d.elettrica?5:4)});ctx.globalAlpha=1;
  if(d.elettrica){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,d.x,d.y,64,'90,170,255',1);alone(ctx,d.x+10,d.y,26,'220,245,255',.9);ctx.restore();saetta(ctx,d.x-52,d.y,d.x+26,d.y,d.da%50,.8)}
  pezzoVolo(ctx,'freccia',d.x,d.y,a,1.35,1.35)
 }
 // fumo del motore, piu' nero quando il deltaplano e' malridotto
 const rovina=1-max(0,min(1,g.life/100)),sc=scosso(v),[cx,cy]=centroV(v);
 for(let i=0;i<9;i++){const u=(due/(rovina>.55?900:520)+i/9)%1,l=(4+(rovina>.55?30:8)*u);ctx.globalAlpha=(rovina>.55?.85:.4)*(1-u)*(sc?.3:1);ctx.fillStyle=rovina>.55?(u<.4?'#3a3440':'#6d6872'):'#eef4f2';ctx.fillRect(int(v.x+18-u*(rovina>.55?190:110)*v.passo-l/2),int(v.y+66-10*u-26*u*u*(rovina>.55?1:.4)+5*Math.sin(u*9+i)-l/2),int(l),int(l))}ctx.globalAlpha=1;
 const giro=inGiro(v)?(due-v.giroDa)/GIRO_V:0,lampeggio=due-v.feritoDa<1100&&due-v.feritoDa>360&&!sc&&Math.floor(due/55)%2,t=due-v.ultima;
 if(!lampeggio||giro){
  const stato={tipo:v.tipo,a:v.a,va:v.va,giro,motore:sc?0:1,dond:v.dond,frecce:v.frecce,tamburo:v.tamburo,tende:t<70?0:v.carico>0?v.carico:min(1,(t-70)/90)*.55,ossa:sc&&Math.floor(due/75)%2,colpito:due-v.feritoDa<420,festa:v.festa&&due-v.festa<1500||v.fine,rovina};
  lampeggia(ctx,due-v.feritoDa<100?1:sc&&!(Math.floor(due/75)%2)?.6:0,()=>disegnaDeltaplanoV(ctx,Math.round(v.x),Math.round(v.y),stato));
  if(giro)for(let i=0;i<3;i++){const a=giro*9+i*2.1;ctx.globalAlpha=.5*(1-giro);ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,92,60,0,a,a+1.1);ctx.stroke()}ctx.globalAlpha=1
 }
 for(const n of v.nemici)if(n.stato==='preso')disegnaUccello(ctx,'corvo',n.x,n.y,{k:n.k,fase:n.fase,a:n.a,verso:n.verso});
 if(sc)for(let i=0;i<4;i++){const a=i*1.57+due/200;saetta(ctx,cx+20*Math.cos(a),cy+14*Math.sin(a),cx+86*Math.cos(a+.4),cy+56*Math.sin(a+.4),i*11,.8)}
 if(v.carico>0){const c=Math.cos(v.a*RAD),s=Math.sin(v.a*RAD),bx=v.x+CENTRO_V[0]+76*c-30*s,by=v.y+CENTRO_V[1]+76*s+30*c;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,bx,by,(v.pronto?34+5*Math.sin(due/40):10+18*v.carico),v.pronto?'255,240,140':'255,170,60',.9);ctx.restore();if(v.pronto){ctx.globalAlpha=.4;ctx.strokeStyle='#fff3b0';ctx.lineWidth=2;ctx.setLineDash([5,9]);for(const d of[-13,0,13]){const a=(v.a*.55+d)*RAD;ctx.beginPath();ctx.moveTo(bx+16,by);ctx.lineTo(bx+110*Math.cos(a),by+110*Math.sin(a));ctx.stroke()}ctx.setLineDash([]);ctx.globalAlpha=1}}
 if(v.karu)davantiKaru(g,ctx,v,v.karu);
 disegnaSchegge(g);davantiVolo(ctx,v);
 for(const s of v.scritte){const u=(due-s.da)/1000,c=scritta(s.testo,Math.round(s.k*2)/2,s.alto,s.basso),k=u<.12?1.5-.5*u/.12:1;ctx.globalAlpha=min(1,(1-u)*3);ctx.drawImage(c,int(max(4,min(796-c.width*k,s.x-c.width*k/2))),int(max(70,s.y-40*u-c.height*k/2)),c.width*k,c.height*k)}ctx.globalAlpha=1;v.scritte=v.scritte.filter(s=>due-s.da<980);
 disegnaHud(g);cartelloV(g,v,ctx);
 const resta=1-(due-v.multDa)/CATENA_V;if(v.mult>1&&resta>0){const q=due-v.multDa,k=q<160?1.35-.35*q/160:1,c=scritta('X'+v.mult,6,'#ffffff',v.mult>5?'#ff5a3a':v.mult>2?'#ff9a2a':'#ffd84a');ctx.drawImage(c,int(752-c.width*k/2),int(92-c.height*k/2),c.width*k,c.height*k);ctx.fillStyle='#26122c';ctx.fillRect(716,122,72,8);ctx.fillStyle='#ffd84a';ctx.fillRect(718,124,68*resta,4)}else if(resta<=0)v.mult=1;
 if(v.consiglio){v.consiglioDa??=due;const [testo,ms]=v.consiglio,t=due-v.consiglioDa;if(v.testoOra!==testo){v.testoOra=testo;v.consiglioDa=due}else if(t>ms){v.consiglio=null;v.consiglioDa=null}
  const s=scritta(testo,2.5),e=min(1,t/200,(ms-t)/250);if(e>0){ctx.globalAlpha=e;ctx.fillStyle='rgba(14,6,16,.72)';ctx.fillRect(int(400-s.width/2-14),540,s.width+28,s.height+14);ctx.drawImage(s,int(400-s.width/2),547);ctx.globalAlpha=1}}
}
function* volo(g){
 const v=g.volo=nuovoVolo(g),ctx=g.screen.ctx;v.entra=true;v.tratto=max(0,min(3,g.current_background-18));v.fondo=TRATTI_V[v.tratto].fondo;v.pioggia=TRATTI_V[v.tratto].pioggia??0;
 g.schegge=[];g.scossa=null;g.bullets.length=0;g.current_background=18+v.tratto;g.mostro_condor_data.alive=false;g.animazione=null;g.colpito=null;for(let i=v.tratto;i<4;i++)g['treasures'+(6+i)][0].collected=false;clearKeys();
 while(true){
  pygame.event.get();g.keys={...keys,...tap};
  if(v.gelo>0)v.gelo--; // un attimo fermo sul colpo
  else{
   pilotaV(g,v);scoccaV(g,v);
   for(const eventi=TRATTI_V[v.tratto].eventi,n=v.tratto;n===v.tratto&&v.evento<eventi.length&&due-v.inizio>eventi[v.evento][0]*1000&&eventi[v.evento][1](g,v)!==false;)if(n===v.tratto)v.evento++;
   for(const c of v.nubi)muoviNube(g,v,c);v.nubi=v.nubi.filter(c=>!c.via);
   for(const n of [...v.nemici])muoviUccello(g,v,n);urtiV(g,v)
  }
  [g.jonny_x,g.jonny_y]=[v.x,v.y];disegnaVolo(g,v);
  const buio=max(1-(due-v.da)/500,v.fine?(due-v.fine-2900)/500:0);if(buio>0){ctx.fillStyle='rgba(0,0,0,'+min(1,buio)+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);yield 1000/60;
  if(g.life<=0){spostaTela(0,0);yield* g.game_over()}
  if(v.fine&&due-v.fine>3450)break
 }
 g.volo=null;g.scossa=null;spostaTela(0,0);clearKeys();g.keys={};g.schegge=[];g.colpito=null;g.mostro_condor_data.alive=false;
 Object.assign(g,{current_background:21,jonny_x:100,jonny_y:200,vita:g.life})
}
