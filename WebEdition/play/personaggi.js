'use strict';
// ---- Scena 2: il sentiero in prospettiva -----------------------------------
// Jonny ha una posizione sul terreno (x, piedi) e rimpicciolisce verso la casa.
const PORTA={x:412,soglia:402,dentro:373};
const scalaSentiero=p=>.56+(p-395)*.0031;
function limitiSentiero(p){
 if(p<=440)return[175,575];
 const centro=410+(p-395)*.05,meta=28+(p-395)*.2,k=min(1,(p-440)/35);
 return[175+(centro-meta-175)*k,575+(centro+meta-575)*k]
}
function camminaSentiero(g){
 let s=g.sentiero;
 if(!s)s=g.sentiero={x:419,p:572,vista:'spalle',verso:1,fase:0,passo:false,alto:0,entra:0,polvere:[]};
 const k=scalaSentiero(s.p),su=g.keys.ArrowUp,giu=g.keys.ArrowDown,sx=g.keys.ArrowLeft,dx=g.keys.ArrowRight;
 s.passo=false;
 if(s.entra){
  s.entra++;s.passo=true;s.vista='spalle';s.fase+=.35;s.alto=0;
  s.x+=(PORTA.x-s.x)*.12;s.p+=(PORTA.dentro-s.p)*.05;
 }else{
  if(!!su!==!!giu){
   s.p=max(400,min(585,s.p+(su?-2.1:2.1)*k));s.passo=true;s.vista=su?'spalle':'fronte'
  }
  if(!!sx!==!!dx){
   s.x+=(sx?-3:3)*k;s.verso=sx?-1:1;s.passo=true;
   if(!!su===!!giu)s.vista='lato'
  }
  const [a,b]=limitiSentiero(s.p);
  s.x=max(a,min(b,s.x));
  if(s.passo){
   const prima=Math.floor(s.fase/6);
   s.fase+=s.vista==='lato'?.5:.36;
   if(Math.floor(s.fase/6)!==prima&&!g.is_jumping)sollevaPolvere(s,s.x,s.p-2,2,.5)
  }
  // Il salto usa lo stesso arco del gioco, ridotto con la distanza.
  if(g.is_jumping)s.alto=max(0,s.alto+g.jump_count**2*.2*(g.jump_count>0?1:-1));else s.alto=0;
  if(!g.is_jumping&&s.p<=PORTA.soglia&&abs(s.x-PORTA.x)<30)s.entra=1
 }
 // Posizione per il resto del gioco: lontana dai bordi che cambiano scena.
 g.jonny_x=s.x-34;g.jonny_y=380;
 if(s.entra<48)return false;
 g.sentiero=null;return true
}
function boccaSentiero(g){
 const s=g.sentiero,k=scalaSentiero(s.p);
 return{x:s.x+(s.verso>0?45*k:-45*k-5),y:s.p-(94-39)*k-s.alto*k*.55-2,verso:s.verso}
}
function figuraScalata(serie,i,ctx,x,piedi,verso,k){
 const n=ANIM.serie[serie][0]+i,{w,h,ox,oy,colonne}=ANIM;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.translate(x,piedi);ctx.scale(verso*k,k);
 ctx.drawImage(images['jonny_animazioni.png'].img,n%colonne*w,Math.floor(n/colonne)*h,w,h,-34-ox,-94-oy,w,h);
 ctx.restore()
}
function farfalle(ctx){
 const tinte=['#ffd84a','#ff8a5c','#8fd8ff'];
 for(let i=0;i<3;i++){
  const t=due/1000+i*7,x=170+i*215+Math.sin(t*.5+i)*70,y=455-i*18+Math.sin(t*1.3)*22+Math.sin(t*5)*3;
  const ala=Math.floor(due/90+i)%2?3:1;
  ctx.fillStyle=tinte[i];ctx.fillRect(int(x)-ala,int(y)-2,ala,4);ctx.fillRect(int(x)+1,int(y)-2,ala,4);
  ctx.fillStyle='#2a1830';ctx.fillRect(int(x),int(y)-2,1,5)
 }
}
function disegnaSentiero(g){
 const s=g.sentiero,ctx=g.screen.ctx;
 if(!s)return;
 const k=scalaSentiero(s.p),n=ANIM.serie.spalle[1],colpo=due-(g.ultimoColpo??-1e9);
 const frustata=g.last_whip_time>0?due-g.last_whip_time:1e9;
 farfalle(ctx);
 if(!s.entra&&s.p>420){ // freccia che indica la porta
  const y=300+Math.round(Math.sin(due/220)*4);
  ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(399,y-1);ctx.lineTo(425,y-1);ctx.lineTo(412,y+15);ctx.fill();
  ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(403,y+1);ctx.lineTo(421,y+1);ctx.lineTo(412,y+12);ctx.fill()
 }
 const ombra=1-min(.6,s.alto/400);
 ctx.fillStyle='rgba(30,20,40,'+(s.entra?.12:.3)*ombra+')';
 ctx.beginPath();ctx.ellipse(s.x,s.p-1,19*k*ombra,5*k*ombra,0,0,7);ctx.fill();
 disegnaPolvere(s,ctx);
 const piedi=s.p-s.alto*k*.55,f=Math.floor(mod(s.fase,n));
 if(s.entra>30)ctx.globalAlpha=max(0,1-(s.entra-30)/16);
 let serie,i,verso=1;
 if(colpo<MIRA_MS||frustata<TEMPI_FRUSTA.at(-1)){
  const spara=colpo<MIRA_MS,m=spara?passo(TEMPI_COLPO,colpo):passo(TEMPI_FRUSTA,frustata),nome=spara?'spara':'frusta';
  verso=s.verso;s.vista='lato';
  if(g.is_jumping){serie='salto_'+nome+m;i=2}
  else if(s.passo){serie='corsa_'+nome+m;i=f}
  else{serie=nome;i=m}
 }else if(s.vista==='lato'){
  verso=s.verso;
  if(g.is_jumping){const j=g.jump_count;serie='salto';i=j>11?0:j>4?1:j>-4?2:j>-11?3:4}
  else if(s.passo){serie='corsa';i=f}
  else{serie='fermo';i=[0,1,1,3,4,5,6,7][Math.floor(due/160)%8]}
 }else if(s.passo||g.is_jumping){serie=s.vista;i=g.is_jumping?3:f}
 else{serie=s.vista+'_fermo';i=Math.floor(due/640)%2}
 figuraScalata(serie,i,ctx,s.x,piedi,verso,k);
 ctx.globalAlpha=1
}

// ---- Nemici ----------------------------------------------------------------
function cadutaNemico(ctx,serie,i,x,y,verso,perno,t,dietro=-verso){
 const k=min(1,t/420);
 ctx.save();
 ctx.globalAlpha=t<700?1:max(0,1-(t-700)/350);
 ctx.translate(x+perno+dietro*22*k,y+94-Math.sin(k*Math.PI)*16);
 ctx.rotate(dietro*k*k*1.5);
 lampeggia(ctx,t<90&&Math.floor(t/30)%2===0?1:0,()=>fotogramma(serie,i,ctx,-perno,-94,verso,perno));
 ctx.restore()
}
// Chiamata subito dopo lo sfondo.
function disegnaNemici(g){
 const id=g.current_background,ctx=g.screen.ctx,ora=pygame.time.get_ticks();
 let a=g.nemiciAnimati;
 disegnaPaesaggio(g);
 if(!a||a.scena!==id)a=g.nemiciAnimati={scena:id,entrata:due,fase:0,vita:null,colpito:-1e9,visto:false,morte:null};
 animaliSconfitti(g,a);
 frustataColpisce(g);aggiornaFrusta(g);
 if(id===3){
  const s=g.nemico;
  if(s.alive){
   // Prima di sparare alza l'arma: il primo colpo arriva dopo che la scena e' visibile.
   if(!a.visto){a.visto=true;s.nemico_last_shot=ora-700}
   const t=ora-s.nemico_last_shot,ciclo=Math.floor(due/260)%4;
   let serie='soldato_mira',i=ciclo>>1;
   if(t<240){serie='soldato_colpo';i=t<70?0:t<140?1:2}
   else if(t>420&&t<1300){serie='soldato_riposo';i=ciclo===3&&Math.floor(due/1040)%2?2:ciclo}
   else if(t>=1300&&t<1510){serie='soldato_alza';i=Math.floor((t-1300)/70)}
   fotogramma(serie,i,ctx,s.x,s.y)
  }else if(a.visto){
   a.morte??=due;
   if(due-a.morte<1050)cadutaNemico(ctx,'soldato_colpo',2,s.x,s.y,1,40,due-a.morte,1)
  }
 }else if(id===4){
  const d=g.duello_indiano1;
  if(!d.alive&&a.vita!==null){
   a.morte??={t:due,x:d.x,y:d.y,verso:d.direction>0?1:-1};
   const m=a.morte,t=due-m.t;
   if(t<1050)cadutaNemico(ctx,'guerriero',5,m.x+9,m.y,m.verso,31,t)
  }
 }
}
// L'indiano saggio: aspetta con la lancia, esulta quando il guerriero cade, poi parla.
function disegnaAmico(g){
 const d=g.amico_indiano_data,a=g.nemiciAnimati,vinto=!g.duello_indiano1.alive,dx=g.jonny_x-d.x;
 const parla=vinto&&abs(dx)<100&&abs(g.jonny_y-d.y)<100,festa=a.morte?due-a.morte.t:1e9;
 let serie='amico',i=Math.floor(due/150)%8;
 if(festa<1500&&!(parla&&festa>700)){serie='amico_esulta';i=Math.floor(festa/110)%6}
 else if(parla){serie='amico_parla';i=Math.floor(due/125)%12}
 fotogramma(serie,i,g.screen.ctx,d.x,d.y,dx>20?-1:1,38)
}
function disegnaGuerriero(g,attacca){
 const d=g.duello_indiano1,a=g.nemiciAnimati,ctx=g.screen.ctx,serie=attacca?'guerriero_attacca':'guerriero';
 a.attacca=attacca;
 if(a.vita!==null&&d.life<a.vita)a.colpito=due;
 a.vita=d.life;
 a.fase=mod(a.fase+.5,ANIM.serie[serie][1]);
 ctx.save();
 lampeggia(ctx,due-a.colpito<70?.9:0,()=>fotogramma(serie,Math.floor(a.fase),ctx,d.x+9,d.y,d.direction>0?1:-1,31));
 ctx.restore()
}
// Vero se la scena e' cambiata durante il fotogramma: va ridisegnato prima di mostrarlo.
function fineFotogramma(g){
 if(g.scenaDisegnata!==g.current_background){for(const k in tap)delete tap[k];return true}
 if(g.current_background===7)disegnaFuga(g);
 suoniNemici(g);
 festeggiaTesori(g);
 disegnaSchegge(g);
 disegnaDanni(g);disegnaNumeriFrusta(g);
 if(g.velaVia)disegnaVelaVia(g);
 applicaScossa(g);
 const a=g.nemiciAnimati;
 if(g.current_background===3&&a&&due-a.entrata<450){
  const ctx=g.screen.ctx;ctx.fillStyle='rgba(0,0,0,'+(1-(due-a.entrata)/450)+')';ctx.fillRect(0,0,g.WINDOW_WIDTH,g.WINDOW_HEIGHT)
 }
 return false
}
