'use strict';
// ---- Jonny colpito -----------------------------------------------------------
// Ogni perdita di vita si vede: rinculo, lampo, scintille, numero e piccola scossa.
// Dopo un colpo Jonny lampeggia e per un attimo non puo' essere ferito: prima un
// solo contatto (per esempio il serpente, 5 punti a fotogramma) toglieva tutta la vita.
const COLPITO_MS=360,INVULNERABILE_MS=900,COLPO_FORTE=4;
const invulnerabile=g=>g.colpito?.forte&&due-g.colpito.da<INVULNERABILE_MS;
function nemicoVicino(g){ // da che parte arriva il colpo: -1 sinistra, 1 destra
 if([2,3,SCENA_P2].includes(g.current_background))return g.colpoDa??1; // le pallottole dei soldati
 const n={0:g.snake,1:g.mostro_scimmia_data,4:g.duello_indiano1,5:g.golem_data,10:g.duskar&&{x:g.duskar.x-45},17:g.guerriero&&{x:g.guerriero.x-45}}[g.current_background];
 if(!n||n.x==null)return g.animazione?.verso??1;
 return n.x+(g.current_background===5?100:45)<g.jonny_x+35?-1:1
}
function controllaColpi(g){
 if(g.arrivo&&g.vita!=null)g.life=max(g.life,g.vita); // mentre atterra non puo' essere ferito
 const prima=g.vita??g.life,danno=prima-g.life;
 if(danno>0){
  if(invulnerabile(g))g.life=prima;
  else{
   const ultimo=g.colpito,forte=danno>=COLPO_FORTE;
   if(forte||!ultimo||due-ultimo.da>500){ // i danni continui non fanno ripartire l'animazione a ogni fotogramma
    const s=g.current_background===2&&g.sentiero,verso=nemicoVicino(g),x=(g.is_on_canoa?g.canoa_x+60:g.jonny_x+34)+verso*(s?6:14),y=s?s.p-46*scalaSentiero(s.p):(g.is_on_canoa?g.canoa_y:g.jonny_y)+48;
    g.colpito={da:due,verso,forte,danno:0,x,y};
    schegge(g,x,y,forte?14:7,['#ffffff','#fff08a','#ffae27','#ef3524'],forte?4:2.4);
    scuoti(g,forte?5:2.5,170)
   }
   g.colpito.danno+=danno
  }
 }
 g.vita=g.life
}
function disegnaColpito(g,h,t,x,y,aria){
 const ctx=g.screen.ctx,indietro=Math.round(-h.verso*13*Math.sin(min(1,t/COLPITO_MS)*Math.PI)),serie=aria?'colpito_aria':'colpito',i=aria||t<130?0:t<250?1:2;
 lampeggia(ctx,t<110?1:0,()=>fotogramma(serie,i,ctx,x+indietro,y,h.verso));
 if(!aria&&t<200&&Math.floor(t/16)%3===0)sollevaPolvere(g.animazione,x+32,y+92,2,1.2)
}
// Aliante e canoa: niente posa a terra, ma lampo e sobbalzo.
function disegnaAliante(g,x,y){
 const h=g.colpito,t=h?due-h.da:1e9;
 if(t>=COLPITO_MS&&invulnerabile(g)&&Math.floor(due/50)%2)return;
 const salto=t<COLPITO_MS?Math.round(Math.sin(t/COLPITO_MS*Math.PI)*-10):0;
 const v=g.keys.ArrowDown?6:g.keys.ArrowUp?-6:0;g.inclinato=tra(g.inclinato??0,v,.12);
 lampeggia(g.screen.ctx,t<110?1:0,()=>disegnaDeltaplanoV(g.screen.ctx,x+salto,y-salto/2,{tipo:g.aliante?.tipo,a:g.inclinato,colpito:t<COLPITO_MS,rovina:max(0,1-g.life/100)}))
}
function disegnaDanni(g){
 const h=g.colpito,t=h?due-h.da:1e9,ctx=g.screen.ctx;
 if(t<90){ // stella d'impatto
  ctx.fillStyle=t<45?'#ffffff':'#ffe45c';
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.3,l=i%2?13:24;for(let r=6;r<l;r+=3)ctx.fillRect(int(h.x+Math.cos(a)*r)-2,int(h.y+Math.sin(a)*r)-2,4,4)}
 }
 if(t<750&&h.danno>=1){
  const s=scritta('-'+Math.round(h.danno),3,'#ffd0b0','#ef3524');
  ctx.globalAlpha=min(1,(750-t)/250);ctx.drawImage(s,int(h.x-s.width/2),int(h.y-62-30*(1-(1-t/750)**2)));ctx.globalAlpha=1
 }
}

// ---- Atterraggio col paracadute (inizio della scena 0) --------------------------
// Scende, tocca terra, il vento gonfia la vela e lo trascina indietro fino al
// punto di partenza; poi si sgancia e la vela vola via. Invio salta.
const TOCCA=2500,TIRA=2950,SGANCIA=4300,FINE_ARRIVO=4750,ATTERRA_X=225;
function iniziaArrivo(g){g.arrivo={x:g.jonny_x,y:g.jonny_y}}
function disegnaVela(ctx,x,y,gradi,piega=1,corde=true){ // x,y = mani di Jonny
 const k=.66;
 ctx.save();ctx.translate(x,y);ctx.rotate(gradi*RAD);ctx.scale(k,k);ctx.translate(-398,-414);
 ctx.imageSmoothingEnabled=true;
 if(corde)cordeVela(ctx);
 pezzoScena(ctx,1,'vela',0,0,0,1,piega);ctx.restore()
}
function disegnaArrivo(g){
 const ctx=g.screen.ctx,a=g.arrivo;
 a.da??=due;
 const t=due-a.da,fermo=a.x;
 if(tap.Enter||t>=FINE_ARRIVO){
  g.arrivo=null;g.jonny_x=a.x;g.jonny_y=a.y;disegnaJonny(g,int(a.x),int(a.y));return
 }
 const u=min(1,t/TOCCA),oscilla=Math.sin(t/420)*7*(1-u*.6);
 let x,y=a.y,serie='paracadute',i=Math.floor(t/170)%4,gradi=oscilla,piega=1+.03*Math.sin(t/110);
 g.animazione??={scena:g.current_background,y,fase:0,verso:1,aria:false,atterra:-1e9,polvere:[]};
 if(t<TOCCA){x=ATTERRA_X+150*(1-u)**1.4+oscilla*1.6;y=a.y-560*(1-u)**1.25}
 else if(t<TIRA){ // tocca e ammortizza, la vela si affloscia alle spalle
  const v=(t-TOCCA)/(TIRA-TOCCA);
  x=ATTERRA_X;serie='atterra';i=v<.55?0:1;gradi=tra(oscilla,-66,dolce(v));piega=1-.45*Math.sin(v*Math.PI);
  if(!a.toccato){a.toccato=true;sollevaPolvere(g.animazione,x+32,y+92,16,2.4);scuoti(g,4,180,true)}
 }else if(t<SGANCIA){ // tallonate nella polvere mentre il vento lo tira
  const v=dolce((t-TIRA)/(SGANCIA-TIRA));
  x=tra(ATTERRA_X,fermo,v);serie='trascinato';i=Math.floor(t/110)%2;gradi=-66-4*Math.sin(t/90);piega=1.08+.06*Math.sin(t/60);
  if(Math.floor(t/33)%2)sollevaPolvere(g.animazione,x+46,y+92,2,1.6)
 }else{x=fermo;serie='atterra';i=t<SGANCIA+230?0:1;
  if(!a.sganciato){a.sganciato=true;g.velaVia={da:due,x:x+16,y:y+30}}
 }
 g.jonny_x=t<TOCCA?fermo:int(x);
 if(!a.sganciato){
  const lato=serie==='trascinato'?-10:serie==='atterra'?20:35;
  disegnaVela(ctx,x+lato,y+(serie==='paracadute'?28:serie==='trascinato'?40:44),gradi,piega)
 }
 disegnaPolvere(g.animazione,ctx);
 if(serie==='paracadute'){ // il corpo dondola appeso alle cinghie
  ctx.save();ctx.translate(x+35,y+28);ctx.rotate(-oscilla*.8*RAD);fotogramma(serie,i,ctx,-35,-28);ctx.restore()
 }else fotogramma(serie,i,ctx,int(x),int(y));
 if(t<600){ctx.fillStyle='rgba(0,0,0,'+(1-t/600)+')';ctx.fillRect(0,0,800,600)}
}
function disegnaVelaVia(g){ // sganciata, il vento se la porta via
 const v=g.velaVia,t=due-v.da;
 if(t>1300||g.current_background!==0){g.velaVia=null;return}
 const u=t/1300;
 disegnaVela(g.screen.ctx,v.x-60*u-420*u*u,v.y-40*u-190*u*u,-66-50*u,1-.35*Math.abs(Math.sin(t/140)))
}
