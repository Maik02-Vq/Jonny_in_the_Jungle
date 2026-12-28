'use strict';
// ---- Parte 2, il finale: la Capitana ruba la piuma d'oro e fa saltare il ponte. Jonny precipita fra i rottami, il costume perde le penne,
// l'ultimo colpo d'ali lo posa nell'acqua bassa di un'isola nuova. Di notte il dirigibile si allontana e al largo si accende una citta' sommersa.
// Prima di tutto questo, il passaggio dai tetti alla nave: Karu porta via la gente (salitaV, chiamata da capitanoA in parte2_attacco.js).

// --- Dai tetti alla nave
const SALITA_V=[1500,8600,10300,11600]; // Karu parla, la frusta aggancia la catena, si sale, buio
const GENTE_K=[['fabbra',470],['erborista',395],['mercante',318],['bambina',250],['anziana',190]];
function salitaV(g,q,ctx,una,t){ // vera quando e' finita
 const meta=640,su=dolce(t/2600);
 if(tap.Enter&&t>400){const poi=SALITA_V.find(x=>x>t+60);if(poi&&poi<=SALITA_V[1]){q.daSale-=poi-t;q.frase=null}}
 if(t<SALITA_V[1]-600)chiamaEnter=due;
 if(una('argano',true)){suono('catena',.6);suono('corda',.4)}
 // Karu torna indietro col serpente carico di gente
 const u=(t-700)/7600,X=tra(-420,1500,u<.42?.52*dolce(u/.42)*1:u<.62?tra(.52,.6,(u-.42)/.2):.6+.4*((u-.62)/.38)**1.6),Y=250+16*Math.sin(due/620)-120*max(0,u-.62),K=.62;
 if(u>0&&u<1.05){
  q.karuPosa='su';q.boccaK=[min(720,max(80,X-14)),Y-92];
  for(const [n,l] of GENTE_K){const im=disP2(n),w=im.width/2,k=.62,x=X+(l-600)*K,y=Y+(dorsoP2(q,l)-470)*K+4;if(x<-60||x>860)continue;ctx.save();ctx.translate(int(x),int(y+1.5*Math.sin(due/160+l)));ctx.rotate(.05*Math.sin(due/420+l));ctx.scale(k,k);ctx.drawImage(im,mod(due+l*31,3100)<130?w:0,0,w,im.height,-w/2,-im.height,w,im.height);ctx.restore()}
  dragoPiccolo(g,q,X,Y,K,-.03*Math.sin(due/900)-.12*max(0,u-.62),false)
 }
 if(una('karu',t>SALITA_V[0]))diceP2(q,'The roofs are burning! I carry the people.\nThe ship is yours, Jonny!',SALITA_V[1]-SALITA_V[0]-600,()=>[max(215,min(585,q.boccaK[0])),max(190,q.boccaK[1])]);
 // la catena dell'argano resta appesa: Jonny la prende con la frusta e sale
 const jx=g.jonny_x+34,cx=min(meta,jx+96),cy=TERRA_P2-250;
 if(t>SALITA_V[1]-1900)catenaA(ctx,cx,cy+min(0,(t-SALITA_V[1]+900)*.5),cx+20,-60,5*Math.sin(due/400));
 if(una('frusta',t>SALITA_V[1])){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play();suono('corda',.6);if(g.animazione)g.animazione.verso=1}
 if(t>SALITA_V[1]+140){const k=max(0,(t-SALITA_V[1]-420)/900);lineaFrusta(ctx,jx+6,g.jonny_y+22,cx,cy+18,t-SALITA_V[1]<420?8:0);if(t>SALITA_V[1]+420){if(una('vola',true)){suono('jonny_salto',.5);suono('fendente',.4)}q.alto=560*k*k;g.jonny_x=min(cx-34,g.jonny_x+2.4);g.is_jumping=true;g.jump_count=3}}
 const b=fascia01(t,SALITA_V[2]-300,SALITA_V[2]+260);if(b>0){ctx.fillStyle='rgba(20,6,16,'+b+')';ctx.fillRect(-200,-200,1200,1000)}
 return t>SALITA_V[2]+320
}

// --- La piuma d'oro, presa dalla posa di lei che la tiene in mano
function piumaOro(ctx,x,y,a,k=1){
 const [sx]=POSE_V.piuma;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,46*k+5*Math.sin(due/110),'255,205,90',.75);ctx.restore();
 ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);ctx.imageSmoothingEnabled=false;ctx.scale(k,k);ctx.drawImage(disP2('capitana'),sx+59,0,24,34,-12,-17,24,34);ctx.restore()
}

// --- 1. La resa, il furto, l'esplosione
const RESA_V=[900,5200,7400,11700,13700,19000,21300]; // si arrende, Jonny si gira, parla alle spalle, l'uncino, ha la piuma, esplode, bianco
function* resaV(g,q){
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o);
 entraV(g,q,0);q.fase='resa';q.cam=100;q.brano='capitana';const v=q.ves;Object.assign(v,{x:690,posa:'terra',stato:'terra',verso:-1});
 Object.assign(g,{jonny_x:300,jonny_y:TERRA_P2-PIEDI,inScena:true});let da=due;
 const mano=()=>[v.x-q.cam-33,TERRA_P2-86];
 while(true){
  const t=due-da;pygame.event.get();
  if(t<RESA_V[5])chiamaEnter=due;
  if(tap.Enter&&t>300){const poi=[RESA_V[1],RESA_V[2],RESA_V[3],RESA_V[4],RESA_V[5]].find(x=>x>t+60);if(poi){da-=poi-t;q.frase=null}}
  g.keys=t>RESA_V[1]&&t<RESA_V[1]+1500&&g.jonny_x>170?{ArrowLeft:true}:t<200?{ArrowRight:true}:{};
  advanceBullets(g);g.velocity=min(g.velocity,3);sfondoPonteV(ctx,q);
  for(let i=0;i<6;i++)fiammaA(ctx,[40,205,392,566,742,790][i],TERRA_P2-([70,4,72,6,70,0][i]),[54,46,60,44,70,60][i],[80,56,86,50,104,80][i],i);
  if(una('resa',t>RESA_V[0]))diceP2(q,'Enough...\nYou win, kid.',3200,boccaV(q));
  if(una('spalle',t>RESA_V[2]))diceP2(q,'Never turn your back\non a captain.',3000,boccaV(q));
  const jx=g.jonny_x+34,jy=g.jonny_y+58,L=(t-RESA_V[3])/260,R=(t-RESA_V[3]-420)/420;
  if(una('uncino',t>RESA_V[3])){suono('uncino',.7);suono('capitana_affondo',.5)}
  if(una('presa',t>RESA_V[3]+260)){suono('gemma',.6);suono('sole',.6);scuoti(g,7,300);schegge(g,jx,jy,26,['#ffffff','#ffe45c','#ffb43a'],5.5);if(g.animazione)g.animazione.verso=1}
  if(t>RESA_V[4]-60)v.posa='piuma';
  if(una('fuoco',t>RESA_V[4]+500))diceP2(q,'If I fall,\nyou fall with me!',3300,boccaV(q));
  disegnaV(ctx,q);
  if(L>0&&R<1){const [mx,my]=mano(),u=L<1?L:1-max(0,R),x=tra(mx,jx+10,u),y=tra(my,jy,u);catenaA(ctx,mx,my,x+8,y,L<1?10:3);const im=disP2('uncino');ctx.save();ctx.translate(int(x),int(y));ctx.rotate(Math.PI/2);ctx.drawImage(im,-im.width/2,-im.height+16);ctx.restore();if(L>=1)piumaOro(ctx,x-4,y-4,.6+R,1)}
  if(t>RESA_V[4]){const [mx,my]=[v.x-q.cam-30,TERRA_P2-102];ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,mx,my,54+7*Math.sin(due/110),'255,205,90',.55);ctx.restore();if(onda(due,2.3)>.6)stella(ctx,mx+6,my-10,7)}
  g.jonny_y=TERRA_P2-PIEDI;drawPlayerAndFire(g);
  for(let k=0;k<11;k++)if(una('boom'+k,t>RESA_V[5]-900+k*250)){scoppioP2(g,q,k<3?700-40*k:40+720*caso(k+5),TERRA_P2-10-90*caso(k),1.2+k*.09);suono(k%2?'legno_spezza':'esplosione',.7);scuoti(g,10+k,420)}
  if(t>RESA_V[5])q.brano='silenzio';
  disegnaScoppiP2(ctx,q);disegnaSchegge(g);faville(ctx,22,q.cam);disegnaHud(g);fraseP2(ctx,q);
  const b=1-fascia01(t,0,500),w=fascia01(t,RESA_V[6]-700,RESA_V[6]-80);if(b>0){ctx.fillStyle='rgba(20,6,16,'+b+')';ctx.fillRect(0,0,800,600)}if(w>0){ctx.fillStyle='rgba(255,236,206,'+w+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);yield 1000/60;
  if(t>RESA_V[6])return
 }
}

// --- 2. La caduta fra i rottami: si sterza e si plana come dal balcone, ma ogni urto strappa penne
const ALTO_F=3500,Y_F=200;
function cieloFinale(ctx,h,jy){ // dal tramonto alla notte, poi sale il mare
 const u=1-h/ALTO_F,s=ctx.createLinearGradient(0,0,0,600),m=(a,b)=>'rgb('+a.map((x,i)=>int(tra(x,b[i],dolce(u*1.15)))).join(',')+')';
 s.addColorStop(0,m([64,38,120],[6,8,38]));s.addColorStop(.55,m([190,84,110],[30,22,84]));s.addColorStop(1,m([250,150,80],[70,36,104]));ctx.fillStyle=s;ctx.fillRect(0,0,800,600);
 const n=fascia01(u,.45,.9);if(n>0)for(let i=0;i<46;i++){ctx.globalAlpha=n*(.4+.5*abs(Math.sin(due/700+i)));ctx.fillStyle='#ffffff';const l=i%7?2:3;ctx.fillRect(int(800*caso(i+2)),int(mod(560*caso(i+60)+h*.02,560)),l,l)}
 for(let i=0;i<18;i++){const k=.8+.8*caso(i+4),alt=700+i*165,y=jy+47+(h-alt)*(.75+.5*caso(i+8)),c=nuvolaTramonto(i%3);if(y<-240||y>700)continue;ctx.globalAlpha=(.6+.3*caso(i+2))*(1-.75*u);ctx.drawImage(c,int(-140+900*caso(i+17)-c.width*k/3),int(y),int(c.width*k),int(c.height*k))}
 ctx.globalAlpha=1;
 const mare=jy+90+h;if(mare<640){const g=ctx.createLinearGradient(0,mare,0,600);g.addColorStop(0,'#28407e');g.addColorStop(1,'#0c1c4a');ctx.fillStyle=g;ctx.fillRect(0,int(mare),800,640);for(let i=0;i<40;i++){const y=mare+6+caso(i+5)**2*320,l=16+60*caso(i+30);if(y>600)continue;ctx.globalAlpha=.25+.35*abs(Math.sin(due/420+i));ctx.fillStyle=i%4?'#7fa8e8':'#f4e8c8';ctx.fillRect(int(mod(800*caso(i+9)+12*Math.sin(due/900+i),800)),int(y),int(l),2)}ctx.globalAlpha=1}
}
function* cadutaV(g,q){
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o),s={h:ALTO_F,v:9,a:0,da:due,colpi:0},tiene=()=>!!(keys.Space||tap.Space);
 const rottami=Array.from({length:19},(_,i)=>({alt:ALTO_F-620-i*140,x:120+560*caso(i*3+5),tipo:i%4,a:caso(i)*6,gira:(caso(i+40)-.5)*.05,cade:.5+.7*caso(i+70),va:(caso(i+20)-.5)*.8})),gemme=Array.from({length:12},(_,i)=>({alt:ALTO_F-700-i*190,x:400+250*Math.sin(i*1.1)})),penne=[];
 q.fase='caduta';q.fatti={};q.brano='silenzio';q.cade=true;q.frase=null;q.scoppi=[];q.vento=true;
 Object.assign(g,{inScena:true,jonny_x:366,is_jumping:true,jump_count:-9,planata:{su:false,da:0,fatto:-1e9,resta:1e9},schegge:[]});clearKeys();
 while(s.h>0){
  const t=due-s.da,ultimo=s.h<330;pygame.event.get();
  g.keys=t<700||ultimo?{}:{ArrowLeft:keys.ArrowLeft||tap.ArrowLeft,ArrowRight:keys.ArrowRight||tap.ArrowRight,Space:tiene()};
  const ali=ultimo||t>700&&tiene(),p=g.planata;
  s.v=tra(s.v,ultimo?2.1:t<700?9:ali?3.3+.35*min(5,s.colpi):8.2,ali?.13:.05);if(ali&&!p.su){p.da=due;colpoDAli(g)}p.su=ali;p.fatto=due;
  if(una('ultimo',ultimo)){suono('ombra',.4);for(let i=0;i<16;i++)penne.push({x:g.jonny_x+34,y:Y_F+50,vx:casoP2(-3,3),vy:casoP2(-3,1),i,da:due})}
  if(t>700)g.jonny_x+=((g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0))*4.2;g.jonny_x=max(40,min(692,g.jonny_x));
  s.h=max(0,s.h-s.v);const basso=min(1,s.h/330),jy=tra(330,Y_F,basso);g.jonny_y=jy;q.alto=s.h;const jx=g.jonny_x+34;
  advanceBullets(g);cieloFinale(ctx,s.h,jy);
  const su=ALTO_F-s.h;if(su<1000){disegnaDirigibile(ctx,430+su*.05,60-su*.45,2.4);for(let i=0;i<4;i++)fiammaA(ctx,300+i*80,110-su*.45,70,90,i)}
  for(const r of rottami){
   r.alt-=r.cade;r.x+=r.va;r.a+=r.gira;const y=jy+47+(s.h-r.alt);if(y<-90||y>680)continue;
   ctx.save();ctx.translate(int(r.x),int(y));ctx.rotate(r.tipo===3?.2*Math.sin(r.a):r.a);
   if(r.tipo===0){ctx.fillStyle='#1c0f22';ctx.fillRect(-50,-9,100,18);ctx.fillStyle='#7a4a28';ctx.fillRect(-48,-7,96,6);ctx.fillStyle='#5a3018';ctx.fillRect(-48,-1,96,8);ctx.fillStyle='#c98a2e';ctx.fillRect(-40,-7,5,14);ctx.fillRect(34,-7,5,14)}
   else if(r.tipo===1){const [a,b,w,h]=PEZZI_PASSAGGIO.botte;ctx.drawImage(images['passaggio_pezzi.png'].img,a,b,w,h,-w/2,-h/2,w,h)}
   else if(r.tipo===2){const im=disP2('cannone_rotto');ctx.drawImage(im,-im.width/2,-im.height/2)}
   else{const im=disP2('pezzo_c');ctx.drawImage(im,-im.width/2,-im.height/2)}
   ctx.restore();if(r.tipo!==1)fiammaA(ctx,r.x+10,y-2,34,46,r.tipo);
   if(!r.preso&&t>700&&!ultimo&&abs(r.x-jx)<(r.tipo>1?66:54)&&abs(y-jy-47)<44){
    r.preso=true;s.colpi++;g.life=max(8,g.life-6);suono('legno_spezza',.6);scuoti(g,8,260);schegge(g,jx,jy+40,14,['#ffffff','#ffe45c','#a86a34'],4.5);for(let i=0;i<9;i++)penne.push({x:jx,y:jy+45,vx:casoP2(-3.4,3.4),vy:casoP2(-4,1),i,da:due})
   }
  }
  for(const p of gemme){if(p.presa)continue;const y=jy+47+(s.h-p.alt);if(y<-20||y>630)continue;if(abs(p.x-jx)<54&&abs(y-jy-47)<58){p.presa=true;g.gemme=(g.gemme||0)+1;g.gemmaDa=due;suono('gemma',.4);schegge(g,p.x,y,6,VERDI_P2,2.4);continue}ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x,y,24,'90,255,140',.4);ctx.restore();gemmaP2(ctx,p.x,y,1)}
  if(s.v>2.6){ctx.fillStyle='#ffffff';for(let i=0;i<20;i++){const l=16+s.v*7*caso(i+3),y=640-mod(due*(.35+s.v*.07)*(.7+.6*caso(i))+caso(i+9)*900,760);ctx.globalAlpha=min(.45,s.v*.04);ctx.fillRect(int(800*caso(i+21)),int(y),2,int(l))}ctx.globalAlpha=1}
  if(due>(s.penna??0)){s.penna=due+(ali?520:260);penne.push({x:jx+casoP2(-20,20),y:jy+30,vx:casoP2(-1.2,1.2),vy:-1.5,i:int(casoP2(0,9)),da:due})} // le penne se ne vanno una alla volta
  for(const f of penne){const u=(due-f.da)/1700;if(u>1)continue;f.x+=f.vx+Math.sin(due/160+f.i);f.y+=f.vy-s.v*.35;ctx.globalAlpha=1-u;piumaP2(ctx,f.x,f.y,due/240+f.i,16,f.i);ctx.globalAlpha=1}
  s.a=t<700?t*.009:tra(s.a>Math.PI?s.a-6.283:s.a,ali?.06*Math.sin(due/170)*min(3,s.colpi):.18*Math.sin(due/130),.2);
  ctx.save();ctx.translate(jx,jy+47);ctx.rotate(s.a);ctx.translate(-jx,-jy-47);drawPlayerAndFire(g);ctx.restore();
  disegnaSchegge(g);if(su<1400)faville(ctx,26,0);
  if(t>800&&t<3800&&!ali)consiglio(g,'HOLD JUMP TO GLIDE');else if(t>800&&t<4200)consiglio(g,'STEER THROUGH THE WRECKAGE');
  disegnaHud(g);applicaScossa(g);
  const b=1-fascia01(t,0,420),w=fascia01(40-s.h,0,36);if(b>0){ctx.fillStyle='rgba(255,236,206,'+b+')';ctx.fillRect(0,0,800,600)}if(w>0){ctx.fillStyle='rgba(214,236,255,'+w+')';ctx.fillRect(0,0,800,600)}
  yield 1000/60
 }
 q.vento=false;q.cade=false;suono('tuffo',.8);suono('acqua_tuffo',.5)
}

// --- 3. La spiaggia: il costume e' a pezzi, resta una penna. Il dirigibile se ne va, al largo si accendono le luci
const SPIAGGIA_V=[2600,5200,9800,12800,18600]; // si alza, guarda il mare, le luci cominciano, tutte accese, chiusura
function luciSommerse(ctx,t,dx){ // la citta' sotto l'acqua: righe che ondeggiano, piu' chiare man mano
 const im=disP2('sommersa'),a=fascia01(t,0,3000);if(a<=0)return;
 const W=430,H=156,x=330-dx,y=292;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+W/2,y+90,250,'40,200,210',.26*a);
 ctx.beginPath();ctx.rect(0,276,800,176);ctx.clip();
 for(let r=0;r<H;r+=2){const k=r/H,o=(1.5+3.5*k)*Math.sin(due/520+r*.13)+1.4*Math.sin(due/210+r*.31),u=max(0,min(1,(t-300-abs(k-.72)*2600)/900));ctx.globalAlpha=(.62+.12*Math.sin(due/640+r*.05))*u;ctx.drawImage(im,0,48+r/H*158,560,158*2/H,int(x+o),y+r,W,2)}
 ctx.globalAlpha=1;for(let i=0;i<26;i++){const q=caso(i+3),on=fascia01(t,400+q*2600,900+q*2600);if(!on)continue;const X=x+30+(W-60)*caso(i+44),Y=y+46+92*caso(i+17);alone(ctx,X+2*Math.sin(due/500+i),Y,7+5*caso(i+8),i%3?'255,214,110':'120,255,240',on*(.4+.25*Math.sin(due/(240+300*q)+i)))}
 ctx.restore()
}
function* spiaggiaV(g,q){
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o),da=due,dx=50,suolo=548;
 q.fatti={};q.fase='spiaggia';q.brano='silenzio';TERRA_P2=suolo;Object.assign(g,{costume:false,planata:null,inScena:true,jonny_x:236,jonny_y:suolo-PIEDI,is_jumping:false,jump_count:15,animazione:null,colpito:null,schegge:[]});g.life=max(g.life,20);g.vita=g.life;g.bullets.length=0;clearKeys();q.mare=true;
 let salto=0;
 while(true){
  let t=due-da+salto;pygame.event.get();
  if(t<SPIAGGIA_V[4]-900)chiamaEnter=due;if(tap.Enter&&t>800){const poi=[SPIAGGIA_V[0],SPIAGGIA_V[2],SPIAGGIA_V[4]].find(x=>x>t+60);if(poi){salto+=poi-t;t=poi}}
  g.keys=t>SPIAGGIA_V[1]&&g.jonny_x<300?{ArrowRight:true}:{};advanceBullets(g);g.velocity=1.6;if(g.keys.ArrowRight)g.jonny_x+=1.6;
  ctx.drawImage(disP2('spiaggia'),-dx,0);
  for(let i=0;i<22;i++){const z=Math.sin(due/(500+400*caso(i))+i*2);if(z>.35){ctx.globalAlpha=z;ctx.fillStyle='#ffffff';ctx.fillRect(int(800*caso(i+31)),int(170*caso(i+13)),2,2)}}ctx.globalAlpha=1;
  luciSommerse(ctx,t-SPIAGGIA_V[2],dx);
  for(let i=0;i<30;i++){const y=276+168*caso(i+5)**1.4,l=(10+44*caso(i+30))*(y-240)/200,z=Math.sin(due/(700+500*caso(i))+i*1.7);if(z<0)continue;ctx.globalAlpha=.3*z;ctx.fillStyle='#8fb8f0';ctx.fillRect(int(800*caso(i+9)-l/2),int(y),int(l),2)}ctx.globalAlpha=1; // il mare che luccica
  for(let k=0;k<2;k++){const f=Math.sin(due/1500+k*2.4),y=int([472,511][k]+[5,9][k]*f);ctx.globalAlpha=.55-.2*f;ctx.fillStyle='#e8ecff';for(let x=0;x<800;x+=8)ctx.fillRect(x,int(y+3*Math.sin(x/46+due/900+k*2)+2*Math.sin(x/19+k)),8,k?3:2)}ctx.globalAlpha=1; // le onde a riva
  { // il dirigibile, ferito, si allontana con la piuma d'oro
   const u=t/22000,x=tra(500,765,u),y=tra(132,96,u)+4*Math.sin(due/900),k=tra(.42,.2,min(1,u));for(let i=0;i<9;i++){const w=mod(due/3600+i/9,1),l=(5+15*w)*k*2;ctx.globalAlpha=.4*(1-w);ctx.fillStyle='#1c1838';ctx.fillRect(int(x-50*k-120*w*k-l/2),int(y-30*k-46*w*k),int(l),int(l))}ctx.globalAlpha=1;disegnaDirigibile(ctx,x,y,k,{tinta:'#1a1438',quanto:.72,rosso:'#5a2440'});ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+20*k,y+34*k,20*k,'255,205,90',.7);ctx.restore()
  }
  // quello che resta del costume, a riva
  const m=disP2('maschera'),gal=2*Math.sin(due/700);ctx.save();ctx.translate(150,int(suolo-12+gal*.4));ctx.rotate(-.32);ctx.drawImage(m,-m.width/2,-m.height/2);ctx.restore();
  for(let i=0;i<13;i++){const riva=i%2,x=60+430*caso(i+6)+(riva?0:6*Math.sin(due/900+i)),y=riva?suolo-8+30*caso(i+2):488+14*caso(i+12)+2*Math.sin(due/600+i);if(abs(x-150)<44&&riva)continue;piumaP2(ctx,x,y,caso(i+21)*6.283+(riva?0:.1*Math.sin(due/500+i)),14+6*caso(i),i)}
  const jx=g.jonny_x+34,alza=dolce((t-SPIAGGIA_V[0])/650);
  ctx.fillStyle='rgba(20,10,40,.4)';ctx.beginPath();ctx.ellipse(jx,suolo-1,tra(46,26,alza),6,0,0,7);ctx.fill();
  ctx.save();if(alza<1){ctx.translate(jx,suolo-10*(1-alza));ctx.rotate(-1.48*(1-alza));ctx.translate(-jx,-suolo)}drawPlayerAndFire(g);ctx.restore(); // sdraiato, poi in piedi
  if(una('su',t>SPIAGGIA_V[0]+500))suono('golem_passo',.15);
  if(t>SPIAGGIA_V[1]-1200){const u=fascia01(t,SPIAGGIA_V[1]-1200,SPIAGGIA_V[1]-300);if(t<SPIAGGIA_V[2])piumaP2(ctx,jx+22,tra(suolo-6,g.jonny_y+48,u),-1.1+.1*Math.sin(due/300),24,1)} // l'ultima penna, raccolta
  if(una('luci',t>SPIAGGIA_V[2])){suono('sole',.25);q.brano='citta';q.piano=.5}
  if(una('tutte',t>SPIAGGIA_V[3]))suono('arrivo_luce',.3);
  if(t>SPIAGGIA_V[4])continuaP2(g,ctx,t-SPIAGGIA_V[4]);
  const b=1-fascia01(t,0,1500);if(b>0){ctx.fillStyle='rgba(214,236,255,'+b+')';ctx.fillRect(0,0,800,600)}
  spostaTela(0,0);yield 1000/60;
  if(t>SPIAGGIA_V[4]+4700)return
 }
}
function* finaleV(g,q,da='resa'){
 if(da!=='resa'){entraV(g,q,0);g.inScena=true}
 if(da==='resa')yield* resaV(g,q);
 if(da!=='spiaggia')yield* cadutaV(g,q);
 yield* spiaggiaV(g,q);
 q.mare=q.vento=false;q.piano=null;g.costume=false // resta la seconda pistola
}
