'use strict';
// ---- Scena 1: i cespugli e il machete ------------------------------------------
// Vicino a un cespuglio S non frusta: Jonny tira fuori il machete e lo taglia. Lontano resta la frusta, che i cespugli non li tocca.
// Le piante: disegno intero, cosa resta a terra dopo il taglio, quanto e' alto il ceppo che non cade
const PIANTE=[{im:'cespugli.png',tutta:[0,0,124,125],ceppo:[0,129,118,48],resta:34},{im:'cespugli.png',tutta:[125,0,122,128],ceppo:[119,129,112,54],resta:34},
 {im:'rocce.png',tutta:[0,135,157,155],ceppo:[317,135,89,63],resta:40,suono:'legno_spezza',tinte:['#9be04a','#5fae2c','#2f7a24','#c8e07a','#e8e0a0']},
 {im:'rocce.png',tutta:[159,135,156,109],ceppo:[408,135,115,55],resta:30,tinte:['#5fae2c','#2f7a24','#8a5a34','#a070f0','#e04a3c']},
 {im:'ragno.png',tutta:[0,126,143,149],resta:0,alta:10,suono:'corda',tinte:['#ffffff','#dfe6f4','#b8c2d8']}];
const LAMA=[232,129,58,8],SUOLO_CESPI=500;
const TEMPI_MACHETE=[80,140,200,330,450],TAGLIA_MS=165,CADE_CESPO=760;
const ANGOLI_LAMA=[-2.45,-1.25,.12,.95,.45]; // verso della lama in ogni posa
const VERDI=['#9be04a','#5fae2c','#2f7a24','#1c4a1e','#c8f07a'];

function cespuglioVicino(g){
 const piante=g.passaggio?g.passaggio.piante:g.current_background===1?g.bushes:[]; // passaggi.js
 if(g.jonny_y<330)return null;
 return piante.filter(b=>!b.cut&&abs(g.jonny_x+34-b.x-50)<112).sort((a,b)=>abs(g.jonny_x-16-a.x)-abs(g.jonny_x-16-b.x))[0]??null
}
// Chiamata al posto della frustata: vero se il colpo e' del machete
function machete(g){
 if(macheteInMano(g))return true; // il fendente finisce, anche tenendo premuto
 const b=cespuglioVicino(g);if(!b)return false;
 g.last_whip_time=0;g.machete={da:due,b,fatto:false};
 if(g.animazione)g.animazione.verso=b.x+50<g.jonny_x+34?-1:1;
 suono('fendente',.5);return true
}
const macheteInMano=g=>g.machete&&(g.current_background===1||g.passaggio)&&due-g.machete.da<TEMPI_MACHETE.at(-1);
function disegnaMachete(g,ctx,x,y,verso,base,i){ // da disegnaJonny: vero se Jonny lo ha disegnato lei
 if(!macheteInMano(g))return false;
 const n=passo(TEMPI_MACHETE,due-g.machete.da),serie=base==='salto'?'salto_machete'+n:'machete',f=base==='salto'?i:n,[mx,my]=MANI[serie][f],a=ANGOLI_LAMA[n],[sx,sy,w,h]=LAMA,X=x+34+verso*(mx-34),Y=y+my;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(X),int(Y));ctx.scale(verso,1);ctx.rotate(a);ctx.drawImage(images['cespugli.png'].img,sx,sy,w,h,-9,-4,w,h);ctx.restore();
 fotogramma(serie,f,ctx,x,y,verso);return true
}
function falceMachete(g,ctx){ // il fendente lascia una falce di luce, davanti alle foglie
 const t=due-g.machete.da,u=(t-140)/190,v=g.animazione?.verso??1;if(u<0||u>=1)return;
 ctx.save();ctx.translate(g.jonny_x+34+v*14,g.jonny_y+42);ctx.scale(v,1);ctx.globalAlpha=.85*(1-u);
 for(const [l,t,r] of[[12,'#cfe9ff',58],[5,'#ffffff',62]]){ctx.strokeStyle=t;ctx.lineWidth=l*(1-u*.6);ctx.beginPath();ctx.arc(0,0,r,-1.35+u*.7,.95);ctx.stroke()}
 ctx.restore()
}
function tagliaCespuglio(g,b){
 const verso=g.animazione?.verso??1;b.cut=g.tagliato=true;b.tagliato=due;b.verso=verso;b.foglie=[];
 suono('ramo',.6);suono(PIANTE[b.tipo??0].suono??'legno_spezza',.3);scuoti(g,4,150);
 for(let i=0;i<34;i++)b.foglie.push({x:b.x+50+random.uniform(-46,46),y:SUOLO_CESPI-random.uniform(28,112),vx:verso*random.uniform(-.6,2.6),vy:random.uniform(-3.6,-.4),fase:random.uniform(0,6),l:random.randint(4,8),tinta:random.choice(PIANTE[b.tipo??0].tinte??VERDI),vita:random.uniform(900,1700)});
 schegge(g,b.x+50-verso*30,SUOLO_CESPI-44,12,['#ffe9a8','#d6b060','#8a5a34'],3.4)
}
function disegnaCespugli(g,piante=g.bushes,attive=true){
 const ctx=g.screen.ctx,m=g.machete,vicino=attive?cespuglioVicino(g):null;
 if(attive&&m&&!m.fatto&&due-m.da>=TAGLIA_MS){m.fatto=true;if(!m.b.cut&&macheteInMano(g))tagliaCespuglio(g,m.b)}
 ctx.save();ctx.imageSmoothingEnabled=false;
 piante.forEach((b,i)=>{
  if(b.x<-140||b.x>860)return;
  const p=PIANTE[b.tipo??i%2],im=images[p.im].img,[sx,sy,w,h]=p.tutta,cx=b.x+50,u=b.cut?(due-b.tagliato)/CADE_CESPO:-1,[tx,ty,tw,th]=p.ceppo??[0,0,0,0],alto=h-p.resta;
  ctx.fillStyle='rgba(8,30,28,.38)';ctx.beginPath();ctx.ellipse(cx,SUOLO_CESPI-3,w*.5,7,0,0,7);ctx.fill();
  if(b.cut&&p.ceppo)ctx.drawImage(im,tx,ty,tw,th,int(cx-tw/2),SUOLO_CESPI-th,tw,th);
  if(!b.cut&&p.alta){ // la ragnatela e' tesa in alto e ai lati
   ctx.strokeStyle='rgba(238,242,255,.8)';ctx.lineWidth=2;ctx.beginPath();for(const [a,c,d,e] of[[-20,-150,-50,-500],[24,-150,70,-500],[-62,-60,-120,-6],[62,-60,120,-6]]){ctx.moveTo(cx+a,SUOLO_CESPI+c);ctx.lineTo(cx+d,SUOLO_CESPI+e)}ctx.stroke()
  }
  if(!b.cut){ // la base sta ferma, la chioma si muove appena; di piu' se Jonny la sfiora
   const tocca=vicino===b&&abs(g.jonny_x+34-cx)<96&&(g.keys.ArrowLeft||g.keys.ArrowRight),k=.018*Math.sin(due/900+i*2)+(tocca?.03*Math.sin(due/70):0);
   ctx.save();ctx.translate(cx,SUOLO_CESPI-(p.alta??0));ctx.transform(1,0,-k,1,0,0);ctx.drawImage(im,sx,sy,w,h,-w/2,-h,w,h);ctx.restore()
  }else if(u<1){ // la chioma recisa scivola e si rovescia dalla parte opposta a Jonny
   const q=u*u;ctx.save();ctx.globalAlpha=1-fascia01(u,.55,1);ctx.translate(cx+b.verso*(20+34*q),SUOLO_CESPI-p.resta-(p.alta??0)+30*q);ctx.rotate(b.verso*1.25*q);ctx.drawImage(im,sx,sy,w,alto,-w/2-b.verso*20,-alto,w,alto);ctx.restore()
  }
  if(b.foglie){
   b.foglie=b.foglie.filter(f=>due-b.tagliato<f.vita);
   for(const f of b.foglie){
    f.vy=min(1.5,f.vy+.16);f.vx*=.975;f.y=min(SUOLO_CESPI-2,f.y+f.vy);if(f.y<SUOLO_CESPI-2)f.x+=f.vx+.9*Math.sin(due/130+f.fase);
    ctx.save();ctx.globalAlpha=1-fascia01(due-b.tagliato,f.vita-300,f.vita);ctx.translate(int(f.x),int(f.y));ctx.rotate(f.fase+Math.sin(due/150+f.fase));ctx.fillStyle='#143016';ctx.fillRect(-f.l/2-1,-2,f.l+2,4);ctx.fillStyle=f.tinta;ctx.fillRect(-f.l/2,-1,f.l,2);ctx.restore()
   }
  }
 });
 if(attive&&macheteInMano(g))falceMachete(g,ctx);
 ctx.restore();
 if(vicino&&!macheteInMano(g)&&!g.tagliato)consiglio(g,'S: CUT WITH THE MACHETE')
}
