'use strict';
// Animazioni di Jonny: sceglie il fotogramma dal foglio creato da animazioni.py.
// Cambia solo il disegno: movimento, collisioni e danni restano quelli del gioco.
const TEMPI_COLPO=[45,90,150],MIRA_MS=380,TEMPI_FRUSTA=[70,130,180,270,350,430];

function fotogramma(serie,i,ctx,x,y,verso=1,perno=34,foglio=null){
 const A=foglio??(game?.costume&&ANIM_ALBATROS.serie[serie]?ANIM_ALBATROS:ANIM.serie[serie]?ANIM:ANIM_FUCILE.serie[serie]?ANIM_FUCILE:ANIMALI),n=A.serie[serie][0]+i,{w,h,ox,oy,colonne}=A;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(x+perno,y);ctx.scale(verso,1);
 ctx.drawImage(images[A.foglio].img,n%colonne*w,Math.floor(n/colonne)*h,w,h,-perno-ox,-oy,w,h);
 ctx.restore()
}
// Le scene che mostrano Jonny fermo usano lo stesso personaggio delle animazioni.
function preparaJonny(){
 const c=blank(80,100);
 fotogramma('fermo',0,c.getContext('2d'),0,0);
 images['jonny_fermo.png']=new Surface(c)
}
function sollevaPolvere(a,x,y,quanti,forza){
 for(let i=0;i<quanti;i++){
  const lato=i%2?1:-1;
  a.polvere.push({x:x+lato*random.uniform(2,12),y,vx:lato*random.uniform(.3,forza),vy:-random.uniform(.2,.9),nata:due,vita:random.uniform(220,420),l:random.randint(2,4)})
 }
}
function disegnaPolvere(a,ctx){
 a.polvere=a.polvere.filter(p=>due-p.nata<p.vita);
 for(const p of a.polvere){
  p.x+=p.vx;p.y+=p.vy;
  ctx.globalAlpha=.75*(1-(due-p.nata)/p.vita);
  ctx.fillStyle=p.l>2?'#d9c49a':'#b89b6c';
  ctx.fillRect(int(p.x),int(p.y),p.l,p.l)
 }
 ctx.globalAlpha=1
}
const passo=(tempi,t)=>{const i=tempi.findIndex(v=>t<v);return i<0?tempi.length:i};

function disegnaJonny(g,x,y){
 const ctx=g.screen.ctx,id=g.current_background;
 let a=g.animazione;
 if(!a||a.scena!==id)a=g.animazione={scena:id,y,fase:0,verso:1,aria:false,atterra:-1e9,polvere:[]};
 const cade=y-a.y>6,sospeso=id===8&&y<400&&!g.is_jumping,aria=g.is_jumping||cade||sospeso;
 a.y=y;
 const sx=g.keys.ArrowLeft,dx=g.keys.ArrowRight,corre=!!sx!==!!dx;
 const colpo=due-(g.ultimoColpo??-1e9),spara=colpo<MIRA_MS;
 const frustata=g.last_whip_time>0?due-g.last_whip_time:1e9,frusta=!spara&&frustata<TEMPI_FRUSTA.at(-1);
 if(corre)a.verso=sx?-1:1;

 if(a.aria&&!aria){a.atterra=due;sollevaPolvere(a,x+32,y+92,10,1.7)}
 if(!a.aria&&g.is_jumping)sollevaPolvere(a,x+32,y+92,5,1);
 a.aria=aria;
 if(corre&&!aria){
  const passi=ANIM.serie.corsa[1],prima=Math.floor(a.fase*2/passi);
  a.fase=mod(a.fase+(g.scatto?.72:.5),passi);
  if(Math.floor(a.fase*2/passi)!==prima)sollevaPolvere(a,x+32-a.verso*8,y+92,g.scatto?6:2,g.scatto?1.5:.6)
 }
 disegnaPolvere(a,ctx);
 const h=g.colpito,th=h?due-h.da:1e9;
 if(th<COLPITO_MS){disegnaColpito(g,h,th,x,y,aria);return}
 if(invulnerabile(g)&&Math.floor(due/50)%2)return; // lampeggia finche' non puo' essere ferito di nuovo

 let base='fermo',i=0;
 if(aria){
  const j=g.jump_count;base='salto';
  i=!g.is_jumping?3:j>11?0:j>4?1:j>-4?2:j>-11?3:4
 }else if(corre){base=g.scatto&&!spara&&!frusta?'scatto':'corsa';i=Math.floor(a.fase)}
 if(disegnaMachete(g,ctx,x,y,a.verso,base,i))return; // machete.js
 if(g.parte2?.presa&&giraSoldato(g,ctx,x,y))return; // parte2_scudi.js
 if(pietraInMano(g,ctx,x,y,a.verso,base,i))return; // frusta.js
 if(balestraInMano(g,ctx,x,y,a.verso,base,i))return; // alba.js
 if(!frusta&&fucileInMano(g,ctx,x,y,a.verso,base,i))return; // baratti.js
 if((g.pistole2||g.costume)&&armiInMano(g,ctx,x,y,a.verso,base,i,colpo,spara,frusta))return; // parte2_armi.js
 if(spara||frusta){
  const n=spara?passo(TEMPI_COLPO,colpo):passo(TEMPI_FRUSTA,frustata),azione=spara?'spara':'frusta';
  if(base==='fermo')fotogramma(azione,n,ctx,x,y,a.verso);
  else fotogramma(base+'_'+azione+n,i,ctx,x,y,a.verso);
  if(frusta&&g.pietra)pietraInPunta(g,ctx,x,y,a.verso,base==='fermo'?azione:base+'_'+azione+n,base==='fermo'?n:i);
  return
 }
 if(base==='fermo'){
  const t=due-a.atterra;
  if(t<150){base='atterra';i=t<80?0:1}
  else{
   const f=Math.floor(due/160);
   i=f%8;
   if(i===2&&Math.floor(f/8)%3)i=1 // sbatte gli occhi ogni tre respiri
  }
 }
 fotogramma(base,i,ctx,x,y,a.verso)
}
