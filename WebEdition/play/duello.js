'use strict';
// ---- Scena 4: Jonny insegue il soldato che gli ha preso la mappa. Il soldato fugge sul ponte di corde,
// il guerriero scambia Jonny per un mercenario e gli sbarra la strada; battuto, resta ferito a terra, vivo.
const CORDE_PONTE=[[70,142],[100,165],[160,190],[230,212],[300,226],[390,234],[470,232],[550,222],[620,205],[690,178],[735,158]];
const SCENDE_MS=900,LADRO_DA=350,LADRO_MS=2150,SBARRA=2450,SBARRA_MS=900,FRASE_GUERRIERO='Another thief! Not one more step!';
const DUELLO_X=500,ACCANTO=80; // dove si ferma il guerriero; quanto gli sta vicino il saggio
let ponteCorde=null;
function altezzaCorde(x){
 const i=max(1,CORDE_PONTE.findIndex(p=>p[0]>=x)),[xa,ya]=CORDE_PONTE[i-1],[xb,yb]=CORDE_PONTE[i];return ya+(yb-ya)*(x-xa)/(xb-xa)
}
const tempoDuello=g=>due-g.duello.da+(g.duello.corsa?0:SBARRA); // senza la corsa si comincia da chi sbarra la strada
const presentazione=g=>g.current_background===4&&g.duello?.da!=null&&!g.duello.battuto&&tempoDuello(g)<SBARRA+SBARRA_MS;
const scendeScala=g=>presentazione(g)&&g.duello.corsa&&!g.duello.aPiedi&&tempoDuello(g)<SCENDE_MS;
const fiancoFerito=x=>x<560?x+ACCANTO:x-ACCANTO;
// Chi riprende da un punto dopo il duello trova il guerriero gia' ferito, col saggio accanto.
function duelloVinto(g){g.duello={battuto:true,quando:-1e9,x:430,verso:-1};g.duello_indiano1.alive=false;g.amico_indiano_data.x=fiancoFerito(430)}
function entraDuello(g){
 const D=g.duello??={battuto:false},d=g.duello_indiano1;
 if(D.battuto)return;
 D.da=due;D.corsa=(g.duello_indiano1_last_bg===3||!!g.inseguito)&&!D.vista; // solo arrivando dalla capanna, e una volta sola
 D.fatti={};
 D.aPiedi=!!g.inseguito;g.inseguito=false; // arriva di corsa dalla passerella, gia' a terra
 if(D.corsa){D.vista=true;if(!D.aPiedi)g.jonny_x=152;g.jonny_y=400;g.bullets.length=0}
 d.x=DUELLO_X;d.direction=-1
}
// Sotto al ponte si vede il soldato solo fra le maglie: si ridisegnano corde e foglie davanti a lui.
function cordeDavanti(ctx,x){
 if(!ponteCorde){
  ponteCorde=blank(800,130);const c=ponteCorde.getContext('2d',{willReadFrequently:true});c.drawImage((sfondi[4]??g_sfondo4()).img,0,-118);
  const im=c.getImageData(0,0,800,130),p=im.data;
  for(let i=0;i<p.length;i+=4)if(p[i]*.3+p[i+1]*.59+p[i+2]*.11>172)p[i+3]=0;
  c.putImageData(im,0,0)
 }
 const a=max(0,int(x-40)),w=min(800-a,80),y=int(altezzaCorde(max(71,min(734,x))))-118-44;
 ctx.drawImage(ponteCorde,a,max(0,y),w,52,a,118+max(0,y),w,52)
}
const g_sfondo4=()=>game.background_images[4];
function disegnaFuggitivo(g,ctx,t){
 const u=(t-LADRO_DA)/LADRO_MS;if(u<=0||u>=1)return;
 const x=tra(58,748,u),k=.78,y=altezzaCorde(max(71,min(734,x)))-94-5,i=Math.floor(due/62)%8;
 ctx.save();ctx.beginPath();ctx.rect(78,60,648,200);ctx.clip();
 figuraSoldato(ctx,'corsa',i,x-PERNO_S,y,1,k);
 ctx.save();ctx.translate(x-4*k,y+94-86*k);ctx.rotate((-14+8*Math.sin(due/60))*RAD);ctx.imageSmoothingEnabled=true;ctx.drawImage(carta(),-26*k,-34*k,52*k,35*k);ctx.restore();
 cordeDavanti(ctx,x);
 ctx.restore()
}
function disegnaDuello(g,a){ // chiamata da disegnaNemici, subito dopo il paesaggio
 const ctx=g.screen.ctx,d=g.duello_indiano1;
 if(!a.duello){a.duello=true;entraDuello(g)}
 const D=g.duello;
 if(!D.battuto&&!d.alive&&a.vita!==null)Object.assign(D,{battuto:true,quando:due,x0:d.x,x:max(70,min(650,d.x)),verso:d.x<g.jonny_x?1:-1});
 if(D.battuto){disegnaFerito(ctx,D);return}
 const t=tempoDuello(g);
 if(D.corsa){if(t>LADRO_DA&&volta(D,'corsa',true))suono('soldato_allarme',.35);disegnaFuggitivo(g,ctx,t)}
 if(t>=SBARRA&&t<SBARRA+SBARRA_MS){
  if(volta(D,'sbarra',true))suono('guerriero_grido',.5);
  const u=(t-SBARRA)/SBARRA_MS,x=tra(810,DUELLO_X,u*(2-u));
  fotogramma('guerriero',Math.floor(due/38)%12,ctx,x+9,400,-1,31)
 }
}
function disegnaFrasiDuello(g){ // sopra a tutto
 const D=g.duello;if(g.current_background!==4||!D||D.battuto||D.da==null)return;
 const t=tempoDuello(g)-SBARRA-180;if(t<0||t>2700)return;
 const x=presentazione(g)?tra(810,DUELLO_X,min(1,(t+180)/SBARRA_MS)):g.duello_indiano1.x;
 nuvoletta(g.screen.ctx,FRASE_GUERRIERO,max(185,min(615,x+40)),max(250,300),t/20,[max(40,min(760,x+44)),388])
}
function disegnaFerito(ctx,D){ // barcolla, cade su un ginocchio e respira piano
 const t=due-D.quando;
 if(t<300){
  const k=t/300;ctx.save();ctx.translate(D.x+40,494);ctx.rotate(-D.verso*.28*k);
  lampeggia(ctx,t<90?1:0,()=>fotogramma('guerriero',5,ctx,-31,-94+10*k*k,D.verso,31));ctx.restore();return
 }
 fotogramma('guerriero_ferito',Math.floor(due/210)%8,ctx,D.x+9,400-(t<380?4:0),D.verso,31)
}
// Il saggio accorre: di corsa se e' lontano, al passo gli ultimi metri. Il fotogramma segue i pixel percorsi.
const FALCATA=103,PASSO_SAGGIO=62; // pixel di un ciclo intero: gli stessi di animazioni.py
function accorre(d,D,manca,m){
 const s=D.saggio??={da:due,prima:due,ciclo:0,corre:m>110},dt=min(60,due-s.prima);
 s.prima=due;if(m<34)s.corre=false;
 const va=min(m,dt*(s.corre?.21*min(1,.4+(due-s.da)/500):.085));
 d.x+=Math.sign(manca)*va;s.ciclo+=va/(s.corre?FALCATA:PASSO_SAGGIO);
 fotogramma(s.corre?'amico_corre':'amico_cammina',Math.floor(s.ciclo*12)%12,game.screen.ctx,d.x,d.y,manca>0?-1:1,38)
}
// L'indiano saggio: aspetta con la lancia; quando il guerriero cade gli va accanto, poi parla con Jonny.
function disegnaAmico(g){
 const d=g.amico_indiano_data,D=g.duello,ctx=g.screen.ctx,dx=g.jonny_x-d.x;let y=d.y,verso=dx>20?-1:1;
 if(D?.battuto&&due-D.quando>700){
  const manca=fiancoFerito(D.x)-d.x,m=abs(manca);
  if(m>1){accorre(d,D,manca,m);return}
  if(abs(dx)>=100)verso=D.x>d.x?-1:1 // guarda il ferito
 }
 const parla=D?.battuto&&abs(dx)<100&&abs(g.jonny_y-d.y)<100;
 fotogramma(parla?'amico_parla':'amico',parla?Math.floor(due/125)%12:Math.floor(due/150)%8,ctx,d.x,y,verso,38)
}
function disegnaDiscesa(g){ // Jonny arriva di corsa giu' per la scala di legno
 const u=min(1,tempoDuello(g)/SCENDE_MS),x=tra(12,152,u),y=tra(252,400,u);
 fotogramma('corsa',Math.floor(due/34)%12,g.screen.ctx,x,y-2*abs(Math.sin(due/60)),1)
}
