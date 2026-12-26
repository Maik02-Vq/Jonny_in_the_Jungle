'use strict';
// ---- Karu, la fine: ala spezzata, salto, frusta, corsa sulla schiena del serpente, schianto infuocato, resa ---------------
// Ha un tempo suo (p.t, p.lento): il rallentatore frena tutto insieme.
const RIGA_F=210,LUNGA_F=4700,BASSO_F=412; // dove sta Jonny, quanto e' lunga la corsa (punti), altezza del dorso
const suoloF=(p,wx)=>BASSO_F+(p.calmo?8:27)*Math.sin(wx/235-p.t/560)+(p.calmo?4:9)*Math.sin(p.t/800)+(p.scende??0);
const pendeF=(p,wx)=>Math.atan((suoloF(p,wx+12)-suoloF(p,wx-12))/24);
// Ostacoli: creste che si drizzano (salto) e frecce basse o alte di Karu (salto, frustata o testa bassa)
const PERCORSO_F=[[620,'cresta'],[980,'bassa'],[1330,'cresta'],[1690,'alta'],[1900,'cresta'],[2230,'bassa'],[2480,'cresta'],[2790,'bassa'],[2960,'alta'],[3180,'cresta'],[3440,'cresta'],[3730,'bassa'],[3900,'bassa'],[4130,'cresta']];
function nuovoFinale(v){
 return{t:0,lento:1,tappa:'rotto',da:0,cam:0,x:v.x+90,y:v.y+90,vy:0,suolo:null,aliante:{x:v.x,y:v.y,a:v.a},ostacoli:PERCORSO_F.map(([w,tipo])=>({w,tipo,su:0,via:false})),frecce:[],feritoDa:-1e9,frustaDa:-1e9,passi:0,onde:[],scia:[],fatti:{}}
}
const vaiF=(p,tappa)=>{p.tappa=tappa;p.da=p.t};
function ferisciF(g,p,danno,x,y){
 if(due-p.feritoDa<1000)return false;
 p.feritoDa=due;g.life-=danno;g.vita=g.life;suono('jonny_colpito',.5);scuoti(g,6,240);schegge(g,x,y,14,['#ffffff','#ffe45c','#ef5a32'],5);p.numeri=(p.numeri??[]).concat({x,y,da:due,testo:'-'+danno});return true
}
// --- Disegno
function schienaF(ctx,p){ // il serpente vola verso destra: Jonny gli corre sul dorso, dalla coda alla testa
 const K=1.72,passo=PASSO_S*K,primo=Math.floor((p.cam-300)/passo),fine=LUNGA_F+430;
 const punto=n=>{const w=n*passo,x=w-p.cam+RIGA_F;return[w,x,suoloF(p,w),pendeF(p,w)]};
 for(let n=primo;n<primo+31;n++){const [w,x,y,a]=punto(n);if(w>fine+20||n%2)continue;pezzoK(ctx,'cresta'+abs(n/2)%2,x+26,y+22,a-.1+.08*Math.sin(p.t/140+n),-1.35,1.35)} // creste sul lato lontano
 if(p.testaF!==false&&fine-p.cam<900)testaF(ctx,p,fine-p.cam+RIGA_F,true);
 for(let n=primo;n<primo+31;n++){const [w,x,y,a]=punto(n);if(w>fine+30||n%2&&w<fine-300)continue;const q=tra(1,.6,dolce((w-fine+230)/260));pezzoK(ctx,'anello',x-Math.sin(a)*66*q,y+66*q*Math.cos(a),a,-K*(.35+.65*q),K*q)} // il collo si assottiglia verso la testa
 const ala=2050;for(const w of[ala,ala+1900]){const x=w-p.cam+RIGA_F;if(x>-420&&x<1200){const b=Math.sin(p.t/260);pezzoK(ctx,'ala',x,suoloF(p,w)+74,.5*b-.15,-1.9,1.9*(.6+.4*abs(b+.3)))}}
 if(fine-p.cam<900)testaF(ctx,p,fine-p.cam+RIGA_F,false)
}
function testaF(ctx,p,x,dietro){
 const w=x-RIGA_F+p.cam,y=suoloF(p,w)+34+(p.inchino??0)*46,a=pendeF(p,w)-.12+(p.inchino??0)*.42,k=1.34,b=p.bocca??.15;
 if(dietro){pezzoK(ctx,'collare',x+4,y+6,a+.05*Math.sin(p.t/190),-k*1.12,k*1.12);return}
 pezzoK(ctx,'mandibola',x+60+30*Math.sin(-a),y+30,a+.5*b,-k,k);pezzoK(ctx,'testa',x+52,y,a-.12*b,-k,k);
 const q=.5+.5*Math.sin(p.t/140);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+118,y-22,26,p.calmo?'150,255,160':'255,90,30',.55);
 if(p.gemma)alone(ctx,...gemmaF(p),46+12*q,'255,214,90',.7+.3*q);ctx.restore();
 const [gx,gy]=gemmaF(p);ctx.save();ctx.translate(gx,gy);ctx.rotate(a);for(const [r,c] of[[15,'#26120f'],[12,'#c98a2e'],[8,p.spenta?'#3a5a66':'#38d6ff'],[4,'#ffffff']]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-r*1.25,0);ctx.lineTo(0,-r);ctx.lineTo(r*1.25,0);ctx.lineTo(0,r);ctx.fill()}ctx.restore()
}
const gemmaF=p=>{const w=LUNGA_F+392;return[w-p.cam+RIGA_F,suoloF(p,w)-10+(p.inchino??0)*30]}; // sulla nuca del serpente, fra le corna
function jonnyF(g,ctx,p,serie,i,x=p.x,y=p.y,verso=1){fotogramma(serie,i,ctx,int(x-34),int(y-94),verso)}
function karuF(ctx,p,x,posa='karu_volto',a=0){
 const w=x-RIGA_F+p.cam,y=suoloF(p,w)+3;ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);
 for(let i=0;i<8;i++){const u=i/7;pezzoK(ctx,'foglia'+i%2,tra(12,28,Math.sin(u*2.6)),tra(-108,-34,u),.15+.7*u*.7+.14*Math.sin(p.t/110-i*.9),.95+.2*u,1)}
 pezzoK(ctx,posa,0,0,0,1,1+.012*Math.sin(p.t/260));ctx.restore();return y
}
function invitoF(ctx,p,testo,x,y,k=5){ // grande, pulsa: e' il tasto da premere adesso
 const s=scritta(testo,k,'#ffffff','#ff8a2a'),z=1+.07*Math.sin(due/90);ctx.fillStyle='rgba(14,6,16,.6)';ctx.fillRect(int(x-s.width*z/2-16),int(y-s.height*z/2-10),int(s.width*z+32),int(s.height*z+20));
 ctx.globalAlpha=Math.floor(due/130)%4?1:.55;ctx.drawImage(s,int(x-s.width*z/2),int(y-s.height*z/2),s.width*z,s.height*z);ctx.globalAlpha=1
}
// Le ultime parole di Karu: da, a (il tempo aspetta che la voce finisca), righe
const RIGHE_RESA=[[700,2900,'ENOUGH, TRAVELER. YOU FLY LIKE THE SUN.'],[3100,6900,'YOU RISKED YOUR LIFE TO SAVE AKAMU.','THE FEATHER IS YOURS.'],[7900,10100,'WHERE THE SUN IS BORN, A GATE WAITS FOR YOU.']];
function* finaleKaru(g,v,k){
 const p=k.fin=nuovoFinale(v),ctx=g.screen.ctx,f=statoFrusta(g),una=(n,q)=>volta(p,n,q);
 g.pietra=max(2,g.pietra||0);k.life=min(k.life,10);g.schegge=[];clearKeys();v.nemici=[];v.consiglio=null;v.scritte=[];
 Object.assign(f,{gira:null,schianto:null,scia:[],onde:[],numeri:[],giu:false});
 const fiamma=(x,y,n=.9)=>{fuochino(ctx,due,x,y,n,3);fuochino(ctx,due+90,x+24,y+6,n*.8,9)};
 while(p.tappa!=='fine'){
  let salta=false;for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  g.keys={...keys,...tap};
  if(v.gelo>0){v.gelo--;applicaScossa(g);yield 1000/60;continue}
  const passo=p.lento;p.t+=1000/60*passo;const t=p.t-p.da,corre=['corsa'].includes(p.tappa);
  v.corsa+=(p.calmo?2.2:5.4)*passo;v.y=tra(v.y,240,.02);
  if(!p.velo||p.velo<1)fondoVolo(ctx,v);
  schienaF(ctx,p);
  const dorso=suoloF(p,p.cam+(p.x-RIGA_F));
  // ---- 1. L'ala e' spezzata: il deltaplano cade in fiamme sopra il serpente
  if(p.tappa==='rotto'||p.tappa==='salto'||p.tappa==='aggancio'){
   const a=p.aliante;
   if(p.tappa==='rotto'){
    p.lento=tra(p.lento,t>700?.4:1,.08);a.x=tra(a.x,130,.02);a.y=min(a.y+.42*passo,190)+.9*Math.sin(p.t/70);a.a=10+9*Math.sin(p.t/230);p.x=a.x+104;p.y=a.y+100;
    if(una('titolo',true)){v.cartello={da:due,ms:2400,y:90,righe:[['THE WING IS BROKEN!',5,'#ffffff','#ef3524',0]]};suono('eruzione',.4)}
    if(t>560&&(tap.Space||g.keys.Space)&&!p.primaSpazio){vaiF(p,'salto');v.cartello=null;p.vx=5.4;p.vy=-11.5;p.x=a.x+104;p.y=a.y+96;suono('fendente',.6);suono('jonny_salto',.5)}
    p.primaSpazio=t<=560&&!!g.keys.Space;
    if(t>2300&&una('scossone'+Math.floor(t/2300),true))ferisciF(g,p,5,a.x+90,a.y+50)
   }else{a.vy=(a.vy??1)+.16*passo;a.y+=a.vy*passo;a.x-=1.6*passo;a.a+=.9*passo}
   if(a.y<720){disegnaDeltaplanoV(ctx,int(a.x),int(a.y),{tipo:v.tipo,a:a.a,motore:0,rovina:1,frecce:0,...(p.tappa==='rotto'?{}:{vuoto:true})});fiamma(a.x+46,a.y+30,1.1);
    for(let i=0;i<10;i++){const u=(due/800+i/10)%1;ctx.globalAlpha=.75*(1-u);ctx.fillStyle=u<.35?'#3a3440':'#6d6872';const l=10+30*u;ctx.fillRect(int(a.x+40-150*u-l/2),int(a.y+20-70*u+8*Math.sin(u*9+i)-l/2),int(l),int(l))}ctx.globalAlpha=1}
   if(p.tappa==='rotto'&&t>560)invitoF(ctx,p,'SPACE: JUMP!',400,300,6);
  }
  // ---- 2. In aria: S lancia la frusta all'anello d'oro dell'ala
  const anello=[496,214+10*Math.sin(p.t/300)];
  if(p.tappa==='salto'||p.tappa==='aggancio'){
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,...anello,58+10*Math.sin(due/90),'255,220,90',.9);ctx.restore();
   ctx.strokeStyle='#26120f';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(anello[0]+4,anello[1]+18);ctx.lineTo(anello[0]+26,dorso+30);ctx.stroke();ctx.strokeStyle='#d9a441';ctx.lineWidth=2;ctx.stroke(); // il finimento che lo regge
   for(const [l,c] of[[10,'#26120f'],[6,'#ffd84a'],[2,'#fff3b0']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.arc(...anello,17,0,7);ctx.stroke()}
  }
  if(p.tappa==='salto'){
   p.lento=tra(p.lento,t<160?1:.24,.14);p.vy+=.52*passo;p.x+=p.vx*passo*.62;p.y+=p.vy*passo;
   jonnyF(g,ctx,p,'salto',p.vy<-4?1:p.vy<3?2:3);
   invitoF(ctx,p,'S: HOOK THE RING!',400,336,5);
   if(tap.KeyS&&t>60){vaiF(p,'aggancio');p.x0=p.x;p.y0=p.y;suono('fendente',.6);g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
   else if(p.y>dorso-30){ferisciF(g,p,10,p.x,p.y-40);scuoti(g,8,300);p.vy=-12.5;p.x=234;p.y=dorso-40;p.da=p.t;p.lento=1;suono('masso',.4)} // rimbalza sul dorso e ci riprova
  }else if(p.tappa==='aggancio'){
   const u=min(1,t/130),w=dolce(max(0,t-130)/620),[ax,ay]=anello;p.lento=tra(p.lento,1,.12);
   if(t<130){lineaFrusta(ctx,p.x+21,p.y-77,tra(p.x+21,ax,u),tra(p.y-77,ay+16,u),16*(1-u));jonnyF(g,ctx,p,'tira',0)}
   else{
    if(una('preso',true)){suono('presa',.7);suono('corda',.5);schegge(g,ax,ay,14,LAMPO,4)}
    const L0=Math.hypot(ax-p.x0,ay-p.y0+77),a0=Math.atan2(ax-p.x0-21,p.y0-77-ay),a1=-.62,q=tra(a0,a1,w),L=tra(L0,150,w); // pendolo: passa sotto l'anello e arriva oltre
    const mx=ax-Math.sin(q)*L,my=ay+Math.cos(q)*L;p.x=mx-21;p.y=min(my+77,dorso-4+10*w);
    if(w<.94)lineaFrusta(ctx,p.x+21,p.y-77,ax,ay+16,0);jonnyF(g,ctx,p,w<.94?'tira':'salto',w<.94?1+int(w*2.9):3);
    if(w>=1){vaiF(p,'corsa');p.lento=1;p.camX=p.x;p.vy=0;p.y=dorso;p.su=null;suono('golem_passo',.5);scuoti(g,6,220);schegge(g,p.x,p.y,14,['#48a668','#70d074','#ffd84a'],4);v.cartello={da:due,ms:1700,y:120,righe:[['RUN!',9,'#ffffff','#ff8a2a',0]]};v.consiglio=['SPACE: JUMP     S: WHIP THE ARROWS AWAY',4200]}
   }
  }
  // ---- 3. Di corsa sul dorso, verso la testa
  if(corre){
   const rall=due-p.feritoDa<320?.45:1,vel=6.1*rall*passo;p.cam+=vel;p.passi+=vel;p.x=tra(p.x,RIGA_F,.05);
   if(p.volo){p.vy+=.74*passo;p.y+=p.vy*passo;if(p.vy>0&&p.y>=dorso){p.volo=false;p.y=dorso;p.toccaDa=due;suono('golem_passo',.18)}}
   else{p.y=dorso;if(tap.Space){p.volo=true;p.vy=-14.2;suono('jonny_salto',.45);suono('fendente',.2)}}
   if(tap.KeyS&&due-p.frustaDa>430){p.frustaDa=due;suono('fendente',.5);g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
   for(const o of p.ostacoli){
    if(o.via)continue;const x=o.w-p.cam+RIGA_F;
    if(o.tipo==='cresta'){
     if(x<620&&!o.sale){o.sale=due;suono('legno_gira',.35)}
     o.su=tra(o.su,o.sale?1:0,.16);const y=suoloF(p,o.w);
     if(o.sale&&due-o.sale<900&&Math.floor(due/90)%2){const s=scritta('!',5,'#ffffff','#ef3524');ctx.drawImage(s,int(x-s.width/2),int(y-124))}
     lampeggia(ctx,o.sale&&due-o.sale<140?.8:0,()=>{for(const [d,z] of[[-15,.8],[15,.8],[0,1]])pezzoK(ctx,d?'cresta0':'bersaglio',x+d,y+14,tra(.3,-.78,o.su)*-1+d*.012,-(d?1.15:1.0)*z,(d?1.15:1.0)*z)});
     if(abs(x-p.x)<25&&p.y>y-50)ferisciF(g,p,9,p.x+10,p.y-30);if(x<-80)o.via=true
    }else if(x<1500&&!o.lanciata){o.lanciata=true;p.frecce.push({x:900,alta:o.tipo==='alta',y:0});suono('fendente',.35)}
   }
   for(const q of p.frecce){
    q.x-=(8.2*rall)*passo;q.y=tra(q.y||0,1,.2);const y=dorso-(q.alta?122:26)+6*Math.sin(q.x/60);
    if(q.x>800){ctx.globalAlpha=Math.floor(due/80)%2?1:.4;ctx.fillStyle='#ef3524';ctx.beginPath();ctx.moveTo(752,y);ctx.lineTo(792,y-20);ctx.lineTo(792,y+20);ctx.fill();ctx.globalAlpha=1}
    else disegnaFrecciaK(ctx,q.x,y,Math.PI,1);
    const w=due-p.frustaDa;if(w>60&&w<300&&q.x>p.x-10&&q.x<p.x+135&&abs(y-(p.y-50))<95){q.via=true;g.score+=20;schegge(g,q.x,y,12,['#ffffff','#ffe45c','#c98a2e'],5);suono('legno_spezza',.4);p.numeri=(p.numeri??[]).concat({x:q.x,y,da:due,testo:'+20',oro:true})}
    else if(abs(q.x+20-p.x)<34&&y>p.y-88&&y<p.y-6&&ferisciF(g,p,8,p.x+16,y))q.via=true;if(q.x<-90)q.via=true
   }
   p.frecce=p.frecce.filter(q=>!q.via);
   const w=due-p.frustaDa,lampo=due-p.feritoDa<1000&&due-p.feritoDa>120&&Math.floor(due/60)%2;
   if(!lampo){
    const n=int(p.passi/11)%12,ff=w<430?TEMPI_FRUSTA.findIndex(z=>w<z):-1,base=p.volo?'salto':'corsa',i=p.volo?(p.vy<-7?1:p.vy<3?2:3):n;
    lampeggia(ctx,due-p.feritoDa<100?1:0,()=>{if(ff>=0){const serie=base+'_frusta'+ff;fotogramma(serie,i,ctx,int(p.x-34),int(p.y-94));const [px,py]=PUNTE[serie][i];segnaScia(f,p.x+px-34,p.y-94+py,2);disegnaScia(f,ctx,2);disegnaPietra(ctx,p.x+px-34,p.y-94+py,due/90,2,.82)}else jonnyF(g,ctx,p,base,i)})
   }
   if(p.cam>=LUNGA_F-40){vaiF(p,'faccia');p.volo=false;v.cartello=null;v.consiglio=null}
  }
  // ---- 4. Faccia a faccia: la pietra gira, si carica, e poi lo schianto
  const xk=LUNGA_F+250-p.cam+RIGA_F;
  if(!['rotto','salto','aggancio'].includes(p.tappa)&&xk<900&&p.tappa!=='resa')karuF(ctx,p,xk+(p.spinto??0),p.tappa==='colpo'&&t>340?'karu_volto':'karu_volto',p.barcolla??0);
  if(p.tappa==='faccia'){
   p.cam=tra(p.cam,LUNGA_F,.08);p.y=dorso;p.x=tra(p.x,RIGA_F,.1);p.gemma=true;p.bocca=.5+.3*Math.sin(due/200);
   const tiene=!!g.keys.KeyS||!!keys.KeyS;g.jonny_x=p.x-34;g.jonny_y=p.y-94;f.suolo=dorso;
   if(tiene){p.gira??=due;const u=fascia01(due-p.gira,0,1100);p.lento=tra(1,.55,u);f.gira=due-tra(0,GIRA_PIENA-20,u);if(u>=1)f.gira=due-GIRA_PIENA;
    pietraInMano(g,ctx,int(p.x-34),int(p.y-94),1,'fermo',0);
    if(u>=1&&!p.carica){p.carica=due;suono('runa_1',.5)}
    if(p.carica){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x,p.y-60,130+16*Math.sin(due/50),'255,120,30',.5);ctx.restore();invitoF(ctx,p,'LET GO!',400,170,8);if(due-(p.brace??0)>70){p.brace=due;schegge(g,p.x+random.randint(-50,50),p.y-10,2,['#ff8a2a','#ffe45c'],3)}}else invitoF(ctx,p,'KEEP HOLDING...',400,170,5)
   }else{
    f.gira=null;if(p.carica){vaiF(p,'colpo');p.x0=p.x;p.y0=p.y;p.sciaF=[];suono('fendente',.8);suono('jonny_salto',.6);suono('duskar_emerge',.5)}
    else{p.gira=null;p.lento=1;jonnyF(g,ctx,p,'fermo',int(due/160)%8);invitoF(ctx,p,'HOLD S: THE BURNING STONE',400,170,4)}
   }
  }else if(p.tappa==='colpo'){
   p.lento=tra(p.lento,t<620?.3:.8,.2);const u=min(1,t/420),[gx,gy]=gemmaF(p);
   if(t<430){ // vola sopra Karu con la pietra accesa, e picchia giu' sulla gemma
    p.x=tra(p.x0,gx-86,u);p.y=tra(p.y0,gy-24,u*u)-235*Math.sin(min(1,u*1.05)*Math.PI*.92);
    const w=fascia01(u,.52,1)**1.7,sx=tra(p.x-34,gx,w),sy=tra(p.y-168,gy-6,w*w);
    p.sciaF.push([sx,sy]);if(p.sciaF.length>26)p.sciaF.shift();ctx.save();ctx.globalCompositeOperation='lighter';p.sciaF.forEach(([x,y],i)=>alone(ctx,x,y,14+i*1.5,i%2?'255,90,20':'255,190,70',.05+.02*i));ctx.restore();
    const serie=u<.5?'salto_gira':'salto_schianta',i=u<.5?2:2,[mx,my]=MANI[serie][i];jonnyF(g,ctx,p,serie,i);lineaFrusta(ctx,p.x-34+mx,p.y-94+my,sx,sy,u<.52?8:2);disegnaPietra(ctx,sx,sy,p.t/30,2,1.35);
    ctx.fillStyle='rgba(20,6,10,.35)';ctx.fillRect(0,0,800,46);ctx.fillRect(0,554,800,46) // bande da cinema
   }else{
    if(una('botta',true)){v.gelo=16;p.gemma=false;p.spenta=true;k.life=0;p.onde.push({x:gx,y:gy+14,da:due,forza:1.5,fuoco:true,id:3,seme:7});scuoti(g,20,1400,true);suono('eruzione',.9);suono('masso',.9);suono('duskar_pugno',.8);suono('mostro_morte',.8);p.lampo=due;
     schegge(g,gx,gy,70,['#ffffff','#ffe45c','#ff8a2a','#ef3524','#38d6ff'],13);piumeV(v,gx,gy,40,['#ffd84a','#ef5a32','#38c08a','#3a6cf0','#fffbe0'],9);v.scoppi.push({x:gx,y:gy,da:due,k:3});g.score+=1000;v.cartello={da:due+500,ms:2300,y:130,righe:[['FINAL BLOW!',9,'#fff3b0','#ff5a1a',0],['+1000',4,undefined,undefined,350]]}}
    p.x=gx-86;p.y=suoloF(p,p.cam+p.x-RIGA_F);p.spinto=tra(p.spinto??0,-60,.03);p.barcolla=.10*Math.sin(p.t/60)*max(0,1-(t-430)/700);p.bocca=t<1100?1:.1;p.inchino=fascia01(t,900,1900);
    jonnyF(g,ctx,p,'schianta',t<900?2:3);const [mx,my]=MANI.schianta[2];if(t<900){lineaFrusta(ctx,p.x-34+mx,p.y-94+my,gx,gy-4,4);disegnaPietra(ctx,gx,gy-6,0,2,1.35)}
    if(t>1500){p.lento=1;const b=fascia01(t,1900,2500);if(b>0){ctx.fillStyle='rgba(255,255,255,'+b+')';ctx.fillRect(0,0,800,600)}if(t>2550){vaiF(p,'resa');p.calmo=true;v.fondo=1;v.pioggia=v.pioggiaOra=0;p.x=292;p.cam=LUNGA_F;p.inchino=.35;p.bocca=0;v.piume=[];p.onde=[]}}
   }
  }
  // ---- 5. La resa: Karu depone l'arco e dona l'ultima piuma; la sua luce ricompone la maschera
  if(p.tappa==='resa'){
   const righe=RIGHE_RESA.find(([a,b])=>t>a&&t<b);
   if(righe){
    if(p.riga!==righe){p.riga=righe;p.rigaDa=due}
    const da=due-p.rigaDa;
    if(salta&&da>250)p.da=p.t-righe[1]; // Invio: la riga dopo
    else if(t>righe[1]-280&&da<durataVoce(righe.slice(2).join(' ')))p.da+=1000/60*passo
   }
   p.y=suoloF(p,p.cam+p.x-RIGA_F);const kx=512,inch=.13*fascia01(t,1300,2100)*(1-fascia01(t,6900,7500)),ky=suoloF(p,p.cam+kx-RIGA_F),mask=fascia01(t,7100,7900),q=g.tesoro10_image;
   if(mask>=1)karuF(ctx,p,kx,'karu_fermo',-inch*.4);else karuF(ctx,p,kx,'karu_volto',-inch);
   if(mask>0&&mask<1)for(const [n,s] of[['maschera_sx',-1],['maschera_dx',1]]){ctx.globalAlpha=min(1,mask*3);pezzoK(ctx,n,kx-9+s*(1-mask)*60,ky-110-40*(1-mask),s*(1-mask)*1.4);ctx.globalAlpha=1}
   if(una('intera',mask>=1)){suono('reliquia_appare',.4);schegge(g,kx-9,ky-108,18,['#fffbe0','#ffe45c','#9fe4ff'],4);p.lampoM=due}
   const u=dolce((t-3600)/2700),px=tra(kx-40,p.x+26,u),py=tra(ky-66,p.y-118,u)-70*Math.sin(u*Math.PI)+5*Math.sin(p.t/260),vis=fascia01(t,2900,3600);
   if(vis>0&&!p.presa){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,px,py,(78+8*Math.sin(p.t/160))*vis,'255,224,110',.7);ctx.restore();raggiera(ctx,px,py,p.t,.16*vis,'#ffe9a0',12,34,130);ctx.save();ctx.translate(px,py);ctx.rotate(.25*Math.sin(p.t/380));ctx.scale(vis,vis);ctx.drawImage(q.img,-42,-42,84,84);ctx.restore();for(let i=0;i<5;i++){const z=onda(due,1.9,i*1.7);if(z>0)stella(ctx,px+Math.cos(i*1.3+p.t/900)*50,py+Math.sin(i*1.3+p.t/900)*44,Math.round(5*z))}}
   if(una('piuma',t>2900))suono('reliquia_appare',.5);
   if(u>=1&&una('presa',true)){p.presa=due;g.treasures10[0].collected=true;g.score+=100;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();suono('vittoria',.5);schegge(g,px,py,36,['#ffffff','#ffe45c','#ffd84a','#ff8a3a','#7fd0ff'],8);v.cartello={da:due,ms:2700,y:120,righe:[['THE GOLDEN FEATHER',6,'#ffffff','#ffd84a',0],['+100',3,undefined,undefined,350]]}}
   if(p.presa){jonnyF(g,ctx,p,'esulta',min(ANIM.serie.esulta[1]-1,int((due-p.presa)/110)));const z=min(1,(due-p.presa)/200);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x+18,p.y-116,60,'255,224,110',.6*z);ctx.restore();ctx.drawImage(q.img,int(p.x-6),int(p.y-146+3*Math.sin(p.t/200)),52,52)}
   else jonnyF(g,ctx,p,'fermo',int(due/160)%8);
   if(righe){const [a,b,...testi]=righe;parla(testi.join(' '));const s=testi.map(x=>scritta(x,testi.length>1?3:2.5)),l=max(...s.map(x=>x.width)),h=s[0].height+8,e=min(1,(t-a)/250,(b-t)/250);ctx.globalAlpha=e;ctx.fillStyle='rgba(14,6,16,.74)';ctx.fillRect(int(400-l/2-16),44,l+32,h*s.length+10);s.forEach((x,i)=>ctx.drawImage(x,int(400-x.width/2),53+i*h));ctx.globalAlpha=1}
   const chiaro=max(1-t/700,fascia01(t,10100,10900));if(chiaro>0){ctx.fillStyle='rgba(255,255,255,'+min(1,chiaro)+')';ctx.fillRect(0,0,800,600)}
   if(t>10950)vaiF(p,'fine')
  }
  // ---- Sopra a tutto
  for(const o of p.onde)disegnaOndaPietra(ctx,o,due-o.da);p.onde=p.onde.filter(o=>due-o.da<1500);
  v.scoppi=v.scoppi.filter(s=>due-s.da<420);for(const s of v.scoppi){const u=(due-s.da)/420;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x,s.y,130*s.k*(.5+u),'255,170,60',1-u);ctx.restore();ctx.globalAlpha=1-u;ctx.strokeStyle='#ffffff';ctx.lineWidth=8*(1-u)+1;ctx.beginPath();ctx.arc(s.x,s.y,110*s.k*Math.sqrt(u),0,7);ctx.stroke();ctx.globalAlpha=1}
  disegnaPiume(ctx,v);disegnaSchegge(g);davantiVolo(ctx,v);
  for(const n of p.numeri??[]){const u=(due-n.da)/800;if(u<1){const s=scritta(n.testo,3,n.oro?'#fff3b0':'#ffd0b0',n.oro?'#f2a51f':'#ef3524');ctx.globalAlpha=min(1,(1-u)*3);ctx.drawImage(s,int(n.x-s.width/2),int(n.y-30-40*u));ctx.globalAlpha=1}}p.numeri=(p.numeri??[]).filter(n=>due-n.da<800);
  if(p.lampo&&due-p.lampo<420){ctx.fillStyle='rgba(255,255,255,'+.8*(1-(due-p.lampo)/420)+')';ctx.fillRect(0,0,800,600)}
  if(p.tappa!=='resa'){disegnaHud(g);if(k.life>0)barraNemico(g,k,480,32,300,'KARU');else if(una('zero',true))k.life=0}
  cartelloV(g,v,ctx);
  if(v.consiglio){v.consiglioDa??=due;const [testo,ms]=v.consiglio,q=due-v.consiglioDa,s=scritta(testo,2.5),e=min(1,q/200,(ms-q)/250);if(q>ms)v.consiglio=v.consiglioDa=null;else{ctx.globalAlpha=max(0,e);ctx.fillStyle='rgba(14,6,16,.72)';ctx.fillRect(int(400-s.width/2-14),548,s.width+28,s.height+14);ctx.drawImage(s,int(400-s.width/2),555);ctx.globalAlpha=1}}else v.consiglioDa=null;
  [g.jonny_x,g.jonny_y]=[p.x-34,p.y-94];applicaScossa(g);yield 1000/60;
  if(g.life<=0){spostaTela(0,0);yield* g.game_over()}
 }
 [g.jonny_x,g.jonny_y]=[258,300];Object.assign(f,{gira:null,schianto:null,scia:[],onde:[],giu:false})
}
