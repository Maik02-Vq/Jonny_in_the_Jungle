'use strict';
// Alberi mossi dal vento nelle scene 0-6, tesori animati, serpente, scimmia e rocce.
// Solo aspetto, tranne la scimmia: ora alterna attesa, salto e lancio.

// ---- Vento -----------------------------------------------------------------
// Le piante ritagliate (vento.js) si piegano dalla base, le liane dondolano
// dall'alto. Tutto il resto dello sfondo resta fermo.
let ventata=0; // da 0 a 1: il guerriero alato (scena 17) solleva una bufera verso destra
function raffica(x){ // da -1 a 1; arriva prima a sinistra e poi a destra
 const t=due/1000-x*.0022;
 return ventata*(1.7+.5*Math.sin(t*11+x*.05))+1.35*(.62*Math.sin(t*1.15)+.23*Math.sin(t*2.3+x)+.15*Math.sin(t*.43))
}
// Sfondo e zone dietro le piante uniti una volta sola, non a ogni fotogramma.
const sfondi={};
function disegnaSfondo(g){
 const id=g.current_background,sfondo=g.background_images[id];
 let c=sfondi[id];
 if(!VENTO[id]){g.screen.blit(sfondo,[0,0]);return}
 if(!c||c.da!==sfondo){
  const tela=blank(800,600),x=tela.getContext('2d');
  c=sfondi[id]=new Surface(tela);c.da=sfondo;c.blit(sfondo,[0,0]);
  x.drawImage(images['vento_'+id+'.png'].img,0,0,800,600,0,0,800,600)
 }
 g.screen.blit(c,[0,0])
}
function disegnaVento(g,id){
 const pezzi=VENTO[id];
 if(!pezzi)return;
 const ctx=g.screen.ctx,foglio=images['vento_'+id+'.png'].img;
 ctx.save();
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
 for(const p of pezzi){
  const v=raffica(p.px),[sx,sy,w,h]=p.s;
  ctx.save();
  if(p.t==='tronco'){
   const k=p.a*v/(p.base-p.py);
   ctx.transform(1,0,-k,1,k*p.base,0)
  }else if(p.t==='chioma'){
   ctx.translate(p.px+p.a*v,p.py);ctx.rotate((p.a*.45*v+.5*raffica(p.px+300))*Math.PI/180);ctx.translate(-p.px,-p.py)
  }else if(p.t==='fune'){ // appesa ai due capi: si alza e si abbassa nel mezzo
   ctx.translate(0,p.py);ctx.transform(1,0,-.02*p.a*v,1+.07*p.a*v+.03*Math.sin(due/210+p.px),0,0);ctx.translate(0,-p.py)
  }else if(p.t==='farfalla'){ // vola in tondo e batte le ali
   const t=due/1000,f=p.px;ctx.translate(p.px+46*Math.sin(t*.55+f)+16*Math.sin(t*1.7+f),p.py+26*Math.sin(t*.8+f)+5*Math.sin(t*5));ctx.rotate(.25*Math.sin(t*.9+f));ctx.scale(.25+.75*abs(Math.cos(t*8+f)),1);ctx.translate(-p.px,-p.py)
  }else{
   ctx.translate(p.px,p.py);ctx.rotate(p.a*v*(p.t==='liana'?-1:1)*Math.PI/180);ctx.translate(-p.px,-p.py)
  }
  ctx.drawImage(foglio,sx,sy,w,h,p.x,p.y,w,h);
  ctx.restore()
 }
 ctx.restore()
}

// ---- Dettagli fermi al loro posto -------------------------------------------
const caso=i=>{const v=Math.sin(i*127.1+31.7)*43758.5453;return v-Math.floor(v)};
function foglieCadenti(ctx,n,fondo,tinte=['#7fc742','#4c9a3a','#d9b24a']){
 for(let i=0;i<n;i++){
  const v=26+caso(i)*22,t=due/1000+caso(i+9)*60,y=(t*v)%(fondo+30)-20,giro=Math.floor((t*v)/(fondo+30));
  const x=caso(i*7+giro)*800+Math.sin(t*1.5+i)*22,largo=abs(Math.sin(t*3+i))*5+1;
  ctx.fillStyle=tinte[i%tinte.length];ctx.fillRect(int(x-largo/2),int(y),int(largo)+1,3)
 }
}
const aloni={}; // una macchia di luce per tinta, poi solo ingrandita
function alone(ctx,x,y,r,tinta,alfa){
 let c=aloni[tinta];
 if(!c){
  c=aloni[tinta]=blank(64,64);
  const a=c.getContext('2d'),l=a.createRadialGradient(32,32,0,32,32,32);
  l.addColorStop(0,'rgba('+tinta+',1)');l.addColorStop(1,'rgba('+tinta+',0)');
  a.fillStyle=l;a.fillRect(0,0,64,64)
 }
 const prima=ctx.globalAlpha,liscio=ctx.imageSmoothingEnabled;
 ctx.globalAlpha=prima*max(0,min(1,alfa));ctx.imageSmoothingEnabled=true;ctx.drawImage(c,x-r,y-r,2*r,2*r);
 ctx.globalAlpha=prima;ctx.imageSmoothingEnabled=liscio
}
const paesaggi={
 0(ctx){foglieCadenti(ctx,3,455)},
 1(ctx){foglieCadenti(ctx,2,400)},
 2(ctx){foglieCadenti(ctx,2,420)},
 8(ctx){foglieCadenti(ctx,3,480)},
 3(ctx){ // lampade
  [[64,136],[663,136],[181,320]].forEach(([x,y],i)=>{
   const f=.2+.04*Math.sin(due/160+i*2)+.03*Math.sin(due/70+i*5);
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,62,'255,170,60',f);ctx.restore()
  })
 },
 4(ctx){
  ctx.save();ctx.beginPath();ctx.moveTo(400,306);ctx.lineTo(440,306);ctx.lineTo(451,470);ctx.lineTo(389,470);ctx.clip();
  for(let i=0;i<46;i++){ // cascata: strisce che accelerano verso il basso
   const u=(due/1000*(.55+caso(i)*.35)+caso(i+20))%1,y=300+175*u*(.6+.4*u),x=400+caso(i+40)*42+(caso(i+40)-.5)*20*u;
   ctx.globalAlpha=.35+.5*caso(i+60);ctx.fillStyle=i%3?'#f4ffff':'#8fd4e6';ctx.fillRect(int(x),int(y),2,int(8+18*u))
  }
  ctx.restore();ctx.globalAlpha=1;foglieCadenti(ctx,2,470)
 },
 5(ctx){foglieCadenti(ctx,3,470)},
 6(ctx){foglieCadenti(ctx,3,485);farfalle(ctx)},
 9(ctx){ // bracieri, torce, cascata e cristalli del tempio sotterraneo
  ctx.save();ctx.globalCompositeOperation='lighter';
  [[151,322,58],[702,322,58],[668,186,34],[712,186,34]].forEach(([x,y,r],i)=>alone(ctx,x,y,r+4*Math.sin(due/110+i*2),'255,150,50',.38+.1*Math.sin(due/83+i*3)));
  [[92,412,'80,200,255'],[120,262,'80,200,255'],[525,385,'255,150,90'],[613,450,'80,200,255'],[565,535,'80,200,255'],[708,520,'80,200,255']].forEach(([x,y,c],i)=>alone(ctx,x,y,46,c,.2+.16*Math.sin(due/900+i*1.9)));
  ctx.restore();
  fiamma(ctx,due,151,328,.5,3);fiamma(ctx,due,702,328,.5,20);fiamma(ctx,due,668,190,.26,40);fiamma(ctx,due,712,190,.26,60);
  for(let i=0;i<34;i++){ // acqua che cade, piu' svelta in basso
   const u=(due/1000*(.6+caso(i)*.35)+caso(i+20))%1;ctx.globalAlpha=.3+.45*caso(i+60);ctx.fillStyle=i%3?'#f0ffff':'#8fdcf0';ctx.fillRect(int(431+caso(i+40)*18),int(254+132*u*(.6+.4*u)),2,int(7+13*u))
  }
  ctx.globalAlpha=1;foglieCadenti(ctx,2,455)
 },
 10(ctx){ // vulcano, colate di lava e braci
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,413,62,70+9*Math.sin(due/170),'255,140,40',.5+.15*Math.sin(due/90));ctx.restore();
  [[43,58,0,262],[128,134,112,205],[653,660,112,200],[740,760,0,348],[176,192,244,338],[566,584,268,344],[210,232,362,490],[446,470,362,484]].forEach(([a,b,y0,y1],n)=>{
   for(let i=0;i<9;i++){const s=n*9+i,u=(due/1000*(.35+caso(s)*.25)+caso(s+20))%1;ctx.globalAlpha=(.35+.5*caso(s+60))*Math.sin(u*Math.PI)**.4;ctx.fillStyle=i%3?'#fff3b8':'#ff9a3a';ctx.fillRect(int(a+caso(s+40)*(b-a-2)),int(y0+(y1-y0)*u),2,8+int((y1-y0)*.07))}
  });
  for(let i=0;i<7;i++){const u=(due/1500+caso(i))%1,k=(caso(i+9)-.5)*150;ctx.globalAlpha=1-u;ctx.fillStyle='#ffc24a';ctx.fillRect(int(413+k*u),int(62-150*u*(1-u)-10+70*u*u),3,3)}
  for(let i=0;i<20;i++){const u=(due/1000*(.07+.07*caso(i))+caso(i+5))%1;ctx.globalAlpha=.9*(1-u);ctx.fillStyle=i%2?'#ffb04a':'#ff5a2a';ctx.fillRect(int(caso(i+8)*800+24*Math.sin(u*10+i)),int(600-u*560),3,3)}
  ctx.globalAlpha=1;
  if(game.ponte)eruzione(ctx,due,1+.3*Math.max(0,onda(due-game.ponte.da,.9))); // prima di Jonny: ci deve stare sopra
  pavimentoInferi(ctx,game.ponte)
 },
 17(ctx){ // ponte fra gli alberi: nebbia che sale dalla valle, uccelli, raggi, foglie; con la bufera tutto corre
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){const u=(due/1000*(.012+.01*caso(i))*(1+3*ventata)+caso(i+3))%1;alone(ctx,330+u*330,250+caso(i+7)*120,56+34*caso(i+5),'190,230,215',.2*Math.sin(u*Math.PI))}
  const luce=ctx.createLinearGradient(0,0,0,380);luce.addColorStop(0,'#fff6c4');luce.addColorStop(1,'rgba(255,246,196,0)');ctx.fillStyle=luce;
  for(let i=0;i<4;i++){ctx.globalAlpha=.08+.05*onda(due,.5+.2*caso(i),i*1.9);const x=430+i*42;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+22,0);ctx.lineTo(x-60,380);ctx.lineTo(x-140,380);ctx.fill()}
  ctx.restore();
  for(let i=0;i<4;i++){const x=(due/28+i*37+caso(i)*20)%1500-100,y=96+i*11-12*Math.sin(due/1100+i),a=onda(due,7.5,i*2)*4;ctx.fillStyle='#35604f';ctx.fillRect(int(x),int(y),3,2);ctx.fillRect(int(x-4),int(y-a),4,2);ctx.fillRect(int(x+3),int(y-a),4,2)}
  foglieCadenti(ctx,ventata>.3?3:7,600)
 }
};
function disegnaPaesaggio(g){
 const id=g.current_background;
 if(id!==17)ventata=0;
 if(!paesaggi[id])return;
 if(id===5)ondaTerra(g);
 if(ACQUE[id])disegnaAcqua(g);
 disegnaVento(g,id);
 paesaggi[id](g.screen.ctx);
 if(id===1)disegnaRiva(g.screen.ctx)
}

// ---- Tesori ----------------------------------------------------------------
const brillii=new Map(),LAMPI=24;
// Lampo di luce che attraversa l'oggetto: fotogrammi preparati la prima volta.
function brillio(img){
 let c=brillii.get(img);
 if(c)return c;
 c=blank(100*LAMPI,100);brillii.set(img,c);
 const b=c.getContext('2d');
 for(let i=0;i<LAMPI;i++){
  const o=blank(100,100),x=o.getContext('2d'),u=i/LAMPI*2.4-.7;
  x.scale(2,2);x.imageSmoothingEnabled=false;x.drawImage(img,0,0,50,50);
  x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,255,255,.62)';
  x.beginPath();x.moveTo(u*50,0);x.lineTo(u*50+11,0);x.lineTo(u*50-9,50);x.lineTo(u*50-20,50);x.fill();
  b.drawImage(o,i*100,0)
 }
 return c
}
function stella(ctx,x,y,r){
 ctx.fillStyle='#fffbe0';
 for(let k=-r;k<=r;k++){const l=r-abs(k)>r*.6?2:1;ctx.fillRect(int(x+k),int(y),1,l);ctx.fillRect(int(x),int(y+k),l,1)}
}
function disegnaTesoro(g,t,img){
 const ctx=g.screen.ctx,f=due/1000+t.x*.013,y=t.y+Math.round(Math.sin(f*2.4)*4),gemma=img===g.tesoro1_image,k=img.w/50,liquido=img===g.treasure_image;
 t.mostrato=g.current_background;
 ctx.save();ctx.translate(int(t.x),y);ctx.scale(k,k);
 alone(ctx,25,25,44,gemma?'120,240,255':'255,214,90',.34+.12*Math.sin(f*3));
 const largo=gemma?.86+.14*Math.cos(f*2):1;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(25,0);ctx.scale(largo,1);ctx.drawImage(brillio(img.img),Math.floor((f*.55)%1*LAMPI)*100,0,100,100,-25,0,50,50);ctx.restore();
 if(liquido)for(let i=0;i<4;i++){ // bollicine nel liquido verde
  const v=(f*.7+i*.27)%1;
  ctx.globalAlpha=1-v;ctx.fillStyle='#d8ff8a';ctx.fillRect(int(16+caso(i+int(f*.7+i*.27))*18),int(16-v*13),2,2)
 }
 ctx.globalAlpha=1;
 for(let i=0;i<3;i++){
  const v=(f*.8+i/3)%1,n=int(f*.8+i/3)+i*11;
  stella(ctx,4+caso(n)*42,2+caso(n+5)*42,Math.round(Math.sin(v*Math.PI)*5))
 }
 ctx.restore()
}
function festeggiaTesori(g){
 const ctx=g.screen.ctx,id=g.current_background;
 for(const t of[...g.treasures,...g.treasures1,...g.treasures2,...g.treasures3]){
  if(!t.collected||t.mostrato!==id)continue;
  t.preso??=due;
  const m=g.treasures2.includes(t)||g.treasures3.includes(t)?50:25;
  const u=(due-t.preso)/700;
  if(u>=1)continue;
  ctx.globalAlpha=1-u;
  for(let i=0;i<14;i++){
   const a=i/14*Math.PI*2,r=(1-(1-u)**2)*(34+caso(i)*22);
   stella(ctx,t.x+m+Math.cos(a)*r,t.y+m+Math.sin(a)*r+u*u*16,i%3?2:4)
  }
  ctx.font='bold 20px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=4;ctx.strokeStyle='#26122c';ctx.fillStyle='#ffe45c';
  ctx.strokeText('+50',t.x+m,t.y+6-u*34);ctx.fillText('+50',t.x+m,t.y+6-u*34);
  ctx.globalAlpha=1;ctx.textAlign='start'
 }
}

// ---- Serpente, scimmia, rocce -----------------------------------------------
// I fogli guardano a sinistra: verso=1 a sinistra, -1 a destra.
function disegnaSerpente(g){
 const s=g.snake,a=g.nemiciAnimati,dx=g.jonny_x-s.x,vicino=abs(dx)<170&&abs(g.jonny_y-s.y)<90;
 a.serpente={x:s.x,y:s.y};
 // Da vicino guarda Jonny, altrimenti la direzione in cui striscia.
 a.verso=vicino?(dx<0?1:-1):s.direction<0?1:-1;
 a.serpente.verso=a.verso;
 const m=vicino?due%900:900;
 if(m<480)fotogramma('serpente_morde',Math.floor(m/80),g.screen.ctx,s.x,s.y,a.verso,50);
 else fotogramma('serpente',Math.floor(due/75)%16,g.screen.ctx,s.x,s.y,a.verso,50)
}
function muoviScimmia(g){
 const s=g.mostro_scimmia_data,t=pygame.time.get_ticks()%4000,m=t%2000,suolo=g.woods[1].y-115,ctx=g.screen.ctx;
 let serie='scimmia',i=Math.floor(due/130)%8,alto=0;
 // Le rocce partono nei primi 50 ms di ogni ciclo di 2 secondi, come prima.
 if(m<420){serie='scimmia_lancia';i=m<110?0:m<250?1:2}
 else if(m>=1450){serie='scimmia_carica';i=m<1620?0:m<1740?1:2}
 else if(t<2000){if(m>560){serie='scimmia_petto';i=Math.floor(m/95)%4}}
 else if(m>=520&&m<1240){ // salto
  const u=(m-520)/720;serie='scimmia_salta';
  if(u<.14||u>.9)i=0;
  else{const v=(u-.14)/.76;alto=115*4*v*(1-v);i=v<.35?1:v<.65?2:3}
 }
 s.y=suolo-Math.round(alto);
 g.nemiciAnimati.scimmia={x:s.x,y:s.y};
 fotogramma(serie,i,ctx,s.x,s.y,g.jonny_x>s.x+60?-1:1,50)
}
function disegnaRoccia(g,r){
 const ctx=g.screen.ctx;
 r.nata??=due;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(r.x)+20,int(r.y)+20);ctx.rotate(Math.round((due-r.nata)/70)*.39*(r.dx<0?-1:1));
 ctx.drawImage(g.rock_image.img,-20,-20,40,40);ctx.restore()
}
// Caduta di serpente e scimmia quando vengono sconfitti.
function animaliSconfitti(g,a){
 const ctx=g.screen.ctx,id=g.current_background;
 const chi=id===0&&!g.snake_alive?a.serpente:id===1&&!g.mostro_scimmia_data.alive?a.scimmia:null;
 if(!chi)return;
 chi.morte??=due;
 const t=due-chi.morte;
 if(t>1050)return;
 if(id===0){ // si affloscia a terra
  ctx.save();ctx.globalAlpha=t<600?1:max(0,1-(t-600)/450);
  const k=min(1,t/450);
  ctx.translate(chi.x+50,chi.y+96);ctx.scale(1+.25*k,1-.72*k*k);
  lampeggia(ctx,t<90&&Math.floor(t/30)%2===0?1:0,()=>fotogramma('serpente_morde',2,ctx,-50,-96,chi.verso,50));ctx.restore()
 }else cadutaNemico(ctx,'scimmia_salta',3,chi.x,chi.y+min(245,(t/1000)**2*700),1,50,t,1)
}
