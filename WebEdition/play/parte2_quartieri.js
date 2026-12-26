'use strict';
// ---- Parte 2: i quartieri della citta' e i loro incarichi ------------------------------------------------------------
// Strada, tetti del mulino, giardini sospesi, belvedere: si attraversano a piedi, avanti e indietro. Ogni quartiere ha un favore
// da fare, facoltativo; solo il belvedere chiude la parte. Le x di qui sono nel fondale (1280), non sullo schermo. Disegni: p2_quartieri.py.
if(PARTE2)for(const n of['tetti','pale','giardini','belvedere'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
const FAVORI_C=['ladra','uccello','fiori','spie'];
const schermoC=(q,x)=>x-q.cam;
function favoreC(g,q,nome,x,y,gemme){ // un incarico finito
 if(q.favori.has(nome))return;
 q.favori.add(nome);q.favoreDa=due;g.score+=200;lasciaGemme(q,x,y,gemme);suono('vittoria',.4);schegge(g,x,y,18,['#ffe45c','#ffffff','#7dffa0'],4)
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
 if(k.ArrowRight)g.jonny_x+=g.velocity;if(k.ArrowLeft)g.jonny_x-=g.velocity;
 if(q.sopra!=null&&!g.is_jumping){
  const p=piani[q.sopra],x=g.jonny_x+34+q.cam;
  if(!p||x<p[0]-10||x>p[1]+10||k.ArrowDown){q.sopra=null;g.is_jumping=true;g.jump_count=0;if(k.ArrowDown)q.alto-=6}
  else{q.alto=p[2];g.jonny_x+=p[3]||0}
 }else if(!g.is_jumping)q.alto=0;
 g.jonny_x=max(da,min(a,g.jonny_x));
 if(!g.is_jumping){if(k.Space&&!g.inScena){g.is_jumping=true;q.sopra=null;g.jump_sound.stop();g.jump_sound.play()}}
 else{
  const prima=q.alto,x=g.jonny_x+34+q.cam;
  q.alto+=g.jump_count**2*.2*(g.jump_count>0?1:-1);g.jump_count=max(-16,g.jump_count-1);
  const i=g.jump_count<0?piani.findIndex(p=>x>p[0]-10&&x<p[1]+10&&prima>=p[2]-4&&q.alto<=p[2]):-1;
  if(i>=0){q.sopra=i;q.alto=piani[i][2];g.is_jumping=false;g.jump_count=15}
  else if(g.jump_count<=0&&q.alto<=0){q.alto=0;g.is_jumping=false;g.jump_count=15}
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
 const b=q.gente.find(s=>s.n==='bambina'),m=q.gente.find(s=>s.n==='mercante'),u=q.gente.find(s=>s.n==='guardia'),dopo=(s,ms)=>s.detto&&due-s.parlato>ms;
 if(una('vento',dopo(b,2100))){b.senza=true;q.uccello={x:b.x+b.verso*20,y:TERRA_P2-60,da:due};suono('guerriero_attacco',.25);diceP2(q,'MY BIRD! THE WIND TOOK IT!',2600,boccaC(q,b));b.muta=true}
 if(q.uccello){const t=due-q.uccello.da;uccelloC(ctx,schermoC(q,q.uccello.x+.16*t+t*t*.00012),q.uccello.y-.17*t+26*Math.sin(t/210),1,.35*Math.sin(t/160));if(t>4200)q.uccello=null}
 if(una('corre',b.senza&&due-q.uccello?.da>1000)){b.va=1420;b.vel=4.4}
 if(una('guardia',dopo(u,3000))){u.va=1420;u.muta=true}
 if(una('ladra',dopo(m,2300)&&!q.favori.has('ladra')))q.volanti.push({vola:true,scimmia:true,x:900,y:-60,vita:50,i:0,stato:'cala',da:due,colpito:-1e9,seme:1,bottino:0,verso:-1});
 const s=q.volanti[0];q.armi=s?.vita>0&&s.stato==='gira'?'SA':'';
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
 q.armi=q.uccello?.stato==='pala'?'S':'';
 if(!u)return;
 if(u.stato==='pala'){
  const a=due/980+Math.PI/4;u.x=PERNO_C[0]+128*Math.cos(a);u.y=PERNO_C[1]+128*Math.sin(a);
  uccelloC(ctx,schermoC(q,u.x),u.y,2,a-Math.PI/2,.45+.2*Math.sin(due/160));if(onda(due,1.1)>.5)stella(ctx,schermoC(q,u.x)+12,u.y-12,7);
  q.frustate=colpita=>{if(u.stato==='pala'&&colpita(u,schermoC(q,u.x)-26,u.y-26,52,60)){Object.assign(u,{stato:'libero',da:due,x0:u.x,y0:u.y});q.frustate=null;suono('legno_spezza',.4);suono('jana_gioia',.4);schegge(g,schermoC(q,u.x),u.y,14,['#ffffff','#ffe45c','#7fd0ff'],4)}}
 }else{ // un giro nel cielo, poi giu' dalla bambina, che gli corre incontro
  const t=due-u.da,k=min(1,t/3000),e=dolce(k);if(b.va==null&&k<.1){b.va=900;b.vel=3.6}
  const x=tra(u.x0,b.x+16,e)-150*Math.sin(k*Math.PI*2)*(1-k),y=tra(u.y0,TERRA_P2-48,e*e)-70*Math.sin(k*Math.PI);
  uccelloC(ctx,schermoC(q,x),y,tra(2,1,e),.4*Math.sin(t/140),.5);
  if(k>=1){q.uccello=null;b.senza=false;b.dice=['He flew! He really flew!\nThank you, Jonny!','One day I will fly\na real serpent. You will see.'];b.detto=1;b.parlato=due;diceP2(q,b.dice[0],3600,boccaC(q,b));favoreC(g,q,'uccello',schermoC(q,b.x),TERRA_P2-90,6)}
 }
}

// --- Giardini: foglie che fanno saltare, tre fiori blu in alto, uno sotto gli occhi delle api
const FOGLIE_C=[{nome:'grande',x:292,m:84,alto:195,salto:13},{nome:'media',x:500,m:52,alto:95,salto:14}],FIORI_C=[[176,118],[402,214],[962,268]];
function fioreBlu(ctx,x,y,k,luce){
 ctx.save();ctx.translate(int(x),int(y));ctx.globalCompositeOperation='lighter';alone(ctx,0,0,40*k*(1+.12*Math.sin(due/240+x)),'70,170,255',luce);ctx.globalCompositeOperation='source-over';ctx.scale(k,k);
 ctx.fillStyle='#1c5a34';ctx.fillRect(-2,6,4,16);ctx.fillRect(2,12,7,3);ctx.rotate(.08*Math.sin(due/500+x));
 for(const [r,l,t] of[[9,8,'#14245c'],[9,6,'#2f7bff'],[8,3,'#9fe0ff']])for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;ctx.fillStyle=t;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,l,0,7);ctx.fill()}
 ctx.fillStyle='#7a5a10';ctx.fillRect(-5,-5,10,10);ctx.fillStyle='#ffe45c';ctx.fillRect(-4,-4,8,8);ctx.fillStyle='#ffffff';ctx.fillRect(-3,-3,3,3);ctx.restore()
}
function sfondoGiardini(ctx,q){
 const c=int(q.cam),ora=due;ctx.drawImage(disP2('giardini'),c,0,800,600,0,0,800,600);
 ctx.save();ctx.translate(-c,0);
 for(let i=0;i<16;i++){const u=mod(ora/620+caso(i),1);ctx.globalAlpha=.75*(1-u*.4);ctx.fillStyle=i%3?'#d8f4ff':'#7cc8f0';ctx.fillRect(int(555+10*caso(i+30)),int(396+118*u*u),2,int(5+7*u))} // la cascatella
 for(let i=0;i<7;i++){const u=mod(ora/540+i/7,1);ctx.globalAlpha=.8*(1-u);ctx.fillStyle='#e8fbff';ctx.fillRect(int(574+(caso(i)-.5)*(20+34*u)),int(514-9*Math.sin(u*Math.PI)),3,3)}ctx.globalAlpha=1;
 ctx.globalCompositeOperation='lighter';
 [[234,303],[609,364],[1064,373],[1199,443]].forEach(([x,y],i)=>alone(ctx,x,y,50,'255,170,70',.32+.1*Math.sin(ora/(150+40*i)+i*2)));
 for(let i=0;i<14;i++){const u=mod(ora/(5200+2600*caso(i))+caso(i+9),1);ctx.globalAlpha=Math.sin(u*Math.PI)*.9;ctx.fillStyle='#ffe9a0';ctx.fillRect(int(1280*caso(i+3)+40*Math.sin(ora/900+i)),int(520-260*u),3,3)} // polline
 ctx.restore();ctx.globalAlpha=1
}
function vitaGiardini(g,q,ctx,una,jx){
 const e=q.gente[0];q.armi='';q.petali??=FIORI_C.map(([x,y])=>({x,y,preso:q.favori.has('fiori')}));
 for(const f of FOGLIE_C){ // ci atterra sopra: la foglia lo lancia
  if(g.is_jumping&&g.jump_count<0&&abs(jx-f.x)<f.m&&q.alto<=f.alto+8&&q.alto>f.alto-34){q.alto=f.alto;g.jump_count=f.salto;f.tocco=due;suono('ramo',.5);suono('jonny_salto',.4);scuoti(g,3,140);for(let i=0;i<9;i++)schegge(g,schermoC(q,f.x)+casoP2(-f.m,f.m),TERRA_P2-f.alto,1,['#c9ff7a','#5fd0a0','#2f8f6a'],3)}
  const im=disP2('foglia_'+f.nome),t=due-(f.tocco??-1e9),z=(t<1400?.3*Math.exp(-t/300)*Math.cos(t/62):0)+.012*Math.sin(due/800+f.x);
  ctx.save();ctx.translate(int(schermoC(q,f.x)),TERRA_P2-3);ctx.scale(1+z*.35,1-z);ctx.drawImage(im,-im.width/2,-im.height);ctx.restore()
 }
 const cx=g.jonny_x+34,cy=g.jonny_y+44;
 for(const p of q.petali){
  if(p.preso)continue;const x=schermoC(q,p.x);fioreBlu(ctx,x,p.y,1.15,.75);
  if(abs(x-cx)<44&&abs(p.y-cy)<56){p.preso=true;q.colti=due;suono('reliquia_appare',.45);schegge(g,x,p.y,16,['#9fe0ff','#2f7bff','#ffffff'],3.6);const n=q.petali.filter(o=>o.preso).length;if(n===3){diceP2(q,'THAT IS ALL OF THEM!\nBRING THEM HERE!',2800,boccaC(q,e));e.muta=true}}
 }
 // le api: girano attorno al terzo fiore; chi le tocca viene spinto via
 const ax=900+118*Math.sin(due/1150),ay=300+44*Math.sin(due/610),sx=schermoC(q,ax);
 for(let i=0;i<13;i++){const a=due/(150+60*caso(i))+i*2,r=12+22*caso(i+5),x=int(sx+Math.cos(a)*r),y=int(ay+Math.sin(a*1.3)*r*.7);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(x-1,y-5+(Math.floor(due/40)+i)%2*2,5,3);ctx.fillStyle='#26122c';ctx.fillRect(x-4,y-2,9,6);ctx.fillStyle='#ffc62e';ctx.fillRect(x-3,y-1,2,4);ctx.fillRect(x+1,y-1,2,4)}
 if(abs(sx-cx)<44&&abs(ay-cy)<58&&due-(q.punto??-1e9)>700){q.punto=due;q.spinta=sx<cx?1:-1;g.is_jumping=true;q.sopra=null;g.jump_count=min(g.jump_count,-3);suono('pipistrello_verso',.25);suono('jonny_colpito',.3);schegge(g,cx,cy,12,['#ffc62e','#26122c','#ffffff'],3.6);scuoti(g,3,140)}
 if(due-(q.punto??-1e9)<240)g.jonny_x+=q.spinta*7;
 if(una('consegna',e.muta&&!q.favori.has('fiori')&&abs(e.x-jx)<90&&q.alto<40)){e.muta=false;e.dice=['Moonpetals! With these\nI can heal the whole city.','You climb like the winged monkeys.\nBut you have better manners.'];e.detto=1;e.parlato=due;diceP2(q,e.dice[0],3600,boccaC(q,e));favoreC(g,q,'fiori',schermoC(q,e.x),TERRA_P2-100,6)}
}
function contaFiori(ctx,q){if(!q.favori.has('fiori')&&q.gente[0].detto)q.petali?.forEach((p,i)=>{ctx.globalAlpha=p.preso?1:.35;fioreBlu(ctx,370+i*32,34,.72,p.preso?.5:0)});ctx.globalAlpha=1}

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
 const S=q.spie;q.armi=S&&!S.fine?'SA':'';q.blocca=!!S&&!S.fine;
 if(S&&!S.fine){
  const vive=q.volanti.length;
  if(due>S.poi&&vive<3&&S.fatte+vive<SPIE_C){S.poi=due+casoP2(700,1300);const n=S.uscite++,v=n%2?1:-1,oro=n%4===3;q.volanti.push({vola:true,spia:true,oro,x:v>0?-40:840,by:casoP2(104,286),y:200,vx:v*(oro?3.4:casoP2(1.4,2.1)),vita:50,seme:casoP2(0,6),colpito:-1e9})}
  for(const s of q.volanti){s.x+=s.vx;s.y=s.by+20*Math.sin(due/520+s.seme);disegnaSpia(ctx,s)}
  q.volanti=q.volanti.filter(s=>s.vita>0&&s.x>-70&&s.x<870);
  if(S.fatte>=SPIE_C){S.fine=due;u.muta=false;u.dice=['What an aim!\nNow the Captain is blind.','If she comes for the city,\nI want you on this wall.'];u.detto=1;u.parlato=due;diceP2(q,u.dice[0],3400,boccaC(q,u));favoreC(g,q,'spie',schermoC(q,u.x),TERRA_P2-110,6)}
 }
 if(una('chiama',S?.fine&&due-S.fine>3900))diceP2(q,'Jonny, come here.\nThe great albatross wants to see you.',3800,boccaC(q,a));
 if(una('saluto',q.favori.has('spie')&&(!S||due-S.fine>3900)&&jx>870&&!g.is_jumping)){q.fase='saluto';q.da=due;q.armi='';g.inScena=true;clearKeys();q.frase=null}
}
// L'incontro: Jonny alza la piuma, l'albatros socchiude gli occhi, la citta' fa salire le lanterne (di piu', con piu' favori)
function lanterneC(ctx,q,t){
 const n=10+9*q.favori.size;for(let i=0;i<n;i++){const s=t-i*170-400*caso(i);if(s<0)continue;const k=.5+.8*caso(i+40),y=640-s*(.05+.035*caso(i+9))*k*1.3;if(y<-40)continue;const x=820*caso(i+20)-10+16*Math.sin(s/900+i);
  ctx.save();ctx.translate(int(x),int(y));ctx.scale(k,k);ctx.globalCompositeOperation='lighter';alone(ctx,0,0,44+4*Math.sin(due/110+i),'255,160,60',.55);ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#7a2c14';ctx.fillRect(-11,-15,22,28);ctx.fillStyle='#ffb347';ctx.fillRect(-9,-13,18,24);ctx.fillStyle='#ffe49a';ctx.fillRect(-6,-2,12,12);ctx.fillStyle='#fffbe0';ctx.fillRect(-3,4,6,6);ctx.restore()}
}
function salutoC(g,q,ctx,una,t){
 const a=q.gente.find(s=>s.n==='anziana'),x=g.jonny_x+34,y=g.jonny_y-20,p=g.tesoro10_image?.img;
 if(una('attende',t>200))diceP2(q,'It carries us all.\nShow it the golden feather.',2400,boccaC(q,a));
 if(una('alza',t>2600)){suono('reliquia_appare',.5);suono('sole',.35)}
 if(t>2600&&t<8200&&p){const u=dolce((t-2600)/600)*(1-fascia01(t,7600,8200)),l=52*u;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y-14*u,95*u,'255,205,90',.7);ctx.restore();ctx.drawImage(p,int(x-l/2),int(y-14*u-l/2+3*Math.sin(due/300)),int(l),int(l));if(onda(due,1.3)>.4)stella(ctx,x+22,y-30,9)}
 if(una('verso',t>3700)){suono('ombra',.6);scuoti(g,2,1500)}
 if(una('parla',t>8100))diceP2(q,'IT SAYS: YOU ARE HOME, JONNY.',2800,boccaC(q,a));
 if(una('lanterne',t>8600))suono('arrivo_luce',.45);
 if(t>8600)lanterneC(ctx,q,t-8600)
}

// --- Chi abita dove, e l'ordine dei quartieri
const QUARTIERI_C=[
 {id:'p2_citta',nome:"KARU'S CITY",sotto:'THE GREAT ALBATROSS',terra:567,sfondo:(c,q)=>sfondoCitta(c,q),vive:vitaStrada,piani:()=>[],gente:q=>GENTE_C.filter(s=>q.viste.size<2||!['bambina','guardia'].includes(s.n))},
 {id:'p2_tetti',nome:'THE WINDMILL ROOFS',sotto:'JUMP FROM ROOF TO ROOF',terra:570,sfondo:sfondoTetti,vive:vitaTetti,piani:pianiTetti,gemme:[[560,285],[600,285],[640,285],[120,377],[190,377]],
  gente:q=>[{n:'bambina',x:372,verso:1,senza:!q.favori.has('uccello'),dice:q.favori.has('uccello')?['One day I will fly\na real serpent. You will see.']:['There! My bird is stuck\non the windmill!','Climb the roofs!\nYour whip can reach it.']}]},
 {id:'p2_giardini',nome:'THE HANGING GARDENS',sotto:'UNDER THE GREAT WING',terra:570,sfondo:sfondoGiardini,vive:vitaGiardini,piani:()=>[],gemme:[[720,555],[760,555],[1180,555]],
  gente:q=>[{n:'erborista',x:668,verso:-1,dice:q.favori.has('fiori')?['The moonpetals smell of rain.\nListen, they hum at night.']:['Three moonpetals bloom up high.\nCan you pick them for me?','Jump on the big leaves!\nAnd mind the bees.']}]},
 {id:'p2_belvedere',nome:'THE LOOKOUT',sotto:'AT THE EDGE OF THE SKY',terra:545,sfondo:sfondoBelvedere,vive:vitaBelvedere,piani:()=>[],
  gente:q=>[{n:'guardia',x:300,verso:1,dice:['Red balloons! The Captain is spying on us.\nHelp me shoot them down!','Keep your eyes on the clouds.']},{n:'anziana',x:1030,verso:-1,dice:['The guard needs your eyes, child.\nThen come back to me.','Speak softly: it listens.']}]}
];
function entraQuartiere(g,q,i,indietro){
 const Q=QUARTIERI_C[i];q.quart=i;q.fatti={};
 Object.assign(q,{fase:'gira',da:due,entrato:due,cam:indietro?LARGA_C-800:0,alto:0,sopra:null,frase:null,parla:null,armi:'',blocca:false,frustate:null,uccello:null,petali:null,spie:null,passa:null,volanti:[],pallottole:[],gemme:[],scoppi:[],
  gente:Q.gente(q).map((s,k)=>({...s,casa:s.verso,seme:k+i,detto:0,parlato:0,nato:due,prima:0}))});
 TERRA_P2=Q.terra;Object.assign(g,{jonny_x:indietro?700:26,jonny_y:TERRA_P2-PIEDI,is_jumping:false,jump_count:15,inScena:false,scatto:indietro===undefined?null:g.scatto,schegge:[]});g.bullets.length=0;if(g.arco?.dardi)g.arco.dardi=[];g.animazione=null;
 if(!q.viste.has(i)){q.viste.add(i);q.nuovo=true;for(const [x,y] of Q.gemme??[])q.gemme.push({x:x-q.cam,y,vx:0,vy:0,da:due,ferma:true})}else q.nuovo=false
}
