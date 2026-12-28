'use strict';
// ---- Parte 2: i quartieri della citta' e i loro incarichi ------------------------------------------------------------
// Strada, tetti del mulino, giardini sospesi, belvedere: si attraversano a piedi, avanti e indietro. Ogni quartiere ha un favore
// da fare, facoltativo; solo il belvedere chiude la parte. Le x di qui sono nel fondale (1280), non sullo schermo. Disegni: p2_quartieri.py.
if(PARTE2)for(const n of['tetti','pale','giardini','belvedere','balcone','fioriera','fioriera_tonda','fiore','anello','molla','ape','ape_ali','ringhiera'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
const FAVORI_C=['ladra','uccello','fiori','spie'];
const schermoC=(q,x)=>x-q.cam;
function favoreC(g,q,nome,x,y,gemme){ // un incarico finito
 if(q.favori.has(nome))return;
 q.favori.add(nome);g.favoriP2=[...q.favori];q.favoreDa=due;g.score+=200;lasciaGemme(q,x,y,gemme);suono('vittoria',.4);schegge(g,x,y,18,['#ffe45c','#ffffff','#7dffa0'],4)
}
function favoriHud(g,ctx,q){ // una piuma d'oro per ogni favore; appena fatto lo dice anche a parole
 const p=g.tesoro10_image?.img,t=due-(q.favoreDa??-1e9);if(!p)return;
 ctx.fillStyle='rgba(20,8,26,.55)';ctx.fillRect(656,8,136,38);
 FAVORI_C.forEach((_,i)=>{const fatto=i<q.favori.size,k=i===q.favori.size-1&&t<600?1+.8*Math.sin(t/600*Math.PI):1,l=46*k,x=676+i*32;if(fatto){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,27,22,'255,200,80',.5);ctx.restore()}ctx.globalAlpha=fatto?1:.28;ctx.drawImage(p,int(x-l/2),int(27-l/2),int(l),int(l))});ctx.globalAlpha=1;
 if(t<2200){const s=scritta('FAVOR '+q.favori.size+' OF '+FAVORI_C.length,3);ctx.globalAlpha=min(1,t/160)*(1-fascia01(t,1700,2200));ctx.drawImage(s,int(792-s.width),52);ctx.globalAlpha=1}
}

// --- Le mosse di Jonny dove si sale: come muoviJonnyP2, con i ripiani. piano = [da, a, altezza dal suolo, spostamento]
function muoviJonnyQ(g,q,da,a,piani){
 const k=g.keys;
 if(q.appeso)return; // lo muove il dondolio (vitaGiardini)
 if(k.ArrowRight)g.jonny_x+=g.velocity;if(k.ArrowLeft)g.jonny_x-=g.velocity;
 if(g.is_jumping&&q.slancio)g.jonny_x+=q.slancio*=.985;else q.slancio=0;
 if(q.sopra!=null&&!g.is_jumping){
  const p=piani[q.sopra],x=g.jonny_x+34+q.cam;
  if(!p||x<p[0]-10||x>p[1]+10||k.ArrowDown&&!q.abisso){q.sopra=null;g.is_jumping=true;g.jump_count=0;if(k.ArrowDown)q.alto-=6}
  else{q.alto=p[2];g.jonny_x+=p[3]||0}
 }else if(!g.is_jumping)q.alto=0;
 g.jonny_x=max(da,min(a,g.jonny_x));
 if(!g.is_jumping){g.planata=null;if(k.Space&&!g.inScena){g.is_jumping=true;q.sopra=null;g.jump_sound.stop();g.jump_sound.play()}}
 else{
  const prima=q.alto,x=g.jonny_x+34+q.cam;
  const plana=g.costume?planaP2(g,q):null; // con le ali scende piano (parte2_armi.js)
  if(plana!=null)q.alto+=plana;
  else{q.alto+=g.jump_count**2*.2*(g.jump_count>0?1:-1);g.jump_count=max(-16,g.jump_count-1)}
  const i=g.jump_count<0?piani.findIndex(p=>x>p[0]-10&&x<p[1]+10&&prima>=p[2]-4&&q.alto<=p[2]):-1;
  if(i>=0){q.sopra=i;q.alto=piani[i][2];g.is_jumping=false;g.jump_count=15}
  else if(g.jump_count<=0&&q.alto<=0&&!q.abisso){q.alto=0;g.is_jumping=false;g.jump_count=15}
 }
 g.jonny_y=TERRA_P2-PIEDI-q.alto;
 if(k.KeyS&&!g.inScena&&due-g.last_whip_time>g.whip_cooldown&&puoFrustare(g)){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
}

// --- Strada: il vento porta via l'uccello di legno, la scimmia alata ruba le gemme del mercante
function uccelloC(ctx,x,y,k,a,luce=0){
 const im=disP2('giocattolo'),b=1+.18*Math.sin(due/45);
 if(luce){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,34*k,'255,220,110',luce);ctx.restore()}
 ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);ctx.imageSmoothingEnabled=false;ctx.scale(k,k*b);ctx.drawImage(im,-im.width/2,-im.height/2);ctx.restore()
}
function muoviLadra(q,s){ // scende, afferra il sacco, poi gira sopra la strada
 const t=due-s.da,m=q.gente.find(o=>o.n==='mercante');
 if(s.stato==='cala'){
  const u=min(1,t/950);s.x=schermoC(q,tra(m.x+520,m.x+6,dolce(u)));s.y=tra(-60,TERRA_P2-66,u*u);s.verso=-1;
  if(u>=1){s.stato='gira';s.da=due;s.bottino=5;suono('scimmia_verso',.6);suono('gemma',.4);diceP2(q,'THIEF! MY GEMS!\nSTOP THAT MONKEY!',3200,boccaC(q,m))}
  return
 }
 const X=m.x+6-300*Math.sin(t/1350),u=min(1,t/700);
 s.verso=Math.cos(t/1350)>0?-1:1;s.x=schermoC(q,X);s.y=tra(TERRA_P2-66,372-98*Math.cos(t/640+2.6),u)
}
function vitaStrada(g,q,ctx,una,jx){
 const b=q.gente.find(s=>s.n==='bambina'),m=q.gente.find(s=>s.n==='mercante'),u=q.gente.find(s=>s.n==='guardia'),dopo=(s,ms)=>s?.detto&&due-s.parlato>ms;
 if(una('vento',dopo(b,2100))){b.senza=true;q.uccello={x:b.x+b.verso*20,y:TERRA_P2-60,da:due};suono('fendente',.25);diceP2(q,'MY BIRD! THE WIND TOOK IT!',2600,boccaC(q,b));b.muta=true}
 if(q.uccello){const t=due-q.uccello.da;uccelloC(ctx,schermoC(q,q.uccello.x+.16*t+t*t*.00012),q.uccello.y-.17*t+26*Math.sin(t/210),1,.35*Math.sin(t/160));if(t>4200)q.uccello=null}
 if(una('corre',b?.senza&&due-q.uccello?.da>1000)){b.va=1420;b.vel=4.4}
 if(una('guardia',dopo(u,3000))){u.va=1420;u.muta=true}
 if(una('ladra',dopo(m,2300)&&!q.favori.has('ladra')))q.volanti.push({vola:true,scimmia:true,x:900,y:-60,vita:50,i:0,stato:'cala',da:due,colpito:-1e9,seme:1,bottino:0,verso:-1});
 const s=q.volanti[0];
 for(const o of q.volanti)if(o.vita>0)muoviLadra(q,o);
 if(una('presa',s&&s.vita<=0)){q.favori.delete('ladra');favoreC(g,q,'ladra',s.x,s.y,0);m.dice=['You stopped her! Keep the gems,\nyou earned them.','Best customer I ever had.\nAnd I sold you nothing!'];m.detto=1;diceP2(q,m.dice[0],3600,boccaC(q,m))}
 for(const o of q.volanti)disegnaScimmia(ctx,o);
 q.volanti=q.volanti.filter(o=>o.vita>0||due-o.morto<1300)
}

// --- Tetti: due ceste sulle funi portano di tetto in tetto; l'uccello gira con le pale, lo stacca la frusta
const PERNO_C=[1095,92],TETTI_C=[[32,280,177],[478,698,269],[930,1200,269]],FUNI_C=[[262,279,492,214,330,430],[688,212,942,212,752,880]]; // x,y dei due capi, poi dove va la cesta
function cestaC(i){ // [x, y del fondo, spostamento]
 const [ax,ay,bx,by,da,a]=FUNI_C[i],w=2100,x=t=>tra(da,a,.5-.5*Math.cos(t/w*Math.PI+i)),X=x(due);
 return[X,tra(ay,by,(X-ax)/(bx-ax))+90,X-x(due-1000/60)]
}
const pianiTetti=()=>[...TETTI_C,...[0,1].map(i=>{const [x,y,d]=cestaC(i);return[x-38,x+38,TERRA_P2-y,d]})];
function sfondoTetti(ctx,q){
 const c=int(q.cam),ora=due;ctx.drawImage(disP2('tetti'),c,0,800,600,0,0,800,600);
 ctx.save();ctx.translate(-c,0);
 for(let i=0;i<2;i++){
  const [ax,ay,bx,by]=FUNI_C[i],[x,y]=cestaC(i),yc=y-90;
  for(const [X,Y] of[[ax,ay],[bx,by]]){const h=(X<300?393:301)-Y;for(const [m,t] of[[0,'#26122c'],[2,'#7a4a28']]){ctx.fillStyle=t;ctx.fillRect(X-5+m,Y-8+m,10-2*m,h+8-m)}ctx.fillStyle='#b9793f';ctx.fillRect(X-3,Y-6,2,h)}
  for(const [l,t] of[[5,'#26122c'],[2,'#c49a62']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(x,yc);ctx.lineTo(bx,by);ctx.moveTo(x,yc);ctx.lineTo(x-34,y-22);ctx.moveTo(x,yc);ctx.lineTo(x+34,y-22);ctx.stroke()}
  ctx.fillStyle='#26122c';ctx.beginPath();ctx.arc(x,yc,8,0,7);ctx.fill();ctx.fillStyle='#d9a24a';ctx.beginPath();ctx.arc(x,yc,5,0,7);ctx.fill();
  ctx.fillStyle='#26122c';ctx.fillRect(int(x-40),int(y-24),80,32);ctx.fillStyle='#8a5a32';ctx.fillRect(int(x-37),int(y-21),74,26);
  for(let r=0;r<3;r++)for(let k=0;k<9;k++){ctx.fillStyle=(r+k)%2?'#c08a4c':'#a06c3a';ctx.fillRect(int(x-36+k*8),int(y-20+r*8),7,7)}
  ctx.fillStyle='#e0b070';ctx.fillRect(int(x-37),int(y-22),74,3)
 }
 ctx.save();ctx.translate(...PERNO_C);ctx.rotate(ora/980);ctx.drawImage(disP2('pale'),-160,-160);ctx.restore();
 ctx.globalCompositeOperation='lighter';
 [[125,492,1.2],[208,492,1.2],[337,503,.8],[450,429,.8],[540,506,.7],[591,398,1.2],[645,506,.7],[723,428,.8],[685,438,1],[906,449,.8],[1013,509,.7],[1064,416,1.2],[1115,509,.7],[1217,437,.8],[1097,214,1.1],[1215,270,.9]].forEach(([x,y,k],i)=>alone(ctx,x,y,44*k,'255,170,70',.28+.1*Math.sin(ora/(140+40*caso(i))+i*2)));
 ctx.restore()
}
function vitaTetti(g,q,ctx,una,jx){
 const b=q.gente[0],u=q.uccello;
 if(una('inizia',!q.favori.has('uccello')))q.uccello={stato:'pala'};
 if(!u)return;
 if(u.stato==='pala'){
  const a=due/980+Math.PI/4;u.x=PERNO_C[0]+128*Math.cos(a);u.y=PERNO_C[1]+128*Math.sin(a);
  uccelloC(ctx,schermoC(q,u.x),u.y,2,a-Math.PI/2,.45+.2*Math.sin(due/160));if(onda(due,1.1)>.5)stella(ctx,schermoC(q,u.x)+12,u.y-12,7);
  q.frustate=colpita=>{if(u.stato==='pala'&&colpita(u,schermoC(q,u.x)-26,u.y-26,52,60)){Object.assign(u,{stato:'libero',da:due,x0:u.x,y0:u.y});q.frustate=null;suono('legno_spezza',.4);schegge(g,schermoC(q,u.x),u.y,14,['#ffffff','#ffe45c','#7fd0ff'],4)}}
 }else{ // un giro nel cielo, poi giu' dalla bambina, che gli corre incontro
  const t=due-u.da,k=min(1,t/3000),e=dolce(k);if(b.va==null&&k<.1){b.va=900;b.vel=3.6}
  const x=tra(u.x0,b.x+16,e)-150*Math.sin(k*Math.PI*2)*(1-k),y=tra(u.y0,TERRA_P2-48,e*e)-70*Math.sin(k*Math.PI);
  uccelloC(ctx,schermoC(q,x),y,tra(2,1,e),.4*Math.sin(t/140),.5);
  if(k>=1){q.uccello=null;b.senza=false;b.dice=['He flew! He really flew!\nThank you, Jonny!','One day I will fly\na real serpent. You will see.'];b.detto=1;b.parlato=due;diceP2(q,b.dice[0],3600,boccaC(q,b));favoreC(g,q,'uccello',schermoC(q,b.x),TERRA_P2-90,6)}
 }
}

// --- Giardini: fioriere appese sotto l'ala, nel vuoto. Si passa dondolandosi con la frusta da un anello all'altro.
const GIARDINI_L=2100,ANELLI_C=[[500,165],[1262,158],[1500,158]],CORDA_C=150,PRESA_C=250,PESO_C=1650;
const FIORIERE_C=[{n:'fioriera',x:692,h:12,m:92},{n:'fioriera_tonda',x:900,h:66,m:56,molla:true},{n:'fioriera',x:1100,h:30,m:92}],FIORI_C=[[622,292],[992,132],[1382,262]];
const pianiGiardini=q=>[[-300,372,0],...FIORIERE_C.map((f,i)=>[f.x-f.m,f.x+f.m,f.h-(q?.giuF?.[i]??0)]),[1718,2400,0]];
function fioreBlu(ctx,x,y,k,luce){
 const im=disP2('fiore'),w=im.width*k,h=im.height*k;ctx.save();ctx.translate(int(x),int(y));
 if(luce){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,0,-6,46*k*(1+.12*Math.sin(due/240+x)),'70,170,255',luce);ctx.restore()}
 ctx.rotate(.07*Math.sin(due/500+x));ctx.drawImage(im,int(-w/2),int(-h/2),int(w),int(h));ctx.restore()
}
function funeC(ctx,x0,y0,x1,y1){for(const [l,t] of[[5,'#26120f'],[2,'#b98a52']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}}
function sfondoGiardini(ctx,q){
 const ora=due,c=int(q.cam*480/(GIARDINI_L-800));ctx.drawImage(disP2('giardini'),c,0,800,600,0,0,800,600);
 ctx.save();ctx.globalCompositeOperation='lighter';[[62,144],[1229,225]].forEach(([x,y],i)=>alone(ctx,x-c,y,46,'255,170,70',.34+.1*Math.sin(ora/(150+40*i))));ctx.restore();
 for(let i=0;i<16;i++){const u=mod(ora/(5200+2600*caso(i))+caso(i+9),1);ctx.globalAlpha=Math.sin(u*Math.PI)*.9;ctx.fillStyle='#ffe9a0';ctx.fillRect(int(mod(1100*caso(i+3)-q.cam*.7,860)-30+40*Math.sin(ora/900+i)),int(560-420*u),3,3)}ctx.globalAlpha=1; // polline
 q.giuF??=[0,0,0];
 FIORIERE_C.forEach((f,i)=>{ // chi ci sale la fa abbassare un poco
  q.giuF[i]=tra(q.giuF[i],q.sopra===i+1?9:0,.14);
  const im=disP2(f.n),x=f.x-q.cam,y=TERRA_P2-f.h+q.giuF[i],o=3*Math.sin(ora/900+i*2);if(x<-150||x>950)return;
  for(const l of[-1,1])funeC(ctx,x+l*(f.m-14),y,x+l*(f.m-26)+o,-6);
  ctx.drawImage(im,int(x-im.width/2),int(y-8));
  if(f.molla){const m=disP2('molla'),t=due-(q.molla??-1e9),z=(t<1400?.32*Math.exp(-t/300)*Math.cos(t/62):0)+.015*Math.sin(ora/800);ctx.save();ctx.translate(int(x),int(y+4));ctx.scale(1+z*.35,1-z);ctx.drawImage(m,-m.width/2,-m.height);ctx.restore()}
 });
 const b=disP2('balcone');for(const x of[-136,1706])if(x-q.cam<800&&x+b.width>q.cam)ctx.drawImage(b,int(x-q.cam),TERRA_P2-9);
 ANELLI_C.forEach(([x,y],i)=>{const im=disP2('anello'),X=x-q.cam;if(X<-90||X>890)return;const o=2*Math.sin(ora/700+i),vicino=q.mira===i;
  for(const l of[-32,42])funeC(ctx,X+l,y-60,X+l+o,-6);
  if(vicino){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X,y,58,'255,220,90',.8+.2*Math.sin(ora/80));ctx.restore()}
  ctx.drawImage(im,int(X-40),int(y-71));ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X+43,y-14,34,'255,170,70',.4+.1*Math.sin(ora/130+i));ctx.restore();
  if(!vicino&&onda(ora,1.3,i)>.8)stella(ctx,X+16,y-14,6)})
}
function vitaGiardini(g,q,ctx,una,jx){
 const e=q.gente[0],piani=pianiGiardini(q);q.abisso=true;q.petali??=FIORI_C.map(([x,y])=>({x,y,preso:q.favori.has('fiori')}));
 // l'erborista aspetta dall'altra parte: si sposta quando non la si vede
 const la=q.cam>620&&q.cam<1000?1880:q.cam<420?200:null;
 if(la&&q.cam>400===(la>1000)&&e.x!==la&&(la>1000||e.x-q.cam>900)){e.x=la;e.verso=e.casa=la>1000?-1:1;if(la>1000&&!e.arrivo){e.arrivo=true;e.detto=0;e.dice=['You swung all the way?!\nThere is a bridge, you know.','I still need three moonpetals.\nThe rings go both ways!']}}
 if(q.sopra!=null&&!FIORIERE_C[q.sopra-1]?.molla)q.salvo=q.sopra;
 const mx=()=>g.jonny_x+34+q.cam,my=()=>g.jonny_y+26,premeS=keys.KeyS||tap.KeyS,colpoS=premeS&&!q.sGiu;q.sGiu=premeS;
 // la frusta: S vicino a un anello, in aria o dall'orlo della fioriera. Fra due anelli vince quello verso cui si va;
 // S premuto un attimo prima, o tenuto, vale appena l'anello e' a portata
 let scelto=-1,meglio=1e9;const verso=(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0);
 if(!q.appeso&&!q.passa&&!g.inScena)ANELLI_C.forEach(([x,y],i)=>{
  const dx=x-mx(),d=Math.hypot(dx,y-my()),contro=dx*(verso||(g.is_jumping?0:g.animazione?.verso??1))<0;
  if(d>PRESA_C+(g.is_jumping?0:40)||my()<y-80||contro&&!g.is_jumping||q.lasciato===i&&due-q.lascia<420)return;
  const voto=d+(contro?140:0);if(voto<meglio){meglio=voto;scelto=i}
 });
 q.mira=scelto;
 if(colpoS&&!q.appeso)q.vuole=due;else if(!premeS&&due-(q.vuole??-1e9)>350)q.vuole=null;
 if(q.vuole!=null&&!q.appeso){
  if(scelto>=0){
   const [x,y]=ANELLI_C[scelto],dx=mx()-x,dy=my()-y,L=max(60,Math.hypot(dx,dy)),v=verso*g.velocity+(q.slancio||0),th=max(-1.3,min(1.3,Math.atan2(dx,dy)));
   q.appeso={i:scelto,L,th,om:v*60/L,da:due,ox:dx-L*Math.sin(th),oy:dy-L*Math.cos(th)};q.vuole=null;q.sopra=null;q.slancio=0;q.usati=(q.usati||0)+1;g.jonny_whip_sound.stop();g.jonny_whip_sound.play();suono('corda',.6);schegge(g,x-q.cam,y+18,8,LAMPO,2.5)
  }else if(colpoS&&due-g.last_whip_time>g.whip_cooldown){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
 }
 const a=q.appeso;
 if(a){
  const [x,y]=ANELLI_C[a.i],dt=1/60,dir=(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0),k=PESO_C/a.L;
  a.L+=max(-5,min(5,CORDA_C-a.L));a.om-=k*Math.sin(a.th)*dt;
  const ampio=Math.acos(max(-1,min(1,Math.cos(a.th)-a.om*a.om/(2*k)))); // fin dove arriva: si spinge da solo fino a un dondolio pieno
  if(ampio<1.02)a.om+=(Math.sign(a.om)||1)*(dir&&dir===Math.sign(a.om)?3.4:1.5)*dt;else if(ampio>1.12)a.om*=.985;
  a.th+=a.om*dt;a.ox*=.86;a.oy*=.86; // preso dall'alto: ci arriva senza saltare di posto
  g.jonny_x=x+a.L*Math.sin(a.th)+a.ox-34-q.cam;g.jonny_y=y+a.L*Math.cos(a.th)+a.oy-26;q.alto=TERRA_P2-PIEDI-g.jonny_y;g.is_jumping=true;g.jump_count=-1;
  if(abs(a.th)<.12&&due-(a.fruscio??0)>500){a.fruscio=due;suono('fendente',.12)}
  if(due-a.da>170&&(tap.Space||colpoS)){q.appeso=null;q.lasciato=a.i;q.lascia=due;q.slancio=a.om*a.L/60*Math.cos(a.th);g.jump_count=a.th*a.om>-.2?12:7;suono('jonny_salto',.45)}
  if(q.appeso)lineaFrusta(ctx,g.jonny_x+34+6*Math.sign(a.om),g.jonny_y+22,x-q.cam,y+18,due-a.da<260?9*(1-(due-a.da)/260):0)
 }
 // la foglia sulla fioriera tonda
 const F=FIORIERE_C[1],alta=F.h+72;
 if(!a&&g.is_jumping&&g.jump_count<0&&abs(mx()-F.x)<66&&q.alto<=alta+8&&q.alto>alta-40){q.alto=alta;g.jump_count=15;q.molla=due;suono('ramo',.5);suono('jonny_salto',.4);scuoti(g,3,140);for(let i=0;i<9;i++)schegge(g,F.x-q.cam+casoP2(-60,60),TERRA_P2-alta,1,['#c9ff7a','#5fd070','#2f8f4a'],3)}
 const cx=g.jonny_x+34,cy=g.jonny_y+44;
 for(const p of q.petali){
  if(p.preso)continue;const x=schermoC(q,p.x),y=p.y+6*Math.sin(due/420+p.x);if(x>-60&&x<860)fioreBlu(ctx,x,y,1,.8);
  if(abs(x-cx)<48&&abs(y-cy)<60){p.preso=true;suono('reliquia_appare',.45);schegge(g,x,y,16,['#9fe0ff','#2f7bff','#ffffff'],3.6);if(q.petali.every(o=>o.preso))q.tutti=due}
 }
 if(q.tutti&&!e.arrivo&&e.x>1000)e.arrivo=true;
 // due api fanno la guardia al terzo fiore, su e giu', mai insieme
 q.apiQui=[];
 for(const l of[-1,1]){
  const via=due-(q.apiVia?.[l]??-1e9),u=via<700?via/700:via<5000?1:max(0,1-(via-5000)/900); // colpita, scappa per qualche secondo
  const x=schermoC(q,1382+l*56+8*Math.sin(due/260+l)+l*u*160),y=268+l*92*Math.sin(due/760)-u*u*520;if(x<-60||x>860||y<-60)continue;
  if(!u)q.apiQui.push([x,y]);
  if(!u){const colpo=[...g.bullets,...(g.arco?.dardi??[])].find(o=>abs(o.x-x)<34&&abs(o.y-y)<32);if(colpo){(q.apiVia??={})[l]=due;const i=g.bullets.indexOf(colpo);if(i>=0)g.bullets.splice(i,1);suono('ape',.4);schegge(g,x,y,14,['#ffc62e','#26122c','#ffffff'],3.6);g.score+=20}}
  const su=l*Math.cos(due/760),b=disP2('ape'),v=disP2('ape_ali');ctx.save();ctx.translate(int(x),int(y+2*Math.sin(due/50)));ctx.scale(cx<x?1:-1,1);ctx.rotate(.12*su);
  ctx.save();ctx.translate(4,-3);ctx.scale(1,.45+.65*abs(Math.sin(due/24+l)));ctx.drawImage(v,-33,-26);ctx.restore();ctx.drawImage(b,-29,-29);ctx.restore();
  if(!u&&abs(x-cx)<40&&abs(y-cy)<52&&due-(q.punto??-1e9)>900){q.punto=due;const verso=cx<x?-1:1;if(q.appeso)q.appeso.om*=.55;else{g.is_jumping=true;q.sopra=null;g.jump_count=min(g.jump_count,6);q.slancio=verso*3;q.lasciato=null}suono('ape',.25);schegge(g,cx,cy,12,['#ffc62e','#26122c','#ffffff'],3.6);scuoti(g,3,140)}
 }
 // nel vuoto: il vento lo riporta sull'ultima fioriera; dopo tre cadute, su quella dopo
 if(!q.appeso&&q.alto<-150){
  suono('caduta',.4);suono('jonny_caduta',.4);let i=q.salvo??0;q.cadute=q.cadutoDa===i?(q.cadute||0)+1:1;q.cadutoDa=i;
  if(q.cadute>=3){i=min(piani.length-1,i===1?3:i+1);q.cadute=0;q.portato=due}
  const p=piani[i],x=i?i===piani.length-1?p[0]+70:(p[0]+p[1])/2:300;q.cam=max(0,min(GIARDINI_L-800,x-380));q.volanti=[];q.gemme=[];
  Object.assign(q,{alto:p[2]+90,sopra:null,slancio:0,entrato:due,salvo:i});g.is_jumping=true;g.jump_count=-1;g.jonny_x=x-34-q.cam;g.jonny_y=TERRA_P2-PIEDI-q.alto;g.colpito=null
 }
 if(una('consegna',q.petali.every(p=>p.preso)&&!q.favori.has('fiori')&&abs(e.x-jx)<100&&q.alto<40&&!g.is_jumping)){e.dice=['Moonpetals! With these\nI can heal the whole city.','You swing like the winged monkeys.\nBut you have better manners.'];e.detto=1;e.parlato=due;q.parla=e;diceP2(q,e.dice[0],3600,boccaC(q,e));favoreC(g,q,'fiori',schermoC(q,e.x),TERRA_P2-100,6)}
}
function davantiGiardini(ctx,q){ // nuvole davanti: nascondono chi cade
 for(let i=0;i<5;i++){const n=nuvolaTramonto(i%3),k=1.5+.3*(i%2),x=mod(i*330-q.cam*1.25-due*.012,1500)-350;ctx.globalAlpha=.92;ctx.drawImage(n,int(x),int(566+10*(i%2)),int(n.width*k),int(n.height*k))}ctx.globalAlpha=1
}
function avvisoGiardini(g,q){
 if(q.portato&&due-q.portato<2600)return'THE WIND CARRIES YOU OVER';
 if(q.appeso)return(q.usati||0)<3&&due-q.appeso.da>500?'SPACE: LET GO':null;
 if(!q.usati&&g.jonny_x+34+q.cam>250)return q.mira>=0?'S NOW!':'JUMP, THEN S NEAR THE RING';
 return null
}
function contaFiori(ctx,q){if(!q.favori.has('fiori')&&q.gente[0].detto)q.petali?.forEach((p,i)=>{ctx.globalAlpha=p.preso?1:.35;fioreBlu(ctx,480+i*36,32,.62,p.preso?.5:0)});ctx.globalAlpha=1}

// --- Belvedere: i palloni spia del Capitano, da far scoppiare con la balestra; poi l'albatros da vicino
const SPIE_C=8;
function disegnaSpia(ctx,s){ // pallone rosso, cesto di ferro, un occhio che cerca
 const o=s.oro,b=1+.03*Math.sin(due/180+s.seme);ctx.save();ctx.translate(int(s.x),int(s.y));ctx.rotate(.07*Math.sin(due/420+s.seme));
 ctx.save();ctx.scale(b,2-b);for(const [r,t] of[[27,'#1a0d18'],[24,o?'#c98a1e':'#8c1c26'],[20,o?'#ffc83a':'#c9303a']]){ctx.fillStyle=t;ctx.beginPath();ctx.ellipse(0,-14,r*.92,r,0,0,7);ctx.fill()}
 ctx.fillStyle=o?'#c98a1e':'#8c1c26';ctx.fillRect(-8,-33,3,38);ctx.fillRect(5,-33,3,38);ctx.fillStyle=o?'#fff3b0':'#ff8a7a';ctx.fillRect(-15,-26,5,9);ctx.restore();
 ctx.strokeStyle='#26122c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,10);ctx.lineTo(-8,22);ctx.moveTo(9,10);ctx.lineTo(8,22);ctx.stroke();
 ctx.fillStyle='#1a0d18';ctx.fillRect(-13,20,26,19);ctx.fillStyle='#5d6478';ctx.fillRect(-11,22,22,15);ctx.fillStyle='#8a90a8';ctx.fillRect(-11,22,22,3);
 ctx.fillStyle='#1a0d18';ctx.fillRect(-6,26,12,9);ctx.fillStyle='#ff4a30';ctx.fillRect(int(-3+3*Math.sin(due/400+s.seme)),28,5,5);ctx.globalCompositeOperation='lighter';alone(ctx,0,30,24,'255,80,50',.4+.2*Math.sin(due/200+s.seme));ctx.restore()
}
function scoppiaSpia(g,q,s,x,y){
 s.vita=0;s.morto=-1e9;q.spie.fatte++;g.score+=s.oro?150:50;scoppioP2(g,q,s.x,s.y,.55);suono('legno_spezza',.4);lasciaGemme(q,s.x,s.y,s.oro?3:1)
}
function sfondoBelvedere(ctx,q){
 const c=int(q.cam),ora=due;ctx.drawImage(disP2('belvedere'),c,0,800,600,0,0,800,600);
 ctx.save();ctx.translate(-c,0);
 const f=q.fase==='saluto'?due-q.da:-1,chiude=mod(ora,6100),p=f>3400?.42*fascia01(f,3400,4600):chiude<420?Math.sin(chiude/420*Math.PI):0; // sbatte l'occhio; quando guarda la piuma lo socchiude
 if(f>2600){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,932,297,60,'255,200,90',.5*fascia01(f,2600,3600));ctx.restore()}
 if(p>.05){ctx.save();ctx.beginPath();ctx.ellipse(932,297,28,23,.1,0,7);ctx.clip();ctx.fillStyle='#cdbbd6';ctx.fillRect(900,272,64,50*p);ctx.fillStyle='#4a3048';ctx.fillRect(900,int(272+50*p)-3,64,3);ctx.restore()}
 ctx.globalCompositeOperation='lighter';
 [[180,226],[154,376],[24,432]].forEach(([x,y],i)=>alone(ctx,x,y,52,'255,170,70',.34+.1*Math.sin(ora/(150+40*i)+i*2)));
 for(const [x,y] of[[684,30],[808,57],[847,43],[1121,92],[931,17],[1131,23],[1206,69],[577,15]]){const z=onda(ora+x*7,.7);if(z>.3)stella(ctx,x,y,int(8*z))}
 ctx.restore()
}
function vitaBelvedere(g,q,ctx,una,jx){
 const u=q.gente.find(s=>s.n==='guardia'),a=q.gente.find(s=>s.n==='anziana');
 if(una('spie',u.detto&&due-u.parlato>2600&&!q.favori.has('spie'))){q.spie={fatte:0,uscite:0,poi:due};u.muta=true;suono('soldato_allarme',.35)}
 const S=q.spie;q.blocca=!!S&&!S.fine;
 if(S&&!S.fine){
  const vive=q.volanti.length;
  if(due>S.poi&&vive<3&&S.fatte+vive<SPIE_C){S.poi=due+casoP2(700,1300);const n=S.uscite++,v=n%2?1:-1,oro=n%4===3;q.volanti.push({vola:true,spia:true,oro,x:v>0?-40:840,by:g.pistole2?casoP2(250,400):casoP2(104,286),y:200,vx:v*(oro?3.4:casoP2(1.4,2.1)),vita:50,seme:casoP2(0,6),colpito:-1e9})}
  for(const s of q.volanti){s.x+=s.vx;s.y=s.by+20*Math.sin(due/520+s.seme);disegnaSpia(ctx,s)}
  q.volanti=q.volanti.filter(s=>s.vita>0&&s.x>-70&&s.x<870);
  if(S.fatte>=SPIE_C){S.fine=due;u.muta=false;a.muta=true;u.dice=['What an aim!\nNow the Captain is blind.','If she comes for the city,\nI want you on this wall.'];u.detto=1;u.parlato=due;diceP2(q,u.dice[0],3400,boccaC(q,u));favoreC(g,q,'spie',schermoC(q,u.x),TERRA_P2-110,6)}
 }
 if(una('chiama',S?.fine&&due-S.fine>4500&&!q.frase))diceP2(q,'Jonny, come here.\nThe great albatross wants to see you.',3800,boccaC(q,a));
 if(una('saluto',q.favori.has('spie')&&(!S||due-S.fine>4500)&&jx>870&&!g.is_jumping)){q.fase='saluto';q.da=due;g.inScena=true;clearKeys();q.frase=null}
}
// L'incontro: Jonny alza la piuma, l'albatros socchiude gli occhi, la citta' fa salire le lanterne (di piu', con piu' favori)
function lanterneC(ctx,q,t){ // dopo la scenetta si spengono una a una
 const n=10+9*q.favori.size,sale=due-q.lanterneDa;for(let i=0;i<n;i++){const s=sale-(i<16?i*170:2700+(i-16)*640)-400*caso(i);if(s<0)continue;const k=.5+.8*caso(i+40),y=640-s*(.05+.035*caso(i+9))*k*1.3;if(y<-40)continue;const x=820*caso(i+20)-10+16*Math.sin(s/900+i),spenta=t-(SPENTE_C-8600)-2100*caso(i+70);if(spenta>1100)continue;
  ctx.save();ctx.translate(int(x),int(y));ctx.scale(k,k);
  if(spenta>0){ // resta la carta scura, un filo di fumo, poi piu' niente
   if(volta(q,'spenta'+i,true)&&i%3===0)suono('vapore',.05);
   ctx.globalAlpha=1-spenta/1100;ctx.fillStyle='#24101c';ctx.fillRect(-11,-15,22,28);ctx.fillStyle='#4a2230';ctx.fillRect(-9,-13,18,24);if(spenta<160){ctx.fillStyle='#ff9a3a';ctx.fillRect(-3,4,6,6)}
   ctx.fillStyle='#9a88a8';for(let j=0;j<3;j++)ctx.fillRect(int(4*Math.sin(spenta/130+j*2)),int(-20-spenta/28-j*9),4,5);ctx.restore();continue
  }
  ctx.globalCompositeOperation='lighter';alone(ctx,0,0,44+4*Math.sin(due/110+i),'255,160,60',.55);ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#7a2c14';ctx.fillRect(-11,-15,22,28);ctx.fillStyle='#ffb347';ctx.fillRect(-9,-13,18,24);ctx.fillStyle='#ffe49a';ctx.fillRect(-6,-2,12,12);ctx.fillStyle='#fffbe0';ctx.fillRect(-3,4,6,6);ctx.restore()}
}
const SCENETTA_C=33800,SPENTE_C=SCENETTA_C+700,NAVE_C=SCENETTA_C+3500; // le lanterne salgono, scenetta 16, si spengono, arriva il dirigibile
const CANNONE_C=NAVE_C+7500; // il primo colpo, quando l'anziana ha finito di gridare
function salutoC(g,q,ctx,una,t){
 const a=q.gente.find(s=>s.n==='anziana'),x=g.jonny_x+34,y=g.jonny_y-20,p=g.tesoro10_image?.img;
 if(una('attende',t>200))diceP2(q,'It carries us all.\nShow it the golden feather.',2400,boccaC(q,a));
 if(una('alza',t>2600)){suono('reliquia_appare',.5);suono('sole',.35)}
 if(t>2600&&t<8200&&p){const u=dolce((t-2600)/600)*(1-fascia01(t,7600,8200)),l=52*u;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y-14*u,95*u,'255,205,90',.7);ctx.restore();ctx.drawImage(p,int(x-l/2),int(y-14*u-l/2+3*Math.sin(due/300)),int(l),int(l));if(onda(due,1.3)>.4)stella(ctx,x+22,y-30,9)}
 if(una('verso',t>3700)){suono('ombra',.6);scuoti(g,2,1500)}
 if(una('parla',t>8100))diceP2(q,'IT SAYS: YOU ARE HOME, JONNY.',2800,boccaC(q,a));
 if(una('lanterne',t>8600)){q.lanterneDa=due;suono('arrivo_luce',.45)}
 if(t>8600)lanterneC(ctx,q,t-8600);
 donoP2(g,q,ctx,una,t); // il costume (parte2_armi.js)
 if(t>SPENTE_C){ctx.fillStyle='rgba(20,6,30,'+.26*fascia01(t,SPENTE_C,NAVE_C)+')';ctx.fillRect(0,0,800,600)}
 if(t>SCENETTA_C&&t<NAVE_C+1500)suono('rombo',.45,4300);
 if(t>NAVE_C){ // sale dalle nuvole il dirigibile del Capitano
  const n=q.nave,s=fascia01(t,NAVE_C,NAVE_C+1400);ctx.fillStyle='rgba(20,6,30,'+.2*s+')';ctx.fillRect(0,0,800,600);Object.assign(n,{x:tra(250,330,dolce((t-NAVE_C)/3600)),y:tra(760,190,dolce((t-NAVE_C)/3600)),k:2.6,rotta:null});ctx.save();ctx.beginPath();ctx.rect(0,0,800,534);ctx.clip();disegnaNaveP2(ctx,n);ctx.restore();ctx.drawImage(disP2('ringhiera'),int(q.cam),0,800,67,0,470,800,67);
  if(una('sale',true)){q.brano='battaglia';suono('terremoto',.5);suono('ombra',.6);scuoti(g,4,3000)}
  if(una('allarme',t>NAVE_C+800)){diceP2(q,'THE IRON AIRSHIP!\nRUN! EVERYBODY, RUN!',2600,boccaC(q,a))}
  if(una('cannone',t>CANNONE_C)){suono('eruzione',.7);scoppioP2(g,q,n.x+90,n.y+80,1.6);scuoti(g,12,700)}
  if(t>CANNONE_C+260)balconeRotto(g,q,ctx,t-CANNONE_C-260)
 }
}

// --- Chi abita dove, e l'ordine dei quartieri
const QUARTIERI_C=[
 {id:'p2_citta',nome:"KARU'S CITY",sotto:'THE GREAT ALBATROSS',terra:567,sfondo:(c,q)=>sfondoCitta(c,q),vive:vitaStrada,piani:()=>[],gente:q=>GENTE_C.filter(s=>q.viste.size<2||!['bambina','guardia'].includes(s.n))},
 {id:'p2_tetti',nome:'THE WINDMILL ROOFS',sotto:'JUMP FROM ROOF TO ROOF',terra:570,sfondo:sfondoTetti,vive:vitaTetti,piani:pianiTetti,gemme:[[560,285],[600,285],[640,285],[120,377],[190,377]],
  gente:q=>[{n:'bambina',x:372,verso:1,senza:!q.favori.has('uccello'),dice:q.favori.has('uccello')?['One day I will fly\na real serpent. You will see.']:['There! My bird is stuck\non the windmill!','Climb the roofs!\nYour whip can reach it.']}]},
 {id:'p2_giardini',nome:'THE HANGING GARDENS',sotto:'UNDER THE GREAT WING',terra:500,larga:GIARDINI_L,abisso:true,sfondo:sfondoGiardini,vive:vitaGiardini,piani:pianiGiardini,davanti:davantiGiardini,avviso:avvisoGiardini,gemme:[[660,474],[724,474],[1070,456],[1130,456]],
  gente:q=>[{n:'erborista',x:200,verso:1,dice:q.favori.has('fiori')?['The moonpetals smell of rain.\nListen, they hum at night.']:['Three moonpetals bloom out there.\nCan you pick them for me?','Swing on the golden rings!\nAnd mind the bees.']}]},
 {id:'p2_belvedere',nome:'THE LOOKOUT',sotto:'AT THE EDGE OF THE SKY',terra:545,sfondo:sfondoBelvedere,vive:vitaBelvedere,piani:()=>[],
  gente:q=>[{n:'fabbra',x:132,verso:1,dice:[]},{n:'guardia',x:300,verso:1,dice:['Red balloons! The Captain is spying on us.\nHelp me shoot them down!','Keep your eyes on the clouds.']},{n:'anziana',x:1030,verso:-1,dice:['The guard needs your eyes, child.\nThen come back to me.','Speak softly: it listens.']}]}
];
function entraQuartiere(g,q,i,indietro){
 const Q=QUARTIERI_C[i],larga=Q.larga??LARGA_C;q.quart=i;q.fatti={};
 Object.assign(q,{fase:'gira',da:due,entrato:due,cam:indietro?larga-800:0,alto:0,sopra:Q.abisso?indietro?Q.piani(q).length-1:0:null,abisso:!!Q.abisso,appeso:null,slancio:0,salvo:null,mira:-1,tutti:null,usati:0,cadute:0,portato:null,giuF:null,frase:null,parla:null,apiQui:[],apiVia:null,blocca:false,frustate:null,uccello:null,petali:null,spie:null,passa:null,volanti:[],pallottole:[],gemme:[],scoppi:[],
  voli:[],porge:null,pagaDa:null,provaRaffica:null,insegna:venderebbe(g)?'40 GEMS':g.ordine?'SOLD':'CLOSED',gente:Q.gente(q).map((s,k)=>({...s,casa:s.verso,seme:k+i,detto:0,parlato:0,nato:due,prima:0}))});
 TERRA_P2=Q.terra;Object.assign(g,{jonny_x:indietro?700:26,jonny_y:TERRA_P2-PIEDI,is_jumping:false,jump_count:15,inScena:false,scatto:indietro===undefined?null:g.scatto,schegge:[]});g.bullets.length=0;if(g.arco?.dardi)g.arco.dardi=[];g.animazione=null;
 if(!q.viste.has(i)){q.viste.add(i);q.nuovo=true;for(const [x,y] of Q.gemme??[])q.gemme.push({x:x-q.cam,y,vx:0,vy:0,da:due,ferma:true})}else q.nuovo=false
}
