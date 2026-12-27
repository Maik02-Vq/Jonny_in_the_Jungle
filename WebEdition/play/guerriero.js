'use strict';
// ---- Guerriero alato: scena 17 ----------------------------------------------------
// Lo stesso della vignetta sul ponte (teschio, manto di foglie, lancia), appeso a un
// deltaplano fatto con una grande foglia. I pezzi (guerriero_dati.js) guardano a sinistra.
const POSA_G={busto:0,testa:0,lancia:0,passo:0,manto:0,ala:0,batte:0,apre:0,raccolte:0,giu:0}; // raccolte: gambe piegate all'indietro
const miscelaG=(a,b,u)=>{const c={};for(const k in POSA_G)c[k]=tra(a[k]??0,b[k]??0,u);return c};
const PIANO_G=422,ANCA_G=-78; // suolo del ponte; altezza dell'anca rispetto ai piedi
function pezzoAlato(ctx,nome,X,Y,a=0,sx=1,sy=1,storto=0){
 const [x,y,w,h,px,py]=GUERRIERO[nome];
 ctx.save();ctx.translate(X,Y);ctx.rotate(a*RAD);ctx.transform(sx,0,storto,sy,0,0);
 ctx.drawImage(images['guerriero_pezzi.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
const alPosto=(ctx,nome,a=0,sx=1,sy=1,storto=0)=>pezzoAlato(ctx,nome,GUERRIERO[nome][6],GUERRIERO[nome][7],a,sx,sy,storto);
// La foglia-ala: x,y = punto dove si aggancia chi la porta; rotta = si piega in due.
function disegnaAlaFoglia(ctx,x,y,{a=0,batte=0,k=1,rotta=0,rovescio=0,montante=true}={}){
 ctx.save();ctx.translate(x,y);ctx.rotate(a*RAD);ctx.scale(k,k);
 const freme=1.2*Math.sin(due/90);
 if(montante){ // due canne legate a triangolo, con la sbarra da stringere
  ctx.lineCap='round';
  for(const [larga,tinta] of[[7,'#2a170c'],[4,'#9a6a34']]){ctx.strokeStyle=tinta;ctx.lineWidth=larga;ctx.beginPath();ctx.moveTo(-26,2);ctx.lineTo(2,-58);ctx.lineTo(28,2);ctx.stroke();ctx.beginPath();ctx.moveTo(-34,2);ctx.lineTo(36,2);ctx.stroke()}
  ctx.fillStyle='#e8cf8a';ctx.fillRect(-3,-60,10,6);ctx.fillRect(-29,-1,6,6);ctx.fillRect(25,-1,6,6)
 }
 pezzoAlato(ctx,'ala_d',2,-62,batte*.8+freme+rotta*46,1,1-.12*abs(batte)/20);
 pezzoAlato(ctx,'ala_s',2,-62,-batte*.8-freme-rotta*30,1,1-.12*abs(batte)/20);
 ctx.restore()
}
// x,y = punto fra i piedi quando e' in piedi; dir=-1 guarda a sinistra. giro = tutto il corpo attorno all'anca.
function disegnaAlato(ctx,x,y,dir,posa={},k=1){
 const p={...POSA_G,...posa},t=due,vento=raffica(x)+.4*Math.sin(t/110);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(int(x),int(y+p.giu));ctx.scale(-dir*k,k);
 ctx.translate(0,ANCA_G);ctx.rotate(p.busto*RAD);ctx.translate(0,-ANCA_G);
 if(p.ala>0){ // sopra la testa quando vola, chiusa sulla schiena quando e' a terra
  ctx.save();ctx.translate(-2,-150);ctx.rotate(-p.busto*RAD);
  disegnaAlaFoglia(ctx,0,0,{a:p.apre,batte:p.batte,k:p.ala});ctx.restore()
 }
 alPosto(ctx,'penne',4*vento);
 ctx.save();ctx.translate(0,ANCA_G);ctx.rotate(p.raccolte*RAD);ctx.translate(0,-ANCA_G);
 alPosto(ctx,'gambe',0,1,1,.05*p.passo);ctx.restore();
 alPosto(ctx,'manto',.8*vento+p.manto,1,1+.012*Math.sin(t/380),-.045*vento);
 alPosto(ctx,'testa',p.testa+1.5*Math.sin(t/520));
 if(!p.senza){ // braci negli occhi del teschio
  const c=GUERRIERO.testa;ctx.save();ctx.translate(c[6],c[7]);ctx.rotate(p.testa*RAD);ctx.globalCompositeOperation='lighter';
  const f=.55+.3*Math.sin(t/120)+(p.furia||0)*.4;alone(ctx,-19,-22,9,'255,120,40',f);alone(ctx,-8,-21,9,'255,120,40',f);ctx.restore()
 }
 alPosto(ctx,'lancia',p.lancia);
 ctx.restore()
}

// In picchiata: figura a parte (guerriero_volo.py), quattro fotogrammi con foglie e ala che fremono.
// x,y = centro del corpo; muso = gradi sotto l'orizzonte.
function disegnaVoloAlato(ctx,x,y,dir,muso,k=1,alfa=1){
 const [X,Y,w,h,px,py]=GUERRIERO.volo,f=Math.floor(due/48)%4;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha*=alfa;
 ctx.translate(int(x),int(y));ctx.scale(-dir*k,k);ctx.rotate(-muso*RAD);
 ctx.drawImage(images['guerriero_pezzi.png'].img,X+f%2*w,Y+(f>>1)*h,w,h,-px,-py,w,h);
 if(alfa===1){ctx.globalCompositeOperation='lighter';const l=.6+.35*Math.sin(due/60);alone(ctx,-83,4,10,'255,120,40',l);alone(ctx,-74,4,11,'255,120,40',l)}
 ctx.restore()
}
// Schianto: piomba in verticale con la lancia a due mani fra le gambe e resta a cavallo dell'asta,
// prima stordito, poi la strattona. x,y = punta della lancia. n: 0-1 cade, 2 urto, 3 stordito, 4-5 tira.
const OCCHI_S=[[-17,-182,-6,-181],[-17,-182,-6,-181],[-18,-105,-7,-101],[-17,-115,-6,-112],[-15,-126,-4,-124],[-18,-111,-7,-107]];
const figuraSchianto=t=>t<150?2:t<750?3:Math.floor(t/130)%2?4:5;
function disegnaSchianto(ctx,x,y,dir,t,n=figuraSchianto(t),alfa=1){
 const [X,Y,w,h,px,py]=GUERRIERO.schianto,k=n===2?.9+.1*fascia01(t,0,150):n<2?1.04:1; // allungato in caduta, schiacciato nell'urto
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha*=alfa;
 ctx.translate(int(x+(n===3&&t<520?2*Math.sin(t/14)*(1-t/520):0)),int(y));ctx.scale(-dir,k);
 ctx.drawImage(images['guerriero_pezzi.png'].img,X+n%3*w,Y+int(n/3)*h,w,h,-px,-py,w,h);
 if(alfa===1){
  ctx.globalCompositeOperation='lighter';
  const l=n===3?.25+.25*(Math.sin(t/37)>0):.6+.35*Math.sin(due/60),[a,b,e,f]=OCCHI_S[n]; // occhi che sfarfallano, poi si riaccendono
  alone(ctx,a,b,10,'255,120,40',l);alone(ctx,e,f,11,'255,120,40',l)
 }
 ctx.restore()
}
function crepeSchianto(ctx,x,y,forza){ // assi spaccate attorno alla lancia
 if(forza<=0)return;
 ctx.save();ctx.globalAlpha=forza;
 for(let i=0;i<9;i++){
  const a=i/9*2*Math.PI+.5*caso(i),l=22+34*caso(i+4);let X=0,Y=0;
  for(let j=1;j<=6;j++){
   const u=j/6,nx=Math.cos(a+.7*(caso(i*7+j)-.5))*l*u,ny=Math.sin(a)*l*u*.3;
   ctx.strokeStyle='#24110b';ctx.lineWidth=j<3?4:2;ctx.beginPath();ctx.moveTo(int(x+X),int(y+Y));ctx.lineTo(int(x+nx),int(y+ny));ctx.stroke();X=nx;Y=ny
  }
 }
 ctx.fillStyle='#1c0d09';ctx.fillRect(int(x-11),int(y-3),22,7);
 ctx.fillStyle='#e0ad6b';for(const [a,b,w,h]of[[-19,-9,5,9],[-13,-6,4,7],[11,-8,5,8],[17,-5,4,6]])ctx.fillRect(int(x+a),int(y+b),w,h); // schegge rizzate
 ctx.restore()
}
function urtoSchianto(ctx,x,y,t){ // onda, polvere ai lati e foglie che ricadono
 ctx.save();
 if(t<340){const u=t/340;ctx.globalAlpha=1-u;ctx.strokeStyle='#fff3d0';ctx.lineWidth=7*(1-u)+1;ctx.beginPath();ctx.ellipse(x,y+3,30+150*u,(30+150*u)*.17,0,0,7);ctx.stroke()}
 if(t<900)for(let i=0;i<34;i++){
  const u=min(1,t/(420+480*caso(i))),v=i%2?1:-1,r=(5+9*caso(i+5))*(.6+.7*u);
  const X=x+v*(10+(50+120*caso(i+9))*(1-(1-u)**2)),Y=y-3-(8+40*caso(i+2))*u;
  ctx.globalAlpha=.8*(1-u);ctx.fillStyle=['#fff0cf','#e6cfa2','#c4a678'][i%3];
  for(let q=-r;q<r;q+=3){const l=Math.sqrt(r*r-q*q);ctx.fillRect(int((X-l)/3)*3,int((Y+q)/3)*3,int(2*l/3)*3+3,3)}
 }
 if(t<1700)for(let i=0;i<26;i++){
  const v=t/1000,X=x+(caso(i+11)-.5)*330*min(1,v*1.7)+10*Math.sin(t/130+i),Y=min(y+4,y-60-(180+170*caso(i+3))*v+250*v*v+60*caso(i));
  ctx.globalAlpha=1-fascia01(t,1300,1700);ctx.fillStyle=['#7fc742','#4c9a3a','#a7d95a'][i%3];ctx.fillRect(int(X),int(Y),int(5+10*abs(Math.sin(t/90+i))),6)
 }
 ctx.restore()
}

// ---- Combattimento -----------------------------------------------------------------
// Attacchi sempre annunciati: picchiata raso terra (si salta), tuffo in diagonale (ci si
// sposta, poi resta scoperto con la lancia piantata), bufera verso il vuoto (si corre contro vento).
const DANNO_G={picchiata:15,tuffo:18},COLPO_G={aria:3,scoperto:5},ORLO_G=562;
const FERMO_G={ala:.8,apre:58},SOSPESO={ala:1,busto:-12,testa:8,lancia:24,raccolte:14},PIANTATA={ala:.9,busto:-24,testa:14,lancia:-34,apre:24,raccolte:10};
function preparaAlato(g){
 g.is_on_canoa=false; // sul ponte si combatte a piedi
 g.guerriero={da:due,x:500,y:PIANO_G,dir:-1,stato:'attesa',statoDa:due,life:100,colpito:-1e9,giro:0,passate:0,fumi:[],strisce:0,scorsa:null,k:1}
}
const statoAlato=(d,stato)=>{d.stato=stato;d.statoDa=due;d.fatto=false};
const furiaAlato=d=>d.life<=50;
function prossimoAlato(g,d){ // i primi tre attacchi insegnano, poi va a caso senza ripetersi
 const tutti=['picchiata','tuffo','bufera'];
 let a=tutti[d.giro];
 if(!a){const altri=tutti.filter(n=>n!==d.scorsa);a=altri[random.randint(0,altri.length-1)]}
 d.giro++;d.scorsa=a;
 if(a==='picchiata'){d.passate=furiaAlato(d)?2:1;d.dir=g.jonny_x>400?1:-1;statoAlato(d,'avviso_picchiata');suono('pipistrello_picchia',.5)}
 else if(a==='tuffo'){d.dir=g.jonny_x+34>400?1:-1;d.mira=null;statoAlato(d,'mira')}
 else{d.dir=1;d.x=-150;d.y=330;statoAlato(d,'bufera');suono('voragine',.35)}
}
// Picchiata: parte dall'alto, precipita, rade il ponte a tutta velocita' e cabra dall'altra parte.
const POSTO_G=d=>d.dir>0?46:754,percorso=d=>(d.x-POSTO_G(d))*d.dir;
const scivola=(u,a,b)=>tra(a,b,.5-.5*Math.cos(Math.PI*max(0,min(1,u))));
const quotaPicchiata=s=>s<470?scivola(s/330,176,380):scivola((s-470)/520,380,60); // centro del corpo: un'unica curva, senza spigoli
function mossaAlato(g,d,t){
 const jx=g.jonny_x+34,piedi=g.jonny_y+PIEDI,furia=furiaAlato(d);
 if(d.stato==='decolla'){
  if(!d.fatto&&t>520){d.fatto=true;suono('voragine',.35);scuoti(g,3,300,true);for(let i=0;i<14;i++)schegge(g,d.x+random.randint(-60,60),PIANO_G-4,1,['#cfe08a','#7fc742','#d9b88a'],4)}
  if(t>520){const u=(t-520)/900;d.x=500+430*u*u;d.y=PIANO_G-330*u}
  if(t>1500)statoAlato(d,'giro')
 }else if(d.stato==='giro'){ // passa lontano, dietro agli alberi
  if(t>(furia?1300:1900))prossimoAlato(g,d)
 }else if(d.stato==='avviso_picchiata'){ // si affaccia in alto, si ferma, punta Jonny
  const durata=furia?760:1050,e=fascia01(t,0,380);
  d.x=POSTO_G(d)-d.dir*170*(1-e);d.y=tra(120,254,e)+5*Math.sin(t/120);
  if(t>durata){d.vx=3;d.muso=-6;d.ombre=[];statoAlato(d,'picchiata');suono('volante',1);suono('fendente',.5)}
 }else if(d.stato==='picchiata'){
  const s=percorso(d);d.vx=min(furia?16.5:13.5,d.vx+.42);d.x+=d.dir*d.vx;
  const c=quotaPicchiata(s),m=Math.atan2(quotaPicchiata(s+95)-quotaPicchiata(s+15),80)/RAD;
  d.y=c+78;d.muso=tra(d.muso??0,m*.9,.2);
  d.ombre.push([d.x,c,d.muso]);if(d.ombre.length>7)d.ombre.shift();
  if(s>190&&s<540&&Math.floor(t/36)!==d.polvere){d.polvere=Math.floor(t/36);if(d.x>225&&d.x<590)schegge(g,d.x-d.dir*40,PIANO_G-2,2,['#e8d0a0','#b89b6c','#7fc742'],2.6)}
  if(!d.passo&&s>150){d.passo=true;scuoti(g,4,420,true);suono('voragine',.3)}
  if(!d.fatto&&c>318&&abs(jx-d.x-d.dir*26)<72&&piedi>326){d.fatto=true;colpisciJonny(g,DANNO_G.picchiata);scuoti(g,9,260,true)}
  if(s>960){
   d.muso=null;d.passo=false;
   if(--d.passate>0){d.dir=-d.dir;statoAlato(d,'avviso_picchiata')}else statoAlato(d,'giro')
  }
 }else if(d.stato==='mira'){ // sta sospeso sopra Jonny e lo segue; quando si ferma ci si toglie da sotto
  const attesa=furia?950:1250,scende=fascia01(t,0,520),carica=fascia01(t,attesa-360,attesa-60);
  const punta=max(250,min(545,jx));d.mira=t<attesa-380?(d.mira==null||t<20?punta:tra(d.mira,punta,.2)):d.mira;
  d.x=d.mira;d.y=tra(-20,236,scende)+5*Math.sin(t/90)*(1-carica)-26*carica;
  if(t>attesa){d.y0=d.y;d.ombre=[];statoAlato(d,'tuffo');suono('pipistrello_picchia',.6);suono('fendente',.5)}
 }else if(d.stato==='tuffo'){
  const u=min(1,t/270);d.x=d.mira;d.y=tra(d.y0,PIANO_G+2,u*u);d.ombre.push(d.y);if(d.ombre.length>5)d.ombre.shift();
  if(u>=1){
   statoAlato(d,'piantato');d.x=d.mira;d.y=PIANO_G;d.dir=jx<d.mira?-1:1;scuoti(g,12,420,true);suono('freccia_pianta',.8);suono('masso',.35);
   schegge(g,d.mira,PIANO_G,16,['#f0c98a','#b57a45','#6e4526','#7fc742'],5);
   if(abs(jx-d.mira)<56&&piedi>300)colpisciJonny(g,DANNO_G.tuffo)
  }
 }else if(d.stato==='piantato'){
  if(t>(furia?1350:1750)){statoAlato(d,'risale');suono('fendente',.4);schegge(g,d.mira,PIANO_G-4,8,['#f0c98a','#b57a45'],3)}
 }else if(d.stato==='risale'){
  const u=t/850;d.x-=d.dir*(1+7*u*u);d.y=PIANO_G-560*u*u;if(u>=1)statoAlato(d,'giro')
 }else if(d.stato==='bufera'){
  const entra=fascia01(t,0,700),esce=fascia01(t,3500,4200);
  d.x=tra(tra(-150,112,entra),-190,esce);d.y=tra(392,300,esce)+7*Math.sin(t/160);
  ventata=fascia01(t,700,1100)*(1-fascia01(t,3200,3600));
  if(ventata>.3&&!g.guerriero.caduta){ // spinge verso l'orlo; correndo a sinistra si regge
   g.jonny_x+=(furia?2.55:2.15)*ventata*(g.is_jumping?1.25:1)*(g.scatto==='ArrowLeft'?1.7:1); // contro lo scatto soffia piu' forte: aiuta, ma non annulla la bufera
   if(Math.floor(t/420)!==d.strisce){d.strisce=Math.floor(t/420);suono('fendente',.18)}
  }
  if(t>4250){ventata=0;statoAlato(d,'giro')}
 }
}
function posaAlato(g,d,t){
 const respiro={busto:.8*Math.sin(due/700),lancia:1.5*Math.sin(due/520)};
 if(d.stato==='attesa')return{...FERMO_G,...respiro,apre:58+2*Math.sin(due/600)};
 if(d.stato==='decolla')return t<520?miscelaG(FERMO_G,{...FERMO_G,giu:16,busto:-10,lancia:14,raccolte:-6,apre:20},fascia01(t,0,420)):miscelaG({...FERMO_G,giu:16,apre:20},{...SOSPESO,batte:16*Math.sin(t/70)},fascia01(t,520,760));
 if(d.stato==='avviso_picchiata'){const u=fascia01(t,420,900);return miscelaG({...SOSPESO,batte:20*Math.sin(t/62)},{ala:1,busto:20,testa:-16,lancia:52,raccolte:30,batte:-22+4*Math.sin(t/30)},u)}
 if(d.stato==='risale')return miscelaG(PIANTATA,{...SOSPESO,batte:18*Math.sin(t/60)},fascia01(t,0,220));
 if(d.stato==='bufera')return{...SOSPESO,lancia:10,batte:24*Math.sin(t/(ventata>.2?52:90)),busto:-18+4*Math.sin(t/110)};
 return SOSPESO
}
const clampG=(v,a,b)=>max(a,min(b,v));
// Oltre l'orlo si cade e si muore. Solo se il guerriero e' gia' vinto la frusta aggancia il palo e lo riporta su: la vittoria non si perde.
const limitePonte=g=>g.guerriero&&g.mostro_volante_attivo&&!['attesa','sconfitto'].includes(g.guerriero.stato)&&!g.guerriero.vinto?.9:.65; // fin dove si cammina: fuori dalla lotta niente vuoto
function cadutaAlato(g,d){
 const c=d.caduta,salvo=d.stato==='sconfitto';
 if(!c){
  if(salvo){if(g.jonny_x>520&&!g.is_jumping)g.jonny_x=max(520,g.jonny_x-4);if(g.jonny_x>ORLO_G-20)g.jonny_x=ORLO_G-20;return}
  if(g.jonny_x>ORLO_G&&g.jonny_y+PIEDI>=PIANO_G-6&&!g.is_jumping||g.jonny_x>ORLO_G+30&&g.jonny_y+PIEDI>=PIANO_G-10){d.caduta={da:due,x:g.jonny_x,y:g.jonny_y,fase:'giu',vy:1};g.is_jumping=false;g.jump_count=15;suono('caduta',.7);suono('jonny_caduta',.6)}
  return
 }
 const t=due-c.da;g.is_jumping=true;
 if(c.fase==='giu'){
  c.vy+=.42;c.x=tra(c.x,592,.09);g.jonny_x=c.x;c.y+=c.vy;g.jonny_y=c.y;g.jump_count=-8;
  if(salvo&&c.y>440){c.fase='tira';c.da=due;sfumaSuono('jonny_caduta',150);g.jonny_whip_sound.play();suono('corda',.5)}
  else if(c.y>700)g.life=0
 }else{
  const u=min(1,t/620);g.jonny_x=tra(c.x,470,u*u);g.jonny_y=tra(c.y,330,u)-150*4*u*(1-u)*.6;g.jump_count=u<.55?9:-7;
  if(u>=1){d.caduta=null;g.jonny_x=470;g.jonny_y=330;g.is_jumping=false;g.jump_count=15}
 }
}
function tastiAlato(g){ // mentre cade o ripara non si comanda
 const d=g.guerriero;
 if(!d||g.current_background!==17)return;
 if(d.caduta){for(const k of['ArrowLeft','ArrowRight','Space','KeyA','KeyS'])delete g.keys[k]}
}
function pallottoleAlato(g,d){
 const scoperto=d.stato==='piantato',vola=['picchiata','bufera','risale'].includes(d.stato);
 const hx=d.x+(d.stato==='picchiata'?d.dir*10:0),cima=d.stato==='picchiata'?d.y-140:d.y-190,fondo=d.stato==='picchiata'?d.y-30:d.y;
 [g.mostro_volante_x,g.mostro_volante_y]=scoperto||vola?[hx-80,cima]:[2000,2000]; // li legge la frusta (combattimento.js)
 if(!scoperto&&!vola)return;
 for(const b of g.bullets.slice())if(abs(b.x-hx)<(d.stato==='picchiata'?92:54)&&b.y>cima&&b.y<fondo){
  g.mostro_volante_vita-=(scoperto?COLPO_G.scoperto:COLPO_G.aria)*forzaColpo(b,2);schegge(g,b.x,b.y,6,['#fffbe0','#cfe08a','#7fc742'],2.6);py_remove(g.bullets,b)
 }
}
function ventoAlato(ctx,forza){ // strisce d'aria e foglie strappate che corrono verso il vuoto
 if(forza<=.02)return;
 ctx.save();
 for(let i=0;i<26;i++){
  const v=700+500*caso(i),u=(due/1000*v+caso(i+3)*1100)%1100-150,y=60+caso(i+7)*400+14*Math.sin(due/200+i),l=40+70*caso(i+2);
  ctx.globalAlpha=forza*(.3+.3*caso(i+9));ctx.fillStyle='#f2fff6';ctx.fillRect(int(u),int(y),int(l*1.5),i%3?2:3)
 }
 for(let i=0;i<22;i++){
  const v=420+380*caso(i+30),x=(due/1000*v+caso(i+33)*1000)%1000-100,y=110+caso(i+37)*360+30*Math.sin(due/170+i*2),l=5+7*abs(Math.sin(due/70+i));
  ctx.globalAlpha=forza;ctx.fillStyle=['#7fc742','#4c9a3a','#d9b24a','#a7d95a'][i%4];ctx.fillRect(int(x),int(y),int(l)+2,5)
 }
 ctx.restore()
}
function lontanoAlato(ctx,d,t){ // sagoma che attraversa il cielo tra un attacco e l'altro
 const u=t/1700;if(u<0||u>1)return;
 const x=tra(880,-80,u),y=150-46*Math.sin(u*Math.PI)+8*Math.sin(t/200);
 ctx.save();disegnaVoloAlato(ctx,x,y,-1,8*Math.sin(t/260),.34,.86);
 ctx.restore()
}
// Vero quando la vittoria e' stata mostrata e a terra resta solo il deltaplano.
function aggiornaAlato(g){
 if(!g.guerriero)preparaAlato(g);
 const d=g.guerriero,ctx=g.screen.ctx;
 if(d.vinto){aliantePonte(g,d,ctx);return}
 if(d.stato==='attesa'&&g.mostro_volante_attivo){statoAlato(d,'decolla');d.lottaDa=due}
 if(g.mostro_volante_attivo&&d.stato!=='sconfitto'){
  pallottoleAlato(g,d);
  if(g.mostro_volante_vita<d.life)d.colpito=due;
  d.life=max(0,g.mostro_volante_vita);
  if(furiaAlato(d)&&!d.furia&&d.life){d.furia=true;suono('guerriero_grido',.6)}
  if(g.mostro_volante_vita<=0){d.life=0;d.xm=max(150,min(650,d.x));d.ym=min(d.y,360);d.passate=0;ventata=0;statoAlato(d,'sconfitto');scuoti(g,8,500);suono('mostro_morte',.7);g.life=max(g.life,1)}
 }
 const t=due-d.statoDa;
 if(d.stato!=='attesa')cadutaAlato(g,d);
 if(d.stato==='sconfitto'){sconfittaAlato(g,d,ctx,t);return}
 mossaAlato(g,d,t);
 const q=due-d.statoDa,p=posaAlato(g,d,q);
 if(d.stato==='giro')lontanoAlato(ctx,d,q-100);
 if(d.stato==='avviso_picchiata'){ // foglie e luce dal lato da cui arriva
  const b=.5+.5*Math.sin(q/45);
  if(q>380){ctx.save();ctx.globalAlpha=.16+.14*b;ctx.fillStyle='#ff3a14';ctx.fillRect(235,PIANO_G-4,350,8);ctx.globalAlpha=.8;for(let i=0;i<5;i++){const u=(q/420+i/5)%1,x=d.dir>0?245+330*u:575-330*u;ctx.globalAlpha=.8*Math.sin(u*Math.PI);ctx.beginPath();ctx.moveTo(x+d.dir*12,PIANO_G);ctx.lineTo(x-d.dir*6,PIANO_G-9);ctx.lineTo(x-d.dir*6,PIANO_G+9);ctx.fill()}ctx.restore()}
  avviso(g,'WATCH OUT!',150,4)
 }
 if(d.stato==='picchiata'&&percorso(d)<420)avviso(g,'JUMP!',150,5);
 if(d.stato==='mira'||d.stato==='tuffo'){ // dove cadra' la lancia
  const fermo=d.stato==='tuffo'||q>(furiaAlato(d)?520:770),r=fermo?44:52+6*Math.sin(q/70);
  ctx.save();ctx.globalAlpha=fermo?.75:.45;ctx.strokeStyle=ctx.fillStyle=fermo?'#ff3a14':'#1c0f14';ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(d.mira??400,PIANO_G+2,r,r*.26,0,0,7);ctx.globalAlpha*=.55;ctx.fill();ctx.globalAlpha=.9;ctx.stroke();ctx.restore();
  if(d.stato==='mira')avviso(g,'MOVE!',282,5)
 }
 if(d.stato!=='giro'){
  if(['picchiata','bufera'].includes(d.stato)){ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#160d10';ctx.beginPath();if(d.x>20&&d.x<585)ctx.ellipse(d.x,PIANO_G+4,70,9,0,0,7);ctx.fill();ctx.restore()}
  if(d.stato==='picchiata'){ // sagome che restano indietro e scia dalle punte dell'ala
   d.ombre.forEach(([x,y,m],i)=>{if(i%2===0&&i<d.ombre.length-1)disegnaVoloAlato(ctx,x,y,d.dir,m,1,.05+.035*i)});
   ctx.save();ctx.fillStyle='#f2fff6';for(let i=0;i<12;i++){const l=40+90*caso(i+int(q/50));ctx.save();ctx.translate(int(d.x),int(d.y-78));ctx.scale(-d.dir,1);ctx.rotate(-(d.muso??0)*RAD);ctx.globalAlpha=.55*caso(i+int(q/40))*fascia01(q,100,300);ctx.fillRect(int(60+caso(i+3)*120),int(-74+i*12),int(l),2);ctx.restore()}ctx.restore()
  }
  if(d.stato==='tuffo'){
   d.ombre.forEach((y,i)=>{if(i<d.ombre.length-1)disegnaSchianto(ctx,d.x,y,d.dir,q,0,.08+.05*i)});
   ctx.save();ctx.fillStyle='#f2fff6';for(let i=0;i<14;i++){ctx.globalAlpha=.6*caso(i+int(q/40));ctx.fillRect(int(d.x-84+i*13),int(d.y-330+110*caso(i+3)),2,int(60+110*caso(i+int(q/50))))}ctx.restore()
  }
  const giu=d.stato==='piantato'||d.stato==='risale'&&q<130;
  if(d.stato==='piantato')crepeSchianto(ctx,d.mira,PIANO_G,1);else if(d.stato==='risale')crepeSchianto(ctx,d.mira,PIANO_G,1-fascia01(q,300,800));
  if(giu){ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#160d10';ctx.beginPath();ctx.ellipse(d.x,PIANO_G+4,80,10,0,0,7);ctx.fill();ctx.restore()}
  const lancio=d.stato==='avviso_picchiata'?fascia01(q,furiaAlato(d)?520:810,furiaAlato(d)?760:1050):0; // da dritto si butta in avanti
  lampeggia(ctx,due-d.colpito<80?.8:0,()=>giu?disegnaSchianto(ctx,d.mira,PIANO_G+3,d.dir,d.stato==='risale'?800:q,d.stato==='risale'?4:undefined):d.stato==='mira'||d.stato==='tuffo'?disegnaSchianto(ctx,d.x,d.y,d.dir,q,Math.floor(q/60)%2):d.stato==='picchiata'||lancio>0?disegnaVoloAlato(ctx,d.x,d.y-78,d.dir,lancio?tra(-62,-6,lancio):d.muso??0):disegnaAlato(ctx,d.x,d.y,d.dir,{...p,furia:d.furia?1:0},d.k));
  if(d.stato==='piantato')urtoSchianto(ctx,d.mira,PIANO_G,q);
  disegnaArde(g,ctx,d);
 }
 ventoAlato(ctx,ventata);
 if(d.caduta?.fase==='tira'){ // la frusta tesa fino al palo
  ctx.strokeStyle='#2a170c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(585,398);ctx.lineTo(g.jonny_x+40,g.jonny_y+30);ctx.stroke();ctx.strokeStyle='#8a5526';ctx.lineWidth=2;ctx.stroke()
 }
 if(!g.mostro_volante_attivo)return;
 barraNemico(g,d,480,32,300,'WINGED WARRIOR');
 if(d.stato==='bufera'&&q>250&&q<3300)consiglio(g,'THE WIND! RUN LEFT OR YOU WILL FALL');
 else if(d.stato==='piantato'&&d.giro<=3)consiglio(g,'HIS SPEAR IS STUCK: HIT HIM NOW!')
}

// ---- Sconfitta: l'ala si spezza, lui precipita, il deltaplano plana giu' ---------------
const ALIANTE_G=[430,PIANO_G-6],FINE_G=4300;
function sconfittaAlato(g,d,ctx,t){
 g.life=max(g.life,1);
 const u=fascia01(t,0,1250),x=tra(d.xm,652,u),y=tra(d.ym,262,u);
 if(t<1300){
  if(Math.floor(t/140)!==d.sbuffo){d.sbuffo=Math.floor(t/140);schegge(g,x+random.randint(-60,60),y-random.randint(40,210),10,['#fffbe0','#cfe08a','#4c9a3a','#ff8a2a'],4);scuoti(g,3,140)}
  lampeggia(ctx,.35+.35*Math.sin(t/32),()=>disegnaAlato(ctx,x+3*Math.sin(t/17),y,-1,{...SOSPESO,busto:24*Math.sin(t/120),lancia:-60,testa:-14,batte:26*Math.sin(t/48)}));
 }else{
  if(!d.rotta){d.rotta=due;suono('legno_spezza',.8);suono('guerriero_grido',.5);scuoti(g,8,400);schegge(g,652,112,26,['#7fc742','#4c9a3a','#a7d95a','#f0c98a'],6)}
  const v=(t-1300)/1000,cy=262+60*v+620*v*v;
  if(cy<900)disegnaAlato(ctx,652+30*v,cy,-1,{busto:-150*v,testa:30,lancia:120+90*Math.sin(t/90),raccolte:30*Math.sin(t/70),ala:0},1-.25*min(1,v));
  if(v>.75&&!d.tonfo){d.tonfo=true;suono('caduta',.5)}
  const w=fascia01(t,1300,3700),f=(1-w)*Math.sin(t/330); // cade a foglia morta, dondolando
  if(w<1)disegnaAlaFoglia(ctx,tra(652,ALIANTE_G[0],w)+70*f,tra(112,ALIANTE_G[1],w**1.25),{a:26*f+10*w,rotta:.35+.65*w});
  else{
   if(!d.atterrata){d.atterrata=due;suono('legno_incastro',.7);scuoti(g,4,220,true);for(let i=0;i<10;i++)sollevaPolvere(g.animazione,ALIANTE_G[0]-60+i*13,PIANO_G,2,1.6)}
   disegnaAlianteRotto(ctx)
  }
 }
 if(t>FINE_G)d.vittoria=true
}
function disegnaAlianteRotto(ctx){
 ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#160d10';ctx.beginPath();ctx.ellipse(ALIANTE_G[0],PIANO_G+4,120,11,0,0,7);ctx.fill();ctx.restore();
 disegnaAlaFoglia(ctx,...ALIANTE_G,{a:10+.5*raffica(430),rotta:1})
}
function aliantePonte(g,d,ctx){ // a terra, rotto: S per prenderlo
 disegnaAlianteRotto(ctx);
 for(let i=0;i<3;i++){const v=onda(due,1.7,i*2.1);if(v>0)stella(ctx,ALIANTE_G[0]-60+i*58,ALIANTE_G[1]-70+caso(i)*40,Math.round(6*v))}
 const vicino=abs(g.jonny_x+34-ALIANTE_G[0])<95;
 if(vicino){tastoLettera(ctx,'S',ALIANTE_G[0],232,Math.floor(due/350)%2);const s=scritta('TAKE THE HANG GLIDER',3);ctx.drawImage(s,int(ALIANTE_G[0]-s.width/2),170)}
 else{ctx.save();ctx.translate(ALIANTE_G[0],250);ctx.rotate(Math.PI/2);frecciaDestra(ctx,0,0);ctx.restore()}
 if(vicino&&tap.KeyS&&!g.is_jumping){suono('presa',.7);d.preso=true}
}
