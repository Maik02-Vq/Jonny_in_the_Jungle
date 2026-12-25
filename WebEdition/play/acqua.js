'use strict';
// ---- Acqua della scena 1 ---------------------------------------------------------
// acqua.py ha tolto le righe dipinte: qui i riflessi ondeggiano a strisce sottili,
// piu' ampi in primo piano, con luccichii, cerchi attorno ai pali e un pesce che salta.
const ACQUA_Y=370,ACQUA_H=230,PALI=[[506,531,15],[576,498,11],[635,534,15],[756,534,15]];
let telaAcqua;
function anello(ctx,x,y,r,alfa,tinta='#e9fff6'){
 if(alfa<=0)return;
 ctx.globalAlpha=alfa;ctx.strokeStyle=tinta;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,r,r*.27,0,0,7);ctx.stroke()
}
function disegnaAcqua(g){
 const ctx=g.screen.ctx,foglio=images['acqua_1.png'].img,t=due/1000;
 if(!telaAcqua)telaAcqua=blank(800,ACQUA_H);
 const c=telaAcqua.getContext('2d');
 c.globalAlpha=1;c.imageSmoothingEnabled=false;
 for(let y=0;y<ACQUA_H;y+=2){ // strisce di due pixel, spostate a onde
  const k=y/ACQUA_H,forza=.5+3.1*k,largo=.36-.2*k;
  const dx=forza*(Math.sin(y*largo-t*2.1)*.7+Math.sin(y*largo*.43+t*1.3)*.5),sy=max(0,min(ACQUA_H-2,y+Math.round(Math.sin(y*.21-t*1.7)*(.4+1.2*k))));
  c.drawImage(foglio,0,sy,800,2,Math.round(dx*2)/2-5,y,810,2)
 }
 for(let i=0;i<74;i++){ // creste di luce: corte, sparse, nascono e svaniscono
  const v=t*(.28+caso(i)*.3)+caso(i+9)*7,giro=Math.floor(v),u=v-giro,k=caso(i*3+giro)**.8,y=14+k*204,l=(5+caso(i+giro*5)*20)*(.45+k);
  const x=caso(i*7+giro*13)*840-20+u*(6+10*k),chiaro=x>150&&x<290;
  c.globalAlpha=Math.sin(u*Math.PI)*(chiaro?.55:.2+.18*caso(i+31));c.fillStyle=i%4?'#cfeedd':'#ffffff';
  c.fillRect(int(x-l/2),int(y),int(l),k>.55?2:1);c.fillRect(int(x-l/4+3),int(y)+(k>.55?2:1),int(l/2),1)
 }
 for(let i=0;i<40;i++){ // ombre morbide tra un'onda e l'altra
  const v=t*(.2+caso(i+3)*.2)+caso(i+19)*7,giro=Math.floor(v),u=v-giro,k=caso(i*5+giro),l=(14+caso(i+giro)*34)*(.5+k);
  c.globalAlpha=.16*Math.sin(u*Math.PI);c.fillStyle='#0b3b3a';c.fillRect(int(caso(i*11+giro*7)*840-20-u*8-l/2),int(18+k*200),int(l),k>.5?2:1)
 }
 for(const [x,y,r] of PALI)for(let i=0;i<2;i++){const u=(t*.45+i/2+x*.01)%1;anello(c,x,y-ACQUA_Y,r+20*u,.5*(1-u)*min(1,u*5))}
 const ciclo=t%9,volta=Math.floor(t/9),px=[372,425,350,440][volta%4],py=[172,158,190,180][volta%4]; // il pesce
 for(let i=0;i<3;i++)for(const da of[1,1.75]){const u=(ciclo-da-i*.16)/1.3;if(u>0&&u<1)anello(c,px+(da>1?46:0),py,4+34*u,.6*(1-u))}
 c.globalAlpha=1;
 if(ciclo>1&&ciclo<1.75){
  const u=(ciclo-1)/.75,x=px+46*u,y=py-34*4*u*(1-u),a=Math.atan2(-34*4*(1-2*u),46);
  c.save();c.beginPath();c.rect(0,0,800,py+1);c.clip();c.translate(x,y);c.rotate(a);
  c.fillStyle='#17323a';c.fillRect(-8,-3,15,7);c.fillRect(-13,-4,5,9);c.fillStyle='#7fb7b0';c.fillRect(-7,-2,13,3);c.fillStyle='#e6fff4';c.fillRect(-6,1,11,2);c.fillStyle='#17323a';c.fillRect(4,-1,2,2);c.restore()
 }
 ctx.drawImage(telaAcqua,0,ACQUA_Y);
 ctx.drawImage(foglio,0,ACQUA_H,800,ACQUA_H,0,ACQUA_Y,800,ACQUA_H)
}
