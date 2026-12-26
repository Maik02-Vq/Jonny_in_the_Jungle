'use strict';
// ---- Parte 2: le giungle volanti (basi) -----------------------------------------------------------------------------
// Comincia dopo i tre soli della scena 23: il Capitano sbarca sull'isola, Jonny scappa, Karu lo prende sul serpente.
// PARTE2=false: il gioco finisce con i titoli di coda, come online. La copia di TEST lo mette a true (crea_test.py).
// Ha un ciclo suo, con lo schermo che scorre, ma le mosse e le armi sono quelle del gioco (scena 24).
// Provvisori, in attesa dei disegni approvati: lo sfondo (la giungla della scena 1), i soldati in volo, la citta' lontana.
const PARTE2=false;
const SCENA_P2=24,TERRA_P2=494,LARGO_P2=800,ORLO_P2=3130,VERDI_P2=['#c9ffb0','#3fd06a','#17803c','#0c4a26'];
const terraP2=(g,x)=>g.parte2?.tappa==='drago'?dorsoP2(g.parte2,x):TERRA_P2;
const casoP2=(a,b)=>random.uniform(a,b);

// --- Gemme: la moneta della seconda parte, separata dai punti
function gemmaP2(ctx,x,y,k=1){
 ctx.save();ctx.translate(int(x),int(y));ctx.scale(k,k);
 for(const [l,h,c] of[[9,11,'#0a2414'],[7,9,VERDI_P2[2]],[5,7,VERDI_P2[1]]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-l,-h*.35);ctx.lineTo(-l*.5,-h);ctx.lineTo(l*.5,-h);ctx.lineTo(l,-h*.35);ctx.lineTo(0,h);ctx.fill()}
 ctx.fillStyle=VERDI_P2[0];ctx.fillRect(-3,-6,4,3);ctx.fillStyle='#ffffff';ctx.fillRect(-3,-6,2,2);ctx.restore()
}
function lasciaGemme(q,x,y,n){for(let i=0;i<n;i++)q.gemme.push({x,y,vx:casoP2(-2.4,2.4),vy:casoP2(-7,-4),da:due})}
function muoviGemme(g,q,ctx){
 const jx=g.jonny_x+34,jy=g.jonny_y+50;
 q.gemme=q.gemme.filter(p=>{
  const t=due-p.da,d=Math.hypot(jx-p.x,jy-p.y),suolo=terraP2(g,p.x)-10;
  if(t>420&&d<110){const v=min(d,9);p.x+=(jx-p.x)/d*v;p.y+=(jy-p.y)/d*v} // vicino a Jonny gli corrono incontro
  else{p.vy+=.42;p.x+=p.vx;p.y+=p.vy;if(p.y>=suolo){p.y=suolo;p.vy=p.vy>2?-p.vy*.45:0;p.vx*=.6}}
  if(t>420&&d<26){g.gemme=(g.gemme||0)+1;g.gemmaDa=due;suono('gemma',.4);schegge(g,p.x,p.y,6,VERDI_P2,2.4);return false}
  if(p.x<-60||t>14000)return false;
  if(t<11000||Math.floor(due/90)%2){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x,p.y,24,'90,255,140',.4);ctx.restore();gemmaP2(ctx,p.x,p.y+Math.sin(due/200+p.da)*2);const z=onda(due+p.da,1.6);if(z>.6)stella(ctx,p.x+5,p.y-7,int(5*z))}
  return true
 })
}
function stellaPunti(c,x,y){for(const [r,t] of[[12,'#1a0d14'],[8.5,'#ffd84a'],[4.5,'#fffbe0']]){c.fillStyle=t;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}}
const monetaP2=g=>PARTE2&&g.gemme!=null;
function gemmeHud(g,c){ // chiamata da disegnaHud: a destra del disco del sole
 if(!monetaP2(g))return;
 const t=due-(g.gemmaDa??-1e9),k=t<240?1+.35*Math.sin(t/240*Math.PI):1,s=scritta('X'+g.gemme,2,'#ffffff','#7dffa0');
 gemmaP2(c,320,62,1.15*k);c.drawImage(s,334,51,s.width*1.25,s.height*1.25)
}

// --- Lo stato e i pezzi comuni
function nuovaP2(g,tappa){
 return g.parte2={tappa,fase:'',da:due,cam:0,alto:0,fatti:{},soldati:[],volanti:[],ganci:[],bombe:[],pallottole:[],gemme:[],frecce:[],scoppi:[],v:Object.assign(nuovoVolo(g),{fondo:1}),nave:{x:1150,y:-60,k:1.7},ondata:0,frase:null}
}
const vaiP2=(q,fase)=>{q.fase=fase;q.da=due};
function scorriP2(g,q,dx){ // la camera avanza: tutto quello che sta sullo schermo arretra
 q.cam+=dx;g.jonny_x-=dx;
 const f=g.frusta;for(const l of[g.bullets,g.schegge,g.animazione?.polvere,g.arco?.dardi,f?.onde,f?.scia,f?.numeri,q.soldati,q.volanti,q.pallottole,q.gemme,q.bombe,q.scoppi])for(const p of l??[]){p.x-=dx;p.scia?.forEach(s=>{s[0]-=dx})}
 if(g.colpito)g.colpito.x-=dx
}
function diceP2(q,testo,ms,chi,voce){q.frase={testo,ms,chi,da:due};if(voce)suono(voce,.6)}
function fraseP2(ctx,q){ // chi = funzione che dice dove sta la bocca di chi parla
 const f=q.frase;if(!f)return;
 const t=due-f.da;if(t>f.ms){q.frase=null;return}
 const [x,y]=f.chi();nuvoletta(ctx,f.testo,max(150,min(650,x)),max(84,y-104),t/26,[max(30,min(770,x)),y])
}
function scoppioP2(g,q,x,y,k=1){q.scoppi.push({x,y,k,da:due});suono('masso',.5);scuoti(g,6*k,260,true);schegge(g,x,y,int(18*k),['#ffffff','#ffe45c','#ff9a2a','#a03028','#5a3018'],5)}
function disegnaScoppiP2(ctx,q){
 q.scoppi=q.scoppi.filter(s=>due-s.da<380);
 for(const s of q.scoppi){const u=(due-s.da)/380;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x,s.y,120*s.k*(.5+u),'255,170,60',1-u);ctx.restore();ctx.globalAlpha=1-u;ctx.strokeStyle='#ffffff';ctx.lineWidth=8*(1-u)+1;ctx.beginPath();ctx.arc(s.x,s.y,90*s.k*Math.sqrt(u),0,7);ctx.stroke();ctx.globalAlpha=1}
}
// Le mosse di Jonny, come nel ciclo del gioco. alto = quanto e' sollevato dal suolo, che qui puo' muoversi.
function muoviJonnyP2(g,q,da,a){
 const k=g.keys;
 if(k.ArrowRight)g.jonny_x+=g.velocity;if(k.ArrowLeft)g.jonny_x-=g.velocity;
 g.jonny_x=max(da,min(a,g.jonny_x));
 if(!g.is_jumping){if(k.Space&&!g.inScena){g.is_jumping=true;g.jump_sound.stop();g.jump_sound.play()}}
 else if(g.jump_count>=-15){q.alto+=g.jump_count**2*.2*(g.jump_count>0?1:-1);g.jump_count--}
 else{g.is_jumping=false;g.jump_count=15}
 if(!g.is_jumping)q.alto=0;
 g.jonny_y=terraP2(g,g.jonny_x+34)-PIEDI-q.alto;
 if(k.KeyS&&!g.inScena&&due-g.last_whip_time>g.whip_cooldown&&puoFrustare(g)){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
}
function* chiudiQuadroP2(g,q,ctx,sopra){ // quello che sta davanti a tutto, poi il fotogramma
 drawPlayerAndFire(g);dardiAlba(g);dardiP2(g,q);
 for(const b of q.pallottole)pallottola(ctx,b.x,b.y,b.vx,b.vy);
 disegnaScoppiP2(ctx,q);disegnaSchegge(g);sopra?.();
 disegnaHud(g);disegnaDanni(g);disegnaNumeriFrusta(g);fraseP2(ctx,q);
 if(g.colpito&&g.colpito.da!==q.ferito){q.ferito=g.colpito.da;if(g.life>0)suono('jonny_colpito',.45,300)}
 applicaScossa(g);
 if(g.life<=0){spostaTela(0,0);yield* g.game_over()}
 yield 1000/60
}
const toccaJonny=(g,x,y,m=0)=>x>g.jonny_x+14-m&&x<g.jonny_x+54+m&&y>g.jonny_y+12-m&&y<g.jonny_y+94+m;
function feritoP2(g,danno,da){g.life-=danno;g.colpoDa=da>g.jonny_x+34?1:-1}
function pallottoleP2(g,q){
 q.pallottole=q.pallottole.filter(b=>{
  b.x+=b.vx;b.y+=b.vy;if(b.x<-20||b.x>820||b.y>620||b.y<-20)return false;
  if(q.tappa==='sbarco'&&b.y>TERRA_P2-4){schegge(g,b.x,TERRA_P2-4,6,['#e0a060','#8a5226','#5a3018'],2.4);return false}
  if(!g.inScena&&toccaJonny(g,b.x,b.y)){feritoP2(g,10,b.x-b.vx*9);return false}
  return true
 })
}

// --- I bersagli: soldati a terra e in volo. d = danno; i ganci si tagliano solo con la frusta
const viviP2=q=>[...q.soldati,...q.volanti].filter(s=>s.vita>0);
const riquadroP2=s=>s.vola?[s.x-34,s.y-52,68,104]:[s.x+8,s.y+4,64,96];
function ferisciP2(g,q,s,danno,x,y){
 if(s.vita<=0||s.stato==='corda'&&s.y<-60)return;
 s.vita-=danno;s.colpito=due;schegge(g,x,y,10,['#ffffff','#ffe45c','#ff9a2a','#a03028'],3);
 if(s.vita>0){suono('soldato_allarme',.35,200);return}
 s.vita=0;s.morto=due;s.lato=x<s.x+(s.vola?0:PERNO_S)?1:-1;g.score+=s.vola?80:60;suono('soldato_morte',.5);scuoti(g,3,120);
 lasciaGemme(q,s.x+(s.vola?0:PERNO_S),s.y+(s.vola?10:50),s.vola?2:1+s.i%2)
}
function dardiP2(g,q){ // la pistola si ferma sul primo, il dardo del sole li trapassa
 const vivi=viviP2(q),dentro=(s,x,y)=>{const [a,b,w,h]=riquadroP2(s);return x>a&&x<a+w&&y>b&&y<b+h};
 for(let i=g.bullets.length-1;i>=0;i--){const b=g.bullets[i],s=vivi.find(s=>s.vita>0&&dentro(s,b.x,b.y));if(s){g.bullets.splice(i,1);ferisciP2(g,q,s,50,b.x,b.y)}}
 for(const d of g.arco?.dardi??[]){
  for(const s of vivi)if(!d.colpiti.has(s)&&dentro(s,d.x,d.y)){d.colpiti.add(s);ferisciP2(g,q,s,50*DANNO_DARDO*d.forza,d.x,d.y);suono('sole',.3)}
  const n=q.nave;if(n.bersaglio&&!d.colpiti.has(n)&&Math.hypot(d.x-motoreP2(n)[0],d.y-motoreP2(n)[1])<46){d.colpiti.add(n);colpisciNave(g,q,d.x,d.y)}
 }
}
function frustaP2(g,area,colpita,forte){ // chiamata da colpisciConFrusta
 const q=g.parte2;if(!q)return;
 for(const s of viviP2(q))if(colpita(s,...riquadroP2(s)))ferisciP2(g,q,s,forte?100:g.pietra?100:50,s.x+(s.vola?0:PERNO_S),s.y+(s.vola?0:50));
 for(const h of q.ganci)if(h.preso&&!h.tagliato&&colpita(h,h.x-26,dorsoP2(q,h.x)-70,52,90))tagliaGancio(g,q,h)
}
// A chi mira la balestra da sola (alba.js)
function bersagliP2(g){const q=g.parte2;if(!q)return[];return[...viviP2(q).map(s=>[s.x+(s.vola?0:PERNO_S),s.y+(s.vola?0:46)]),...(q.nave.bersaglio?[motoreP2(q.nave)]:[])]}

// --- Soldati a terra
function calaSoldato(q,x,o={}){q.soldati.push({x,y:-140,vita:100,i:q.soldati.length,stato:'corda',da:due,verso:-1,colpito:-1e9,dist:casoP2(190,300),passo:casoP2(2.3,2.9),...o})}
function muoviSoldatoP2(g,q,s){
 const t=due-s.da,jx=g.jonny_x+34,sx=s.x+PERNO_S,d=abs(jx-sx),vai=stato=>{s.stato=stato;s.da=due};
 if(s.stato==='corda'){const u=min(1,t/680);s.y=tra(-140,TERRA_P2-94,u*u*.4+u*.6);if(u>=1){s.y=TERRA_P2-94;vai(s.fermo?'fermo':'corre');suono('golem_passo',.18);if(g.animazione)sollevaPolvere(g.animazione,sx,TERRA_P2-2,8,1.6)}return}
 if(s.stato==='fermo')return;
 s.verso=jx<sx?-1:1;
 if(s.insegue){ // corre addosso: chi cammina soltanto viene raggiunto
  if(d>34)s.x+=s.verso*s.passo;
  else if(q.alto<70&&due-(s.botta??-1e9)>900){s.botta=due;feritoP2(g,8,sx)}
  return
 }
 if(s.stato==='corre'){if(d>s.dist||sx<30||sx>770)s.x+=s.verso*s.passo*(d<s.dist?-1:1)*(sx<30||sx>770?-Math.sign(sx-400)*s.verso:1);else vai('riposo')}
 else if(s.stato==='riposo'){if(d>s.dist+110)vai('corre');else if(t>s.dist*2.2-80&&q.soldati.filter(o=>o.vita>0&&o.stato==='mira').length<2)vai('mira')}
 else if(s.stato==='mira'){if(t>AVVISO_S){vai('colpo');const [x,y]=boccaSoldato(s.x,s.y,s.verso);q.pallottole.push({x,y,vx:s.verso*5.4,vy:0});suono('soldato_sparo',.4)}}
 else if(s.stato==='colpo'&&t>COLPO_S)vai('riposo')
}
function disegnaSoldatoP2(ctx,s){
 const t=due-s.da,x=s.x+PERNO_S;
 if(s.vita<=0){
  const m=due-s.morto,u=min(1,m/420);ctx.save();ctx.globalAlpha=m<650?1:max(0,1-(m-650)/350);ctx.translate(x+s.lato*30*u,s.y+94-Math.sin(u*Math.PI)*22);ctx.rotate(s.lato*u*u*1.45);
  lampeggia(ctx,m<90?1:0,()=>figuraSoldato(ctx,'colpito',0,-PERNO_S,-94,s.verso));ctx.restore();return
 }
 if(s.stato==='corda'||due-s.scesoDa<500){ // la fune calata dal dirigibile
  ctx.strokeStyle='#26122c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+4,-10);ctx.lineTo(x+4+3*Math.sin(due/90),s.y+70);ctx.stroke();ctx.strokeStyle='#d9a060';ctx.lineWidth=2;ctx.stroke()
 }
 const f=Math.floor(due/260)%4,h=due-s.colpito;
 const [serie,i]=s.stato==='corda'?['asta',Math.floor(due/90)%4]:s.insegue||s.stato==='corre'?['corsa',Math.floor(due/62+s.i*3)%8]:s.stato==='mira'?['mira',f>>1]:s.stato==='colpo'?['colpo',passoColpo(t)]:s.stato==='fermo'?['mira',f>>1]:['riposo',f];
 ctx.fillStyle='rgba(20,24,30,.3)';if(s.stato!=='corda'){ctx.beginPath();ctx.ellipse(x,TERRA_P2-1,24,5,0,0,7);ctx.fill()}
 lampeggia(ctx,h<90?1:0,()=>figuraSoldato(ctx,h<150?'colpito':serie,h<150?0:i,s.x,s.y,s.verso));
 if(s.stato==='mira'){const [bx,by]=boccaSoldato(s.x,s.y,s.verso);lineaDiMira(ctx,bx,by,bx+s.verso*330,by,t);bagliore(ctx,bx,by,t)}
}

// --- Il dirigibile del Capitano, sopra gli alberi
function disegnaNaveP2(ctx,n,luce=null){
 if(luce!=null){ // il faro cerca Jonny
  const x=n.x+82*n.k,y=n.y+50*n.k;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.04*Math.sin(due/90);ctx.fillStyle='#ffd8a0';ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(luce-70,TERRA_P2+6);ctx.lineTo(luce+70,TERRA_P2+6);ctx.lineTo(x+6,y);ctx.fill();ctx.restore()
 }
 const h=due-(n.colpita??-1e9);lampeggia(ctx,h<110?.8:0,()=>disegnaDirigibile(ctx,n.x,n.y+7*Math.sin(due/700),n.k))
}
function bombaP2(q,x){q.bombe.push({x,da:due})}
function muoviBombe(g,q,ctx){ // un barile di polvere: prima il cerchio a terra, poi cade
 q.bombe=q.bombe.filter(b=>{
  const t=due-b.da,u=t/1050;
  if(t<1050){
   ctx.save();ctx.globalAlpha=.45+.4*(Math.floor(due/80)%2);ctx.strokeStyle='#ff4a30';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(b.x,TERRA_P2-2,tra(16,54,u),tra(4,11,u),0,0,7);ctx.stroke();ctx.restore();
   if(t>350){const y=tra(-30,TERRA_P2-18,((t-350)/700)**1.8);ctx.save();ctx.translate(int(b.x),int(y));ctx.rotate(t/160);for(const [l,c] of[[17,'#26122c'],[14,'#8a4a24']]){ctx.fillStyle=c;ctx.fillRect(-l,-l*.8,2*l,1.6*l)}ctx.fillStyle='#c98a2e';ctx.fillRect(-8,-12,4,24);ctx.fillRect(5,-12,4,24);ctx.fillStyle='#ffe45c';ctx.fillRect(12+int(2*Math.sin(due/30)),-3,5,5);ctx.restore()}
   return true
  }
  scoppioP2(g,q,b.x,TERRA_P2-16);if(!g.inScena&&abs(g.jonny_x+34-b.x)<66&&q.alto<80)feritoP2(g,12,b.x);
  for(const s of q.soldati)if(s.vita>0&&s.stato!=='corda'&&abs(s.x+PERNO_S-b.x)<66)ferisciP2(g,q,s,100,b.x,TERRA_P2-30);
  return false
 })
}

// --- Lo sfondo provvisorio: la giungla della scena 1 allo specchio, e l'orlo dell'isola in fondo
let orloP2;
function sfondoP2(ctx,g,q){
 const im=images['giungla.png'].img,n=4,primo=Math.floor(q.cam/LARGO_P2);
 if(q.cam>LARGO_P2*(n-2)){q.v.corsa+=1.2;fondoVolo(ctx,q.v)}
 for(let i=primo;i<=min(n-1,primo+1);i++){
  const x=int(i*LARGO_P2-q.cam);
  if(i===n-1){
   if(!orloP2){ // l'ultimo pezzo finisce frastagliato, nel vuoto
    orloP2=blank(LARGO_P2,600);const c=orloP2.getContext('2d');c.translate(LARGO_P2,0);c.scale(-1,1);c.drawImage(im,0,0,LARGO_P2,600);c.setTransform(1,0,0,1,0,0);
    const orlo=ORLO_P2-(n-1)*LARGO_P2;for(let y=0;y<600;y+=6){const dentro=y>484?(y-484)*.95:y<470?70+40*Math.sin(y/31)+26*Math.sin(y/11)+(y<150?-70*(1-y/150):0):6,l=int((orlo-dentro+casoP2(-7,7))/4)*4;c.clearRect(l,y,LARGO_P2,6);c.fillStyle=y>484?'#1a120e':'#12301e';c.fillRect(l-6,y,6,6)}
    c.fillStyle='#5cae34';c.fillRect(orlo-60,486,56,4);c.fillStyle='#2f7a2a';for(let x=orlo-60;x<orlo-4;x+=6)c.fillRect(x,490,4,4+int(8*caso(x)))
   }
   ctx.drawImage(orloP2,x,0)
  }else if(i%2){ctx.save();ctx.translate(x+LARGO_P2,0);ctx.scale(-1,1);ctx.drawImage(im,0,0,LARGO_P2,600);ctx.restore()}
  else ctx.drawImage(im,x,0,LARGO_P2,600)
 }
 foglieCadenti(ctx,4,470)
}

// --- Il serpente di Karu da cavalcare: nuota nell'aria verso destra, la strada e' un'onda ferma sullo schermo
const PASSO_D=2700,K_D=1.3,ALTO_D=508;
const ondaD=(q,x)=>{const c=q.calma??0;return ALTO_D+(q.giu??0)+tra(20,9,c)*Math.sin(x/190-due/640)+7*Math.sin(due/900)-max(0,x-560)*.42};
function serpeP2(q){
 const s=q.serpe??=nuovoSerpente([[0,0,0],[4,0,0]],{verso:-1,k:K_D});
 if(s.fatta!==due){s.fatta=due;const n=PASSO_D/PUNTO_S;s.strada=[];for(let i=0;i<=n;i++){const x=776-PASSO_D+i*PUNTO_S;s.strada.push([x,ondaD(q,x),0])}s.passi=PASSO_D-8;s.dx=q.dx??0;s.dy=0;s.bocca=.12+.1*max(0,Math.sin(due/700))}
 return s
}
const dorsoP2=(q,x)=>ondaD(q,x-(q.dx??0))-39*K_D;
const boccaKaru=q=>()=>{const c=q.serpe?.cav?.volto;return c??[590,300]};
function disegnaDrago(ctx,q){const s=serpeP2(q);disegnaSerpentone(ctx,s);karuInGroppa(ctx,s,q.karuPosa??'scocca',undefined,q.karuTira&&due-q.karuTira<160?1-(due-q.karuTira)/160:0)}
// Karu copre Jonny: una freccia per volta, sempre a segno
function karuTira(g,q,s){
 const a=q.serpe?.cav?.arco;if(!a)return;
 q.karuTira=due;q.frecce.push({x0:a[0],y0:a[1],x:a[0],y:a[1],s,da:due});suono('fendente',.5)
}
function muoviFrecceKaru(g,q,ctx){
 q.frecce=q.frecce.filter(f=>{
  const s=f.s,u=(due-f.da)/720,x=tra(f.x0,s.x+PERNO_S,u),y=tra(f.y0,s.y+40,u*u)-300*Math.sin(u*Math.PI),a=Math.atan2(y-f.y,x-f.x);
  if(u>=1){ferisciP2(g,q,s,200,x,y);suono('freccia_pianta',.5);return false}
  f.x=x;f.y=y;disegnaFrecciaK(ctx,x,y,a,.9);return true
 })
}

// --- Nemici in volo: soldati appesi a un aliante (provvisori) e ganci lanciati dal dirigibile
function volanteP2(q,o){q.volanti.push({vola:true,x:-90,y:200,vita:100,i:q.volanti.length,stato:'entra',da:due,colpito:-1e9,seme:casoP2(0,6),...o})}
function muoviVolante(g,q,s){
 const t=due-s.da,vai=stato=>{s.stato=stato;s.da=due},bx=s.tx+26*Math.sin(due/900+s.seme),by=s.ty+16*Math.sin(due/520+s.seme*2);
 s.x=tra(s.x,bx,s.stato==='entra'?.03:.05);s.y=tra(s.y,by,.04);s.verso=g.jonny_x+34<s.x?-1:1;
 if(s.stato==='entra'&&t>1500)vai('plana');
 else if(s.stato==='plana'&&t>s.attesa&&!q.volanti.some(o=>o.vita>0&&o.stato==='mira')){vai('mira');s.mx=g.jonny_x+34;s.my=g.jonny_y+52}
 else if(s.stato==='mira'){if(t<420){s.mx=g.jonny_x+34;s.my=g.jonny_y+52}else if(t>AVVISO_S+150){vai('plana');s.attesa=casoP2(1500,2400);const l=Math.hypot(s.mx-s.x,s.my-s.y)||1;q.pallottole.push({x:s.x+s.verso*22,y:s.y+12,vx:(s.mx-s.x)/l*5.6,vy:(s.my-s.y)/l*5.6});suono('soldato_sparo',.4)}}
}
function disegnaVolante(ctx,s){
 const m=s.vita<=0?due-s.morto:-1;if(m>1300)return;
 const cade=m>=0?m*m*.00042:0,k=.62;
 ctx.save();ctx.translate(int(s.x+(m>=0?s.lato*m*.05:0)),int(s.y+cade));if(m>=0){ctx.rotate(s.lato*m*.0016);ctx.globalAlpha=max(0,1-m/1300)}ctx.scale(s.verso,1);
 lampeggia(ctx,due-s.colpito<90?1:0,()=>{pezzoVolo(ctx,'ala_stabile',4,-52,2*Math.sin(due/210+s.seme),k*1.1,k*1.1);ctx.fillStyle='#26122c';ctx.fillRect(-2,-50,4,24);figuraSoldato(ctx,m>=0||due-s.colpito<150?'colpito':s.stato==='mira'?'mira':'riposo',0,-PERNO_S,-46,1,.86)});
 ctx.restore();
 if(s.stato==='mira'&&m<0){const x=s.x+s.verso*22,y=s.y+12,t=due-s.da,l=Math.hypot(s.mx-x,s.my-y)||1,z=(l+30)/l;lineaDiMira(ctx,x,y,x+(s.mx-x)*z,y+(s.my-y)*z,t);bagliore(ctx,x,y,t)}
}
const GANCIO_MS=5200;
function lanciaGancio(q,x){q.ganci.push({x,da:due,preso:false})}
function tagliaGancio(g,q,h){h.tagliato=due;g.score+=50;suono('legno_spezza',.6);suono('corda',.5);scuoti(g,4,180);const y=dorsoP2(q,h.x);schegge(g,h.x,y-20,18,LAMPO,5);lasciaGemme(q,h.x,y-24,1)}
function muoviGanci(g,q,ctx){ // la catena parte dal dirigibile, si pianta sul dorso e tira: si spezza con la frusta
 const n=q.nave;
 q.ganci=q.ganci.filter(h=>{
  const t=due-h.da,y=dorsoP2(q,h.x)-4,u=min(1,max(0,t-700)/420),ox=n.x+40*n.k,oy=n.y+46*n.k;
  if(t<700){ctx.save();ctx.globalAlpha=.5+.4*(Math.floor(due/80)%2);ctx.strokeStyle='#ff4a30';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(h.x,y+2,30,8,0,0,7);ctx.stroke();ctx.restore();return true}
  if(h.tagliato&&due-h.tagliato>500)return false;
  if(u>=1&&!h.preso){h.preso=due;suono('masso',.45);suono('corda',.5);scuoti(g,6,260);schegge(g,h.x,y,14,['#48a668','#70d074','#ffd84a','#ffffff'],4);if(!g.inScena&&abs(g.jonny_x+34-h.x)<30&&q.alto<60)feritoP2(g,8,h.x-20)}
  const via=h.tagliato?(due-h.tagliato)/500:0,hx=tra(ox,h.x,u*(1-via)),hy=tra(oy,y,u*(1-via))+60*via,tesa=h.preso&&!via?3*Math.sin(due/28):14*(1-u);
  ctx.save();ctx.globalAlpha=1-via;for(let i=1;i<26;i++){const a=i/26;ctx.fillStyle=i%2?'#30344a':'#8a90a8';ctx.fillRect(int(tra(ox,hx,a))-3,int(tra(oy,hy,a)+Math.sin(a*Math.PI)*tesa)-3,7,6)}
  ctx.translate(hx,hy);for(const [l,c] of[[9,'#1a1420'],[5,'#a8aec4']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(-6,-22);ctx.lineTo(0,4);ctx.moveTo(-15,-6);ctx.quadraticCurveTo(-12,8,0,5);ctx.quadraticCurveTo(14,8,15,-8);ctx.stroke()}ctx.restore();
  if(h.preso&&!h.tagliato){
   const r=(due-h.preso)/GANCIO_MS;cornice(ctx,int(h.x-30),int(y-62),60,7);ctx.fillStyle=r>.6?'#ef3524':'#ffb21f';ctx.fillRect(int(h.x-30),int(y-62),60*(1-r),7);
   if(r>=1){h.tagliato=due;feritoP2(g,14,h.x);suono('mostro_ruggito',.5);scuoti(g,10,500)}
  }
  return true
 })
}
const motoreP2=n=>[n.x-52*n.k,n.y+28*n.k];
function colpisciNave(g,q,x,y){
 const n=q.nave;n.vita--;n.colpita=due;g.score+=100;scoppioP2(g,q,x,y,.9);lasciaGemme(q,min(x,500),y,2);
 if(n.vita<=0){n.bersaglio=false;n.rotta=due;suono('eruzione',.6);scoppioP2(g,q,x,y,1.6)}
}
function fumoNave(ctx,n){ // piu' colpi, piu' fumo
 const q=n.rotta?1:1-n.vita/n.tutta;if(!q)return;const [x,y]=motoreP2(n);
 for(let i=0;i<int(6+10*q);i++){const u=(due/900+caso(i))%1,l=10+34*u*q;ctx.globalAlpha=.8*(1-u);ctx.fillStyle=u<.3&&n.rotta?'#ff8a2a':u<.5?'#3a3440':'#6d6872';ctx.fillRect(int(x-150*u-l/2),int(y-50*u+10*caso(i+4)-l/2),int(l),int(l))}ctx.globalAlpha=1
}

// --- Scena 1: lo sbarco e la fuga
const ONDATE_P2=[[430,640],[120,560,700]];
function* sbarcoP2(g,q,daFuga){
 const ctx=g.screen.ctx,n=q.nave,una=(k,o)=>volta(q,k,o);
 vaiP2(q,daFuga?'fuga':'arriva');if(daFuga)Object.assign(n,{x:520,y:62});
 while(q.tappa==='sbarco'){
  const t=due-q.da;pygame.event.get();g.keys=g.inScena?{}:{...keys,...tap};
  if(q.fase==='orlo')g.jonny_x=tra(g.jonny_x,min(g.jonny_x,346),.1);
  advanceBullets(g);
  sfondoP2(ctx,g,q);
  const vivi=q.soldati.filter(s=>s.vita>0);
  if(q.fase==='arriva'){ // l'ombra, poi il dirigibile sopra gli alberi
   ctx.fillStyle='rgba(8,14,30,'+.28*fascia01(t,300,1900)+')';ctx.fillRect(0,0,800,600);
   if(una('ombra',t>300)){suono('ombra',.6);suono('terremoto',.3);scuoti(g,3,2200)}
   n.x=tra(1150,520,dolce((t-900)/2400));n.y=62;
   if(una('voce',t>3300))diceP2(q,'There! The boy from the hut!\nThe Captain wants that feather!',2900,()=>[n.x+70,n.y+96],'soldato_voce_1');
   if(t>4300){vaiP2(q,'ondata');q.ondata=0}
  }else if(q.fase==='ondata'){
   const o=ONDATE_P2[q.ondata];
   if(o)o.forEach((x,i)=>{if(una('cala'+q.ondata+i,t>i*420))calaSoldato(q,x-PERNO_S)});
   if(o&&t>o.length*420+900&&!vivi.length){q.ondata++;q.da=due}
   if(!o){vaiP2(q,'fuga');diceP2(q,'More ropes! Bring them ALL down!',2300,()=>[n.x+70,n.y+96],'soldato_voce_2')}
  }else if(q.fase==='fuga'){ // troppi: si corre. Dietro inseguono, davanti ne calano altri, dall'alto piovono barili
   if(una('segna',true))q.prossimo=due+700;
   if(due>q.prossimo&&vivi.filter(s=>s.insegue).length<3){q.prossimo=due+2100;calaSoldato(q,max(-90,g.jonny_x-casoP2(330,430)),{insegue:true,passo:casoP2(3.5,4.3)})}
   for(const m of[620,1180,1760,2260])if(una('davanti'+m,q.cam>m)){calaSoldato(q,690);if(m>1000)calaSoldato(q,800)}
   if(q.cam>240&&due>(q.barile??0)){q.barile=due+1900;bombaP2(q,min(770,g.jonny_x+34+casoP2(90,190)))}
   if(g.jonny_x+q.cam>ORLO_P2-110){vaiP2(q,'orlo');g.inScena=true;clearKeys();q.bombe=[];q.pallottole=[]}
  }else if(q.fase==='orlo'){ // l'isola e' finita: circondato, poi arriva Karu
   if(una('blocco',true)){q.soldati=[];[20,96,176].forEach((x,i)=>calaSoldato(q,x-PERNO_S,{fermo:true,verso:1,da:due+300+i*260}))}
   if(una('resa',t>1500))diceP2(q,'Nowhere to run, kid.\nHand over the feather!',2700,()=>[180,404],'soldato_voce_1');
   if(una('ruggito',t>3700)){suono('mostro_ruggito',.8);scuoti(g,8,900)}
   q.giu=tra(620,74,dolce((t-3700)/1700));q.dx=tra(-260,0,dolce((t-3700)/1700));q.karuPosa=t<7100?'su':'scocca';
   if(t>5500)vivi.forEach((s,i)=>{if(una('tiro'+s.i,t>5500+i*430))karuTira(g,q,s)});
   if(una('karu',t>7100))diceP2(q,'JUMP, TRAVELER!\nTHEY WILL NOT HAVE THE FEATHER.',60000,boccaKaru(q));
   if(t>7700&&(tap.Space||keys.Space||t>16000)){q.frase=null;vaiP2(q,'salto');q.salto=[g.jonny_x,g.jonny_y];g.is_jumping=true;suono('jonny_salto',.5)}
  }else if(q.fase==='salto'){
   const u=min(1,t/760);g.jonny_x=tra(q.salto[0],430,u);g.jonny_y=tra(q.salto[1],dorsoP2(q,464)-PIEDI,u*u)-130*Math.sin(u*Math.PI);g.jump_count=int(tra(12,-12,u));
   if(u>=1){suono('golem_passo',.4);scuoti(g,5,200);schegge(g,464,dorsoP2(q,464),14,['#48a668','#70d074','#ffd84a'],4);g.is_jumping=false;g.jump_count=15;g.inScena=false;clearKeys();q.tappa='drago';return}
  }
  // camera
  const fine=ORLO_P2-430;
  if(q.fase==='fuga'&&g.jonny_x>330&&q.cam<fine){const d=min(g.jonny_x-330,fine-q.cam,8);scorriP2(g,q,d)}
  else if(['orlo'].includes(q.fase)&&q.cam<fine)scorriP2(g,q,min(6,fine-q.cam));
  if(q.fase==='fuga')n.x=tra(n.x,560+90*Math.sin(due/1500),.04);
  if(['orlo','salto'].includes(q.fase)){n.x=tra(n.x,150,.02);n.y=tra(n.y,40,.02)}
  for(const s of q.soldati)if(s.vita>0&&due>=s.da)muoviSoldatoP2(g,q,s);
  q.soldati=q.soldati.filter(s=>s.vita>0?s.x>-260:due-s.morto<1000);
  if(q.serpe||q.fase==='orlo'&&t>3700)disegnaDrago(ctx,q);
  disegnaNaveP2(ctx,n,['arriva','ondata','fuga'].includes(q.fase)?g.jonny_x+34+40*Math.sin(due/600):null);
  for(const s of q.soldati)if(due>=s.da)disegnaSoldatoP2(ctx,s);
  frustataColpisce(g);aggiornaFrusta(g);
  if(!['orlo','salto'].includes(q.fase))muoviJonnyP2(g,q,6,q.fase==='fuga'?760:724);
  else if(q.fase==='orlo'){g.is_jumping=false;g.jump_count=15;q.alto=0;g.jonny_y=TERRA_P2-PIEDI;if(g.animazione)g.animazione.verso=t>5000?1:-1}
  muoviBombe(g,q,ctx);muoviGemme(g,q,ctx);muoviFrecceKaru(g,q,ctx);pallottoleP2(g,q);
  yield* chiudiQuadroP2(g,q,ctx,()=>{
   if(q.fase==='arriva'&&due-g.parte2Da<3600)titoloP2(ctx,due-g.parte2Da);
   if(q.fase==='fuga'&&q.cam<500){consiglio(g,q.cam<20&&due-q.da>3000?'TOO MANY! DOUBLE-TAP RIGHT TO RUN':'TOO MANY! RUN');frecciaDestra(ctx,730,430)}
   if(q.fase==='orlo'&&t>7700)invitoF(ctx,q,'SPACE: JUMP!',400,250,6)
  })
 }
}
function titoloP2(ctx,t){fasciaTitolo(ctx,t,'THE FLYING JUNGLES','PART TWO','#7dffa0');}

// --- Scena 2: in volo sul serpente. Karu guida, Jonny in piedi sul dorso spara e frusta
const VOLO_P2=[
 q=>{volanteP2(q,{tx:130,ty:210,attesa:900});volanteP2(q,{y:330,tx:240,ty:130,attesa:2100})},
 q=>{lanciaGancio(q,250);volanteP2(q,{tx:120,ty:180,attesa:2600})},
 q=>{volanteP2(q,{tx:110,ty:240,attesa:900});volanteP2(q,{x:890,y:60,tx:650,ty:160,attesa:1900});volanteP2(q,{y:80,tx:330,ty:150,attesa:3000})},
 q=>{lanciaGancio(q,150);q.dopo=[[1500,()=>lanciaGancio(q,380)]];volanteP2(q,{x:890,y:90,tx:620,ty:140,attesa:1700})},
 q=>{Object.assign(q.nave,{bersaglio:true,vita:4,tutta:4});q.assalto=due}
];
function* dragoP2(g,q,daCapo){
 const ctx=g.screen.ctx,n=q.nave,una=(k,o)=>volta(q,k,o);let scoglio=daCapo?null:0;
 vaiP2(q,'parte');q.karuPosa='scocca';if(daCapo){q.giu=74;Object.assign(n,{x:-200,y:110})}
 g.inScena=false;q.volanti=[];q.ganci=[];q.bombe=[];q.pallottole=[];q.soldati=[];
 while(q.tappa==='drago'){
  const t=due-q.da;pygame.event.get();g.keys=g.inScena?{}:{...keys,...tap};
  advanceBullets(g);
  q.giu=tra(q.giu??0,0,.02);q.dx=0;q.v.corsa+=q.fase==='citta'?3.2:7;q.v.passo=1;
  fondoVolo(ctx,q.v);
  if(scoglio!=null){ // l'isola resta indietro
   scoglio+=2+scoglio*.03;const x=int((3*LARGO_P2)-q.cam-scoglio);if(x<-LARGO_P2)scoglio=null;else{const p=int(2*LARGO_P2-q.cam-scoglio);if(p>-LARGO_P2)ctx.drawImage(images['giungla.png'].img,p,0,LARGO_P2,600);ctx.drawImage(orloP2,x,0)}
  }
  if(q.fase==='citta')cittaLontana(ctx,t);
  // il dirigibile insegue: lontano dietro, poi addosso
  const vicina=q.assalto&&!n.rotta;
  n.x=tra(n.x,n.rotta?-420:vicina?150+30*Math.sin(due/1300):q.fase==='parte'?-60:60+30*Math.sin(due/1700),n.rotta?.008:.015);n.y=tra(n.y,n.rotta?330:vicina?150:96,.015);n.k=tra(n.k,vicina?1.75:1.15,.02);
  if(n.x>-330){if(n.vita!=null)fumoNave(ctx,n);disegnaNaveP2(ctx,n)}
  if(q.fase==='parte'){
   if(una('dice',t>500))diceP2(q,'HOLD ON! MY CITY IS CLOSE.',2600,boccaKaru(q));
   if(una('seguono',t>3300)){diceP2(q,'THE CAPTAIN FOLLOWS US.\nKEEP THEM OFF THE SERPENT!',3000,boccaKaru(q));suono('ombra',.4)}
   if(t>4600){vaiP2(q,'lotta');q.ondata=0;VOLO_P2[0](q)}
  }else if(q.fase==='lotta'){
   if(q.dopo)q.dopo=q.dopo.filter(([ms,fa])=>t>ms?(fa(),false):true);
   const assalto=q.ondata===VOLO_P2.length-1;
   if(assalto&&n.bersaglio&&due>(q.prossimo??q.assalto+2600)){q.prossimo=due+casoP2(4200,5200);if(q.volanti.filter(s=>s.vita>0).length<2)volanteP2(q,{x:890,y:80,tx:random.randint(560,680),ty:random.randint(100,150),attesa:1200});if(!q.ganci.length)lanciaGancio(q,random.randint(160,400))}
   if(t>1200&&!q.volanti.some(s=>s.vita>0)&&!q.ganci.length&&!q.dopo?.length&&(!assalto||n.rotta)){
    if(assalto){vaiP2(q,'citta');q.calma=1}else{q.ondata++;q.da=due;VOLO_P2[q.ondata](q)}
   }
   if(una('ganci',q.ganci.some(h=>h.preso)))diceP2(q,'A CHAIN! WHIP IT!',2200,boccaKaru(q));
   if(una('motore',!!q.assalto&&due-q.assalto>900))diceP2(q,'THE ENGINE! USE THE SUN CROSSBOW!',3200,boccaKaru(q))
  }else if(q.fase==='citta'){
   if(una('ecco',t>1700)){diceP2(q,'THERE. MY PEOPLE LIVE\nON THE GREAT ALBATROSS.',3600,boccaKaru(q));suono('arrivo_luce',.5)}
   if(t>9000)return
  }
  for(const s of q.volanti)if(s.vita>0)muoviVolante(g,q,s);
  q.volanti=q.volanti.filter(s=>s.vita>0||due-s.morto<1300);
  for(const s of q.volanti)disegnaVolante(ctx,s);
  disegnaDrago(ctx,q);
  frustataColpisce(g);aggiornaFrusta(g);
  muoviJonnyP2(g,q,20,452); // davanti c'e' Karu
  muoviGanci(g,q,ctx);muoviGemme(g,q,ctx);pallottoleP2(g,q);
  yield* chiudiQuadroP2(g,q,ctx,()=>{
   davantiVolo(ctx,q.v);
   if(n.bersaglio){const [x,y]=motoreP2(n),r=34+6*Math.sin(due/90);ctx.strokeStyle='#ffe45c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();consiglio(g,'HOLD A, AIM AT THE ENGINE, LET GO');n.life=100*n.vita/n.tutta;barraNemico(g,n,480,32,300,'THE AIRSHIP')}
   else if(q.ganci.some(h=>h.preso&&!h.tagliato))consiglio(g,'S: WHIP THE CHAIN');
   else if(q.fase==='lotta'&&!q.ondata&&t>700)consiglio(g,g.arco?.tesa!=null?(g.arco.piena?'NOW LET GO!':'KEEP HOLDING A...'):'HOLD A: THE CROSSBOW AIMS BY ITSELF');
   if(q.fase==='citta'&&t>5600){const z=fascia01(t,5600,6200),s=scritta('TO BE CONTINUED...',5,'#ffffff','#7dffa0');ctx.globalAlpha=z;ctx.drawImage(s,int(400-s.width/2),250);const m=scritta('GEMS: '+(g.gemme||0),3,'#ffffff','#7dffa0');ctx.drawImage(m,int(400-m.width/2),310);ctx.globalAlpha=1}
   const b=q.fase==='citta'?fascia01(t,8100,8900):0;if(b>0){ctx.fillStyle='rgba(0,0,0,'+b+')';ctx.fillRect(0,0,800,600)}
  })
 }
}
function cittaLontana(ctx,t){ // provvisoria: la sagoma dell'albatros gia' vista nella scena 23, contro il sole
 const u=dolce(t/4200),im=images['ombra_albatros.png'].img,k=tra(1,2.3,u),x=tra(860,560,u),y=tra(190,196,u)+8*Math.sin(t/900);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,330*u+60,'255,220,140',.55*u);ctx.restore();
 ctx.save();ctx.globalAlpha=.85*u;ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.scale(k,k*(1+.05*Math.sin(t/420)));ctx.drawImage(im,-im.width/2,-im.height/2);ctx.restore()
}

// --- L'ordine: da = 'fuga' o 'drago' quando si riparte da un checkpoint
function* parte2(g,da){
 const q=nuovaP2(g,da==='drago'?'drago':'sbarco');g.parte2Da=due;
 Object.assign(g,{current_background:SCENA_P2,gemme:g.gemme||0,inScena:false,is_jumping:false,jump_count:15,jonny_x:da==='drago'?300:220,jonny_y:TERRA_P2-PIEDI,life:100,vita:100,schegge:[],scossa:null,colpito:null,animazione:null,arco:null,last_whip_time:0,scatto:null,balestra:true});
 g.bullets.length=0;clearKeys();
 if(da!=='drago')yield* sbarcoP2(g,q,da==='fuga');
 yield* dragoP2(g,q,da==='drago');
 q.finita=true;g.inScena=false;spostaTela(0,0);clearKeys()
}
function* riprendiP2(g,da){ // dai checkpoint: la seconda parte, poi i titoli
 yield* parte2(g,da);
 yield* g.show_final_credits_on_image(g.screen,load_image('Credits.png',[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]));
 throw finished
}
const puntoP2=g=>{const q=g.parte2;return!q||q.finita||g.inScena?null:q.fase==='arriva'?null:q.tappa==='drago'?'p2_drago':q.fase==='fuga'?'p2_fuga':'p2'};
