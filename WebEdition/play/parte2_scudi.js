'use strict';
// ---- Parte 2, i tetti: come finisce chi tiene lo scudo ---------------------------------------------------------------
// Tre catene, tre finali. 1: il serpente di Karu lo morde e lo lancia fra le nuvole. 2: la freccia spacca lo scudo, Jonny lo
// aggancia con la frusta e lo tira in bocca al serpente. 3: la freccia rimbalza fra i due scudi e la coda li spazza sulla catena.
// Un soldato con .mio lo muove e lo disegna questo file; q.presa e' il finale in corso.
const BARCOLLA_MS=2400,VICINO_S=230,KS_SCUDI=.92,BOCCA_S=[-82,-20]; // quanto barcolla, da dove la frusta lo prende, grandezza del serpente
const AGGANCIA_S=140,GIRA_S=900,VOLA_S=380; // la frusta parte, gira sopra la testa, lui vola

// --- Il rallentatore: lo stesso fotogramma resta piu' passi, prima fermo e poi sempre meno. L'orologio non corre e i tasti non si perdono
const rallentaS=q=>{q.lento=[5,3,3,3,2,2,2,2]};
function* passoA(q){
 const n=q.lento?.shift()??1,presi={},fatti=[];
 for(let i=1;i<n;i++){yield 1000/60;Object.assign(presi,tap);fatti.push(...events);now-=1000/60;due-=1000/60}
 yield 1000/60;Object.assign(tap,presi);events.unshift(...fatti)
}

// --- Lo scudo a terra: gira come una moneta, oppure cade in due meta'
function formaScudo(ctx,x,y,luce){ // x = centro, y = bordo alto
 for(const [m,c] of[[0,'#140c18'],[3,luce?'#ffffff':'#5d6480'],[7,luce?'#ffffff':'#7d86a6']]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-19+m,y+m);ctx.lineTo(x+19-m,y+m);ctx.lineTo(x+19-m,y+50-m);ctx.lineTo(x,y+70-m*1.4);ctx.lineTo(x-19+m,y+50-m);ctx.fill()}
 ctx.fillStyle='#b8302c';ctx.fillRect(x-14,y+22,28,14);ctx.fillStyle='#140c18';ctx.fillRect(x-7,y+20,14,18);ctx.fillStyle='#d9a24a';ctx.fillRect(x-5,y+22,10,14);ctx.fillStyle='#ffe49a';ctx.fillRect(x-4,y+23,4,4);ctx.fillStyle='#c8d0e8';ctx.fillRect(x-13,y+8,3,30)
}
function cadeScudo(q,s,o={}){ // o.pezzo: -1 la meta' di sinistra, 1 quella di destra
 q.scudiGiu.push({x:s.x+PERNO_S+s.verso*20+q.cam,y:s.y+55,vx:s.verso*casoP2(1.2,2.4),vy:-7.5,a:0,va:s.verso*.16,da:due,terra:null,rimbalzi:0,...o})
}
const RESTA_S=5200,MONETA_S=1500;
function scudiATerra(q,ctx){
 q.scudiGiu=q.scudiGiu.filter(f=>{
  const suolo=TERRA_P2-3;
  if(f.terra==null){
   f.x+=f.vx;f.y+=f.vy;f.vy+=.55;f.a+=f.va;
   if(f.y>suolo-22&&f.vy>0){f.y=suolo-22;f.rimbalzi++;suono(f.pezzo?'metallo':'parata',.5/f.rimbalzi);f.vy*=-.45;f.vx*=.6;f.va*=.5;if(f.rimbalzi>2){f.terra=due;f.vx=0}}
  }
  const t=due-f.da;if(t>RESTA_S)return false;
  ctx.save();ctx.globalAlpha=min(1,(RESTA_S-t)/500);ctx.translate(int(f.x-q.cam),0);
  if(f.terra==null){ctx.translate(0,int(f.y));ctx.rotate(f.a)}
  else{ // in piedi come una moneta, sempre piu' bassa e piu' svelta, poi giace
   const u=min(1,(due-f.terra)/MONETA_S),fase=(due-f.terra)*(.012+.022*u);
   if(f.pezzo){ctx.translate(0,suolo-9);ctx.scale(1,.42);ctx.rotate(f.pezzo*1.35)}
   else if(u<1){ctx.translate(0,suolo-tra(34,8,u*u));const c=Math.cos(fase);ctx.rotate(.22*u*Math.sin(fase));ctx.scale(tra(max(.12,abs(c)),1,u*u),tra(1,.3,u*u));if(!f.suona||due-f.suona>tra(170,60,u)){f.suona=due;suono('metallo',.16*(1-u))}}
   else{ctx.translate(0,suolo-8);ctx.scale(1,.3)}
  }
  if(f.pezzo){ctx.beginPath();const l=f.pezzo*30;ctx.moveTo(l,-40);ctx.lineTo(0,-40);for(const [x,y] of[[4,-22],[-5,-10],[5,4],[-3,18],[0,42]])ctx.lineTo(x,y);ctx.lineTo(l,42);ctx.clip()}
  formaScudo(ctx,0,-35,due-f.da<90);ctx.restore();return true
 })
}

// --- Il serpente: vola su una strada fatta di pochi punti, in coordinate del tetto
function lungoPunti(p){ // una curva morbida che passa per tutti i punti (Catmull-Rom)
 const n=p.length-1,q=i=>p[max(0,min(n,i))];
 return u=>{const f=min(n-1e-6,u*n),i=Math.floor(f),t=f-i,[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)],m=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);return[m(0),m(1),0]}
}
function serpenteA(q,punti,prende,ms){ // prende = [x,y] dove chiude la bocca, ms = fra quanto
 const strada=stradaS(lungoPunti(punti),900),s=nuovoSerpente(strada,{verso:-1,k:KS_SCUDI,liberi:false,bocca:.2,seme:2});
 s.morde=strada.reduce((m,p,i)=>Math.hypot(p[0]-prende[0],p[1]-prende[1])<Math.hypot(strada[m][0]-prende[0],strada[m][1]-prende[1])?i:m,0)*PUNTO_S-36*KS_SCUDI;
 s.passi=s.morde-1.3*ms;s.dx=-q.cam;suono('mostro_ruggito',.6);suono('serpente_sibilo',.4);return s
}
function volaSerpe(g,q,ctx,s,veloce){ // un passo avanti e il disegno; vero quando e' passato tutto
 s.passi+=1000/60*veloce;s.dx=-q.cam;s.quadro=0;
 const buio=due-(s.nato??=due);if(buio<0)s.nato=due;
 disegnaSerpentone(ctx,s);karuInGroppa(ctx,s,'scocca');
 if(s.testaOra)q.boccaK=[max(60,min(740,s.testaOra.x-150)),max(150,s.testaOra.y-70)];
 return s.passi-LUNGO_S*s.k>(s.strada.length-2)*PUNTO_S||!anelliS(s).some(p=>!fuoriS(p,60))&&s.passi>s.morde+500
}
const boccaS=s=>s.testaOra?s.testaOra.su(...BOCCA_S):[-200,0];
function inBocca(ctx,p){ // il soldato di traverso fra i denti, che scalcia
 const [x,y]=boccaS(p.sp),t=p.sp.testaOra;if(!t)return;
 p.s.x=x-PERNO_S;p.s.y=y-50;ctx.save();ctx.translate(int(x),int(y));ctx.rotate(t.a+Math.PI/2+.3*Math.sin(due/45));figuraSoldato(ctx,'colpito',int(due/90)%2,-PERNO_S,-50,p.s.verso);ctx.restore()
}

// --- Quando la freccia lo segna (da segnaA)
function scopriScudo(g,q,s){ // seconda catena: lo scudo si spacca
 for(const pezzo of[-1,1])cadeScudo(q,s,{pezzo,vx:pezzo*casoP2(2.4,3.6),vy:-8.5,va:pezzo*.2});
 Object.assign(s,{scudo:false,mio:true,scoperto:due,xs:s.x+q.cam});suono('parata',.7);suono('crepa',.5);scuoti(g,6,260);schegge(g,s.x+PERNO_S+s.verso*20,s.y+55,24,['#ffffff','#c8d0e8','#7d86a6','#ffe45c'],5);rallentaS(q)
}
function rimbalzaFreccia(g,q,ctx){ // terza catena: da uno scudo all'altro, da qualunque parte arrivi
 const segnato=q.soldati.find(s=>s.vita>0&&s.scudo&&s.segnato),altro=q.soldati.find(s=>s.vita>0&&s.scudo&&!s.segnato);
 if(!segnato||!altro||altro.stato==='corda'){q.rimbalzo=null;return}
 const r=q.rimbalzo??={da:due},u=min(1,(due-r.da)/190),p=s=>[s.x+PERNO_S+s.verso*20,s.y+46],[x0,y0]=p(segnato),[x1,y1]=p(altro),x=tra(x0,x1,u),y=tra(y0,y1,u)-46*Math.sin(u*Math.PI),a=Math.atan2(y1-y0-46*Math.PI*Math.cos(u*Math.PI),x1-x0);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,34,'255,210,90',.8);ctx.restore();disegnaFrecciaK(ctx,x,y,a,.9);
 if(u>=1){q.rimbalzo=null;suono('parata',.6);segnaA(g,q,altro)}
}

// --- Ogni passo, prima dei soldati (attaccoP2)
function scudiA(g,q,ctx){
 q.luce=null;scudiATerra(q,ctx);navePende(g,q,ctx);
 if(q.catena===2)rimbalzaFreccia(g,q,ctx);
 const sc=q.soldati.find(s=>s.vita>0&&s.scoperto&&s.mio);
 if(sc&&!q.presa)barcollaS(g,q,ctx,sc);
 if(!q.presa){
  const segnati=q.soldati.filter(s=>s.vita>0&&s.segnato&&s.scudo&&due-s.segnato>450),vivi=q.soldati.filter(s=>s.vita>0&&s.scudo);
  if(segnati.length&&segnati.length===vivi.length)q.presa=q.catena===2?iniziaCoda(g,q,segnati):iniziaMorso(q,segnati[0])
 }
 if(q.presa&&FINALI_S[q.presa.modo](g,q,ctx,q.presa))q.presa=null
}

// 1. Il morso
function iniziaMorso(q,s,porta){
 const W=s.x+PERNO_S+q.cam,T=TERRA_P2;s.mio=true;s.fermoS=[s.x+q.cam,s.y];
 return{modo:'morso',s,porta,da:due,sp:serpenteA(q,[[W-1150,20],[W-760,70],[W-380,T-250],[W-120,T-116],[W+30,T-84],[W+190,T-112],[W+430,T-270],[W+760,-10],[W+1500,-260],[W+2600,-420]],[W,T-84],560)}
}
function morsoS(g,q,ctx,p){
 const s=p.s,sp=p.sp;
 if(!p.preso){ // lo vede arrivare e trema
  sp.bocca=tra(sp.bocca,1,.09);s.x=p.s.fermoS[0]-q.cam;s.verso=-1;
 }
 const fine=volaSerpe(g,q,ctx,sp,p.preso&&due-p.preso>420?2.1:p.preso?.4:1.3);
 if(!p.preso){
  if(s.scoperto)disegnaBarcolla(ctx,s);else{ctx.save();ctx.translate(int(1.5*Math.sin(due/22)),0);figuraSoldato(ctx,'riposo',0,s.x,s.y,-1);ctx.restore();disegnaScudo(ctx,s)}
  if(sp.passi>=sp.morde){
   p.preso=due;suono('serpente_morso',.8);suono('duskar_impatto',.6);scuoti(g,14,560);schegge(g,s.x+PERNO_S,s.y+50,26,['#48a668','#70d074','#ffd84a','#ffffff'],5.5);
   for(let i=0;i<10;i++)schegge(g,s.x+PERNO_S-90+i*20,TERRA_P2-4,1,['#c08a4c','#8a5a32','#5a3018'],4);
   if(s.scudo){s.scudo=false;s.verso=-1;cadeScudo(q,s)}rallentaS(q)
  }
 }else if(s.vita>0){
  sp.bocca=tra(sp.bocca,.3+.12*Math.sin(due/50),.4);inBocca(ctx,p);
  if(p.porta){if(s.x>820||s.y<-160){viaS(g,s,40);lasciaGemme(q,640,TERRA_P2-60,1)}} // se lo porta via e basta
  else if(due-p.preso>430){sp.bocca=1;s.mio=false;lanciaSoldato(g,q,s,1,-21);s.lancio.vx=2.2;g.score+=40;suono('mostro_ruggito',.5);suono('fendente',.5);scuoti(g,6,200)}
 }else sp.bocca=tra(sp.bocca,.15,.06);
 return fine&&s.vita<=0
}
function viaS(g,s,punti){if(s.vita<=0)return;s.vita=0;s.morto=due-5000;g.score+=punti;suono('soldato_morte',.4)}

// 2. Scoperto: barcolla, S lo aggancia; se il tempo finisce passa il serpente lo stesso
function disegnaBarcolla(ctx,s){
 const t=due-s.scoperto,o=8*Math.sin(t/150);ctx.save();ctx.translate(int(s.x+PERNO_S+o),int(s.y+94));ctx.rotate(.2*Math.sin(t/150));lampeggia(ctx,t<110?1:0,()=>figuraSoldato(ctx,t%600<300?'colpito':'riposo',0,-PERNO_S,-94,s.verso));ctx.restore();
 for(let i=0;i<3;i++){const a=t/210+i*2.1;stella(ctx,s.x+PERNO_S+o+26*Math.cos(a),s.y+4+7*Math.sin(a),4)} // le stelline
}
function barcollaS(g,q,ctx,s){
 s.x=s.xs-q.cam;const jx=g.jonny_x+34,sx=s.x+PERNO_S,vicino=abs(jx-sx)<VICINO_S;s.verso=jx<sx?-1:1;disegnaBarcolla(ctx,s);
 const m=scritta(vicino?'S NOW!':'GET CLOSER!',vicino?5:3,'#ffffff','#ffd84a'),k=1+.09*Math.sin(due/70),resta=1-(due-s.scoperto)/BARCOLLA_MS;
 ctx.save();ctx.translate(int(max(110,min(690,sx))),int(s.y-46));ctx.scale(k,k);ctx.drawImage(m,-m.width/2,-m.height/2);ctx.restore();
 ctx.fillStyle='#140c18';ctx.fillRect(int(sx-32),int(s.y-18),64,8);ctx.fillStyle='#ffd84a';ctx.fillRect(int(sx-30),int(s.y-16),int(60*max(0,resta)),4);
 if(vicino)q.luce='luce-s';
 if(vicino&&tap.KeyS&&!g.inScena){lanciaConFrusta(g,q,s);return}
 if(resta<=0||s.fretta)q.presa=iniziaMorso(q,s,true)
}
function lanciaConFrusta(g,q,s){
 const jx=g.jonny_x+34,v=s.x+PERNO_S<jx?-1:1;if(g.animazione)g.animazione.verso=v;g.last_whip_time=-1;g.keys={};
 const C=[max(330,min(640,jx+190))+q.cam,TERRA_P2-330],[X,Y]=C;
 q.presa={modo:'lancio',s,v,da:due,gira:true,C,x0:s.x+PERNO_S,y0:s.y+48,fase:0,
  sp:serpenteA(q,[[X-1300,300],[X-900,330],[X-520,Y+170],[X-230,Y+80],[X,Y],[X+240,Y-50],[X+560,Y-190],[X+1000,-220],[X+2400,-420]],C,AGGANCIA_S+GIRA_S+VOLA_S)};
 g.jonny_whip_sound.stop();g.jonny_whip_sound.play()
}
function lancioS(g,q,ctx,p){
 const t=due-p.da,s=p.s,sp=p.sp;if(!p.preso)sp.bocca=tra(sp.bocca,1,.06);
 const fine=volaSerpe(g,q,ctx,sp,p.preso&&due-p.preso>250?2.1:p.preso?.9:1.3);
 if(p.gira&&t>=AGGANCIA_S+GIRA_S){p.gira=false;p.daX=p.x+q.cam;p.daY=p.y;p.libero=due;suono('fendente',.7);suono('soldato_colpito',.4)}
 if(p.gira&&!p.agganciato&&t>=AGGANCIA_S){p.agganciato=true;suono('corda',.6);suono('soldato_colpito',.5);schegge(g,p.x0,p.y0,12,['#ffffff','#ffe45c','#e0a060'],4);scuoti(g,4,160)}
 if(p.libero&&!p.preso){ // in volo verso la bocca
  const u=min(1,(due-p.libero)/VOLA_S),[bx,by]=boccaS(sp),x=tra(p.daX-q.cam,bx,u),y=tra(p.daY,by,u)-60*Math.sin(u*Math.PI);
  ctx.save();ctx.translate(int(x),int(y));ctx.rotate((due-p.libero)*.016);figuraSoldato(ctx,'colpito',0,-PERNO_S,-50,s.verso);ctx.restore();
  if(u>=1){p.preso=due;sp.bocca=.1;suono('serpente_morso',.9);suono('duskar_impatto',.4);scuoti(g,11,420);schegge(g,bx,by,30,['#48a668','#70d074','#ffd84a','#ffffff'],6);g.score+=200;p.punti=[bx+q.cam,by];lasciaGemme(q,min(700,bx),TERRA_P2-60,3);rallentaS(q)}
 }
 if(p.preso){
  sp.bocca=tra(sp.bocca,.28+.1*Math.sin(due/50),.3);if(s.vita>0){inBocca(ctx,p);if(s.x>830||s.y<-170)viaS(g,s,0)}
  const u=(due-p.preso)/1000;if(u<1){const m=scritta('+200',4,'#ffffff','#7dffa0');ctx.globalAlpha=min(1,(1-u)*3);ctx.drawImage(m,int(p.punti[0]-q.cam-m.width/2),int(p.punti[1]-70-40*u));ctx.globalAlpha=1}
 }
 return fine&&s.vita<=0
}
function giraSoldato(g,ctx,x,y){ // chiamata da disegnaJonny: lui col braccio alzato, il soldato in tondo sopra la testa
 const q=g.parte2,p=q?.presa;if(!p?.gira||due===p.da)return false;
 const t=due-p.da,v=p.v,giro=max(0,t-AGGANCIA_S)/GIRA_S;g.animazione.verso=v;
 const prima=p.fase;p.fase=Math.PI*3.7*dolce(giro)**1.15;if(Math.floor(p.fase/6.283)!==Math.floor(prima/6.283))suono('fendente',.5);
 const n=t<AGGANCIA_S?0:Math.floor(p.fase/(Math.PI/2))%4,[a,b]=MANI.gira[n],mx=x+34+v*(a-34),my=y+b;
 let X=p.x0,Y=p.y0;
 if(p.agganciato){const u=fascia01(t,AGGANCIA_S,AGGANCIA_S+300),ex=mx+v*Math.cos(p.fase)*tra(96,132,giro),ey=my-46+Math.sin(p.fase)*34;X=tra(p.x0,ex,u);Y=tra(p.y0,ey,u)-40*Math.sin(u*Math.PI)*(1-giro)}
 p.x=X;p.y=Y;
 const u=min(1,t/AGGANCIA_S),dietro=Math.sin(p.fase)<0,tutto=()=>{
  if(p.agganciato&&giro>.25){ctx.save();ctx.globalAlpha=.3;ctx.strokeStyle='#fff0cf';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(mx,my-46,120,34,0,0,7);ctx.stroke();ctx.restore()}
  const k=dietro?.92:1.06,A=v*Math.cos(p.fase)*1.45*min(1,giro*4);ctx.save();ctx.translate(int(X),int(Y));ctx.rotate(p.agganciato?A:.1*Math.sin(due/60));ctx.scale(k,k);figuraSoldato(ctx,'colpito',0,-PERNO_S,-50,-v);ctx.restore();
  lineaFrusta(ctx,mx,my,tra(mx,X,u),tra(my,Y,u),p.agganciato?3:8)
 };
 if(dietro)tutto();fotogramma('gira',n,ctx,x,y,v);if(!dietro)tutto();return true
}

// 3. La coda: il serpente passa alto, poi l'ultimo pezzo scende come una frusta
const ALTO_CODA=170,VELOCE_CODA=1.9;
function iniziaCoda(g,q,ss){
 ss.sort((a,b)=>a.x-b.x);for(const s of ss){s.mio=true;s.xs=s.x+q.cam;s.verso=-1}
 const k=q.catene[2],sp=nuovoSerpente([[0,0,0],[4,0,0]],{verso:-1,k:KS_SCUDI,bocca:.4,seme:2});suono('mostro_ruggito',.7);suono('serpente_sibilo',.4);
 return{modo:'coda',ss,k,da:due,sp,x:q.cam-LUNGO_S*KS_SCUDI-60,xa:ss[0].xs+PERNO_S,xk:k.x}
}
function codaS(g,q,ctx,p){
 const sp=p.sp,giu=fascia01(p.x,p.xa-560,p.xa-190),T=TERRA_P2;p.x+=1000/60*VELOCE_CODA*(p.colpo&&due-p.colpo<260?.6:1);
 const y=x=>{const d=(x-p.xa-70)/210;return ALTO_CODA+14*Math.sin(x/150-due/300)+giu*(T-46-ALTO_CODA)*Math.exp(-d*d)},da=p.x-40,a=p.x+LUNGO_S*KS_SCUDI+500;
 sp.strada=stradaS(u=>{const x=tra(da,a,u);return[x,y(x),0]},500);let i=0;while(i<sp.strada.length-1&&sp.strada[i][0]<p.x)i++; // la coda sta dove deve, il resto le va davanti
 sp.passi=i*PUNTO_S+(LUNGO_S-8)*sp.k;sp.morde=1e9;volaSerpe(g,q,ctx,sp,0);
 for(const s of p.ss)if(s.vita>0){
  if(p.colpo&&s===p.ss[0]){ // il primo vola addosso alla catena
   const u=min(1,(due-p.colpo)/170);s.x=tra(s.xs,p.xk-PERNO_S-12,u)-q.cam;s.y=T-94-54*Math.sin(u*Math.PI*.6);
   ctx.save();ctx.translate(int(s.x+PERNO_S),int(s.y+50));ctx.rotate(1.3*u);figuraSoldato(ctx,'colpito',0,-PERNO_S,-50,-1);ctx.restore();
  }else{s.x=s.xs-q.cam+1.5*Math.sin(due/22);figuraSoldato(ctx,'riposo',0,s.x,s.y,-1);disegnaScudo(ctx,s)}
 }
 if(!p.colpo&&giu>.9){p.colpo=due;const s=p.ss[0];suono('duskar_impatto',.6);suono('parata',.6);scuoti(g,9,300);schegge(g,p.xa-q.cam,T-50,20,['#48a668','#70d074','#ffd84a','#ffffff'],5);s.scudo=false;cadeScudo(q,s,{vx:-2.2});rallentaS(q)}
 if(p.colpo&&!p.fatto&&due-p.colpo>=170){ // la catena si incrina, volano via tutti e due
  p.fatto=true;p.k.incrinata=due;p.k.colpita=due;p.k.vita=min(p.k.vita,2);suono('catena',.8);suono('crepa',.7);suono('golem_colpito',.4);scuoti(g,15,600);
  schegge(g,p.xk-q.cam,T-70,34,['#ffffff','#ffe45c','#ff9a2a','#8a90a8'],6.5);rallentaS(q);
  p.ss.forEach((s,i)=>{if(s.scudo){s.scudo=false;cadeScudo(q,s,{vx:3.4,vy:-10})}s.mio=false;lanciaSoldato(g,q,s,1,i?-15:-19);s.lancio.vx=i?7.5:4.5;g.score+=40})
 }
 return p.x>q.cam+980
}
const FINALI_S={morso:morsoS,lancio:lancioS,coda:codaS};
function crepaCatena(ctx,k,px,py){ // da quando la coda l'ha colpita: gli anelli in basso brillano, pronti a cedere
 const l=.6+.4*Math.sin(due/70);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,px+18,py-34,34,'255,120,40',.5*l);ctx.restore();
 ctx.strokeStyle=due-k.incrinata<120?'#ffffff':'#ffb14a';ctx.lineWidth=3;ctx.beginPath();for(const [x,y] of[[-12,-14],[-4,-4],[-8,2],[3,10],[12,8]])ctx.lineTo(px+x,py+y);ctx.moveTo(px+10,py-46);ctx.lineTo(px+18,py-36);ctx.lineTo(px+14,py-30);ctx.lineTo(px+24,py-20);ctx.stroke()
}

// --- La catena spezzata: il dirigibile sbanda, il tetto torna dritto di scatto, un soldato cade fuori bordo
function spezzaA(g,q,k){
 q.sbanda={da:due,x:k.su[0]};q.pendeV=0;q.lento=[4,3,2,2,2];
 q.fuoriBordo={da:due+260,x:min(k.su[0]-130,q.cam+660),y:-70,vy:1,vx:-1.1};suono('metallo',.6)
}
function pendeA(q,meta){ // piano quando la catena tira, a molla quando si spezza
 if(!q.sbanda||due-q.sbanda.da>1700){q.pende=tra(q.pende,meta,.022);return}
 q.pendeV=(q.pendeV+(meta-q.pende)*.035)*.88;q.pende+=q.pendeV
}
const SCAFO_A=[[560,0],[1204,0],[1204,215],[1120,205],[1040,190],[960,165],[880,128],[800,100],[720,76],[640,40]]; // il dirigibile dipinto nel fondale
function sbandaNave(ctx,q){ // chiamata dal fondale, prima delle catene: il pezzo di fondale con lo scafo si abbassa e torna su
 const t=q.sbanda?due-q.sbanda.da:1e9;if(t>1900)return;
 const m=Math.exp(-t/620),y=26*m*abs(Math.sin(t/210)),a=.02*m*Math.sin(t/260),c=q.cam;
 ctx.save();ctx.translate(-int(c)+900,-SU_TETTI+y);ctx.rotate(a);ctx.translate(-900,0);ctx.beginPath();for(const [px,py] of SCAFO_A)ctx.lineTo(px,py);ctx.clip();ctx.drawImage(disP2('attacco'),0,0);ctx.restore()
}
function navePende(g,q,ctx){
 const f=q.fuoriBordo;if(!f||due<f.da)return;
 if(!f.grida){f.grida=true;suono('soldato_morte',.5)}
 f.vy+=.34;f.y+=f.vy;f.x+=f.vx;ctx.save();ctx.translate(int(f.x-q.cam),int(f.y));ctx.rotate((due-f.da)*.008);figuraSoldato(ctx,'colpito',int(due/80)%2,-PERNO_S,-50,-1);ctx.restore();
 if(f.y>700)q.fuoriBordo=null
}
