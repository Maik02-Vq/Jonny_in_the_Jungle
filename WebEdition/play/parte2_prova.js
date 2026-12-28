'use strict';
// ---- Parte 2: dopo l'acquisto dalla fabbra, la pergamena che spiega le due armi e i due bersagli per provarle ---------
// Una volta sola: g.imparato = 0 niente, 1 vista la pergamena, 2 colpiti i bersagli (salvato, ripresa.js). Disegni: p2_prove.py.

// --- La pergamena: il gioco sotto e' fermo, Invio la chiude. Sul telefono, al posto dei tasti, i pulsanti dello schermo
function pulsanteA(ctx,x,y,r=15){ // come quello rosso sullo schermo del telefono (tasti.py)
 for(const [m,t,d] of[[3,'#26122c',0],[0,'#7a1c1c',2],[-1,'#d8402a',-1],[-5,'#f0694a',-2]]){ctx.fillStyle=t;ctx.beginPath();ctx.arc(int(x),int(y+d),r+m,0,7);ctx.fill()}
 const s=scritta('A',2,'#ffffff','#ffe0c8');ctx.drawImage(s,int(x-s.width/2)+1,int(y-s.height/2))
}
function rigaA(ctx,x,y,testo){ // "HOLD A: BURST", col pulsante vero al posto della lettera
 const s=t=>scritta(t,3,'#5a2418','#5a2418','rgba(0,0,0,0)');
 if(!DITA_P2.matches){const w=s('HOLD A: '+testo);ctx.drawImage(w,int(x-w.width/2),y);return}
 const a=s('HOLD'),b=s(testo),l=a.width+44+b.width,X=int(x-l/2);ctx.drawImage(a,X,y);pulsanteA(ctx,X+a.width+20,y+13);ctx.drawImage(b,X+a.width+44,y)
}
function* pergamenaP2(g,q,ctx){
 const W=744,H=496,X=28,Y=44,prima=due,dita=DITA_P2.matches,sotto=blank(800,600);sotto.getContext('2d').drawImage(ctx.canvas,0,0,800,600);
 clearKeys();g.bullets.length=0;suono('pezzo',.5);let via=null;
 while(via==null||due-via<220){
  pygame.event.get();const t=due-prima,u=via==null?dolce(min(1,t/320)):1-(due-via)/220;
  ctx.drawImage(sotto,0,0);ctx.fillStyle='rgba(16,6,20,'+.72*u+')';ctx.fillRect(0,0,800,600);
  ctx.save();ctx.translate(400,Y+H/2+(1-u)*60);ctx.scale(tra(.86,1,u),tra(.5,1,u));ctx.translate(-W/2,-H/2);ctx.globalAlpha=min(1,u*1.6);
  ctx.fillStyle='#1a0d14';ctx.fillRect(-5,-5,W+10,H+10);ctx.fillStyle='#8a5a1e';ctx.fillRect(-3,-3,W+6,H+6);ctx.drawImage(disP2('pergamena'),0,0);
  const s=(testo,k,x,y,c)=>{const w=scritta(testo,k,c,c,'rgba(0,0,0,0)');ctx.drawImage(w,int(x-w.width/2),int(y-w.height/2))},giu=mod(t,1900)<220;
  s('TWO PISTOLS AND A CROSSBOW',3,371,138,'#5a2418');
  if(dita){const im=disP2('scambio'),k=mod(t,3800)<1900;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,k?0:47,0,47,52,341,220,47,52)}else tastoLettera(ctx,'D',364,248,giu);
  s('SWITCH',2,374,303,'#8c1a20');
  rigaA(ctx,194,396,'BURST');rigaA(ctx,523,396,'CHARGE');ctx.fillStyle='#a0683a';ctx.fillRect(362,383,3,50);
  ctx.restore();
  if(via==null&&t>700){chiamaEnter=due;if(Math.floor(due/420)%2||t<1500){const w=scritta('PRESS ENTER',2);ctx.drawImage(w,int(400-w.width/2),562)}if(tap.Enter){via=due;suono('pezzo',.35)}}
  yield 1000/60
 }
 // il mondo riparte da dove si era fermato
 const dt=due-prima;for(const k of['da','entrato','protesta'])if(q[k]!=null)q[k]+=dt;if(q.uccello)q.uccello.da+=dt;for(const s of[...q.gente,...q.volanti,...q.gemme]){for(const k of['parlato','da','colpito'])if(s[k]>0&&k!=='da'||s[k]!=null&&k==='da'&&!q.gente.includes(s))s[k]+=dt}
 clearKeys();g.imparato=1;salvaArmi(g);const f=fabbraP2(q);
 if(f){q.parla=f;f.parlato=due;diceP2(q,DICE_FABBRA.spara,3000,boccaC(q,f))}
}

// --- I due bersagli accanto alla fucina: la paglia vuole la raffica, lo scudo la balestra. Non fermano chi passa
const BERSAGLI_P=[{x:362,colpi:6},{x:432,colpi:1}],ALTO_B=116;
function proveFabbra(g,q,ctx){ // a ogni passo in citta', dietro a Jonny
 if(q.quart||!g.pistole2||q.fase!=='gira'||q.passa)return;
 if(!g.imparato){const f=fabbraP2(q);if(f&&!q.forgia&&due-(g.armaDa??-1e9)>650&&abs(f.x-g.jonny_x-34-q.cam)<330&&!g.is_jumping&&!q.volanti.some(s=>s.vita>0))q.pergamena=true;return}
 if(g.imparato>1)return;
 const B=q.bersagli??=BERSAGLI_P.map(b=>({...b,resta:b.colpi,da:due,colpito:-1e9})),im=disP2('bersagli'),w=im.width/2;
 B.forEach((b,i)=>{
  const x=schermoC(q,b.x),nasce=min(1,(due-b.da-i*160)/260),y=TERRA_P2+3,dentro=(X,Y)=>abs(X-x)<34&&Y>y-ALTO_B&&Y<y-24;if(nasce<=0)return;
  for(let k=g.bullets.length-1;k>=0;k--){const o=g.bullets[k];if(!dentro(o.x,o.y))continue;
   if(i===0&&b.resta<=0)continue; // la paglia e' gia' disfatta: i colpi passano
   g.bullets.splice(k,1);b.colpito=due;b.lato=o.verso;
   if(i){suono('coltello',.4);schegge(g,o.x,o.y,8,['#ffffff','#c8d0e8','#ffe45c'],3.4);if(b.resta)q.avvisaScudo=due}
   else{suono('freccia_pianta',.35);schegge(g,o.x,o.y,6,['#ffe08a','#d9a24a','#a86a34'],3);if(o.forza===FORZA_RAFFICA&&--b.resta<=0)fattoB(g,b,x,y)}
  }
  if(i&&b.resta)for(const d of g.arco?.dardi??[])if(!d.via&&dentro(d.x,d.y)){d.via=true;b.colpito=due;b.lato=Math.sign(d.vx);b.resta=0;q.avvisaScudo=null;suono('parata',.4);fattoB(g,b,x,y)}
  const u=due-b.colpito,a=(u<500?.16*Math.exp(-u/160)*Math.cos(u/38)*(b.lato||1):0)+(b.resta<=0?.1*(b.lato||1):0),z=nasce<1?dolce(nasce)*1.06:1;
  ctx.fillStyle='rgba(30,12,20,.32)';ctx.beginPath();ctx.ellipse(int(x),TERRA_P2+1,24,5,0,0,7);ctx.fill();
  ctx.save();ctx.translate(int(x),y);ctx.rotate(a);ctx.scale(1,z);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,i*w,0,w,im.height,-w/2,-im.height,w,im.height);
  if(u<70){ctx.globalCompositeOperation='lighter';alone(ctx,0,-78,44,'255,240,190',.8)}ctx.restore();
  if(b.resta<=0)spuntaB(ctx,int(x),int(y-ALTO_B-14+2*Math.sin(due/220)))
 });
 if(B.every(b=>b.resta<=0)&&due-max(...B.map(b=>b.colpito))>650){ // provate tutte e due: spariscono
  for(const b of B){const x=schermoC(q,b.x);schegge(g,x,TERRA_P2-70,22,['#ffe08a','#d9a24a','#8a5a32','#5a3018'],4.6)}
  suono('legno_spezza',.6);suono('vittoria',.25);scuoti(g,3,160);g.imparato=2;q.bersagli=null;salvaArmi(g)
 }
}
function fattoB(g,b,x,y){b.resta=0;g.score+=50;suono('runa_1',.45);scuoti(g,3,140);schegge(g,x,y-78,18,['#ffffff','#ffe45c','#d9a24a'],4.4)}
function spuntaB(ctx,x,y){for(const [t,d] of[['#1a0d14',2],['#7fe06a',0]]){ctx.fillStyle=t;for(const [i,j] of[[-3,0],[-2,1],[-1,2],[0,1],[1,0],[2,-1],[3,-2],[4,-3]])ctx.fillRect(x+i*3-d,y+j*3-d,3+d*2,6+d*2)}}
function avvisoProve(g,q){
 const B=q.bersagli;if(!B||g.imparato!==1||q.quart||q.frase||abs(397-g.jonny_x-34-q.cam)>430)return null;
 const [paglia,scudo]=B.map(b=>b.resta<=0);
 return conPistole(g)?paglia?'D: SWAP TO THE CROSSBOW':'HOLD A: BURST ON THE STRAW':scudo?'D: BACK TO THE PISTOLS':g.arco?.tesa!=null?g.arco.piena?'NOW LET GO!':'KEEP HOLDING A...':'HOLD A: HIT THE SHIELD'
}
