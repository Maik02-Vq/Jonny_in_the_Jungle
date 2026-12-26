'use strict';
// ---- La frusta che cresce ------------------------------------------------------
// g.pietra: 0 = solo cuoio, 1 = il cuore di pietra del Golem legato alla punta,
// 2 = la pietra accesa dalla brace di Duskar (disegnaPietra con 0 = la pietra ancora sciolta). S toccato frusta come sempre; S tenuto
// fa girare la pietra sopra la testa e, quando si lascia, la schianta a terra.
const GIRA_PIENA=620,GIRA_MIN=180,CADE_PIETRA=170,RESTA_PIETRA=400,SCHIANTO_MS=640,LUNGO_SCHIANTO=86;
const LACCIO=['#26120f','#8a4a24','#e0a060'];
const statoFrusta=g=>g.frusta??={giu:false,gira:null,schianto:null,fase:0,scia:[],onde:[],numeri:[],suolo:null,scena:null};

// --- Dove si puo' caricare: non dove S serve ad altro o Jonny non e' libero
function liberoFrusta(g){
 const id=g.current_background;
 if(id===23||id===SCENA_P2)return !g.inScena;
 return id<18&&![2,13,14,15,16].includes(id)&&!g.is_on_canoa&&!g.torre&&!g.arrivo&&!g.fuga&&!g.ponte&&g.casa?.piano!=='scala'
  &&g.enigma?.fase!=='sale'&&!g.trappola?.jonny&&!(id===9&&vicinoAlPadre(g))&&!g.guerriero?.caduta&&!g.guerriero?.vinto&&!jonnyInScena(g)&&!presentazione(g)
}
const caricabile=g=>!!g.pietra&&liberoFrusta(g);
const frustaOccupata=g=>!!g.frusta&&(g.frusta.gira!=null||!!g.frusta.schianto);
// Con la pietra, S tenuto non ripete il colpo: comincia a girare.
function puoFrustare(g){
 const f=statoFrusta(g);
 if(!caricabile(g))return true;
 if(f.giu||f.schianto)return false;
 return f.giu=true
}
function tastiFrusta(g){
 const f=statoFrusta(g),id=g.current_background,libero=caricabile(g);
 if(f.scena!==id){Object.assign(f,{scena:id,gira:null,schianto:null,suolo:null,scia:[],onde:[],numeri:[]});if(id!==17)g.arde=null}
 if(!g.is_jumping||f.suolo==null)f.suolo=g.is_jumping?(id===17?PIANO_G:id===23?402:id===SCENA_P2?terraP2(g,g.jonny_x+34):494):g.jonny_y+PIEDI;
 if(!libero||g.colpito&&due-g.colpito.da<COLPITO_MS){f.gira=null;if(!libero)f.schianto=null}
 const tiene=g.keys.KeyS;
 if(!tiene){
  if(f.gira!=null&&due-f.gira>=GIRA_MIN)lanciaPietra(g,f,fascia01(due-f.gira,0,GIRA_PIENA));
  f.giu=false;f.gira=null
 }else if(f.giu&&f.gira==null&&!f.schianto&&libero&&due-g.last_whip_time>=TEMPI_FRUSTA.at(-1)&&!(g.colpito&&due-g.colpito.da<COLPITO_MS)){f.gira=due;f.fase=0;f.piena=false;f.colpiti={quando:due,chi:new Set()}}
 if(f.schianto&&due-f.schianto.da>=SCHIANTO_MS)f.schianto=null;
 if(f.schianto&&!g.is_jumping)for(const k of['ArrowLeft','ArrowRight','Space'])delete g.keys[k] // pianta i piedi
}
function lanciaPietra(g,f,forza){
 const p=f.dove??[g.jonny_x+34,g.jonny_y-10];
 f.schianto={da:due,forza,verso:g.animazione?.verso??1,x0:p[0]-g.jonny_x,y0:p[1]-g.jonny_y,x:null};
 if(forza>=1&&!g.inScena)g.schiantoImparato=true;
 suono('fendente',.5);g.jonny_whip_sound.stop();g.jonny_whip_sound.play()
}

// --- La pietra: disegnata punto per punto, una volta sola
const pietre={};
function immaginePietra(livello){
 if(pietre[livello])return pietre[livello];
 const c=blank(28,26),x=c.getContext('2d'),tinte=livello>1?['#ffc45a','#ff8226','#dc3f18','#8a1f14','#3a0d12']:['#e4e0cc','#b9b39e','#8f8878','#5f584f','#3c3438'];
 const facce=[[-6,-6,0],[2,-8,.4],[8,-2,1.7],[-9,2,1.1],[-1,0,1.3],[5,6,2.8],[-4,8,2.3]]; // sfaccettature: centro e ombra
 const vene=[[-7,-3,-2,0],[-2,0,1,-5],[-2,0,2,4],[2,4,7,3],[2,4,0,8]];
 for(let j=0;j<26;j++)for(let i=0;i<28;i++){
  const a=i-13.5,b=j-12.5,g=Math.atan2(b,a),r=11.2+1.1*Math.sin(2*g+.6)+.8*Math.sin(5*g+2),d=Math.hypot(a,b);
  if(d>r)continue;
  let tinta;
  if(d>r-1.4)tinta='#1a0d14';
  else{
   const f=facce.reduce((p,q)=>Math.hypot(q[0]-a,q[1]-b)<Math.hypot(p[0]-a,p[1]-b)?q:p);
   tinta=tinte[max(0,min(4,Math.round(f[2]+(a+b*1.4)/16+.5*(caso(i*31+j*7)-.5))))];
   const v=min(...vene.map(([x0,y0,x1,y1])=>{const u=max(0,min(1,((a-x0)*(x1-x0)+(b-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)));return Math.hypot(a-x0-u*(x1-x0),b-y0-u*(y1-y0))}));
   if(v<.75)tinta=livello>1?'#fffbe0':'#ffc23c';else if(v<1.6)tinta=livello>1?'#ffb03a':'#a8641c'
  }
  if(livello&&abs(a+b*.35+5.5)<1.7&&d<r)tinta=abs(a+b*.35+5.5)<.8?LACCIO[2]:LACCIO[1]; // il cuoio che la lega
  x.fillStyle=tinta;x.fillRect(i,j,1,1)
 }
 return pietre[livello]=c
}
function disegnaPietra(ctx,x,y,a,livello,k=1){
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(livello>1){alone(ctx,x,y,42*k+4*Math.sin(due/50),'255,110,30',.75);alone(ctx,x,y,20*k,'255,220,120',.7)}
 else alone(ctx,x,y,24*k+2*Math.sin(due/160),'255,180,60',.35);
 ctx.restore();
 if(livello>1)fuochino(ctx,due,x,y+5,.52*k,3);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.rotate(a);ctx.scale(k,k);ctx.drawImage(immaginePietra(livello),-14,-13);ctx.restore()
}
// --- Scia: un soffio chiaro per la pietra, fiamme che salgono per la brace
function segnaScia(f,x,y,livello){
 const u=f.scia.at(-1);
 if(u&&due-u.da<60&&!u.fine){const n=max(1,min(8,Math.floor(Math.hypot(x-u.x,y-u.y)/9)));for(let i=1;i<n;i++)f.scia.push({x:tra(u.x,x,i/n),y:tra(u.y,y,i/n),da:tra(u.da,due,i/n),s:random.random()})}
 f.scia.push({x,y,da:due,s:random.random()});
 const vita=livello>1?430:130;f.scia=f.scia.filter(p=>due-p.da<vita).slice(-90)
}
function disegnaScia(f,ctx,livello){
 ctx.save();
 if(livello>1){
  ctx.globalCompositeOperation='lighter';f.scia.forEach((p,i)=>{const u=(due-p.da)/430;if(i%4===0&&u<.7)alone(ctx,p.x,p.y-10*u,24*(1-u),'255,90,20',.4*(1-u))});ctx.globalCompositeOperation='source-over';
  for(const p of f.scia)for(let j=0;j<2;j++){
  const u=(due-p.da)/430+j*.12,l=max(2,Math.round((1-u)*(4+6*p.s)-j));if(u>=1)continue;
  ctx.globalAlpha=1-u*.6;ctx.fillStyle=FUOCO[min(5,int(1+u*4+p.s-j*.4))];ctx.fillRect(int(p.x+(p.s-.5)*(j?-20:14)*u-l/2),int(p.y-32*u*(.5+p.s)+j*5-l/2),l,l)
 }}else for(const p of f.scia){
  const u=(due-p.da)/130;if(u>=1)continue;const l=Math.round(15*(1-u));
  ctx.globalAlpha=.2*(1-u);ctx.fillStyle='#fff0cf';ctx.fillRect(int(p.x-l/2),int(p.y-l/2),l,l)
 }
 ctx.restore()
}
// In punta alla frustata normale, in tutte le pose (PUNTE viene da animazioni.py).
function pietraInPunta(g,ctx,x,y,verso,serie,i){
 const f=statoFrusta(g),[px,py]=PUNTE[serie][i],X=x+34+verso*(px-34),Y=y+py;
 segnaScia(f,X,Y,g.pietra);disegnaScia(f,ctx,g.pietra);
 disegnaPietra(ctx,X,Y,verso*(due-g.last_whip_time)/90,g.pietra,.82)
}
// Vero se ha disegnato lui Jonny: pietra che gira sopra la testa o schianto.
function pietraInMano(g,ctx,x,y,verso,base,i){
 const f=g.frusta;
 if(!f||!g.pietra||!frustaOccupata(g))return false;
 const mano=(serie,n,v)=>{const [a,b]=MANI[serie][n];return[x+34+v*(a-34),y+b]};
 if(f.schianto){
  const s=f.schianto,t=due-s.da,v=s.verso,aria=base==='salto';
  const serie=aria?'salto_schianta':'schianta',n=aria?i:t<50?0:t<125?1:t<430?2:3,[mx,my]=mano(serie,n,v),ax=x+34+v*LUNGO_SCHIANTO,ay=f.suolo-9;
  let X,Y;
  if(t<CADE_PIETRA){const u=(t/CADE_PIETRA)**1.5,w=1-u;X=w*w*(x+s.x0)+2*w*u*(x+34+v*78)+u*u*ax;Y=w*w*(y+s.y0)+2*w*u*(y-74)+u*u*ay}
  else if(t<RESTA_PIETRA){X=s.x??ax;Y=ay}
  else{const u=dolce((t-RESTA_PIETRA)/(SCHIANTO_MS-RESTA_PIETRA));X=tra(s.x??ax,mx+v*6,u);Y=tra(ay,my+16,u)-34*Math.sin(u*Math.PI)}
  segnaScia(f,X,Y,g.pietra);disegnaScia(f,ctx,g.pietra);
  fotogramma(serie,n,ctx,x,y,v);
  lineaFrusta(ctx,mx,my,X,Y-(t<CADE_PIETRA?0:4),t<CADE_PIETRA?2:t<RESTA_PIETRA?5:9);
  disegnaPietra(ctx,X,Y,v*t/(t<CADE_PIETRA?40:400),g.pietra);
  f.dove=[X,Y];return true
 }
 const t=due-f.gira,u=fascia01(t,0,GIRA_PIENA),serie=base==='fermo'||base==='atterra'?'gira':base==='salto'?'salto_gira':'corsa_gira';
 const giro=Math.floor(f.fase/(Math.PI*2));f.fase+=(.011+.017*u)*1000/60;
 if(Math.floor(f.fase/(Math.PI*2))!==giro)suono('fendente',.12+.22*u);
 const n=serie==='gira'?Math.floor(f.fase/(Math.PI/2))%4:i,[mx,my]=mano(serie,n,verso),r=tra(30,72,u),s=Math.sin(f.fase),X=mx+verso*Math.cos(f.fase)*r,Y=my-6+s*r*.27,dietro=s<0;
 f.dove=[X,Y];segnaScia(f,X,Y,g.pietra);
 const tutto=()=>{lineaFrusta(ctx,mx,my,X,Y,3);disegnaPietra(ctx,X,Y,f.fase*1.3,g.pietra,.88+.14*s)};
 disegnaScia(f,ctx,g.pietra);
 if(u>.5){ // il cerchio d'aria che taglia
  ctx.save();ctx.globalAlpha=.32*(u-.5)*2;ctx.strokeStyle=g.pietra>1?'#ff9a3a':'#fff0cf';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(mx,my-6,r,r*.27,0,0,7);ctx.stroke();ctx.restore()
 }
 if(dietro)tutto();
 fotogramma(serie,n,ctx,x,y,verso);
 if(!dietro)tutto();
 if(u>=1){ // carica: brilla e mostra dove cadra'
  if(!f.piena){f.piena=due;suono('runa_1',.3)}
  const q=due-f.piena;
  if(q<260)stella(ctx,X,Y,int(22*(1-q/260))+3);
  ctx.save();ctx.globalAlpha=.55+.25*Math.sin(due/60);ctx.strokeStyle=g.pietra>1?'#ff7a2a':'#ffe45c';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x+34+verso*LUNGO_SCHIANTO,f.suolo-1,30,7,0,0,7);ctx.stroke();ctx.restore()
 }
 return true
}

// --- Colpi: la pietra che gira spazza chi vola sopra la testa, lo schianto colpisce tutt'intorno
function aggiornaFrusta(g){
 const f=statoFrusta(g),ctx=g.screen.ctx;
 if(f.gira!=null&&due-f.gira>150){
  if(due-f.colpiti.quando>320)f.colpiti={quando:due,chi:new Set()};
  colpisciConFrusta(g,pygame.Rect(g.jonny_x+34-74,g.jonny_y-26,148,50),f.colpiti.chi,null,g.animazione?.verso??1)
 }
 const s=f.schianto;
 if(s&&s.x==null&&due-s.da>=CADE_PIETRA){
  const x=s.x=max(20,min(780,g.jonny_x+34+s.verso*LUNGO_SCHIANTO)),largo=tra(90,132,s.forza);
  impattoPietra(g,f,x,s.forza);
  const d={};for(const k in DANNI.schianto)d[k]=Math.round(DANNI.schianto[k]*tra(.55,1,s.forza));
  colpisciConFrusta(g,pygame.Rect(x-largo,f.suolo-128,largo*2,138),new Set(),d,s.verso,x)
 }
 bruciatura(g);
 for(const o of f.onde)disegnaOndaPietra(ctx,o,due-o.da);
 f.onde=f.onde.filter(o=>due-o.da<1500);
 if(g.pietra&&!g.schiantoImparato&&(g.current_background===5&&!g.golem_data.alive||g.current_background===6)&&caricabile(g))consiglio(g,f.gira!=null?'NOW LET GO!':'HOLD S TO SPIN THE STONE')
}
function impattoPietra(g,f,x,forza){
 const fuoco=g.pietra>1;
 scuoti(g,5+8*forza,300+200*forza,true);suono('masso',.4+.3*forza);suono(fuoco?'duskar_pugno':'golem_passo',.5+.2*forza);
 f.onde.push({x,y:f.suolo,da:due,forza,fuoco,id:g.current_background,seme:int(due)%97});
 schegge(g,x,f.suolo-6,int(12+16*forza),[...TERRE(g.current_background),...(fuoco?['#ffe45c','#ff8a2a']:['#e4e0cc'])],4+3*forza)
}
const TERRE=id=>id===10?['#5a3a48','#3a1f30','#24101e']:id===17?['#e0ad6b','#b57a45','#6e4526']:id>=7&&id<=9?['#a08a78','#6b5a52','#3e3238']:['#c9a26a','#8a5a34','#5e3a26'];
function disegnaOndaPietra(ctx,o,t){
 const {x,y,forza,seme}=o,[chiaro,medio,scuro]=TERRE(o.id);
 ctx.save();
 for(let i=0;i<7;i++){ // crepe
  const a=i/7*Math.PI*2+caso(i+seme),l=(26+40*caso(i+seme+4))*forza*min(1,t/90);ctx.globalAlpha=1-fascia01(t,900,1450);ctx.strokeStyle=o.fuoco?(i%2?'#ff8a2a':'#5a1410'):'#1e1014';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(int(x+Math.cos(a+.3)*l*.55),int(y+Math.sin(a+.3)*l*.14));ctx.lineTo(int(x+Math.cos(a)*l),int(y+Math.sin(a)*l*.24));ctx.stroke()
 }
 ctx.globalAlpha=1;
 for(let i=0;i<10;i++){ // lastre che si alzano a onda, prima vicino e poi lontano
  const lato=i%2?1:-1,dist=22+(i>>1)*27,q=t-dist*1.15,vita=560;if(q<0||q>vita)continue;
  const alto=(46-dist*.2)*forza*(.75+.5*caso(i+seme))*min(1,q/60)*(1-fascia01(q,270,vita)),largo=9+4*caso(i+seme+2),px=x+lato*dist;
  for(let h=0;h<alto;h+=3){
   const w=largo*(1-h/alto*.85)+1,cx=px+lato*h*.38;
   ctx.fillStyle='#1a0d14';ctx.fillRect(int(cx-w-2),int(y-h-3),int(2*w+4),4);
   ctx.fillStyle=medio;ctx.fillRect(int(cx-w),int(y-h-2),int(2*w),3);
   ctx.fillStyle=chiaro;ctx.fillRect(int(cx-w),int(y-h-2),int(w*.7),3);
   ctx.fillStyle=scuro;ctx.fillRect(int(cx+w*.4),int(y-h-2),int(w*.6),3)
  }
 }
 if(t<380){ // cerchio d'urto raso terra
  const u=t/380,r=24+190*forza*(1-(1-u)**2);ctx.globalAlpha=(1-u)*.9;
  for(const [l,c] of[[9*(1-u)+2,o.fuoco?'#ff7a2a':'#d9b88a'],[4*(1-u)+1,'#fffbe0']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.ellipse(x,y-2,r,r*.15,0,0,7);ctx.stroke()}
 }
 if(t<110){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;alone(ctx,x,y-10,120*forza,o.fuoco?'255,150,50':'255,230,170',1-t/110);ctx.globalCompositeOperation='source-over'}
 if(t<800)for(let i=0;i<22;i++){ // polvere
  const u=min(1,t/(380+400*caso(i+seme))),v=i%2?1:-1,r=(5+8*caso(i+5))*(.6+.7*u),X=x+v*(12+(40+130*caso(i+9))*forza*(1-(1-u)**2)),Y=y-3-(6+34*caso(i+2))*u;
  ctx.globalAlpha=.7*(1-u);ctx.fillStyle=i%3?chiaro:'#efe0c4';for(let k=-r;k<r;k+=3){const l=Math.sqrt(r*r-k*k);ctx.fillRect(int((X-l)/3)*3,int((Y+k)/3)*3,int(2*l/3)*3+3,3)}
 }
 ctx.restore();
 if(o.fuoco)for(let i=-3;i<4;i++){ // il fuoco corre lungo la crepa
  const q=t-abs(i)*70,k=(1.5-abs(i)*.2)*forza*fascia01(q,0,110)*(1-fascia01(q,650,1250));if(k>.08)fuochino(ctx,due+i*90,x+i*34,y+2,k,i*7+30)
 }
}
// Numeri dei danni inflitti con la pietra: il colpo caricato si vede piu' grosso.
function numeroFrusta(g,x,y,danno,forte){const f=statoFrusta(g);f.numeri.push({x,y,danno,forte,da:due})}
function disegnaNumeriFrusta(g){
 const f=g.frusta,ctx=g.screen.ctx;if(!f?.numeri.length)return;
 f.numeri=f.numeri.filter(n=>due-n.da<800);
 for(const n of f.numeri){
  const t=due-n.da,s=scritta('-'+n.danno,n.forte?5:3,'#fffbe0',g.pietra>1?'#ff7a2a':'#ffc23c'),k=t<120?1.7-.7*t/120:1;
  ctx.globalAlpha=min(1,(800-t)/260);ctx.drawImage(s,int(n.x-s.width*k/2),int(n.y-44*(1-(1-t/800)**2)-s.height*k/2),int(s.width*k),int(s.height*k))
 }
 ctx.globalAlpha=1
}
// --- Brace: il guerriero alato resta acceso per qualche secondo (non puo' finirlo lei)
const ARDE_MS=2600,ARDE_OGNI=520;
function accendi(g){g.arde={fino:due+ARDE_MS,prossimo:g.arde&&due<g.arde.fino?g.arde.prossimo:due+ARDE_OGNI}}
function bruciatura(g){
 const a=g.arde;if(!a)return;
 if(due>=a.fino||!g.mostro_volante_attivo||g.mostro_volante_vita<=0){g.arde=null;return}
 if(due>=a.prossimo){a.prossimo+=ARDE_OGNI;if(g.guerriero?.stato!=='giro'&&g.mostro_volante_vita>1){g.mostro_volante_vita=max(1,g.mostro_volante_vita-1);a.tic=due}}
}
function disegnaArde(g,ctx,d){
 if(!g.arde||d.stato==='giro')return;
 const k=min(1,(g.arde.fino-due)/500),alto=d.stato==='picchiata'?-78:d.stato==='piantato'?-30:-60;
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,d.x,d.y+alto-30,95,'255,110,30',.45*k);ctx.restore();
 for(const [dx,dy,z] of[[-22,8,.9],[18,0,1],[-4,-46,.8]])fuochino(ctx,due+dx*9,d.x+dx,d.y+alto+dy,z*k,dx+40)
}

// ---- I due momenti in cui la frusta cresce -----------------------------------------
function fasciaTitolo(ctx,t,titolo,sotto,tinta){ // come il titolo della vittoria su Duskar
 const b=min(1,t/190);if(b<=0)return;
 const s1=scritta(titolo,6,'#fff3b0',tinta),k=(1+1.7*(1-b)**2)*min(1,740/s1.width);
 ctx.fillStyle='rgba(12,6,16,'+.6*b+')';ctx.fillRect(0,96,800,126);ctx.fillStyle='#c98a2e';ctx.fillRect(0,96,800,3);ctx.fillRect(0,219,800,3);
 ctx.globalAlpha=b;ctx.drawImage(s1,int(400-s1.width*k/2),int(143-s1.height*k/2),int(s1.width*k),int(s1.height*k));
 if(t>350){const s=scritta(sotto,3);ctx.globalAlpha=min(1,(t-350)/250);ctx.drawImage(s,int(400-s.width/2),180)}
 ctx.globalAlpha=1
}
function* scenaFrusta(g,durata,disegna){
 const da=due,f=statoFrusta(g),fatti={},una=(k,quando)=>quando&&!fatti[k]&&(fatti[k]=true);
 Object.assign(f,{gira:null,schianto:null,scia:[],onde:[],numeri:[],giu:false,suolo:494});
 g.is_jumping=false;g.jump_count=15;g.jonny_y=400;g.bullets.length=0;g.colpito=null;g.last_whip_time=0;g.scatto=null;g.inScena=true;
 for(let t=0;t<durata;t=due-da){
  let salta=false;for(const e of pygame.event.get())if(t>500&&e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  if(salta)break;
  g.keys={};disegnaSfondo(g);disegnaPaesaggio(g);
  disegna(t,una,f);
  disegnaSchegge(g);applicaScossa(g);
  yield 1000/60
 }
 Object.assign(f,{gira:null,schianto:null,scia:[],onde:[]});g.inScena=false;g.scossa=null;spostaTela(0,0);clearKeys();g.last_whip_time=0
}
const ondeFrusta=(ctx,f)=>{for(const o of f.onde)disegnaOndaPietra(ctx,o,due-o.da)};
// Schianto dimostrativo, con le stesse mosse del gioco.
function provaSchianto(g,ctx,t,da,una,f){
 if(una('gira',t>da)){f.gira=due;f.fase=0;f.piena=false}
 if(una('giu',t>da+1250)){f.gira=null;lanciaPietra(g,f,1)}
 if(una('urto',t>da+1250+CADE_PIETRA)){f.schianto.x=g.jonny_x+34+f.schianto.verso*LUNGO_SCHIANTO;impattoPietra(g,f,f.schianto.x,1)}
 if(f.schianto&&due-f.schianto.da>SCHIANTO_MS)f.schianto=null;
 ondeFrusta(ctx,f);disegnaJonny(g,int(g.jonny_x),400)
}
// Il cuore del Golem, strappato dalla frusta, rotola fuori dalle macerie; Jonny lo lega alla punta della frusta.
function* cuorePietra(g){
 const ctx=g.screen.ctx,cx=g.golem_data.pietra?.x??max(60,min(740,g.golem_data.x+100)),x=int(max(150,min(570,g.jonny_x)));let verso=cx<x+34?-1:1;
 const xj=g.jonny_x,arriva=x+34+verso*46;
 g.animazione&&(g.animazione.verso=verso);
 yield* scenaFrusta(g,6100,(t,una,f)=>{
  const luce=fascia01(t,2100,2500)*(1-fascia01(t,3500,3900)),jx=tra(xj,x,fascia01(t,300,1100));g.jonny_x=jx;
  if(una('esce',t>150)){suono('masso',.4);scuoti(g,3,200,true);schegge(g,cx,486,10,[...SASSI,...FOGLIAME],3)}
  if(t<2050){ // dove l'ha lasciata il Golem: rimbalza due volte e rotola fino ai piedi di Jonny
   const u=fascia01(t,150,1650),v=min(1,max(0,(t-150)/1500)),X=tra(cx,arriva,u),salto=v<.34?58*Math.sin(v/.34*Math.PI):v<.6?26*Math.sin((v-.34)/.26*Math.PI):0;
   if(una('tonfo1',v>.34)||una('tonfo2',v>.6)){suono('golem_passo',.4);scuoti(g,3,160,true);schegge(g,X,488,8,['#d9c49a','#b89b6c','#7fc742'],3)}
   if(abs(x-xj)>6&&t<1100)fotogramma('corsa',Math.floor(t/45)%12,ctx,int(jx),400,x>xj?1:-1);
   else if(t<1750)fotogramma('fermo',Math.floor(t/160)%8,ctx,int(jx),400,verso);
   else fotogramma('atterra',0,ctx,int(jx),400,verso);
   disegnaPietra(ctx,X,tra(484,470,fascia01(t,1800,2050))-salto,(X-cx)/13,0,1.15)
  }else if(t<3700){ // la alza in alto, e il cuoio le si avvolge attorno
   const u=fascia01(t,2050,2350),hx=x+34,hy=tra(462,366,u)-3*Math.sin(t/160),stringe=fascia01(t,2600,3350);
   if(una('presa',true))suono('reliquia_appare',.5);
   ctx.fillStyle='rgba(12,6,20,'+.42*luce+')';ctx.fillRect(0,0,800,600);raggiera(ctx,hx,hy,t,.16*luce,'#ffd070',16,26,560);
   fotogramma('esulta',2,ctx,x,400,verso);
   disegnaPietra(ctx,hx,hy,.1*Math.sin(t/300),t>3350?1:0,1.3);
   if(t>2600){ // spire che si stringono
    for(const [l,c] of[[5,LACCIO[0]],[3,LACCIO[1]],[1,LACCIO[2]]]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();for(let i=0;i<=60;i++){const v=i/60;if(v>min(1,(t-2600)/420))break;const a=v*13+t/170,r=tra(tra(52,17,stringe),13,v);ctx.lineTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r*.62)}ctx.stroke()}
    if(una('nodo',t>3350)){suono('corda',.7);suono('presa',.6);scuoti(g,4,160);schegge(g,hx,hy,16,LAMPO,3.4);g.pietra=1}
   }
  }else provaSchianto(g,ctx,t,3700,una,f);
  if(t>2300)fasciaTitolo(ctx,t-2300,'HEART OF STONE',t<3500?'TIED TO THE TIP OF YOUR WHIP':t<5150?'HOLD S TO SPIN IT':'LET GO TO SMASH THE GROUND','#ffb03a')
 });
 g.pietra=max(1,g.pietra||0)
}
// Le braci di Duskar volano nella pietra e la rendono incandescente.
function* braceDuskar(g){
 const ctx=g.screen.ctx,dx=max(90,min(710,g.duskar?.x??560)),x=int(max(130,min(600,g.jonny_x)));
 g.jonny_x=x;g.pietra=1;if(g.animazione)g.animazione.verso=dx<x+34?-1:1;
 yield* scenaFrusta(g,4900,(t,una,f)=>{
  if(una('via',true)){f.gira=due;f.fase=0;f.piena=due-1e4;suono('corsa_fuoco',.45)}
  const buio=fascia01(t,0,400)*(1-fascia01(t,2300,3000));
  ctx.fillStyle='rgba(14,2,12,'+.5*buio+')';ctx.fillRect(0,0,800,600);
  const resti=1-fascia01(t,900,1900);if(resti>.05)for(let i=-1;i<2;i++)fuochino(ctx,due+i*80,dx+i*34,TERRA_D,1.3*resti,i*9+20);
  if(una('accesa',t>1900)){g.pietra=2;f.scia=[];suono('duskar_emerge',.7);scuoti(g,8,500);const [X,Y]=f.dove;schegge(g,X,Y,34,['#fffbe0','#ffe45c','#ff8a2a','#ef3524'],6)}
  if(una('gira2',t>3100)){f.gira=null;lanciaPietra(g,f,1)}
  if(una('urto',t>3100+CADE_PIETRA)){f.schianto.x=g.jonny_x+34+f.schianto.verso*LUNGO_SCHIANTO;impattoPietra(g,f,f.schianto.x,1);suono('duskar_impatto',.5)}
  if(f.schianto&&due-f.schianto.da>SCHIANTO_MS)f.schianto=null;
  ondeFrusta(ctx,f);
  if(t>1900&&t<3000)raggiera(ctx,x+34,396,t,.14*(1-fascia01(t,2500,3000)),'#ff9a3a',16,60,620);
  disegnaJonny(g,x,400);
  if(t<2000)for(let i=0;i<64;i++){ // braci risucchiate a spirale
   const u=(t-250-900*caso(i))/(620+250*caso(i+5));if(u<0||u>1)continue;
   const [X,Y]=f.dove??[x+34,380],e=u*u,a=caso(i+9)*7+u*6,r=70*Math.sin(u*Math.PI)*caso(i+3),l=int(3+4*(1-u)+2*caso(i+1));
   ctx.fillStyle=FUOCO[int(caso(i+2)*4)];ctx.fillRect(int(tra(dx+(caso(i+7)-.5)*130,X,e)+Math.cos(a)*r),int(tra(TERRA_D-20*caso(i+4),Y,e)+Math.sin(a)*r-60*Math.sin(u*Math.PI)),l,l)
  }
  if(t>1900&&t<2150){ctx.fillStyle='rgba(255,220,150,'+.7*(1-(t-1900)/250)+')';ctx.fillRect(0,0,800,600)}
  if(t>2000)fasciaTitolo(ctx,t-2000,'DUSKAR\u2019S EMBER','YOUR WHIP NOW BURNS','#ff5a1a')
 });
 g.pietra=2
}
