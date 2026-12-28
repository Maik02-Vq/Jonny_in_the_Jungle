'use strict';
// ---- Parte 2, strada in fiamme: la citta' si ribella ------------------------------------------------------------------
// Solo sfondo: figure piu' piccole e piu' scure di Jonny, che non si toccano e non fermano i colpi. Ogni scenetta si ripete per conto
// suo. Andando verso la torre la gente prende coraggio (q.posto): scappa, poi si difende, alla fine scappano i soldati.
// Disegni: p2_rivolta.py. Gridi: voci/sorgenti/rivolta_voci.py.
if(PARTE2){files['p2_rivolta.png']??='p2_rivolta.webp';for(const n of['fabbra','vecchio','guardia'])files['s_rivolta_'+n+'.mp3']??='s_rivolta_'+n+'.mp3'}
// x,y = piedi nel fondale; da = da quale abitante in poi si vede; chi = appare solo dopo che Jonny lo ha salvato
const SCENE_R=[
 {n:'vecchio',x:1100,y:556,da:0,giro:5200,grida:'Get off my roof!'},
 {n:'panettiere',x:712,y:556,da:0,giro:1700},
 {n:'guardia',x:417,y:363,da:1,giro:2300,grida:'For the albatross!'},
 {n:'mercante',x:925,y:556,chi:0,giro:1900},
 {n:'bambina',x:535,y:556,chi:1,giro:1500},
 {n:'erborista',x:772,y:351,chi:2,giro:2700},
 {n:'fabbra',x:335,y:556,chi:3,giro:3100,grida:'This is OUR city!'}
];
const INSIEME_R=3,PAUSA_GRIDO=13000; // scenette insieme sullo schermo (due figure l'una), quanto passa fra un grido e l'altro
function figuraR(ctx,n,x,y,{a=0,verso=1,su=0,alfa=1}={}){ // ruota attorno ai piedi
 if(alfa<=.02||x<-90||x>890)return;
 const [sx,w,h]=FIGURE_R[n];ctx.save();ctx.globalAlpha*=alfa;ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y-su));if(a)ctx.rotate(a);ctx.scale(verso,1);ctx.drawImage(disP2('rivolta'),sx,0,w,h,-int(w/2),-h,w,h);ctx.restore()
}
const scuriR={};
function salvatoR(ctx,n,x,y,su,a){ // il mercante e la bambina: lo stesso disegno della strada, piccolo e scurito una volta sola
 if(x<-90||x>890)return;
 const c=scuriR[n]??=(()=>{const im=disP2(n),w=im.width/2,h=im.height,k=.8,c=blank(int(w*k),int(h*k)),r=c.getContext('2d');r.imageSmoothingEnabled=false;r.drawImage(im,0,0,w,h,0,0,c.width,c.height);r.globalCompositeOperation='source-atop';r.fillStyle='rgba(58,16,48,.42)';r.fillRect(0,0,c.width,c.height);return c})();
 ctx.save();ctx.translate(int(x),int(y-su));if(a)ctx.rotate(a);ctx.drawImage(c,-int(c.width/2),-c.height);ctx.restore()
}
const saltoR=(t,ms,h)=>h*abs(Math.sin(t/ms*Math.PI)); // i passetti di chi corre
function lanciaR(ctx,u,x0,y0,x1,y1,tinte){ // un oggetto piccolo che vola ad arco
 if(u<=0||u>=1)return;const x=tra(x0,x1,u),y=tra(y0,y1,u)-52*Math.sin(u*Math.PI);ctx.save();ctx.translate(int(x),int(y));ctx.rotate(u*9);ctx.fillStyle='#1a0d14';ctx.fillRect(-6,-6,12,12);ctx.fillStyle=tinte[0];ctx.fillRect(-4,-4,8,8);ctx.fillStyle=tinte[1];ctx.fillRect(-3,-3,3,3);ctx.restore()
}
// t = tempo dentro il giro, X = piedi sullo schermo, fuga = da quanto i soldati scappano (0 = ancora no)
const MOSSE_R={
 vecchio(ctx,X,y,t,T,q){ // prima lo inseguono, poi e' lui a inseguire
  const u=t/T,va=u<.5,k=(va?u*2:2-u*2),x=X-50+130*k,v=va?1:-1,s=saltoR(due,190,5);
  if((q.posto??0)<1){figuraR(ctx,'para',x-v*78,y,{verso:-v,su:s});figuraR(ctx,'vecchio',x,y,{verso:v,su:saltoR(due,150,7),a:.06*v})}
  else{figuraR(ctx,'scappa',x+v*66,y,{verso:v,su:saltoR(due,130,7)});figuraR(ctx,'vecchio',x-v*22,y,{verso:v,su:s,a:.16*Math.sin(due/110)*v})}
 },
 panettiere(ctx,X,y,t,T,q){
  if((q.posto??0)<1){const d=26*Math.sin(due/900);figuraR(ctx,'panettiere',X-30+d,y,{verso:-1,su:saltoR(due,150,6)});figuraR(ctx,'para',X+62+d,y,{su:saltoR(due,190,4)});return}
  const c=t<150?t/150:max(0,1-(t-150)/300),d=t>700&&t<850?(t-700)/150:t>=850?max(0,1-(t-850)/300):0,b=max(c,d);
  figuraR(ctx,'para',X+86+9*b,y,{a:.2*b});figuraR(ctx,'panettiere',X+12*b,y,{a:.13*b,su:4*b});if(b>.9)stella(ctx,X+54,y-48,7)
 },
 guardia(ctx,X,y,t){
  const c=t<130?t/130:max(0,1-(t-130)/700);figuraR(ctx,'para_su',X+74+16*c,y,{a:.24*c+.05*Math.sin(due/90)});figuraR(ctx,'guardia',X+14*c,y,{a:.05*c})
 },
 mercante(ctx,X,y,t){
  const u=(t-300)/520;figuraR(ctx,'para',X+100+7*(u>1&&u<1.5),y,{a:u>1&&u<1.5?.18:0});salvatoR(ctx,'mercante',X,y,t<300?0:8*max(0,1-(t-300)/200),t<300?-.12*t/300:.1*max(0,1-(t-300)/300));lanciaR(ctx,u,X+16,y-58,X+92,y-56,['#c8743a','#ffc27a']);if(u>1&&u<1.25)stella(ctx,X+92,y-56,7)
 },
 bambina(ctx,X,y,t){
  const u=(t-200)/480;figuraR(ctx,'scappa',X+104+9*Math.sin(due/260),y,{verso:Math.cos(due/260)>0?1:-1,su:saltoR(due,140,5)});salvatoR(ctx,'bambina',X,y,saltoR(due,260,7),0);lanciaR(ctx,u,X+12,y-44,X+100,y-62,['#ff9a2a','#ffe08a']);if(u>1&&u<1.3)stella(ctx,X+100,y-62,6)
 },
 erborista(ctx,X,y,t){
  const u=(t-350)/480,f=max(0,t-900);figuraR(ctx,'erborista',X,y,{a:t<350?-.1*t/350:.12*max(0,1-(t-350)/250),su:t<350?0:5*max(0,1-(t-350)/200)});
  figuraR(ctx,'scappa_su',X+82+(f?min(60,f*.06):0),y,{su:f?saltoR(due,120,5):0,alfa:f?1-fascia01(f,900,1300):fascia01(t,0,250)});lanciaR(ctx,u,X+18,y-46,X+80,y-30,['#5aa8ee','#ffffff']);
  if(u>1&&u<2.6)for(let i=0;i<7;i++){const k=(u-1)/1.6,l=int(8+14*k);ctx.globalAlpha=.6*(1-k);ctx.fillStyle=i%2?'#7dffa0':'#b8f0c8';ctx.fillRect(int(X+80+(caso(i)-.5)*70*k-l/2),int(y-20-50*k*caso(i+5)-l/2),l,l)}ctx.globalAlpha=1
 },
 fabbra(ctx,X,y,t){ // carica, una martellata, e il soldato perde l'elmo in volo; poi ne arriva un altro
  const c=t<520?-.3*dolce(t/520):t<610?tra(-.3,.24,(t-520)/90):.24*max(0,1-(t-610)/500),v=(t-600)/950;
  if(t<600)figuraR(ctx,'para',X+92,y);else if(v<1)figuraR(ctx,'vola',X+96+150*v,y+230*v*v-170*v,{a:v*2.6,alfa:1-fascia01(v,.72,1)});else figuraR(ctx,'para',X+92+150*(1-fascia01(t,1900,2900)),y,{su:t<2900?saltoR(due,170,5):0,alfa:fascia01(t,1900,2200)});
  figuraR(ctx,'fabbra',X,y,{a:c,su:t>520&&t<700?5:0});if(t>600&&t<760)stella(ctx,X+74,y-44,int(16*(1-(t-600)/160))+2)
 }
};
function fugaR(ctx,s,X,y,f){ // alla fine: i soldati scappano via, la gente esulta
 const su=['guardia','erborista'].includes(s.n);figuraR(ctx,su?'scappa_su':'scappa',X+80+f*(su?.1:.17),y,{su:saltoR(due+s.x,125,7),alfa:su?1-fascia01(f,500,1000):1});
 const h=saltoR(due+s.x*3,330,9);if(s.chi===0||s.chi===1)salvatoR(ctx,s.n,X,y,h,0);else figuraR(ctx,s.n,X,y,{su:h,a:.08*Math.sin(due/160+s.x)})
}
function rivoltaP2(ctx,q){ // chiamata da sfondoStradaA, prima dei muri di fuoco
 const posto=q.posto??0,m=q.mosseR??={alfa:{},grido:null,poi:due+6000};
 const fuga=posto>=POSTI_A.length?due-(q.fugaR??=due):0,vede=SCENE_R.filter(s=>(s.chi==null?posto>=s.da:q.uniti?.[s.n])&&s.x-q.cam>-110&&s.x-q.cam<830);
 vede.sort((a,b)=>abs(a.x-q.cam-400)-abs(b.x-q.cam-400));
 vede.forEach((s,i)=>{
  const al=m.alfa[s.n]=tra(m.alfa[s.n]??0,i<INSIEME_R?1:0,.09);if(al<.03)return;
  const t=mod(due-(q.uniti?.[s.n]??-s.x*7),s.giro),X=s.x-q.cam;ctx.save();ctx.globalAlpha=al;if(fuga&&(s.n!=='fabbra'||fuga>6000))fugaR(ctx,s,X,s.y,fuga);else MOSSE_R[s.n](ctx,X,s.y,t,s.giro,q);ctx.restore()
 });
 for(const s of SCENE_R)if(!vede.includes(s))m.alfa[s.n]=0;
 gridaR(ctx,q,m,vede,posto)
}
function gridaR(ctx,q,m,vede,posto){ // piano, uno per volta, e mai sopra a chi parla davvero
 if(q.tappa!=='attacco'||q.passa)return;
 const zitti=q.frase||voceInCorso();
 if(m.grido&&zitti){sfumaSuono('rivolta_'+m.grido.s.n,120);m.grido=null;m.poi=due+3000}
 if(!m.grido&&!zitti&&due>m.poi){
  const s=vede.slice(0,INSIEME_R).filter(s=>s.grida&&posto>=(s.n==='vecchio'?1:0)&&s.x-q.cam>70&&s.x-q.cam<700&&due-(m[s.n]??-1e9)>PAUSA_GRIDO*2).sort((a,b)=>(m[a.n]??0)-(m[b.n]??0))[0];
  if(s){m.grido={s,da:due};m[s.n]=due;m.poi=due+PAUSA_GRIDO;suono('rivolta_'+s.n,.34)}
 }
 if(!m.grido)return;
 const t=due-m.grido.da;if(t>1900){m.grido=null;return}
 const s=m.grido.s,w=scritta(s.grida,2,'#ffe9c8','#e0a878');ctx.globalAlpha=min(1,t/120,(1900-t)/300);ctx.drawImage(w,int(max(8,min(792-w.width,s.x-q.cam-w.width/2))),int(s.y-(s.y<400?82:104)));ctx.globalAlpha=1
}
