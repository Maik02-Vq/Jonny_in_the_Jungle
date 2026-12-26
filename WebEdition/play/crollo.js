'use strict';
// ---- Scena 9: il pavimento che si spacca sotto Duskar -------------------------------
// Le lastre sono ritagliate dal pavimento dipinto (tempio2). Prima si crepano, con la
// lava nelle fessure; dopo il pugno di Duskar si staccano e cadono, e resta il buco.
const PAV={x:70,y:462,w:230,h:41,q:2},IMPATTO=[500,488],PUGNO_X=404; // w e h in quadretti da q punti: il piano fino a 508, poi la parete davanti
const BUCO_X=[110,540],SPESSO=9;
let lastre=null;
function preparaCrollo(){
 const {x:X,y:Y,w:W,h:H,q:Q}=PAV,semi=[],chi=new Int16Array(W*H).fill(-1);
 for(let r=0;r<2;r++)for(let c=-1;c<9;c++)semi.push([X+(c+.5*r+.25+.5*caso(r*17+c))*56,Y+(r+.3+.4*caso(r*11+c+60))*24]);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=X+i*Q,y=Y+j*Q;
  if(x>140&&x<186&&y>520-3*caso(i>>1))continue; // il medaglione azzurro resta al suo posto
  if(i>W-3-7*caso((j>>2)+30)||j<2*caso(i>>2)||j>=H-7*caso((i>>2)+90))continue;
  const sx=x+3*Math.sin(y*.45+Math.floor(x/14)),sy=y+1.6*Math.sin(x*.19);
  let meglio=1e9;semi.forEach(([a,b],k)=>{const d=(sx-a)**2+((sy-b)*2.6)**2;if(d<meglio){meglio=d;chi[j*W+i]=k}})
 }
 // Crepe: i quadretti fra due lastre, ordinati da dove Duskar tocca terra. Certe corrono avanti, altre restano indietro.
 const crepe=[];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const a=chi[j*W+i];if(a<0)continue;
  for(const [di,dj] of[[1,0],[0,1]]){
   const b=i+di<W&&j+dj<H?chi[(j+dj)*W+i+di]:-1;
   if(b<0||a===b)continue;
   const x=X+i*Q,y=Y+j*Q,lato=min(a,b)*37+max(a,b);
   crepe.push([Math.hypot(x-IMPATTO[0],(y-IMPATTO[1])*1.6)*(.78+.5*caso(lato)),x,y,caso(lato+5)]);break
  }
 }
 crepe.sort((a,b)=>a[0]-b[0]);
 // Una figura per ogni lastra: faccia dipinta sopra, spessore di pietra sotto.
 const fondo=images['tempio2.png'].img,kx=fondo.width/800,ky=fondo.height/600,pezzi=[];
 semi.forEach(([sx],k)=>{
  let x0=1e9,x1=-1,y0=1e9,y1=-1;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(chi[j*W+i]===k){x0=min(x0,i);x1=max(x1,i);y0=min(y0,j);y1=max(y1,j)}
  if(x1<0)return;
  const cx=X+(x0+x1+1)/2*Q;if(cx<BUCO_X[0]||cx>BUCO_X[1])return;
  const w=(x1-x0+1)*Q,h=(y1-y0+1)*Q,faccia=blank(w,h),f=faccia.getContext('2d');
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(chi[j*W+i]===k)f.fillRect((i-x0)*Q,(j-y0)*Q,Q,Q);
  const lato=blank(w,h),l=lato.getContext('2d');l.drawImage(faccia,0,0);l.globalCompositeOperation='source-in';l.fillStyle='#3a2230';l.fillRect(0,0,w,h);
  l.globalCompositeOperation='source-atop';l.fillStyle='#24141f';for(let i=0;i<w;i+=10)l.fillRect(i+int(6*caso(i+k)),0,2,h);
  f.globalCompositeOperation='source-in';f.imageSmoothingEnabled=false;f.drawImage(fondo,(X+x0*Q)*kx,(Y+y0*Q)*ky,w*kx,h*ky,0,0,w,h);
  f.globalCompositeOperation='source-atop';f.fillStyle='rgba(30,4,10,.56)';f.fillRect(0,0,w,h);
  const img=blank(w,h+SPESSO),c=img.getContext('2d');for(let s=SPESSO;s>0;s--)c.drawImage(lato,0,s);
  c.fillStyle='rgba(255,110,30,.75)';c.globalCompositeOperation='source-atop';c.fillRect(0,h+SPESSO-3,w,3);c.globalCompositeOperation='source-over';c.drawImage(faccia,0,0);
  pezzi.push({k,img,x:cx,y:Y+(y0+y1+1)/2*Q,w,h,giro:caso(k+8)<.5?-1:1})
 });
 // Quelle sotto i piedi di Duskar (al centro) cedono per ultime, tutte insieme e con lui.
 for(const p of pezzi){p.sotto=abs(p.x-302)<98;p.quando=p.sotto?CEDE_MS+50*caso(p.k):40+abs(p.x-PUGNO_X)*1.5+130*caso(p.k+3)}
 lastre={chi,crepe,pezzi}
}
const CEDE_MS=780;
// raggio = fin dove sono arrivate le crepe, luce = quanto brilla la lava dentro
function disegnaCrepe(ctx,e,raggio,luce){
 if(!lastre)preparaCrollo();
 const c=e.crepe??={tela:blank(PAV.w*PAV.q+4,PAV.h*PAV.q+4),n:0},t=c.tela.getContext('2d');
 for(;c.n<lastre.crepe.length&&lastre.crepe[c.n][0]<raggio;c.n++){
  const [,x,y,v]=lastre.crepe[c.n],a=x-PAV.x,b=y-PAV.y;
  t.globalCompositeOperation='destination-over';t.fillStyle='#14060c';t.fillRect(a-2,b-2,6,5);t.globalCompositeOperation='source-over';
  t.fillStyle=v<.2?'#ffc45c':v<.6?'#ff8a2a':'#d8421a';t.fillRect(a,b,2,2)
 }
 ctx.drawImage(c.tela,PAV.x,PAV.y);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=luce*(.22+.16*Math.sin(due/150));ctx.drawImage(c.tela,PAV.x,PAV.y);
 for(let x=IMPATTO[0]-20;x>IMPATTO[0]-raggio*.95&&x>100;x-=62)alone(ctx,x,486,58,'255,90,25',luce*(.2+.07*Math.sin(due/210+x)));
 ctx.restore()
}
// Le crepe avanzano a scatti: ogni nuovo traguardo fa rumore e stacca qualche sassolino.
function avanzaCrepe(g,e,traguardo){
 e.raggio??=0;
 if(traguardo>(e.traguardo??0)){
  if(e.traguardo){suono('crepa',.6);scuoti(g,2.2,180)}
  e.traguardo=traguardo
 }
 const prima=e.raggio;e.raggio+=(e.traguardo-e.raggio)*.16;
 if(e.raggio-prima>1.2){const x=IMPATTO[0]-e.raggio*.9;if(x>90)schegge(g,x,480+14*Math.random(),1,['#c99a6a','#8a5f48','#ffb03a'],2.2)}
}
// Il buco: spessore della pietra sotto l'orlo di fondo, poi la lava. Si ricalcola solo quando cade una lastra.
function disegnaBuco(ctx,e,t){
 const {x:X,y:Y,w:W,h:H,q:Q}=PAV,b=e.buco??={tela:blank(W,H),n:-1,orlo:null};
 const via=lastre.pezzi.filter(p=>t>=p.quando-130);
 if(via.length!==b.n){
  b.n=via.length;const tolte=new Set(via.map(p=>p.k)),dentro=(i,j)=>i>=0&&i<W&&j>=0&&j<H&&tolte.has(lastre.chi[j*W+i]);
  const c=b.tela.getContext('2d'),d=c.createImageData(W,H),orlo=new Path2D();
  orlo.rect(-60,-400,920,400+Y+2);
  for(let i=0;i<W;i++){
   let muro=0,ultimo=-1;
   for(let j=0;j<H;j++){
    if(!dentro(i,j)){muro=0;continue}
    ultimo=j;const n=(j*W+i)*4,u=j/H;let r;
    if(muro<10)r=muro===0?[20,8,16]:caso(int(i/6+(muro>>2)*.5)*3+(muro>>2))<.3||muro%4===0?[44,20,30]:[78,42,44].map(v=>v*(1-.07*muro)); // pietra spezzata
    else if(muro<11)r=[214,84,34];
    else{const l=u*.86+.09*Math.sin(i*.09+j*.8)+.2*caso(int((i+caso(j)*9)/7)*13+j*31);r=l<.42?[150,34,20]:l<.6?[222,74,26]:l<.8?[255,132,40]:l<.95?[255,190,84]:[255,232,150]}
    if(!dentro(i,j+1))r=[40,14,18];
    muro++;d.data.set([...r,255],n)
   }
   if(ultimo>=0)orlo.rect(X+i*Q-.5,Y,Q+1,(ultimo+1)*Q)
  }
  c.putImageData(d,0,0);b.orlo=orlo
 }
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(b.tela,X,Y,W*Q,H*Q);ctx.restore();
 const k=min(1,b.n/lastre.pezzi.length);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,302,510,300,'255,100,28',.4*k);ctx.restore();
 return b.orlo
}
function disegnaLastra(ctx,p,x,y,a,k=1){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);ctx.drawImage(p.img,-p.w/2,-p.h/2);ctx.restore()
}
// Le lastre staccate: sussultano, si inclinano e precipitano. Va chiamata dentro il ritaglio del buco.
function lastreCheCadono(ctx,t){
 for(const p of lastre.pezzi){
  const q=t-p.quando;if(q<-130||q>620)continue;
  if(q<0)disegnaLastra(ctx,p,p.x,p.y-3*Math.sin((q+130)/130*Math.PI),p.giro*.05*(q+130)/130);
  else disegnaLastra(ctx,p,p.x+p.giro*q*.012,p.y+q*q*.00053+q*.02,p.giro*(.05+q*(p.sotto?.0006:.0013)))
 }
}
// Pezzi piu' piccoli che il pugno fa saltare in aria e che ricadono nella voragine.
function sassiInAria(ctx,t){
 for(let i=0;i<14;i++){
  const p=lastre.pezzi[i*5%lastre.pezzi.length],s=t/16.7,x=PUGNO_X+(caso(i)-.55)*70+(caso(i+20)-.62)*5*s,y=478-(5+6*caso(i+40))*s+.3*s*s;
  if(t<0||y>535)continue;
  disegnaLastra(ctx,p,x,y,(caso(i+60)-.5)*.4*s,.26+.3*caso(i+80))
 }
}
// Nel pozzo le stesse pietre precipitano accanto a loro: dietro (davanti=false) piu' piccole, davanti piu' grandi.
function pietreNelPozzo(ctx,t,davanti){
 if(!lastre)preparaCrollo();
 for(let i=0;i<(davanti?5:11);i++){
  const n=i+(davanti?50:0),p=lastre.pezzi[(i*7+(davanti?3:0))%lastre.pezzi.length],k=davanti?1.15+.5*caso(n):.5+.45*caso(n);
  const lato=i%2?1:-1,x=400+lato*(davanti?150+90*caso(n+1):50+150*caso(n+1))+12*Math.sin(t/300+n);
  const y=-120+((t*(davanti?.34:.13)*(.7+.6*caso(n+2))+900*caso(n+3))%880); // cadono un po' piu' in fretta di lui
  disegnaLastra(ctx,p,x,y,caso(n+4)*6+t*.0022*(caso(n+5)-.5)*3,k)
 }
}
