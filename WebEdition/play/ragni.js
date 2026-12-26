'use strict';
// ---- Giungla fra la scena 0 e la 1: i ragni ------------------------------------
// Aspettano fra le foglie in alto. Prima il segnale (foglie che cadono, ombra a terra), poi calano di colpo sul filo,
// restano appesi un momento e risalgono. Il filo si spezza coi proiettili e con la frusta: il ragno cade e si schiaccia.
const RAGNO={chiuso:[0,0,70,113],aperto:[72,0,136,124],mezzo:[210,0,88,108],morto:[300,0,106,91]};
const VEDE_RAGNO=165,AVVISO_RAGNO=560,CALA_RAGNO=230,PENDE_RAGNO=1250,SALE_RAGNO=1000,RIPOSO_RAGNO=1100,FONDO_RAGNO=462,DANNO_RAGNO=8;
const nuovoRagno=x=>({casa:x,x,stato:'su',da:-1e9,vita:2,foglie:[]});
function cambiaRagno(r,stato){r.stato=stato;r.da=due}
function pezzoRagno(ctx,nome,x,sotto,giro=0,sx=1,sy=1){ // x al centro, sotto = dove arriva il fondo
 const [a,b,w,h]=RAGNO[nome];ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(sotto));ctx.rotate(giro);ctx.scale(sx,sy);ctx.drawImage(images['ragno.png'].img,a,b,w,h,-w/2,-h,w,h);ctx.restore()
}
function fondoRagno(r){ // quanto e' sceso, in pixel dello schermo
 const t=due-r.da;
 if(r.stato==='cala')return tra(-10,FONDO_RAGNO,min(1,t/CALA_RAGNO)**2);
 if(r.stato==='pende')return FONDO_RAGNO+16*Math.exp(-t/260)*Math.sin(t/55)+2*Math.sin(t/300);
 if(r.stato==='sale')return tra(r.y0,-10,(t/SALE_RAGNO)+.03*Math.sin(t/60));
 return -10
}
function colpisciRagno(g,r,danno,X,y){
 r.vita-=danno;r.colpito=due;suono('mostro_colpito',.4);schegge(g,X,y,9,['#ff7a3c','#8a4a34','#f0c24a'],3);
 if(r.vita<=0)cadeRagno(g,r);else if(r.stato==='pende'){r.y0=fondoRagno(r);cambiaRagno(r,'sale')}
}
function cadeRagno(g,r){r.y0=fondoRagno(r);r.vy=0;cambiaRagno(r,'cade');g.score+=30;suono('corda',.45)}
function muoviRagni(g,s,ctx){
 for(const r of s.ragni){
  const t=due-r.da,jx=s.x+34,X=r.x-s.cam;
  if(r.stato==='via'||X<-160||X>960)continue;
  if(r.stato==='su'&&t>RIPOSO_RAGNO&&!s.ragni.some(o=>['avviso','cala','pende'].includes(o.stato))&&abs(jx-r.casa)<VEDE_RAGNO+(g.scatto?70:0)){ // cala davanti a chi corre, sopra a chi sta fermo
   const v=g.keys.ArrowRight?1:g.keys.ArrowLeft?-1:0;r.x=max(r.casa-120,min(r.casa+120,jx+v*130));cambiaRagno(r,'avviso');suono('ramo',.4);
   r.foglie=Array.from({length:12},()=>({x:random.uniform(-46,46),y:random.uniform(-50,10),v:random.uniform(1.6,3.4),f:random.uniform(0,6),c:random.choice(VERDI)}))
  }
  else if(r.stato==='avviso'&&t>AVVISO_RAGNO){cambiaRagno(r,'cala');suono('serpente_sibilo',.4)}
  else if(r.stato==='cala'&&t>CALA_RAGNO){cambiaRagno(r,'pende');r.morso=false}
  else if(r.stato==='pende'&&t>PENDE_RAGNO){r.y0=fondoRagno(r);cambiaRagno(r,'sale')}
  else if(r.stato==='sale'&&t>SALE_RAGNO){cambiaRagno(r,'su');r.x=r.casa}
  disegnaRagno(g,r,ctx,r.x-s.cam);
  if(r.stato==='cala'||r.stato==='pende'||r.stato==='sale')urtaRagno(g,r,r.x-s.cam)
 }
}
function urtaRagno(g,r,X){
 const y=fondoRagno(r),su=y-118;
 const i=g.bullets.findIndex(b=>abs(b.x-X)<34&&b.y>su&&b.y<y||abs(b.x-X)<12&&b.y<=su);
 if(i>=0){const b=g.bullets.splice(i,1)[0];if(b.y<=su)cadeRagno(g,r);else colpisciRagno(g,r,1,b.x,b.y);if(r.stato==='cade')return}
 const f=due-g.last_whip_time,v=g.animazione?.verso??1,d=(X-g.jonny_x-34)*v;
 if(g.last_whip_time>0&&f>130&&f<330&&r.frustata!==g.last_whip_time&&d>-20&&d<130&&y>g.jonny_y-10){r.frustata=g.last_whip_time;colpisciRagno(g,r,2,X,y-50);return}
 if(!r.morso&&r.stato!=='sale'&&abs(X-g.jonny_x-34)<46&&y>g.jonny_y+16&&su<g.jonny_y+90){r.morso=true;g.life-=DANNO_RAGNO;g.colpoDa=X>g.jonny_x+34?1:-1;suono('serpente_morso',.4)}
}
function disegnaRagno(g,r,ctx,X){
 const t=due-r.da;
 if(r.stato==='su')return;
 if(r.stato==='avviso'||r.stato==='cala'){ // l'ombra si stringe dove sta per arrivare
  const u=r.stato==='cala'?1:min(1,t/AVVISO_RAGNO);
  ctx.fillStyle='rgba(12,6,20,'+(.16+.34*u)+')';ctx.beginPath();ctx.ellipse(int(X),492,74-26*u,9-2*u,0,0,7);ctx.fill()
 }
 if(r.foglie.length){
  const da=r.stato==='avviso'?t:t+AVVISO_RAGNO;
  for(const f of r.foglie){const y=f.y+f.v*da/16;if(y>490)continue;ctx.save();ctx.translate(int(X+f.x+8*Math.sin(da/140+f.f)),int(y));ctx.rotate(f.f+da/260);ctx.fillStyle='#143016';ctx.fillRect(-5,-3,10,5);ctx.fillStyle=f.c;ctx.fillRect(-4,-2,8,3);ctx.restore()}
  if(da>4000||r.stato==='sale')r.foglie=[]
 }
 if(r.stato==='avviso'){ // due occhi gialli fra le foglie
  const u=min(1,t/240),y=34+3*Math.sin(t/40);ctx.fillStyle='rgba(255,210,60,'+u+')';for(const d of[-9,5]){ctx.fillRect(int(X+d),int(y),5,6);ctx.fillRect(int(X+d+(d<0?-2:2)),int(y)+2,5,3)}return
 }
 if(r.stato==='cade'){
  const u=min(1,t/16*t/16*.55/400),y=tra(r.y0,496,u);
  if(u<1)pezzoRagno(ctx,'mezzo',X,y,.5*u);
  else{
   if(!r.giu){r.giu=due;suono('golem_passo',.25);suono('mostro_morte',.35);scuoti(g,4,160);schegge(g,X,480,12,['#8a4a34','#ff7a3c','#c9a26a'],3.2)}
   const w=due-r.giu,k=w<140?1+.35*(1-w/140):1;if(w>1300){r.stato='via';return}
   ctx.save();ctx.globalAlpha=1-fascia01(w,850,1300);pezzoRagno(ctx,'morto',X,498,0,k,1/k);ctx.restore()
  }
  return
 }
 const y=fondoRagno(r),pende=r.stato==='pende',giro=pende?.1*Math.sin(t/230)*Math.exp(-t/1500):0;
 const nome=r.stato==='cala'?'chiuso':pende?(t<420?'aperto':['aperto','mezzo'][Math.floor(t/170)%2]):['mezzo','chiuso'][Math.floor(t/130)%2];
 ctx.strokeStyle='rgba(20,12,26,.55)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(int(X),0);ctx.lineTo(int(X),y-106);ctx.stroke();ctx.strokeStyle='#eef2ff';ctx.lineWidth=2;ctx.stroke();
 lampeggia(ctx,due-(r.colpito??-1e9)<90?1:0,()=>pezzoRagno(ctx,nome,X,y,giro))
}
