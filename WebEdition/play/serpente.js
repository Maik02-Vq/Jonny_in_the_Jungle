'use strict';
// ---- Il serpente piumato di Karu -----------------------------------------------------------------------------------
// Una testa e tanti anelli che le vanno dietro sulla stessa strada. La strada e' una fila di punti [x,y,z] a distanza
// costante: z = 1 davanti a Jonny, -1 dietro, 0 alla sua altezza (solo li' ci si scontra).
const ANELLI_S=88,PASSO_S=22,PUNTO_S=4;
const pezzoK=(ctx,nome,x,y,a=0,sx=1,sy=1)=>{
 const [X,Y,w,h,px,py]=KARU[nome];
 ctx.save();ctx.translate(x,y);if(a)ctx.rotate(a);ctx.scale(sx,sy);ctx.drawImage(images['karu_pezzi.png'].img,X,Y,w,h,-px,-py,w,h);ctx.restore()
};
// Da una curva qualsiasi (u da 0 a 1) a punti equidistanti.
function stradaS(curva,fini=1500){
 const p=[];let prima=curva(0),resto=0;p.push(prima);
 for(let i=1;i<=fini;i++){
  const q=curva(i/fini),d=Math.hypot(q[0]-prima[0],q[1]-prima[1]);let fatto=PUNTO_S-resto;
  while(fatto<=d){const u=fatto/d;p.push([tra(prima[0],q[0],u),tra(prima[1],q[1],u),tra(prima[2]??0,q[2]??0,u)]);fatto+=PUNTO_S}
  resto=(resto+d)%PUNTO_S;prima=q
 }
 p.resto=resto;return p // resto: quanto manca dall'ultimo punto alla fine vera della curva
}
// Quanto e' grosso ogni anello: collo snello, pancia piena, coda sottile.
const grossoS=i=>i<9?tra(.7,1,dolce(i/9)):i<ANELLI_S*.55?1:tra(1,.3,((i-ANELLI_S*.55)/(ANELLI_S*.45))**1.15);
const POSTI_S=[70];let LUNGO_S=0; // distanza di ogni anello dalla testa, e lunghezza di tutto il serpente
function nuovoSerpente(strada,o={}){
 if(!LUNGO_S){for(let i=0;i<ANELLI_S;i++)POSTI_S.push(POSTI_S[i]+PASSO_S*max(.34,grossoS(i)));LUNGO_S=POSTI_S.at(-1)}
 return{strada,passi:0,dx:0,dy:0,verso:1,k:.86,bocca:0,piume:[],colpitoDa:-1e9,seme:0,fatti:{},...o}
}
// Dove sta e dove guarda il punto a distanza d dalla testa; null se non e' ancora sulla strada.
function puntoS(s,d){
 const f=(s.passi-d*s.k)/PUNTO_S;if(f<0||f>s.strada.length-1)return null;
 const i=min(s.strada.length-2,Math.floor(f)),u=f-i,[x,y,z=0]=s.strada[i],[x1,y1,z1=0]=s.strada[i+1],i0=max(0,i-4),i1=min(s.strada.length-1,i+5);
 return{x:tra(x,x1,u)+s.dx,y:tra(y,y1,u)+s.dy,z:tra(z,z1,u),a:Math.atan2(s.strada[i1][1]-s.strada[i0][1],s.strada[i1][0]-s.strada[i0][0])}
}
function anelliS(s){ // calcolati una volta per fotogramma
 if(s.quadro===due)return s.anelli;
 s.quadro=due;s.anelli=[];
 for(let i=0;i<ANELLI_S;i++){const p=puntoS(s,POSTI_S[i]);if(p){p.i=i;p.k=s.k*grossoS(i)*(1+.1*p.z);s.anelli.push(p)}}
 return s.anelli
}
let tuttoS=false; // vero: si disegna anche quello che sta fuori dallo schermo (parte2_citta.js)
const fuoriS=(p,m=90)=>!tuttoS&&(p.x<-m||p.x>800+m||p.y<-m||p.y>600+m);
// parte: 'dietro' (z<0), 'davanti' (z>=0) o tutto
function disegnaSerpentone(ctx,s,parte){
 const anelli=anelliS(s),mia=z=>!parte||(parte==='davanti'?z>=.02:z<.02);
 ctx.save();ctx.imageSmoothingEnabled=false;
 const coda=puntoS(s,LUNGO_S-8);
 if(coda&&mia(coda.z)&&!fuoriS(coda,200)){const v=s.verso;pezzoK(ctx,'coda',coda.x,coda.y,coda.a+Math.PI+.16*Math.sin(due/170),s.k*.86,s.k*.86*v*(1+.1*Math.sin(due/120)))}
 for(let n=anelli.length-1;n>=0;n--){
  const p=anelli[n];if(!mia(p.z)||fuoriS(p))continue;
  const i=p.i,a=p.a+Math.PI,v=s.verso,k=p.k,su=(d,l=0)=>[p.x+(Math.sin(a)*d*v+Math.cos(a)*l)*k,p.y+(-Math.cos(a)*d*v+Math.sin(a)*l)*k];
  if(i===10||i===11&&s.ali2)alaS(ctx,s,p,a,v,k);
  if(i%2===0&&i>1&&i<ANELLI_S-4){const [x,y]=su(33);pezzoK(ctx,'cresta'+(i/2)%2,x,y,a+v*.12*Math.sin(due/150-i*.5),k*.92,k*.92*v)}
  pezzoK(ctx,'anello',p.x,p.y,a,k,k*v);
  if(p.z<-.1){ctx.save();ctx.globalAlpha=min(.5,-p.z*.5);ctx.translate(p.x,p.y);ctx.rotate(a);ctx.fillStyle=s.ombra??'#16324a';ctx.fillRect(-29*k,-40*k,58*k,80*k);ctx.restore()}
  const f=s.piume.find(f=>f.anello===i&&!f.persa);
  if(f)piumaChiara(ctx,s,f,p,a,v,k,su)
 }
 const t=testaS(s);if(t&&mia(t.z))disegnaTestaS(ctx,s,t);
 ctx.restore()
}
function alaS(ctx,s,p,a,v,k){ // batte piano: si alza e si abbassa attorno alla spalla
 const b=Math.sin(due/230+s.seme),x=p.x+Math.sin(a)*14*v*k,y=p.y-Math.cos(a)*14*v*k;
 pezzoK(ctx,'ala',x,y,a+v*(.35-.55*b),k*1.05,k*1.05*v*(.62+.38*abs(b+.25)))
}
function piumaChiara(ctx,s,f,p,a,v,k,su){ // il bersaglio: grande, d'oro, pulsa
 const [x,y]=su(40),q=.5+.5*Math.sin(due/130+f.anello),[lx,ly]=su(78);f.x=lx;f.y=ly;f.z=p.z;
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,lx,ly,58+14*q,'255,214,90',.6+.3*q);ctx.restore();
 lampeggia(ctx,due-(f.colpitaDa??-1e9)<110?1:0,()=>pezzoK(ctx,'bersaglio',x,y,a-v*.1+v*.08*Math.sin(due/110),k*1.15,k*1.15*v));
 stella(ctx,lx+14*Math.sin(due/300),ly-10,int(4+7*q))
}
const testaS=s=>puntoS(s,30);
function disegnaTestaS(ctx,s,t){
 const v=s.verso,a=t.a+Math.PI+(s.alza??0)*v,k=s.k*(1+.1*t.z),b=s.bocca,su=(l,d)=>[t.x+(Math.cos(a)*l+Math.sin(a)*d*v)*k,t.y+(Math.sin(a)*l-Math.cos(a)*d*v)*k];
 lampeggia(ctx,due-s.colpitoDa<100?1:0,()=>{
  pezzoK(ctx,'collare',...su(12,0),a+.05*Math.sin(due/190),k*(.96+.04*Math.sin(due/160)),k*v*(.98+.05*Math.sin(due/160)));
  pezzoK(ctx,'mandibola',...su(-6,-22),a-v*(.04+.55*b),k,k*v);
  pezzoK(ctx,'testa',t.x,t.y,a+v*.16*b,k,k*v)
 });
 const [ox,oy]=su(-52,20+8*b);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,ox,oy,20+4*Math.sin(due/90),s.furia?'255,70,30':'255,200,60',.55);ctx.restore();
 s.occhio=[ox,oy];s.testaOra={x:t.x,y:t.y,a,v,k,su}
}
// Karu a cavalcioni: la sella segue l'anello, lui le va dietro come un cavaliere (molla sull'inclinazione e sui sobbalzi),
// le gambe stringono i fianchi, il mantello sventola. posa: scocca (redini in pugno), mira, su, su2.
const SELLA_S=158;
function moviCavaliere(s,p,a){
 const c=s.cav??={a,va:0,y:0,vy:0,py:p.y,mira:0};if(c.fatto===due)return c;
 let d=a-c.a;d=Math.atan2(Math.sin(d),Math.cos(d));if(abs(d)>1.6)c.a=a;c.va=(c.va+d*.09)*.8;c.a+=c.va; // ritarda, poi oltrepassa
 const salto=p.y-c.py;c.py=p.y;c.vy=(c.vy-c.y*.12-max(-4,min(4,salto-(c.salto??salto)))*.9)*.82;c.salto=salto;c.y=max(-9,min(3,c.y+c.vy)); // si solleva sulle staffe quando il dorso scende
 c.fatto=due;return c
}
function karuInGroppa(ctx,s,posa='scocca',parte,colpo=0){
 const p=puntoS(s,SELLA_S);if(!p||parte==='davanti'&&p.z<.02||parte==='dietro'&&p.z>=.02)return null;
 const a=p.a+Math.PI,v=s.verso,k=s.k*1.06,c=moviCavaliere(s,p,a),tira=posa==='mira'||posa==='su',t=due;
 c.mira=tra(c.mira,tira?1:0,.18);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(p.x+Math.sin(a)*34*v*s.k,p.y-Math.cos(a)*34*v*s.k);ctx.rotate(a);ctx.scale(k,k*v);
 const pezzo=(n,x,y,g=0,sx=1,sy=1)=>pezzoK(ctx,n,x,y,g,sx,sy);
 pezzo('sella',2,3);
 // tutto il busto ruota attorno al bacino: pende indietro quando tende l'arco
 const pende=(c.a-a)*v*.85+.035*Math.sin(t/210)+.10*c.mira-.16*colpo,su=c.y+1.2*Math.sin(t/160);
 ctx.save();ctx.translate(4,2+su);ctx.rotate(pende+(s.alza??0));
 for(let i=0;i<9;i++){const u=i/8,x=tra(20,29,Math.sin(u*2.6)),y=tra(-78,-8,u);pezzo('foglia'+i%2,x,y,.12+.75*u*.6+(.22+.2*u)*Math.sin(t/85-i*.9),.95+.2*u,1)}
 lampeggia(ctx,due-(s.karuColpito??-1e9)<110?1:0,()=>pezzo('busto_'+posa,0,0));
 if(s.crepe)crepeMaschera(ctx,-7,-70,s.crepe);
 ctx.restore();
 if(!tira){ // redini: dal pugno all'angolo della bocca
  const g=pende,fx=4+(-12*Math.cos(g)+38*Math.sin(g)),fy=2+su+(-12*Math.sin(g)-38*Math.cos(g));c.pugno=[fx,fy]
 }
 const molla=.10*Math.sin(t/160+1)+(c.y*.03),sprona=s.sprona&&due-s.sprona<420?Math.sin((due-s.sprona)/420*Math.PI*2)*.5:0;
 pezzo('coscia',6,-2+su*.5,-.06+molla*.6);
 const gx=6-32*Math.cos(molla*.6-.5)-1,gy=-2+su*.5+17;
 pezzo('stinco',gx+4,gy+3,-.1-molla-sprona);
 ctx.restore();
 const M=(x,y)=>{const X=p.x+Math.sin(a)*34*v*s.k,Y=p.y-Math.cos(a)*34*v*s.k,C=Math.cos(a),S=Math.sin(a);return[X+(C*x-S*y*v)*k,Y+(S*x+C*y*v)*k]};
 if(!tira&&!s.liberi&&s.testaOra&&c.pugno){
  const [x0,y0]=M(...c.pugno),[x1,y1]=s.testaOra.su(-14,-20),mx=(x0+x1)/2,my=(y0+y1)/2+10+5*Math.sin(t/120);
  for(const [l,q] of[[5,'#26120f'],[2.6,'#d9a441']]){ctx.strokeStyle=q;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx,my,x1,y1);ctx.stroke()}
  ctx.fillStyle='#ffe08a';ctx.fillRect(int(x1)-3,int(y1)-3,7,7)
 }
 const giraK=(x,y)=>{const C=Math.cos(pende+(s.alza??0)),S=Math.sin(pende+(s.alza??0));return M(4+C*x-S*y,2+su+S*x+C*y)};c.arco=giraK(-44,-44);c.volto=giraK(-7,-70);return c.arco
}
function crepeMaschera(ctx,x,y,n){ // la maschera si crepa a ogni fulmine
 const linee=[[[2,-16],[-2,-8],[3,-3],[-1,4]],[[-1,4],[4,8],[1,17]],[[3,-3],[9,-6],[13,-3]],[[-2,-8],[-9,-10]],[[4,8],[10,9]]];
 ctx.save();ctx.translate(x,y);ctx.lineCap='square';for(const [l,t] of[[3,'#2a0f16'],[1.3,Math.floor(due/90)%3?'#9fe4ff':'#ffffff']]){ctx.strokeStyle=t;ctx.lineWidth=l;for(const q of linee.slice(0,n*2+1)){ctx.beginPath();q.forEach(([a,b])=>ctx.lineTo(a,b));ctx.stroke()}}ctx.restore()
}
// Le strade. L'onda attraversa da destra a sinistra; i cerchi sono una spirale in cui si vola nel mezzo.
const ondaS=(y,alto,giri=1.6,da=930,a=-330)=>stradaS(u=>[tra(da,a,u),y+alto*Math.sin(u*Math.PI*2*giri),0]);
function cerchiS(centri,{raggio=152,passo=236,largo=104,da=960}={}){ // centri = altezza del buco di ogni cerchio
 const n=centri.length,cy=c=>{const i=max(0,min(n-1,Math.floor(c)));return tra(centri[i],centri[min(n-1,i+1)],fascia01(c-i,.3,1))};
 const p=stradaS(u=>{
  const c=u*(n+.9)-.45,g=(c+.0)*Math.PI*2; // un giro per cerchio: in alto, davanti, in basso, dietro
  if(c<0){const q=-c/.45;return[da+q*330,centri[0]-raggio-60*q*q,0]}
  if(c>n){const q=(c-n)/.45;return[da-n*passo-q*900,centri[n-1]-raggio-140*q*q,0]}
  return[da-c*passo-Math.sin(g)*largo,cy(c)-raggio*Math.cos(g),Math.sin(g)]
 },3000);
 p.buchi=centri.map((y,i)=>[da-(i+.5)*passo,y]);return p
}
