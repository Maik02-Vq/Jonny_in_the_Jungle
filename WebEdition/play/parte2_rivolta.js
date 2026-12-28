'use strict';
// ---- Parte 2, strada in fiamme: la citta' si ribella ------------------------------------------------------------------
// Solo sfondo: figure piu' piccole e piu' scure di Jonny, che non si toccano e non fermano i colpi. Ogni scenetta si ripete per conto
// suo. Ognuno si batte col suo soldato: colpi, parate e risposte in ciclo; quando Jonny ha salvato tutti, i soldati scappano.
// Disegni: p2_rivolta.py. Gridi: voci/sorgenti/rivolta_voci.py.
if(PARTE2){files['p2_rivolta.png']??='p2_rivolta.webp';for(const n of['fabbra','vecchio','guardia'])files['s_rivolta_'+n+'.mp3']??='s_rivolta_'+n+'.mp3'}
// x,y = piedi del cittadino: in strada 566, un pelo dietro a Jonny e sempre SULLE assi (a 556 sembravano sospesi); f = disegno; da = da quale abitante in poi si vede; chi = appare solo dopo che Jonny lo ha salvato
const SCENE_R=[
 {n:'vecchio',x:1090,y:566,da:0,grida:'Get off my roof!'},
 {n:'sentinella',f:'guardia',x:706,y:566,da:0},
 {n:'guardia',x:412,y:363,da:0,su:true,grida:'For the albatross!'},
 {n:'mercante',x:912,y:566,chi:0},
 {n:'bambina',x:540,y:566,chi:1,tira:true},
 {n:'erborista',x:762,y:348,chi:2,su:true,tira:true},
 {n:'fabbra',x:318,y:566,chi:3,grida:'This is OUR city!'}
];
const INSIEME_R=3,PAUSA_GRIDO=13000; // scenette insieme sullo schermo (due figure l'una), quanto passa fra un grido e l'altro
// La lotta e' un copione che si ripete. Ogni passo: durata, posa e spostamento del cittadino, posa e spostamento del soldato, cosa succede.
// Cittadino: 0 in guardia, 1 carica, 2 colpisce, 3 para. Soldato: gli stessi, poi 4 colpito, 5 a terra, 6 e 7 corre
const LOTTA_R=[
 [[520,0,0,0,0],[270,1,-6,0,4],[80,2,10,3,6,'para'],[240,2,10,3,12],[280,0,2,0,8],[290,0,0,1,12],[80,3,-4,2,-10,'parato'],[240,3,-12,2,-10],[240,0,-6,0,0],[230,1,-10,0,0],[70,2,16,4,12,'colpo'],[380,2,16,4,34],[460,0,6,5,40],[340,0,0,0,34],[420,0,0,0,0]],
 [[380,0,0,0,0],[290,0,0,1,10],[80,3,-4,2,-12,'parato'],[220,3,-14,2,-12],[250,1,-14,0,-2],[80,2,6,3,2,'para'],[200,2,6,3,10],[260,0,0,1,14],[80,3,-4,2,-10,'parato'],[180,3,-10,2,-10],[210,1,-8,0,-2],[80,2,8,3,4,'para'],[160,2,8,3,8],[200,1,0,0,8],[70,2,18,4,18,'colpo'],[380,2,18,4,40],[460,0,6,5,46],[340,0,0,0,38],[440,0,0,0,0]]
],TIRI_R=[
 [[560,0,0,0,0],[380,1,-3,1,-12],[80,2,5,1,-18,'lancia'],[320,2,5,1,-28],[70,2,5,4,-18,'colpo'],[380,0,0,4,8],[480,0,0,5,12],[380,0,0,0,8],[320,0,0,0,0]],
 [[320,0,0,0,-14],[300,0,0,1,-34],[80,3,-4,2,-46],[340,3,-6,2,-46],[280,0,-4,0,-24],[340,1,-6,0,-12],[80,2,3,0,-8,'lancia'],[320,2,3,3,-6],[70,2,3,4,4,'colpo'],[380,0,0,4,24],[480,0,0,5,28],[360,0,0,0,18],[300,0,0,0,0]]
];
for(const l of[LOTTA_R,TIRI_R])for(const c of l)c.ms=c.reduce((a,p)=>a+p[0],0);
function figuraR(ctx,n,i,x,y,{verso=1,su=0,alfa=1}={}){ // x = in mezzo ai piedi
 if(alfa<=.02||x<-100||x>900)return;
 const [sx,sy,w,h,px]=POSE_R[n][i];ctx.save();ctx.globalAlpha*=alfa;ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y-su));ctx.scale(verso,1);ctx.drawImage(disP2('rivolta'),sx,sy,w,h,-px,-h,w,h);ctx.restore()
}
function lottaR(ctx,s,X,y,ora){ // ora = da quanto dura questa lotta: i due copioni si alternano
 const c=s.tira?TIRI_R:LOTTA_R,k=s.su?.75:1,tutto=c[0].ms+c[1].ms;let t=mod(ora,tutto),v=c[0];if(t>=v.ms){t-=v.ms;v=c[1]}
 let i=0;while(t>=v[i][0])t-=v[i++][0];
 const [ms,a,xa,b,xb,fatto]=v[i],[,a0,xa0,b0,xb0,prima]=v[(i||v.length)-1],u=dolce(t/ms),lontano=(s.tira?118:104)*k;
 const Xa=X+tra(xa0,xa,u)*k+(a?0:1.5*Math.sin(due/210+s.x)),Xb=X+lontano+tra(xb0,xb,u)*k+(b?0:1.5*Math.sin(due/190+s.x+2)),cammina=!b&&abs(xb-xb0)>20;
 figuraR(ctx,'soldato'+(s.su?'_su':''),b,Xb,y,{su:b===4?9*k*Math.sin(min(1,(prima==='colpo'?t:0)/ms)*Math.PI):cammina?4*k*abs(Math.sin(due/95)):b?0:1.2*abs(Math.sin(due/260))});
 figuraR(ctx,(s.f??s.n)+(s.su?'_su':''),a,Xa,y,{su:a?0:1.2*abs(Math.sin(due/280+1))});
 const da=fatto&&fatto!=='lancia'?t:prima&&prima!=='lancia'?v[(i||v.length)-1][0]+t:1e9,che=fatto??prima; // da quanto e' partito il colpo
 if(da<170){const x=che==='parato'?Xa+24*k:Xb-22*k;stella(ctx,x,y-48*k,int((che==='colpo'?13:8)*k*(1-da/200))+2)}
 if(da<420&&che==='colpo'||b===4)for(let j=0;j<5;j++){const w=mod(due/420+j*.2,1),l=int((3+6*w)*k);ctx.globalAlpha*=.45*(1-w);ctx.fillStyle='#c89a86';ctx.fillRect(int(Xb-10+16*caso(j+3)-20*w),int(y-4-14*w*caso(j)),l,l);ctx.globalAlpha/=.45*(1-w)||1}
 if(s.tira){
  const q=v.findIndex(p=>p[5]==='lancia'),volo=v.slice(q,i).reduce((z,p)=>z+p[0],0)+t,w=i>=q?(volo-30)/370:-1;
  if(w>0&&w<1){const x=tra(Xa+30*k,Xb-12*k,w),Y=y-46*k-(s.su?26:10)*Math.sin(w*Math.PI);ctx.save();ctx.translate(int(x),int(Y));ctx.rotate(w*8);const [e,d]=s.su?['#5ab8ff','#dff4ff']:['#8a7a70','#d8c8b8'];ctx.fillStyle='#1a0d14';ctx.fillRect(-5,-5,10,10);ctx.fillStyle=e;ctx.fillRect(-3,-3,7,7);ctx.fillStyle=d;ctx.fillRect(-3,-3,3,3);ctx.restore()}
  if(s.su&&volo>400&&volo<1300&&i>=q)for(let j=0;j<8;j++){const z=(volo-400)/900,l=int(6+12*z);ctx.save();ctx.globalAlpha*=.6*(1-z);ctx.fillStyle=j%2?'#5ab8ff':'#b8e4ff';ctx.fillRect(int(Xb+(caso(j)-.5)*60*z-l/2),int(y-28-44*z*caso(j+5)-l/2),l,l);ctx.restore()}
 }
}
function fugaR(ctx,s,X,y,f){ // alla fine: i soldati scappano via, la gente alza le armi ed esulta
 const u=s.su?'_su':'',k=s.su?.75:1;figuraR(ctx,'soldato'+u,6+Math.floor((due+s.x)/110)%2,X+104*k+f*(s.su?.12:.19),y,{su:3*abs(Math.sin((due+s.x)/110*Math.PI)),alfa:s.su?1-fascia01(f,500,1000):1});
 const h=abs(Math.sin((due+s.x*3)/330*Math.PI));figuraR(ctx,(s.f??s.n)+u,h>.25?1:0,X,y,{su:9*k*h})
}
function rivoltaP2(ctx,q){ // chiamata da sfondoStradaA, prima dei muri di fuoco
 const posto=q.posto??0,m=q.mosseR??={alfa:{},grido:null,poi:due+6000};
 const fuga=posto>=POSTI_A.length?due-(q.fugaR??=due):0,vede=SCENE_R.filter(s=>(s.chi==null?posto>=s.da:q.uniti?.[s.n])&&s.x-q.cam>-110&&s.x-q.cam<830);
 vede.sort((a,b)=>abs(a.x-q.cam-400)-abs(b.x-q.cam-400));
 vede.forEach((s,i)=>{
  const al=m.alfa[s.n]=tra(m.alfa[s.n]??0,i<INSIEME_R?1:0,.09);if(al<.03)return;
  const X=s.x-q.cam;ctx.save();ctx.globalAlpha=al;if(fuga&&(s.n!=='fabbra'||fuga>9000))fugaR(ctx,s,X,s.y,s.n==='fabbra'?fuga-9000:fuga);else lottaR(ctx,s,X,s.y,due-(q.uniti?.[s.n]??-s.x*7));ctx.restore()
 });
 for(const s of SCENE_R)if(!vede.includes(s))m.alfa[s.n]=0;
 gridaR(ctx,q,m,vede,posto)
}
function gridaR(ctx,q,m,vede,posto){ // piano, uno per volta, e mai sopra a chi parla davvero
 if(q.tappa!=='attacco'||q.passa)return;
 const zitti=q.frase||voceInCorso();
 if(m.grido&&zitti){sfumaSuono('rivolta_'+m.grido.s.n,120);m.grido=null;m.poi=due+3000}
 if(!m.grido&&!zitti&&due>m.poi){
  const s=vede.slice(0,INSIEME_R).filter(s=>s.grida&&s.x-q.cam>70&&s.x-q.cam<700&&due-(m[s.n]??-1e9)>PAUSA_GRIDO*2).sort((a,b)=>(m[a.n]??0)-(m[b.n]??0))[0];
  if(s){m.grido={s,da:due};m[s.n]=due;m.poi=due+PAUSA_GRIDO;suono('rivolta_'+s.n,.34)}
 }
 if(!m.grido)return;
 const t=due-m.grido.da;if(t>1900){m.grido=null;return}
 const s=m.grido.s,w=scritta(s.grida,2,'#ffe9c8','#e0a878');ctx.globalAlpha=min(1,t/120,(1900-t)/300);ctx.drawImage(w,int(max(8,min(792-w.width,s.x-q.cam-w.width/2))),int(s.y-(s.y<400?82:104)));ctx.globalAlpha=1
}
