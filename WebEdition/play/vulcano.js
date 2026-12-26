'use strict';
// ---- Scena 10: il pavimento degli inferi, la vittoria e la fuga sul ponte ----------
// Durante il duello Jonny e Duskar stanno su lastre di pietra. Sconfitto Duskar il
// vulcano erutta, le lastre cedono e Jonny salta (Spazio) sul ponte di mezzo.
const PIEDI=94,PONTE_Y=386,PONTE_K=.86,LASTRE_PONTE=[[0,213],[252,433],[470,840]],LASTRA_L=100;
const CRATERE=[413,62];
let lastra,lava;
function preparaLastre(){ // ritagliate dal ponte dipinto sullo sfondo, a specchio per non ripetersi
 const img=images['regno_fuoco.png'].img,kx=img.width/800,ky=img.height/600;
 lastra=blank(800,62);const c=lastra.getContext('2d');c.imageSmoothingEnabled=false;
 for(let i=0;i<8;i++){c.save();c.translate(i*100+(i%2?100:0),0);c.scale(i%2?-1:1,1);c.drawImage(img,502*kx,352*ky,100*kx,60*ky,0,1,100,61);c.restore()}
 c.fillStyle='rgba(16,6,16,.8)';for(let i=1;i<8;i++)c.fillRect(i*100-1,3,2,58);
 c.fillStyle='rgba(255,150,60,.5)';c.fillRect(0,0,800,2);
}
// Quando cede ciascuna lastra: da destra verso sinistra, quella di Jonny per ultima.
const cedeLastra=i=>1300+(7-i)*520+(i<2?1500:0);
function pavimentoInferi(ctx,p){
 if(!lastra)preparaLastre();
 if(!p){ctx.drawImage(lastra,0,466);return}
 const t=due-p.da;
 for(let i=0;i<8;i++){
  const q=t-cedeLastra(i),x=i*LASTRA_L;
  if(q>1100)continue;
  const giu=q>0?q*q*.00016:0,trema=q>-600?2.4*Math.sin(t/19+i):0;
  ctx.save();ctx.translate(x+50+trema,497+giu);ctx.rotate(q>0?q*.00022*(i%2?1:-1):0);ctx.globalAlpha=q>700?1-(q-700)/400:1;ctx.drawImage(lastra,x,0,100,62,-50,-31,100,62);ctx.restore()
 }
 ctx.globalAlpha=1
}

// ---- Vittoria ------------------------------------------------------------------------
const VITTORIA_MS=3600;
function* vittoriaDuskar(g){
 const ctx=g.screen.ctx,da=due,x=int(max(40,min(660,g.jonny_x))),s1=scritta('DUSKAR DEFEATED',7,'#fff3b0','#ff7a2a'),s2=scritta('MISSION COMPLETED',4),fatti={};
 g.is_jumping=false;g.jump_count=15;g.bullets.length=0;spostaTela(0,0);suono('vittoria',.75);
 for(let t=0;t<VITTORIA_MS;t=due-da){
  let salta=false;for(const e of pygame.event.get())if(t>500&&e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  if(salta)break;
  disegnaSfondo(g);disegnaPaesaggio(g);
  const luce=fascia01(t,0,700),cx=x+34;
  ctx.fillStyle='rgba(20,4,16,'+.45*luce+')';ctx.fillRect(0,0,800,600);
  raggiera(ctx,cx,450,t,.13*luce,'#ffd070',16,30,640);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,cx,450,150+8*onda(t,6),'255,200,100',.5*luce);ctx.restore();
  for(let i=0;i<60;i++){ // scintille dorate che ricadono
   const u=(t/1000-caso(i)*.9)/(1.2+caso(i+3));if(u<0||u>1)continue;
   const a=(caso(i+7)-.5)*2.6,v=300+260*caso(i+11);ctx.globalAlpha=1-u;ctx.fillStyle=['#ffe45c','#fffbe0','#ff8a2a','#8fe060'][i%4];
   ctx.fillRect(int(cx+Math.sin(a)*v*u),int(430-Math.cos(a)*v*u*1.3+420*u*u),4,4)
  }
  ctx.globalAlpha=1;
  fotogramma('esulta',Math.floor(t/130)%6,ctx,x,400-Math.round(16*Math.max(0,Math.sin(t/195))));
  const b=min(1,(t-250)/190);
  if(b>0){
   const k=(1+1.9*(1-b)**2)*min(1,740/s1.width);
   ctx.fillStyle='rgba(12,6,16,'+.6*b+')';ctx.fillRect(0,120,800,150);ctx.fillStyle='#c98a2e';ctx.fillRect(0,120,800,3);ctx.fillRect(0,267,800,3);
   ctx.globalAlpha=b;ctx.drawImage(s1,int(400-s1.width*k/2),int(178-s1.height*k/2),int(s1.width*k),int(s1.height*k));ctx.globalAlpha=1;
   if(b===1&&!fatti.botto){fatti.botto=true;suono('duskar_impatto',.6);scuoti(g,8,350)}
  }
  if(t>900){ctx.globalAlpha=min(1,(t-900)/300);ctx.drawImage(s2,int(400-s2.width/2),224);ctx.globalAlpha=1}
  applicaScossa(g);
  yield 1000/60
 }
 g.scossa=null;spostaTela(0,0)
}

// ---- La fuga -----------------------------------------------------------------------
function iniziaPonte(g){
 [g.jonny_x,g.jonny_y]=[100,400];[g.is_jumping,g.jump_count]=[false,15];g.scatto=null;g.colpito=null;
 g.ponte={da:due,fase:'lastre',vy:0,k:1,piedi:400+PIEDI,sicuro:100,bombe:[],prossima:due+4200,fatti:{},tuffi:[]};
 if(g.animazione)g.animazione.verso=1
}
const sopraPonte=c=>LASTRE_PONTE.find(([a,b])=>c>a-6&&c<b+6);
const livelloLava=p=>tra(606,484,fascia01(due-p.da,1500,8500));
function tastiPonte(g){
 const p=g.ponte;
 if(!p||g.current_background!==10)return;
 p.salta=g.keys.Space;delete g.keys.Space; // salto con le misure del ponte, qui sotto
 if(p.volo)delete g.keys.ArrowLeft,delete g.keys.ArrowRight
}
const arrivoPonte=g=>max(20,min(700,puntoSicuro(g.jonny_x+34)-34)); // dove lo porta il salto dalle lastre
function voloPonte(g,p,x1,durata,alto,forte){p.volo={x0:g.jonny_x,y0:p.piedi,x1,k0:p.k,da:due,durata,alto,forte}}
function bruciaPonte(g,p,x1){
 g.life-=10;suono('lava',.7);scuoti(g,5,260);
 for(let i=0;i<5;i++)p.tuffi.push({x:g.jonny_x+34+(i-2)*13,y:min(p.piedi,500),da:due,seme:i*7});
 schegge(g,g.jonny_x+34,p.piedi-6,18,['#fff3b8','#ffb03a','#ff5a2a'],5);
 voloPonte(g,p,x1,760,150,true)
}
function muoviPonte(g){
 const p=g.ponte;
 if(!p)return;
 if(g.current_background!==10){g.ponte=null;g.is_jumping=false;g.jump_count=15;g.jonny_y=g.current_background===11?400:g.jonny_y;return}
 const t=due-p.da,alto=()=>{g.is_jumping=true;g.jump_count=max(-15,min(15,Math.round(-p.vy*1.55)))};
 if(p.volo){ // salto sul ponte, o rimbalzo fuori dalla lava
  const v=p.volo,u=min(1,(due-v.da)/v.durata);
  g.jonny_x=tra(v.x0,v.x1,u);p.piedi=tra(v.y0,PONTE_Y,u)-v.alto*4*u*(1-u);p.k=tra(v.k0,PONTE_K,u);p.vy=(u-.5)*19;alto();
  if(u>=1){p.volo=null;p.fase='ponte';p.vy=0;p.piedi=PONTE_Y;g.is_jumping=false;g.jump_count=15;p.sicuro=g.jonny_x}
 }else if(p.fase==='lastre'){
  g.is_jumping=false;g.jump_count=15;
  const fine=[...Array(8).keys()].filter(i=>t<cedeLastra(i)).length*LASTRA_L;
  g.jonny_x=max(0,min(g.jonny_x,max(20,fine-62)));
  if(fine===0||t>cedeLastra(0)-60)bruciaPonte(g,p,110);
  else if(p.salta){g.jump_sound.stop();g.jump_sound.play();voloPonte(g,p,arrivoPonte(g),640,70)}
 }else{
  const c=g.jonny_x+34,sotto=sopraPonte(c);
  if(p.salta&&p.piedi>=PONTE_Y&&sotto){p.vy=-8.6;g.jump_sound.stop();g.jump_sound.play()}
  if(p.vy||!sotto||p.piedi<PONTE_Y){
   const prima=p.piedi;p.vy=min(12,p.vy+.42);p.piedi+=p.vy;alto();
   if(sotto&&p.vy>0&&prima<=PONTE_Y+4&&p.piedi>=PONTE_Y){p.piedi=PONTE_Y;p.vy=0;g.is_jumping=false;g.jump_count=15}
   if(p.piedi>474)bruciaPonte(g,p,puntoSicuro(c,p.sicuro)-34)
  }else{g.is_jumping=false;g.jump_count=15;p.sicuro=g.jonny_x}
 }
 g.jonny_y=p.piedi-PIEDI
}
function puntoSicuro(c,ultimo){ // punto calpestabile piu' vicino (o quello da cui e' caduto)
 const v=LASTRE_PONTE.map(([a,b])=>max(a+26,min(b-26,ultimo!=null?ultimo+34:c)));
 const m=ultimo!=null?ultimo+34:c;return v.reduce((a,b)=>abs(b-m)<abs(a-m)?b:a)
}
function eruzione(ctx,t,forza){
 const [x,y]=CRATERE;
 ctx.save();ctx.globalCompositeOperation='lighter';
 alone(ctx,x,y-30,190*forza+10*onda(t,8),'255,90,30',.75);alone(ctx,x,y,90*forza+6*onda(t,13),'255,220,120',.9);ctx.restore();
 for(let i=0;i<34;i++){ // pennacchio di cenere, illuminato da sotto
  const u=(t/2600+caso(i))%1,r=(16+70*u)*forza,a=(caso(i+5)-.5);ctx.globalAlpha=.5*(1-u)*min(1,u*8);
  ctx.fillStyle=u<.18?'#ff8a3a':u<.4?'#8a2a22':'#2c1220';const px=x+a*(24+190*u)+18*u*onda(t,1.2,i),py=y-14-150*u;ctx.fillRect(int(px-r/2),int(py-r/2),int(r),int(r*.72))
 }
 ctx.globalAlpha=1;
 for(let i=0;i<90;i++){ // fontana di lava
  const v=t/(900+500*caso(i))+caso(i+9),giro=Math.floor(v),u=v-giro,a=(caso(i*3+giro)-.5)*2,s=(.5+.5*caso(i+giro*7))*forza,l=2+4*caso(i+2)*(1-u*.4);
  const px=x+a*190*s*u,py=y-4-330*s*u+ (330*s+70)*u*u;
  ctx.fillStyle=u<.3?'#fffbe0':u<.55?'#ffd76a':u<.8?'#ff8a2a':'#d8421a';ctx.fillRect(int(px),int(py),int(l)+1,int(l)+1)
 }
 for(const [x0,y0,x1,y1,n] of[[404,84,330,216,1],[414,84,420,214,2],[422,84,505,214,3],[398,90,372,212,4]])for(let i=0;i<11;i++){ // colate sui fianchi
  const u=(t/1000*(.4+.25*caso(i+n))+caso(i*n+20))%1;ctx.globalAlpha=Math.sin(u*Math.PI)**.5;ctx.fillStyle=i%2?'#fff0a0':'#ff9a3a';
  ctx.fillRect(int(tra(x0,x1,u**1.2)+6*Math.sin(u*9+n)),int(tra(y0,y1,u)),4,5+9*u)
 }
 ctx.globalAlpha=1
}
function aggiornaPonte(g){
 const p=g.ponte,ctx=g.screen.ctx,t=due-p.da;
 if(t>(p.scoppio??0)){p.scoppio=t+random.randint(3600,5200);suono('eruzione',.75);scuoti(g,5,900,true)}
 for(let i=0;i<8;i++)if(volta(p,'cede'+i,t>cedeLastra(i))){suono('masso',.35);schegge(g,i*100+50,490,10,['#8d8a76','#4a4460','#ff8a2a'],3.6);for(let n=0;n<3;n++)p.tuffi.push({x:i*100+20+n*30,y:512,da:due+500,seme:n*9})}
 // Lapilli: l'ombra sul ponte dice dove cadono.
 if(due>p.prossima&&p.fase==='ponte'){
  const x=puntoSicuro(g.jonny_x+34+random.choice([-1,1])*random.randint(0,150));
  p.bombe.push({x,da:due,giro:random.uniform(-6,6)});p.prossima=due+random.randint(1500,2300)
 }
 for(const b of p.bombe){const u=(due-b.da)/1300;if(u<1){ctx.fillStyle='rgba(255,70,20,'+(.25+.35*u)+')';ctx.beginPath();ctx.ellipse(b.x,PONTE_Y,26*u+4,6*u+1,0,0,7);ctx.fill()}}
}
function disegnaDavantiPonte(g){
 const p=g.ponte,ctx=g.screen.ctx;
 if(!p||g.current_background!==10)return;
 const t=due-p.da;
 p.bombe=p.bombe.filter(b=>{
  const u=(due-b.da)/1300;
  if(u>=1){
   schegge(g,b.x,PONTE_Y-6,16,['#fff3b8','#ff8a2a','#4a4460'],4.4);scuoti(g,3,160);suono('masso',.45);
   if(abs(g.jonny_x+34-b.x)<36&&p.piedi>PONTE_Y-60&&!invulnerabile(g))g.life-=8;
   return false
  }
  if(u>.35){
   const v=(u-.35)/.65,x=b.x+(1-v)*60,y=tra(-60,PONTE_Y-14,v**1.5);
   ctx.save();ctx.globalCompositeOperation='lighter';for(let i=5;i>=0;i--)alone(ctx,x+i*5,y-i*15,30-i*4,i<2?'255,220,130':'255,90,25',.7-.1*i);ctx.restore();
   ctx.save();ctx.translate(x,y);ctx.rotate(v*b.giro);ctx.fillStyle='#241019';ctx.fillRect(-13,-12,26,24);ctx.fillRect(-9,-15,18,30);ctx.fillStyle='#5b2a24';ctx.fillRect(-10,-9,18,15);ctx.fillStyle='#ffb03a';ctx.fillRect(-7,-3,12,3);ctx.fillRect(1,0,3,9);ctx.restore()
  }
  return true
 });
 // La lava sale davanti a tutto.
 const y=livelloLava(p);
 if(y<604){
  if(!lava){
   lava=blank(8,140);const c=lava.getContext('2d'),l=c.createLinearGradient(0,0,0,140);
   for(const [q,r] of[[0,'#fff3b8'],[.05,'#ffd76a'],[.2,'#ff9a3a'],[.55,'#e5521f'],[1,'#8c1f16']])l.addColorStop(q,r);c.fillStyle=l;c.fillRect(0,0,8,140)
  }
  for(let x=0;x<800;x+=8)ctx.drawImage(lava,x,Math.round((y+3.5*Math.sin(x/47+t/420)+2*Math.sin(x/19-t/260))/2)*2,8,140);
  for(let i=0;i<30;i++){ // crosta e bagliori portati dalla corrente
   const k=.12+.88*caso(i+4),q=y+10+k*110,x=mod(caso(i)*900+t*.02*(1+k),900)-50,l=(18+44*caso(i+8))*(.4+k);
   ctx.globalAlpha=i%3?.55:.7;ctx.fillStyle=i%3?'#6e1a18':'#ffe08a';ctx.fillRect(int(x),int(q),int(l),i%3?int(3+5*k):2)
  }
  for(let i=0;i<8;i++){const u=(t/900+caso(i))%1,x=caso(i*5+Math.floor(t/900+caso(i)))*800;ctx.globalAlpha=1-u;ctx.fillStyle='#ffd76a';ctx.fillRect(int(x),int(y+4-34*4*u*(1-u)),4,4)}
  ctx.globalAlpha=1
 }
 p.tuffi=p.tuffi.filter(f=>due-f.da<650);for(const f of p.tuffi)if(due>f.da){ctx.save();ctx.globalAlpha=1-(due-f.da)/650;fuochino(ctx,due,f.x,min(f.y,y+6),1.1,f.seme);ctx.restore()}
 // Aiuti.
 if(p.fase==='lastre'&&!p.volo){
  const x=int(arrivoPonte(g))+34,q=PONTE_Y-26+Math.round(4*Math.sin(due/170)),r=24+4*Math.sin(due/170); // freccia e cerchio dove atterrera'
  ctx.strokeStyle='#26122c';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x,PONTE_Y,r,r*.28,0,0,7);ctx.stroke();ctx.strokeStyle='#ffd84a';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(x-17,q-19);ctx.lineTo(x+17,q-19);ctx.lineTo(x,q+3);ctx.fill();ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(x-12,q-16);ctx.lineTo(x+12,q-16);ctx.lineTo(x,q-1);ctx.fill();
  consiglio(g,'THE FLOOR IS FALLING! JUMP: SPACE')
 }else if(p.fase==='ponte'&&g.jonny_x<470&&t<16000)consiglio(g,'RUN! MIND THE GAPS')
}
function consiglio(g,testo){ // su una fascia scura: dietro c'e' il vulcano
 if(g.passaggio&&!g.passaggio.scrive){g.passaggio.avviso=testo;return} // passaggi.js lo scrive davanti ai tronchi
 const s=scritta(testo,3),ctx=g.screen.ctx;ctx.fillStyle='rgba(14,6,16,.72)';ctx.fillRect(400-s.width/2-16,142,s.width+32,s.height+14);ctx.drawImage(s,int(400-s.width/2),149)
}
const scalaPonte=g=>g.ponte&&g.current_background===10?g.ponte.k:1;
