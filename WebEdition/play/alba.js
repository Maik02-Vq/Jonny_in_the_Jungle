'use strict';
// ---- Scena 23: le isole che galleggiano e la balestra del sole ---------------------------------
// Sullo sfondo senza isole (isole.py) si ridisegnano isole e nuvole, ognuna col suo passo. Sul piedistallo c'e' la
// balestra: la piuma di Karu ci si incastra e la accende. A toccato = pistola, A tenuto = balestra, lenta e potente.
const pezzoI=(ctx,nome,x,y,a=0,sx=1,sy=1)=>{
 const [X,Y,w,h,px,py]=PEZZI_I[nome];
 ctx.save();ctx.translate(x,y);if(a)ctx.rotate(a);ctx.scale(sx,sy);ctx.drawImage(images['isole_pezzi.png'].img,X,Y,w,h,-px,-py,w,h);ctx.restore()
};
// Un sole di pietra sopra tre delle isole: quelle si muovono di piu', apposta.
const SOLI_A=[7,8,2],SFERA_A=[665,208],TESA_MS=620,ATTESA_A=230,VOLO_A=9.5,RIPOSO_A=420;
const DANNO_DARDO=5; // quanti colpi di pistola vale un dardo: servira' contro i nemici della seconda parte
function statoAlba(g){return g.alba??={da:due,soli:SOLI_A.map((isola,i)=>({isola,i,acceso:null})),accesi:0,fatti:{},spinta:0}}
function postoIsola(g,i){
 const [,x,y,w]=POSTI_I.isole[i],k=w/84,sole=SOLI_A.includes(i),t=due/1000,vicino=((g.jonny_x??100)-360)*-.035*k*k;
 const ax=sole?24:5+7*k,ay=sole?15:4+7*k,v=sole?.62:.34+.2*caso(i);
 return[x+vicino+ax*Math.sin(t*v+i*2.3),y+ay*Math.sin(t*(v*1.35)+i*1.7),.022*Math.sin(t*(v+.15)+i*2.9)]
}
function postoSole(g,s){const [x,y,a]=postoIsola(g,s.isola),h=PEZZI_I['isola'+s.isola][5];return[x+Math.sin(a)*h,y-h-17]}
paesaggi[23]=ctx=>{
 const g=game,alba=statoAlba(g),t=due/1000;
 ctx.drawImage(images['isole_fondo.png'].img,0,0,800,600);
 // nuvole: scorrono piano fra la torre e il raggio, e svaniscono ai due capi
 ctx.save();ctx.beginPath();ctx.rect(131,0,494,350);ctx.clip();
 POSTI_I.nuvole.forEach(([nome,x,y,w],i)=>{
  const largo=494+w,u=mod(x-131+w/2+t*(3+5*caso(i+3)+w*.03),largo),X=131-w/2+u;
  ctx.globalAlpha=min(1,(largo-u)/110);pezzoI(ctx,nome,X,y+2*Math.sin(t*.5+i));ctx.globalAlpha=1
 });
 ctx.restore();
 for(let i=0;i<5;i++){const x=(t*30+i*41+caso(i)*22)%1500-120,y=150+i*9-26*Math.sin(t*.32+i*.3),a=onda(due,7,i*2)*4;if(x<134||x>620)continue;ctx.fillStyle='#1f6a5a';ctx.fillRect(int(x),int(y),3,2);ctx.fillRect(int(x-4),int(y-a),4,2);ctx.fillRect(int(x+3),int(y-a),4,2)}
 // isole: prima le lontane; sassolini che si staccano dalla punta
 const ordine=alba.ordine??=POSTI_I.isole.map((_,i)=>i).sort((a,b)=>POSTI_I.isole[a][3]-POSTI_I.isole[b][3]);
 for(const i of ordine){
  const [nome,,,w,h]=POSTI_I.isole[i],[x,y,a]=postoIsola(g,i),s=alba.soli.find(s=>s.isola===i);
  if(s)disegnaSole(ctx,g,s);
  pezzoI(ctx,nome,x,y,a);
  const q=(t*(.16+.1*caso(i))+caso(i+4))%1;if(q<.5&&w>45){ctx.globalAlpha=1-q*2;ctx.fillStyle='#2c6b58';for(let j=0;j<3;j++)ctx.fillRect(int(x+(caso(i*3+j)-.5)*w*.4),int(y+h*.45+j*5+230*q*q),2+j%2,2+j%2);ctx.globalAlpha=1}
 }
 raggioAlba(ctx,g,alba);
 if(!g.treasures11[0].collected){ // la balestra aspetta sul piedistallo
  const y=342+4*Math.sin(due/420);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,440,y,72+6*Math.sin(due/300),'255,214,110',.45);ctx.restore();
  pezzoI(ctx,'piedistallo',440,385);disegnaArcoSole(ctx,428,y+4,.12*Math.sin(due/700),1,{});
  for(let i=0;i<4;i++){const z=onda(due,1.9,i*1.7);if(z>0)stella(ctx,440+Math.cos(i*1.6+t)*48,y+Math.sin(i*1.6+t)*30,Math.round(4*z))}
 }else pezzoI(ctx,'piedistallo',440,385)
};
// Il raggio e la sfera: ogni sole acceso li rende piu' forti
function raggioAlba(ctx,g,alba){
 const t=due/1000,n=alba.accesi,f=alba.finale?fascia01(due-alba.finale,300,2600):0,forza=.16+.13*n+.5*f,[sx]=SFERA_A,sy=SFERA_A[1]-3-2.5*Math.sin(t*1.7)-46*f;
 for(const s of alba.soli)if(s.acceso!=null){ // dal sole acceso alla sfera
  const [x,y]=postoSole(g,s),u=fascia01(due-s.acceso,120,620),X=tra(x,sx,u),Y=tra(y,sy,u);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(const [l,c,a] of[[15,'#ff9a2a',.16],[7,'#ffc84a',.3],[2.5,'#fff6d0',.85]]){ctx.globalAlpha=a*(.8+.2*Math.sin(due/70+s.i));ctx.strokeStyle=c;ctx.lineWidth=l+9*f;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
  ctx.fillStyle='#fffbe0';ctx.globalAlpha=.9;for(let j=0;j<5;j++){const q=(t*.7+j/5)%1*u;ctx.fillRect(int(tra(x,sx,q))-1,int(tra(y,sy,q)+3*Math.sin(j*4+t*6))-1,3,3)}ctx.restore()
 }
 ctx.save();ctx.beginPath();ctx.rect(630-14*f,0,70+28*f,226);ctx.clip();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<6;i++){ctx.globalAlpha=forza*(.35+.3*Math.sin(t*(1+caso(i))+i*2));ctx.fillStyle=i%2?'#ffd24a':'#ffae2a';const w=(9+12*caso(i+4))*(1+.6*f);ctx.fillRect(int(sx-w/2+(26+10*f)*Math.sin(t*.6*(.5+caso(i+7))+i*1.9)),0,int(w),226)}
 for(let i=0;i<14+16*n;i++){const u=(t*(.1+.12*caso(i))+caso(i+30))%1;ctx.globalAlpha=Math.sin(u*Math.PI)*(.5+.5*caso(i+50));ctx.fillStyle=i%3?'#ffe88a':'#ffffff';const l=1+i%3;ctx.fillRect(int(sx+(caso(i+11)-.5)*(62+90*f)+4*Math.sin(t*2+i)),int(222*(1-u)),l,l)}
 ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,sx,sy,54+16*n+90*f+5*Math.sin(t*2.2),'255,190,60',min(1,.4+.16*n+.3*f));ctx.restore();
 if(n)raggiera(ctx,sx,sy,due*(1+f),.05*n+.2*f,'#ffb468',14,24,120+60*n+520*f);
 pezzoI(ctx,'sfera',sx,sy,0,1+.25*f,1+.25*f);
 const l=(t*.45)%1;if(l<.3){ctx.save();ctx.beginPath();ctx.arc(sx,sy,16,0,7);ctx.clip();ctx.globalAlpha=.45;ctx.fillStyle='#fffbe0';ctx.translate(sx-26+l*170,sy);ctx.rotate(.5);ctx.fillRect(-4,-30,8,60);ctx.restore()}
 for(let i=0;i<3;i++){const z=onda(due,2.3,i*2.1);if(z>.2)stella(ctx,sx+Math.cos(i*2.1+t*.8)*25,sy+Math.sin(i*2.1+t*.8)*22,Math.round((3+n)*z))}
}
function disegnaSole(ctx,g,s){
 const [x,y]=postoSole(g,s),acceso=s.acceso!=null,cerca=!acceso&&g.balestra&&!g.inScena;
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(acceso){const u=min(1,(due-s.acceso)/500);alone(ctx,x,y,60+34*(1-u)+4*Math.sin(due/120),'255,200,80',.85)}
 else if(cerca)alone(ctx,x,y,48+6*Math.sin(due/180),'255,240,170',.35+.2*Math.sin(due/180));
 ctx.restore();
 if(acceso)raggiera(ctx,x,y,due*1.6,.18,'#ffb468',10,20,74);
 const k=.78+(acceso?.16*max(0,1-(due-s.acceso)/260):0);pezzoI(ctx,acceso?'sole_acceso':'sole_spento',x,y,acceso?(due-s.acceso)/2600:.06*Math.sin(due/900+s.i),k,k);
 if(cerca){const r=33+3*Math.sin(due/160);ctx.save();ctx.strokeStyle=Math.floor(due/260)%2?'#ffe45c':'#fff6d0';ctx.lineWidth=2;ctx.setLineDash([9,8]);ctx.lineDashOffset=-due/40;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.restore()}
}
// --- La balestra. x,y = mano sul grilletto; a = alzo in radianti; tesa da 0 a 1
function disegnaArcoSole(ctx,x,y,a,verso,{tesa=0,dardo=false,accesa=false,k=.86,vibra=0}={}){
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.scale(verso*k,k);ctx.rotate(-a);
 const f=-.3*tesa+vibra*.18*Math.sin(due/14),nx=tra(24,5,tesa)+vibra*3*Math.sin(due/11),punta=v=>[33-9*Math.cos(f)+28*Math.sin(f),-3.5+v*(-9*Math.sin(f)-28*Math.cos(f))];
 if(accesa){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,24,-5,40+16*tesa+3*Math.sin(due/80),'255,190,70',.35+.35*tesa);ctx.restore()}
 const [ax,ay]=punta(1),[bx,by]=punta(-1);
 pezzoI(ctx,'ramo',33,-3.5,-f*-1,1,1);pezzoI(ctx,'ramo',33,-3.5,-f,1,-1);
 pezzoI(ctx,'fusto',0,0);
 for(const [l,c] of[[3.4,'#26120f'],[1.6,accesa?'#fff2b0':'#e8dcc0']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(nx,-6);ctx.lineTo(bx,by);ctx.stroke()}
 if(dardo){if(accesa&&tesa>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,nx+48,-6,14+16*tesa,'255,230,140',.9*tesa);ctx.restore()}pezzoI(ctx,'dardo',nx+36,-6,0,.95,.95)}
 if(accesa)pezzoI(ctx,'piuma',-14,-2,-1.15+.1*Math.sin(due/170)-.12*tesa,.5,.5);
 ctx.restore()
}
// --- Tenere premuto A
const liberoArco=g=>!!g.balestra&&([23,SCENA_P2].includes(g.current_background)||g.current_background<18&&liberoFrusta(g))&&!g.inScena&&!frustaOccupata(g)&&!(g.colpito&&due-g.colpito.da<COLPITO_MS)&&!(g.current_background===23&&g.alba?.finale); // il finale della scena 23 la ferma, la parte 2 la riprende
function tastiBalestra(g){
 if(!g.balestra)return;
 if(g.pistole2&&conPistole(g)){if(g.arco)g.arco.giu=g.arco.tesa=null;return} // A tenuto e' la raffica (parte2_armi.js)
 const m=g.arco??={giu:null,tesa:null,alzo:0,scocca:-1e9,dardi:[]};
 if(!liberoArco(g)){if(m.tesa==null||!g.colpito||due-g.colpito.da>=COLPITO_MS)m.giu=m.tesa=null;return} // un colpo preso non fa perdere la tensione: il tiro aspetta
 if(g.keys.KeyA&&!(g.planata?.su&&m.tesa==null)){ // con le ali aperte non si tende
  m.giu??=due;
  if(m.tesa==null&&due-m.giu>=ATTESA_A&&due-m.scocca>RIPOSO_A){m.tesa=due;m.alzo=0;m.mano=false;m.sole=null;suono('corda',.4)}
 }else{
  if(m.tesa!=null){const u=(due-m.tesa)/TESA_MS;if(u>.4)scoccaDardo(g,m,min(1,u))}
  m.giu=m.tesa=null
 }
 if(m.tesa==null)return;
 g.pendingShot=-1;
 // mira: da sola verso il sole spento piu' vicino davanti a Jonny; frecce su e giu' per correggere
 const v=g.animazione?.verso??1,su=(g.keys.ArrowUp?1:0)-(g.keys.ArrowDown?1:0);
 if(v!==m.verso){m.verso=v;m.mano=false}
 if(su){m.mano=true;m.alzo=max(-.3,min(1.4,m.alzo+su*.028))}
 else if(!m.mano){
  const x=g.jonny_x+34,y=g.jonny_y+50,ripido=p=>abs(Math.atan2(y-p[1],max(1,(p[0]-x)*v))-.6),c=(g.current_background===23?statoAlba(g).soli.filter(s=>s.acceso==null).map(s=>postoSole(g,s)):bersagliP2(g)).filter(p=>(p[0]-x)*v>-14).sort((p,q)=>ripido(p)-ripido(q))[0];
  m.alzo=tra(m.alzo,c?max(-.3,min(1.4,Math.atan2(y-c[1],max(8,(c[0]-x)*v)))):0,.12)
 }
 if((due-m.tesa)/TESA_MS>=1&&!m.piena){m.piena=true;suono('legno_incastro',.45)}
 if((due-m.tesa)/TESA_MS<1)m.piena=false
}
function postaArco(g,base,i){ // quale posa e dove sta la mano sul grilletto
 const m=g.arco,n=m.alzo<.26?0:m.alzo<.78?1:2,serie=(base==='fermo'?'arco':base==='salto'?'salto_arco':'corsa_arco')+n;
 return[serie,base==='fermo'?0:base==='salto'?min(i,4):i%12]
}
// Chiamata da disegnaJonny (jonny.js): vero se Jonny ha la balestra in mano
function balestraInMano(g,ctx,x,y,verso,base,i){
 const m=g.arco;if(!m)return false;
 const dopo=due-m.scocca;if(m.tesa==null&&dopo>300)return false;
 const [serie,n]=postaArco(g,base==='scatto'?'corsa':base,i),[mx,my]=MANI[serie][n],u=m.tesa!=null?min(1,(due-m.tesa)/TESA_MS):0,indietro=m.tesa==null?6*max(0,1-dopo/160):1.5*u;
 const X=x+34+verso*(mx-34),Y=y+my,bx=X-verso*indietro*Math.cos(m.alzo),by=Y+indietro*Math.sin(m.alzo);
 fotogramma(serie,n,ctx,x-verso*indietro*.5,y,verso);
 disegnaArcoSole(ctx,bx,by,m.alzo,verso,{tesa:dolce(u),dardo:m.tesa!=null,accesa:true,vibra:m.tesa==null?max(0,1-dopo/300):0});
 fotogramma(serie+'_d',n,ctx,x-verso*indietro*.5,y,verso);
 m.bocca=[bx+verso*Math.cos(m.alzo)*40,by-Math.sin(m.alzo)*40-4];
 if(m.tesa!=null)traccia(g,ctx,m,u,verso);
 return true
}
function traccia(g,ctx,m,u,verso){ // puntini di luce lungo il tiro
 const [x,y]=m.bocca,c=Math.cos(m.alzo)*verso,s=-Math.sin(m.alzo);ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=1;i<24;i++){const q=i*19+(due/22)%19;if(q>430*u)break;ctx.globalAlpha=(.9-.7*q/440)*(u>=1?1:.55);ctx.fillStyle=u>=1?'#fff2b0':'#ffc24a';const l=i%3?3:4;ctx.fillRect(int(x+c*q-l/2),int(y+s*q-l/2),l,l)}
 if(u>=1)alone(ctx,x,y,20+4*Math.sin(due/60),'255,240,170',.8);
 ctx.restore()
}
function scoccaDardo(g,m,forza){
 const v=g.animazione?.verso??1,[x,y]=m.bocca??[g.jonny_x+34+v*50,g.jonny_y+48];
 m.scocca=due;m.dardi.push({x,y,vx:v*Math.cos(m.alzo)*VOLO_A*(.7+.3*forza),vy:-Math.sin(m.alzo)*VOLO_A*(.7+.3*forza),forza,da:due,colpiti:new Set(),scia:[]});
 suono('fendente',.55);suono('freccia_pianta',.4);suono('raggio',.22);scuoti(g,3+3*forza,150);schegge(g,x,y,10,['#ffffff','#ffe45c','#ff9a2a'],3.5);
 if(!g.is_jumping&&g.current_background===23)g.jonny_x=max(20,g.jonny_x-v*5)
}
function dardiAlba(g){
 const m=g.arco,ctx=g.screen.ctx;if(!m)return;
 const alba=g.current_background===23?statoAlba(g):null;
 for(const d of m.dardi){
  for(let i=0;i<2;i++){d.x+=d.vx/2;d.y+=d.vy/2;
   if(alba)for(const s of alba.soli)if(s.acceso==null&&!d.colpiti.has(s)){const [x,y]=postoSole(g,s);if(Math.hypot(x-d.x,y-d.y)<34){d.colpiti.add(s);accendiSole(g,alba,s,x,y)}} // trapassa e va avanti
  }
  d.scia.push([d.x,d.y]);if(d.scia.length>16)d.scia.shift();
  const a=Math.atan2(d.vy,d.vx);ctx.save();ctx.globalCompositeOperation='lighter';
  d.scia.forEach(([x,y],i)=>{const u=i/d.scia.length;ctx.globalAlpha=.55*u;ctx.fillStyle=u>.6?'#ffe88a':'#ff8a2a';const l=2+9*u;ctx.fillRect(int(x-l/2),int(y-l/2),int(l),int(l))});ctx.globalAlpha=1;
  alone(ctx,d.x,d.y,40,'255,190,70',.8);ctx.restore();
  ctx.save();ctx.imageSmoothingEnabled=false;pezzoI(ctx,'dardo',d.x,d.y,a,1.15,1.15);ctx.restore();
  if(d.x<-60||d.x>860||d.y<-60||d.y>660)d.via=true
 }
 m.dardi=m.dardi.filter(d=>!d.via)
}
function accendiSole(g,alba,s,x,y){
 s.acceso=due;alba.accesi++;g.score+=100;suono('runa_'+alba.accesi,.6);suono('sole',.4);scuoti(g,6,320);
 schegge(g,x,y,34,['#ffffff','#ffe45c','#ff9a2a','#c9c7a8'],7);alba.scritta={x,y,da:due,testo:alba.accesi+' OF 3'}
}
function consiglioBasso(ctx,testo){ // sotto il ponte: in alto coprirebbe i bersagli
 const s=scritta(testo,3),x=int(400-s.width/2);ctx.fillStyle='rgba(12,6,16,.62)';ctx.fillRect(x-14,462,s.width+28,s.height+18);ctx.drawImage(s,x,471)
}
// --- Ogni fotogramma della scena 23 (game.js). Vero quando il gioco e' finito.
function* aggiornaAlba(g){
 const alba=statoAlba(g),ctx=g.screen.ctx,t=g.treasures11[0];
 if(!t.collected&&abs(g.jonny_x+34-440)<48&&!g.is_jumping){yield* raccogliBalestra(g,alba);return false}
 dardiAlba(g);
 const w=alba.scritta;if(w&&due-w.da<1300){const u=(due-w.da)/1300,s=scritta(w.testo,4,'#ffffff','#ffb21f');ctx.globalAlpha=1-u*u;ctx.drawImage(s,int(max(6,min(794-s.width,w.x-s.width/2))),int(max(84,w.y-20-46*u)));ctx.globalAlpha=1}
 if(!t.collected){if(due-alba.da>1500)consiglioBasso(ctx,'SOMETHING SHINES ON THE BRIDGE...')}
 else if(alba.accesi<3){
  for(let i=0;i<3;i++){const on=i<alba.accesi;pezzoI(ctx,on?'sole_acceso':'sole_spento',690+i*38,560,0,.5,.5)}
  const v=g.animazione?.verso??1,x=g.jonny_x+34,davanti=alba.soli.some(s=>s.acceso==null&&(postoSole(g,s)[0]-x)*v>-14);
  consiglioBasso(ctx,g.arco?.tesa!=null?(davanti?(g.arco.piena?'NOW LET GO!':'KEEP HOLDING A...'):'TURN AROUND: THE SUN IS BEHIND YOU'):'HOLD A, THEN LET GO: HIT THE 3 STONE SUNS')
 }else if(due-(alba.soli.reduce((m,s)=>max(m,s.acceso),0))>900&&!g.is_jumping){yield* finaleAlba(g,alba);return true}
 return false
}
// All'orlo destro: con i soli ancora spenti il ponte trattiene un momento, poi lascia passare lo stesso.
function esceAlba(g){
 const alba=statoAlba(g);if(!g.balestra||alba.accesi>=3)return !g.balestra||!alba.accesi;
 if(due-(alba.orlo??-1e9)>400)alba.spinta=due;alba.orlo=due;
 if(due-alba.spinta>2600)return true;
 g.jonny_x=g.WINDOW_WIDTH-80;return false
}
function quadroAlba(g,ctx){ // la scena senza Jonny, per le animazioni
 g.current_background=23;paesaggi[23](ctx)
}
// --- La balestra fra le mani: sale dal piedistallo, la piuma di Karu le gira attorno, si incastra, si accende
function* raccogliBalestra(g,alba){
 const ctx=g.screen.ctx,da=due,t11=g.treasures11[0],x=int(g.jonny_x),y=310,v=g.animazione?.verso??1,p={fatti:{}},una=(n,q)=>volta(p,n,q);
 t11.collected=true;g.inScena=true;g.bullets.length=0;clearKeys();g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();
 const mano=[x+34+v*30,y+22];
 while(due-da<6200){
  let salta=false;for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  const t=due-da;if(salta&&t>600)break;
  quadroAlba(g,ctx);
  const buio=.45*fascia01(t,300,1400)*(1-fascia01(t,5200,6100));if(buio>0){ctx.fillStyle='rgba(6,20,30,'+buio+')';ctx.fillRect(0,0,800,600)}
  const u=fascia01(t,0,800),bx=tra(428,mano[0]-v*10,u),by=tra(346,mano[1]-18,u)-60*Math.sin(u*Math.PI)*.6+2*Math.sin(t/260),acc=t>3300;
  if(acc)raggiera(ctx,bx+v*12,by-6,due*1.5,.26*min(1,(t-3300)/300)*(1-fascia01(t,5300,6100)),'#ffbe78',16,30,560);
  if(t<650)fotogramma('fermo',Math.floor(due/120)%8,ctx,x,y,v);else fotogramma('esulta',min(ANIM.serie.esulta[1]-1,int((t-650)/90)),ctx,x,y,v);
  disegnaArcoSole(ctx,bx,by,.42*u,v,{accesa:acc,tesa:acc?.5+.5*Math.sin(t/300):0,k:tra(.86,1.15,u)});
  // la piuma di Karu esce dallo zaino, gira e si infila nel calcio
  if(t>900&&t<3300){
   const q=fascia01(t,900,3300),r=tra(12,96,Math.sin(q*Math.PI)**.7),a=-2.4+q*13,cx=tra(x+34-v*14,bx-v*10,fascia01(q,.05,.8)),cy=tra(y+40,by-4,fascia01(q,.05,.8)),px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r*.62,k=q>.8?1-(q-.8)*3:min(1,q*6);
   una('piuma',true)&&suono('ascesa',.45);
   (p.scia??=[]).push([px,py]);if(p.scia.length>26)p.scia.shift();
   ctx.save();ctx.globalCompositeOperation='lighter';p.scia.forEach(([X,Y],i)=>{ctx.globalAlpha=.6*i/26;ctx.fillStyle=i%3?'#ffd84a':'#fff6d0';const l=2+i/5;ctx.fillRect(int(X-l/2+3*Math.sin(i*5)),int(Y-l/2),int(l),int(l))});ctx.globalAlpha=1;alone(ctx,px,py,58,'255,224,110',.8);ctx.restore();
   ctx.save();ctx.translate(px,py);ctx.rotate(a*.5);ctx.scale(k,k);ctx.drawImage(g.tesoro10_image.img,-32,-32,64,64);ctx.restore()
  }
  if(una('scatta',t>3300)){suono('legno_incastro',.7);suono('sole',.7);suono('vittoria',.45);scuoti(g,9,420);schegge(g,bx,by-6,46,['#ffffff','#ffe45c','#ff9a2a'],9);if(!t11.vita){t11.vita=true;g.life=min(vitaPiena(g),g.life+50);g.vita=g.life}}
  if(acc&&t<3900){const q=(t-3300)/600;ctx.save();ctx.strokeStyle='#ffe9a0';ctx.globalAlpha=1-q;ctx.lineWidth=9*(1-q)+1;ctx.beginPath();ctx.arc(bx,by-6,30+300*q,0,7);ctx.stroke();ctx.restore();ctx.fillStyle='rgba(255,250,225,'+max(0,.75-q*1.4)+')';ctx.fillRect(0,0,800,600)}
  if(t>3700){const z=min(1,(t-3700)/180),s=scritta('THE SUN CROSSBOW',6,'#ffffff','#ffb21f'),w=s.width*(1.5-.5*z);ctx.globalAlpha=z*(1-fascia01(t,5700,6150));ctx.drawImage(s,int(400-w/2),110,w,s.height*(1.5-.5*z));
   if(t>4200){const q=scritta('TAP A: PISTOL     HOLD A: CROSSBOW',3);ctx.drawImage(q,int(400-q.width/2),180)}ctx.globalAlpha=1}
  disegnaSchegge(g);disegnaHud(g);applicaScossa(g);yield 1000/60
 }
 if(!t11.vita){t11.vita=true;g.life=min(vitaPiena(g),g.life+50);g.vita=g.life}
 g.balestra=true;g.inScena=false;g.barraLunga=g.score>=2000;g.is_jumping=false;g.jump_count=15;g.jonny_y=310;g.jonny_x=x;g.arco=null;clearKeys()
}
// --- I tre soli accesi: la sfera si alza, le nuvole diventano l'uccello del sole (storia.js), passa l'ombra, poi i titoli
function* finaleAlba(g,alba){
 const ctx=g.screen.ctx,da=alba.finale=due,x=int(g.jonny_x),v=x<640?1:-1,p={fatti:{}},una=(n,q)=>volta(p,n,q);
 g.inScena=true;clearKeys();g.bullets.length=0;suono('arrivo_luce',.6);
 while(due-da<DURATA_FINALE){
  let salta=false;for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  const t=due-da;if(salta&&t>900)break;
  quadroAlba(g,ctx);finaleUccello(ctx,t);
  if(una('su',t>500))suono('ascesa',.5);if(una('sole',t>2500)){suono('sole',.7);suono('vittoria',.5);scuoti(g,8,600);schegge(g,SFERA_A[0],SFERA_A[1]-46,60,['#ffffff','#ffe45c','#ff9a2a'],11)}
  if(una('trema',t>1100))scuoti(g,3,1400);
  const f=fascia01(t,1200,2600)*(1-.75*fascia01(t,2600,4200));ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,SFERA_A[0],SFERA_A[1]-46,700*f,'255,190,80',.55*f);ctx.restore();
  for(let i=0;i<26;i++){const u=(due/1000*(.07+.06*caso(i))+caso(i+5))%1;ctx.globalAlpha=f*Math.sin(u*Math.PI);ctx.fillStyle=i%3?'#ffe88a':'#ffffff';ctx.fillRect(int(caso(i+8)*800+20*Math.sin(u*9+i)),int(600-u*620),3+i%2,3+i%2)}ctx.globalAlpha=1;
  if(t<700)fotogramma('fermo',Math.floor(due/120)%8,ctx,x,310,v);else fotogramma('esulta',min(ANIM.serie.esulta[1]-1,int((t-700)/90)),ctx,x,310,v);
  if(t>=700)disegnaArcoSole(ctx,x+34+v*20,314,.42,v,{accesa:true});
  if(t>1500){const z=min(1,(t-1500)/200),s=scritta('THE THREE SUNS ARE AWAKE',5,'#ffffff','#ffb21f');ctx.globalAlpha=z*(1-fascia01(t,3500,4100));ctx.drawImage(s,int(400-s.width/2),104);ctx.globalAlpha=1}
  if(una('uccello',t>TEMPI_U.apre))suono('ascesa',.6);if(una('ali',t>TEMPI_U.aperto-500)){suono('arrivo_luce',.6);suono('sole',.6);scuoti(g,5,700)}
  if(OMBRA_FINALE&&una('ombra',t>TEMPI_U.ombra)){suono('ombra',.7);scuoti(g,4,2600)}
  ombraAlbatros(ctx,t);sagomaNave(ctx,t);
  if(OMBRA_FINALE&&una('nave',t>TEMPI_U.nave)){suono('ombra',.45);suono('terremoto',.3)}
  const n=fascia01(t,DURATA_FINALE-900,DURATA_FINALE-100);if(n>0){ctx.fillStyle='rgba(0,0,0,'+n+')';ctx.fillRect(0,0,800,600)}
  disegnaSchegge(g);applicaScossa(g);yield 1000/60
 }
 spostaTela(0,0)
}
