'use strict';
// Paesaggi vivi delle scene 0-4, tesori animati, serpente, scimmia e rocce.
// Solo aspetto, tranne la scimmia: ora alterna attesa, salto e lancio.

// ---- Vento e acqua: lo sfondo viene deformato secondo paesaggi_maschere.png --
const FASI=20,MS_FASE=110;
let vento=null,ventoGuasto=false;
function preparaVento(id,sfondo){
 const W=800,H=600,c=blank(W,H),x=c.getContext('2d',{willReadFrequently:true});
 x.imageSmoothingEnabled=true;
 x.drawImage(images['paesaggi_maschere.png'].img,0,150*id,200,150,0,0,W,H);
 const m=x.getImageData(0,0,W,H).data;
 x.imageSmoothingEnabled=false;x.drawImage(sfondo.img,0,0,W,H);
 const base=x.getImageData(0,0,W,H),punti=[];
 for(let i=0;i<W*H;i++)if(m[i*4]>24||m[i*4+1]>40)punti.push(i);
 const n=punti.length,indice=Int32Array.from(punti),fronde=new Float32Array(n),acqua=new Float32Array(n),fase=new Int16Array(n);
 for(let k=0;k<n;k++){
  const i=indice[k],px=i%W,py=i/W|0;
  fronde[k]=m[i*4]/255;acqua[k]=m[i*4+1]/255;
  fase[k]=(acqua[k]>.16?py*34:px*2.3+py*4.1)&1023
 }
 vento={id,indice,fronde,acqua,fase,base,sorgente:new Uint32Array(base.data.buffer),quadri:[]}
}
const SENO=Float32Array.from({length:1024},(_,i)=>Math.sin(i*Math.PI/512));
function quadroVento(v,f){
 const {indice,fronde,acqua,fase,sorgente}=v,out=sorgente.slice(),a=Math.round(f*1024/FASI),W=800;
 for(let k=0;k<indice.length;k++){
  const i=indice[k],s=SENO[(fase[k]+a)&1023],px=i%W;
  let dx=fronde[k]*3.4*s,dy=fronde[k]*1.3*SENO[(fase[k]*2+a+256)&1023];
  if(acqua[k]>.16){dx+=acqua[k]*3.2*SENO[(fase[k]+a*2)&1023];dy+=acqua[k]*.9*s}
  const x=Math.round(px+dx),j=i+(x<0?0:x>=W?W-1:x)-px+Math.round(dy)*W;
  if(j>=0&&j<sorgente.length)out[i]=sorgente[j]
 }
 const c=blank(W,600);
 c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer),W,600),0,0);
 return c
}
function disegnaVento(g,id){
 if(ventoGuasto)return;
 try{
  if(!vento||vento.id!==id)preparaVento(id,g.background_images[id]);
  const f=Math.floor(due/MS_FASE)%FASI,q=vento.quadri;
  // Un quadro nuovo alla volta: nessuno scatto quando si entra nella scena.
  if(!q[f])q[f]=quadroVento(vento,f);
  g.screen.ctx.drawImage(q[f],0,0)
 }catch(e){ventoGuasto=true;vento=null} // file aperto dal disco: il browser vieta di leggere i pixel
}

// ---- Dettagli di ogni scena ------------------------------------------------
const caso=i=>{const v=Math.sin(i*127.1+31.7)*43758.5453;return v-Math.floor(v)};
function lucciole(ctx,n,x0,y0,x1,y1){
 for(let i=0;i<n;i++){
  const t=due/1000,x=x0+(x1-x0)*caso(i)+Math.sin(t*.5+i*2)*26,y=y0+(y1-y0)*caso(i+50)+Math.sin(t*.8+i*3)*14;
  const l=max(0,Math.sin(t*1.7+i*1.9));
  ctx.globalAlpha=.22*l;ctx.fillStyle='#e8ff7a';ctx.fillRect(int(x)-3,int(y)-3,8,8);
  ctx.globalAlpha=.95*l;ctx.fillStyle='#fbffc0';ctx.fillRect(int(x),int(y),2,2)
 }
 ctx.globalAlpha=1
}
function foglieCadenti(ctx,n,fondo,tinte=['#7fc742','#4c9a3a','#d9b24a']){
 for(let i=0;i<n;i++){
  const v=26+caso(i)*22,t=due/1000+caso(i+9)*60,y=(t*v)%(fondo+30)-20,giro=Math.floor((t*v)/(fondo+30));
  const x=caso(i*7+giro)*800+Math.sin(t*1.5+i)*22,largo=abs(Math.sin(t*3+i))*5+1;
  ctx.fillStyle=tinte[i%tinte.length];ctx.fillRect(int(x-largo/2),int(y),int(largo)+1,3)
 }
}
function uccelli(ctx,n,y0,tinta){
 ctx.fillStyle=tinta;
 for(let i=0;i<n;i++){
  const v=24+i*5,x=(due/1000*v+caso(i)*900)%1000-100,y=y0+caso(i+4)*60+Math.sin(due/900+i)*8,ala=Math.floor(due/130+i)%4;
  const s=[-3,0,3,0][ala];
  for(const d of[-1,1])for(let k=0;k<4;k++)ctx.fillRect(int(x+d*k*2),int(y+s*k/3),2,2)
 }
}
function foschia(ctx,y,alto,alfa,tinta){
 for(let i=0;i<3;i++){
  const x=(due/1000*(9+i*4)+i*420)%1300-300,r=ctx.createRadialGradient(0,0,0,0,0,1);
  r.addColorStop(0,'rgba('+tinta+','+alfa+')');r.addColorStop(1,'rgba('+tinta+',0)');
  ctx.save();ctx.translate(x,y+i*18);ctx.scale(260,alto);ctx.fillStyle=r;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
}
function raggi(ctx,lista,tinta){
 lista.forEach(([x,y,largo,lungo,piega],i)=>{
  const a=.07+.05*Math.sin(due/1400+i*2),l=ctx.createLinearGradient(0,y,0,y+lungo);
  l.addColorStop(0,'rgba('+tinta+','+a+')');l.addColorStop(1,'rgba('+tinta+',0)');
  ctx.fillStyle=l;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+largo,y);ctx.lineTo(x+largo*1.5+piega,y+lungo);ctx.lineTo(x+piega-largo*.4,y+lungo);ctx.fill()
 })
}
function alone(ctx,x,y,r,tinta,alfa){
 const l=ctx.createRadialGradient(x,y,0,x,y,r);
 l.addColorStop(0,'rgba('+tinta+','+alfa+')');l.addColorStop(1,'rgba('+tinta+',0)');
 ctx.fillStyle=l;ctx.fillRect(x-r,y-r,2*r,2*r)
}
const paesaggi={
 0(ctx){
  raggi(ctx,[[110,0,40,430,60],[300,0,30,430,70],[480,0,46,430,60]],'214,255,206');
  foschia(ctx,330,46,.13,'190,235,205');foglieCadenti(ctx,6,455);lucciole(ctx,12,40,250,760,440)
 },
 1(ctx){
  uccelli(ctx,3,40,'#2c5560');foglieCadenti(ctx,4,400);
  for(let i=0;i<16;i++){ // riflessi sull'acqua
   const t=due/700+i*1.7,l=Math.sin(t);
   if(l<.2)continue;
   const y=430+caso(i+3)*160,x=300+caso(i)*180;
   ctx.globalAlpha=l*.8;ctx.fillStyle='#f2fffb';ctx.fillRect(int(x+Math.sin(t*.4)*8),int(y),int(6+l*12),2)
  }
  ctx.globalAlpha=1
 },
 2(ctx){uccelli(ctx,4,60,'#345a66');foglieCadenti(ctx,4,420)},
 3(ctx){
  raggi(ctx,[[215,125,150,350,90],[500,150,90,330,-40]],'255,244,196');
  [[64,136],[663,136],[181,320]].forEach(([x,y],i)=>{
   const f=.34+.07*Math.sin(due/90+i*2)+.06*Math.sin(due/37+i*5);
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,74,'255,170,60',f);alone(ctx,x,y,20,'255,232,150',f);ctx.restore()
  });
  for(let i=0;i<26;i++){ // pulviscolo nella luce
   const t=due/1000,x=190+caso(i)*440+Math.sin(t*.3+i)*20,y=480-((t*(5+caso(i+2)*8)+caso(i+5)*340)%340);
   ctx.globalAlpha=.25+.35*abs(Math.sin(t+i));ctx.fillStyle='#fff3c4';ctx.fillRect(int(x),int(y),2,2)
  }
  ctx.globalAlpha=1
 },
 4(ctx){
  uccelli(ctx,3,90,'#3b6a63');
  ctx.save();ctx.beginPath();ctx.moveTo(400,306);ctx.lineTo(440,306);ctx.lineTo(451,470);ctx.lineTo(389,470);ctx.clip();
  for(let i=0;i<46;i++){ // cascata: strisce che accelerano verso il basso
   const u=(due/1000*(.55+caso(i)*.35)+caso(i+20))%1,y=300+175*u*(.6+.4*u),x=400+caso(i+40)*42+(caso(i+40)-.5)*20*u;
   ctx.globalAlpha=.35+.5*caso(i+60);ctx.fillStyle=i%3?'#f4ffff':'#8fd4e6';ctx.fillRect(int(x),int(y),2,int(8+18*u))
  }
  ctx.restore();
  for(let i=0;i<22;i++){ // spruzzi alla base
   const u=(due/1000*(.9+caso(i)*.8)+caso(i+9))%1,lato=caso(i+30)*2-1;
   ctx.globalAlpha=.9*(1-u);ctx.fillStyle='#f4ffff';ctx.fillRect(int(420+lato*(20+26*u)),int(468-Math.sin(u*Math.PI)*(8+14*caso(i+3))),3,3)
  }
  ctx.globalAlpha=1;alone(ctx,420,460,62,'225,250,250',.3+.08*Math.sin(due/500));
  foschia(ctx,440,34,.12,'215,245,240');foglieCadenti(ctx,5,470)
 }
};
function disegnaPaesaggio(g){
 const id=g.current_background;
 if(id>4){vento=null;return}
 disegnaVento(g,id);
 paesaggi[id](g.screen.ctx)
}

// ---- Tesori ----------------------------------------------------------------
let brillio;
function stella(ctx,x,y,r){
 ctx.fillStyle='#fffbe0';
 for(let k=-r;k<=r;k++){const l=r-abs(k)>r*.6?2:1;ctx.fillRect(int(x+k),int(y),1,l);ctx.fillRect(int(x),int(y+k),l,1)}
}
function disegnaTesoro(g,t,img){
 const ctx=g.screen.ctx,f=due/1000+t.x*.013,y=t.y+Math.round(Math.sin(f*2.4)*4),gemma=img===g.tesoro1_image;
 t.mostrato=g.current_background;
 alone(ctx,t.x+25,y+25,44,gemma?'120,240,255':'255,214,90',.34+.12*Math.sin(f*3));
 // Lampo di luce che attraversa l'oggetto.
 brillio??=blank(50,50);
 const b=brillio.getContext('2d'),u=(f*.55)%1*2.4-.7;
 b.globalCompositeOperation='source-over';b.clearRect(0,0,50,50);b.imageSmoothingEnabled=false;b.drawImage(img.img,0,0,50,50);
 b.globalCompositeOperation='source-atop';b.fillStyle='rgba(255,255,255,.62)';
 b.beginPath();b.moveTo(u*50,0);b.lineTo(u*50+11,0);b.lineTo(u*50-9,50);b.lineTo(u*50-20,50);b.fill();
 const largo=gemma?.86+.14*Math.cos(f*2):1;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(t.x)+25,y);ctx.scale(largo,1);ctx.drawImage(brillio,-25,0);ctx.restore();
 if(!gemma)for(let i=0;i<4;i++){ // bollicine nel liquido verde
  const v=(f*.7+i*.27)%1;
  ctx.globalAlpha=1-v;ctx.fillStyle='#d8ff8a';ctx.fillRect(int(t.x+16+caso(i+int(f*.7+i*.27))*18),int(y+16-v*13),2,2)
 }
 ctx.globalAlpha=1;
 for(let i=0;i<3;i++){
  const v=(f*.8+i/3)%1,k=int(f*.8+i/3)+i*11;
  stella(ctx,t.x+4+caso(k)*42,y+2+caso(k+5)*42,Math.round(Math.sin(v*Math.PI)*5))
 }
}
function festeggiaTesori(g){
 const ctx=g.screen.ctx,id=g.current_background;
 for(const t of[...g.treasures,...g.treasures1]){
  if(!t.collected||t.mostrato!==id)continue;
  t.preso??=due;
  const u=(due-t.preso)/700;
  if(u>=1)continue;
  ctx.globalAlpha=1-u;
  for(let i=0;i<14;i++){
   const a=i/14*Math.PI*2,r=(1-(1-u)**2)*(34+caso(i)*22);
   stella(ctx,t.x+25+Math.cos(a)*r,t.y+25+Math.sin(a)*r+u*u*16,i%3?2:4)
  }
  ctx.font='bold 20px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=4;ctx.strokeStyle='#26122c';ctx.fillStyle='#ffe45c';
  ctx.strokeText('+50',t.x+25,t.y+6-u*34);ctx.fillText('+50',t.x+25,t.y+6-u*34);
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
  if(t<90&&Math.floor(t/30)%2===0)ctx.filter='brightness(2)';
  const k=min(1,t/450);
  ctx.translate(chi.x+50,chi.y+96);ctx.scale(1+.25*k,1-.72*k*k);
  fotogramma('serpente_morde',2,ctx,-50,-96,chi.verso,50);ctx.restore()
 }else cadutaNemico(ctx,'scimmia_salta',3,chi.x,chi.y+min(245,(t/1000)**2*700),1,50,t,1)
}
