'use strict';
// ---- Golem (scena 5) ---------------------------------------------------------
// Un solo pupazzo con anche, ginocchia, spalle e testa mobili. Le coordinate
// sono quelle dello sprite 200x300 rivolto a sinistra.
const SORGE=1400,CROLLA=1700,ALZA=430,COLPO=530,TORNA=1050,PASSO_GOLEM=150;
const FOGLIAME=['#a6e22e','#5cb82c','#2e7d32','#ff7a3c','#f0356f'],SASSI=['#c9cbb8','#8f8c86','#5b5560'];
const RAD=Math.PI/180,dolce=u=>{u=max(0,min(1,u));return u*u*(3-2*u)},tra=(a,b,u)=>a+(b-a)*u;

function golemVulnerabile(g){const d=g.golem_data;return d.alive&&d.life>0&&d.nato!=null&&due-d.nato>=SORGE}
function posaGolem(d){
 const t=d.attacco!=null?due-d.attacco:null,f=d.fase||0;
 let su=0,busto=0,vicino,lontano,testa=0;
 const passo=u=>{ // caviglia: x, y, inclinazione del piede
  u=mod(u,1);
  if(u<.62)return[50+93*u/.62,270,0];
  const v=(u-.62)/.38,e=dolce(v);
  return[143-93*e,270-24*Math.sin(v*Math.PI),(v<.5?-16:12)*Math.sin(v*Math.PI)]
 };
 let p1=passo(f),p2=passo(f+.5);
 if(t===null){
  su=3-4*Math.cos((f-.06)*4*Math.PI);busto=-3+1.5*Math.sin(f*4*Math.PI);
  vicino=4-19*Math.cos((f-.02)*2*Math.PI);lontano=10+19*Math.cos((f-.02)*2*Math.PI);testa=2*Math.sin(f*4*Math.PI+1)
 }else{
  // alza le braccia, le abbatte, resta piegato un attimo e si rialza
  const a=dolce(t/ALZA),b=t<ALZA?0:min(1,(t-ALZA)/(COLPO-ALZA))**2,c=dolce((t-COLPO-170)/(TORNA-COLPO-170));
  busto=tra(tra(tra(-3,12,a),-40,b),-3,c);su=tra(tra(tra(0,-4,a),38,b),0,c);
  vicino=tra(tra(tra(0,168,a),38,b),0,c);lontano=tra(tra(tra(8,176,a),30,b),8,c);testa=tra(tra(tra(0,-8,a),20,b),0,c);
  const q=dolce(t/200)*(1-dolce((t-TORNA+180)/180));
  p1=[tra(p1[0],64,q),tra(p1[1],270,q),p1[2]*(1-q)];p2=[tra(p2[0],136,q),tra(p2[1],270,q),p2[2]*(1-q)]
 }
 const ax=118,ay=165+su,cs=Math.cos(busto*RAD),sn=Math.sin(busto*RAD),da=(x,y)=>[ax+x*cs-y*sn,ay+x*sn+y*cs];
 const gamba=(hx,[cx,cy,piede],n)=>{
  const hy=ay+3,dx=cx-hx,dy=cy-hy,L1=57.8,L2=73,l=min(Math.hypot(dx,dy),L1+L2-1),base=Math.atan2(dy,dx);
  const k=base+Math.acos(max(-1,min(1,(L1*L1+l*l-L2*L2)/(2*L1*l)))),gx=hx+L1*Math.cos(k),gy=hy+L1*Math.sin(k);
  const s=Math.atan2(cy-gy,cx-gx);
  return[['piede'+n,cx,cy,piede],['stinco'+n,gx,gy,s/RAD-88.4],['coscia'+n,hx,hy,k/RAD-149.9]]
 };
 const capo=da(-30,-113),s1=da(40,-81),s2=da(-46,-73);
 return[['braccio2',...s2,lontano],...gamba(110,p2,'2'),['tronco',ax,ay,busto],['capo',...capo,busto*.6+testa],...gamba(122,p1,''),['braccio',...s1,vicino]]
}
function bassoPezzo(nome,a){ // quanto scende sotto il perno, ruotato di a gradi
 const [,,w,h,px,py]=GOLEM[nome],c=Math.cos(a*RAD),s=Math.sin(a*RAD);
 return .9*max(...[[-px,-py],[w-px,-py],[-px,h-py],[w-px,h-py]].map(([x,y])=>x*s+y*c))
}
function disegnaPezziGolem(ctx,pezzi,furia=null){
 const foglio=images['golem_pezzi.png'].img;
 for(const [nome,x,y,a] of pezzi){
  const [sx,sy,w,h,px,py]=GOLEM[nome];
  ctx.save();ctx.translate(x,y);ctx.rotate(a*RAD);ctx.drawImage(foglio,sx,sy,w,h,-px,-py,w,h);
  if(nome==='capo'&&furia!==null)occhiGolem(ctx,furia);
  ctx.restore()
 }
}
function occhiGolem(ctx,furia){
 ctx.globalCompositeOperation='lighter';
 alone(ctx,-18,-14,10+12*furia,furia?'255,50,20':'255,170,40',.45+.4*furia);
 ctx.globalCompositeOperation='source-over';
 ctx.fillStyle=furia?'#ff3a1c':'#ffc23c';ctx.fillRect(-21,-18,6,8);ctx.fillRect(-31,-15,2,8);
 ctx.fillStyle='#fff6c8';ctx.fillRect(-20,-16,2,3)
}
const lato=(d,x)=>d.x+(d.verso<0?x:200-x); // da coordinate del pupazzo a schermo

// Muove e disegna il Golem. Restituisce vero se Jonny ha finito la vita.
function aggiornaGolem(g){
 const d=g.golem_data,ctx=g.screen.ctx;
 let morto=false;
 d.nato??=due;d.verso??=-1;d.vista??=d.life;
 const eta=due-d.nato,ox=d.x,oy=d.y;
 g.golem_rect=golemVulnerabile(g)?pygame.Rect(d.x+20,d.y,160,300):pygame.Rect(0,0,0,0);
 if(d.life<d.vista){d.colpito=due;schegge(g,lato(d,60),g.jonny_y+45,6,[...FOGLIAME,...SASSI])}
 d.vista=d.life;

 if(d.life<=0){ // crolla a pezzi
  if(d.crollo==null){d.crollo=due;d.resti=posaGolem(d);d.attacco=null;scuoti(g,6,500);g.golem_attack_sound.stop();g.golem_attack_sound.play()}
  const t=due-d.crollo;
  ctx.save();ctx.globalAlpha=1-dolce((t-CROLLA+450)/450);
  ctx.translate(ox+(d.verso<0?0:200),oy);ctx.scale(d.verso<0?1:-1,1);
  const pezzi=d.resti.map(([nome,x,y,a],i)=>{
   const u=max(0,t-150-(i*83%260))/1000,segno=i%2?-1:1,cade=y+900*u*u,v=min(1,u/.42);
   const gradi=a+segno*(nome==='capo'?150:nome==='tronco'?70:55)*v,fondo=max(y,300-bassoPezzo(nome,gradi));
   return[nome,x+segno*(14+i*4)*v,min(cade,fondo),gradi]
  });
  disegnaPezziGolem(ctx,pezzi);ctx.restore();
  if(t<900&&Math.floor(due/50)%2)schegge(g,d.x+random.uniform(30,170),d.y+random.uniform(150,290),3,[...SASSI,...FOGLIAME],2.5);
  return false
 }
 if(eta<SORGE){ // esce dalla terra
  const u=dolce(eta/(SORGE-150)),trema=eta<SORGE-150?Math.round(Math.sin(eta*.09)*2):0;
  if(eta<30)scuoti(g,4,SORGE-200);
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,oy+299);ctx.clip();
  ctx.translate(ox+trema+(d.verso<0?0:200),oy+310*(1-u));ctx.scale(d.verso<0?1:-1,1);
  disegnaPezziGolem(ctx,posaGolem(d),0);ctx.restore();
  if(Math.floor(due/33)%2)schegge(g,ox+random.uniform(20,180),oy+296,3,['#8a5a34','#5e3a26','#7fc742'],3.4);
  return false
 }
 const centro=d.x+100,jx=g.jonny_x+40;
 if(d.attacco!=null){
  const t=due-d.attacco;
  if(t>=COLPO&&!d.battuto){
   d.battuto=true;scuoti(g,13,700,true);
   g.terra={x:lato(d,10),da:due};
   g.golem_attack_sound.stop();g.golem_attack_sound.play();
   schegge(g,lato(d,10),oy+292,30,['#8a5a34','#5e3a26','#7fc742',...SASSI],6);
   // Come prima: saltando si evita il colpo.
   if(!g.is_jumping&&pygame.Rect(g.jonny_x,g.jonny_y,80,100).colliderect(pygame.Rect(d.x,d.y,200,300))){g.life-=20;morto=g.life<=0}
  }
  if(t>=TORNA){d.attacco=null;d.riposo=due}
 }else if(abs(jx-centro)<150&&due-(d.riposo??-1e9)>250){
  d.attacco=due;d.battuto=false;d.verso=jx<centro?-1:1
 }else{
  d.verso=d.direction;
  d.x+=d.direction*d.speed;
  const prima=mod(d.fase||0,.5);
  d.fase=mod((d.fase||0)+d.speed/PASSO_GOLEM,1);
  if(mod(d.fase,.5)<prima){suono('golem_passo',.4);scuoti(g,1.5,130,true);schegge(g,lato(d,45),oy+295,5,['#d9c49a','#b89b6c','#7fc742'],1.6)}
  if(d.x<=100){d.x=100;d.direction=1}
  else if(d.x>=g.WINDOW_WIDTH-300){d.x=g.WINDOW_WIDTH-300;d.direction=-1}
 }
 ctx.fillStyle='rgba(25,15,35,.32)';ctx.beginPath();ctx.ellipse(d.x+100,oy+297,88,8,0,0,7);ctx.fill();
 ctx.save();ctx.translate(int(d.x)+(d.verso<0?0:200),oy);ctx.scale(d.verso<0?1:-1,1);
 if(due-(d.colpito??-1e9)<70)lampeggia(ctx,.7,()=>disegnaPezziGolem(ctx,posaGolem(d),0));
 else disegnaPezziGolem(ctx,posaGolem(d),d.attacco!=null&&due-d.attacco<COLPO?dolce((due-d.attacco)/ALZA):0);ctx.restore();
 if(random.random()<.03)schegge(g,d.x+random.uniform(50,150),oy+random.uniform(20,120),1,FOGLIAME,1);
 return morto
}
// Il pugno a terra manda un'onda nel terreno: solleva zolle, piante e Jonny al passaggio.
const TERRA=488,ONDA=950;
function altezzaTerra(g,x){
 const o=g.terra,t=o?due-o.da:1e9;
 if(t>=ONDA)return 0;
 const d=(abs(x-o.x)-t*.72)/34;
 return 24*Math.exp(-d*d)*(1-t/ONDA)
}
function ondaTerra(g){
 const o=g.terra,t=o?due-o.da:1e9;
 if(t>=ONDA)return;
 const ctx=g.screen.ctx,sfondo=sfondi[5].img;
 for(let x=0;x<800;x+=8){
  const h=Math.round(altezzaTerra(g,x+4));
  if(h<1)continue;
  ctx.drawImage(sfondo,x,TERRA,8,600-TERRA,x,TERRA-h,8,600-TERRA+h);
  ctx.fillStyle='rgba(60,32,20,'+h/40+')';ctx.fillRect(x,TERRA-h+3,8,h);
  if(h>6&&random.random()<.09)schegge(g,x,TERRA-h+4,1,['#d9c49a','#b89b6c','#8a5a34','#7fc742'],2.6)
 }
}
const golemCrollato=g=>{const d=g.golem_data;return d.crollo!=null&&due-d.crollo>=CROLLA};
