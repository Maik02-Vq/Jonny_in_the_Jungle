'use strict';
// ---- Dopo Karu: la piuma accende l'arco sull'isola e il vortice di luce solleva Jonny fino all'alba (scena 23) ----
const ARCO_P=[648,276],PIEDI_P=436,TEMPI_P={vola:1000,accende:2500,cresce:3300,solleva:4300,dentro:7300,lampo:7500,bianco:8300};
function vorticeP(ctx,x,y,r,t,forza){ // bracci a spirale fatti di quadretti: oro fuori, bianco dentro
 if(r<4)return;
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,r*1.9,'255,180,60',.5*forza);alone(ctx,x,y,r*1.05,'255,226,140',.75*forza);ctx.restore();
 ctx.save();ctx.translate(x,y);
 for(let b=0;b<7;b++)for(let i=0;i<34;i++){
  const u=i/34,R=r*(.08+1.02*u**.85),a=b/7*Math.PI*2-t/300*(1.35-u*.5)+u*4.6,l=max(2,(2+r*.095*Math.sin(u*Math.PI)**.6)*(b%2?1:.72)),X=Math.cos(a)*R,Y=Math.sin(a)*R*.94;
  ctx.globalAlpha=forza*(u>.86?(1-u)/.14:1)*(b%2?.95:.7);ctx.fillStyle=u<.22?'#ffffff':u<.45?'#fff3b8':u<.7?'#ffd24a':b%3?'#ff9a2a':'#e8641e';ctx.fillRect(int(X-l/2),int(Y-l/2),int(l),int(l))
 }
 ctx.globalAlpha=forza;ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,r*.46*(1+.08*Math.sin(t/70)),'255,255,240',forza);ctx.restore();ctx.globalAlpha=1
}
function piumettaP(ctx,x,y,a,k){pezzoI(ctx,'piuma',x,y,a,k,k)}
function* portaleKaru(g){
 const ctx=g.screen.ctx,da=due,p={fatti:{},scia:[]},una=(n,q)=>volta(p,n,q),T=TEMPI_P,[ax,ay]=ARCO_P,X0=212,Y0=PIEDI_P-94;
 g.schegge=[];g.inScena=true;clearKeys();spostaTela(0,0);g.jonny_being_teleported=true;
 const piume=Array.from({length:22},(_,i)=>({a:caso(i)*6.28,r:150+330*caso(i+7),v:.7+.6*caso(i+3),k:.34+.3*caso(i+11)}));
 while(due-da<T.bianco){
  let salta=false;for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  const t=due-da;if(salta&&t>700)break;
  const apre=fascia01(t,T.accende,T.cresce),cresce=fascia01(t,T.cresce,T.dentro),chiude=fascia01(t,T.dentro,T.lampo),forza=apre*(1-chiude),tira=fascia01(t,T.cresce,T.solleva+1600),r=(38*apre+150*cresce)*(1-.96*chiude)*(1+.03*Math.sin(t/90));
  // paesaggio: si scurisce attorno alla luce, le nuvole vengono risucchiate
  ctx.drawImage(images['portale_fondo.png'].img,0,0,800,600);
  if(apre>0){ctx.fillStyle='rgba(40,14,52,'+.42*apre*(1-chiude*.4)+')';ctx.fillRect(0,0,800,600);raggiera(ctx,ax,ay,t*(1+cresce),.10*apre+.16*cresce,'#ffd870',18,40,900)}
  for(let i=0;i<9;i++){const u=(t/1000*(.1+.2*tira)+caso(i))%1,a=caso(i+4)*6.28+u*2.6*tira,R=tra(620,30,u*u);if(!tira)break;ctx.globalAlpha=.8*tira*Math.sin(u*Math.PI)*(1-chiude);const k=tra(1.7,.2,u),X=ax+Math.cos(a)*R,Y=ay+Math.sin(a)*R*.7;for(let j=0;j<4;j++)alone(ctx,X+(j-1.5)*30*k,Y-(j%2)*14*k,(26+8*(j%3))*k,'255,250,240',.75)}ctx.globalAlpha=1;
  // le isole galleggiano, tremano e vengono tirate verso l'arco
  const trema=apre*(1-chiude)*1.6,i1=[POSTI_I.isola1[0]+10*tira+trema*Math.sin(t/31),POSTI_I.isola1[1]+5*Math.sin(t/900)-5*tira+trema*Math.sin(t/27)],i2=[POSTI_I.isola2[0]+trema*Math.sin(t/29),POSTI_I.isola2[1]+4*Math.sin(t/1100+1)+trema*Math.sin(t/23)];
  const vx=ax+i2[0]-POSTI_I.isola2[0],vy=ay+i2[1]-POSTI_I.isola2[1];
  if(forza>0&&cresce<.12)vorticeP(ctx,vx,vy,r,t,forza); // nasce dentro l'arco, poi trabocca
  pezzoK(ctx,'isola2',i2[0],i2[1]);pezzoK(ctx,'isola1',i1[0],i1[1],-.02*tira);
  if(apre>0){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<11;i++){const u=i/10,a=Math.PI*(1+u),q=min(1,max(0,apre*14-i));ctx.globalAlpha=q*(.6+.4*Math.sin(t/140+i));ctx.fillStyle='#ffe88a';ctx.fillRect(int(vx+52*Math.cos(a))-3,int(vy-6+56*Math.sin(a)*1.05)-3,7,7)}ctx.restore()} // rune sull'arco
  if(forza>0&&cresce>=.12)vorticeP(ctx,vx,vy,r,t,forza);
  // sassi, foglie e piume d'oro presi dal vortice
  if(tira>0){
   for(let i=0;i<34;i++){const u=(t/1000*(.28+.3*caso(i))+caso(i+9))%1,s=i%2?i1:i2,x0=s[0]+(caso(i+21)-.5)*(i%2?150:240),y0=s[1]+20+60*caso(i+33),a=u*3.4,R=1-u*u,dx=x0-vx,dy=y0-vy,X=vx+(dx*Math.cos(a)-dy*Math.sin(a))*R,Y=vy+(dx*Math.sin(a)+dy*Math.cos(a))*R;ctx.globalAlpha=tira*(1-chiude)*min(1,u*6);ctx.fillStyle=i%3===0?'#7fc742':i%3===1?'#8a5a34':'#5a3a28';const l=2+4*caso(i+2)*(1-u*.6);ctx.fillRect(int(X),int(Y),int(l)+1,int(l)+1)}ctx.globalAlpha=1;
   for(const [i,q] of piume.entries()){const R=q.r*(1-.55*cresce)*(1-chiude),a=q.a+t/900*q.v*(1+1.6*cresce);ctx.globalAlpha=tira;piumettaP(ctx,vx+Math.cos(a)*R,vy+Math.sin(a)*R*.72,a+2.2+.3*Math.sin(t/200+i),q.k)}ctx.globalAlpha=1
  }
  // Jonny: alza la piuma, resiste al vento, poi la luce lo solleva in un giro largo
  const su=fascia01(t,T.solleva,T.dentro),jx0=i1[0]-34,jy0=i1[1]-94;
  if(una('ascesa',su>0)){suono('ascesa',.6);suono('jonny_salto',.4)}
  if(su<=0){
   const vento=tira>0;if(t<T.vola+700)fotogramma('esulta',min(ANIM.serie.esulta[1]-1,int(t/110)),ctx,jx0,jy0,1);
   else if(!vento)fotogramma('fermo',Math.floor(t/120)%8,ctx,jx0,jy0,1);
   else fotogramma('atterra',1,ctx,jx0+1.5*Math.sin(t/45),jy0,1)
  }else if(chiude<1){
   const a=tra(Math.PI*.98,Math.PI*.98+Math.PI*2.35,su),R=Math.hypot(jx0+34-vx,jy0+50-vy)*(1-su)**1.15*tra(1,.42,dolce(min(1,su*2.4))),X=vx+Math.cos(a)*R,Y=vy+Math.sin(a)*R*.5+tra(jy0+50-vy-Math.sin(Math.PI*.98)*R*.5,0,min(1,su*3)),k=max(.12,1-.86*su**1.7);
   p.scia.push([X,Y,k]);if(p.scia.length>34)p.scia.shift();
   ctx.save();ctx.globalCompositeOperation='lighter';p.scia.forEach(([x,y,k],i)=>{const u=i/34;ctx.globalAlpha=.5*u;ctx.fillStyle=i%3?'#ffd24a':'#fff6d0';const l=(3+15*u)*k;ctx.fillRect(int(x-l/2+7*Math.sin(i*2.3)),int(y-l/2+7*Math.cos(i*1.9)),int(l),int(l))});ctx.globalAlpha=1;alone(ctx,X,Y,84*k,'255,232,150',.6);ctx.restore();
   ctx.save();ctx.translate(X,Y);ctx.rotate(su*su*7.5+.16*Math.sin(t/180));ctx.scale(k,k);fotogramma('salto',Math.floor(t/140)%2+1,ctx,-34,-50,Math.cos(a)>0?-1:1);ctx.restore()
  }
  // la piuma di Karu: dalla mano all'arco
  if(t<T.accende+60){
   const u=fascia01(t,T.vola,T.accende),x0=jx0+62,y0=jy0+6,px=tra(x0,vx,u),py=tra(y0,vy,u)-120*Math.sin(u*Math.PI)+3*Math.sin(t/200);
   if(u>0){(p.luce??=[]).push([px,py]);if(p.luce.length>30)p.luce.shift()}
   ctx.save();ctx.globalCompositeOperation='lighter';(p.luce??[]).forEach(([x,y],i)=>{ctx.globalAlpha=.65*i/30;ctx.fillStyle=i%3?'#ffd84a':'#fff6d0';const l=2+i/4;ctx.fillRect(int(x-l/2+4*Math.sin(i*5)),int(y-l/2),int(l),int(l))});ctx.globalAlpha=1;alone(ctx,px,py,62+6*Math.sin(t/130),'255,224,110',.8);ctx.restore();
   ctx.save();ctx.translate(px,py);ctx.rotate(u*9+.2*Math.sin(t/300));ctx.drawImage(g.tesoro10_image.img,-30,-30,60,60);ctx.restore()
  }
  if(una('vola',t>T.vola))suono('reliquia_appare',.5);
  if(una('accende',t>T.accende)){suono('sole',.7);suono('arrivo_luce',.6);scuoti(g,8,500);schegge(g,vx,vy,46,['#ffffff','#ffe45c','#ff9a2a'],9)}
  if(una('cresce',t>T.cresce)){suono('teletrasporto',.5);scuoti(g,3,T.dentro-T.cresce)}
  if(una('chiude',t>T.dentro+60)){suono('raggio',.5)}
  for(const [q,l] of[[T.accende,700],[T.lampo,800]]){const u=(t-q)/l;if(u>0&&u<1){ctx.save();ctx.globalAlpha=1-u;ctx.strokeStyle='#fff2c0';ctx.lineWidth=14*(1-u)+2;ctx.beginPath();ctx.arc(vx,vy,40+560*u,0,7);ctx.stroke();ctx.restore()}}
  disegnaSchegge(g);
  if(una('lampo',t>T.lampo)){suono('eruzione',.45);suono('sole',.6);scuoti(g,12,500)}
  const b=fascia01(t,T.lampo-40,T.lampo+360);if(b>0){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,vx,vy,1100*b,'255,240,190',1);ctx.restore();ctx.fillStyle='rgba(255,250,228,'+b+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);yield 1000/60
 }
 yield* arrivoAlba(g)
}
// L'altra parte: il bianco si dirada e Jonny scende piano fra le piume, davanti alla torre
function* arrivoAlba(g){
 const ctx=g.screen.ctx,da=due,DURA=2900,p={fatti:{}};
 g.current_background=23;g.schegge=[];g.scossa=null;spostaTela(0,0);g.animazione=null;g.jonny_x=170;g.jonny_y=310;g.is_jumping=false;g.jump_count=15;g.life=g.vita=vitaPiena(g);
 while(due-da<DURA){
  let salta=false;for(const e of pygame.event.get())if(e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  const t=due-da;if(salta&&t>500)break;
  const u=min(1,t/2100),y=tra(40,310,1-(1-u)**1.7),x=170+16*Math.sin(t/420)*(1-u),luce=1-fascia01(t,1900,DURA);
  paesaggi[23](ctx);
  ctx.save();ctx.globalCompositeOperation='lighter';for(const [w,a] of[[120,.12],[70,.16],[34,.2]]){ctx.globalAlpha=a*luce;ctx.fillStyle='#ffe9a0';ctx.fillRect(int(204-w/2),0,w,404)}ctx.globalAlpha=1;alone(ctx,x+34,y+50,90,'255,232,150',.6*luce);ctx.restore();
  if(u<1)fotogramma('salto',3,ctx,x,y,1);else fotogramma(t<2300?'atterra':'fermo',t<2300?0:Math.floor(due/120)%8,ctx,170,310,1);
  if(volta(p,'terra',u>=1)){suono('legno_prendi',.35);schegge(g,204,402,14,['#ffe9a0','#ffffff','#d9b24a'],3)}
  for(let i=0;i<9;i++){const q=(t/1000*(.2+.12*caso(i))+caso(i+3))%1;ctx.globalAlpha=luce*Math.sin(q*Math.PI);piumettaP(ctx,120+170*caso(i+8)+22*Math.sin(q*9+i),-20+440*q,.6*Math.sin(q*8+i),.42)}ctx.globalAlpha=1;
  disegnaSchegge(g);
  const b=1-fascia01(t,0,1100);if(b>0){ctx.fillStyle='rgba(255,250,228,'+b+')';ctx.fillRect(0,0,800,600)}
  yield 1000/60
 }
 g.inScena=false;g.showing_light_portal=false;g.jonny_being_teleported=false;g.jonny_x=170;clearKeys()
}
