'use strict';
// ---- Parte 2: le giungle volanti (basi) -----------------------------------------------------------------------------
// Comincia dopo i tre soli della scena 23: il Capitano sbarca sull'isola, Jonny scappa, Karu lo prende sul serpente.
// PARTE2=false: il gioco finisce con i titoli di coda, come online. La copia di TEST lo mette a true (crea_test.py).
// Ha un ciclo suo, con lo schermo che scorre, ma le mosse e le armi sono quelle del gioco (scena 24).
// Le tappe: sbarco, strana (la giungla che combatte), ponte (che crolla), cima, drago, ragno e guida (parte2_ragno.js, fra strana e ponte), citta (parte2_citta.js, parte2_quartieri.js), attacco (parte2_attacco.js), duello (parte2_duello.js) e finale (parte2_finale.js). Fondali approvati: assets/p2_*.
const PARTE2=false;
const SCENA_P2=24,SUOLI_P2={sbarco:446,strana:415,ponte:517,cima:308,drago:494},VERDI_P2=['#c9ffb0','#3fd06a','#17803c','#0c4a26'];
let TERRA_P2=SUOLI_P2.sbarco; // l'altezza del suolo della tappa
// I disegni si caricano solo dove la parte 2 e' accesa.
if(PARTE2)for(const n of['paura','sbarco','giungla','cielo','ponte','cima','rupe','foglia_grande','foglia_media','foglia_piccola','fiore_aperto','fiore_chiuso','scimmia','rana','scarabeo','soldato_aliante','soldato_elica','citta_lontana'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
const disP2=n=>images['p2_'+n+'.png'].img;
const terraP2=(g,x)=>g.parte2?.ragno?.sopra?schienaFe(g.parte2.ragno,x):g.parte2?.tappa==='drago'?dorsoP2(g.parte2,x):TERRA_P2;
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
  if(p.ferma&&d<90)p.ferma=false,p.da=due-500;
  if(t>420&&d<(['cima','attacco','guida'].includes(q.tappa)?700:110)){const v=min(d,q.tappa==='guida'?17:9);p.x+=(jx-p.x)/d*v;p.y+=(jy-p.y)/d*v} // vicino a Jonny gli corrono incontro
  else if(!p.ferma){p.vy+=.42;p.x+=p.vx;p.y+=p.vy;if(p.y>=suolo){p.y=suolo;p.vy=p.vy>2?-p.vy*.45:0;p.vx*=.6}}
  if(t>420&&d<26){g.gemme=(g.gemme||0)+1;g.gemmaDa=due;suono('gemma',.4);schegge(g,p.x,p.y,6,VERDI_P2,2.4);return false}
  if(p.x<-60||t>14000&&!p.ferma)return false;
  if(t<11000||p.ferma||Math.floor(due/90)%2){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x,p.y,24,'90,255,140',.4);ctx.restore();gemmaP2(ctx,p.x,p.y+Math.sin(due/200+p.da)*2);const z=onda(due+p.da,1.6);if(z>.6)stella(ctx,p.x+5,p.y-7,int(5*z))}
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
 return g.parte2={tappa,fase:'',da:due,cam:0,alto:0,fatti:{},soldati:[],volanti:[],ganci:[],bombe:[],foglie:[],fiori:[],getti:[],scarabei:[],rane:[],rotti:{},pallottole:[],gemme:[],frecce:[],scoppi:[],v:Object.assign(nuovoVolo(g),{fondo:2}),nave:{x:1150,y:-60,k:1.7},ondata:0,frase:null}
}
const vaiP2=(q,fase)=>{q.fase=fase;q.da=due};
function scorriP2(g,q,dx){ // la camera avanza: tutto quello che sta sullo schermo arretra
 q.cam+=dx;g.jonny_x-=dx;
 const f=g.frusta;for(const l of[g.bullets,g.schegge,g.animazione?.polvere,g.arco?.dardi,f?.onde,f?.scia,f?.numeri,q.soldati,q.volanti,q.pallottole,q.gemme,q.bombe,q.scoppi,q.foglie,q.fiori,q.getti,q.scarabei,q.rane])for(const p of l??[]){p.x-=dx;if(p.tx!=null&&p.scimmia)p.tx-=dx;p.scia?.forEach(s=>{s[0]-=dx})}
 if(g.colpito)g.colpito.x-=dx
}
function diceP2(q,testo,ms,chi,di){q.frase={testo,ms:max(ms,durataVoce(testo,di)),chi,di,da:due}} // di: chi parla, se la battuta ha due voci
function fraseP2(ctx,q){ // chi = funzione che dice dove sta la bocca di chi parla
 const f=q.frase;if(!f)return;
 const t=due-f.da;if(t>f.ms){q.frase=null;return}
 const [x,y]=f.chi();nuvoletta(ctx,f.testo,max(172,min(628,x)),max(84,y-56-24*f.testo.split('\n').length),t/26,[max(30,min(770,x)),y],f.di)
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
 else{q.alto+=g.jump_count**2*.2*(g.jump_count>0?1:-1);if(g.jump_count<=0&&q.alto<=0&&!q.vuoto){g.is_jumping=false;g.jump_count=15}else g.jump_count=max(-16,g.jump_count-1)}
 if(!g.is_jumping)q.alto=0;
 g.jonny_y=q.ragno?.jy??terraP2(g,g.jonny_x+34)-PIEDI-q.alto; // jy: lo muove la scena del ragno
 if(k.KeyS&&!g.inScena&&due-g.last_whip_time>g.whip_cooldown&&puoFrustare(g)){g.last_whip_time=due;g.jonny_whip_sound.stop();g.jonny_whip_sound.play()}
}
function* chiudiQuadroP2(g,q,ctx,sopra){ // quello che sta davanti a tutto, poi il fotogramma
 const inAlto=g.jonny_y<70&&g.jonny_x<310;if(inAlto)disegnaHud(g); // sopra le foglie Jonny passa davanti ai riquadri
 const a=q.appeso;if(a){ctx.save();ctx.translate(g.jonny_x+34,g.jonny_y+26);ctx.rotate(-a.th*.55);ctx.translate(-g.jonny_x-34,-g.jonny_y-26)}
 drawPlayerAndFire(g);if(a)ctx.restore();dardiAlba(g);dardiP2(g,q);
 for(const b of q.pallottole)pallottola(ctx,b.x,b.y,b.vx,b.vy);
 disegnaScoppiP2(ctx,q);disegnaSchegge(g);sopra?.();
 if(!inAlto)disegnaHud(g);disegnaDanni(g);disegnaNumeriFrusta(g);fraseP2(ctx,q);
 if(q.velo>0){ctx.fillStyle='rgba(0,0,0,'+q.velo+')';ctx.fillRect(0,0,800,600);q.velo=0} // copre anche i riquadri
 applicaScossa(g);
 if(g.life<=0){spostaTela(0,0);yield* g.game_over()}
 yield 1000/60
}
const toccaJonny=(g,x,y,m=0)=>x>g.jonny_x+14-m&&x<g.jonny_x+54+m&&y>g.jonny_y+12-m&&y<g.jonny_y+94+m;
function feritoP2(g,danno,da){if(g.parte2?.presa?.gira)return;g.life-=danno;g.colpoDa=da>g.jonny_x+34?1:-1}
function pallottoleP2(g,q){
 q.pallottole=q.pallottole.filter(b=>{
  b.x+=b.vx;b.y+=b.vy;if(b.x<-20||b.x>820||b.y>620||b.y<-20)return false;
  if(q.tappa!=='drago'&&b.y>TERRA_P2-4){schegge(g,b.x,TERRA_P2-4,6,['#e0a060','#8a5226','#5a3018'],2.4);return false}
  if(!g.inScena&&toccaJonny(g,b.x,b.y)){feritoP2(g,10,b.x-b.vx*9);return false}
  return true
 })
}

// --- I bersagli: soldati a terra e in volo. d = danno; i ganci si tagliano solo con la frusta
const viviP2=q=>[...q.soldati,...q.volanti,...q.scarabei].filter(s=>s.vita>0&&s.stato!=='lanciato');
const riquadroP2=s=>s.scarabeo?[s.x-44,TERRA_P2-84,88,84]:s.scimmia?[s.x-46,s.y-44,92,88]:s.vola?[s.x-44,s.y-46,88,92]:[s.x+8,s.y+4,64,96];
function ferisciP2(g,q,s,danno,x,y){
 if(s.mio){if(s.scoperto&&!q.presa)s.fretta=true;return} // e' gia' del serpente (parte2_scudi.js)
 if(s.vita<=0||s.stato==='corda'&&s.y<-60)return;
 if(s.scarabeo){scoppiaLanterna(g,q,s);return}
 if(s.scimmia){scacciaScimmia(g,q,s,x,y);return}
 if(s.spia){scoppiaSpia(g,q,s,x,y);return}
 if(s.scudo){parataA(g,q,s,x,y);return} // lo prende solo Karu (parte2_attacco.js)
 s.vita-=danno;s.colpito=due;schegge(g,x,y,10,['#ffffff','#ffe45c','#ff9a2a','#a03028'],3);
 if(s.vita>0){suono('soldato_colpito',.35,200);return}
 s.vita=0;s.morto=due;s.lato=x<s.x+(s.vola?0:PERNO_S)?1:-1;g.score+=s.vola?80:60;suono('soldato_morte',.5);scuoti(g,3,120);
 lasciaGemme(q,s.x+(s.vola?0:PERNO_S),s.y+(s.vola?10:50),s.vola?2:1+s.i%2)
}
function dardiP2(g,q){ // la pistola si ferma sul primo, il dardo del sole li trapassa
 const vivi=viviP2(q),dentro=(s,x,y)=>{const [a,b,w,h]=riquadroP2(s);return x>a&&x<a+w&&y>b&&y<b+h};
 for(let i=g.bullets.length-1;i>=0;i--){const b=g.bullets[i],da=b.vista?b.x:g.jonny_x+34,s=vivi.find(s=>s.vita>0&&(dentro(s,b.x,b.y)||!b.vista&&dentro(s,(da+b.x)/2,b.y)||!b.vista&&dentro(s,da+8*b.verso,b.y)));b.vista=true;if(s){g.bullets.splice(i,1);ferisciP2(g,q,s,50*forzaColpo(b),b.x,b.y)}}
 for(const d of g.arco?.dardi??[]){
  for(const s of vivi)if(!d.colpiti.has(s)&&dentro(s,d.x,d.y)){d.colpiti.add(s);if(s.scudo)segnaA(g,q,s,d);else ferisciP2(g,q,s,50*DANNO_DARDO*d.forza,d.x,d.y);suono('sole',.3)}
  const n=q.nave;if(n.bersaglio&&!d.colpiti.has(n)&&Math.hypot(d.x-motoreP2(n)[0],d.y-motoreP2(n)[1])<46){d.colpiti.add(n);colpisciNave(g,q,d.x,d.y)}
 }
}
function frustaP2(g,area,colpita,forte){ // chiamata da colpisciConFrusta
 const q=g.parte2;if(!q)return;
 for(const s of viviP2(q))if(colpita(s,...riquadroP2(s)))ferisciP2(g,q,s,forte?100:g.pietra?100:50,s.x+(s.vola?0:PERNO_S),s.y+(s.vola?0:50));
 q.frustate?.(colpita);
 for(const h of q.ganci)if(h.preso&&!h.tagliato&&colpita(h,h.x-26,dorsoP2(q,h.x)-70,52,90))tagliaGancio(g,q,h)
}
// A chi mira la balestra da sola (alba.js)
function bersagliP2(g){const q=g.parte2;if(!q)return[];return[...viviP2(q).filter(s=>!s.scarabeo).map(s=>[s.x+(s.vola?0:PERNO_S),s.y+(s.vola?0:46)]),...(q.nave.bersaglio?[motoreP2(q.nave)]:[]),...(q.mire??[])]}

// --- Soldati a terra
function calaSoldato(q,x,o={}){q.soldati.push({x,y:-140,vita:100,i:q.soldati.length,stato:'corda',da:due,verso:-1,colpito:-1e9,dist:180+q.soldati.length%3*52+casoP2(0,24),passo:casoP2(2.3,2.9),...o})}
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
 else if(s.stato==='riposo'){if(d<84&&s.x>14&&s.x<706){s.x-=s.verso*s.passo;s.arretra=due}else if(d>s.dist+110)vai('corre');else if(t>s.dist*2.2-80&&q.soldati.filter(o=>o.vita>0&&o.stato==='mira').length<2)vai('mira')}
 else if(s.stato==='mira'){if(t>AVVISO_S){vai('colpo');const [x,y]=boccaSoldato(s.x,s.y,s.verso);q.pallottole.push({x,y,vx:s.verso*5.4,vy:0});suono('soldato_sparo',.4)}}
 else if(s.stato==='colpo'&&t>COLPO_S)vai('riposo')
}
function disegnaSoldatoP2(ctx,s){
 const t=due-s.da,x=s.x+PERNO_S;
 if(s.lancio){disegnaLanciato(ctx,s);return}
 if(s.vita<=0){
  const m=due-s.morto,u=min(1,m/420);if(m>1000)return;ctx.save();ctx.globalAlpha=m<650?1:max(0,1-(m-650)/350);ctx.translate(x+s.lato*30*u,s.y+94-Math.sin(u*Math.PI)*22);ctx.rotate(s.lato*u*u*1.45);
  lampeggia(ctx,m<90?1:0,()=>figuraSoldato(ctx,'colpito',0,-PERNO_S,-94,s.verso));ctx.restore();return
 }
 if(s.stato==='corda'||due-s.scesoDa<500){ // la fune calata dal dirigibile
  ctx.strokeStyle='#26122c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+4,-10);ctx.lineTo(x+4+3*Math.sin(due/90),s.y+70);ctx.stroke();ctx.strokeStyle='#d9a060';ctx.lineWidth=2;ctx.stroke()
 }
 const f=Math.floor(due/260)%4,h=due-s.colpito;
 const [serie,i]=s.stato==='corda'?['asta',Math.floor(due/90)%4]:s.insegue||s.stato==='corre'||due-s.arretra<60?['corsa',Math.floor(due/62+s.i*3)%8]:s.stato==='mira'?['mira',f>>1]:s.stato==='colpo'?['colpo',passoColpo(t)]:s.stato==='fermo'?['mira',f>>1]:['riposo',f];
 ctx.fillStyle='rgba(20,24,30,.3)';if(s.stato!=='corda'){ctx.beginPath();ctx.ellipse(x,(s.suolo??TERRA_P2)-1,24,5,0,0,7);ctx.fill()}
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
  scoppioP2(g,q,b.x,TERRA_P2-16);if(q.tappa==='ponte'){const i=Math.floor((b.x+q.cam)/FETTA_P2);for(let j=-1;j<=1;j++)rompiP2(q,i+j,20*abs(j))}
  if(!g.inScena&&abs(g.jonny_x+34-b.x)<66&&q.alto<80)feritoP2(g,12,b.x);
  for(const s of q.soldati)if(s.vita>0&&s.stato!=='corda'&&abs(s.x+PERNO_S-b.x)<66)ferisciP2(g,q,s,100,b.x,TERRA_P2-30);
  return false
 })
}

// --- La giungla strana: chi la calpesta la sveglia. Foglie che lanciano, acqua che sale, fiori che mordono, lanterne che scoppiano
// foglia: lato sinistro nel fondale, meta' del cappello, altezza del cappello sopra i piedi, spinta
const FOGLIE_P2={grande:[71,84,195,12],media:[180,52,95,14],piccola:[3,42,119,14]},BASE_P2=404;
function fondaleP2(ctx,nome,q,pezzi){ // il disegno e il suo specchio, uno dopo l'altro
 const im=disP2(nome),primo=Math.floor(q.cam/800);
 for(let i=primo;i<=min(pezzi-1,primo+1);i++){const x=int(i*800-q.cam);if(i%2){ctx.save();ctx.translate(x+800,0);ctx.scale(-1,1);ctx.drawImage(im,0,0);ctx.restore()}else ctx.drawImage(im,x,0)}
}
function piantaGiungla(q){
 for(let i=0;i<3;i++)for(const nome in FOGLIE_P2){const [x,m,alto,salto]=FOGLIE_P2[nome],l=disP2('foglia_'+nome).width;q.foglie.push({nome,m,alto,salto,gira:i%2,x:i*800+(i%2?800-x-l/2:x+l/2),tocco:-1e9})}
 q.fiori=[600,1262,2084].map(x=>({x,stato:'aperto',da:due,pasto:0}));
 q.getti=[1010,1150,2236].map((x,i)=>({x,seme:i*1500}));
 for(const [x,y] of[[126,92],[162,70],[198,92],[1010,96],[1010,140],[1150,96],[1150,140],[1402,92],[1438,70],[1474,92],[1762,70],[2236,96],[2236,140]])q.gemme.push({x,y,vx:0,vy:0,da:due-500,ferma:true})
}
function lanciaSoldato(g,q,s,verso=1,vy=-19){ // per aria, oltre gli alberi; con vy=0 cade nel vuoto
 if(s.vita<=0)return;
 s.vita=0;s.morto=due;s.lancio={vx:vy?verso*casoP2(.5,2.5):0,vy};g.score+=vy?80:40;suono('soldato_morte',.5);if(vy)lasciaGemme(q,s.x+PERNO_S,TERRA_P2-40,2)
}
function disegnaLanciato(ctx,s){
 const l=s.lancio;s.x+=l.vx;s.y+=l.vy;l.vy+=.36;if(s.y<-150&&!l.via){l.via=due;l.sx=max(30,min(770,s.x+PERNO_S))}
 if(l.via){const u=(due-l.via)/420;if(u<1)stella(ctx,l.sx,30,int(16*Math.sin(u*Math.PI)));return}
 ctx.save();ctx.translate(int(s.x+PERNO_S),int(s.y+48));ctx.rotate((due-s.morto)*.011*(l.vx<0?-1:1));figuraSoldato(ctx,'colpito',0,-PERNO_S,-48,s.verso);ctx.restore()
}
function foglieP2(g,q,ctx){
 const jx=g.jonny_x+34;
 for(const f of q.foglie){
  if(g.is_jumping&&g.jump_count<0&&!g.inScena&&abs(jx-f.x)<f.m+6&&q.alto<=f.alto+8&&q.alto>f.alto-34){ // ci atterra sopra: la foglia scatta
   q.alto=f.alto;g.jump_count=f.salto;f.tocco=due;q.rimbalzi=(q.rimbalzi||0)+1;suono('ramo',.5);suono('jonny_salto',.4);scuoti(g,3,140);
   for(let i=0;i<9;i++)schegge(g,f.x+casoP2(-f.m,f.m),TERRA_P2-f.alto,1,['#c9ff7a','#5fd0a0','#2f8f6a'],3);
   for(const s of q.soldati)if(s.vita>0&&s.stato!=='corda'&&abs(s.x+PERNO_S-f.x)<f.m+34)lanciaSoldato(g,q,s,s.x+PERNO_S<f.x?-1:1)
  }
  if(f.x<-140||f.x>940)continue;
  const im=disP2('foglia_'+f.nome),t=due-f.tocco,z=(t<1400?.3*Math.exp(-t/300)*Math.cos(t/62):0)+.012*Math.sin(due/800+f.x);
  ctx.save();ctx.translate(int(f.x),BASE_P2);ctx.scale((f.gira?-1:1)*(1+z*.35),1-z);ctx.drawImage(im,-im.width/2,-im.height);ctx.restore()
 }
}
const MORSO_P2=620;
function fioriP2(g,q,ctx){
 const jx=g.jonny_x+34;
 for(const f of q.fiori){
  const t=due-f.da,vai=s=>{f.stato=s;f.da=due},preda=q.soldati.filter(s=>s.vita>0&&s.stato!=='corda'&&abs(s.x+PERNO_S-f.x)<46),jonny=!g.inScena&&abs(jx-f.x)<44&&q.alto<76;
  if(f.stato==='aperto'&&t>300&&(preda.length||jonny)){vai('freme');suono('croc_ringhio',.3,300)}
  else if(f.stato==='freme'&&t>MORSO_P2){
   vai('chiuso');suono('croc_morso',.6);scuoti(g,5,200);schegge(g,f.x,TERRA_P2-60,12,['#ff8ac0','#ff4a9a','#ffffff'],4);
   for(const s of preda){s.vita=0;s.morto=-1e9;f.pasto++;g.score+=100;suono('soldato_morte',.4)}
   if(jonny){feritoP2(g,12,f.x);g.jonny_x+=jx<f.x?-34:34}
  }else if(f.stato==='chiuso'&&t>(f.pasto?2100:900)){if(f.pasto){lasciaGemme(q,f.x,TERRA_P2-80,3*f.pasto);f.pasto=0;suono('scimmietta',.2)}vai('aperto')}
  if(f.x<-90||f.x>890)continue;
  const chiuso=f.stato==='chiuso',im=disP2(chiuso?'fiore_chiuso':'fiore_aperto'),u=due-f.da;
  let sx=1+.015*Math.sin(due/500+f.x),sy=2-sx,dx=0;
  if(f.stato==='freme'){dx=3*Math.sin(due/22);sy=1+.1*u/MORSO_P2;sx=2-sy}
  else if(chiuso){const m=.24*Math.exp(-u/160)*Math.cos(u/40)+(f.pasto?.06*Math.sin(due/75):0);sx=1-m;sy=1+m} // mastica
  else if(u<300){const m=.2*Math.exp(-u/110)*Math.cos(u/35);sx=1+m;sy=1-m}
  ctx.fillStyle='rgba(8,14,26,.35)';ctx.beginPath();ctx.ellipse(f.x,TERRA_P2-4,46,7,0,0,7);ctx.fill();
  ctx.save();ctx.translate(int(f.x+dx),TERRA_P2-3);ctx.scale(sx,sy);ctx.drawImage(im,-im.width/2,-im.height);ctx.restore();
  if(f.stato==='freme'){const z=scritta('!',5,'#ffffff','#ff4a30');ctx.drawImage(z,int(f.x-z.width/2),int(TERRA_P2-178+4*Math.sin(due/60)))}
 }
}
const CICLO_P2=4600,SU_P2=2700,CIMA_P2=70; // l'acqua sale per SU_P2, poi si ferma
function gettiP2(g,q,ctx){
 const jx=g.jonny_x+34;
 for(const w of q.getti){
  const t=(due+w.seme)%CICLO_P2,acceso=t<SU_P2,u=acceso?min(1,t/260):max(0,1-(t-SU_P2)/300),avviso=t>CICLO_P2-800,visto=w.x>-60&&w.x<860;
  if(acceso){
   if(!w.su&&visto)suono('acqua_tuffo',.3,500);
   if(!g.inScena&&abs(jx-w.x)<32&&t>180){g.is_jumping=true;g.jump_count=0;q.alto=min(q.alto+8.5,292+8*Math.sin(due/180));q.portato=due}
   for(const s of q.soldati)if(s.vita>0&&s.stato!=='corda'&&abs(s.x+PERNO_S-w.x)<30)lanciaSoldato(g,q,s,s.verso,-20);
   q.pallottole=q.pallottole.filter(b=>{if(abs(b.x-w.x)>24)return true;schegge(g,b.x,b.y,5,['#ffffff','#9ad8ff','#4a8aff'],2);return false}) // l'acqua ferma i colpi
  }
  w.su=acceso;if(!visto)continue;
  const x=int(w.x),y=int(tra(TERRA_P2,CIMA_P2,u));
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,TERRA_P2-6,70,'80,170,255',.35+.3*u);ctx.restore();
  ctx.fillStyle='#1d3f8a';ctx.beginPath();ctx.ellipse(x,TERRA_P2-3,40,8,0,0,7);ctx.fill();ctx.fillStyle='#6fc4ff';ctx.beginPath();ctx.ellipse(x,TERRA_P2-4,31,5,0,0,7);ctx.fill();
  if(u>0){
   const h=TERRA_P2-3-y;for(const [l,c,a] of[[25,'#3a62d8',.42],[19,'#5f9cf5',.5],[10,'#a9dcff',.55]]){ctx.globalAlpha=a*min(1,u*1.5);ctx.fillStyle=c;ctx.fillRect(x-l,y,2*l,h)}
   ctx.globalAlpha=.9;for(let i=0;i<34;i++){const v=(due/(620+300*caso(i))+caso(i+50))%1,yy=TERRA_P2-6-v*h,l=8+int(20*caso(i+9));if(yy-l<y)continue;ctx.fillStyle=i%3?'#d6f1ff':'#ffffff';ctx.fillRect(x-22+int(44*caso(i+20)),int(yy-l),2,l)}
   for(let i=0;i<22;i++){const v=(due/760+caso(i))%1,a=(caso(i+70)-.5)*2;ctx.globalAlpha=1-v;ctx.fillStyle=i%2?'#bfe8ff':'#6fb4ff';const l=i%4?4:6;ctx.fillRect(int(x+a*58*v),int(y+4-34*Math.sin(v*2.4)+20*v),l,l)}
   ctx.globalAlpha=1
  }
  if(avviso||u>0)for(let i=0;i<8;i++){const v=(due/420+caso(i+3))%1;ctx.globalAlpha=1-v;ctx.fillStyle='#dff4ff';ctx.fillRect(int(x-28+56*caso(i+31)),int(TERRA_P2-5-(avviso?26:12)*v),4,4)}
  ctx.globalAlpha=1
 }
}
// Lo scarabeo con la lanterna: cammina per conto suo; colpito, scoppia
function scarabeoP2(q,x){q.scarabei.push({scarabeo:true,x,vita:1,verso:-1,da:due,y:0,strada:0})}
function scoppiaLanterna(g,q,s){
 s.vita=0;const y=TERRA_P2-56;scoppioP2(g,q,s.x,y,1.35);g.score+=50;lasciaGemme(q,s.x,y,2);
 for(const o of q.soldati)if(o.vita>0&&o.stato!=='corda'&&abs(o.x+PERNO_S-s.x)<150)lanciaSoldato(g,q,o,o.x+PERNO_S<s.x?-1:1,-17);
 if(!g.inScena&&abs(g.jonny_x+34-s.x)<72&&q.alto<90)feritoP2(g,10,s.x)
}
function scarabeiP2(q,ctx){
 q.scarabei=q.scarabei.filter(s=>s.vita>0&&s.x>-120);const im=disP2('scarabeo');
 for(const s of q.scarabei){
  s.strada+=s.verso*.45;s.x+=s.verso*.45;if(abs(s.strada)>70)s.verso=-Math.sign(s.strada);
  const y=TERRA_P2+1-abs(2*Math.sin(due/110));ctx.fillStyle='rgba(8,14,26,.35)';ctx.beginPath();ctx.ellipse(s.x,TERRA_P2-2,40,6,0,0,7);ctx.fill();
  ctx.save();ctx.translate(int(s.x),int(y));ctx.scale(-s.verso,1);ctx.rotate(.025*Math.sin(due/110));ctx.drawImage(im,-im.width/2,-im.height);ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,s.x-s.verso*12,y-62,52+6*Math.sin(due/160),'255,170,60',.5);ctx.restore()
 }
}
// La scimmia alata: scende in picchiata e ruba le gemme. Chi la colpisce le riprende
let scimmiaP2;
function pezziScimmia(){ // il corpo e le ali, staccate per batterle
 if(scimmiaP2)return scimmiaP2;
 const im=disP2('scimmia'),corpo=blank(im.width,im.height),ali=blank(im.width,im.height),dentro=(x,y)=>y<52&&x>28&&!(x<40&&y>36);
 const c=corpo.getContext('2d');c.drawImage(im,0,0);const d=c.getImageData(0,0,im.width,im.height),a=new ImageData(new Uint8ClampedArray(d.data),im.width);
 for(let i=0;i<im.width*im.height;i++)if(dentro(i%im.width,Math.floor(i/im.width)))d.data[i*4+3]=0;else a.data[i*4+3]=0;
 c.putImageData(d,0,0);ali.getContext('2d').putImageData(a,0,0);return scimmiaP2=[corpo,ali]
}
function scimmiaAlata(q,o){q.volanti.push({vola:true,scimmia:true,x:890,y:60,vita:50,i:q.volanti.length,stato:'entra',da:due,colpito:-1e9,seme:casoP2(0,6),bottino:0,attesa:1200,verso:-1,...o});suono('scimmia_verso',.3,400)}
function scacciaScimmia(g,q,s,x,y){s.vita=0;s.morto=due;s.colpito=due;s.lato=x<s.x?1:-1;g.score+=70;suono('scimmia_morte',.5);schegge(g,x,y,12,['#ffffff','#b06cff','#6a3fc0'],3.4);lasciaGemme(q,s.x,s.y,s.bottino+1);s.bottino=0}
function muoviScimmiaP2(g,q,s){
 const t=due-s.da,vai=stato=>{s.stato=stato;s.da=due},jx=g.jonny_x+34,jy=g.jonny_y+46;
 if(s.stato==='fugge'){s.verso=1;s.x+=4.6;s.y-=2.6+Math.sin(due/80);if(s.x>900||s.y<-90)s.vita=0,s.morto=-1e9;return}
 if(s.stato==='picchia'){
  const u=t/1150;s.x=tra(s.x0,2*s.mx-s.x0,u);s.y=tra(s.y0,s.my,Math.sin(min(1,u)*Math.PI));
  if(!g.inScena&&abs(s.x-jx)<44&&abs(s.y-jy)<48&&!s.preso){
   s.preso=true;const n=min(3,g.gemme||0);suono('scimmia_verso',.5);
   if(n){g.gemme-=n;s.bottino=n;g.gemmaDa=due;schegge(g,jx,jy,10,VERDI_P2,3);if(!q.fatti.ladra){q.fatti.ladra=true;q.ladra=due}vai('fugge')}else feritoP2(g,6,s.x)
  }
  if(u>=1&&s.stato==='picchia'){s.tx=max(80,min(720,s.x));vai('plana');s.attesa=casoP2(1300,2200)}return
 }
 const bx=s.tx+44*Math.sin(due/800+s.seme),by=s.ty+18*Math.sin(due/430+s.seme*2);s.x=tra(s.x,bx,.035);s.y=tra(s.y,by,.04);s.verso=jx<s.x?-1:1;
 if(s.stato==='entra'&&t>1100)vai('plana');
 else if(s.stato==='plana'&&t>s.attesa){vai('mira');suono('scimmia_verso',.35,300)}
 else if(s.stato==='mira'&&t>520){s.x0=s.x;s.y0=s.y;s.mx=jx;s.my=jy;s.preso=false;vai('picchia')}
}
function disegnaScimmia(ctx,s){
 const m=s.vita<=0?due-s.morto:-1;if(m>1300)return;
 const [corpo,ali]=pezziScimmia(),b=s.stato==='picchia'?.95:.72+.42*Math.sin(due/(s.stato==='mira'?38:62)+s.seme),dx=s.stato==='mira'?2*Math.sin(due/24):0;
 ctx.save();ctx.translate(int(s.x+dx+(m>0?s.lato*m*.05:0)),int(s.y+(m>0?m*m*.0005:-4*b)));if(m>=0){ctx.rotate(s.lato*m*.007);ctx.globalAlpha=max(0,1-m/1300)}
 ctx.scale(-s.verso,1);if(s.stato==='picchia')ctx.rotate(-.35);
 lampeggia(ctx,due-s.colpito<90?1:0,()=>{ctx.save();ctx.translate(0,4);ctx.scale(1,b);ctx.drawImage(ali,-48,-52);ctx.restore();ctx.drawImage(corpo,-48,-48)});ctx.restore();
 if(s.bottino)for(let i=0;i<s.bottino;i++)gemmaP2(ctx,s.x-14+i*13,s.y+38+2*Math.sin(due/90+i),.8);
 if(s.stato==='mira'&&m<0){const z=scritta('!',4,'#ffffff','#ff4a30');ctx.drawImage(z,int(s.x-z.width/2),int(s.y-86))}
}
// Rane che planano da una foglia all'altra: solo passaggio
function ranePlananti(q,ctx){
 if(due>(q.rana??0)){q.rana=due+casoP2(4200,7000);q.rane.push({x:casoP2(620,860),y:casoP2(150,210),da:due})}
 const im=disP2('rana');q.rane=q.rane.filter(r=>due-r.da<7000&&r.x>-80);
 for(const r of q.rane){const t=due-r.da;r.x-=2.1;const y=r.y+t*.022+14*Math.sin(t/420);if(y>TERRA_P2-60)continue;ctx.save();ctx.globalAlpha=min(1,t/300)*(1-fascia01(y,TERRA_P2-130,TERRA_P2-70));ctx.translate(int(r.x),int(y));ctx.rotate(-.08+.1*Math.sin(t/420));ctx.scale(1,.86+.14*Math.sin(t/120));ctx.drawImage(im,-im.width/2,-im.height/2);ctx.restore()}
}
function sfondoStrano(ctx,q){
 fondaleP2(ctx,'giungla',q,3);
 for(let k=Math.floor(q.cam/800);k<=Math.floor(q.cam/800)+1;k++){ // la cascata lontana sale davvero
  const x=int(k*800+(k%2?800-414:414)-q.cam);if(x<-40||x>840||k>2)continue;
  for(let i=0;i<20;i++){const v=(due/(1500+700*caso(i))+caso(i+5))%1,l=8+int(14*caso(i+8));ctx.globalAlpha=.75*Math.sin(v*Math.PI);ctx.fillStyle=i%3?'#cfeaff':'#ffffff';ctx.fillRect(x-14+int(28*caso(i+13)),int(tra(352,100,v)),2,l)}
  for(let i=0;i<12;i++){const v=(due/1900+caso(i+40))%1,a=(caso(i+60)-.5)*2;ctx.globalAlpha=1-v;ctx.fillStyle='#a8d8ff';ctx.fillRect(int(x+a*46*v),int(98-70*Math.sin(v*1.9)+16*v),3,3)}
 }
 ctx.globalAlpha=1;ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<14;i++){const x=mod(caso(i)*900+18*Math.sin(due/1400+i*2)-q.cam*(.7+.5*caso(i+4)),880)-40,y=150+230*caso(i+21)+14*Math.sin(due/900+i),z=.5+.5*Math.sin(due/480+i*1.7);alone(ctx,x,y,10,'110,220,255',.5*z);ctx.fillStyle='rgba(210,250,255,'+z+')';ctx.fillRect(int(x)-1,int(y)-1,3,3)} // lucciole
 ctx.restore()
}

// --- Il ponte di radici: fatto di fette larghe 20, ognuna puo' cedere
const FETTA_P2=20,FETTE_Y=495;
const rottoP2=(q,x)=>{const d=q.rotti[Math.floor((x+q.cam)/FETTA_P2)];return d!=null&&due>=d};
function rompiP2(q,i,ms=0){if(i>=0&&q.rotti[i]==null)q.rotti[i]=due+ms}
function sfondoPonte(ctx,g,q){
 const c=disP2('cielo'),s=disP2('ponte');ctx.drawImage(c,int(-min(362,q.cam*.14)),0);
 const a=Math.floor(q.cam/FETTA_P2)-2;
 for(let i=a;i<a+45;i++){
  const x=int(i*FETTA_P2-q.cam),sx=mod(i*FETTA_P2,1200),d=q.rotti[i],t=d==null?-1:due-d;
  if(t<0){ctx.drawImage(s,sx,0,FETTA_P2,105,x,FETTE_Y+(d!=null?int(3*Math.sin(due/18+i)):0),FETTA_P2,105);continue}
  if(t>900)continue;
  ctx.save();ctx.translate(x+10,FETTE_Y+30+t*t*.00062);ctx.rotate((caso(i)-.5)*t*.003);ctx.drawImage(s,sx,0,FETTA_P2,105,-10,-30,FETTA_P2,105);ctx.restore()
 }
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
function disegnaDrago(ctx,q){const s=serpeP2(q);disegnaSerpentone(ctx,s);karuInGroppa(ctx,s,q.karuPosa??'scocca')}
// Sulla cima arriva di faccia: il serpente sporge dal vuoto verso i soldati, Karu li ha davanti e tira dritto sopra il cappello di Jonny
function disegnaDragoDiFaccia(ctx,q,giu){
 const s=q.fronte??=nuovoSerpente([[0,0,0],[-4,0,0]],{verso:1,k:K_D}),n=PASSO_D/PUNTO_S;s.strada=[];
 for(let i=0;i<=n;i++){const x=478+PASSO_D-i*PUNTO_S;s.strada.push([x,272+giu+max(0,690-x)*.34+max(0,x-690)*.55+8*Math.sin(x/120-due/420)+5*Math.sin(due/700),0])}
 s.passi=PASSO_D-8;s.dx=0;s.dy=0;s.liberi=true;s.bocca=due-(q.ruggito??-1e9)<1100?.62:.14+.08*max(0,Math.sin(due/500));s.alza=tra(s.alza??0,q.karuMira??0,.2);
 const colpo=q.karuTira?due-q.karuTira:1e9;
 disegnaSerpentone(ctx,s);karuInGroppa(ctx,s,colpo<170?'scocca':'mira',undefined,colpo<170?1-colpo/170:0)
}
// Una freccia per volta, dritta e sempre a segno
function karuTira(g,q,s){
 const a=q.fronte?.cav?.arco;if(!a)return;
 q.karuTira=due;q.frecce.push({x0:a[0],y0:a[1],s,da:due});suono('fendente',.55);suono('corda',.4)
}
function muoviFrecceKaru(g,q,ctx){
 q.frecce=q.frecce.filter(f=>{
  const s=f.s,X=s.x+PERNO_S+8,Y=s.y+34,d=Math.hypot(X-f.x0,Y-f.y0),u=min(1,(due-f.da)*1.35/d),a=Math.atan2(Y-f.y0,X-f.x0),x=tra(f.x0,X,u),y=tra(f.y0,Y,u);
  if(u>=1){ferisciP2(g,q,s,200,X+6,Y);suono('freccia_pianta',.5);return false}
  ctx.save();ctx.globalCompositeOperation='lighter';for(let i=1;i<9;i++){const p=min(i*15,u*d);ctx.globalAlpha=.4*(1-i/9);ctx.fillStyle='#ffd98a';ctx.fillRect(int(x-Math.cos(a)*(p+30)-3),int(y-Math.sin(a)*(p+30)-1),8,3)}ctx.restore();
  disegnaFrecciaK(ctx,x,y,a,.9);return true
 })
}

// --- Nemici in volo: chi ha l'aliante spara da lontano, chi ha l'elica arriva veloce e aggancia il drago con l'arpione
function volanteP2(q,o){q.volanti.push({vola:true,x:-90,y:200,vita:100,i:q.volanti.length,stato:'entra',da:due,colpito:-1e9,seme:casoP2(0,6),...o})}
function elicaP2(q,x){volanteP2(q,{elica:true,mira:x,x:x>280?890:-90,y:70,tx:x>200?x+130:x+140,ty:random.randint(205,240)})}
const boccaVolante=s=>[s.x+s.verso*58,s.y+(s.elica?12:16)];
function muoviVolante(g,q,s){
 const t=due-s.da,vai=stato=>{s.stato=stato;s.da=due},bx=s.tx+(s.elica?8:26)*Math.sin(due/900+s.seme),by=s.ty+(s.elica?7:16)*Math.sin(due/(s.elica?260:520)+s.seme*2);
 if(s.stato==='fugge'){s.verso=-1;s.x-=7;s.y-=2.5;if(s.x<-120){s.vita=0;s.morto=-1e9}return}
 s.x=tra(s.x,bx,s.elica?.07:s.stato==='entra'?.03:.05);s.y=tra(s.y,by,s.elica?.07:.04);
 if(s.elica){
  s.verso=s.mira<s.x?-1:1;
  if(s.stato==='entra'&&t>950){vai('tira');q.ganci.push({x:s.mira,da:due,preso:false,chi:s});suono('soldato_ricarica',.4)}
  return
 }
 s.verso=g.jonny_x+34<s.x?-1:1;
 if(s.stato==='entra'&&t>1500)vai('plana');
 else if(s.stato==='plana'&&t>s.attesa&&!q.volanti.some(o=>o.vita>0&&o.stato==='mira')){vai('mira');s.mx=g.jonny_x+34;s.my=g.jonny_y+52}
 else if(s.stato==='mira'){if(t<420){s.mx=g.jonny_x+34;s.my=g.jonny_y+52}else if(t>AVVISO_S+150){vai('plana');s.attesa=casoP2(1500,2400);const [x,y]=boccaVolante(s),l=Math.hypot(s.mx-x,s.my-y)||1;q.pallottole.push({x,y,vx:(s.mx-x)/l*5.6,vy:(s.my-y)/l*5.6});suono('soldato_sparo',.4)}}
}
function disegnaVolante(ctx,s){
 const m=s.vita<=0?due-s.morto:-1;if(m>1300)return;
 const im=disP2(s.elica?'soldato_elica':'soldato_aliante'),w=im.width,h=im.height,scossa=s.stato==='tira'&&m<0?Math.sin(due/24):0;
 ctx.save();ctx.translate(int(s.x+scossa+(m>=0?s.lato*m*.05:0)),int(s.y+(m>=0?m*m*.00042:0)));
 if(m>=0){ctx.rotate(s.lato*m*(s.elica?.009:.003));ctx.globalAlpha=max(0,1-m/1300)}
 ctx.scale(-s.verso,1);ctx.rotate(s.elica?(s.stato==='entra'?-.16:.05):.05*Math.sin(due/420+s.seme)); // il disegno guarda a sinistra
 lampeggia(ctx,due-s.colpito<90?1:0,()=>{
  if(!s.elica){ctx.drawImage(im,-w/2,-h/2);return}
  ctx.drawImage(im,0,11,96,h-11,-w/2,11-h/2,96,h-11);ctx.drawImage(im,60,0,13,11,60-w/2,-h/2,13,11); // corpo e mozzo
  const e=m>=0?.35:.25+.9*abs(Math.cos(due/26+s.seme)),f=m>=0?0:s.stato==='entra'?1.5+.5*Math.sin(due/30):.8+.35*Math.sin(due/34); // pale di taglio, fiamme
  ctx.save();ctx.translate(66-w/2,0);ctx.scale(e,1);ctx.drawImage(im,42,0,18,11,-24,-h/2,18,11);ctx.drawImage(im,73,0,20,11,7,-h/2,20,11);ctx.restore();
  if(f>0){ctx.save();ctx.translate(96-w/2,0);ctx.scale(f,1);ctx.drawImage(im,96,11,w-96,h-11,0,11-h/2,w-96,h-11);ctx.restore()}
 });
 ctx.restore();
 if(s.elica&&m>=0&&m<900)for(let i=0;i<5;i++){const v=(due/500+caso(i))%1;ctx.globalAlpha=.6*(1-v)*(1-m/900);ctx.fillStyle=v<.3?'#ff8a2a':'#4a424e';const l=6+14*v;ctx.fillRect(int(s.x+s.lato*m*.05-l/2+10*caso(i+3)),int(s.y+m*m*.00042-30*v-l/2),int(l),int(l))}ctx.globalAlpha=1;
 if(s.stato==='mira'&&m<0){const [x,y]=boccaVolante(s),t=due-s.da,l=Math.hypot(s.mx-x,s.my-y)||1,z=(l+30)/l;lineaDiMira(ctx,x,y,x+(s.mx-x)*z,y+(s.my-y)*z,t);bagliore(ctx,x,y,t)}
}
const GANCIO_MS=5200;
function tagliaGancio(g,q,h){h.tagliato=due;g.score+=50;suono('legno_spezza',.6);suono('corda',.5);scuoti(g,4,180);const y=dorsoP2(q,h.x);schegge(g,h.x,y-20,18,LAMPO,5);lasciaGemme(q,h.x,y-24,1);if(h.chi.vita>0)ferisciP2(g,q,h.chi,200,h.chi.x,h.chi.y)}
function muoviGanci(g,q,ctx){ // la catena parte dall'arpione, si pianta sul dorso e tira: la spezza la frusta, o abbattere chi la tiene
 q.ganci=q.ganci.filter(h=>{
  const t=due-h.da,y=dorsoP2(q,h.x)-4,u=min(1,max(0,t-700)/420),[ox,oy]=boccaVolante(h.chi);if(h.chi.vita<=0&&!h.tagliato){if(!h.preso)return false;tagliaGancio(g,q,h)}
  if(t<700){ctx.save();ctx.globalAlpha=.5+.4*(Math.floor(due/80)%2);ctx.strokeStyle='#ff4a30';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(h.x,y+2,30,8,0,0,7);ctx.stroke();ctx.restore();return true}
  if(h.tagliato&&due-h.tagliato>500)return false;
  if(u>=1&&!h.preso){h.preso=due;suono('masso',.45);suono('corda',.5);scuoti(g,6,260);schegge(g,h.x,y,14,['#48a668','#70d074','#ffd84a','#ffffff'],4);if(!g.inScena&&abs(g.jonny_x+34-h.x)<30&&q.alto<60)feritoP2(g,8,h.x-20)}
  const via=h.tagliato?(due-h.tagliato)/500:0,hx=tra(ox,h.x,u*(1-via)),hy=tra(oy,y,u*(1-via))+60*via,tesa=h.preso&&!via?3*Math.sin(due/28):14*(1-u);
  ctx.save();ctx.globalAlpha=1-via;for(let i=1;i<26;i++){const a=i/26;ctx.fillStyle=i%2?'#30344a':'#8a90a8';ctx.fillRect(int(tra(ox,hx,a))-3,int(tra(oy,hy,a)+Math.sin(a*Math.PI)*tesa)-3,7,6)}
  ctx.translate(hx,hy);ctx.rotate(Math.atan2(hy-oy,hx-ox)-Math.PI/2);for(const [l,c] of[[9,'#1a1420'],[5,'#a8aec4']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(0,5);ctx.moveTo(-11,-9);ctx.lineTo(0,6);ctx.lineTo(11,-9);ctx.stroke()}ctx.restore();
  if(h.preso&&!h.tagliato){
   const r=(due-h.preso)/GANCIO_MS;cornice(ctx,int(h.x-30),int(y-62),60,7);ctx.fillStyle=r>.6?'#ef3524':'#ffb21f';ctx.fillRect(int(h.x-30),int(y-62),60*(1-r),7);
   if(r>=1){h.tagliato=due;h.chi.stato='fugge';feritoP2(g,14,h.x);suono('mostro_ruggito',.5);scuoti(g,10,500)}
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

// --- Le tappe a piedi. Ognuna: largo = quanto scorre lo schermo, inizia, vive (cosa succede), esce, avvisi
const ONDATE_P2=[[430,640],[250,560,700]];
const ONDATE_G=[ // nella giungla: lo schermo si ferma finche' ci sono nemici
 [0,q=>{calaSoldato(q,690);q.dopo=[[1500,()=>calaSoldato(q,-90,{insegue:true,passo:2.7})],[5200,()=>calaSoldato(q,-90,{insegue:true,passo:2.4})]]}],
 [600,q=>{calaSoldato(q,650);calaSoldato(q,730);q.dopo=[[1600,()=>scimmiaAlata(q,{tx:560,ty:170})]]}],
 [1200,q=>{scarabeoP2(q,600);calaSoldato(q,500);calaSoldato(q,640);q.dopo=[[1400,()=>calaSoldato(q,-90,{insegue:true,passo:2.9})],[3600,()=>calaSoldato(q,-90,{insegue:true,passo:2.6})]]}],
 [1600,q=>{scarabeoP2(q,570);calaSoldato(q,480);calaSoldato(q,610);calaSoldato(q,730);q.dopo=[[1500,()=>scimmiaAlata(q,{tx:520,ty:160})],[4200,()=>scimmiaAlata(q,{x:-90,tx:260,ty:150,attesa:900})],[5200,()=>calaSoldato(q,-90,{insegue:true,passo:3})]]}]
];
const FINE_PONTE=2700,VUOTO_P2=290;
const TAPPE_P2={
 sbarco:{poi:'strana',largo:0,
  sfondo:(ctx)=>{ctx.drawImage(disP2('sbarco'),0,0);foglieCadenti(ctx,4,420)},
  vive(g,q,t,una,vivi,ctx){
   const n=q.nave;
   if(q.fase==='arriva'){ // l'ombra, poi il dirigibile
    ctx.fillStyle='rgba(8,14,30,'+.28*fascia01(t,300,1900)+')';ctx.fillRect(0,0,800,600);
    if(una('ombra',t>300)){suono('ombra',.6);suono('terremoto',.3);scuoti(g,3,2200)}
    n.x=tra(1150,520,dolce((t-900)/2400));n.y=62;
    if(una('voce',t>3300))diceP2(q,'There! The boy from the hut!\nThe Captain wants that feather!',2900,()=>[n.x+70,n.y+96]);
    if(t>4300){vaiP2(q,'ondata');q.ondata=0}
   }else if(q.fase==='ondata'){
    const o=ONDATE_P2[q.ondata];
    if(o)o.forEach((x,i)=>{if(una('cala'+q.ondata+i,t>i*420))calaSoldato(q,x-PERNO_S)});
    if(o&&t>o.length*420+900&&!vivi.length){q.ondata++;q.da=due}
    if(!o){vaiP2(q,'via');diceP2(q,'More ropes! Bring them ALL down!',2300,()=>[n.x+70,n.y+96]);q.prossimo=due+900}
   }else if(due>q.prossimo&&vivi.length<4){q.prossimo=due+1500;calaSoldato(q,max(-90,g.jonny_x-casoP2(260,430)),{insegue:true,passo:casoP2(3,3.8)})} // troppi: via nella giungla
  },
  esce:(g,q)=>q.fase==='via'&&g.jonny_x>690,
  avvisi(g,q,t,ctx){if(q.fase==='arriva'&&due-g.parte2Da<3600)titoloP2(ctx,due-g.parte2Da);if(q.fase==='via'){consiglio(g,'TOO MANY! INTO THE JUNGLE');frecciaDestra(ctx,730,360)}}
 },
 strana:{poi:'ragno',largo:1600,
  inizia(g,q){vaiP2(q,'giungla');q.ondata=-1;q.nave.x=1300;piantaGiungla(q)},
  sfondo:(ctx,g,q)=>sfondoStrano(ctx,q),
  ferma:(q,vivi)=>q.ondata<0||vivi.length||q.dopo?.length?ONDATE_G[max(0,q.ondata)][0]:ONDATE_G[q.ondata+1]?.[0]??1600,
  vive(g,q,t,una,vivi){
   if(q.dopo)q.dopo=q.dopo.filter(([ms,fa])=>t>ms?(fa(),false):true);
   const o=ONDATE_G[q.ondata+1];
   if(o&&!vivi.length&&!q.dopo?.length&&q.cam>=o[0]&&(q.ondata>=0||t>1500)){q.ondata++;q.da=due;o[1](q)}
  },
  dietro(g,q,ctx){ranePlananti(q,ctx);foglieP2(g,q,ctx);fioriP2(g,q,ctx);gettiP2(g,q,ctx)},
  esce:(g,q,vivi)=>q.ondata===ONDATE_G.length-1&&!vivi.length&&!q.dopo?.length&&g.jonny_x>716,
  avvisi(g,q,t,ctx,vivi){
   const libera=!vivi.length&&!q.dopo?.length&&q.ondata>=0;
   if(q.ladra&&due-q.ladra<2600)consiglio(g,'THIEF! HIT IT TO GET THE GEMS BACK');
   else if(q.ondata<=0&&!q.rimbalzi)consiglio(g,'JUMP ON THE BIG LEAVES');
   else if(q.ondata===0&&!libera)consiglio(g,'LEAVES FLING THEM, FLOWERS BITE');
   else if(q.ondata===1&&t<4200)consiglio(g,'HERE WATER FALLS UP: STEP IN');
   else if(q.ondata===2&&q.scarabei.length&&t<5200)consiglio(g,'THE LANTERN BEETLE EXPLODES');
   if(libera&&(q.ondata>0||q.rimbalzi||t>4000))frecciaDestra(ctx,730,330)
  }
 },
 ponte:{poi:'cima',largo:FINE_PONTE-560,
  inizia(g,q){vaiP2(q,'fuga');q.crollo=-260;Object.assign(q.nave,{x:-260,y:84,k:1.5});if(q.daGuida)iniziaPonteRagno(g,q);q.daGuida=false},
  sfondo:sfondoPonte,
  dietro:(g,q,ctx)=>disegnaPonteRagno(g,q,ctx),
  vive(g,q,t,una,vivi,ctx){ // il dirigibile bombarda, il ponte cede alle spalle, i barili aprono buchi
   if(q.fase==='ragno'){vitaPonteRagno(g,q,t,una,ctx);return} // arriva guidando la macchina, che sfonda il ponte
   const io=g.jonny_x+34+q.cam;q.nave.x=tra(q.nave.x,470+110*Math.sin(due/1500),.012);
   if(una('scossa',t>500)){suono('terremoto',.4);scuoti(g,5,900)}
   if(t>1300){const prima=Math.floor(q.crollo/FETTA_P2);q.crollo=max(q.crollo+4.3,io-VUOTO_P2);for(let i=prima;i<=Math.floor(q.crollo/FETTA_P2);i++)rompiP2(q,i,60);if(due>(q.rombo??0)){q.rombo=due+520;suono('legno_spezza',.3);scuoti(g,2.5,300)}}
   for(const m of[760,1380,1900])if(una('davanti'+m,q.cam>m))calaSoldato(q,700);
   if(q.cam>200&&io<FINE_PONTE-420&&due>(q.barile??0)){q.barile=due+1700;bombaP2(q,min(770,g.jonny_x+34+casoP2(170,260)))}
   for(const s of q.soldati)if(s.vita>0&&s.stato!=='corda'&&rottoP2(q,s.x+PERNO_S))lanciaSoldato(g,q,s,1,0);
   // Jonny nel vuoto: cade, si riaggrappa piu' avanti e perde vita
   q.vuoto=rottoP2(q,g.jonny_x+34);
   if(q.risale){const u=min(1,(due-q.risale.da)/520);g.jonny_x=tra(q.risale.x,q.risale.a-(q.cam-q.risale.cam),u);if(u>=1)q.risale=null}
   else if(q.vuoto&&!g.is_jumping){g.is_jumping=true;g.jump_count=0}
   else if(q.alto<-150){
    let i=Math.floor(io/FETTA_P2)+1;while([0,1,2,3].some(j=>q.rotti[i+j]!=null))i++;
    feritoP2(g,16,g.jonny_x);suono('jonny_salto',.5);suono('corda',.5);g.jump_count=16;q.risale={da:due,x:g.jonny_x,a:i*FETTA_P2+40-34-q.cam,cam:q.cam};q.crollo=min(q.crollo,i*FETTA_P2-320)
   }
  },
  esce:(g,q)=>g.jonny_x+34+q.cam>FINE_PONTE-90,
  avvisi(g,q,t,ctx){if(q.fase==='ragno'){avvisiPonteRagno(g,q,t,ctx);return}if(q.cam<620){consiglio(g,t<2600?'THE BRIDGE IS FALLING! RUN':'DOUBLE-TAP RIGHT TO RUN');frecciaDestra(ctx,730,430)}else if(q.cam<1200)consiglio(g,'MIND THE HOLES: JUMP')}
 },
 cima:{poi:'drago',largo:0,
  inizia(g,q){vaiP2(q,'orlo');g.inScena=q.disarmato=true;clearKeys();g.last_whip_time=-1;if(g.frusta)Object.assign(g.frusta,{giu:false,gira:null,schianto:null});Object.assign(q.nave,{x:-300,y:60,k:1.6})},
  sfondo:(ctx)=>ctx.drawImage(disP2('cima'),0,0),
  vive(g,q,t0,una,vivi,ctx){
   const t=t0-1100,n=q.nave;n.x=tra(n.x,170,.012);n.y=tra(n.y,44,.02);
   if(q.fase==='orlo'){ // l'isola e' finita: circondato, poi arriva Karu
    if(una('blocco',t>-300))[30,82,134,186,238].forEach((x,i)=>calaSoldato(q,x-PERNO_S,{fermo:true,verso:1,da:due+i*200})); // le armi di Jonny sono spente: restano in piedi finche' non arriva Karu
    if(una('resa',t>1500))diceP2(q,'Nowhere to run, kid.\nHand over the feather!',2700,()=>[190,216]);
    if(una('ruggito',t>3700)){suono('mostro_ruggito',.8);scuoti(g,8,900);q.ruggito=due+300}
    g.nascosto=t>700&&vivi.length>0; // mani in alto: lo disegna davanti()
    // di faccia ai soldati: cinque frecce, dal piu' vicino al piu' lontano; poi si tuffa e risale a prendere Jonny
    q.faccia=t>3700&&t<8300?tra(640,0,dolce((t-3700)/1300))+760*dolce((t-7300)/1000):null;
    const mira=vivi.filter(s=>!q.frecce.some(f=>f.s===s)).sort((a,b)=>b.x-a.x)[0],a=q.fronte?.cav?.arco;
    q.karuMira=mira&&a?Math.atan2(a[1]-mira.y-34,a[0]-mira.x-PERNO_S):0;
    if(mira&&t>5700&&due-(q.karuTira||0)>230)karuTira(g,q,mira);
    q.giu=tra(620,74,dolce((t-7650)/1450));q.dx=tra(-260,0,dolce((t-7650)/1450));q.karuPosa='scocca';
    if(una('salta',t>8900))diceP2(q,'JUMP, TRAVELER!\nTHEY WILL NOT HAVE THE FEATHER.',60000,boccaKaru(q));
    if(t>9400&&(tap.Space||keys.Space||t>18000)){q.frase=null;vaiP2(q,'salto');q.salto=[g.jonny_x,g.jonny_y];g.is_jumping=true;suono('jonny_salto',.5)}
   }else{
    const u=min(1,t0/860);g.jonny_x=tra(q.salto[0],430,u);g.jonny_y=tra(q.salto[1],dorsoP2(q,464)-PIEDI,u*u)-110*Math.sin(u*Math.PI);g.jump_count=int(tra(12,-12,u));
    if(u>=1){suono('golem_passo',.4);scuoti(g,5,200);schegge(g,464,dorsoP2(q,464),14,['#48a668','#70d074','#ffd84a'],4);g.is_jumping=false;g.jump_count=15;g.inScena=q.disarmato=false;clearKeys();q.tappa='drago'}
   }
  },
  dietro(g,q,ctx){if(q.faccia!=null)disegnaDragoDiFaccia(ctx,q,q.faccia);if(q.serpe||q.fase==='orlo'&&due-q.da>8700){disegnaDrago(ctx,q);ctx.drawImage(disP2('rupe'),0,298)}}, // la rupe sta davanti alla coda
  davanti(g,q,ctx){ // circondato: i fucili lo tengono di mira, lui trema con le mani in alto. Non parla
   if(!g.nascosto)return;
   const im=disP2('paura'),x=g.jonny_x+34;for(const s of q.soldati)if(s.vita>0&&s.stato==='fermo'){const [a,b]=boccaSoldato(s.x,s.y,s.verso);lineaDiMira(ctx,a,b,x-14,b+(s.i-2)*5,due-s.da)}
   ctx.drawImage(im,int(x-im.width/2+1.4*Math.sin(due/24)),TERRA_P2-im.height+1);
   for(let i=0;i<2;i++){const u=mod(due/900+i*.5,1);ctx.globalAlpha=1-u;ctx.fillStyle='#1d4a78';ctx.fillRect(int(x+(i?22:-26)+(i?9:-9)*u),int(TERRA_P2-84+34*u*u),5,7);ctx.fillStyle='#9fe0ff';ctx.fillRect(int(x+(i?22:-26)+(i?9:-9)*u)+1,int(TERRA_P2-84+34*u*u)+1,3,5)}ctx.globalAlpha=1 // gocce di sudore
  },
  esce:()=>false,
  avvisi(g,q,t,ctx){if(q.fase==='orlo'&&t>10600)invitoF(ctx,q,'SPACE: JUMP!',400,250,6)}
 }
};
function entraP2(g,q,tappa){ // si arriva da sinistra, con lo schermo nuovo
 Object.assign(q,{tappa,fase:'',da:due,cam:0,alto:0,fatti:{},soldati:[],volanti:[],bombe:[],pallottole:[],gemme:[],frecce:[],foglie:[],fiori:[],getti:[],scarabei:[],rane:[],rotti:{},dopo:null,passa:null,vuoto:false,risale:null,entrato:due,frase:null,ragno:null,frustate:null,disarmato:false,daGuida:q.tappa==='guida'&&tappa==='ponte'});g.nascosto=false;
 Object.assign(g,{jonny_x:tappa==='sbarco'?220:tappa==='cima'?-60:30,inScena:false,is_jumping:false,jump_count:15,scatto:null,schegge:[]});g.bullets.length=0;if(g.arco?.dardi)g.arco.dardi=[];
 TERRA_P2=SUOLI_P2[tappa];g.jonny_y=TERRA_P2-PIEDI;g.animazione=null;TAPPE_P2[tappa].inizia?.(g,q)
}
function* aPiediP2(g,q){
 const ctx=g.screen.ctx,n=q.nave,una=(k,o)=>volta(q,k,o);
 while(q.tappa!=='drago'){
  const T=TAPPE_P2[q.tappa],cima=q.tappa==='cima',t=due-q.da;pygame.event.get();
  g.keys=q.passa?{ArrowRight:true}:cima?{ArrowRight:q.fase==='orlo'&&g.jonny_x<372}:g.inScena?{}:{...keys,...tap};
  advanceBullets(g);T.sfondo(ctx,g,q);
  const vivi=[...q.soldati,...q.volanti].filter(s=>s.vita>0);
  T.vive(g,q,t,una,vivi,ctx);if(q.tappa==='drago')return;
  const fine=T.ferma?min(T.largo,T.ferma(q,vivi)):T.largo; // la camera
  if(!g.nascosto&&g.jonny_x>330&&q.cam<fine)scorriP2(g,q,min(g.jonny_x-330,fine-q.cam,8));
  for(const s of q.soldati)if(s.vita>0&&due>=s.da)muoviSoldatoP2(g,q,s);
  for(const s of q.volanti)if(s.vita>0)muoviScimmiaP2(g,q,s);
  q.soldati=q.soldati.filter(s=>s.vita>0?s.x>-260:due-s.morto<(s.lancio?1900:1000));q.volanti=q.volanti.filter(s=>s.vita>0||due-s.morto<1300);
  if(q.tappa!=='strana'&&q.tappa!=='ragno')disegnaNaveP2(ctx,n,q.tappa==='sbarco'?g.jonny_x+34+40*Math.sin(due/600):null);
  T.dietro?.(g,q,ctx);scarabeiP2(q,ctx);
  for(const s of q.soldati)if(due>=s.da)disegnaSoldatoP2(ctx,s);
  for(const s of q.volanti)disegnaScimmia(ctx,s);
  frustataColpisce(g);aggiornaFrusta(g);
  if(!cima)muoviJonnyP2(g,q,...T.limiti?.(q)??[6,q.passa?900:760]);
  else if(q.fase==='orlo'){g.jonny_x=min(372,g.jonny_x+5);g.is_jumping=false;g.jump_count=15;q.alto=0;g.jonny_y=TERRA_P2-PIEDI;if(g.animazione&&g.jonny_x>=372)g.animazione.verso=t>5400?1:-1}
  muoviBombe(g,q,ctx);muoviGemme(g,q,ctx);muoviFrecceKaru(g,q,ctx);pallottoleP2(g,q);
  T.davanti?.(g,q,ctx);
  if(!q.passa&&T.esce(g,q,vivi)){q.passa=due;g.inScena=true;clearKeys()}
  const passa=q.passa;
  yield* chiudiQuadroP2(g,q,ctx,()=>{
   if(!passa)T.avvisi(g,q,due-q.da,ctx,vivi);
   const buio=passa?fascia01(due-passa,60,460):q.entrato?1-fascia01(due-q.entrato,0,420):0;
   if(buio>0){ctx.fillStyle='rgba(6,4,14,'+buio+')';ctx.fillRect(0,0,800,600)}
  });
  if(passa&&due-passa>480)entraP2(g,q,T.poi)
 }
}
function titoloP2(ctx,t){fasciaTitolo(ctx,t,'THE FLYING JUNGLES','PART TWO','#7dffa0');}

// --- Tappa 5: in volo sul serpente. Karu guida, Jonny in piedi sul dorso spara e frusta
const VOLO_P2=[
 q=>{volanteP2(q,{tx:130,ty:210,attesa:900});volanteP2(q,{y:330,tx:240,ty:130,attesa:2100})},
 q=>{elicaP2(q,250);volanteP2(q,{tx:120,ty:180,attesa:2600})},
 q=>{volanteP2(q,{tx:110,ty:240,attesa:900});volanteP2(q,{x:890,y:60,tx:650,ty:160,attesa:1900});volanteP2(q,{y:80,tx:330,ty:150,attesa:3000})},
 q=>{elicaP2(q,150);q.dopo=[[1500,()=>elicaP2(q,380)]];volanteP2(q,{x:890,y:90,tx:620,ty:140,attesa:1700})},
 q=>{Object.assign(q.nave,{bersaglio:true,vita:4,tutta:4});q.assalto=due}
];
function* dragoP2(g,q,daCapo){
 const finePonte=max(2700,620+durataVoce('WE ARE HERE. LOOK!'));
 const ctx=g.screen.ctx,n=q.nave,una=(k,o)=>volta(q,k,o);let scoglio=daCapo?null:0;TERRA_P2=SUOLI_P2.drago;
 vaiP2(q,'parte');q.karuPosa='scocca';if(daCapo){q.giu=74;Object.assign(n,{x:-200,y:110})}
 g.inScena=false;q.volanti=[];q.ganci=[];q.bombe=[];q.pallottole=[];q.soldati=[];
 while(q.tappa==='drago'){
  const t=due-q.da;pygame.event.get();g.keys=g.inScena?{}:{...keys,...tap};
  advanceBullets(g);
  q.giu=tra(q.giu??0,0,.02);q.dx=0;q.v.corsa+=q.fase==='citta'?3.2:7;q.v.passo=1;
  fondoVolo(ctx,q.v);
  if(scoglio!=null){ // la cima resta indietro
   scoglio+=2+scoglio*.03;const u=1-scoglio/760;if(u<=0)scoglio=null;else{ctx.save();ctx.globalAlpha=min(1,u*1.6);ctx.drawImage(disP2('cima'),0,0);ctx.restore();ctx.drawImage(disP2('rupe'),int(-scoglio),298)}
  }
  // il dirigibile insegue: lontano dietro, poi addosso
  const vicina=q.assalto&&!n.rotta;
  n.x=tra(n.x,n.rotta?-420:vicina?150+30*Math.sin(due/1300):q.fase==='parte'?-60:60+30*Math.sin(due/1700),n.rotta?.008:.015);n.y=tra(n.y,n.rotta?330:vicina?150:96,.015);n.k=tra(n.k,vicina?1.75:1.15,.02);
  if(n.x>-330){if(n.vita!=null)fumoNave(ctx,n);disegnaNaveP2(ctx,n)}
  if(q.fase==='parte'){
   if(una('dice',t>500))diceP2(q,'HOLD ON! MY CITY IS CLOSE.',2600,boccaKaru(q));
   if(una('seguono',t>3300&&!q.frase)){diceP2(q,'THE CAPTAIN FOLLOWS US.\nKEEP THEM OFF THE SERPENT!',3000,boccaKaru(q));suono('ombra',.4)}
   if(t>4600&&q.fatti.seguono){vaiP2(q,'lotta');q.ondata=0;VOLO_P2[0](q)}
  }else if(q.fase==='lotta'){
   if(q.dopo)q.dopo=q.dopo.filter(([ms,fa])=>t>ms?(fa(),false):true);
   const assalto=q.ondata===VOLO_P2.length-1;
   if(assalto&&n.bersaglio&&due>(q.prossimo??q.assalto+2600)){q.prossimo=due+casoP2(4200,5200);if(q.volanti.filter(s=>s.vita>0).length<2)volanteP2(q,{x:890,y:80,tx:random.randint(560,680),ty:random.randint(100,150),attesa:1200});if(!q.ganci.length&&!q.volanti.some(s=>s.elica&&s.vita>0))elicaP2(q,random.randint(160,400))}
   if(t>1200&&!q.volanti.some(s=>s.vita>0)&&!q.ganci.length&&!q.dopo?.length&&(!assalto||n.rotta)){
    if(assalto){vaiP2(q,'citta');q.pallottole.length=0;q.calma=1}else{q.ondata++;q.da=due;VOLO_P2[q.ondata](q)}
   }
   if(una('ganci',q.ganci.some(h=>h.preso)))diceP2(q,'A HARPOON! WHIP THE CHAIN!',2200,boccaKaru(q));
   if(una('motore',!!q.assalto&&due-q.assalto>900))diceP2(q,'THE ENGINE! USE THE SUN CROSSBOW!',3200,boccaKaru(q))
  }else if(q.fase==='citta'){
   if(una('ecco',t>500))diceP2(q,'WE ARE HERE. LOOK!',2000,boccaKaru(q));
   if(t>finePonte){yield* arrivoP2(g,q);return}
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
   const b=q.fase==='citta'?fascia01(t,finePonte-650,finePonte-50):0;if(b>0){ctx.fillStyle='rgba(255,226,190,'+b+')';ctx.fillRect(0,0,800,600)} // dentro una nuvola
  })
 }
}
// L'albatros con la citta' sul dorso: la camera si allontana, il serpente vola la' in fondo
const LUCI_P2=[[384,235],[653,272],[654,282],[651,294],[733,302],[734,310],[549,342],[682,352],[720,363],[484,379],[746,379],[890,383],[445,393],[635,395],[905,408],[929,408],[679,436],[917,437],[627,480],[697,476],[850,484],[804,489],[834,492]];
function* arrivoP2(g,q){
 const ctx=g.screen.ctx,da=due,im=disP2('citta_lontana'),una=(k,o)=>volta(q,k,o);g.inScena=true;clearKeys();g.bullets.length=0;spostaTela(0,0);suono('arrivo_luce',.5);
 q.giu=0;q.dx=0;q.karuPosa='su';q.frase=null;
 for(let t=0;t<7950;t=due-da){
  pygame.event.get();g.keys={};
  const z=1+.34*(1-dolce(t/6200)),w=1280/z,h=960/z,sx=(1280-w)*.56,sy=(960-h)*.34+3*Math.sin(t/900)*min(1,(960-h)/8),px=(x,y)=>[(x-sx)/w*800,(y-sy)/h*600];
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,sx,sy,w,h,0,0,800,600);ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';LUCI_P2.forEach(([x,y],i)=>{const [a,b]=px(x,y);alone(ctx,a,b,(11+5*caso(i))*z,'255,190,80',.3+.3*Math.sin(t/(160+190*caso(i))+i*2)+.12*Math.sin(t/61+i))});ctx.restore();
  for(let i=0;i<3;i++){const c=nuvolaTramonto(i),k=1.5+.4*i,x=1000-mod(t*(.035+.02*i)+i*520,1700);ctx.globalAlpha=.75;ctx.drawImage(c,int(x),int(500+20*i),int(c.width*k),int(c.height*k))}ctx.globalAlpha=1;
  const u=dolce(t/7600),k=tra(.52,.13,u),X=tra(-120,236,u),Y=tra(560,318,u)+5*Math.sin(t/520); // il serpente, sempre piu' piccolo
g.is_jumping=false;g.colpito=null;dragoPiccolo(g,q,X,Y,k,-.24*(1-u),true);
  q.bocca=[max(60,X+10*k),Y-185*k];
  if(una('gente',t>1500))diceP2(q,'MY PEOPLE LIVE\nON THE GREAT ALBATROSS.',3400,()=>q.bocca);
  fraseP2(ctx,q);
  const n=max(1-fascia01(t,0,700),fascia01(t,7300,7900));if(n>0){ctx.fillStyle='rgba(255,226,190,'+n+')';ctx.fillRect(0,0,800,600)}
  yield 1000/60
 }
}

// --- L'ordine: da = la tappa da cui si riparte (checkpoint); senza, dall'inizio
function* parte2(g,da){
 const quart=max(0,QUARTIERI_C.findIndex(Q=>Q.id==='p2_'+da)),assalto=da==='caduta'?0:TAPPE_A.findIndex(T=>T.id==='p2_'+da),duello=da?.startsWith('fine')?0:GIRI_V.indexOf('p2_'+da),q=nuovaP2(g,da??'sbarco'); // dal secondo quartiere in poi si riparte da li'
g.parte2Da=due;
 Object.assign(g,{current_background:SCENA_P2,gemme:g.gemme||0,life:vitaPiena(g),vita:vitaPiena(g),schegge:[],scossa:null,colpito:null,animazione:null,arco:null,last_whip_time:0,balestra:true});
 clearKeys();g.nascosto=false;
 if(da==='drago'){TERRA_P2=SUOLI_P2.drago;g.bullets.length=0;Object.assign(g,{jonny_x:300,jonny_y:TERRA_P2-PIEDI,inScena:false,is_jumping:false,jump_count:15,scatto:null})}
 else if(assalto<0&&duello<0&&!quart&&da!=='citta'){entraP2(g,q,q.tappa);if(q.tappa==='sbarco')vaiP2(q,'arriva');yield* aPiediP2(g,q)}
 if(assalto<0&&duello<0&&da!=='citta'&&!quart)yield* dragoP2(g,q,da==='drago');
 if(assalto<0&&duello<0)yield* cittaP2(g,q,quart);
 if(assalto>=0||duello>=0)g.costume=true; // il completo di piume dura fino alla caduta del finale
 if(duello<0)yield* attaccoP2(g,q,max(0,assalto),assalto<0||da==='caduta');
 if(!da?.startsWith('fine'))yield* duelloP2(g,q,max(0,duello));
 yield* finaleV(g,q,{fine_caduta:'caduta',fine_spiaggia:'spiaggia'}[da]);
 q.finita=true;g.inScena=false;spostaTela(0,0);clearKeys()
}
function* riprendiP2(g,da){ // dai checkpoint: la seconda parte, poi i titoli
 yield* parte2(g,da);
 yield* g.show_final_credits_on_image(g.screen,load_image('Credits.png',[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]));
 throw finished
}
const puntoP2=g=>{const q=g.parte2;return q?.tappa==='guida'&&!q.finita?'p2_guida':!q||q.finita||g.inScena||q.fase==='arriva'?null:{sbarco:'p2',strana:'p2_giungla',ragno:'p2_ragno',ponte:'p2_fuga',drago:'p2_drago',citta:QUARTIERI_C[q.quart??0].id,attacco:TAPPE_A[q.parteA??0].id,duello:GIRI_V[q.giro??0]}[q.tappa]??null};
