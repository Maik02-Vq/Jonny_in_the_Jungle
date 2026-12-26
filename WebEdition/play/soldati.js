'use strict';
// ---- I soldati dal cappotto rosso -----------------------------------------------
// Scena 2: agguato ai lati del sentiero. Scena 3: uno di fronte e due sul soppalco.
// I disegni li crea soldati.py. Prima di ogni sparo c'e' un avviso: bagliore sulla canna e linea di mira.
const AVVISO_S=700,COLPO_S=240,PERNO_S=40;
const vitaSoldato=s=>s.vita>0;
function figuraSoldato(ctx,serie,i,x,y,verso=1,k=1){ // x,y = angolo dello sprite 80x100; k = scala attorno ai piedi
 const n=SOLDATI.serie[serie][0]+i,{w,h,ox,oy,colonne}=SOLDATI;
 ctx.save();ctx.imageSmoothingEnabled=k<1;ctx.imageSmoothingQuality='high';
 ctx.translate(x+PERNO_S,y+94);ctx.scale(verso*k,k);
 ctx.drawImage(images['soldati.png'].img,n%colonne*w,Math.floor(n/colonne)*h,w,h,-PERNO_S-ox,-94-oy,w,h);
 ctx.restore()
}
const boccaSoldato=(x,y,verso,k=1,giu=false)=>{const [a,b]=giu?SOLDATI.bocca_giu:SOLDATI.bocca;return[x+PERNO_S+verso*(a-PERNO_S)*k,y+94-(94-b)*k]};
const passoColpo=t=>t<70?0:t<140?1:2;
function bagliore(ctx,x,y,t,k=1){ // l'avviso: una stella che cresce sulla canna
 const u=min(1,t/AVVISO_S),r=(4+9*u)*k*(1+.25*Math.sin(t/38));
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,26*k*(.5+u),'255,90,50',.7);ctx.restore();
 stella(ctx,int(x),int(y),Math.round(r))
}
function lineaDiMira(ctx,x0,y0,x1,y1,t){ // tratti rossi che scorrono verso il bersaglio
 const l=Math.hypot(x1-x0,y1-y0),n=Math.floor(l/13);
 ctx.fillStyle='#ff4a30';ctx.globalAlpha=.35+.4*min(1,t/AVVISO_S);
 for(let i=0;i<n;i++){const u=(i+(t/90)%1)/n;ctx.fillRect(Math.round(tra(x0,x1,u))-2,Math.round(tra(y0,y1,u))-1,5,2)}
 ctx.globalAlpha=1
}
function ferisceJonny(g,vx){g.life-=10;g.colpoDa=vx>0?-1:1;return g.life<=0}
function pallottola(ctx,x,y,vx,vy=0,k=1){
 const l=Math.hypot(vx,vy)||1,a=vx/l,b=vy/l;
 for(const [d,r,t] of[[11,2,'rgba(255,120,40,.45)'],[6,3,'#ff9a2a'],[0,4,'#26122c'],[0,3,'#ffe45c'],[-1,1.5,'#ffffff']]){ctx.fillStyle=t;const q=r*k;ctx.fillRect(Math.round(x-a*d*k-q),Math.round(y-b*d*k-q),Math.ceil(q*2),Math.ceil(q*2))}
}

// ---- Scena 2: l'agguato ------------------------------------------------------------
// x,p = posto a terra (come Jonny, p = riga dei piedi); si sporgono da "dentro" a "fuori".
const RIPARI=[
 {lato:-1,p:556,fuori:306,dentro:306,giu:58,copre:[[283,533],[292,524],[338,524],[338,584],[333,592],[283,592]],coppia:0},
 {lato:1,p:556,fuori:548,dentro:556,giu:58,copre:[[488,532],[497,527],[499,540],[506,541],[513,528],[522,538],[531,524],[540,512],[549,505],[560,520],[566,508],[580,505],[592,515],[597,540],[585,560],[560,566],[545,572],[520,578],[495,570]],coppia:0},
 {lato:-1,p:426,fuori:174,dentro:122,giu:22,copre:[[63,413],[80,392],[100,370],[118,361],[127,361],[136,376],[147,394],[156,410],[163,427],[63,424]],coppia:1},
 {lato:1,p:426,fuori:574,dentro:626,giu:22,copre:[[582,421],[596,408],[606,386],[620,372],[634,362],[646,364],[654,384],[660,424],[582,428]],coppia:1}
];
const agguatoVinto=g=>!!g.agguato?.vinto;
function preparaAgguato(g){
 g.agguato={da:due,vinto:null,coppia:0,porta:0,fatti:{},pallottole:[],soldati:RIPARI.map((r,i)=>({...r,i,vita:1,stato:'nascosto',da:due,fuoriU:0,prossimo:0}))};
 g.agguato.soldati[0].prossimo=due+1000;g.agguato.soldati[1].prossimo=due+2700
}
function statoSoldato(s,stato){s.stato=stato;s.da=due}
function aggiornaAgguato(g){ // vero se Jonny muore
 if(!g.agguato)preparaAgguato(g);
 const a=g.agguato,ctx=g.screen.ctx,j=g.sentiero;
 disegnaPortaChiusa(ctx,a);
 if(!j)return false;
 const vivi=a.soldati.filter(s=>s.vita>0);
 if(!vivi.length&&!a.vinto){a.vinto=due;suono('quadro',.6)}
 if(a.coppia===0&&!vivi.some(s=>s.coppia===0)){ // battuti i primi, si sporgono quelli dietro i massi
  a.coppia=1;a.soldati[2].prossimo=due+900;a.soldati[3].prossimo=due+2100;suono('soldato_allarme',.4)
 }
 for(const s of a.soldati){
  const t=due-s.da,k=scalaSentiero(s.p);
  if(s.vita>0&&s.coppia===a.coppia&&!j.entra)switch(s.stato){
   case'nascosto':if(due>=s.prossimo){statoSoldato(s,'esce');suono(a.fatti['voce'+s.i]?'legno_gira':'soldato_allarme',.4);a.fatti['voce'+s.i]=true}break;
   case'esce':s.fuoriU=dolce(t/240);if(t>=240){s.fuoriU=1;statoSoldato(s,'mira');
    // mira dove sta Jonny adesso: chi si sposta o salta lo evita
    const [bx]=boccaSoldato(s.fuori-PERNO_S,0,-s.lato,k),dx=(j.x-bx)*-s.lato;s.pende=dx>24?max(-.8,min(.8,(j.p-s.p)/dx)):0}break;
   case'mira':if(t>=AVVISO_S){statoSoldato(s,'colpo');const [x]=boccaSoldato(s.fuori-PERNO_S,0,-s.lato,k);a.pallottole.push({x,p:s.p,vx:-s.lato*4.6*k,pende:s.pende});suono('soldato_sparo',.4)}break;
   case'colpo':if(t>=COLPO_S)statoSoldato(s,'resta');break;
   case'resta':if(t>=750)statoSoldato(s,'rientra');break;
   case'rientra':s.fuoriU=1-dolce(t/260);if(t>=260){s.fuoriU=0;statoSoldato(s,'nascosto');s.prossimo=due+(vivi.some(o=>o!==s&&o.coppia===s.coppia)?1500:850)}
  }
  // I colpi di Jonny: pistola di lato, frusta da vicino.
  if(s.vita>0&&s.fuoriU>.5){
   const vicino=abs(j.p-s.p)<(s.coppia?30:38);
   for(let i=g.bullets.length-1;i>=0;i--){const b=g.bullets[i];if(b.p!=null&&abs(b.p-s.p)<(s.coppia?30:38)&&abs(b.x-s.fuori)<20*k){g.bullets.splice(i,1);battiAgguato(g,s);break}}
   const f=due-g.last_whip_time;
   if(s.vita>0&&g.last_whip_time>0&&f>130&&f<330&&vicino&&(s.fuori-j.x)*j.verso>0&&abs(s.fuori-j.x)<118*k)battiAgguato(g,s)
  }
  disegnaAgguato(g,ctx,s,k)
 }
 let morto=false;
 a.pallottole=a.pallottole.filter(b=>{
  b.x+=b.vx;b.p+=abs(b.vx)*b.pende;
  if(b.x<-10||b.x>810||b.p>640||b.p<380)return false; // oltre la porta si perde tra le foglie
  if(!j.entra&&abs(b.x-j.x)<13&&abs(b.p-j.p)<13&&j.alto*scalaSentiero(j.p)*.55<34){morto=ferisceJonny(g,b.vx)||morto;return false}
  return true
 });
 const primo=a.soldati[0].vita>0&&a.soldati[1].vita>0;
 if(!a.vinto){
  const t=due-a.da;
  if(primo&&t>700&&t<5600)consiglio(g,'AMBUSH! MOVE OR JUMP TO DODGE');
  else if(primo&&t>=5600&&t<13000)consiglio(g,'TURN TO THEM AND SHOOT: A');
  else if(j.p<=416&&g.keys.ArrowUp)consiglio(g,'CLEAR THE PATH FIRST')
 }
 return morto
}
function battiAgguato(g,s){
 const k=scalaSentiero(s.p);s.vita=0;s.morto=due;g.score+=50;suono('soldato_morte',.5);
 schegge(g,s.fuori,s.p-48*k,12,['#ffffff','#ffe45c','#ff9a2a','#a03028'],3.4);scuoti(g,3,120)
}
const pezziRiparo=[];
function disegnaRiparo(ctx,s){ // il riparo davanti al soldato, ritagliato una volta dallo sfondo fermo
 const sfondo=sfondi[2];if(!sfondo)return;
 let c=pezziRiparo[s.i];
 if(!c||c.da!==sfondo){
  const xs=s.copre.map(q=>q[0]),ys=s.copre.map(q=>q[1]),x=min(...xs),y=min(...ys),t=blank(max(...xs)-x,max(...ys)-y),q=t.getContext('2d');
  q.beginPath();s.copre.forEach(([a,b],i)=>q[i?'lineTo':'moveTo'](a-x,b-y));q.closePath();q.clip();q.drawImage(sfondo.img,-x,-y);c=pezziRiparo[s.i]={t,x,y,da:sfondo}
 }
 ctx.drawImage(c.t,c.x,c.y)
}
function disegnaAgguato(g,ctx,s,k){
 const t=due-s.da,verso=-s.lato,morto=s.vita<=0,m=morto?due-s.morto:0;
 if(morto?m>1000:s.stato==='nascosto')return;
 const u=s.fuoriU,x=tra(s.dentro,s.fuori,u)-PERNO_S,y=s.p-94+s.giu*(1-u);
 ctx.save();ctx.beginPath();ctx.rect(0,0,800,s.p+2);ctx.clip(); // non spunta sotto il terreno
 if(!s.giu||u>.9){ctx.fillStyle='rgba(20,24,30,.3)';ctx.beginPath();ctx.ellipse(s.fuori,s.p-1,22*k,5*k,0,0,7);ctx.fill()}
 if(morto){
  const q=min(1,m/420);ctx.globalAlpha=m<650?1:max(0,1-(m-650)/350);
  ctx.translate(x+PERNO_S-verso*20*k*q,y+94-Math.sin(q*Math.PI)*16*k);ctx.rotate(-verso*q*q*1.4);
  lampeggia(ctx,m<90?1:0,()=>figuraSoldato(ctx,'colpito',0,-PERNO_S,-94,verso,k))
 }else{
  const f=Math.floor(due/260)%4;
  const [serie,i]=s.stato==='colpo'?['colpo',passoColpo(t)]:s.stato==='mira'?['mira',f>>1]:s.stato==='resta'?['ricarica',f]:['riposo',f];
  figuraSoldato(ctx,serie,i,x,y,verso,k)
 }
 ctx.restore();ctx.globalAlpha=1;
 disegnaRiparo(ctx,s);
 if(!morto&&s.stato==='mira'){
  const [bx,by]=boccaSoldato(x,y,verso,k),l=max(60,abs((g.sentiero?.x??400)-bx)+50),p1=s.p+l*s.pende;
  lineaDiMira(ctx,bx,by,bx+verso*l,p1-41*scalaSentiero(p1),t);bagliore(ctx,bx,by,t,k)
 }
}
const PORTA_S=[401,324,27,47];
function disegnaPortaChiusa(ctx,a){ // le assi chiudono la porta finche' il sentiero non e' libero
 const [x,y,w,h]=PORTA_S,u=a.vinto?dolce((due-a.vinto-150)/650):0;
 if(u>=1)return;
 const l=max(2,Math.round(w*(1-u*.9)));
 ctx.fillStyle='#26122c';ctx.fillRect(x,y,l,h);
 for(let i=0;i<4;i++){const q=l/4;ctx.fillStyle=['#8a5226','#7a4520','#935a2b','#6f3e1e'][i];ctx.fillRect(x+i*q+.5,y+1,max(1,q-1),h-1)}
 ctx.fillStyle='#4a2814';ctx.fillRect(x,y+9,l,4);ctx.fillRect(x,y+h-13,l,4);
 if(l>12){ctx.fillStyle='#e0a63a';ctx.fillRect(x+l-6,y+24,3,4)}
}

// ---- Scena 3: la capanna -------------------------------------------------------------
const COVO=[{chi:'fronte',x:590,y:400,vita:100},{chi:'su',x:212,y:SOPPALCO_Y,vita:100,gemma:1},{chi:'su',x:398,y:SOPPALCO_Y,vita:100,gemma:2}];
const FRASE_FRONTE='The Captain wants the golden feather...\nbut these gems are MINE!',FRASE_SU='It\u2019s the kid! Get him!';
const covoVinto=g=>!!g.covo&&g.covo.soldati.every(s=>s.vita<=0);
function preparaCovo(g){
 g.covo={da:due,allarme:null,turno:0,prossimo:0,fatti:{},pallottole:[],soldati:COVO.map((s,i)=>({...s,i,stato:s.gemma?'asta':'riposo',da:due,verso:s.gemma?1:-1,colpito:-1e9}))}
}
function ferisciSoldato(g,s,danno,x,y){
 if(s.vita<=0)return;
 s.vita-=danno;s.life=max(0,s.vita);s.colpito=due;schegge(g,x,y,10,['#ffffff','#ffe45c','#ff9a2a','#a03028'],3);
 if(s.vita<=0){
  s.vita=0;s.morto=due;if(s.gemma&&MAPPA_RUBATA&&g.covo.soldati.every(o=>o.vita<=0))s.stordito=true; // l'ultimo resta a terra sul soppalco
  g.score+=s.gemma?100:150;suono('soldato_morte',.55);scuoti(g,4,150);Object.assign(s,{cx:s.x,cy:s.y,vx:s.gemma?(g.jonny_x<s.x?1.5:-1.5):0,vy:s.gemma?-5.5:0,gira:0,aTerra:null})}
 else{suono('soldato_allarme',.4,200);if(!g.covo.allarme&&due-g.covo.da>900)g.covo.allarme=due}
}
function aggiornaCovo(g){ // vero se Jonny muore
 if(!g.covo)preparaCovo(g);
 const c=g.covo,ctx=g.screen.ctx,[fronte,...su]=c.soldati,t=due-c.da,piano=g.casa?.piano??'terra',sopra=piano==='soppalco',scala=piano==='scala',jx=g.jonny_x+35,jy=g.jonny_y+50;
 g.nemico.alive=fronte.vita>0;
 if(!c.allarme&&t>max(4500,500+durataVoce(FRASE_FRONTE)))c.allarme=due;
 const q=c.allarme?due-c.allarme:-1;
 // Il soldato di fronte sbarra la strada verso la scala.
 if(fronte.vita>0&&g.jonny_y>300)g.jonny_x=min(g.jonny_x,fronte.x-52);
 if(!covoVinto(g)||MAPPA_RUBATA&&!c.furto?.finito){ // non si esce senza gemme: poi arriva il ladro della mappa
  if(g.jonny_x>712){g.jonny_x=712;if(covoVinto(g)&&!c.furto)consiglio(g,'GET THE GEMS FIRST')}
 }
 aggiornaFurto(g,c);
 if(fronte.vita>0){
  if(fronte.stato==='riposo'&&due-fronte.da>(c.fatti.primo?1250:2700)){c.fatti.primo=true;statoSoldato(fronte,'mira')}
  else if(fronte.stato==='mira'&&due-fronte.da>560){statoSoldato(fronte,'colpo');const [x,y]=boccaSoldato(fronte.x,fronte.y,-1);c.pallottole.push({x,y,vx:-5,vy:0});suono('soldato_sparo',.4)}
  else if(fronte.stato==='colpo'&&due-fronte.da>COLPO_S)statoSoldato(fronte,'riposo')
 }
 const vivi=su.filter(s=>s.vita>0);
 if(q>=0)for(const s of vivi){
  const a=due-s.da;
  if(s.stato==='asta'){s.astaCade=due;statoSoldato(s,'riposo');c.prossimo=due+1500}
  if(s.stato==='riposo'||s.stato==='ricarica')s.verso=jx<s.x+PERNO_S?-1:1;
  if(scala&&g.jonny_y<TERRA_Y-20){if(s.stato==='riposo'||s.stato==='mira'){statoSoldato(s,'ricarica');suono('soldato_ricarica',.45,500)}c.prossimo=due+650}
  else if(s.stato==='ricarica'&&a>500)statoSoldato(s,'riposo');
  else if(s.stato==='mira'&&a>(sopra?520:AVVISO_S)){
   statoSoldato(s,'colpo');const [x,y]=boccaSoldato(s.x,s.y,s.verso,1,!s.dritto),l=Math.hypot(s.mx-x,s.my-y)||1,v=s.dritto?5.5:6.2;
   c.pallottole.push({x,y,vx:s.dritto?s.verso*v:(s.mx-x)/l*v,vy:s.dritto?0:(s.my-y)/l*v});suono('soldato_sparo',.4)
  }else if(s.stato==='colpo'&&a>COLPO_S)statoSoldato(s,'riposo')
 }
 if(q>=0&&vivi.length&&due>=c.prossimo&&!scala){ // sparano a turno
  const s=vivi[c.turno++%vivi.length];
  if(s.stato==='riposo'){s.verso=jx<s.x+PERNO_S?-1:1;s.dritto=sopra;s.mx=jx;s.my=jy;statoSoldato(s,'mira')}
  c.prossimo=due+(sopra?1250:vivi.length>1?1900:2300)
 }
 // I colpi di Jonny: il primo che sta sulla strada.
 for(let i=g.bullets.length-1;i>=0;i--){
  const b=g.bullets[i],s=c.soldati.filter(s=>s.vita>0&&b.x>s.x+8&&b.x<s.x+72&&b.y>s.y+4&&b.y<s.y+100)[0];
  if(s){g.bullets.splice(i,1);ferisciSoldato(g,s,s.gemma?50:34,b.x,b.y)}
 }
 let morto=false;
 c.pallottole=c.pallottole.filter(b=>{
  b.x+=b.vx;b.y+=b.vy;
  if(b.x<-10||b.x>810)return false;
  if(b.y>486){schegge(g,b.x,486,7,['#e0a060','#8a5226','#5a3018'],2.4);suono('legno_no',.25,80);return false}
  if(b.x>g.jonny_x+16&&b.x<g.jonny_x+56&&b.y>g.jonny_y+12&&b.y<g.jonny_y+94){morto=ferisceJonny(g,b.vx)||morto;return false}
  return true
 });
 for(const s of su)disegnaCovo(g,ctx,s);
 disegnaCovo(g,ctx,fronte);
 // Le battute: prima chi sta di fronte, poi quelli di sopra.
 if(fronte.vita>0&&t>500&&t<500+max(4200,durataVoce(FRASE_FRONTE))&&!(q>300)){nuvoletta(ctx,FRASE_FRONTE,560,296,(t-500)/34,[fronte.x+30,404])}
 if(q>150&&q<150+max(2150,durataVoce(FRASE_SU))&&vivi.length){const s=vivi.at(-1);nuvoletta(ctx,FRASE_SU,s.x+40,112,(q-150)/30,[s.x+44,172])}
 return morto
}
function disegnaCovo(g,ctx,s){
 const t=due-s.da;
 if(s.vita<=0){
  if(s.stordito){disegnaLadro(g,ctx,s);return}
  const m=due-s.morto;
  if(!s.gemma){if(m<1050){const q=min(1,m/420);ctx.save();ctx.globalAlpha=m<700?1:1-(m-700)/350;ctx.translate(s.x+PERNO_S+20*q,s.y+94-Math.sin(q*Math.PI)*16);ctx.rotate(q*q*1.4);lampeggia(ctx,m<90?1:0,()=>figuraSoldato(ctx,'colpito',0,-PERNO_S,-94,-1));ctx.restore()}return}
  if(s.aTerra==null){ // scavalca la ringhiera e cade di sotto
   s.vy+=.5;s.cx+=s.vx;s.cy+=s.vy;s.gira+=.052*Math.sign(s.vx);
   if(s.cy>=TERRA_Y){s.cy=TERRA_Y;s.aTerra=due;s.gira=1.5*Math.sign(s.vx);scuoti(g,5,200,true);suono('legno_no',.6);if(g.animazione)sollevaPolvere(g.animazione,s.cx+40,488,14,2.4)}
  }
  const z=s.aTerra?due-s.aTerra:0;if(z>1100)return;
  ctx.save();ctx.globalAlpha=z<700?1:1-(z-700)/400;ctx.translate(s.cx+PERNO_S,s.cy+(s.aTerra?82:60));ctx.rotate(s.gira);lampeggia(ctx,m<90?1:0,()=>figuraSoldato(ctx,'colpito',0,-PERNO_S,s.aTerra?-70:-60,s.verso));ctx.restore();return
 }
 const f=Math.floor(due/260)%4;
 let serie='riposo',i=f;
 if(s.stato==='asta'){serie='asta';i=Math.floor(due/170+s.i)%4;asta(g,ctx,s,i)}
 else if(s.stato==='mira'){serie=s.gemma&&!s.dritto?'mira_giu':'mira';i=f>>1}
 else if(s.stato==='colpo'){serie=s.gemma&&!s.dritto?'colpo_giu':'colpo';i=passoColpo(t)}
 else if(s.stato==='ricarica')serie='ricarica';
 const h=due-s.colpito;
 lampeggia(ctx,h<90?1:0,()=>figuraSoldato(ctx,h<160?'colpito':serie,h<160?0:i,s.x,s.y,s.verso));
 if(s.astaCade&&due-s.astaCade<900){const q=due-s.astaCade;ctx.save();ctx.globalAlpha=1-max(0,q-500)/400;ctx.translate(s.x+60,s.y+20+q*q*.00036);ctx.rotate(-1+q*.0022);astaDisegno(ctx,0,-45,0,45);ctx.restore()}
 if(s.vita<100){s.life=s.vita;barraNemico(g,s,s.x+10,s.y-(s.gemma?6:16),60)}
 if(s.stato==='mira'){
  const [x,y]=boccaSoldato(s.x,s.y,s.verso,1,s.gemma&&!s.dritto);
  if(s.gemma){const l=Math.hypot(s.mx-x,s.my-y)||1,z=(l+40)/l;lineaDiMira(ctx,x,y,s.dritto?x+s.verso*max(60,abs(s.mx-x)):x+(s.mx-x)*z,s.dritto?y:y+(s.my-y)*z,t)}
  bagliore(ctx,x,y,t)
 }
}
function astaDisegno(ctx,x0,y0,x1,y1){
 ctx.save();ctx.lineCap='square';for(const [l,c] of[[7,'#26122c'],[4,'#9a6232'],[1.5,'#d9a060']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
 ctx.restore()
}
function asta(g,ctx,s,i){ // l'asta con l'uncino tocca la gemma, che dondola fuori portata
 const gemma=g.treasures1[s.gemma];if(!gemma||gemma.collected)return;
 const [ax,ay,bx,by]=SOLDATI.asta[i],a=[s.x+ax,s.y+ay],b=[s.x+bx,s.y+by],gx=gemma.x+22+3*Math.sin(due/170),gy=122+3*Math.cos(due/230),d=Math.hypot(gx-b[0],gy-b[1])||1;
 astaDisegno(ctx,b[0]-(gx-b[0])/d*26,b[1]-(gy-b[1])/d*26,gx,gy);
 ctx.strokeStyle='#26122c';ctx.lineWidth=6;ctx.beginPath();ctx.arc(gx+5,gy-3,6,2.6,6);ctx.stroke();ctx.strokeStyle='#d8dce4';ctx.lineWidth=3;ctx.stroke()
}
// ---- La mappa rubata: prese le gemme, l'ultimo soldato si rialza, strappa la mappa a Jonny e salta dalla finestra.
// Dura poco, non fa danno e non si evita. MAPPA_RUBATA=false toglie la scena.
const MAPPA_RUBATA=true,FINESTRA=[494,152,102,74],FRASE_LADRO='The Captain will love this!';
const furtoInCorso=g=>g.current_background===3&&!!g.covo?.furto&&!g.covo.furto.finito;
function faseFurto(f,fase){f.fase=fase;f.da=due}
const mappaDa=f=>max(250,(f.parla??f.da)+durataVoce(FRASE_LADRO)-f.da); // Jonny si accorge della mappa quando il soldato ha finito di parlare
function aggiornaFurto(g,c){
 let f=c.furto;
 if(!f){
  const s=c.soldati.find(s=>s.stordito);
  if(!s||!g.treasures1.every(t=>t.collected)||!sulSoppalco(g)||g.casa.h)return;
  f=c.furto={s,fatti:{},x:s.x,y:SOPPALCO_Y,k:1,verso:1};faseFurto(f,'alza');g.bullets.length=0;suono('soldato_allarme',.45)
 }
 if(f.finito)return;
 const t=due-f.da,a=g.animazione,lato=f.x<g.jonny_x?-1:1; // da che parte di Jonny si trova
 if(a&&f.fase!=='via')a.verso=f.x+5<g.jonny_x?-1:1;
 if(f.fase==='alza'){f.verso=-lato;if(t>420)faseFurto(f,'corre')}
 else if(f.fase==='corre'){
  const meta=g.jonny_x+lato*46;f.verso=-lato;f.x+=max(-8.5,min(8.5,meta-f.x));
  if(abs(f.x-meta)<2){faseFurto(f,'strappa');suono('fendente',.5);scuoti(g,3,140);schegge(g,g.jonny_x+34-f.verso*10,SOPPALCO_Y+46,8,['#edc98a','#e0b673','#ffffff'],2.4)}
 }else if(f.fase==='strappa'){if(t>380){faseFurto(f,'fugge')}}
 else if(f.fase==='fugge'){
  const meta=FINESTRA[0]+FINESTRA[2]/2-PERNO_S-34;f.verso=meta<f.x?-1:1;f.x+=max(-7.5,min(7.5,meta-f.x));
  if(abs(f.x-meta)<2){f.verso=1;f.x0=f.x;faseFurto(f,'salta')}
 }else if(f.fase==='salta'){ // si tuffa nella finestra: piu' lontano, piu' piccolo
  const u=min(1,t/420);f.k=1-.42*u;f.x=f.x0+34*u;f.y=SOPPALCO_Y-34*Math.sin(u*Math.PI*.75)-14*u;
  if(u>.55&&volta(f,'rotta',true)){c.finestra=due;suono('legno_spezza',.7);scuoti(g,6,260);schegge(g,FINESTRA[0]+51,FINESTRA[1]+37,34,['#ffffff','#cdf6e8','#8fe0c0','#a8682e','#6d3d1c'],5)}
  if(u>=1)faseFurto(f,'via')
 }else if(t>mappaDa(f)+1250){f.finito=true}
}
function disegnaLadro(g,ctx,s){
 const f=g.covo.furto,t=f?due-f.da:0;
 if(g.covo.finestra)finestraRotta(ctx);
 if(!f){ // stordito, con le stelle che girano
  const m=due-s.morto,q=min(1,m/380);
  ctx.save();ctx.translate(s.x+PERNO_S,s.y+94-Math.sin(q*Math.PI)*14-6*q);ctx.rotate(-s.verso*1.35*q*q);lampeggia(ctx,m<90?1:0,()=>figuraSoldato(ctx,'colpito',0,-PERNO_S,-94+10*q,s.verso));ctx.restore();
  if(q>=1)for(let i=0;i<3;i++){const a=due/260+i*2.1;stella(ctx,s.x+PERNO_S-s.verso*66+Math.cos(a)*20,s.y+66+Math.sin(a)*6,5)}
  return
 }
 if(f.fase==='via'){
  const m=mappaDa(f),j=g.jonny_x;
  if(t>m)nuvoletta(ctx,'My map!',j+34,g.jonny_y-62,(t-m)/30,[j+38,g.jonny_y+6]);
  else if(m>250)nuvoletta(ctx,FRASE_LADRO,FINESTRA[0]+51,100,999,[FINESTRA[0]+51,FINESTRA[1]+20]);
  return
 }
 const passo_=Math.floor(due/62)%8,[serie,i]=f.fase==='alza'?['riposo',0]:f.fase==='strappa'?['asta',Math.floor(t/90)%4]:['corsa',passo_];
 ctx.save();
 if(f.fase==='salta'){ctx.beginPath();ctx.rect(0,0,800,FINESTRA[1]+FINESTRA[3]+(t<230?60:0));ctx.clip();ctx.globalAlpha=t>330?max(0,1-(t-330)/90):1}
 if(f.fase==='alza'){const q=1-min(1,t/360);ctx.translate(f.x+PERNO_S,f.y+94);ctx.rotate(-s.verso*1.35*q*q);ctx.translate(-f.x-PERNO_S,-f.y-94)}
 figuraSoldato(ctx,serie,i,f.x,f.y,f.verso,f.k);
 if(['strappa','fugge','salta'].includes(f.fase)){ // la mappa in pugno, che sbatte
  const x=f.x+PERNO_S+f.verso*(f.fase==='strappa'?15:-4)*f.k,y=f.y+(f.fase==='strappa'?12:8)*f.k,a=(-14+8*Math.sin(due/60))*RAD;
  ctx.translate(x,y);ctx.rotate(a);ctx.imageSmoothingEnabled=true;ctx.drawImage(carta(),-22*f.k,-30*f.k,45*f.k,30*f.k)
 }
 ctx.restore();
 if(['strappa','fugge','salta'].includes(f.fase)&&f.fase!=='strappa'){f.parla??=due;nuvoletta(ctx,FRASE_LADRO,max(150,min(650,f.x+40)),max(100,f.y-72),(due-f.parla)/22,[f.x+44,f.y+4])}
}
function finestraRotta(ctx){ // dietro ai vetri rotti c'e' la stessa giungla del finestrone
 const [x,y,w,h]=FINESTRA,casa=images['casa.png'].img,k=casa.width/800;
 ctx.drawImage(casa,222*k,126*k,w*k,h*k,x,y,w,h);
 ctx.fillStyle='#26122c';ctx.fillRect(x,y,w,2);ctx.fillRect(x,y,2,h);
 for(const [a,b,l,m] of[[44,0,13,15],[47,15,7,6],[0,30,18,11],[18,33,7,6],[88,30,14,11],[82,32,6,6],[44,61,13,13],[46,55,8,6]]){ctx.fillStyle='#5a2c14';ctx.fillRect(x+a-1,y+b,l+2,m);ctx.fillStyle='#b8692c';ctx.fillRect(x+a,y+b,l,m-1);ctx.fillStyle='#e39a4c';ctx.fillRect(x+a,y+b,l,2)}
 ctx.fillStyle='rgba(235,255,248,.85)';for(const p of[[2,2,20,2,2,16],[100,2,84,2,100,20],[2,72,2,58,16,72],[100,72,100,54,82,72],[70,2,80,2,74,12]]){ctx.beginPath();ctx.moveTo(x+p[0],y+p[1]);ctx.lineTo(x+p[2],y+p[3]);ctx.lineTo(x+p[4],y+p[5]);ctx.fill()}
}
function frustaSuiSoldati(g,area,chi,danno,colpita){ // chiamata da colpisciConFrusta
 for(const s of g.covo?.soldati??[])if(s.vita>0&&colpita('soldato'+s.i,s.x+6,s.y,68,100))ferisciSoldato(g,s,danno,s.x+40,s.y+50)
}
// Davanti a Jonny: pallottole e, sul soppalco, la ringhiera.
function disegnaPallottole(g){
 const ctx=g.screen.ctx;
 if(g.current_background===2&&g.agguato)for(const b of g.agguato.pallottole){
  const k=scalaSentiero(b.p);ctx.fillStyle='rgba(20,16,30,.35)';ctx.beginPath();ctx.ellipse(b.x,b.p,7*k,2.5*k,0,0,7);ctx.fill();
  pallottola(ctx,b.x,b.p-41*k,b.vx,abs(b.vx)*b.pende,k)
 }
 if(g.current_background===3&&g.covo)for(const b of g.covo.pallottole)pallottola(ctx,b.x,b.y,b.vx,b.vy)
}
