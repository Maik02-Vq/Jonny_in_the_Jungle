'use strict';
// ---- Parte 2, strada in fiamme: la citta' si ribella ------------------------------------------------------------------
// Solo sfondo: figure piu' piccole e piu' scure di Jonny, che non si toccano e non fermano i colpi. Ogni scenetta si ripete per conto
// suo. Stanno TUTTI in alto (tetti, tenda, ponticello): in strada si confondevano con i nemici veri (Michele, 28 dicembre).
// Ognuno si batte col suo soldato: colpi, parate e risposte in ciclo, senza fine, anche se Jonny torna indietro.
// Disegni: p2_rivolta.py. Gridi: voci/sorgenti/rivolta_voci.py.
if(PARTE2){files['p2_rivolta.png']??='p2_rivolta.webp';for(const n of['fabbra','vecchio','guardia'])files['s_rivolta_'+n+'.mp3']??='s_rivolta_'+n+'.mp3'}
// x,y = piedi del cittadino sul fondale; y2 = piedi del soldato, se la trave pende; chi = arriva solo dopo che Jonny lo ha salvato;
// sale = da dove salta su, in strada
const SCENE_R=[
 {n:'vecchio',x:678,y:347,grida:'Get off my roof!'},
 {n:'guardia',x:412,y:363,grida:'For the albatross!'},
 {n:'mercante',x:866,y:347,chi:0,sale:900},
 {n:'bambina',x:590,y:171,y2:181,chi:1,sale:560,tira:true},
 {n:'erborista',x:254,y:317,chi:2,sale:340,tira:true},
 {n:'fabbra',x:98,y:296,chi:3,sale:130,grida:'This is OUR city!'}
];
const PAUSA_GRIDO=13000,SALTO_R=850,K_R=.75; // quanto passa fra un grido e l'altro; il salto dalla strada al tetto; passi piu' corti, come le figure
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
function figuraR(ctx,n,i,x,y,{su=0,alfa=1,k=1}={}){ // x = in mezzo ai piedi
 if(alfa<=.02||x<-100||x>900)return;
 const [sx,sy,w,h,px]=POSE_R[n][i];ctx.save();ctx.globalAlpha*=alfa;ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y-su));ctx.scale(k,k);ctx.drawImage(disP2('rivolta'),sx,sy,w,h,-px,-h,w,h);ctx.restore()
}
function lottaR(ctx,s,X,ora,nasce=1){ // nasce = quanto si vede il soldato, appena arrivato; ora = da quanto dura questa lotta: i due copioni si alternano
 const c=s.tira?TIRI_R:LOTTA_R,k=K_R,y=s.y,y2=s.y2??y,tutto=c[0].ms+c[1].ms;let t=mod(ora,tutto),v=c[0];if(t>=v.ms){t-=v.ms;v=c[1]}
 let i=0;while(t>=v[i][0])t-=v[i++][0];
 const [ms,a,xa,b,xb,fatto]=v[i],[,a0,xa0,b0,xb0,prima]=v[(i||v.length)-1],u=dolce(t/ms),lontano=(s.tira?118:104)*k;
 const Xa=X+tra(xa0,xa,u)*k+(a?0:1.5*Math.sin(due/210+s.x)),Xb=X+lontano+tra(xb0,xb,u)*k+(b?0:1.5*Math.sin(due/190+s.x+2)),cammina=!b&&abs(xb-xb0)>20;
 figuraR(ctx,'soldato',b,Xb,y2,{alfa:nasce,su:b===4?9*k*Math.sin(min(1,(prima==='colpo'?t:0)/ms)*Math.PI):cammina?4*k*abs(Math.sin(due/95)):b?0:1.2*abs(Math.sin(due/260))});
 figuraR(ctx,s.n,a,Xa,y,{su:a?0:1.2*abs(Math.sin(due/280+1))});
 const da=fatto&&fatto!=='lancia'?t:prima&&prima!=='lancia'?v[(i||v.length)-1][0]+t:1e9,che=fatto??prima; // da quanto e' partito il colpo
 if(da<170){const x=che==='parato'?Xa+24*k:Xb-22*k;stella(ctx,x,y2-48*k,int((che==='colpo'?13:8)*k*(1-da/200))+2)}
 if(da<420&&che==='colpo'||b===4)for(let j=0;j<5;j++){const w=mod(due/420+j*.2,1),l=int((3+6*w)*k);ctx.globalAlpha*=.45*(1-w);ctx.fillStyle='#c89a86';ctx.fillRect(int(Xb-10+16*caso(j+3)-20*w),int(y2-4-14*w*caso(j)),l,l);ctx.globalAlpha/=.45*(1-w)||1}
 if(s.tira){
  const blu=s.n==='erborista',q=v.findIndex(p=>p[5]==='lancia'),volo=v.slice(q,i).reduce((z,p)=>z+p[0],0)+t,w=i>=q?(volo-30)/370:-1;
  if(w>0&&w<1){const x=tra(Xa+30*k,Xb-12*k,w),Y=tra(y,y2,w)-46*k-(blu?26:10)*Math.sin(w*Math.PI);ctx.save();ctx.translate(int(x),int(Y));ctx.rotate(w*8);const [e,d]=blu?['#5ab8ff','#dff4ff']:['#8a7a70','#d8c8b8'];ctx.fillStyle='#1a0d14';ctx.fillRect(-5,-5,10,10);ctx.fillStyle=e;ctx.fillRect(-3,-3,7,7);ctx.fillStyle=d;ctx.fillRect(-3,-3,3,3);ctx.restore()}
  if(blu&&volo>400&&volo<1300&&i>=q)for(let j=0;j<8;j++){const z=(volo-400)/900,l=int(6+12*z);ctx.save();ctx.globalAlpha*=.6*(1-z);ctx.fillStyle=j%2?'#5ab8ff':'#b8e4ff';ctx.fillRect(int(Xb+(caso(j)-.5)*60*z-l/2),int(y2-28-44*z*caso(j+5)-l/2),l,l);ctx.restore()}
 }
}
function saltoR(ctx,s,X,x0,u){ // chi e' stato salvato salta dalla strada al suo tetto, e rimpicciolisce
 const p=dolce(u);figuraR(ctx,s.n,u<.12||u>.92?0:1,tra(x0,X,p),tra(TERRA_P2,s.y,p),{su:70*Math.sin(u*Math.PI),k:tra(1.5,1,p)})
}
function rivoltaP2(ctx,q){ // chiamata da sfondoStradaA, prima dei muri di fuoco
 const m=q.mosseR??={grido:null,poi:due+6000},vede=SCENE_R.filter(s=>(s.chi==null||q.uniti?.[s.n])&&s.x-q.cam>-170&&s.x-q.cam<870);
 for(const s of vede){
  const X=s.x-q.cam,u=s.chi==null?1e9:due-q.uniti[s.n];
  if(u<SALTO_R)saltoR(ctx,s,X,s.sale-q.cam,u/SALTO_R);else lottaR(ctx,s,X,s.chi==null?due+s.x*7:u-SALTO_R,s.chi==null?1:min(1,(u-SALTO_R)/350))
 }
 gridaR(ctx,q,m,vede)
}
function gridaR(ctx,q,m,vede){ // piano, uno per volta, e mai sopra a chi parla davvero
 if(q.tappa!=='attacco'||q.passa)return;
 const zitti=q.frase||voceInCorso();
 if(m.grido&&zitti){sfumaSuono('rivolta_'+m.grido.s.n,120);m.grido=null;m.poi=due+3000}
 if(!m.grido&&!zitti&&due>m.poi){
  const s=vede.filter(s=>s.grida&&s.x-q.cam>70&&s.x-q.cam<700&&due-(m[s.n]??-1e9)>PAUSA_GRIDO*2).sort((a,b)=>(m[a.n]??0)-(m[b.n]??0))[0];
  if(s){m.grido={s,da:due};m[s.n]=due;m.poi=due+PAUSA_GRIDO;suono('rivolta_'+s.n,.34)}
 }
 if(!m.grido)return;
 const t=due-m.grido.da;if(t>1900){m.grido=null;return}
 const s=m.grido.s,w=scritta(s.grida,2,'#ffe9c8','#e0a878');ctx.globalAlpha=min(1,t/120,(1900-t)/300);ctx.drawImage(w,int(max(8,min(792-w.width,s.x-q.cam-w.width/2))),int(s.y-84));ctx.globalAlpha=1
}
