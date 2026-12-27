// Gioca da solo, dall'inizio alla fine. Lo usano journey.py e route.py; non fa parte del gioco.
// Come un giocatore ha solo i tasti e il puntatore: legge lo stato della partita ma non lo cambia.
// Se muore preme TRY AGAIN e riparte dall'ultimo checkpoint.
const bot={premuti:{},morti:{},n:0,ultimo:null};
function guida(){ // un fotogramma
 const g=game,vuole=new Set(),tocca=new Set(),b=bot;b.n++;
 const ogni=(n,k,r=0)=>{if(b.n%n===r)tocca.add(k)};
 const verso=(x,soglia=4)=>{if(g.jonny_x<x-soglia)vuole.add('ArrowRight');else if(g.jonny_x>x+soglia)vuole.add('ArrowLeft')};
 const aiuto={g,b,vuole,tocca,ogni,verso};
 if(g.fine){if(!b.fine){b.fine=true;const id=g.punto?.id??'0';b.morti[id]=(b.morti[id]??0)+1;b.memoria={}}ogni(40,'Enter')}
 else{
  b.fine=false;b.memoria??={};
  if(b.scena!==g.current_background){b.scena=g.current_background;b.memoria={}}
  if(g.officina)botOfficina(aiuto);else if(g.cantiere)botCantiere(aiuto);else if(g.torre)botTorre(aiuto);
  else if(g.passaggio)botPassaggio(aiuto);
  else if(g.volo?.karu)botKaru(aiuto);else if(g.volo)botVolo(aiuto);
  else{ogni(45,'Enter');botScene[g.current_background]?.(aiuto)}
 }
 // Un tasto toccato si preme per un fotogramma e poi si lascia.
 for(const k of tocca)if(b.premuti[k]&&!vuole.has(k))tocca.delete(k);else vuole.add(k);
 for(const k in b.premuti)if(!vuole.has(k)){input(k,false);delete b.premuti[k]}
 // Fra una scena e l'altra il gioco lascia tutti i tasti: chi li tiene premuti deve ripremerli.
 for(const k of vuole)if(!b.premuti[k]||!keys[k]&&b.n%10===0){input(k,true);b.premuti[k]=true}
}
function botPassaggio({g,b,ogni,vuole}){ // avanti; machete sulle piante, frusta o pistola sui ragni, un salto quando qualcosa ferma
 const s=g.passaggio,m=b.memoria,r=s.ragni.find(r=>['avviso','cala','pende'].includes(r.stato)&&abs(r.x-s.x-34)<200),d=r?r.x-s.x-34:0;
 if(r?.stato==='pende'){if(abs(d)<115)ogni(20,'KeyS');else ogni(20,'KeyA');return}
 if(r){if(abs(d)<80)vuole.add('ArrowLeft');return}
 vuole.add('ArrowRight');
 if(cespuglioVicino(g))ogni(20,'KeyS');else if(s.x===m.x&&++m.fermo>4){ogni(8,'Space')}
 if(s.x!==m.x)m.fermo=0;m.x=s.x;
 if(s.botti.some(t=>!t.rotta&&t.x-s.x>0&&t.x-s.x<130))ogni(3,'Space')
}
function gioca(n,basta){ // al massimo n fotogrammi, finche' basta() non e' vero
 let i=0;const ferma=paused;paused=false; // in pausa i tasti non contano
 try{for(;i<n&&playing&&!basta?.();i++){guida();now=due;step()}}finally{paused=ferma}
 return i
}
const avanti=({vuole})=>vuole.add('ArrowRight');
const botScene={
 0({g,ogni,vuole}){
  vuole.add('ArrowRight');ogni(26,'KeyA');ogni(34,'KeyS',9);
  const d=g.snake.x-g.jonny_x;if(g.snake_alive&&d>0&&d<120)ogni(2,'Space')
 },
 1({ogni,vuole}){vuole.add('ArrowRight');ogni(26,'KeyA');ogni(24,'KeyS',9)},
 2({g,ogni,vuole}){ // l'agguato: ci si sposta dalla linea di mira, ci si gira verso chi si sporge e si spara; poi la porta
  const j=g.sentiero,a=g.agguato;if(!j||!a)return;
  if(!a.vinto){
   const s=a.soldati.find(s=>s.vita>0&&s.fuoriU>.5&&s.coppia===a.coppia),palla=a.pallottole.some(b=>abs(b.x-j.x)<70&&(j.x-b.x)*b.vx>0&&abs(b.p-j.p)<20);
   if(palla)vuole.add('Space');
   const meta=a.coppia?430:558;if(j.p>meta+8)vuole.add('ArrowUp');else if(j.p<meta-8)vuole.add('ArrowDown');
   if(s){if((s.fuori-j.x)*j.verso<0||j.vista!=='lato')vuole.add(s.fuori<j.x?'ArrowLeft':'ArrowRight');ogni(16,'KeyA')}
   return
  }
  const d=j.x-PORTA.x;vuole.add('ArrowUp');if(abs(d)>20)vuole.add(d>0?'ArrowLeft':'ArrowRight')
 },
 3({g,ogni,vuole,verso,tocca}){ // il soldato di fronte, i due sul soppalco, poi il quadro, le gemme e il ladro della mappa
  const c=g.covo;if(!c||furtoInCorso(g))return;
  const arriva=c.pallottole.some(b=>{const d=g.jonny_x+36-b.x;return d*b.vx>0&&abs(d)<90&&(b.vy||abs(b.y-g.jonny_y-50)<50)});
  if(c.soldati[0].vita>0){if(g.jonny_x<230)vuole.add('ArrowRight');if(arriva)vuole.add('Space');ogni(22,'KeyA');return}
  const presi=g.treasures1.filter(t=>!t.collected),su=c.soldati.slice(1).filter(s=>s.vita>0);
  if(!presi.length&&c.furto?.finito){if(sulSoppalco(g)){verso(SCALA_X);if(abs(g.jonny_x-SCALA_X)<8)vuole.add('ArrowDown')}else if(g.jonny_y<395)vuole.add('ArrowDown');else vuole.add('ArrowRight');return}
  if(!sulSoppalco(g)){if(abs(g.jonny_x-SCALA_X)>6)verso(SCALA_X);else vuole.add('ArrowUp')}
  else if(su.length){if(g.animazione?.verso>0)vuole.add('ArrowLeft');if(arriva)vuole.add('Space');ogni(18,'KeyA')}
  else if(!g.quadro){verso(645);if(abs(g.jonny_x-645)<10)ogni(30,'KeyS')}
  else if(gemmeGiu(g)&&presi.length)verso(presi.sort((a,b)=>b.x-a.x)[0].x)
 },
 4({g,ogni,vuole}){
  const d=g.duello_indiano1,x=g.jonny_x;
  if(!d.alive){vuole.add('ArrowRight');return}
  if(abs(d.x-x)<190&&(d.x-x)*d.direction<0)vuole.add('Space');
  if(g.is_jumping)vuole.add(d.direction<0?'ArrowRight':'ArrowLeft');
  else if((d.x-x)*(g.animazione?.verso??1)<0&&abs(d.x-x)>150)vuole.add(d.x>x?'ArrowRight':'ArrowLeft');
  ogni(20,'KeyA')
 },
 5({g,ogni,vuole,verso}){
  const d=g.golem_data;
  if(!g.treasures2[0].collected){verso(200);return}
  if(!d.alive){vuole.add('ArrowRight');return}
  const dx=d.x+100-(g.jonny_x+40),t=due-d.da,o=g.terra,verso1=dx>0?'ArrowRight':'ArrowLeft',via=dx>0?'ArrowLeft':'ArrowRight';
  const guarda=()=>{if(dx*(g.animazione?.verso??1)<0)vuole.add(verso1)},scoperto=golemScoperto(d);
  // Salta il pugno, l'onda che arriva e la carica; si sposta da sotto i massi.
  if(d.mossa==='pugno'&&t>COLPO-260&&!d.battuto&&abs(dx)<190)vuole.add('Space');
  if(o&&!o.preso&&due-o.da<ONDA){const q=abs(g.jonny_x+35-o.x)-(due-o.da)*.72;if(q>0&&q<150)vuole.add('Space')}
  if(d.mossa==='carica'){if(dx*d.verso<0&&abs(dx)<190)vuole.add('Space');if(g.is_jumping)vuole.add(d.verso<0?'ArrowRight':'ArrowLeft');return}
  if(d.mossa==='punta'){guarda();return}
  const m=d.massi?.find(m=>m.da!=null);
  if(m&&abs(m.x1-g.jonny_x-35)<60){vuole.add(m.x1<g.jonny_x+35&&g.jonny_x<660||g.jonny_x<60?'ArrowRight':'ArrowLeft');return}
  const f=d.fiori?.find(f=>due-f.da>700);
  if(f&&g.life<90&&d.mossa!=='pugno'){verso(f.x-35);return}
  if(d.stadio>1&&!scoperto){if(d.stadio===2&&d.mossa==='cammina'&&abs(dx)>170)vuole.add(verso1);else guarda();return}
  if(abs(dx)>150)vuole.add(verso1);else if(abs(dx)<70&&d.stadio===1&&g.jonny_x>30&&g.jonny_x<690)vuole.add(via);else guarda();
  if(abs(dx)<175&&!bot.senzaFrusta)ogni(30,'KeyS');else ogni(20,'KeyA');return
 },
 6({g,verso,vuole}){verso(550);if(g.jonny_x>=546)vuole.add('Space')},
 7({g,ogni,vuole,verso,b}){
  if(g.fuga){ // due tocchi a destra e si corre
   const f=b.memoria.corre=(b.memoria.corre??0)+1;if(f<4||f>8)vuole.add('ArrowRight');return
  }
  const vivi=(g.pipistrelli??[]).filter(p=>p.alive&&p.stato!=='dorme');
  if(vivi.length||(g.pipistrelli??[]).some(p=>p.alive)){
   const p=vivi.sort((a,b)=>Math.hypot(a.x-g.jonny_x,a.y-g.jonny_y)-Math.hypot(b.x-g.jonny_x,b.y-g.jonny_y))[0];
   if(p){const dx=p.x+40-g.jonny_x-34;if(dx*(g.animazione?.verso??1)<0)vuole.add(dx>0?'ArrowRight':'ArrowLeft');if(abs(dx)<170)ogni(24,'KeyS');else ogni(18,'KeyA')}
   else if(g.jonny_x<250)vuole.add('ArrowRight');
   return
  }
  verso(380);if(abs(g.jonny_x-380)<8)vuole.add('Space')
 },
 8({g,vuole,verso,ogni}){
  const e=g.enigma;if(!e)return;
  const freccia=(e.frecce??[]).find(f=>abs(f.x-g.jonny_x-34)<60);
  if(freccia&&!g.is_jumping){verso(freccia.x>g.jonny_x+34?g.jonny_x-80:g.jonny_x+80);return}
  if(e.parola===PAROLA){verso(PORTA_X-34);return}
  const t=e.tessere.find(t=>t.l===PAROLA[e.parola.length]);if(!t||g.is_jumping)return;
  const [x]=[CASE_X[t.posto]];verso(x-34,3);if(abs(g.jonny_x+34-x)<5&&t.stato==='vola'&&e.libero!==false)vuole.add('Space')
 },
 9({g,verso,ogni}){verso(330);if(g.jonny_x>300)ogni(40,'KeyS')},
 10({g,ogni,vuole,b}){
  const p=g.ponte;
  if(p){
   if(p.fase==='lastre'){if(due-p.da>900)vuole.add('Space');return}
   vuole.add('ArrowRight');
   const c=g.jonny_x+34,qui=sopraPonte(c);if(qui&&!p.volo&&qui[1]-c<14)vuole.add('Space');
   const m=p.bombe.find(q=>due-q.da>500&&q.x-c>-30&&q.x-c<130);if(m&&qui&&!p.volo&&p.piedi>=PONTE_Y&&m.x-c>60)vuole.delete('ArrowRight');
   return
  }
  const d=g.duskar;if(!d||d.stato==='morte')return;
  const dx=d.x-g.jonny_x-34;
  if(d.stato==='carica'&&abs(dx)<190||d.vampe?.some(v=>abs(v.x-g.jonny_x-34)<60))vuole.add('Space');
  else if(d.stato==='pugno'&&abs(dx)<215)vuole.add(dx>0?'ArrowLeft':'ArrowRight');
  const verso=x=>{const q=x-g.jonny_x-34;if(abs(q)>12)vuole.add(q>0?'ArrowRight':'ArrowLeft')},guarda=dx*(g.animazione?.verso??1)>0;
  if(d.massi?.some(m=>m.vx*(g.jonny_x+34-m.x)>0&&abs(m.x-g.jonny_x-34)<125&&m.y>380))vuole.add('Space');
  if(d.stato==='ansima'||d.stato==='emerge'){ // si avvicina girando la pietra, e la lascia quando e' carica
   if(abs(dx)>150)verso(d.x);else if(!guarda)vuole.add(dx>0?'ArrowRight':'ArrowLeft');
   if(d.stato==='ansima'&&!(g.frusta?.gira!=null&&due-g.frusta.gira>=GIRA_PIENA+40&&abs(dx)<190))vuole.add('KeyS');return
  }
  if(d.stato==='scoperto'){if(abs(dx)>260)verso(d.x);else if(!guarda)vuole.add(dx>0?'ArrowRight':'ArrowLeft');ogni(20,'KeyA');return}
  if(d.stato==='cuore'){if(abs(dx)>220)verso(d.x);else ogni(40,'KeyS');return}
  if(['cammina','pugno'].includes(d.stato)){
   if(abs(dx)<240&&g.jonny_x>25&&g.jonny_x<690)vuole.add(dx>0?'ArrowLeft':'ArrowRight');
   else if(dx*(g.animazione?.verso??1)<0)vuole.add(dx>0?'ArrowRight':'ArrowLeft');
   ogni(20,'KeyA')
  }
 },
 11({g,verso,vuole}){
  const c=g.tempioSole;if(!c)return;
  if(!c.r){verso(500);return}
  const [x]=reliquiaPos(c.r);verso(x-34);if(due-c.r.da>2900&&abs(g.jonny_x+34-x)<20)vuole.add('Space')
 },
 12:avanti,
 13({g,verso,vuole,b}){
  const m=LISTA_CANOA.filter(n=>!g.canoa?.presi.includes(n)).sort((a,b)=>POSTI_CANOA[a][0]-POSTI_CANOA[b][0])[0];
  if(!m){vuole.add('ArrowRight');return}
  const [x,y]=POSTI_CANOA[m];
  const pesce=(g.piranha??[]).find(p=>abs(p.x-g.jonny_x-34)<75&&(p.stato==='su'||due-p.da>-500));
  if(pesce&&!g.is_jumping){vuole.add(pesce.x>g.jonny_x+34?'ArrowLeft':'ArrowRight');return}
  const davanti=(g.piranha??[]).find(p=>(p.x-g.jonny_x-34)*(x-g.jonny_x-34)>0&&abs(p.x-g.jonny_x-34)<115&&(p.stato==='su'||due-p.da>-700));
  if(davanti&&!g.is_jumping)return;
  verso(x-34);if(y<300&&abs(g.jonny_x+34-x)<14)vuole.add('Space')
 },
 14({g,vuole,ogni}){
  if(g.is_on_canoa){ogni(30,'Space');vuole.add('ArrowRight');return}
  vuole.add('ArrowRight');if(!g.canoa?.riparata&&g.jonny_x>330)ogni(20,'KeyS')
 },
 15({g,vuole,tocca}){
  const f=g.fiume;if(!f)return;
  if(f.finito){vuole.add('ArrowRight');return}
  const x=g.jonny_x+34,p=(f.piranha??[]).find(p=>p.stato==='salta'&&p.u>.05&&p.u<.7),r=(f.rami??[]).find(r=>r.y>210);
  if(p&&p.u>.2&&p.u<.6&&abs(p.x-x)<95&&due-f.colpo>430&&!f.para)tocca.add('KeyS');
  else if(p||r)vuole.add('KeyA')
 },
 16({g,vuole,tocca}){
  const f=g.fiume,c=f?.croc;if(!f)return;
  if(f.finito){vuole.add('ArrowRight');return}
  if(c?.stato==='esce'){const t=due-c.da;if(t>250&&c.attacchi>1&&due-f.colpo>430)tocca.add('KeyS');else if(t>200&&t<900&&c.attacchi<2)vuole.add('KeyA')}
 },
 17({g,vuole,verso,tocca,ogni,b}){
  const d=g.guerriero;if(!d)return;
  if(!g.scena_mostrata){verso(340);return}
  if(d.vinto){verso(400);ogni(20,'KeyS');return} // il deltaplano caduto sul ponte
  if(d.vittoria)return;
  const x=g.jonny_x+34;
  if(d.stato==='picchiata'&&abs(d.x-x)<(d.furia?250:215)&&(d.x-x)*d.dir<0)vuole.add('Space');
  if(d.stato==='mira'&&due-d.statoDa>(d.furia?560:800)||d.stato==='tuffo')vuole.add(d.mira>400?'ArrowLeft':'ArrowRight');
  else if(d.stato==='piantato'){
   const l=d.x-x;
   if(abs(l)<70)vuole.add(l>0?'ArrowLeft':'ArrowRight');
   else if(l>0!==g.animazione.verso>0)vuole.add(l>0?'ArrowRight':'ArrowLeft');
   else if(b.n%8===0)tocca.add('KeyA')
  }else if(d.stato==='bufera'){if(ventata>.05&&x>320)vuole.add('ArrowLeft')}
  else if(d.stato==='giro')verso(371,25)
 },
 23({g,vuole,verso,b}){
  const a=g.alba,m=g.arco;
  if(!g.balestra){vuole.add('ArrowRight');return}
  if(a?.finale)return;
  const spenti=a?.soli.filter(s=>s.acceso==null)??[];
  if(!spenti.length){vuole.add('ArrowRight');return}
  // Tiene premuto A finche' la corda e' tesa e la mira e' ferma, poi lascia.
  if(m?.tesa!=null&&(due-m.tesa)/TESA_MS>1.8)return;
  if(due-(m?.scocca??-1e9)<700)return;
  vuole.add('KeyA')
 }
};

// ---- Officina della canoa: assi, corda, resina, pagaia ---------------------------------------
const mano=(x,y,giu)=>{const p=puntatore;p.premuto=giu&&!p.giu;p.lasciato=!giu&&p.giu;p.mosso=true;p.x=x;p.y=y;p.giu=giu};
function botCantiere({g,b,ogni,tocca}){
 const c=g.cantiere,m=b.memoria,verso=(x,y,giu,passo=16)=>{const dx=x-puntatore.x,dy=y-puntatore.y,d=Math.hypot(dx,dy);if(d<=passo){mano(x,y,giu);return true}mano(puntatore.x+dx/d*passo,puntatore.y+dy/d*passo,giu);return false};
 if(c.uscita){if(puntatore.giu)mano(puntatore.x,puntatore.y,false);ogni(60,'Enter');return}
 if(c.pausa)return;
 if(c.fase===0){
  const f=c.falle.find(f=>!f.chiusa);if(!f)return;
  const a=c.assi.find(a=>a.f===f.f),x=SCAFO[0]+f.x,y=SCAFO[1]+f.y;
  if(Math.hypot(a.x-x,a.y-y)>3){ // si prende e si porta sulla falla
   if(!c.presa){if(verso(a.x,a.y,false)&&b.n%6===0)mano(a.x,a.y,true)}
   else if(verso(x-c.presa.dx,y-c.presa.dy,true))mano(puntatore.x,puntatore.y,false)
  }else if(puntatore.giu)mano(x,y,false);
  else if(a.a!==f.a){verso(x,y,false);ogni(12,'KeyA')}
  else ogni(12,'KeyS')
 }else if(c.fase===1){
  const p=c.pioli[c.legati];if(p)verso(SCAFO[0]+p[0],SCAFO[1]+p[1],true)
 }else if(c.fase===2){
  const q=c.buchi.find(q=>!q.fatto);if(q)verso(SCAFO[0]+q.x,SCAFO[1]+q.y,true)
 }else if(!c.pagaia.messa){
  if(pagaiaPronta(c)&&!c.presa){if(puntatore.giu)mano(puntatore.x,puntatore.y,false);ogni(12,'KeyS')}
  else if(!c.presa){if(verso(c.pagaia.x,c.pagaia.y,false)&&b.n%6===0)mano(c.pagaia.x,c.pagaia.y,true)}
  else if(verso(...SCAFO,true))mano(...SCAFO,false)
 }
}

// ---- Officina del deltaplano: pesi in equilibrio, poi il motore ---------------------------------
function risolviAla(o){ // la combinazione con meno pezzi che tiene l'ala dritta
 let migliore=null;const n=o.pezzi.length,posti=Array(6).fill(-1);
 const vai=(h,torce,peso,k,usati)=>{
  if(h===6){if(torce===0&&k>=4&&peso<8&&(!migliore||k<migliore.k))migliore={k,posti:[...posti]};return}
  posti[h]=-1;vai(h+1,torce,peso,k,usati);
  for(let i=0;i<n;i++)if(!(usati>>i&1)){posti[h]=i;vai(h+1,torce+o.pezzi[i].peso*(h<3?-1:1)*(h%3+1),peso+o.pezzi[i].peso,k+1,usati|1<<i)}
  posti[h]=-1
 };
 vai(0,o.rotta,0,0,0);return migliore
}
function botOfficina({g,b,ogni,tocca}){
 const o=g.officina,m=b.memoria;
 if(o.uscita){if(puntatore.giu)mano(puntatore.x,puntatore.y,false);ogni(60,'Enter');return}
 if(o.fase===2){if(!o.strappo&&due-o.faseDa>900&&due-o.agoDa>500&&abs(agoO(o)-o.zona)<.03)tocca.add('KeyS');return}
 if(o.fase!==0)return;
 m.piano??=risolviAla(o);if(!m.piano)return;
 const h=m.piano.posti.findIndex((i,h)=>i>=0&&o.pezzi[i].dove!==h);
 if(h<0){if(puntatore.giu)mano(puntatore.x,puntatore.y,false);else if(o.tasto&&!o.presa)ogni(12,'KeyS');return}
 const q=o.pezzi[m.piano.posti[h]],[gx,gy]=gancio(o,h),[x,y]=o.presa?[gx,gy+12+ALIANTE[q.nome][3]/2]:centroPezzo(o,q);
 const dx=x-puntatore.x,dy=y-puntatore.y,d=Math.hypot(dx,dy);
 if(d>10)mano(puntatore.x+dx/d*min(d,16),puntatore.y+dy/d*min(d,16),puntatore.giu);
 else if(o.presa)mano(puntatore.x,puntatore.y,false);
 else if(due-(m.presa??0)>250){m.presa=due;mano(puntatore.x,puntatore.y,true)}
}

// ---- La torre: per ogni ripiano, un anello da agganciare o un salto ----------------------------
const STRADA_TORRE={0:['a',0],1:['s',2],2:['a',1],3:['a',2],4:['s',5],5:['s',6],6:['a',3],7:['s',8],8:['a',4],9:['a',5],10:['s',9],11:['s',12],12:['a',6],13:['a',7],14:['s',15],15:['s',16],16:['a',8],17:['a',9],18:['a',10],19:['x']};
function botTorre({g,b,vuole,ogni}){
 const d=g.torre,m=b.memoria;
 if(d.gemma)m.gemma=true;
 if(d.volo||d.torna)return;
 if(d.su!=null)m.ripiano=d.su;
 const s=m.ripiano??0,[come,n]=s===9&&!m.gemma?['s',10]:STRADA_TORRE[s],va=q=>vuole.add(q?'ArrowRight':'ArrowLeft');
 if(come==='x'){va(true);return}
 const q=RIPIANI[s],ramo=d.rami.find(r=>due>r.da&&!r.fine&&abs(r.x-d.x)<60);
 if(come==='a'){
  const [x]=anelloOra(ANELLI[n]);let meta=max(q[0]+14,min(q[1]-14,x));
  if(ramo&&!q[3])meta=ramo.x+(ramo.x<(q[0]+q[1])/2?80:-80);
  if(abs(meta-d.x)>5)va(meta>d.x);
  if(d.su!=null&&anelloVicino(d)===ANELLI[n]&&abs(x-d.x)<160)ogni(2,'KeyS')
 }else{
  const r=RIPIANI[n],dir=r[0]>q[0]?1:-1,orlo=dir>0?q[1]-4:q[0]+4,meta=(r[0]+r[1])/2;
  if(d.su!=null){va(dir>0);if((d.x-orlo)*dir>=-2)ogni(2,'Space')}
  else if(abs(meta-d.x)>5)va(meta>d.x)
 }
}

// ---- In volo ---------------------------------------------------------------------------------
function botVolo({g,b,vuole,tocca}){
 const v=g.volo,m=b.memoria;if(v.entra||v.fine)return;
 const [cx,cy]=centroV(v);let ty=240,tx=130;
 const n=v.nemici.filter(n=>n.x>v.x+150&&n.x<800&&n.stato!=='fulminato'&&n.stato!=='preso'&&!n.nascosto).sort((a,b)=>a.x-b.x)[0];
 if(v.piumaSacra){ty=v.piumaSacra.y;tx=v.piumaSacra.x-90}else if(n)ty=n.y;
 const nube=v.nubi.find(c=>c.x>cx-60&&c.x<800);
 if(nube&&v.nemici.some(m=>m.x>nube.x+40&&m.x<860&&abs(m.y-nube.y)<90)&&nube.x>cx+190)ty=nube.y;
 for(const c of v.nubi)if(abs(c.x-cx)<190&&cy>c.y-90)ty=c.y-140<60?c.y+150:c.y-140;
 if(v.tana?.k>1)ty=v.tana.y;
 for(const f of v.folgori)if(due-f.da>0&&abs(f.x-cx)<80)tx=f.x<cx?f.x+70:f.x-170;
 const pericolo=v.sfere.some(s=>Math.hypot(s.x-cx,s.y-cy)<105)||corviPresi(v)>0||v.folgori.some(f=>{const t=due-f.da;return t>820&&t<950&&abs(f.x-cx)<50})||v.nemici.some(m=>m.stato==='carica'&&m.x-cx<230&&m.x>cx&&abs(m.my-cy)<90||m.stato==='picchia'&&Math.hypot(m.x-cx,m.y-cy)<150);
 if(pericolo&&due-v.giroDa>950)tocca.add('KeyS');
 for(const m of v.nemici)if(m.stato==='punto'&&due-m.da>720)ty=m.my>260?m.my-150:m.my+150;
 if(ty>cy+7)vuole.add('ArrowDown');else if(ty<cy-7)vuole.add('ArrowUp');
 if(tx>v.x+12)vuole.add('ArrowRight');else if(tx<v.x-12)vuole.add('ArrowLeft');
 if(n&&abs(n.y-cy-20)<60||nube||v.tana){ // colpi rapidi, e ogni tanto quello tenuto
  if(v.frecce>4&&Math.floor(due/2500)%2){m.tenuto??=due;if(due-m.tenuto>620)m.tenuto=null;else vuole.add('KeyA')}
  else{m.tenuto=null;if(b.n%14===0)tocca.add('KeyA')}
 }else m.tenuto=null
}
function botKaru({g,b,vuole,tocca,ogni}){
 const v=g.volo,k=v.karu,s=k.s,p=k.fin,[cx,cy]=centroV(v);
 const muovi=y=>{y=max(60,min(500,y));if(cy>y+8)vuole.add('ArrowUp');else if(cy<y-8)vuole.add('ArrowDown')};
 if(k.fase==='finale'&&p){
  if(['rotto','salto','aggancio'].includes(p.tappa)){ogni(20,'Space');ogni(20,'KeyS',10)}
  else if(p.tappa==='corsa'){
   if(!p.volo&&p.ostacoli.some(q=>q.tipo==='cresta'&&!q.via&&q.w-p.cam>-20&&q.w-p.cam<115))tocca.add('Space');
   if(p.frecce.some(q=>q.x>p.x&&q.x<p.x+130&&!q.alta))tocca.add('KeyS')
  }else if(p.tappa==='faccia'&&b.n%200<150)vuole.add('KeyS');
  return
 }
 ogni(24,'KeyA');
 if(k.fase==='isole'){const i=k.isole[k.su];if(i&&!k.salto)muovi(radiciK(i)[1]+10)}
 else if(k.fase==='serpente'&&s){
  let y;
  if(s.strada.buchi)y=s.strada.buchi.find(b=>b[0]+s.dx>cx-70)?.[1]??cy;
  else{const q=anelliS(s).filter(p=>p.x>cx-150&&p.x<cx+260).map(p=>p.y),h=s.strada[0][1];y=h>300?min(260,(q.length?Math.min(...q):h)-105):(q.length?Math.max(...q):h)+115}
  muovi(y)
 }else if(k.fase==='tempesta'){
  const n=v.nubi.filter(c=>c.x>cx+150&&c.x<560).sort((a,b)=>a.x-b.x)[0];let y=n?n.y-26:cy;
  if(['carica','scatta'].includes(k.mossa?.stato))y=k.mossa.my>280?k.mossa.my-140:k.mossa.my+140;
  muovi(y)
 }
}
