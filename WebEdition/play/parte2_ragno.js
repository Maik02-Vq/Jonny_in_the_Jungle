'use strict';
// ---- Parte 2: il ragno di ferro ---------------------------------------------------------------------------------------
// Fra la giungla strana e il ponte. Una macchina che abbatte il bosco, guidata da un soldato: le pallottole rimbalzano.
// Tappa 'ragno': i fiori che mordono le bloccano una zampa, l'acqua che sale spegne il motore, Jonny le corre sulla schiena
// e butta fuori il pilota. Tappa 'guida': la guida Jonny (S sega il legno, SPAZIO salta e schiaccia). Poi il ponte cede (parte2.js).
// Disegni da p2_ragno.py. Le misure sono sul disegno del corpo, 492x149, che guarda a destra.
if(PARTE2)for(const n of['ragno_corpo','ragno_aperto','ragno_coscia','ragno_coscia_b','ragno_gamba','ragno_gamba_b','ragno_braccio','ragno_braccio_b','ragno_lama','albero1','albero2','albero1_b','albero2_b','ceppo','barricata','barili','torretta','masso'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
if(PARTE2)for(const n of['motosega','metallo','vapore'])files['s_'+n+'.mp3']??='s_'+n+'.mp3';
const ANCHE_FE=[142,225,343],ANCA_Y=124,RIPOSO_FE=[-78,-4,78],ALTA_FE=259,SCHIENA_Y=45,SCHIENA_X=[128,366],CALDAIA_FE=[63,83],CUPOLA_FE=[430,62],FARI_FE=[[466,115],[481,115]],SPALLA_FE=[438,122],MANIGLIA_FE=[163,40];
const COSCIA_L=102,GAMBA_L=122,BRACCIO_L=119;
function nuovoRagnoFe(x){ // y = quanto e' abbassato rispetto a quando sta in piedi; alto = quanto e' saltato
 const r={x,giu:0,alto:0,vy:0,a:0,acceso:true,aperto:false,braccio:-.5,braccioVa:-.5,lama:0,giri:.25,stato:'',da:due,vetro:4,colpito:-1e9,zampe:[],passi:0};
 for(let i=0;i<6;i++){const h=i%3;r.zampe.push({h,dietro:i>2,x:x+ANCHE_FE[h]+RIPOSO_FE[h]+(i>2?26:0),da:-1e9,su:0})}
 return r
}
const cimaFe=r=>TERRA_P2-ALTA_FE+r.giu-r.alto+(r.trema?1.6*Math.sin(due/21):0)+2*Math.sin(due/230);
function puntoFe(r,px,py){const a=r.a,dx=px-246,dy=py-90;return[r.x+246+dx*Math.cos(a)-dy*Math.sin(a),cimaFe(r)+90+dx*Math.sin(a)+dy*Math.cos(a)]}
const schienaFe=(r,x)=>puntoFe(r,max(SCHIENA_X[0],min(SCHIENA_X[1],x-r.x)),SCHIENA_Y)[1];
const lamaFe=r=>{const [x,y]=puntoFe(r,...SPALLA_FE);return[x+Math.cos(r.braccio)*BRACCIO_L,y+Math.sin(r.braccio)*BRACCIO_L]};
function passiFe(g,r,v){ // ogni zampa resta piantata finche' il corpo non si e' spostato, poi fa il passo
 const mossa=abs(v)>3?150:210;
 r.zampe.forEach((z,i)=>{
  if(z.presa)return;
  const meta=r.x+ANCHE_FE[z.h]+RIPOSO_FE[z.h]+(z.dietro?26:0),t=due-z.da;
  if(r.alto>0){z.x=tra(z.x,meta,.3);z.da=-1e9;z.su=0;return}
  if(t<mossa){const u=t/mossa;z.x=tra(z.x0,z.x1,u);z.su=30*Math.sin(u*Math.PI);return}
  if(z.su){z.su=0;z.x=z.x1;if(z.x>-20&&z.x<820){if(g.animazione)sollevaPolvere(g.animazione,z.x,TERRA_P2-2,4,1.3);if(!z.dietro){suono('golem_passo',.13,90);if(v&&abs(v)<3)scuoti(g,1.6,90)}}}
  const altre=r.zampe.filter((o,j)=>j!==i&&due-o.da<mossa).length;
  if(abs(meta-z.x)>(abs(v)>3?44:34)&&altre<(abs(v)>3?4:2)){z.da=due;z.x0=z.x;z.x1=meta+v*mossa/16.7*1.35+Math.sign(v)*16}
 })
}
function zampaFe(ctx,r,z){
 const [ax,ay]=puntoFe(r,ANCHE_FE[z.h]+(z.dietro?16:0),ANCA_Y-(z.dietro?10:0)),py=TERRA_P2+1-z.su-(r.alto>0?max(0,r.alto-20):0),d=max(30,min(COSCIA_L+GAMBA_L-2,Math.hypot(z.x-ax,py-ay)));
 const verso=z.h===2?1:z.h===0?-1:z.dietro?1:-1,base=Math.atan2(py-ay,z.x-ax),apre=Math.acos(max(-1,min(1,(COSCIA_L**2+d*d-GAMBA_L**2)/(2*COSCIA_L*d)))),a=base-verso*apre; // il ginocchio sta in alto e in fuori
 const kx=ax+Math.cos(a)*COSCIA_L,ky=ay+Math.sin(a)*COSCIA_L,b=Math.atan2(py-ky,z.x-kx),c=z.dietro?'_b':'';
 for(const [im,x,y,q,px,py2] of[[disP2('ragno_gamba'+c),kx,ky,b,14,14],[disP2('ragno_coscia'+c),ax,ay,a,14,16]]){ctx.save();ctx.translate(x,y);ctx.rotate(q-Math.PI/2);ctx.drawImage(im,-px,-py2);ctx.restore()}
}
function bracciaFe(ctx,r,dietro){
 const [x,y]=puntoFe(r,...SPALLA_FE),a=r.braccio+(dietro?-.3+.12*Math.sin(due/300):0),X=x+(dietro?14:0),Y=y-(dietro?8:0),lx=X+Math.cos(a)*BRACCIO_L,ly=Y+Math.sin(a)*BRACCIO_L,l=disP2('ragno_lama');
 ctx.save();ctx.translate(lx,ly);if(dietro)ctx.scale(.86,.86);ctx.rotate(r.lama*(dietro?-1:1));ctx.drawImage(l,-l.width/2,-l.height/2);ctx.restore();
 ctx.save();ctx.translate(X,Y);ctx.rotate(a);ctx.drawImage(disP2('ragno_braccio'+(dietro?'_b':'')),-16,-19);ctx.restore()
}
function fumoFe(ctx,r){
 for(const [px,py,s] of[[50,4,0],[84,1,9]]){
  const [x,y]=puntoFe(r,px,py);
  for(let i=0;i<7;i++){const u=(due/(r.acceso?760:1500)+caso(i+s))%1,l=8+24*u;if(!r.acceso&&i>3)continue;ctx.globalAlpha=(r.acceso?.62:.45)*(1-u);ctx.fillStyle=r.acceso?u<.16?'#ffb050':u<.5?'#3a3440':'#5d5866':'#e4f0ff';ctx.fillRect(int(x-(r.corre??0)*u*13-l/2+7*Math.sin(u*7+i)),int(y-74*u-l/2),int(l),int(l))}
 }
 ctx.globalAlpha=1
}
// chi = funzione che disegna chi guida, dietro al vetro
function disegnaRagnoFe(ctx,r,chi){
 const corpo=()=>{
  for(const z of r.zampe)if(z.dietro)zampaFe(ctx,r,z);
  bracciaFe(ctx,r,true);
  ctx.save();ctx.translate(r.x+246,cimaFe(r)+90);ctx.rotate(r.a);ctx.translate(-246,-90);
  if(r.sega_su!=null){ // la lama che corre nella fessura della schiena: ne esce solo la meta' di sopra
   const l=disP2('ragno_lama');ctx.save();ctx.beginPath();ctx.rect(-40,-80,600,80+SCHIENA_Y+6);ctx.clip();ctx.translate(r.sega_su,SCHIENA_Y+14);ctx.rotate(-due/40);ctx.drawImage(l,-l.width/2,-l.height/2);ctx.restore()
  }
  chi?.(ctx);ctx.drawImage(disP2(r.aperto?'ragno_aperto':'ragno_corpo'),0,0);
  if(!r.aperto&&r.vetro<4){ // le crepe
   ctx.strokeStyle='#ffffff';ctx.lineWidth=2;for(let i=0;i<(4-r.vetro)*4;i++){const a=caso(i)*6.3,x=418+30*caso(i+9),y=50+22*caso(i+4);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+13*Math.cos(a),y+11*Math.sin(a));ctx.lineTo(x+20*Math.cos(a+.5),y+18*Math.sin(a+.5));ctx.stroke()}
  }
  if(!r.acceso){ctx.fillStyle='rgba(20,18,34,.72)';for(const [x,y] of FARI_FE){ctx.beginPath();ctx.ellipse(x,y,7,14,0,0,7);ctx.fill()}ctx.fillRect(95,62,14,46)}
  ctx.restore();
  for(const z of r.zampe)if(!z.dietro)zampaFe(ctx,r,z);
  bracciaFe(ctx,r,false)
 };
 r.lama+=r.giri;
 for(const z of r.zampe)if(z.x>-60&&z.x<860){ctx.fillStyle='rgba(8,10,22,.35)';ctx.beginPath();ctx.ellipse(z.x,TERRA_P2-1,20-z.su*.2,5,0,0,7);ctx.fill()}
 fumoFe(ctx,r);corpo();
 if(r.acceso){ // i fari e la griglia del motore
  ctx.save();ctx.globalCompositeOperation='lighter';const [x,y]=puntoFe(r,484,115),n=r.notte??.4;
  const v=ctx.createLinearGradient(x,0,x+430,0);v.addColorStop(0,'rgba(255,214,130,'+.55*n+')');v.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=v;ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+430,y-120+60*r.a*9);ctx.lineTo(x+430,y+190);ctx.lineTo(x,y+9);ctx.fill();
  for(const f of FARI_FE){const [a,b]=puntoFe(r,...f);alone(ctx,a,b,42+3*Math.sin(due/70),'255,214,120',.8)}
  const [a,b]=puntoFe(r,102,84);alone(ctx,a,b,40+6*Math.sin(due/50),'255,150,50',.6);ctx.restore()
 }
}
function pilotaFe(ctx){ctx.save();ctx.beginPath();ctx.rect(370,10,130,80);ctx.clip();const p=Math.sin(due/120);figuraSoldato(ctx,'riposo',Math.floor(due/260)%4,390,21+p,1,.92);ctx.restore()}
const guidaJonny=g=>ctx=>{
 const h=g.colpito?due-g.colpito.da:1e9,y=26+1.5*Math.sin(due/90);
 ctx.save();ctx.beginPath();ctx.rect(360,-90,160,170);ctx.clip();lampeggia(ctx,h<130?1:0,()=>fotogramma(h<COLPITO_MS?'colpito':'fermo',0,ctx,396,y,1));ctx.restore()
};
function clangFe(g,x,y,n=8){schegge(g,x,y,n,['#ffffff','#ffe45c','#ff9a2a'],4.5);suono('metallo',.4,80)}
function scintilleFe(g,x,y){if(Math.floor(due/33)%2)schegge(g,x,y,2,['#ffffff','#ffe45c','#ff9a2a'],5)}

// --- Gli alberi: in piedi, o tagliati (il tronco gira sul taglio e cade in avanti, il ceppo resta)
const TAGLIO_FE=54;
function alberoFe(ctx,c,x){
 const im=disP2(c.tipo),w=im.width,h=im.height,px=c.tipo==='albero1'?.5:.36; // dove sta il tronco nel disegno
 if(c.taglio==null){ctx.drawImage(im,int(x-w*px+(c.trema?2*Math.sin(due/20):0)),TERRA_P2+5-h);return}
 const t=due-c.taglio,u=min(1,t/c.cade),a=c.verso*(1.5*u*u*(1.15-.15*u)),via=fascia01(t,c.cade+500,c.cade+1100),cp=disP2('ceppo');
 ctx.drawImage(cp,int(x-cp.width/2),TERRA_P2+5-cp.height);
 if(via>=1)return;
 ctx.save();ctx.globalAlpha=1-via;ctx.translate(int(x),TERRA_P2-TAGLIO_FE+5+22*u);ctx.rotate(a);ctx.drawImage(im,0,0,w,h-TAGLIO_FE,-w*px,TAGLIO_FE-h,w,h-TAGLIO_FE);ctx.restore()
}
function abbattiFe(g,c,x,verso=1,cade=620){
 c.taglio=due;c.cade=cade;c.verso=verso;c.schianto=false;suono('legno_spezza',.6);suono('ramo',.4);schegge(g,x,TERRA_P2-TAGLIO_FE,16,['#ffd59a','#d99a54','#a86a34','#4fd0b0'],5)
}
function schiantoFe(g,c,x){ // il tronco tocca terra: vero una volta sola
 if(c.taglio==null||c.schianto||due-c.taglio<c.cade)return false;
 c.schianto=true;suono('masso',.55);scuoti(g,7,280,true);for(let i=0;i<7;i++)schegge(g,x+c.verso*(60+50*i),TERRA_P2-16,4,['#4fd0b0','#7a5fd0','#c9a06a','#8a6a4a'],4);return true
}

// --- Tappa 1: lo scontro. Il fiore e' a destra, la sorgente tappata dal masso e' a sinistra: la macchina deve finire fra i due
const FIORE_FE=496,FONTE_FE=150,PRESO_FE=10000;
function iniziaRagno(g,q){
 vaiP2(q,'arrivo');g.inScena=true;clearKeys();g.jonny_x=470;
 const r=q.ragno=nuovoRagnoFe(-760);Object.assign(r,{stato:'arriva',notte:1,masso:3,rimbalzi:0,onde:[]});
 q.fiori=[{x:FIORE_FE,stato:'aperto',da:due,pasto:0}];
 q.tronchi=[{tipo:'albero1',x:88},{tipo:'albero2',x:262}];q.nave.x=1300;
 for(const x of[640,680,720])q.gemme.push({x,y:300,vx:0,vy:0,da:due-500,ferma:true});
 if(g.punto?.id==='p2_ragno'){ // chi riprova salta la presentazione
  Object.assign(r,{x:-328,stato:'caccia',attacca:due+1500});r.zampe.forEach(z=>{z.x+=432});q.tronchi.forEach(c=>Object.assign(c,{taglio:-1e6,cade:700,verso:1,schianto:true}));g.inScena=false;q.scontro=due
 }
}
const vaiFe=(r,stato)=>{r.stato=stato;r.da=due};
function vitaRagno(g,q,t,una,vivi,ctx){
 const r=q.ragno,s=due-r.da,jx=g.jonny_x+34,x0=r.x;let v=0;
 r.trema=false;r.a=tra(r.a,0,.1);r.giu=tra(r.giu,0,.08);r.giri=tra(r.giri,r.acceso?.22:0,.06);r.braccioVa=-.55;
 q.notte=tra(q.notte??0,r.stato==='arriva'||r.acceso&&!r.aperto?.62:.34,.03);
 if(r.stato==='arriva'){
  if(g.animazione&&t>700)g.animazione.verso=-1;
  if(una('rombo',t>300)){suono('terremoto',.5);suono('ombra',.5);scuoti(g,3,2600)}
  if(una('primo',t>1500)){q.tronchi[0].trema=true;suono('motosega',.5)}if(una('giu1',t>2100))abbattiFe(g,q.tronchi[0],q.tronchi[0].x,1,720);
  if(una('secondo',t>3000)){q.tronchi[1].trema=true;suono('motosega',.6)}if(una('giu2',t>3500)){abbattiFe(g,q.tronchi[1],q.tronchi[1].x,1,760);suono('mostro_ruggito',.5)}
  v=t<1000?0:t<3300?2.2:1.7;if(r.x>-330)v=0;r.x+=v;r.braccioVa=t>1400&&t<3700?.12+.1*Math.sin(due/90):-.6;
  if(una('parla',t>5000))diceP2(q,'FOUND YOU, KID!\nI WILL CUT THIS JUNGLE DOWN TO GET YOU!',2700,()=>[240,cimaFe(r)+30],'soldato_voce_1');
  if(t>7900){vaiFe(r,'caccia');r.attacca=due+900;g.inScena=false;clearKeys();q.scontro=due}
 }else if(r.stato==='caccia'){
  const vuole=max(-330,min(128,jx-SPALLA_FE[0]-BRACCIO_L-6));v=max(-1.7,min(1.9,(vuole-r.x)*.05));r.x+=v;
  // una zampa davanti finisce nel fiore
  const f=q.fiori[0],z=r.zampe.find(z=>z.h===2&&!z.su&&abs(z.x-f.x)<42);
  if(z&&f.stato==='aperto'&&due-f.da>500&&r.x>30){
   f.stato='chiuso';f.da=due;f.pasto=0;z.presa=true;z.x=f.x;vaiFe(r,'preso');suono('croc_morso',.7);suono('metallo',.5);scuoti(g,9,420);schegge(g,f.x,TERRA_P2-60,22,['#ff8ac0','#ff4a9a','#ffffff','#ffe45c'],5);
   if(!q.fatti.lagna){q.fatti.lagna=true;diceP2(q,'LET GO OF MY LEG, YOU WEED!',1900,()=>[puntoFe(r,...CUPOLA_FE)[0],cimaFe(r)+30],'soldato_voce_2')}
  }else if(due>r.attacca&&r.x>-300){
   const d=jx-lamaFe(r)[0];r.pesta=!r.pesta&&d<240;vaiFe(r,r.pesta?'sale':'mira');suono(r.pesta?'mostro_ruggito':'motosega',.5)
  }
 }else if(r.stato==='mira'){ // la lama si alza e gira piu' forte, poi spazza rasoterra
  r.giri=.75;r.braccioVa=-1.05;r.a=tra(r.a,-.05,.2);if(s>720){vaiFe(r,'sega');suono('motosega',.7)}
 }else if(r.stato==='sega'){
  const u=min(1,s/620);r.giri=.9;r.braccio=tra(-1,.92,dolce(min(1,u*1.6)));r.braccioVa=r.braccio;v=u<.75?6.2:0;r.x=min(170,r.x+v);r.a=tra(r.a,.07,.2);
  const [lx,ly]=lamaFe(r);if(ly>TERRA_P2-74)scintilleFe(g,lx+10,TERRA_P2-4);
  if(!g.inScena&&Math.hypot(lx-jx,ly-(g.jonny_y+54))<76&&u>.2)feritoP2(g,14,r.x);
  if(s>760){vaiFe(r,'caccia');r.attacca=due+casoP2(1300,2000)}
 }else if(r.stato==='sale'){ // si impenna e ricade: l'onda corre per terra
  const u=min(1,s/700);r.a=-.13*dolce(u);r.giu=-34*dolce(u);if(s>820){vaiFe(r,'pesta');r.a=.05;r.giu=26;suono('masso',.7);suono('metallo',.4);scuoti(g,11,420,true);const x=r.x+ANCHE_FE[2]+80;r.onde.push({x,v:6.4,da:due},{x,v:-6.4,da:due})}
 }else if(r.stato==='pesta'){r.giu=tra(r.giu,0,.12);if(s>520){vaiFe(r,'caccia');r.attacca=due+casoP2(1200,1900)}}
 else if(r.stato==='preso'){
  const f=q.fiori[0];f.da=due-600;r.x=tra(r.x,FIORE_FE-ANCHE_FE[2]-68,.05);r.trema=true;r.a=.05+.02*Math.sin(due/70);r.giu=14;r.braccioVa=-.75+.2*Math.sin(due/110);
  if(Math.floor(due/40)%9===0)schegge(g,f.x+casoP2(-20,20),TERRA_P2-90,1,['#ffe45c','#ff9a2a'],3);
  const w=q.getti[0];
  if(w?.su&&(due+w.seme)%CICLO_P2>420){ // la sorgente sotto la caldaia
   vaiFe(r,'spento');r.acceso=false;q.frase=null;suono('vapore',.8);suono('acqua_tuffo',.6);scuoti(g,8,600);g.score+=300;diceP2(q,'THE ENGINE! IT IS DROWNED!',2200,()=>[puntoFe(r,...CUPOLA_FE)[0],cimaFe(r)+30],'soldato_voce_2')
  }else if(s>PRESO_FE){f.stato='aperto';f.da=due;for(const z of r.zampe)z.presa=false;vaiFe(r,'caccia');r.attacca=due+900;suono('mostro_ruggito',.5);scuoti(g,7,300);r.x-=30}
 }else if(r.stato==='spento'){ // fermo e accucciato: la frusta arriva alla maniglia
  r.giu=tra(r.giu,64,.05);r.a=.04;r.braccioVa=.75;
  const [mx,my]=puntoFe(r,...MANIGLIA_FE);
  if(tap.KeyS&&!g.inScena&&!g.is_jumping&&abs(jx-mx)<190&&s>500){delete g.keys.KeyS;vaiFe(r,'aggancia');r.salto=[g.jonny_x,g.jonny_y];g.inScena=true;clearKeys();g.jonny_whip_sound.stop();g.jonny_whip_sound.play();suono('corda',.6)}
 }else if(r.stato==='aggancia'){
  r.giu=64;r.a=.04;r.braccioVa=.75;const [mx,my]=puntoFe(r,...MANIGLIA_FE),u=dolce((s-160)/480);
  g.is_jumping=true;g.jump_count=int(tra(11,-10,u));g.jonny_x=tra(r.salto[0],mx-34,u);r.jy=tra(r.salto[1],my-PIEDI+6,u)-60*Math.sin(u*Math.PI);
  if(s>660){r.sopra=true;r.jy=null;q.alto=0;g.is_jumping=false;g.jump_count=15;g.inScena=false;vaiFe(r,'schiena');suono('golem_passo',.4);r.segaDa=due+1500;clearKeys()}
 }else if(r.stato==='schiena')schienaRagno(g,q,r,s,una);
 else if(r.stato==='buttato'){
  if(una('dentro',s>700)){r.salto=[g.jonny_x,g.jonny_y];g.is_jumping=true;suono('jonny_salto',.5)}
  if(s>700&&s<1240){const u=(s-700)/540,[cx,cy]=puntoFe(r,396,26);g.jonny_x=tra(r.salto[0],cx,u);r.jy=tra(r.salto[1],cy,u)-70*Math.sin(u*Math.PI);g.jump_count=int(tra(11,-10,u))}
  if(una('seduto',s>=1240)){g.nascosto=true;g.is_jumping=false;g.jump_count=15;suono('legno_incastro',.6);suono('metallo',.3)}
  if(una('via',s>1900)){suono('motosega',.6);suono('mostro_ruggito',.4);r.acceso=true}
  if(s>2100){r.giri=.7;r.braccioVa=-.4+.3*Math.sin(due/120);v=min(6,(s-2100)*.006);r.x+=v}
  if(g.nascosto){g.jonny_x=puntoFe(r,396,0)[0];r.jy=cimaFe(r)+26}
 }
 r.braccio=tra(r.braccio,r.braccioVa,.12);r.corre=v;passiFe(g,r,r.x-x0);
 // le onde d'urto
 r.onde=r.onde.filter(o=>{
  o.x+=o.v;if(o.x<-40||o.x>840||due-o.da>1900)return false;schegge(g,o.x,TERRA_P2-6,1,['#c9a06a','#8a6a4a','#4fd0b0'],3);
  if(!g.inScena&&!o.preso&&abs(o.x-jx)<24&&q.alto<34&&!r.sopra){o.preso=true;feritoP2(g,10,o.x-o.v*9)}return true
 });
 rimbalziFe(g,q,r);
 // il masso che tappa la sorgente: tre colpi, di frusta o di pistola
 q.frustate=colpita=>{
  if(r.masso>0&&colpita(r,FONTE_FE-50,TERRA_P2-52,100,52))colpoMasso(g,q,r);
  if(r.stato==='schiena'){const [cx,cy]=puntoFe(r,...CUPOLA_FE);if(due-r.colpito>330&&colpita(r.zampe[0],cx-50,cy-60,90,110))colpoVetro(g,q,r,cx,cy)}
  else if(r.stato!=='arriva'&&!r.sopra)for(const z of r.zampe)if(!z.dietro&&due-(z.clang??0)>250&&colpita(z,z.x-16,TERRA_P2-90,32,90)){z.clang=due;clangFe(g,z.x,TERRA_P2-50)}
 }
}
function colpoMasso(g,q,r){
 r.masso--;r.massoDa=due;suono('masso',.5);scuoti(g,4,160);schegge(g,FONTE_FE,TERRA_P2-30,14,['#7dfff0','#6a5f88','#443c5c','#ffffff'],4.5);
 if(r.masso<=0){suono('eruzione',.4);schegge(g,FONTE_FE,TERRA_P2-24,30,['#7dfff0','#6a5f88','#443c5c','#d6f1ff'],7);g.score+=100;q.getti.push({x:FONTE_FE,seme:2*CICLO_P2-700-due%CICLO_P2})}
}
function rimbalziFe(g,q,r){ // le pallottole contro la corazza; sul masso invece contano
 const y=cimaFe(r),dentro=p=>p.x>r.x+20&&p.x<r.x+488&&p.y>y+(p.x>r.x+372?22:48)&&p.y<y+136;
 for(const l of[g.bullets,g.arco?.dardi??[]])for(let i=l.length-1;i>=0;i--){
  const p=l[i];
  if(r.masso>0&&abs(p.x-FONTE_FE)<44&&p.y>TERRA_P2-60){l.splice(i,1);colpoMasso(g,q,r)}
  else if(r.stato!=='arriva'&&dentro(p)){l.splice(i,1);clangFe(g,p.x,p.y);r.rimbalzi++}
 }
}
function colpoVetro(g,q,r,x,y){
 r.vetro--;r.colpito=due;suono('crepa',.7);scuoti(g,6,220);schegge(g,x-20,y,18,['#ffffff','#bfe8ff','#7ab8ff','#ffd59a'],5);
 if(r.vetro>0){if(r.vetro===2)diceP2(q,'STOP HITTING MY WINDOW!',1700,()=>[x,y-10],'soldato_voce_2');return}
 r.aperto=true;r.sega_su=null;q.frase=null;suono('eruzione',.5);scuoti(g,12,600);schegge(g,x,y,46,['#ffffff','#bfe8ff','#7ab8ff','#ffd84a'],8);g.score+=500;lasciaGemme(q,x-60,y-20,8);
 q.soldati.push({x:x-PERNO_S,y:y-60,vita:0,i:0,stato:'colpito',verso:-1,da:due,morto:due,colpito:due,lancio:{vx:4.6,vy:-14}});suono('soldato_morte',.6);
 diceP2(q,'HEY! THAT IS MY SPIDER!',2000,()=>[720,150],'soldato_voce_1');g.inScena=true;clearKeys();vaiFe(r,'buttato')
}
function schienaRagno(g,q,r,s,una){ // il motore riparte: la macchina scalcia e la sega le corre lungo la schiena
 if(una('riparte',s>500)){r.acceso=true;suono('mostro_ruggito',.6);suono('motosega',.5);scuoti(g,8,500);for(const z of r.zampe)z.presa=false;q.fiori[0].stato='aperto';q.fiori[0].da=due;q.getti=[];diceP2(q,'WHAT? GET OFF MY SPIDER!',1900,()=>[puntoFe(r,...CUPOLA_FE)[0],cimaFe(r)],'soldato_voce_1')}
 if(s<500){r.giu=64;return}
 r.x=tra(r.x,150+60*Math.sin(due/1300),.03);r.braccioVa=-.35+.3*Math.sin(due/190);
 const c=s%4300,scalcia=s>2600&&c>2900;r.a=scalcia?-.10*Math.sin(min(1,(c-2900)/300)*Math.PI/2)+.015*Math.sin(due/45):.02*Math.sin(due/260);r.trema=scalcia;
 if(scalcia){if(Math.floor(c/1000)!==r.nitro){r.nitro=Math.floor(c/1000);suono('terremoto',.3,700)}if(!g.is_jumping)g.jonny_x-=1.9} // si impenna: chi sta fermo scivola indietro
 else r.nitro=-1;
 g.jonny_x+=r.x-(r.xp??r.x);r.xp=r.x; // sulla schiena si viaggia con lei
 if(r.sega_su==null){if(due>r.segaDa-650&&due<=r.segaDa){const [x,y]=puntoFe(r,372,SCHIENA_Y);scintilleFe(g,x,y)}else if(due>r.segaDa){r.sega_su=392;r.presaSega=false;suono('motosega',.6)}}
 else{
  r.sega_su-=3.6;const [x,y]=puntoFe(r,r.sega_su,SCHIENA_Y);scintilleFe(g,x+20,y);
  if(!r.presaSega&&!g.inScena&&abs(x-g.jonny_x-34)<44&&q.alto<40){r.presaSega=true;feritoP2(g,12,x);g.jonny_x-=26}
  if(r.sega_su<96){r.sega_su=null;r.segaDa=due+casoP2(1300,1900)}
 }
}
function dietroRagno(g,q,ctx){
 const r=q.ragno;
 q.tronchi.forEach(c=>{schiantoFe(g,c,c.x);alberoFe(ctx,c,c.x)});
 const n=q.notte*(1-.0*r.x);ctx.fillStyle='rgba(8,8,34,'+n+')';ctx.fillRect(0,0,800,600);
 fioriP2(g,q,ctx);gettiP2(g,q,ctx);
 if(r.masso>0){const im=disP2('masso'),k=.68,z=due-(r.massoDa??-1e9)<160?3*Math.sin(due/14):0;ctx.drawImage(im,int(FONTE_FE-im.width*k/2+z),int(TERRA_P2+4-im.height*k),im.width*k,im.height*k);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,FONTE_FE-6,TERRA_P2-30,(r.stato==='preso'?70:46)+8*Math.sin(due/160),'90,255,240',r.stato==='preso'?.9:.5);ctx.restore();
  for(let i=0;i<5;i++){const v=(due/500+caso(i))%1;ctx.globalAlpha=1-v;ctx.fillStyle='#bfe8ff';ctx.fillRect(int(FONTE_FE-40+80*caso(i+7)),int(TERRA_P2-6-30*v),3,3)}ctx.globalAlpha=1} // l'acqua spinge da sotto
 disegnaRagnoFe(ctx,r,r.aperto?g.nascosto?guidaJonny(g):null:pilotaFe);
 for(const o of r.onde){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,o.x,TERRA_P2-10,34,'255,200,120',.6);ctx.restore();ctx.fillStyle='#ffe0a0';for(let i=0;i<4;i++)ctx.fillRect(int(o.x-Math.sign(o.v)*i*9-3),int(TERRA_P2-8-(26-i*6)*abs(Math.sin(due/50+i))),7,int((26-i*6)*abs(Math.sin(due/50+i)))+6)}
 if(r.stato==='spento'){const [x,y]=puntoFe(r,...MANIGLIA_FE);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,34+8*Math.sin(due/120),'255,220,90',.9);ctx.restore();stella(ctx,int(x),int(y),int(8+4*Math.sin(due/110)))}
 if(r.stato==='aggancia'){const [x,y]=puntoFe(r,...MANIGLIA_FE);lineaFrusta(ctx,g.jonny_x+44,(r.jy??g.jonny_y)+34,x,y,due-r.da<240?9*(1-(due-r.da)/240):0)}
}
function avvisiRagno(g,q,t,ctx){
 const r=q.ragno,s=due-r.da;
 if(r.stato==='arriva'){if(t>5000&&t<7900)fasciaBassaFe(ctx,t-5000,'THE IRON SPIDER','BULLETS WILL NOT STOP IT');return}
 if(q.frase&&r.stato!=='schiena');else if(r.stato==='preso')consiglio(g,r.masso>0?'QUICK! BREAK THE GLOWING STONE':'WATER IS COMING...');
 else if(r.stato==='spento')consiglio(g,abs(g.jonny_x+34-puntoFe(r,...MANIGLIA_FE)[0])<190?'S: WHIP THE HANDLE AND CLIMB':'GET CLOSER TO THE HANDLE');
 else if(r.stato==='schiena')consiglioBasso(ctx,g.jonny_x+34<puntoFe(r,CUPOLA_FE[0]-112,0)[0]?'JUMP THE SAW, REACH THE GLASS':'S: BREAK THE GLASS');
 else if(r.stato!=='aggancia'&&!r.aperto&&due-q.scontro>1200)consiglio(g,r.rimbalzi>2&&s<3000&&Math.floor(due/3000)%2?'BULLETS BOUNCE OFF IT':'LURE IT ONTO THE BITING FLOWER');
 if(['mira','sale'].includes(r.stato)&&!r.sopra){const [x,y]=r.stato==='mira'?lamaFe(r):puntoFe(r,343,-10),z=scritta('!',6,'#ffffff','#ff4a30');ctx.drawImage(z,int(max(20,x-z.width/2)),int(max(60,y-80+4*Math.sin(due/50))))}
}
function fasciaBassaFe(ctx,t,titolo,sotto){ctx.save();ctx.translate(0,340);fasciaTitolo(ctx,t,titolo,sotto,'#ff7a3a');ctx.restore()}

// --- Tappa 2: guida Jonny. Il legno si sega (S), la pietra si salta (SPAZIO); a destra e a sinistra si accelera e si frena
const FRONTE_FE=488,CASA_FE=-116,FINE_GUIDA=10300;
const PERCORSO_FE=[
 ['albero1',1250],['albero2',1800],['soldati',2060,3],['masso',2620],['soldati',2900,2],['barili',3380],['soldati',3640,3],['barricata',4060],['albero1',4420],
 ['masso',4900],['torretta',5420],['soldati',5560,2],['albero2',5960],['albero1',6170],['masso',6640],['barili',7080],['soldati',7330,4],
 ['bomba',7420],['barricata',7820],['bomba',8080],['albero2',8330],['masso',8760],['torretta',9160],['barili',9430],['soldati',9660,4],['albero1',9860],['albero2',10060]
];
function iniziaGuida(g,q){
 vaiP2(q,'guida');g.nascosto=true;g.inScena=true;clearKeys();g.colpito=null;
 const r=q.ragno=nuovoRagnoFe(-620);Object.assign(r,{stato:'guida',aperto:true,v:6.2,sega:-1e9,fila:0,filaDa:-1e9,migliore:0,onde:[],notte:.35,distrutti:0});
 q.nave.x=1300;q.cam=-320;q.cose=PERCORSO_FE.flatMap(([tipo,x,n])=>tipo==='soldati'?Array.from({length:n},(_,i)=>({tipo:'soldato',x:x+i*46,i,v:casoP2(3.1,3.9)})):[{tipo,x}]).map(c=>({...c,albero:c.tipo.startsWith('albero')}))
}
const largaFe={albero1:24,albero2:24,barricata:40,barili:34,torretta:44,masso:66,soldato:14};
function filaFe(g,q,r,x,y,punti){
 r.fila=due-r.filaDa<3200?r.fila+1:1;r.filaDa=due;r.migliore=max(r.migliore,r.fila);r.distrutti++;g.score+=punti+10*min(20,r.fila);if(r.fila%5===0)lasciaGemmeFe(q,x,y,3)
}
function lasciaGemmeFe(q,x,y,n){for(let i=0;i<n;i++)q.gemme.push({x,y,vx:casoP2(3,7),vy:casoP2(-8,-5),da:due})}
function lanciaFe(g,q,c,x,vx){c.via=due;q.soldati.push({x:x-PERNO_S,y:TERRA_P2-94,vita:0,i:c.i,stato:'colpito',verso:-1,da:due,morto:due,colpito:due,lancio:{vx:vx??casoP2(3,8),vy:casoP2(-19,-13)}});suono('soldato_morte',.4,120)}
function scoppioBarili(g,q,r,c,x,mio){ // i barili fanno saltare tutto quello che hanno vicino
 c.via=due;scoppioP2(g,q,x,TERRA_P2-46,1.7);filaFe(g,q,r,x,TERRA_P2-60,60);lasciaGemmeFe(q,x,TERRA_P2-60,2);
 for(const o of q.cose){const d=o.x-q.cam-x;if(o===c||o.via!=null||abs(d)>210)continue;if(o.tipo==='soldato'){lanciaFe(g,q,o,o.x-q.cam,d>0?6:-2);filaFe(g,q,r,x,300,40)}else if(o.albero&&o.taglio==null)abbattiFe(g,o,o.x-q.cam,1,560);else if(o.tipo==='barricata'||o.tipo==='torretta')rompiFe(g,q,r,o,o.x-q.cam)}
 if(mio)urtoFe(g,q,r,12,x)
}
function rompiFe(g,q,r,c,x){
 c.via=due;suono('legno_spezza',.6);scuoti(g,5,200);schegge(g,x,TERRA_P2-60,26,['#ffd59a','#a86a34','#6d3d1c','#c03028'],7);filaFe(g,q,r,x,TERRA_P2-80,70);
 if(c.tipo==='torretta'){c.taglio=due;for(let i=0;i<2;i++)lanciaFe(g,q,{i},x+20*i,casoP2(2,7))}
}
function urtoFe(g,q,r,danno,x){if(due-(r.urto??-1e9)<700)return;r.urto=due;r.v=2;r.fila=0;feritoP2(g,danno,x);suono('metallo',.7);suono('masso',.5);scuoti(g,11,380);schegge(g,r.x+FRONTE_FE,TERRA_P2-120,20,['#ffffff','#ffe45c','#ff9a2a','#8a90a8'],6)}
function vitaGuida(g,q,t,una,vivi,ctx){
 const r=q.ragno,k=keys,pronto=t>900,fine=q.cam>FINE_GUIDA-500;delete tap.KeyA;
 // comandi
 const su=pronto&&(tap.Space||tap.ArrowUp),taglia=pronto&&(tap.KeyS||k.KeyS&&due-r.sega>560);
 r.v=tra(r.v,due-(r.urto??-1e9)<450?2:fine?7:k.ArrowRight?8.4:k.ArrowLeft?4.3:6.4,.07);
 if(su&&r.alto<=0){r.vy=11.3;r.alto=.1;suono('vapore',.45,300);suono('mostro_ruggito',.25,400);for(const z of r.zampe)schegge(g,z.x,TERRA_P2-4,3,['#c9a06a','#8a6a4a'],3)}
 if(taglia&&due-r.sega>430){r.sega=due;suono('motosega',.6)}
 if(r.alto>0){r.alto+=r.vy;r.vy-=.53;if(r.alto<=0){r.alto=0;tonfoFe(g,q,r)}}
 const s=due-r.sega,attiva=s>40&&s<330;r.giri=s<420?.95:.3;r.braccio=s<120?tra(-.35,-.8,s/120):s<330?tra(-.8,.55,dolce((s-120)/170)):tra(r.braccio,-.35,.14);
 r.a=tra(r.a,r.alto>0?-.012*r.vy:s<330?.05:.012*Math.sin(due/120),.2);r.giu=r.alto>0?0:tra(r.giu,due-(r.tonfo??-1e9)<200?26:4*abs(Math.sin(due/95)),.3);
 // avanti
 const casa=CASA_FE+(r.v-6.4)*16;r.x=t<1500?tra(-620,CASA_FE,dolce(t/1500)):tra(r.x,casa,.05);r.corre=r.v;
 g.jonny_x=r.x+396;scorriP2(g,q,r.v);g.jonny_x=r.x+396;for(const z of r.zampe)for(const n of['x','x0','x1'])if(z[n]!=null)z[n]-=r.v;
 passiFe(g,r,r.v*.35);r.jy=cimaFe(r)+26;
 const davanti=r.x+FRONTE_FE,lama=davanti+(attiva?188:0),alza=r.alto;
 for(const c of q.cose){
  const x=c.x-q.cam;if(x>940||c.via!=null&&!c.albero||x<-500)continue;
  const l=largaFe[c.tipo]??0;
  if(c.tipo==='soldato'){ // scappano, ma piu' piano di lei
   if(x<790)c.x+=c.v;if(x>davanti-330&&x<davanti+(attiva?150:16)&&(alza<60)){lanciaFe(g,q,c,x);filaFe(g,q,r,x,TERRA_P2-60,40)}continue
  }
  if(c.tipo==='bomba'){if(x<700+(r.v-6.4)*20){c.via=due;bombaP2(q,x-90);q.nave.x=max(q.nave.x>900?860:q.nave.x,x-140)}continue}
  if(c.albero){if(schiantoFe(g,c,x)&&c.mio)for(const o of q.cose){const d=o.x-c.x;if(o.via==null&&d>20&&d<400){if(o.tipo==='soldato'){lanciaFe(g,q,o,o.x-q.cam);filaFe(g,q,r,x+200,300,40)}else if(o.tipo==='barili')scoppioBarili(g,q,r,o,o.x-q.cam);else if(['barricata','torretta'].includes(o.tipo))rompiFe(g,q,r,o,o.x-q.cam)}}if(c.taglio!=null)continue}
  if(x-l>lama||x+l<r.x+300)continue;
  if(c.tipo==='masso'){
   if(x-l<davanti&&x+l>r.x+320){if(alza<=0&&(r.tonfo===due||due-(r.tonfo??-1e9)<60))spaccaFe(g,q,r,c,x);else if(alza<=0&&x>davanti-90){urtoFe(g,q,r,14,x);spaccaFe(g,q,r,c,x,true)}}
   else if(attiva&&!c.clang&&x-l<lama-20){c.clang=true;clangFe(g,x-l,TERRA_P2-50,16)}continue
  }
  if(attiva&&x-l<lama){
   if(c.albero){c.mio=true;abbattiFe(g,c,x,1,560);filaFe(g,q,r,x,TERRA_P2-100,80);lasciaGemmeFe(q,x,TERRA_P2-140,1)}
   else if(c.tipo==='barili'){c.via=due;suono('legno_spezza',.4);for(let i=0;i<3;i++)q.razzi.push({x:x+i*8,y:TERRA_P2-30-22*i,vx:8.5+i*2.2,vy:-6.5-i*1.3,a:0,c});r.lancio=due}
   else rompiFe(g,q,r,c,x);
   continue
  }
  if(x-l<davanti&&alza<46){if(c.albero){abbattiFe(g,c,x,1,520);urtoFe(g,q,r,12,x)}else if(c.tipo==='barili')scoppioBarili(g,q,r,c,x,true);else{rompiFe(g,q,r,c,x);urtoFe(g,q,r,10,x)}}
  else if(c.albero&&x-l<davanti){abbattiFe(g,c,x,1,520);urtoFe(g,q,r,12,x)} // un albero non si salta
 }
 // i barili lanciati dalla sega
 q.razzi=q.razzi.filter(b=>{b.x+=b.vx-r.v*.35;b.y+=b.vy;b.vy+=.5;b.a+=.25;if(b.y<TERRA_P2-14)return true;const f={x:b.x+q.cam};scoppioBarili(g,q,r,f,b.x);return false});
 // le bombe del dirigibile: si schivano accelerando, frenando o saltando
 for(const b of q.bombe)if(!b.contata&&due-b.da>1035){b.contata=true;if(b.x>r.x+110&&b.x<davanti+40&&r.alto<44)urtoFe(g,q,r,10,b.x)}
 q.nave.x=tra(q.nave.x,q.cam>7000&&q.cam<8500?430:-420,.012);q.nave.y=56;
 if(una('voce',q.cam>6900))diceP2(q,'THAT KID STOLE THE SPIDER?!\nDROP EVERYTHING ON HIM!',2700,()=>[max(120,min(680,q.nave.x+70)),190],'soldato_voce_1');
 if(una('urla',q.cam>1500))diceP2(q,'RUN! HE IS DRIVING IT!',1700,()=>[660,TERRA_P2-60],'soldato_allarme');
 q.cose=q.cose.filter(c=>c.x-q.cam>-520)
}
function tonfoFe(g,q,r){ // ricade: quello che ha sotto o vicino non esiste piu'
 r.tonfo=due;suono('masso',.7);suono('metallo',.35);scuoti(g,12,420,true);
 for(let i=0;i<14;i++)schegge(g,r.x+130+i*34,TERRA_P2-6,2,['#c9a06a','#8a6a4a','#4fd0b0'],5);r.onda={x:r.x+330,da:due};
 for(const c of q.cose){
  const x=c.x-q.cam;if(c.via!=null||x<r.x+90||x>r.x+FRONTE_FE+190)continue;
  if(c.tipo==='soldato'){lanciaFe(g,q,c,x);filaFe(g,q,r,x,TERRA_P2-60,40)}
  else if(x<r.x+FRONTE_FE+40){if(c.tipo==='masso')spaccaFe(g,q,r,c,x);else if(c.tipo==='barili')scoppioBarili(g,q,r,c,x);else if(c.tipo==='barricata'||c.tipo==='torretta')rompiFe(g,q,r,c,x)}
 }
}
function spaccaFe(g,q,r,c,x,male){c.via=due;suono('masso',.6);schegge(g,x,TERRA_P2-36,34,['#7dfff0','#6a5f88','#443c5c','#ffffff'],7);if(!male){filaFe(g,q,r,x,TERRA_P2-80,90);lasciaGemmeFe(q,x,TERRA_P2-60,2)}}
function sfondoGuida(ctx,g,q){ // il cielo va piano, il bosco di mezzo piu' svelto, la terra con la macchina
 const im=disP2('giungla'),riga=(cam,y,h)=>{for(let i=Math.floor(cam/800);i<=Math.floor(cam/800)+1;i++){const x=int(i*800-cam);if(i%2){ctx.save();ctx.translate(x+800,0);ctx.scale(-1,1);ctx.drawImage(im,0,y,800,h,0,y,800,h);ctx.restore()}else ctx.drawImage(im,0,y,800,h,x,y,800,h)}};
 riga(q.cam*.16,0,404);
 const m=q.cam*.5;for(let i=Math.floor(m/210)-1;i<m/210+4;i++){const a=caso(i+3),n=disP2(a<.5?'albero1_b':'albero2_b');ctx.drawImage(n,int(i*210+130*caso(i+31)-m-n.width/2),int(412-n.height+20*caso(i+17)))}
 riga(q.cam,402,198);ctx.fillStyle='rgba(10,8,40,.2)';ctx.fillRect(0,0,800,402)
}
function dietroGuida(g,q,ctx){
 const r=q.ragno;
 for(const c of q.cose){
  const x=c.x-q.cam;if(x<-560||x>1000)continue;
  if(c.albero)alberoFe(ctx,c,x);
  else if(c.tipo==='torretta'&&c.taglio!=null){const u=min(1,(due-c.taglio)/520),im=disP2('torretta');if(u<1){ctx.save();ctx.globalAlpha=1-u*u;ctx.translate(x,TERRA_P2);ctx.rotate(1.4*u*u);ctx.drawImage(im,-im.width/2,4-im.height);ctx.restore()}}
  else if(c.via!=null||c.tipo==='bomba')continue;
  else if(c.tipo==='soldato'){ctx.fillStyle='rgba(8,10,22,.35)';ctx.beginPath();ctx.ellipse(x,TERRA_P2-1,22,5,0,0,7);ctx.fill();figuraSoldato(ctx,'corsa',Math.floor(due/52+c.i*3)%8,int(x-PERNO_S),TERRA_P2-94,x<790?1:-1)}
  else{const im=disP2(c.tipo);if(c.tipo==='torretta')figuraSoldato(ctx,'mira',Math.floor(due/260)%2,int(x-PERNO_S-6),TERRA_P2-238,-1,.86);ctx.drawImage(im,int(x-im.width/2),TERRA_P2+5-im.height);
   if(c.tipo==='masso'){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,TERRA_P2-34,60+8*Math.sin(due/130),'90,255,240',.55);ctx.restore()}}
 }
 if(r.onda&&due-r.onda.da<330){const u=(due-r.onda.da)/330;ctx.globalAlpha=1-u;ctx.strokeStyle='#ffe0a0';ctx.lineWidth=7*(1-u)+1;ctx.beginPath();ctx.ellipse(r.onda.x,TERRA_P2-4,60+260*u,8+16*u,0,0,7);ctx.stroke();ctx.globalAlpha=1}
 disegnaRagnoFe(ctx,r,guidaJonny(g));
 const s=due-r.sega;if(s>90&&s<330){const [x,y]=puntoFe(r,...SPALLA_FE);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55*(1-(s-90)/240);ctx.strokeStyle='#ffe9b0';ctx.lineWidth=26;ctx.beginPath();ctx.arc(x,y,BRACCIO_L+36,-.8,r.braccio+.1);ctx.stroke();ctx.restore()} // la scia della lama
 for(const b of q.razzi){const im=disP2('barili');ctx.save();ctx.translate(int(b.x),int(b.y));ctx.rotate(b.a);ctx.drawImage(im,20,0,36,42,-18,-21,36,42);ctx.restore();fuochino(ctx,due,b.x,b.y-10,.9,3)}
}
function avvisiGuida(g,q,t,ctx){
 const r=q.ragno,vicino=q.cose.find(c=>c.via==null&&c.taglio==null&&!['soldato','bomba'].includes(c.tipo)&&c.x-q.cam>r.x+FRONTE_FE-20),d=vicino?vicino.x-q.cam-r.x-FRONTE_FE:1e9;
 if(t<2300)fasciaTitolo(ctx,t,'YOUR TURN!','S: SAW   SPACE: HEAVY JUMP','#ffb040');
 else if(q.frase&&q.cam>2200);
 else if(q.cam<3300&&d<430){consiglio(g,vicino.tipo==='masso'?'STONE! SPACE: JUMP ON IT':vicino.tipo==='barili'?'S: LAUNCH THE BARRELS':'S: SAW THE WOOD');}
 else if(q.bombe.length&&q.cam<8000)consiglio(g,'BOMBS! SPEED UP, SLOW DOWN OR JUMP');
 if(r.fila>1&&due-r.filaDa<1600){const s=scritta('WRECK X'+r.fila,min(6,3+r.fila*.25)|0,'#ffffff','#ff8a2a'),z=1+.5*max(0,1-(due-r.filaDa)/160);ctx.drawImage(s,int(780-s.width*z),int(204-s.height*z/2),int(s.width*z),int(s.height*z))}
}

// --- Tappa 3, all'inizio del ponte: pesa troppo. Jonny salta fuori con la frusta, la macchina precipita
function iniziaPonteRagno(g,q){
 const r=q.ragno=nuovoRagnoFe(-560);Object.assign(r,{aperto:true,stato:'ponte',notte:.12});g.nascosto=true;g.inScena=true;clearKeys();vaiP2(q,'ragno')
}
const SALTA_FE=[34,300];
function vitaPonteRagno(g,q,t,una,ctx){
 const r=q.ragno,x0=r.x;delete tap.KeyA;
 if(t<1900)r.x=tra(-560,-70,dolce(t/1900));
 r.braccioVa=-.45;r.giri=.25;r.corre=t<1900?4:0;r.trema=t>1500&&!r.cade;
 if(una('scricchiola',t>1100)){suono('legno_spezza',.5);suono('terremoto',.5);scuoti(g,5,1500)}
 if(una('cede',t>2100)){suono('legno_spezza',.7);suono('metallo',.4);scuoti(g,9,900);for(let i=-1;i<12;i++)rompiP2(q,i,i*26)}
 if(t>2100&&!r.salta){r.a=tra(r.a,-.2,.05);r.giu=tra(r.giu,70,.03);for(const z of r.zampe)if(z.h<2){z.presa=true;z.su=tra(z.su,-60,.05)}
  if(tap.KeyS||tap.Space||t>5200){r.salta=due;r.cade=.5;g.nascosto=false;q.frase=null;const [a,b]=puntoFe(r,396,26);r.salto=[a,b];g.is_jumping=true;g.jonny_whip_sound.stop();g.jonny_whip_sound.play();suono('jonny_salto',.6);suono('corda',.5);for(let i=11;i<27;i++)rompiP2(q,i,220+(i-11)*30)}}
 if(r.salta){
  const s=due-r.salta,u=min(1,s/900);r.cade+=.32;r.y2=(r.y2??0)+r.cade;r.giu=70+r.y2;r.a-=.006;for(const z of r.zampe){z.su-=r.cade;z.x-=.4}
  g.jonny_x=tra(r.salto[0],594,u);r.jy=tra(r.salto[1],TERRA_P2-PIEDI,u*u)-120*Math.sin(u*Math.PI);g.jump_count=int(tra(12,-12,u));
  if(una('tonfo',s>820)){suono('eruzione',.6);suono('masso',.7);scuoti(g,14,900);scoppioP2(g,q,max(120,r.x+300),620,2.2)}
  if(s>900){g.is_jumping=false;g.jump_count=15;q.alto=0;r.jy=null;if(s>1000){g.inScena=false;q.ragno=null;clearKeys();vaiP2(q,'fuga');q.crollo=440;q.fatti={};return}}
 }
 r.braccio=tra(r.braccio,r.braccioVa,.1);if(!r.salta)passiFe(g,r,r.x-x0);
 if(g.nascosto){g.jonny_x=puntoFe(r,396,0)[0];r.jy=puntoFe(r,396,26)[1]}
}
function disegnaPonteRagno(g,q,ctx){
 const r=q.ragno;if(!r)return;disegnaRagnoFe(ctx,r,g.nascosto?guidaJonny(g):null);
 if(r.salta&&due-r.salta<760)lineaFrusta(ctx,g.jonny_x+44,r.jy+24,560,-10,due-r.salta<200?10*(1-(due-r.salta)/200):0)
}
function avvisiPonteRagno(g,q,t,ctx){if(t>900&&t<2100)consiglio(g,'IT IS TOO HEAVY FOR THE BRIDGE!');else if(t>2300&&!q.ragno.salta)invitoF(ctx,q,'S: WHIP OUT!',400,190,6)}

Object.assign(SUOLI_P2,{ragno:415,guida:415});
Object.assign(TAPPE_P2,{
 ragno:{poi:'guida',largo:0,inizia:iniziaRagno,sfondo:(ctx,g,q)=>sfondoStrano(ctx,q),vive:vitaRagno,dietro:dietroRagno,
  limiti:q=>{const r=q.ragno;return r.sopra?[r.x+SCHIENA_X[0]-34,r.x+SCHIENA_X[1]-34]:[6,760]},esce:(g,q)=>q.ragno.x>760,avvisi:avvisiRagno},
 guida:{poi:'ponte',largo:0,inizia(g,q){q.razzi=[];iniziaGuida(g,q)},sfondo:sfondoGuida,vive:vitaGuida,dietro:dietroGuida,limiti:()=>[-900,2000],esce:(g,q)=>q.cam>FINE_GUIDA,avvisi:avvisiGuida}
});
