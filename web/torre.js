'use strict';
// ---- La torre attorno all'albero: Jonny la scala con la frusta ------------------------
// Fra la vignetta della scalata e il ponte del guerriero alato. L'inquadratura sale con lui.
// Quote in punti, dal terreno in su; x al centro di Jonny. S vicino a un anello d'oro lancia
// la frusta e lo tira sul ripiano piu' alto. Chi cade riparte dall'ultimo ripiano solido.
// ripiani: x0, x1, quota, e se l'asse e' marcia (cede poco dopo che ci si sale).
const RIPIANI=[[40,760,0],[100,330,190],[380,512,230,1],[550,720,410],[290,470,590],[196,276,620,1],[96,172,660,1],[56,260,830],[326,424,860],[416,564,1030],[654,744,1000,1],
 [196,384,1210],[430,540,1250,1],[554,730,1410],[326,484,1600],[238,304,1640,1],[136,212,1690,1],[56,254,1850],[326,440,2010],[246,800,2200]];
// anelli: x, quota, ripiano d'arrivo, ampiezza e periodo se dondola.
const ANELLI=[[250,262,1],[626,480,3],[420,650,4,110,2300],[128,902,7],[472,1100,9],[300,1282,11,120,2100],[638,1482,13],[414,1670,14,130,1750],[112,1922,17],[384,2084,18],[566,2282,19]];
const VENTI=[[820,1040],[1590,1860],[1990,2190]],CIMA=2200,RAMI_DA=1200,PASSO_T=3,SALTO_T=8.6,GRAVITA_T=.42,LANCIO_T=230,TIRO_T=430,CEDE_T=1300;
let torrePronta;
function tronchetto(c,x0,y0,x1,y1,w,tinte=['#26120f','#7a4226','#b9713e']){ // un legno a quadretti
 const n=Math.ceil(max(abs(x1-x0),abs(y1-y0),1));
 [[w+2,tinte[0]],[w,tinte[1]],[1,tinte[2]]].forEach(([l,t],k)=>{c.fillStyle=t;for(let i=0;i<=n;i++)c.fillRect(Math.round(tra(x0,x1,i/n)-l/2-(k===2?w/4:0)),Math.round(tra(y0,y1,i/n)-l/2-(k===2?w/4:0)),Math.ceil(l),Math.ceil(l))})
}
const Y_T=h=>(2590-h)/2; // riga del disegno, che e' a meta' risoluzione
function asseTorre(c,x0,x1,y,marcia){ // un ripiano: assi viste di tre quarti, i piedi a un terzo
 const l=int((x1-x0)/2),img=images['torre_pezzi.png'].img;
 for(let x=0;x<l;x+=166){const q=min(166,l-x);c.drawImage(img,0,marcia?24:0,q,12,int(x0/2)+x,y-5,q,12);c.drawImage(img,0,marcia?37:13,q,9,int(x0/2)+x,y+7,q,9)}
 c.fillStyle='#1c0c12';c.fillRect(int(x0/2)-1,y-5,1,21);c.fillRect(int(x0/2)+l,y-5,1,21);c.fillRect(int(x0/2),y+16,l,1)
}
function preparaTorre(){
 torrePronta=blank(400,1350);const c=torrePronta.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(images['torre.png'].img,0,0);
 for(const [x0,x1,h,marcia] of RIPIANI){
  if(!h||h===CIMA)continue;
  const y=Y_T(h)+12;
  for(const [a,m] of[[168,1],[634,1],[300,0],[500,0]]) // saette dai pali o dal tronco fino ai capi dell'asse
   for(const [q,verso] of[[x0+16,-1],[x1-16,1]])if((q-a)*verso>8&&(q-a)*verso<110)tronchetto(c,a/2,y+22+(q-a)*verso/7,q/2,y+2,m?4:5);
 }
 for(const [x0,x1,h,marcia] of RIPIANI)if(h&&!marcia)asseTorre(c,x0,x1,Y_T(h));
 for(const [x,h,,ampio] of ANELLI){
  const y=Y_T(h);
  if(ampio){tronchetto(c,x/2-16,y-72,x/2+16,y-72,6);continue}
  if(x<150)tronchetto(c,176/2,y-10,x/2-6,y-10,5);
  else if(x>530&&x<610)tronchetto(c,510/2,y-10,x/2+6,y-10,5);
  else tronchetto(c,x/2-9,y-10,x/2+9,y-10,5);
 }
}
function anelloOra(a){ // dove sta l'anello in questo momento
 const [x,h,,ampio,giro]=a;if(!ampio)return [x,h+Math.sin(due/420+x)*1.5];
 const k=ampio/144*Math.sin(due/giro*2*Math.PI);return [x+Math.sin(k)*144,h+144-Math.cos(k)*144]
}
function disegnaAnello(ctx,a,sy,scelto){
 const [x,h]=anelloOra(a),y=sy(h),su=a[3]?sy(a[1]+144):y-18,X=a[0];
 for(const [l,t] of[[6,'#26120f'],[3,'#c99a5a']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(X,su);ctx.lineTo(x,y-11);ctx.stroke()}
 const r=scelto?15+1.5*Math.sin(due/90):13;
 if(scelto){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,44,'255,220,90',.75+.2*Math.sin(due/90));ctx.restore()}
 for(const [l,t] of[[9,'#26120f'],[5,scelto?'#ffe45c':'#d9a441'],[2,'#fff3b0']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();if(l===2)ctx.arc(x,y,r,3.4,5);else ctx.arc(x,y,r,0,7);ctx.stroke()}
 if(!scelto&&onda(due,1.3,a[1])>.86)stella(ctx,x+8,y-9,5)
}
function lineaFrusta(ctx,x0,y0,x1,y1,onde){
 for(const [l,t] of[[6,'#26120f'],[3.4,'#8a4a24'],[1.2,'#e0a060']]){
  ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();
  for(let i=0;i<=16;i++){const u=i/16,q=onde*Math.sin(u*11-due/30)*Math.sin(u*Math.PI);ctx.lineTo(tra(x0,x1,u)+q,tra(y0,y1,u)+q*.4)}ctx.stroke()
 }
}
function nuovaTorre(n=0){ // n: il ripiano da cui si comincia
 const [x0,x1,h]=RIPIANI[n],x=n?(x0+x1)/2:90;
 return {x,h,vy:0,su:n,cam:n?h-210:-110,salvo:n,salvoX:x,da:due,assi:{},lanci:0,verso:1,vento:0,rami:[],volo:null,prossimo:due+3000,gemma:false,foglie:0,aria:-1e9,salta:-1e9}
}
const ripianoT=(d,i)=>{const s=d.assi[i];return !(s&&s.giu)};
function anelloVicino(d){ // il piu' vicino fra quelli sopra la testa, a portata di frusta
 let scelto=null,meglio=1e9;
 for(const a of ANELLI){
  const [x,h]=anelloOra(a),dx=abs(x-d.x),dh=h-d.h-60;
  if(dx>168||dh<70||dh>290)continue;
  if(RIPIANI[a[2]][2]<=d.h+20)continue;
  const v=Math.hypot(dx,dh);if(v<meglio){meglio=v;scelto=a}
 }
 return scelto
}
function muoviTorre(g,d){
 const k=g.keys,cade=()=>{d.su=null;d.aria=due};
 if(d.volo){ // appeso alla frusta
  const v=d.volo,t=due-v.da;
  if(t<LANCIO_T)return;
  if(!v.preso){ // arriva la punta: l'anello che dondola puo' essersi spostato
   const [x,h]=anelloOra(v.a);v.preso=true;v.x=x;v.h=h;suono('corda',.6);schegge(g,x,600-(h-d.cam),8,LAMPO,2.5);
   const r=RIPIANI[v.a[2]];v.ax=max(r[0]+34,min(r[1]-34,x));v.ah=r[2];v.dx=d.x;v.dh=d.h;d.lanci++
  }
  const u=min(1,(t-LANCIO_T)/TIRO_T),e=u*u*(3-2*u),q=1-e; // curva unica: su verso l'anello, poi giu' sul ripiano
  d.x=q*q*v.dx+2*q*e*v.x+e*e*v.ax;d.h=q*q*v.dh+2*q*e*(v.ah+118)+e*e*(v.ah+4);d.su=null;d.vy=u<.6?-6:3;
  if(u>=1){d.volo=null;d.vy=1}
  return
 }
 if(d.torna){if(due-d.torna>420){d.torna=0;const r=RIPIANI[d.salvo];d.x=max(r[0]+30,min(r[1]-30,d.salvoX));d.h=r[2]+36;d.vy=0;d.su=null;d.aria=-1e9}return}
 const dir=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0);
 if(dir)d.verso=dir;
 d.x+=dir*PASSO_T+d.vento*(d.su==null?1.7:1.25);
 d.x=max(26,min(d.fine?900:774,d.x));
 if(tap.Space||tap.ArrowUp)d.salta=due;
 if(due-d.salta<130&&(d.su!=null||due-d.aria<90)){d.vy=-SALTO_T;cade();d.aria=-1e9;d.salta=-1e9;g.jump_sound?.play?.()}
 if(d.su!=null){
  const r=RIPIANI[d.su];
  if(d.x<r[0]-12||d.x>r[1]+12||!ripianoT(d,d.su)){cade();d.vy=0}
 }
 if(d.su==null){
  const prima=d.h;d.vy=min(12,d.vy+GRAVITA_T);d.h-=d.vy;
  if(d.vy>0)for(let i=0;i<RIPIANI.length;i++){
   const [x0,x1,h,marcia]=RIPIANI[i];
   if(prima>=h&&d.h<=h&&d.x>x0-12&&d.x<x1+12&&ripianoT(d,i)){
    d.h=h;d.vy=0;d.su=i;
    if(marcia){const s=d.assi[i]??={};s.da??=due;suono('legno_no',.35)}
    else{if(RIPIANI[i][2]>RIPIANI[d.salvo][2]||i!==d.salvo)d.salvo=i;suono('legno_gira',.16)}
    break
   }
  }
  if(600-(d.h-d.cam)>660){d.torna=due;d.volo=null;g.life=max(6,g.life-8);d.cadute=(d.cadute??0)+1;suono('caduta',.4);suono('jonny_caduta',.4)}
 }
 if(d.su!=null&&!RIPIANI[d.su][3])d.salvoX=d.x;
 if(tap.KeyS&&!d.torna){
  g.jonny_whip_sound.play();const a=anelloVicino(d);
  if(a){d.volo={a,da:due};d.verso=anelloOra(a)[0]>=d.x?1:-1}
  else g.last_whip_time=due
 }
}
function pericoliTorre(g,d,ctx,sy){
 // Assi marce: tremano, si staccano, dopo un po' qualcuno le ha rimesse (cosi' non si resta mai bloccati).
 for(const i in d.assi){
  const s=d.assi[i],t=due-s.da;
  if(!s.giu&&t>CEDE_T){s.giu=due;suono('legno_spezza',.6);schegge(g,(RIPIANI[i][0]+RIPIANI[i][1])/2,sy(RIPIANI[i][2]),16,['#c98a4a','#8a5a2a','#fff3b0'],4)}
  if(s.giu&&due-s.giu>2600)delete d.assi[i]
 }
 // Raffiche: prima le foglie, poi la spinta.
 const zona=VENTI.findIndex(([a,b])=>d.h>a&&d.h<b);d.vento=0;d.soffio=0;
 if(zona>=0&&!d.fine){
  if(d.zona!==zona){d.zona=zona;d.raffica=due+1500}
  const t=due-d.raffica,verso=(zona+(d.giri??0))%2?1:-1;
  if(t>0&&t<900)d.soffio=.35*t/900;
  else if(t>=900&&t<2500){d.soffio=1;d.vento=verso*min(1,(t-900)/200)}
  if(t>0&&!d.fischio){d.fischio=true;suono('voragine',.22)}
  if(t>2700){d.raffica=due+random.randint(1900,2800);d.giri=(d.giri??0)+1;d.fischio=false}
  d.versoVento=verso
 }else d.zona=-1;
 // Il guerriero passa e stacca rami: "!" indica la colonna.
 if(d.h>RAMI_DA&&d.h<CIMA-10&&due>d.prossimo&&!d.torna){
  d.prossimo=due+random.randint(5200,7000);d.passa={da:due,dir:d.x>400?-1:1,h:d.h+random.randint(150,230)};suono('guerriero_grido',.35);
  d.rami.push({x:d.x,da:due+350})
 }
 for(const r of d.rami){
  const t=due-r.da;if(t<0)continue;
  if(t<900){
   ctx.fillStyle='rgba(255,60,30,'+.13*(1+Math.sin(t/45))+')';ctx.fillRect(r.x-34,0,68,600);
   if(Math.floor(t/110)%2){const s=scritta('!',5,'#ffe45c','#ef3524');ctx.drawImage(s,int(r.x-s.width/2),96)}
   for(let i=0;i<6;i++){const q=t/900*1.4-caso(i)*.4;if(q>0&&q<1){ctx.fillStyle=i%2?'#7fc742':'#4c9a3a';ctx.fillRect(int(r.x-34+caso(i+4)*68+12*Math.sin(q*9+i)),int(q*400),6,3)}}
   continue
  }
  const s=(t-900)/1000;r.y=-60+300*s+560*s*s;
  ctx.save();ctx.translate(int(r.x),int(r.y));ctx.rotate(Math.sin(t/170)*.5+t/900);ctx.imageSmoothingEnabled=false;ctx.drawImage(g.rami_image.img,-46,-46,92,92);ctx.restore();
  const y=sy(d.h);
  if(!r.colpito&&!d.volo&&!d.torna&&abs(r.x-d.x)<46&&r.y>y-104&&r.y<y-6&&!invulnerabile(g)){r.colpito=true;g.life=max(6,g.life-8);suono('legno_spezza',.6);schegge(g,r.x,r.y,18,['#8a5a2a','#c98a4a','#5fae3a'],4);r.fine=true}
  if(r.y>680)r.fine=true
 }
 d.rami=d.rami.filter(r=>!r.fine)
}
function cieloTorre(ctx,d){
 const alto=600,su=(d.cam+110)*.157;ctx.imageSmoothingEnabled=false;
 const cielo=images['torre_cielo.png'].img,y=min(330,max(0,330-su));
 ctx.drawImage(cielo,0,y/2,400,300,0,0,800,alto);
 const q=(d.cam+110)/2100; // piu' si sale, piu' c'e' luce
 if(q>.35){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){ctx.globalAlpha=(q-.35)*(.1+.06*onda(due,.5+.2*caso(i),i*2));ctx.fillStyle='#fff6c8';const x=120+i*150;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+40,0);ctx.lineTo(x-140,600);ctx.lineTo(x-240,600);ctx.fill()}ctx.restore()}
 for(let i=0;i<4;i++){ // stormi lontani
  const u=(due/(15000+i*3000)+i*.27)%1,x=860-u*940,Y=130+i*70+20*Math.sin(u*9+i),a=5*Math.sin(due/110+i*2);
  ctx.strokeStyle='rgba(30,50,56,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-7,Y-a);ctx.lineTo(x,Y);ctx.lineTo(x+7,Y-a);ctx.stroke()
 }
}
function altimetro(ctx,d){ // quanto manca alla cima
 const x=778,y0=132,y1=470;
 ctx.fillStyle='rgba(14,6,16,.6)';ctx.fillRect(x-7,y0-12,14,y1-y0+24);ctx.fillStyle='#8a5a1e';ctx.fillRect(x-2,y0,4,y1-y0);
 const yy=h=>tra(y1,y0,max(0,min(1,h/CIMA)));
 for(const i of[3,7,11,13,17]){ctx.fillStyle=d.h>=RIPIANI[i][2]-1?'#8ff06a':'#6a5a6a';ctx.fillRect(x-5,int(yy(RIPIANI[i][2]))-1,10,3)}
 ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(x-6,y0-8);ctx.lineTo(x+7,y0-3);ctx.lineTo(x-6,y0+2);ctx.fill();
 const y=yy(d.h);ctx.fillStyle='#26122c';ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fill();ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()
}
function disegnaTorre(g,d){
 const ctx=g.screen.ctx,sy=h=>600-(h-d.cam);
 cieloTorre(ctx,d);
 if(d.passa){ // la sua ombra attraversa il cielo dietro al tronco
  const u=(due-d.passa.da)/1500;if(u>1)d.passa=null;
  else{const x=d.passa.dir>0?tra(-140,940,u):tra(940,-140,u);disegnaVoloAlato(ctx,x,sy(d.passa.h)-70*Math.sin(u*Math.PI)+40,d.passa.dir,10*Math.cos(u*Math.PI),.62,1)}
 }
 ctx.imageSmoothingEnabled=false;
 const da=(2590-d.cam-600)/2; // riga in cima allo schermo
 ctx.drawImage(torrePronta,0,Math.round(da),400,300,0,0,800,600);
 const sopra=anelloVicino(d),scelto=d.volo?.a??(d.torna?null:sopra);
 for(const a of ANELLI){const y=sy(a[1]);if(y>-220&&y<680)disegnaAnello(ctx,a,sy,a===scelto)}
 RIPIANI.forEach(([x0,x1,h,marcia],i)=>{
  const y=sy(h);if(!marcia||y<-60||y>700)return;
  const s=d.assi[i],t=s?due-s.da:0,cadono=s?.giu?due-s.giu:0;
  if(cadono>900){ // torna piano piano
   if(cadono<2100)return;ctx.globalAlpha=(cadono-2100)/500
  }
  const giu=cadono<900?.0009*cadono*cadono:0,trema=s&&!s.giu?Math.sin(t/16)*min(3,t/300):0;
  ctx.save();ctx.translate(trema,giu);if(giu){ctx.translate((x0+x1)/2,y);ctx.rotate(cadono/1500);ctx.translate(-(x0+x1)/2,-y)}
  ctx.scale(2,2);ctx.imageSmoothingEnabled=false;asseTorre(ctx,x0,x1,Math.round(y/2),true);ctx.restore();ctx.globalAlpha=1;
  if(s&&!s.giu&&Math.floor(t/60)%2){ctx.fillStyle='#d9c49a';ctx.fillRect(int(x0+caso(int(t/60))*(x1-x0)),int(y+30+caso(int(t/40))*20),4,4)}
 });
 if(!d.gemma){
  const y=sy(1000);if(y>-60&&y<700){disegnaTesoro(g,{x:674,y:int(y-62)},g.tesoro1_image);if(abs(d.x-699)<44&&abs(d.h-1000)<70){d.gemma=due;g.score+=50;suono('presa',.7);schegge(g,699,y-40,20,['#8fefff','#ffffff','#38d6ff'],4)}}
 }
 // Jonny
 [g.jonny_x,g.jonny_y]=[d.x-34,sy(d.h)-94];
 g.is_jumping=d.su==null;g.jump_count=d.vy<-5?12:d.vy<0?7:d.vy<3?0:-8;
 const a=g.animazione;if(a&&a.scena===g.current_background){a.y=g.jonny_y;for(const p of a.polvere)p.y+=d.cam-(d.camPrima??d.cam)}
 d.camPrima=d.cam;
 controllaColpi(g);
 if(d.volo){
  const v=d.volo,t=due-v.da,[ax,ah]=v.preso?[v.x,v.h]:anelloOra(v.a),u=min(1,t/LANCIO_T),mano=d.x-34+(d.verso>0?55:13),my=sy(d.h)-94+17,i=t<LANCIO_T?0:min(3,1+int((t-LANCIO_T)/150));
  const lascia=v.preso&&t-LANCIO_T>TIRO_T*.72;
  if(!lascia)lineaFrusta(ctx,mano,my,tra(mano,ax,u),tra(my,sy(ah)+10,u),v.preso?0:16*(1-u));
  if(lascia)disegnaJonny(g,int(g.jonny_x),int(g.jonny_y));
  else fotogramma('tira',i,ctx,int(g.jonny_x),int(g.jonny_y),d.verso);
  if(g.animazione)g.animazione.verso=d.verso
 }else if(!d.torna)disegnaJonny(g,int(g.jonny_x),int(g.jonny_y));
 pericoliTorre(g,d,ctx,sy);
 if(d.soffio>.02){ // aria e foglie nel verso della raffica
  ctx.save();if(d.versoVento<0){ctx.translate(800,0);ctx.scale(-1,1)}ventoAlato(ctx,d.soffio);ctx.restore();
  if(d.soffio<1){const s=scritta('WIND!',4,'#ffffff','#9fe0d0');if(Math.floor(due/130)%2)ctx.drawImage(s,int(400-s.width/2),100)}
 }
 for(let i=0;i<7;i++){ // foglie che cadono piano
  const u=(due/(6000+3000*caso(i))+caso(i+5))%1,x=(caso(i+9)*860+60*Math.sin(u*8+i))%800;ctx.fillStyle=['#7fc742','#4c9a3a','#d9b24a'][i%3];ctx.fillRect(int(x),int((u*760+(d.cam*.6))%700-40),7,4)
 }
 disegnaSchegge(g);disegnaDanni(g);disegnaHud(g);altimetro(ctx,d);
 if(d.lanci<3&&sopra&&!d.volo&&d.su!=null){const [x,h]=anelloOra(sopra);tastoLettera(ctx,'S',int(x),int(max(60,sy(h)-52)),Math.floor(due/300)%2)}
 const t=due-d.da;
 if(!d.lanci&&t>500)consiglio(g,'HOOK THE GOLDEN RINGS WITH YOUR WHIP: S');
 else if(d.lanci===1&&d.su===1&&d.h===190)consiglio(g,'JUMP: SPACE. ROTTEN PLANKS WILL NOT HOLD!');
 if(d.torna){ctx.fillStyle='rgba(8,4,10,'+min(1,(due-d.torna)/300)+')';ctx.fillRect(0,0,800,600)}
}
function* torre(g,daRipiano=0){
 if(!torrePronta)preparaTorre();
 const d=g.torre=nuovaTorre(daRipiano),ctx=g.screen.ctx;g.schegge=[];g.scossa=null;g.bullets.length=0;g.current_background=17;g.animazione=null;g.colpito=null;g.last_whip_time=0;clearKeys();
 while(true){
  pygame.event.get();g.keys={...keys,...tap};
  if(d.via)g.keys={ArrowRight:true};
  muoviTorre(g,d);
  if(d.torna||d.volo)g.keys={};
  const quota=d.su!=null?RIPIANI[d.su][2]-210:null;if(quota!=null)d.meta=quota; // insegue il ripiano, non il salto
  const meta=max(-110,min(1990,max(d.meta??-110,d.h-340)));
  d.cam+=(meta-d.cam)*(d.torna?.2:.075);
  if(!d.torna&&d.salvo!=null&&due-d.da>1){const r=RIPIANI[d.salvo];if(d.aria===-1e9&&d.su==null&&d.h<r[2]+40&&d.h>r[2])d.meta=r[2]-210}
  disegnaTorre(g,d);
  if(d.su===RIPIANI.length-1&&!d.fine){
   d.fine=due;d.tempo=(due-d.da)/1000;d.bonus=max(50,Math.round((150-d.tempo)/5)*10+(d.cadute?0:100));g.score+=d.bonus;g.life=g.vita=vitaPiena(g);suono('vittoria',.45);
   for(let i=0;i<4;i++)schegge(g,d.x+(i-1.5)*50,330,14,['#8ff06a','#ffe45c','#ffffff'],6)
  }
  if(d.fine){
   const t=due-d.fine;
   if(t<2600){const s=scritta('TOP OF THE TOWER!',6,'#e8ffb0','#5fd12f'),z=t<220?1.5-.5*t/220:1,b=scritta((d.cadute?'':'NO FALLS! ')+'+'+d.bonus,4);ctx.drawImage(s,int(400-s.width*z/2),int(170-s.height*z/2),s.width*z,s.height*z);if(t>500)ctx.drawImage(b,int(400-b.width/2),212)}
   if(!d.via)frecciaDestra(ctx,730,330);
   if(d.x>742&&!d.via)d.via=due
  }
  const buio=max(1-(due-d.da)/450,d.via?(due-d.via)/500:0);
  if(buio>0){ctx.fillStyle='rgba(0,0,0,'+min(1,buio)+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);yield 1000/60;
  if(d.via&&due-d.via>560)break
 }
 g.torre=null;g.scossa=null;spostaTela(0,0);clearKeys();g.keys={};g.animazione=null;g.colpito=null;g.schegge=[];g.last_whip_time=0;
 Object.assign(g,{current_background:17,jonny_x:50,jonny_y:330,is_jumping:false,jump_count:15})
}
