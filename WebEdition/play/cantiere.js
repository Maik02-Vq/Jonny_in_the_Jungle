'use strict';
// ---- Il montaggio della canoa, vista dall'alto ---------------------------------------------
// Quattro fasi: assi sulle falle, corda nei pioli, resina sulle fessure, pagaia.
// Un pezzo si appoggia, si gira (A o un tocco) finche' il bordo diventa verde, poi S lo fissa.
// Mouse o dito, oppure frecce e Spazio (prendi/lascia).
const CANTIERE_MS=55000,SCAFO=[400,212],BANCO_Y=472;
const FASI_CANOA=[['PLANKS','LAY A PLANK ON A HOLE'],['ROPE','PULL THE ROPE THROUGH THE GLOWING PEGS'],['RESIN','BRUSH RESIN OVER EVERY LEAK'],['PADDLE','LAY THE PADDLE ON THE CANOE']];
const puntatore={x:400,y:420,giu:false},manoLibera=()=>game?.cantiere||game?.officina||game?.fine; // i giochini dove si usa anche il dito
{ // coordinate del gioco anche quando la tela e' ingrandita
 const tela=document.getElementById('canvas'),dove=e=>{const r=tela.getBoundingClientRect();puntatore.x=(e.clientX-r.left)/r.width*800;puntatore.y=(e.clientY-r.top)/r.height*600;puntatore.mosso=true};
 tela.addEventListener('pointerdown',e=>{if(!playing||paused||!manoLibera())return;e.preventDefault();dove(e);puntatore.giu=true;puntatore.premuto=true;try{tela.setPointerCapture(e.pointerId)}catch{}});
 tela.addEventListener('pointermove',e=>{if(manoLibera())dove(e)});
 for(const n of['pointerup','pointercancel'])tela.addEventListener(n,e=>{if(!puntatore.giu)return;dove(e);puntatore.giu=false;puntatore.lasciato=true})
}
const gira2=(x,y,a)=>[x*Math.cos(a*RAD)-y*Math.sin(a*RAD),x*Math.sin(a*RAD)+y*Math.cos(a*RAD)];
let ponteggio,jonnyAlto;
function preparaPonteggio(){ // il pontile visto dall'alto, disegnato una volta
 ponteggio=blank(267,84);const c=ponteggio.getContext('2d');
 const tinte=['#8a5a34','#7c4f2e','#966339','#83552f'];
 for(let i=0;i<14;i++){
  const x=i*20-6;c.fillStyle=tinte[i%4];c.fillRect(x,0,19,84);c.fillStyle='#b27a48';c.fillRect(x,0,19,1);c.fillRect(x,0,1,84);c.fillStyle='#4a2a1c';c.fillRect(x+19,0,1,84);
  for(let j=0;j<5;j++){c.fillStyle=j%2?'#6c4226':'#a06c40';c.fillRect(int(x+3+caso(i*7+j)*12),int(caso(i*5+j+3)*70),1,int(6+caso(i+j)*22))}
  c.fillStyle='#2c1820';for(const y of[5,78])c.fillRect(x+9,y,2,2)
 }
 c.fillStyle='#5a3422';c.fillRect(0,0,267,3);c.fillStyle='#d09a5c';c.fillRect(0,0,267,1);c.fillStyle='#26122c';c.fillRect(0,3,267,1);
 for(const x of[24,243]){c.fillStyle='#26122c';c.beginPath();c.arc(x,8,7,0,7);c.fill();c.fillStyle='#a8713f';c.beginPath();c.arc(x,8,6,0,7);c.fill();c.fillStyle='#cf9a60';c.beginPath();c.arc(x-1,7,3,0,7);c.fill()}
 jonnyAlto=blank(34,30);const j=jonnyAlto.getContext('2d'); // cappello, spalle e zaino dall'alto
 const palla=(t,x,y,a,b)=>{j.fillStyle=t;for(let v=-b;v<=b;v++){const l=Math.round(a*Math.sqrt(max(0,1-(v/(b+.3))**2)));j.fillRect(x-l,y+v,2*l+1,1)}};
 j.fillStyle='#26122c';j.fillRect(9,19,16,10);j.fillStyle='#8a5230';j.fillRect(10,20,14,8);j.fillStyle='#b87840';j.fillRect(10,20,14,2);j.fillStyle='#5a3020';j.fillRect(13,23,8,1);
 palla('#26122c',16,15,16,6);palla('#f4efe2',16,15,15,5);palla('#cfc6d8',16,18,13,2);
 palla('#26122c',16,12,13,11);palla('#9a5a2e',16,12,12,10);palla('#c27c3e',16,11,11,8);palla('#7a4024',16,12,8,7);palla('#b87038',16,11,7,6);palla('#dc9a54',15,10,4,3);
 j.fillStyle='#7a4024';j.fillRect(15,7,3,8)
}
const PELLE_J='#f0b083';
function braccioAlto(ctx,x,y,mx,my){ // braccio a quadretti: manica bianca, poi pelle e mano
 const n=max(2,Math.ceil(Math.hypot(mx-x,my-y)/4));
 for(const [t,l] of[['#26122c',16],[null,10]])for(let i=0;i<=n;i++){const u=i/n,px=tra(x,mx,u),py=tra(y,my,u);ctx.fillStyle=t??(u<.38?'#f4efe2':PELLE_J);ctx.fillRect(Math.round((px-l/2)/3)*3,Math.round((py-l/2)/3)*3,l,l)}
 ctx.fillStyle='#26122c';ctx.fillRect(int(mx-10),int(my-10),20,20);ctx.fillStyle=PELLE_J;ctx.fillRect(int(mx-7),int(my-7),14,14);ctx.fillStyle='#ffd0a4';ctx.fillRect(int(mx-7),int(my-7),14,4)
}
function acquaAlto(ctx,t,livello){ // fiume dall'alto: chiazze di luce che scorrono, piranha che girano
 ctx.fillStyle='#1d5f6e';ctx.fillRect(0,0,800,360);
 for(let i=0;i<70;i++){const v=t*(14+18*caso(i))/1000,x=mod(caso(i*3)*900-v*3,900)-50,y=caso(i*7)*350,l=18+46*caso(i+4);ctx.globalAlpha=.16+.14*Math.sin(t/700+i);ctx.fillStyle=i%3?'#2f8a90':'#134754';ctx.fillRect(int(x),int(y),int(l),3+i%3*2)}
 for(let i=0;i<40;i++){const u=(t/2200+caso(i))%1,giro=Math.floor(t/2200+caso(i));ctx.globalAlpha=.55*Math.sin(u*Math.PI);ctx.fillStyle='#bff3ea';ctx.fillRect(int(caso(i*5+giro)*800-u*20),int(caso(i*11+giro)*346),int(8+14*caso(i)),2)}
 ctx.globalAlpha=1;
 const n=2+Math.round(livello*4);
 for(let i=0;i<n;i++){ // il branco si stringe col passare del tempo
  const a=t/(1500+i*160)*(i%2?-1:1)+i*2.1,r=1.12-.1*livello,x=400+Math.cos(a)*395*r,y=212+Math.sin(a)*150*r,d=(i%2?-1:1),vx=-Math.sin(a)*395*d,vy=Math.cos(a)*150*d,g=Math.atan2(vy,vx),c=Math.sin(t/70+i);
  ctx.save();ctx.translate(x,y);ctx.rotate(g);ctx.fillStyle='rgba(4,22,32,.62)';ctx.beginPath();ctx.ellipse(0,0,27,11,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-42,-10+7*c);ctx.lineTo(-42,10+7*c);ctx.fill();
  ctx.fillRect(-2,-17,9,34);ctx.globalCompositeOperation='lighter';alone(ctx,17,-6,8,'255,60,30',.75);alone(ctx,17,6,8,'255,60,30',.75);ctx.restore()
 }
}
function nuovoCantiere(){
 const forme=random.sample([0,1,2,3],4),storte=()=>random.choice([0,45,90,135,180,225,270,315]);
 const falle=forme.slice(0,2).map((f,i)=>({f,x:(i?1:-1)*random.randint(76,86),y:random.randint(-8,8),a:random.choice([0,45,135,180,225,315]),chiusa:false}));
 const assi=random.sample([0,1,2,3],4).map((f,i)=>({f,cx:112+i*192,x:112+i*192,y:BANCO_Y,a:storte(),posto:null}));
 for(const a of assi)if(falle.some(q=>q.f===a.f&&q.a===a.a))a.a=mod(a.a+random.choice([90,135,180]),360);
 const pioli=[];falle.forEach((q,i)=>{for(const [x,y] of i?[[-58,-46],[58,46],[58,-46],[-58,46]]:[[-58,46],[58,-46],[-58,-46],[58,46]])pioli.push([q.x+x,q.y*.3+y])});
 const buchi=[];falle.forEach(q=>{for(let i=0;i<6;i++){const a=i*60+15,[x,y]=gira2(Math.cos(a*RAD)*66,Math.sin(a*RAD)*34,q.a);buchi.push({x:q.x+x,y:max(-70,min(70,q.y+y)),fatto:0})}});
 for(const x of[-222,-192,192,222])buchi.push({x:x+random.randint(-6,6),y:random.randint(-32,-4),fatto:0,foro:true});
 return{fase:0,da:due,faseDa:due,falle,assi,pioli,legati:0,buchi,pagaia:{x:400,y:BANCO_Y,messa:false},presa:null,mano:[400,440],corpo:[400,530],errore:-1e9,testo:null,fatti:{}}
}
function voto(c){ // da 0 a 1
 return .15*c.falle.filter(f=>f.chiusa).length+.25*c.legati/c.pioli.length+.3*c.buchi.filter(b=>b.fatto).length/c.buchi.length+(c.pagaia.messa?.15:0)
}
function dirlo(c,testo,ok){c.testo={testo,da:due,ok};if(!ok)c.errore=due}
const libere=c=>c.assi.filter(a=>a.posto==null),vicina=(lista,x,y)=>lista.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
function prendi(c,x,y){
 if(c.fase===0){
  const a=vicina(libere(c),x,y);
  if(a&&Math.hypot(a.x-x,(a.y-y)*1.2)<82){c.presa={p:a,dx:a.x-x,dy:a.y-y,x,y,da:due};a.torna=0;suono('legno_prendi',.35)}
 }else if(c.fase===3&&Math.hypot((c.pagaia.x-x)*.5,c.pagaia.y-y)<62){c.presa={p:c.pagaia,dx:c.pagaia.x-x,dy:c.pagaia.y-y,x,y,da:due};c.pagaia.torna=0;suono('legno_prendi',.35)}
}
function giraAsse(c,a){if(a&&c.fase===0&&a.posto==null){a.a=mod(a.a+45,360);a.giro=due;suono('legno_gira',.35)}}
// La falla sotto un'asse, e se forma e verso sono quelli giusti.
function sottoAsse(c,a){
 const lx=a.x-SCAFO[0],ly=a.y-SCAFO[1],q=vicina(c.falle.filter(f=>!f.chiusa),lx,ly);
 return q&&Math.hypot(q.x-lx,q.y-ly)<=58?q:null
}
const allineata=(c,a)=>{const q=sottoAsse(c,a);return!!q&&q.f===a.f&&q.a===a.a};
const pagaiaPronta=c=>abs(c.pagaia.x-SCAFO[0])<170&&abs(c.pagaia.y-SCAFO[1])<75;
function lascia(c){ // il pezzo resta dove serve, altrimenti torna al suo posto sul pontile
 const p=c.presa?.p;if(!p)return;c.presa=null;
 if(c.fase===3){if(pagaiaPronta(c)){[p.x,p.y]=SCAFO;suono('legno_prendi',.45)}else p.torna=due;return}
 const q=sottoAsse(c,p),occupata=q&&c.assi.some(a=>a!==p&&a.posto==null&&!a.torna&&sottoAsse(c,a)===q);
 if(!q||occupata){p.torna=due;return}
 if(q.f!==p.f){p.torna=due;p.no=due;suono('legno_no',.5);dirlo(c,'WRONG SHAPE!');return}
 p.x=SCAFO[0]+q.x;p.y=SCAFO[1]+q.y;suono('legno_prendi',.45)
}
function appoggiata(c,x,y){return vicina(c.assi.filter(a=>a.posto==null&&!a.torna&&sottoAsse(c,a)),x,y)}
function fissa(g,c,x,y){
 if(c.fase===3){
  if(c.presa)lascia(c);if(!pagaiaPronta(c)||c.pagaia.torna)return;
  c.pagaia.messa=true;suono('legno_incastro',.6);schegge(g,SCAFO[0],SCAFO[1],16,['#fff3b0','#ffd84a'],4);return
 }
 if(c.fase!==0)return;
 if(c.presa&&sottoAsse(c,c.presa.p))lascia(c);
 const p=appoggiata(c,x,y);
 if(!p){if(!c.presa){suono('legno_no',.3);dirlo(c,'LAY A PLANK FIRST!')}return}
 if(!allineata(c,p)){p.no=due;suono('legno_no',.5);dirlo(c,'TURN IT!');return}
 const q=sottoAsse(c,p);
 q.chiusa=true;p.posto=c.falle.indexOf(q);p.messo=due;suono('legno_incastro',.7);scuoti(g,3,140);schegge(g,SCAFO[0]+q.x,SCAFO[1]+q.y,20,['#fff3b0','#ffd84a','#c98a4a'],4.6);dirlo(c,'PERFECT FIT!',true)
}
function lavora(g,c,dt){ // legge mano e tasti
 const tasti=(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0),su=(g.keys.ArrowDown?1:0)-(g.keys.ArrowUp?1:0);
 if(tasti||su){c.tastiera=true;c.rapida=min(9,(c.rapida??4)+.25);puntatore.x=max(20,min(780,puntatore.x+tasti*c.rapida));puntatore.y=max(80,min(580,puntatore.y+su*c.rapida))}else c.rapida=4;
 if(puntatore.mosso){c.tastiera=false;puntatore.mosso=false}
 const x=puntatore.x,y=puntatore.y,premi=tap.Space,tiene=puntatore.giu||keys.Space;
 const suS=c.tasto&&Math.hypot(c.tasto[0]-x,c.tasto[1]-y)<34; // il tasto S disegnato si puo' anche toccare
 if(puntatore.premuto){if(suS)fissa(g,c,x,y);else{if(c.presa)lascia(c);prendi(c,x,y);if(c.presa)c.presa.dito=true}}
 else if(premi){if(c.presa)lascia(c);else prendi(c,x,y)}
 if(tap.KeyA)giraAsse(c,c.presa?.p??appoggiata(c,x,y)??vicina(libere(c),x,y));
 if(tap.KeyS)fissa(g,c,x,y);
 if(c.presa){
  const s=c.presa;s.p.x=x+s.dx;s.p.y=y+s.dy;s.strada=max(s.strada??0,Math.hypot(x-s.x,y-s.y));
  if(puntatore.lasciato&&s.dito){if(s.strada<9&&due-s.da<320&&c.fase===0){c.presa=null;giraAsse(c,s.p)}else lascia(c)}
 }
 puntatore.premuto=puntatore.lasciato=false;
 const lx=x-SCAFO[0],ly=y-SCAFO[1];
 if(tiene&&c.fase===1&&c.legati<c.pioli.length){const [px,py]=c.pioli[c.legati];if(Math.hypot(px-lx,py-ly)<27){c.legati++;c.nodo=due;suono('corda',.5);schegge(g,SCAFO[0]+px,SCAFO[1]+py,7,['#fff3b0','#e8c98a'],2.6)}}
 if(tiene&&c.fase===2)for(const b of c.buchi)if(!b.fatto&&Math.hypot(b.x-lx,b.y-ly)<27){b.fatto=due;suono('resina',.45,90);schegge(g,SCAFO[0]+b.x,SCAFO[1]+b.y,6,['#ffcf5a','#ff9a2a'],2.2)}
 for(const p of[...c.assi,c.pagaia])if(p.torna&&c.presa?.p!==p){const mx=p.cx??400;p.x+=(mx-p.x)*.22;p.y+=(BANCO_Y-p.y)*.22;if(abs(p.x-mx)<2&&abs(p.y-BANCO_Y)<2){p.x=mx;p.y=BANCO_Y;p.torna=0}}
 const finita=[c.falle.every(f=>f.chiusa),c.legati>=c.pioli.length,c.buchi.every(b=>b.fatto),c.pagaia.messa][c.fase];
 if(finita){c.pausa??=due;if(due-c.pausa>520){c.pausa=null;c.fase++;c.faseDa=due;c.presa=null;suono(c.fase<4?'pezzo':'vittoria',.45)}}
}
function disegnaCantiere(g,c,resta){
 const ctx=g.screen.ctx,t=due-c.da,livello=1-resta/CANTIERE_MS,fuori=c.uscita?fascia01(due-c.uscita,900,2100):0;
 const cx=SCAFO[0]+3*Math.sin(t/900)+fuori*760,cy=SCAFO[1]+3*Math.sin(t/640),urto=due-(c.botta??-1e9)<420?Math.sin((due-c.botta)/26)*3*(1-(due-c.botta)/420):0;
 ctx.imageSmoothingEnabled=false;acquaAlto(ctx,t,livello);
 for(let i=0;i<4;i++){const u=(t/2600+i/4)%1;ctx.globalAlpha=.32*(1-u);ctx.strokeStyle='#dffcf4';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy,330+34*u,98+30*u,0,0,7);ctx.stroke()}ctx.globalAlpha=1;
 ctx.fillStyle='rgba(3,20,28,.45)';ctx.beginPath();ctx.ellipse(cx+8,cy+16,322,94,0,0,7);ctx.fill();
 // --- scafo e tutto quello che ci sta sopra
 ctx.save();ctx.translate(cx,cy+urto);ctx.rotate(.5*Math.sin(t/1100)*RAD);
 ctx.drawImage(images['canoa_alto.png'].img,-330,-104,660,208);
 c.falle.forEach((f,i)=>{
  if(f.chiusa)return;
  pezzoCanoa(ctx,'falla'+f.f,f.x,f.y,f.a);
  const giusto=c.assi.some(a=>a.posto==null&&!a.torna&&allineata(c,a)&&sottoAsse(c,a)===f);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,f.x,f.y,86,giusto?'120,255,120':'90,220,255',(giusto?.6:.2)+.12*Math.sin(t/180+i*2));ctx.restore();
  for(let j=0;j<6;j++){const u=(t/900+j/6+i*.4)%1;ctx.globalAlpha=1-u;ctx.fillStyle='#cdf6ff';ctx.fillRect(int(f.x-34+caso(j+i*7)*68),int(f.y+16-26*u),4,4)}ctx.globalAlpha=1
 });
 for(const a of c.assi)if(a.posto!=null){const f=c.falle[a.posto],q=min(1,(due-a.messo)/160);pezzoCanoa(ctx,'asse'+a.f,f.x,f.y,f.a,1.12-.12*q);if(due-a.messo<140){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,f.x,f.y,110,'255,240,180',.8);ctx.restore()}}
 if(c.fase>=1){ // pioli e corda
  const punti=c.pioli.slice(0,c.legati).map(p=>p),tira=c.fase===1&&c.legati>0&&c.legati<c.pioli.length&&(puntatore.giu||keys.Space)?[...punti,[puntatore.x-cx,puntatore.y-cy]]:punti;
  for(const [tinta,l] of[['#26122c',10],['#c99a5a',7],['#f0d49a',3]]){ctx.strokeStyle=tinta;ctx.lineWidth=l;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();tira.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
  ctx.lineJoin='miter';ctx.lineCap='butt';
  c.pioli.forEach(([x,y],i)=>{
   const ora=c.fase===1&&i===c.legati,k=ora?1+.18*Math.sin(t/110):1;if(ora){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,40,'255,226,90',.75);ctx.restore()}
   ctx.fillStyle='#26122c';ctx.beginPath();ctx.arc(x,y,10*k,0,7);ctx.fill();ctx.fillStyle=ora?'#ffe45c':i<c.legati?'#f0d49a':'#8a5a34';ctx.beginPath();ctx.arc(x,y,7*k,0,7);ctx.fill();
   if(ora){const s=scritta(String(i+1),2,'#5a2a12','#26122c','#fff3b0');ctx.drawImage(s,int(x-s.width/2)+1,int(y-s.height/2))}
  })
 }
 if(c.fase>=2)for(const b of c.buchi){
  if(b.fatto){const q=min(1,(due-b.fatto)/180),r=b.foro?13:15;ctx.fillStyle='#7a3410';ctx.beginPath();ctx.ellipse(b.x,b.y,r*q+2,(r-4)*q+2,0,0,7);ctx.fill();ctx.fillStyle='#f2952a';ctx.beginPath();ctx.ellipse(b.x,b.y,r*q,(r-4)*q,0,0,7);ctx.fill();ctx.fillStyle='#ffe08a';ctx.fillRect(int(b.x-6),int(b.y-5),6,3)}
  else{ctx.fillStyle='#10303a';ctx.beginPath();ctx.ellipse(b.x,b.y,7,5,0,0,7);ctx.fill();for(let j=0;j<3;j++){const u=(t/520+j/3+b.x)%1;ctx.globalAlpha=1-u;ctx.fillStyle='#cdf6ff';ctx.fillRect(int(b.x-2+6*Math.sin(j*3+b.x)*u),int(b.y-20*u),4,5)}ctx.globalAlpha=1;if(c.fase===2){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,b.x,b.y,24,'90,220,255',.5+.2*Math.sin(t/150+b.x));ctx.restore()}}
 }
 // acqua che entra: sale nello scafo finche' le falle sono aperte
 const dentro=min(.62,livello*.75)*(1-.7*voto(c));
 if(dentro>.02){ctx.save();ctx.beginPath();ctx.ellipse(0,0,292,72,0,0,7);ctx.clip();ctx.globalAlpha=dentro;ctx.fillStyle='#2a93a6';ctx.fillRect(-300,-80,600,160);ctx.globalAlpha=dentro*.9;ctx.fillStyle='#c8f6f2';for(let i=0;i<20;i++){ctx.fillRect(int(-270+caso(i)*520+12*Math.sin(t/500+i)),int(-64+caso(i+7)*128),int(16+22*caso(i+3)),2)}ctx.restore()}
 if(c.fase===3&&!c.pagaia.messa){ctx.globalAlpha=.35+.2*Math.sin(t/160);pezzoCanoa(ctx,'pagaia',0,0,0,1.15);ctx.globalAlpha=1}
 if(c.pagaia.messa)pezzoCanoa(ctx,'pagaia',0,0,-6,1.15);
 ctx.restore();
 // --- pontile, Jonny e pezzi
 ctx.drawImage(ponteggio,0,350,801,252);
 ctx.fillStyle='rgba(20,8,20,.28)';ctx.fillRect(0,388,800,168);
 const s=c.presa,posata=c.fase===0&&!s?appoggiata(c,puntatore.x,puntatore.y):null,ferma=c.fase===3&&!s&&pagaiaPronta(c)&&!c.pagaia.torna&&!c.pagaia.messa;
 const mx=s?s.p.x:posata&&!c.tastiera?posata.x:puntatore.x,my=s?s.p.y:posata&&!c.tastiera?posata.y:puntatore.y;
 // Jonny cammina vicino al pezzo: le braccia restano corte.
 const largo=s?.p.f==null&&s?66:s||posata?82:54,arrivo=c.uscita?[400,530]:[max(60,min(740,mx)),max(120,min(566,my+largo))],prima=c.corpo[0]+c.corpo[1];
 c.corpo=[tra(c.corpo[0],arrivo[0],.28),tra(c.corpo[1],arrivo[1],.28)];c.passi=(c.passi??0)+min(1,abs(c.corpo[0]+c.corpo[1]-prima)/9);
 const asse=(a,k)=>{const no=due-(a.no??-1e9)<420?Math.sin(due/18)*6:0,q=min(1,(due-(a.giro??-1e9))/120);pezzoCanoa(ctx,'asse'+a.f,a.x+no,a.y,a.a-45*(1-q),k)};
 const ombra=(x,y,w,h,a,k)=>{ctx.globalAlpha=k;ctx.fillStyle='#120a14';ctx.beginPath();ctx.ellipse(x,y,w,h,a*RAD,0,7);ctx.fill();ctx.globalAlpha=1};
 if(c.fase===0)for(const a of c.assi)if(a.posto==null&&a!==s?.p){ombra(a.x+5,a.y+8,66,34,a.a,.35);asse(a,1.02)}
 if(c.fase===1)for(const x of[120,680])pezzoCanoa(ctx,'corda',x,BANCO_Y,0,1.5);
 if(c.fase===2)for(const x of[120,680])pezzoCanoa(ctx,'resina',x,BANCO_Y,0,1.5);
 if(c.fase===3&&!c.pagaia.messa&&!s)pezzoCanoa(ctx,'pagaia',c.pagaia.x,c.pagaia.y,-4,1.3);
 if(s){if(s.p.f==null){ombra(s.p.x+10,s.p.y+16,120,16,0,.3);pezzoCanoa(ctx,'pagaia',s.p.x,s.p.y,-4,1.3)}else{ombra(s.p.x+10,s.p.y+16,68,36,s.p.a,.3);asse(s.p,1.06)}}
 const jx=c.corpo[0],jy=c.corpo[1]+1.5*Math.sin(t/300),passo=5*Math.sin(c.passi*1.4);
 ombra(jx+4,jy+10,40,26,0,.3);
 for(const l of[-1,1]){ // spalla, poi la mano: mai piu' lontana di 46 punti
  const sx=jx+l*32,sy=jy+2,ax=mx+l*(s||posata?26:9),ay=my+(s||posata?30:8),d=Math.hypot(ax-sx,ay-sy)||1,k=min(1,46/d);
  if(c.uscita)braccioAlto(ctx,sx,sy,sx+l*8,sy-34);else braccioAlto(ctx,sx,sy,sx+(ax-sx)*k,sy+(ay-sy)*k)
 }
 ctx.save();ctx.translate(jx,jy);ctx.rotate(passo*RAD);ctx.drawImage(jonnyAlto,-51,-45,102,90);ctx.restore();
 if(c.fase===1)pezzoCanoa(ctx,'corda',mx,my-4,0,.62);
 if(c.fase===2)pezzoCanoa(ctx,'resina',mx+12,my-8,14,.72);
 // S compare solo quando il pezzo e' allineato (sopra il pezzo, lontano da Jonny)
 const pronta=!c.uscita&&(ferma?[SCAFO[0],SCAFO[1]-78]:c.fase===0&&(s&&allineata(c,s.p)?[s.p.x,s.p.y-92]:posata&&allineata(c,posata)?[posata.x,posata.y-92]:null));c.tasto=pronta||null;
 if(pronta)tastoLettera(ctx,'S',int(pronta[0]),int(max(130,pronta[1])),Math.floor(due/260)%2);
 else if(!c.uscita&&posata&&due-(posata.giro??-1e9)>500)tastoLettera(ctx,'A',int(posata.x),int(max(130,posata.y-92)),Math.floor(due/260)%2);
 if(c.tasto)c.tasto[1]=max(130,c.tasto[1]);
 if(c.tastiera){ctx.strokeStyle='#ffe45c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(puntatore.x,puntatore.y,17+2*Math.sin(t/120),0,7);ctx.stroke()}
 // --- testata: fasi e acqua che sale
 ctx.fillStyle='rgba(14,6,16,.78)';ctx.fillRect(0,0,800,66);ctx.fillStyle='#c98a2e';ctx.fillRect(0,64,800,2);
 FASI_CANOA.forEach(([nome],i)=>{
  const x=8+i*136,ora=i===c.fase,fatta=i<c.fase;cornice(ctx,x+4,12,38,38);if(ora||fatta){ctx.fillStyle=fatta?'#3f7a3a':'#8a5a1e';ctx.fillRect(x+4,12,38,38)}
  ctx.globalAlpha=ora||fatta?1:.35;iconaPezzo(ctx,['asse_a','corda','resina','pagaia'][i],x+23,31);const w=scritta(nome,ora?2:1.5,ora?'#ffffff':'#d8c8a0',ora?'#ffe45c':'#b89b6c');ctx.drawImage(w,x+48,int(31-w.height/2));ctx.globalAlpha=1
 });
 const poco=resta<12000,k=max(0,resta/CANTIERE_MS);cornice(ctx,572,24,138,16);ctx.fillStyle=poco&&Math.floor(due/180)%2?'#ffffff':poco?'#ef3524':'#38b6e6';ctx.fillRect(572,24,138*k,16);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(572,24,138*k,5);
 const sec=scritta(String(Math.ceil(max(0,resta)/1000)),3,poco?'#ff9a7a':'#fff3b0',poco?'#ef3524':'#f2a51f');ctx.drawImage(sec,726,18);
 if(!c.uscita&&c.fase<4){
  const aiuto=pronta?'IT FITS! PRESS S TO FIX IT':posata?(c.tastiera?'A: TURN IT':'A OR TAP: TURN IT'):c.tastiera&&c.fase===0?'SPACE: GRAB / DROP   A: TURN':c.tastiera&&c.fase<3?'HOLD SPACE AND MOVE WITH THE ARROWS':c.tastiera?'SPACE: GRAB / DROP':FASI_CANOA[c.fase][1],w=scritta(aiuto,2);
  ctx.fillStyle='rgba(14,6,16,.7)';ctx.fillRect(int(400-w.width/2-12),72,w.width+24,w.height+8);ctx.drawImage(w,int(400-w.width/2),76)
 }
 if(c.testo&&due-c.testo.da<900){const u=(due-c.testo.da)/900,w=scritta(c.testo.testo,4,c.testo.ok?'#e8ffb0':'#ffd0b0',c.testo.ok?'#5fd12f':'#ef3524');ctx.globalAlpha=min(1,(1-u)*3);ctx.drawImage(w,int(400-w.width/2+(c.testo.ok?0:Math.sin(due/20)*5*(1-u))),int(330-20*u));ctx.globalAlpha=1}
 disegnaSchegge(g)
}
// Da disegnaSchegge arriva anche la segatura; qui si gioca finche' tutto e' montato o l'acqua sale.
function* cantiere(g){
 if(!ponteggio)preparaPonteggio();
 const c=g.cantiere=nuovoCantiere(),ctx=g.screen.ctx;g.schegge=[];g.scossa=null;spostaTela(0,0);Object.assign(puntatore,{x:400,y:440,giu:false,premuto:false,lasciato:false,mosso:false});clearKeys();
 let resta=CANTIERE_MS,prossima=due+15000,scritto=null;
 while(true){
  g.keys={...keys,...tap};
  if(!c.uscita){
   resta-=1000/60;lavora(g,c);
   if(due>prossima){prossima=due+random.randint(9000,13000);c.botta=due;scuoti(g,4,260);suono('urto_scafo',.5)} // un piranha da' una testata
   if(resta<12000&&cambiato(c,'tic',Math.ceil(resta/1000)))suono('legno_no',.18);
   if(c.fase>=4||resta<=0){
    c.presa=null;c.uscita=due;const q=c.voto=c.fase>=4?1:voto(c),bonus=Math.round(q*200)+(c.fase>=4?Math.round(resta/1000)*10:0);g.score+=bonus;c.bonus=bonus;
    if(c.fase<4)suono('acqua_tuffo',.5);scritto=c.fase>=4?'SHIPSHAPE!':q>.6?'IT WILL FLOAT...':'IT LEAKS! HURRY!'
   }
  }
  disegnaCantiere(g,c,resta);
  if(c.uscita){
   const t=due-c.uscita,s=scritta(scritto,6,c.voto>.9?'#e8ffb0':'#ffd0b0',c.voto>.9?'#5fd12f':'#ef7a24'),k=t<220?1.5-.5*t/220:1;
   ctx.drawImage(s,int(400-s.width*k/2),int(150-s.height*k/2),s.width*k,s.height*k);
   for(let i=0;i<3;i++){const acceso=c.voto>[.3,.6,.95][i],q=fascia01(t,300+i*220,460+i*220);if(q>0){ctx.globalAlpha=acceso?1:.3;stellona(ctx,330+i*70,232,26*q*(acceso?1:.8),acceso);ctx.globalAlpha=1}}
   const b=scritta('+'+c.bonus,4);if(t>900)ctx.drawImage(b,int(400-b.width/2),278);
   if(t<1200)puntatore.premuto=false; // l'ultimo tocco del montaggio non vale
   else if(!c.via){ // si torna al molo solo con Enter, o toccando lo schermo
    chiamaEnter=due;
    if(due%900<620){const s=scritta('PRESS ENTER',4,'#ffffff','#ffd84a');ctx.drawImage(s,int(400-s.width/2),320)}
    if(tap.Enter||puntatore.premuto){c.via=due;suono('presa',.4)}
   }
   const n=c.via?fascia01(due-c.via,0,400):0;if(n){ctx.fillStyle='rgba(0,0,0,'+n+')';ctx.fillRect(0,0,800,600)}
   if(c.via&&due-c.via>430)break
  }
  applicaScossa(g);yield 1000/60
 }
 g.cantiere=null;g.scossa=null;spostaTela(0,0);clearKeys();g.keys={};
 g.canoa.qualita=c.voto;g.canoa.riparata=true;if(g.fiume){g.fiume.pronta=0;g.fiume.sale=0;g.fiume.torna=due}
 g.jonny_x=300;yield 60
}
function stellona(ctx,x,y,r,piena){
 for(const [k,t] of[[1.25,'#26122c'],[1,piena?'#ffd84a':'#6a5a6a'],[.55,piena?'#fff3b0':'#8a7a8a']]){ctx.fillStyle=t;ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=r*k*(i%2?.48:1);ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.fill()}
}
