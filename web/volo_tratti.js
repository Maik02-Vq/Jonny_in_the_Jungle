'use strict';
// ---- Il volo, secondo atto: valle dei corvi (19), tempesta (20), condor dei fulmini (21) ----------
// I corvi si aggrappano all'ala e la tirano giu': S li scrolla. Le folgori cadono dove il cielo si accende.
// Il condor dei fulmini si nasconde nella nube: cinque frecce la fanno scoppiare e lui resta stordito.
const corviPresi=v=>v.nemici.reduce((n,c)=>n+(c.stato==='preso'),0);
const vai=(n,stato)=>{n.stato=stato;n.da=due;n.passo=0};
const posaAla=(v,s)=>{const a=v.a*RAD,x=-58+s*40,y=-50+3*s;return[v.x+CENTRO_V[0]+x*Math.cos(a)-y*Math.sin(a),v.y+CENTRO_V[1]+x*Math.sin(a)+y*Math.cos(a)]};
const corvoV=(v,x,y,o={})=>v.nemici.push(nuovoUccello('corvo',x,y,{stato:'sciame',k:1,batte:.3,punti:40,y0:y,vx:-3.4-random.uniform(0,.8),onda:22,sfasa:random.uniform(0,6),...o}));
const sciameV=(v,n,y,o={})=>{for(let i=0;i<n;i++)corvoV(v,860+i*46+random.randint(0,20),y+(i%3-1)*52+random.randint(-10,10),o)};
const serpenteV=(v,n,y,o={})=>{for(let i=0;i<n;i++)v.nemici.push(nuovoUccello('condor',870+i*66,y,{k:.72,y0:y,vx:-3.3,onda:92,sfasa:i*.42,...o}))};
const aspettaV=v=>{if(!v.nemici.length){v.attendo=null;return false}v.attendo??=due;if(due-v.attendo<6000)return true;v.attendo=null;return false};
const folgoreV=(v,x,ritardo=0)=>v.folgori.push({x,da:due+ritardo,seme:random.randint(0,99)});
const lanciaPiuma=(v,quale,x=640,y=180)=>{v.piumaSacra={x,y,da:due,quale}};

// --- Mosse dei corvi e del condor dei fulmini: (gioco, volo, uccello, tempo nello stato, centro del deltaplano)
const MOSSE_V={
 sciame(g,v,n,t,cx,cy){
  n.x+=n.vx;n.y=n.y0+n.onda*Math.sin(t/330+n.sfasa);n.a=9*Math.cos(t/330+n.sfasa);
  if(n.x-cx<330&&n.x>cx+40&&v.nemici.filter(c=>c.stato==='punta'||c.stato==='preso').length<4){vai(n,'punta');n.vx=-4;n.vy=0;suono('pipistrello_verso',.28,260)}
  if(n.x<-80)n.via=true
 },
 punta(g,v,n,t,cx,cy){ // insegue l'ala
  const s=n.posto??=[1,3,0,2].find(p=>!v.nemici.some(c=>c!==n&&c.posto===p))??1,[tx,ty]=posaAla(v,s),dx=tx-n.x,dy=ty-n.y,L=Math.hypot(dx,dy)||1;
  n.vx=(n.vx+dx/L*.62)*.94;n.vy=((n.vy??0)+dy/L*.62)*.94;n.x+=n.vx;n.y+=n.vy;n.batte=.42;n.verso=n.vx>1?-1:1;n.a=max(-30,min(30,-n.vy*5*n.verso));
  if(inGiro(v)&&Math.hypot(cx-n.x,cy-n.y)<100)abbattiV(g,v,n);
  else if(L<24&&!v.fine){vai(n,'preso');n.verso=-1;n.morso=due;v.va-=2;suono('legno_spezza',.3);scuoti(g,3,150);schegge(g,n.x,n.y,6,['#7fc742','#4c9a3a'],3)}
  else if(t>3600){vai(n,'sciame');n.vx=-6;n.y0=n.y;n.onda=6;n.x=min(n.x,cx+30);n.verso=1}
 },
 preso(g,v,n,t){ // aggrappato: tira, becca la foglia, pesa
  [n.x,n.y]=posaAla(v,n.posto);n.y-=4;n.batte=.55;n.a=14*Math.sin(due/60+n.posto);
  if(inGiro(v)&&due-v.giroDa>90+n.posto*35){abbattiV(g,v,n);const c=v.cadono.at(-1),a=random.uniform(-2.6,-.5);c.vx=Math.cos(a)*9;c.vy=Math.sin(a)*8;suono('fendente',.4,60);return}
  if(v.fine){vai(n,'sciame');n.vx=-7;n.y0=n.y;n.posto=null;return}
  if(due-n.morso>850){n.morso=due;const d=max(1,Math.round(2*v.T.danno));g.life-=d;g.vita=g.life;suono('legno_no',.3,100);piumeV(v,n.x,n.y+10,2,['#7fc742','#4c9a3a','#a7d95a'],2.4);dilloV(v,n.x,n.y-14,'-'+d,2,'#ffd0b0','#ef3524')}
 },
 orbita(g,v,n){ // la scorta gira attorno al re
  n.raggio=tra(n.raggio,104,.05);n.ang+=.052;n.x=n.re.x+Math.cos(n.ang)*n.raggio;n.y=n.re.y+Math.sin(n.ang)*n.raggio*.82;n.a=8*Math.sin(n.ang);n.verso=Math.sin(n.ang)>0?1:-1;
  if(n.re.via){vai(n,'sciame');n.vx=-5;n.y0=n.y;n.verso=1}
 },
 re(g,v,n,t){
  n.batte=.16;n.x+=(610-n.x)*.04;n.y=tra(n.y,215+95*Math.sin(due/900),.05);
  const scorta=v.nemici.filter(c=>c.stato==='orbita');
  if(scorta.length){if(due-(n.lancio??due-600)>(n.vita<7?1000:1350)){n.lancio=due;const c=random.choice(scorta);vai(c,'punta');c.vx=-5;c.vy=0;suono('pipistrello_verso',.34)}n.vuoto=null}
  else{n.vuoto??=due;if(due-n.vuoto>3200&&(n.richiami??0)<3){n.richiami=(n.richiami??0)+1;scortaV(v,n,6);suono('pipistrello_verso',.4);scuoti(g,4,300)}else if((n.richiami??0)>=3&&due-n.vuoto>2600){n.stato='mira';n.da=due;n.vuoto=null}}
 },
 // --- condor dei fulmini
 entra(g,v,n,t){n.x=tra(1010,620,fascia01(t,0,1300));n.y=tra(120,230,fascia01(t,0,1300));if(t>1500){vai(n,'libra');suono('mostro_ruggito',.6);suono('raggio',.5);scuoti(g,8,600)}},
 libra(g,v,n,t,cx,cy){
  const rabbia=n.vita<n.tutta/2;n.x+=(624+26*Math.sin(due/700)-n.x)*.05;n.y=tra(n.y,max(130,min(330,cy*.7+60+40*Math.sin(due/430))),.03);n.a*=.9;n.ali*=.85;n.batte=.15;
  const ogni=rabbia?820:1050,q=t-500-n.passo*ogni;n.apre=q>-260&&q<200;
  if(q>0){n.passo++;const a=Math.atan2(cy-n.y+20,cx-n.x+70);for(const d of rabbia?[-.24,0,.24]:n.passo%2?[0]:[-.14,.14])v.sfere.push({x:n.x-70,y:n.y+10,vx:Math.cos(a+d)*6.2,vy:Math.sin(a+d)*6.2,da:due,seme:random.randint(0,60)});suono('raggio',.32)}
  if(n.passo>=(rabbia?3:4)&&q>-ogni+500){n.apre=false;n.mossa=(n.mossa??-1)+1;vai(n,(rabbia?['punto','nasconde','punto']:['punto','nasconde'])[n.mossa%(rabbia?3:2)]);if(rabbia&&n.mossa%3===2)sciameV(v,3,220);if(n.stato==='nasconde')suono('eruzione',.35);else suono('mostro_ruggito',.45)}
 },
 punto(g,v,n,t,cx,cy){ // alza le ali e mira
  n.x=tra(n.x,665,.06);n.a=tra(n.a,-16,.08);n.batte=.34;if(t<720)n.my=tra(n.my??cy,cy,.16);n.y=tra(n.y,(n.my??cy)-30,.08);
  if(t>1000){vai(n,'carica');n.doppia=n.vita<n.tutta/2&&!n.doppia;suono('pipistrello_picchia',.7);suono('raggio',.4);scuoti(g,5,250)}
 },
 carica(g,v,n){
  n.ali=tra(n.ali,1,.22);n.a=tra(n.a,6,.2);n.vel=min(19,(n.vel??3)+1.5);n.x-=n.vel;n.y=tra(n.y,n.my,.16);
  if(n.x<-190){n.vel=3;n.x=1000;n.ali=0;n.a=0;n.y=random.randint(140,300);n.my=null;vai(n,n.doppia?'punto':'libra')}
 },
 nasconde(g,v,n,t){
  v.tana??={x:600,y:190,k:.1,colpi:0,da:due,botta:-1e9,seme:3};const c=v.tana;c.k=min(1.75,t/520);n.x=tra(n.x,c.x,.12);n.y=tra(n.y,c.y,.12);
  if(t>620){n.nascosto=true;vai(n,'nube');v.consiglio=['HE IS IN THE CLOUD: SHOOT IT!',2600]}
 },
 nube(g,v,n,t,cx){
  const c=v.tana,rabbia=n.vita<n.tutta/2;c.x=590+110*Math.sin(t/1100);c.y=185+70*Math.sin(t/760);c.k=1.75+.07*Math.sin(due/90)+c.colpi*.05;n.x=c.x;n.y=c.y;
  if(t-600>n.passo*1250){n.passo++;for(const d of rabbia?[-95,95]:[0])folgoreV(v,max(30,min(700,cx+d)));if(rabbia)folgoreV(v,cx,380)}
  if(c.colpi>=5){v.tana=null;n.nascosto=false;vai(n,'stordito');n.vy=-3;v.scoppi.push({x:c.x,y:c.y,da:due,k:2.4,blu:true});schegge(g,c.x,c.y,34,['#ffffff','#9fe4ff','#4aa8ff'],9);suono('eruzione',.6);suono('mostro_colpito',.6);scuoti(g,10,500);v.gelo=6;dilloV(v,560,c.y-70,'STUNNED! HIT HIM!',4,'#ffffff','#6ad0ff')}
  else if(t>8200){v.tana=null;n.nascosto=false;vai(n,'punto');v.scoppi.push({x:c.x,y:c.y,da:due,k:2,blu:true});suono('eruzione',.5)}
 },
 stordito(g,v,n,t){n.batte=.05;n.vy=min(1.4,(n.vy??0)+.12);n.y=min(360,n.y+n.vy);n.x=tra(n.x,560,.02);n.a=10*Math.sin(due/90);if(t>2700){n.a=0;vai(n,'libra');suono('mostro_ruggito',.4)}},
 muore(g,v,n,t){
  n.batte=.3;n.y+=.5+t/1400;n.a=tra(n.a,24,.02);n.x+=2*Math.sin(due/30);
  if(t>n.passo*140){n.passo++;const x=n.x+random.randint(-80,80),y=n.y+random.randint(-60,50);v.scoppi.push({x,y,da:due,k:random.uniform(.7,1.3),blu:n.passo%2});piumeV(v,x,y,5,TINTE_V.tuono,5);schegge(g,x,y,7,LAMPO,5);scuoti(g,5,160);suono('mostro_colpito',.4,120)}
  if(t>2100){abbattiV(g,v,n);v.boss=null;cambiaCielo(v,1,0);lanciaPiuma(v,9,n.x,min(330,n.y))}
 }
};
// Il condor ferito perde piume di luce (a 75, 50 e 25 per cento); una in piu', una volta sola, se Jonny e' agli sgoccioli.
let piumaVerde;
function preparaCura(){
 const [x,y,w,h]=KARU.bersaglio;piumaVerde=blank(w,h);const c=piumaVerde.getContext('2d');c.drawImage(images['karu_pezzi.png'].img,x,y,w,h,0,0,w,h);
 const d=c.getImageData(0,0,w,h),q=d.data;for(let i=0;i<q.length;i+=4){const l=Math.min(255,(q[i]*.5+q[i+1]*.5+q[i+2]*.1)*1.12);q[i]=l*.62*(l/255)+40*(l>90);q[i+1]=l;q[i+2]=l*.55*(l/255)+30*(l>90)}c.putImageData(d,0,0)
}
function lasciaCura(v,x,y){v.cure.push({x,y,da:due,vx:-5.2,vy:-3.4,seme:random.uniform(0,6)});suono('reliquia_appare',.45);schegge(game,x,y,16,['#ffffff','#c9ff8a','#5fd12f'],5);v.consiglio=['GRAB THE GREEN FEATHER: +15 LIFE',2600]}
function cureV(g,v,ctx){
 v.cure??=[];const n=v.boss;
 if(n?.tipo==='tuono'&&n.stato!=='muore'&&n.stato!=='entra'){
  n.cure??=0;while(n.cure<3&&n.vita<=n.tutta*(.75-.25*n.cure)){n.cure++;lasciaCura(v,min(720,n.x-30),n.y+10)}
  if(!v.salvagente&&g.life>0&&g.life<30){v.salvagente=true;lasciaCura(v,min(720,n.x-30),n.y+10)}
 }
 if(!v.cure.length)return;
 if(!piumaVerde)preparaCura();
 const [cx,cy]=centroV(v),w=piumaVerde.width,h=piumaVerde.height;
 for(const p of v.cure){
  const t=due-p.da,d=Math.hypot(cx-p.x,cy-p.y),meta=250+70*Math.sin(t/800+p.seme); // esce di scatto, poi dondola a portata di Jonny
  p.vx=(p.vx+(meta-p.x)*.0006)*.95;p.vy=(p.vy+.05)*.955;p.x+=p.vx+1.1*Math.sin(t/420+p.seme);p.y=max(70,min(430,p.y+p.vy));
  if(d<150&&!v.fine){p.x+=(cx-p.x)*.1;p.y+=(cy-p.y)*.1}
  const resta=9500-t;if(resta<0){p.via=true;continue}
  const u=resta<2200&&Math.floor(due/110)%2?.35:1,q=.5+.5*Math.sin(t/150);
  ctx.save();ctx.globalAlpha=u;ctx.globalCompositeOperation='lighter';alone(ctx,p.x,p.y,74+10*q,'130,255,110',.75);alone(ctx,p.x,p.y,34,'240,255,220',.7);ctx.restore();
  ctx.save();ctx.globalAlpha=u;ctx.translate(int(p.x),int(p.y));ctx.rotate(.45*Math.sin(t/420+p.seme));ctx.imageSmoothingEnabled=false;const k=58/h;ctx.drawImage(piumaVerde,-w*k/2,-h*k/2,w*k,h*k);ctx.restore();
  for(const [l,s,c] of[[9,17,'#143a12'],[5,13,'#ffffff']]){ctx.globalAlpha=u;ctx.fillStyle=c;ctx.fillRect(int(p.x+24-l/2),int(p.y+18-s/2),l,s);ctx.fillRect(int(p.x+24-s/2),int(p.y+18-l/2),s,l)}ctx.globalAlpha=1;
  for(let i=0;i<3;i++){const z=onda(due,2.2,i*2.1+p.seme);if(z>0)stella(ctx,p.x+Math.cos(i*2.1+t/700)*40,p.y+Math.sin(i*2.1+t/700)*36,Math.round(4*z))}
  if(d<56&&g.life>0){p.via=true;const c=min(15,vitaPiena(g)-g.life);g.life=min(vitaPiena(g),g.life+15);g.vita=g.life;v.cura=due;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();dilloV(v,p.x,p.y-34,c>0?'+'+Math.round(c)+' LIFE':'FULL LIFE',4,'#ffffff','#5fd12f');schegge(g,p.x,p.y,26,['#ffffff','#c9ff8a','#5fd12f'],6)}
 }
 v.cure=v.cure.filter(p=>!p.via);
 if(v.cura&&due-v.cura<600){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,cx,cy,120,'130,255,110',.7*(1-(due-v.cura)/600));ctx.restore()}
}
function scortaV(v,re,n){for(let i=0;i<n;i++)v.nemici.push(nuovoUccello('corvo',re.x+400,re.y,{stato:'orbita',k:.95,batte:.32,punti:40,re,ang:i/n*6.283,raggio:420}))}
function muoreTuono(g,v,n){
 n.vita=0;vai(n,'muore');n.nascosto=false;n.ali=0;v.tana=null;v.folgori=[];v.sfere=[];g.mostro_condor_data.alive=false;v.gelo=12;scuoti(g,12,700);suono('mostro_morte',.7);
 for(const c of v.nemici)if(c!==n)c.stato==='preso'?abbattiV(g,v,c):(c.via=true,piumeV(v,c.x,c.y,8,TINTE_V[c.tipo],4))
}
// Una freccia contro la nube del condor o contro una sfera.
function colpisciCielo(g,v,d){
 if(v.karu&&colpisciKaru(g,v,d))return true;
 const c=v.tana;
 if(c&&c.k>1&&dentroV(d.x+12,d.y,c.x,c.y,80*c.k,46*c.k)){c.colpi+=d.elettrica?2:1;c.botta=due;suono('mostro_colpito',.4,60);suono('raggio',.25,120);schegge(g,d.x+12,d.y,10,['#ffffff','#9fe4ff','#4aa8ff'],4);return true}
 for(const s of v.sfere)if(!s.via&&Math.hypot(d.x+14-s.x,d.y-s.y)<30){s.via=true;g.score+=10;schegge(g,s.x,s.y,12,['#ffffff','#9fe4ff','#4aa8ff'],5);suono('raggio',.2,80);if(!d.elettrica)return true}
 return false
}
function pericoliV(g,v,cx,cy){
 for(const f of v.folgori){
  const t=due-f.da;
  if(t>900&&!f.caduta){f.caduta=true;suono('eruzione',.28,120);suono('raggio',.4,100);scuoti(g,4,220)}
  if(t>900&&t<1130&&abs(cx-f.x)<44)scossaV(g,v)
 }
 v.folgori=v.folgori.filter(f=>due-f.da<1180);
 for(const s of v.sfere){s.x+=s.vx;s.y+=s.vy;if(dentroV(s.x,s.y,cx,cy,58,38)){if(inGiro(v))continue;s.via=true;scossaV(g,v,9)}if(s.x<-40||s.y<-40||s.y>640)s.via=true}
 v.sfere=v.sfere.filter(s=>!s.via)
}
// --- Disegno
function disegnaTuonoPezzi(ctx,x,y,{k=1,fase=0,a=0,ali=0,apre=false}={}){
 const s=Math.sin(fase),giu=s<0?s*.62:s,sy=tra(abs(giu)<.2?.2*(giu<0?-1:1):giu,.55,ali);
 ctx.save();ctx.translate(x,y-9*s*k*(1-ali));ctx.scale(k,k);ctx.rotate(a*RAD);
 pezzoVolo(ctx,'tuono_ala2',-12,-14,tra(16-18*s,-40,ali),tra(1,.7,ali),sy);
 for(const [X,q] of[[-8,0],[16,1.4]])pezzoVolo(ctx,'tuono_zampa',X,36,-28-6*Math.sin(due/150+q)-24*ali);
 pezzoVolo(ctx,'tuono_corpo',0,0,2*s);
 pezzoVolo(ctx,apre?'tuono_testa2':'tuono_testa',-16,2+1.5*s,apre?-6:3*Math.sin(due/420)+8*ali);
 pezzoVolo(ctx,'tuono_ala',10,-6,tra(-8+20*s,58,ali),tra(1,.92,ali),sy);
 ctx.restore()
}
function disegnaTuono(ctx,v,n){
 const o={k:n.k,fase:n.fase,a:n.a,ali:n.ali,apre:n.apre||n.stato==='muore'},rabbia=n.vita<n.tutta/2,botta=due-n.colpitoDa<90,k=n.stato==='nasconde'?max(.15,1-(due-n.da)/620):1;o.k*=k;
 if(n.stato==='carica'){for(let i=1;i<5;i++){ctx.save();ctx.globalAlpha=.3-.06*i;disegnaTuonoPezzi(ctx,n.x+i*42,n.y,o);ctx.restore()}saetta(ctx,n.x+60,n.y-20,n.x+330,n.y-26,4,1);saetta(ctx,n.x+60,n.y+20,n.x+290,n.y+30,24,.8)}
 if(n.stato==='punto'&&n.my!=null){const t=due-n.da,on=Math.floor(due/(t>720?45:80))%2;ctx.save();ctx.globalAlpha=t>720?.42:.24;ctx.fillStyle=on?'#ff4a2c':'#ffc83c';ctx.fillRect(0,int(n.my-46),int(n.x-60),92);ctx.globalAlpha=.9;for(let i=0;i<7;i++){const x=mod(i*110-due*.5,770);ctx.beginPath();ctx.moveTo(x,n.my);ctx.lineTo(x+22,n.my-18);ctx.lineTo(x+22,n.my+18);ctx.fill()}ctx.restore()}
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,n.x,n.y,150*n.k,rabbia?'150,110,255':'70,150,255',.32+.1*Math.sin(due/90));ctx.restore();
 lampeggia(ctx,botta||n.stato==='muore'&&Math.floor(due/50)%2?1:0,()=>disegnaTuonoPezzi(ctx,n.x+(botta?6:0),n.y,o));
 if(n.stato!=='stordito')for(let i=0;i<(rabbia?3:2);i++){const q=Math.floor(due/110)+i*5,a=caso(q)*6.28,r=60+40*caso(q+3);if(caso(q+7)>.35)saetta(ctx,n.x+r*.5*Math.cos(a),n.y+r*.4*Math.sin(a),n.x+r*1.5*Math.cos(a+.3),n.y+r*1.1*Math.sin(a+.3),i*9,.5)}
 else for(let i=0;i<4;i++){const a=due/240+i*1.57;stella(ctx,n.x-34+44*Math.cos(a),n.y-62+12*Math.sin(a),5)}
 if(n.apre){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,n.x-74*n.k,n.y+12,46,'150,215,255',1);ctx.restore()}
}
function cieloV(g,ctx,v){ // folgori, sfere, tana e sagoma dietro alle nubi
 if(v.karu)dietroKaru(g,ctx,v,v.karu);
 if(v.ombra!=null){const u=(due-v.ombra)/2600;if(u<1){ctx.save();ctx.globalAlpha=.5*Math.sin(u*Math.PI);disegnaTuonoPezzi(ctx,tra(-160,960,u),150-30*Math.sin(u*Math.PI),{k:1.7,fase:due/190});ctx.restore()}}
 for(const f of v.folgori){
  const t=due-f.da;if(t<0)continue;
  if(t<900){const on=Math.floor(due/60)%2;ctx.globalAlpha=.1+.16*t/900;ctx.fillStyle='#9fe4ff';ctx.fillRect(int(f.x-30),0,60,600);ctx.globalAlpha=on?.95:.4;ctx.fillStyle='#ffe45c';ctx.beginPath();ctx.moveTo(f.x-16,64);ctx.lineTo(f.x+16,64);ctx.lineTo(f.x,92);ctx.fill();ctx.globalAlpha=1;saetta(ctx,f.x+8*Math.sin(due/40),0,f.x,40+60*t/900,f.seme,.5)}
  else{const u=1-(t-900)/280;ctx.save();ctx.globalAlpha=max(0,u);ctx.globalCompositeOperation='lighter';alone(ctx,f.x,300,250,'120,190,255',.5);ctx.restore();ctx.globalAlpha=max(0,min(1,u*2));saetta(ctx,f.x+30,-10,f.x,620,f.seme,2.4);saetta(ctx,f.x,210,f.x+80,330,f.seme+30,.9);ctx.globalAlpha=1}
 }
 for(const s of v.sfere){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x,s.y,38,'80,160,255',1);alone(ctx,s.x,s.y,18,'235,250,255',1);ctx.restore();for(let i=0;i<3;i++){const a=caso(Math.floor(due/50)+i*3+s.seme)*6.28;saetta(ctx,s.x,s.y,s.x+27*Math.cos(a),s.y+27*Math.sin(a),i*7+s.seme,.45)}}
 const c=v.tana;
 if(c){
  const im=images['nuvola.png'].img,b=due-c.botta<90;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,c.x,c.y,190*c.k/1.5,'90,150,255',.35);ctx.restore();
  lampeggia(ctx,b?.9:Math.floor(due/90)%7===0?.5:0,()=>{ctx.save();ctx.translate(c.x+(b?5:0),c.y);ctx.scale(c.k,c.k);ctx.drawImage(im,-100,-78,200,150);ctx.restore()});
  if(c.k>1&&due%2600>140){for(const x of[-34,-6]){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,c.x+x,c.y-4,20,'255,210,60',.9);ctx.restore();ctx.fillStyle='#ffe45c';ctx.beginPath();ctx.moveTo(c.x+x-9,c.y-9);ctx.lineTo(c.x+x+9,c.y-3);ctx.lineTo(c.x+x-5,c.y+2);ctx.fill()}}
  for(let i=0;i<c.colpi+1;i++){const a=caso(i*5+Math.floor(due/90))*6.28;saetta(ctx,c.x+40*Math.cos(a),c.y+20*Math.sin(a),c.x+110*c.k*Math.cos(a),c.y+60*c.k*Math.sin(a),i*9,.7)}
 }
 const p=corviPresi(v);if(p&&!inGiro(v)&&Math.floor(due/170)%2===0){const s=scritta('PRESS S!',5,'#ffffff','#ef3524');ctx.drawImage(s,int(max(6,min(794-s.width,v.x+85-s.width/2))),int(max(76,v.y-74)))}
 if(v.dietro!=null&&due-v.dietro<1300&&Math.floor(due/130)%2===0){const s=scritta('BEHIND YOU!',5,'#ffffff','#ef3524');ctx.drawImage(s,24,250);ctx.fillStyle='#ef3524';ctx.beginPath();ctx.moveTo(6,310);ctx.lineTo(40,290);ctx.lineTo(40,330);ctx.fill()}
 const n=v.boss;if(n?.tipo==='tuono'&&n.stato!=='muore'){n.life=100*n.vita/n.tutta;barraNemico(g,n,480,32,300,'THUNDER CONDOR')}
}
function pioggiaV(ctx,v){
 v.pioggiaOra=tra(v.pioggiaOra??0,v.pioggia,.012);const q=v.pioggiaOra;if(q<.03)return;
 ctx.strokeStyle='#b9d4ec';ctx.lineWidth=2;ctx.globalAlpha=.42*q;ctx.beginPath();
 for(let i=0;i<Math.round(80*q);i++){const y=mod(due*(.95+.4*caso(i))+caso(i+3)*700,700)-50,x=mod(caso(i+9)*900-y*.42-v.corsa*1.4,900)-40,l=20+16*caso(i+5);ctx.moveTo(int(x),int(y));ctx.lineTo(int(x-l*.42),int(y+l))}
 ctx.stroke();const f=due%5300;if(q>.5&&f<130){ctx.globalAlpha=.16*(1-f/130);ctx.fillStyle='#dcecff';ctx.fillRect(0,0,800,600)}ctx.globalAlpha=1
}
function cartelloV(g,v,ctx){ // esito del tratto e nome di quello che comincia
 const c=v.cartello;if(!c)return;const t=due-c.da;if(t>c.ms){v.cartello=null;return}
 let y=c.y;for(const [testo,k,alto,basso,quando] of c.righe){
  const q=t-quando;if(q<0)break;const s=scritta(testo,k,alto,basso),z=q<200?1.5-.5*q/200:1;ctx.globalAlpha=min(1,q/90,(c.ms-t)/300);ctx.drawImage(s,int(400-s.width*z/2),int(y+s.height/2-s.height*z/2),s.width*z,s.height*z);y+=s.height+12
 }ctx.globalAlpha=1
}
function fineTratto(g,v){
 const b=v.massimo*20+(v.catena??0)*20;g.score+=b;suono('vittoria',.45);
 const righe=[['SKY CLEAR!',6,'#e8ffb0','#5fd12f',0],['BIRDS '+v.abbattuti+'   BEST X'+v.massimo+'   +'+b,3,undefined,undefined,450]];
 v.abbattuti=0;v.massimo=1;v.catena=0;v.stormo=null;v.festa=due;
 if(v.tratto===3){v.fine=due;v.cartello={da:due,ms:3300,y:120,righe};return}
 if(g.life<vitaPiena(g)){const p=min(vitaPiena(g)-g.life,40);g.life+=p;g.vita=g.life;righe.push(['GLIDER PATCHED +'+Math.round(p),3,'#ffffff','#7fe06a',900])}
 v.tratto++;v.evento=0;v.inizio=due+2600;v.attendo=null;g.current_background=18+v.tratto;const T=TRATTI_V[v.tratto];
 if(T.fondo!==v.fondo)cambiaCielo(v,T.fondo,T.pioggia??0,900);else v.pioggia=T.pioggia??0;
 righe.push([T.nome,4,'#ffffff',T.tinta,2200]);v.cartello={da:due,ms:4600,y:110,righe}
}
const serpeV=(v,y,verso)=>{v.serpe=due;v.serpeY=y;v.serpeVerso=verso;suono('mostro_ruggito',.14);suono('voragine',.12)};
// --- Gli eventi dei tratti: [secondi, azione]; false = aspetta
const TRATTO_2=[
 [.6,(g,v)=>{sciameV(v,2,230);v.consiglio=['CROWS GRAB THE WING: PRESS S TO SHAKE THEM OFF',4200]}],
 [6,(g,v)=>sciameV(v,4,240)],
 [11,(g,v)=>{nubeV(v,230,{vel:1.1,giro:5000,da:due});sciameV(v,5,230,{vx:-2.6})}],
 [17,(g,v)=>serpenteV(v,7,250)],
 [21,(g,v)=>serpeV(v,140,-1)],
 [23,(g,v)=>{v.dietro=due;suono('pipistrello_verso',.5)}],
 [24.2,(g,v)=>{for(let i=0;i<3;i++)corvoV(v,-60-i*50,140+i*110,{stato:'punta',vx:6,vy:0,verso:-1})}],
 [29,(g,v)=>{falcoV(v,140);sciameV(v,3,330)}],
 [34.5,(g,v)=>{if(aspettaV(v))return false;v.nave=due;suono('ombra',.3)}], // un momento di calma: lontano passa il dirigibile
 [44,(g,v)=>{formazioneV(v,5,880,200);nubeV(v,360,{vel:1.5})}],
 [49,(g,v)=>{serpenteV(v,6,240,{vx:-3.8});falcoV(v,350,{attesa:1900})}],
 [54,(g,v)=>{v.dietro=due;suono('pipistrello_verso',.5)}],
 [55.2,(g,v)=>{for(let i=0;i<2;i++)corvoV(v,-60-i*60,180+i*160,{stato:'punta',vx:6,vy:0,verso:-1});sciameV(v,3,240)}],
 [60,(g,v)=>{if(aspettaV(v))return false;
  const re=nuovoUccello('corvo',940,220,{capo:true,stato:'re',k:2.1,vita:12,tutta:12,punti:500,batte:.16,dopoMorte:()=>{v.boss=null;lanciaPiuma(v,7,min(690,re.x),re.y)}});v.nemici.push(re);v.boss=re;scortaV(v,re,8);v.consiglio=['THE KING OF CROWS!',2400];suono('pipistrello_verso',.5);scuoti(g,5,400)}],
 [61,(g,v)=>!v.boss&&!v.piumaSacra&&g.treasures7[0].collected?(fineTratto(g,v),true):false]
];
const TRATTO_3=[
 [.6,(g,v)=>{const [cx]=centroV(v);folgoreV(v,cx+190);folgoreV(v,cx+70,1100);v.consiglio=['THE STORM! GET OUT OF THE LIGHT COLUMNS',4200]}],
 [4.5,(g,v)=>{for(let i=0;i<4;i++)folgoreV(v,110+i*150,i*480)}],
 [8.5,(g,v)=>{nubeV(v,130);nubeV(v,390,{x:1010});formazioneV(v,3,960,260)}],
 [15,(g,v)=>{nubeV(v,250,{vel:1.2,giro:5200,da:due});formazioneV(v,5,1010,250,{vx:-2.1,onda:14})}],
 [20.5,(g,v)=>{const [cx]=centroV(v);folgoreV(v,cx);folgoreV(v,cx+120,600);falcoV(v,150)}],
 [25,(g,v)=>{for(const y of[90,190,470])nubeV(v,y,{vel:2.1,g:.95});v.consiglio=['FIND THE GAP!',2000]}],
 [29,(g,v)=>{for(const y of[90,380,480])nubeV(v,y,{vel:2.1,g:.95})}],
 [31,(g,v)=>serpeV(v,190,1)],
 [33,(g,v)=>{sciameV(v,4,240);folgoreV(v,430);folgoreV(v,260,700)}],
 [38,(g,v)=>{falcoV(v,130);falcoV(v,320,{attesa:1700});nubeV(v,230,{vel:1.4})}],
 [43.5,(g,v)=>{ // la piuma va a chi abbatte uno stormo con una freccia elettrica; l'onda torna finche' non riesce
  if(v.stormo){lanciaPiuma(v,8,600,170);v.onda=null;return true}
  if(v.nemici.some(n=>n.stormo)&&due-v.onda<11000)return false;
  if(v.onda&&due-v.onda<4200)return false;
  v.nubi.filter(c=>c.x>300).forEach(c=>c.vel=4);v.onda=due;v.giriOnda=(v.giriOnda??0)+1;nubeV(v,235,{x:880,vel:.8,giro:6000,da:due-600,g:1.1});formazioneV(v,7,980,235,{vx:-1.7,onda:10,stormo:true});if(v.giriOnda>1){const [cx]=centroV(v);folgoreV(v,cx,2600)}
  v.consiglio=['SHOOT THROUGH THE CLOUD: ONE BOLT, THE WHOLE FLOCK!',5200];return false}],
 [44,(g,v)=>!v.piumaSacra&&g.treasures8[0].collected&&!aspettaV(v)?(fineTratto(g,v),true):false]
];
const TRATTO_4=[
 [.4,(g,v)=>{v.ombra=due;suono('mostro_ruggito',.35);suono('eruzione',.3);scuoti(g,4,900);v.cartello={da:due,ms:2600,y:250,righe:[['WARNING!',7,'#ffffff','#ef3524',0]]};folgoreV(v,560,1400);folgoreV(v,690,1900)}],
 [3,(g,v)=>{const n=nuovoUccello('tuono',1010,120,{capo:true,stato:'entra',k:1.12,vita:48,tutta:48,punti:1000,batte:.15,passo:0});v.nemici.push(n);v.boss=n;g.mostro_condor_data.alive=true}],
 [5,(g,v)=>!v.boss&&!v.piumaSacra&&g.treasures9[0].collected?(fineTratto(g,v),true):false]
];
const TRATTI_V=[
 {nome:'THE GREEN SEA',tinta:'#5fd12f',fondo:1,eventi:TRATTO_1},
 {nome:'CROW VALLEY',tinta:'#ffb040',fondo:2,eventi:TRATTO_2},
 {nome:'INTO THE STORM',tinta:'#6ad0ff',fondo:3,pioggia:.8,eventi:TRATTO_3},
 {nome:'THE THUNDER CONDOR',tinta:'#6ad0ff',fondo:3,pioggia:1,eventi:TRATTO_4}
];
