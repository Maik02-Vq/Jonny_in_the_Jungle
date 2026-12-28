'use strict';
// ---- Parte 2, giardini sospesi: le api dei fiori e l'alveare ----------------------------------------------------------
// Il primo fiore e' libero, il secondo ha un'ape, il terzo tre. Un'ape che vede Jonny si ferma e vibra (il preavviso), poi si tuffa
// dov'era lui e torna al suo posto: una per volta. L'alveare vicino al terzo fiore le fa tornare; quando cade scappano tutte.
if(PARTE2)files['p2_alveare.png']??='p2_alveare.webp';
const API_C=[[992,132,52,-6],[1382,262,-62,-34],[1382,262,60,-46],[1382,262,-8,70]],ALVEARE_C=[1444,352]; // fiore, posto accanto al fiore; appeso li'
const VEDE_AP=310,PRIMA_AP=470,VIBRA_AP=520,PAUSA_AP=700,PUNGE_AP=8,TORNA_AP=4000,VITA_AL=6,FRECCIA_AL=3; // PRIMA_AP: la prima ape di ogni fiore gli va incontro da piu' lontano. La vita dell'alveare: sei colpi di pistola o due frecce cariche
function vitaApi(g,q,ctx,cx,cy){ // a ogni passo, da vitaGiardini
 const A=q.api??=API_C.map(([fx,fy,dx,dy],i)=>({i,hx:fx+dx,hy:fy+dy,x:fx+dx,y:fy+dy,stato:'gira',da:due-i*300})),V=q.alveare??={vita:VITA_AL,colpito:-1e9,giu:null},buone=q.favori.has('fiori');
 const colpi=[...g.bullets.map(o=>({o,x:o.x,y:o.y,danno:1})),...(g.arco?.dardi??[]).map(o=>({o,x:o.x,y:o.y,danno:o.forza>=.9?FRECCIA_AL:1,dardo:true}))];
 alveareP2(g,q,ctx,V,colpi);
 let turno=A.some(a=>a.stato==='vibra'||a.stato==='tuffo')||due-(q.tuffoDa??-1e9)<PAUSA_AP;
 for(const a of A){
  const vai=stato=>{a.stato=stato;a.da=due},t=due-a.da,casaX=a.hx+9*Math.sin(due/420+a.i*2),casaY=a.hy+12*Math.sin(due/560+a.i),X=cx+q.cam;
  if(a.stato==='via'){ // colpita: scappa in alto; torna solo se c'e' ancora l'alveare
   a.x+=a.vx;a.y-=5+t/90;
   if(t>TORNA_AP&&V.giu==null){[a.x,a.y]=[ALVEARE_C[0],ALVEARE_C[1]+66];vai('torna')}
   if(t>1500)continue
  }else if(a.stato==='gira'){
   a.x=tra(a.x,casaX,.12);a.y=tra(a.y,casaY,.12);
   if(!turno&&t>400&&!buone&&!g.inScena&&due-(q.punto??-1e9)>1600&&q.alto>-60&&Math.hypot(X-a.x,cy-a.y)<(a.i<2?PRIMA_AP:VEDE_AP)&&a.x-q.cam>20&&a.x-q.cam<780){vai('vibra');turno=true;suono('ape',.16)}
  }else if(a.stato==='vibra'){
   if(t>VIBRA_AP){const d=max(1,Math.hypot(X-a.x,cy-a.y)),v=8.4;Object.assign(a,{vx:(X-a.x)/d*v,vy:(cy-a.y)/d*v,strada:(d+70)/v});vai('tuffo');suono('fendente',.2)}
  }else if(a.stato==='tuffo'){a.x+=a.vx;a.y+=a.vy;if(--a.strada<0){vai('torna');q.tuffoDa=due}}
  else{const d=Math.hypot(casaX-a.x,casaY-a.y),v=min(3.6,d);if(d<6)vai('gira');else{a.x+=(casaX-a.x)/d*v;a.y+=(casaY-a.y)/d*v}}
  const x=a.x-q.cam,y=a.y;if(x<-60||x>860)continue;
  if(a.stato!=='via'){
   q.mire.push([x,y]);
   const c=colpi.find(c=>!c.preso&&abs(c.x-x)<34&&abs(c.y-y)<32);
   if(c){if(!c.dardo){c.preso=true;const i=g.bullets.indexOf(c.o);if(i>=0)g.bullets.splice(i,1)}if(a.stato!=='gira'&&a.stato!=='torna')q.tuffoDa=due;scacciaApe(g,a,x,y);continue}
   if(!g.inScena&&!buone&&abs(x-cx)<34&&abs(y-cy)<48&&due-(q.punto??-1e9)>1000){ // punge: il dondolio rallenta, ma la frusta resta agganciata
    q.punto=due;feritoP2(g,PUNGE_AP,x);if(q.appeso)q.appeso.om*=.7;suono('ape',.2);schegge(g,cx,cy,12,['#ffc62e','#26122c','#ffffff'],3.6);scuoti(g,3,140);if(a.stato==='tuffo'){vai('torna');q.tuffoDa=due}
   }
  }
  disegnaApe(ctx,a,x,y,a.stato==='torna'?(a.hx<a.x?-1:1):a.stato==='via'?Math.sign(a.vx)||1:cx<x?-1:1,t)
 }
}
function scacciaApe(g,a,x,y,punti=20){a.stato='via';a.da=due;a.vx=(a.i%2?-1:1)*casoP2(2,4);suono('ape',.25);g.score+=punti;if(punti)schegge(g,x,y,14,['#ffc62e','#26122c','#ffffff'],3.6)}
function disegnaApe(ctx,a,x,y,verso,t){ // il disegno guarda a destra
 const b=disP2('ape'),v=disP2('ape_ali'),vibra=a.stato==='vibra',tuffo=a.stato==='tuffo',k=vibra?min(1,t/VIBRA_AP):0;
 if(vibra){x+=3.2*Math.sin(due/9);y+=2*Math.cos(due/7);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,40+16*k,'255,90,40',.35+.4*k);ctx.restore()}
 if(tuffo)for(let i=1;i<4;i++){ctx.globalAlpha=.3-.08*i;ctx.fillStyle='#ffe08a';ctx.fillRect(int(x-a.vx*i*2.2-8),int(y-a.vy*i*2.2-6),16,12)}ctx.globalAlpha=1;
 ctx.save();ctx.translate(int(x),int(y+(vibra||tuffo?0:2*Math.sin(due/50))));ctx.scale(verso,1);ctx.rotate(tuffo?Math.atan2(a.vy,abs(a.vx))*.8:vibra?-.25*k:.1*Math.sin(due/400+a.i));
 ctx.save();ctx.translate(4,-3);ctx.scale(1,.45+.65*abs(Math.sin(due/(vibra?11:24)+a.i)));ctx.drawImage(v,-33,-26);ctx.restore();ctx.drawImage(b,-29,-29);ctx.restore();
 if(vibra){const s=scritta('!',3,'#ffffff','#ff4a30');ctx.drawImage(s,int(x-s.width/2),int(y-62-4*k))}
}
// --- L'alveare: dondola alla sua corda; a ogni colpo perde miele e scaglie e si crepa, quando cede si stacca e cade nel vuoto
const CREPE_AL=[[[-18,60,4,14],[-14,70,4,8]],[[12,54,4,12],[8,64,4,10],[12,72,4,6]],[[-4,84,4,12],[0,92,4,8]],[[-10,40,4,10],[-6,46,4,10]],[[16,84,4,8],[12,90,4,8],[-20,86,4,8]]]; // una in piu' a ogni colpo
function alveareP2(g,q,ctx,V,colpi){
 const im=disP2('alveare'),[X,Y]=ALVEARE_C,x=X-q.cam;if(x<-140||x>940)return;
 if(V.giu==null){
  const u=due-V.colpito,a=.035*Math.sin(due/900)+(u<700?.2*Math.exp(-u/220)*Math.cos(u/52)*(V.lato||1):0),cx=x-Math.sin(a)*78,cy=Y+78;q.mire.push([cx,cy]);
  funeC(ctx,x,Y+4,x+3*Math.sin(due/700),-6);
  for(const c of colpi){
   if(c.preso||V.vita<=0||c.o.colpiti?.has(V)||abs(c.x-cx)>32||abs(c.y-cy)>42)continue;
   c.o.colpiti?.add(V);V.vita-=c.danno;V.colpito=due;V.lato=c.o.verso??Math.sign(c.o.vx);
   if(!c.dardo){c.preso=true;const i=g.bullets.indexOf(c.o);if(i>=0)g.bullets.splice(i,1)}
   suono('freccia_pianta',.45);suono('resina',.3);scuoti(g,3,140);schegge(g,c.x,c.y,12,['#ffc62e','#e08a1a','#ffe9a0'],3.6)
  }
  ctx.save();ctx.translate(int(x),Y);ctx.rotate(a);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,-im.width/2,0);
  if(u<80){ctx.globalCompositeOperation='lighter';alone(ctx,0,78,50,'255,240,190',.8);ctx.globalCompositeOperation='source-over'}
  const rotti=VITA_AL-V.vita;ctx.fillStyle='#3a1a0c';for(const r of CREPE_AL.slice(0,rotti))for(const c of r)ctx.fillRect(...c);ctx.restore();
  if(V.vita<=0){
   V.giu=due;V.a=a;g.score+=150;suono('legno_spezza',.5);suono('ape',.3);scuoti(g,6,300);schegge(g,cx,Y+20,14,['#5fa84a','#8a5a32','#ffe9a0'],4);
   q.api.forEach(o=>{const via=o.stato==='via';scacciaApe(g,o,o.x-q.cam,o.y,0);if(via)o.y=-900});
   for(let i=0;i<5;i++)q.gemme.push({x:x+(i-2)*34,y:cy-70+7*(i-2)**2,vx:0,vy:0,da:due,ferma:true}) // restano nell'aria, dove passa chi dondola
  }
 }else{
  const t=due-V.giu,y=Y+.0009*t*t;if(y>720)return;
  funeC(ctx,x,Y-60,x+3*Math.sin(due/200),-6);ctx.save();ctx.translate(int(x),int(y+60));ctx.rotate(V.a+t/420*(V.lato||1));ctx.imageSmoothingEnabled=false;ctx.drawImage(im,-im.width/2,-60);ctx.restore()
 }
}
