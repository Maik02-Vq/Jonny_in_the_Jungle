'use strict';
// ---- Scene 11, 12 e 13: il padre salvo, il ritorno al villaggio, i piranha -----------
// I pezzi delle figure (ritorno_dati.js) vengono da ritorno.py.
function pezzoRitorno(ctx,nome,a=0,dx=0,dy=0,sx=1,sy=1){
 const [x,y,w,h,px,py,X,Y]=RITORNO[nome];
 ctx.save();ctx.translate(X+dx,Y+dy);ctx.rotate(a*RAD);ctx.scale(sx,sy);ctx.drawImage(images['ritorno_pezzi.png'].img,x,y,w,h,-px,-py,w,h);ctx.restore()
}
function cuore(ctx,x,y,l,tinta='#ff4a6a'){
 const punti=['0110110','1111111','1111111','0111110','0011100','0001000'];
 for(const [dx,dy,c] of[[l,0,'#5a1024'],[-l,0,'#5a1024'],[0,l,'#5a1024'],[0,-l,'#5a1024'],[0,0,tinta]]){ctx.fillStyle=c;punti.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='1')ctx.fillRect(x+(i-3.5)*l+dx,y+(j-3)*l+dy,l+.4,l+.4)})}
 ctx.fillStyle='#ffd0da';ctx.fillRect(x-2.5*l,y-2*l,l,l)
}
// Colonna di luce dorata attorno a una figura; forza da 0 a 1.
function colonnaLuce(ctx,x,suolo,larga,forza){
 if(forza<=0)return;
 if(!fascioLuce)preparaRaggio();
 const w=larga*(.25+.75*forza)*(1+.05*Math.sin(due/90));
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
 ctx.globalAlpha=.85*forza;ctx.drawImage(fascioLuce,x-w/2,0,w,suolo);
 ctx.save();ctx.translate(x,suolo);ctx.scale(1,.22);alone(ctx,0,0,w*.9,'255,205,100',.95*forza);ctx.restore();
 for(let i=0;i<3;i++){const u=(due/1100+i/3)%1;ctx.globalAlpha=.7*forza*(1-u);ctx.strokeStyle='#fff0b0';ctx.lineWidth=3-2*u;ctx.beginPath();ctx.ellipse(x,suolo,w*(.25+.5*u),w*(.25+.5*u)*.2,0,0,7);ctx.stroke()}
 for(let i=0;i<26;i++){const u=(due/(900+caso(i)*900)+caso(i+20))%1;ctx.globalAlpha=forza*Math.sin(u*Math.PI);ctx.fillStyle=i%3?'#ffe08a':'#ffffff';ctx.fillRect(int(x+(caso(i+40)-.5)*w*.75),int(suolo-u*suolo),3,6)}
 ctx.restore()
}
function frecciaDestra(ctx,x,y){ // dove andare
 x=int(x+6*Math.sin(due/170));
 ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(x,y-22);ctx.lineTo(x+38,y);ctx.lineTo(x,y+22);ctx.fill();
 ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(x+5,y-13);ctx.lineTo(x+28,y);ctx.lineTo(x+5,y+13);ctx.fill()
}
// Dialogo a nuvolette: le frasi si scrivono, Invio le completa e poi va avanti.
function dialogo(g,d,frasi,x,y,punta,voce){
 const ctx=g.screen.ctx;
 if(d.i>=frasi.length)return true;
 d.da??=due;
 const t=due-d.da,testo=frasi[d.i],lungo=testo.replace('\n','').length;
 if(d.voce!==d.i){d.voce=d.i;suono(voce+(d.i+1),.5)}
 const n=d.tutto?999:t/32;
 if(tap.Enter&&t>120){if(n<lungo)d.tutto=true;else{d.i++;d.da=due;d.tutto=false;if(d.i>=frasi.length)return true}}
 nuvoletta(ctx,testo,x,y,d.tutto?999:(due-d.da)/32,punta);
 if(n>=lungo&&due%900<600){const s=scritta('ENTER',2);ctx.drawImage(s,int(x-s.width/2),y-22)}
 d.parla=n<lungo;
 return false
}

// ---- Scena 11: il tempio del sole -------------------------------------------------------
const MASSO_P=[600,350],SOLE_T=[415,195],RELIQUIA_Y=300;
const PADRE_DICE=['My child\u2026 you saved me!\nHa ha! I can feel the sun again!','I am Akamu, father of Jana.\nDuskar kept me in the darkness\u2026','You set me free. Now the light\nshall guide our way.','The Sun Relic opens the path.\nLet us go home to my daughter!'];
function disegnaPadreSeduto(ctx,t,umore,dy=0){
 // umore: 'ride', 'parla', 'saluta', 'calmo'
 const r=Math.sin(t/420),ride=umore==='ride'?abs(Math.sin(t/95)):0;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(MASSO_P[0],MASSO_P[1]);
 ctx.fillStyle='rgba(20,8,20,.4)';ctx.beginPath();ctx.ellipse(56,137,50,7,0,0,7);ctx.fill();
 pezzoRitorno(ctx,'seduto_base',0,0,dy);
 const su=dy-ride*2.2-.8*r;
 pezzoRitorno(ctx,'seduto_busto',(umore==='ride'?-3+2*Math.sin(t/190):r*.9),0,dy,1,1+.012*r+.02*ride);
 const testa=umore==='ride'?-7+4*Math.sin(t/95):umore==='parla'?3.5*Math.sin(t/130)+2*Math.sin(t/310):2.4*Math.sin(t/640);
 pezzoRitorno(ctx,'seduto_testa',testa,0,su);
 const mano=umore==='saluta'||umore==='ride'?100+22*Math.sin(t/120):umore==='parla'?34+20*Math.sin(t/260):6*Math.sin(t/700);
 pezzoRitorno(ctx,'seduto_mano',mano,0,su);
 if(umore==='ride'||umore==='saluta')for(let i=0;i<3;i++){ // note di gioia
  const u=(t/1500+i/3)%1;ctx.globalAlpha=Math.sin(u*Math.PI);stella(ctx,30+i*26+8*Math.sin(t/300+i),2-26*u,3)
 }
 ctx.restore()
}
const reliquiaPos=r=>{const u=fascia01(due-r.da,900,2900);return [tra(SOLE_T[0],415,u),tra(SOLE_T[1],RELIQUIA_Y,u)+(u>=1?5*Math.sin(due/330):0),tra(.2,1,fascia01(due-r.da,500,2300))]};
function disegnaReliquiaSole(g,ctx,r){
 const t=due-r.da,[x,y,k]=reliquiaPos(r),img=g.tesoro5_image,nasce=min(1,t/900);
 ctx.save();ctx.globalCompositeOperation='lighter';
 alone(ctx,...SOLE_T,tra(60,210,nasce)*(1+.05*Math.sin(due/70)),'255,240,180',.9*(1-fascia01(t,1600,3200)*.6));
 ctx.globalAlpha=.55*nasce;ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.moveTo(SOLE_T[0]-10,SOLE_T[1]);ctx.lineTo(SOLE_T[0]+10,SOLE_T[1]);ctx.lineTo(x+46*k,480);ctx.lineTo(x-46*k,480);ctx.fill();ctx.restore();
 raggiera(ctx,x,y,due,.2*nasce,'#ffe08a',12,20*k,130*k+20*Math.sin(due/300));
 for(let i=0;i<20;i++){ // polvere d'oro che le gira attorno
  const a=due/420+i*.9,q=(56+14*Math.sin(i*2+due/500))*k;ctx.globalAlpha=.5+.5*Math.sin(due/200+i);ctx.fillStyle=i%2?'#ffe45c':'#fffbe0';ctx.fillRect(int(x+Math.cos(a)*q),int(y+Math.sin(a)*q*.6),3,3)
 }
 ctx.globalAlpha=1;ctx.save();ctx.translate(x,y);ctx.rotate(t<2900?(1-fascia01(t,500,2900))*9:0);ctx.scale(k*(t<2900?1:.93+.07*Math.cos(due/500)),k);
 const l=(due/1400)%1;ctx.imageSmoothingEnabled=false;ctx.drawImage(brillio(img.img),Math.floor(l*LAMPI)*100,0,100,100,-40,-40,80,80);ctx.restore();
 if(t>2900)for(let i=0;i<3;i++){const v=(due/900+i/3)%1,n=int(due/900+i/3)+i*11;stella(ctx,x-44+caso(n)*88,y-44+caso(n+5)*88,Math.round(Math.sin(v*Math.PI)*7))}
}
// Vero quando Jonny ha preso la reliquia.
function aggiornaTempio(g){
 const ctx=g.screen.ctx;
 let c=g.tempioSole;
 if(!c){c=g.tempioSole={da:due,d:{i:0},fatti:{},polvere:[]};g.jonny_y=400}
 const t=due-c.da,vicino=abs(g.jonny_x-MASSO_P[0])<190;
 g.jonny_x=min(g.jonny_x,548);
 if(!c.parla&&vicino&&!g.is_jumping)c.parla=true;
 if(volta(c,'ciao',t>250))suono('padre_ride',.45);
 let umore=c.d.i>=PADRE_DICE.length?(Math.floor(due/2600)%2?'saluta':'ride'):t<2600?'ride':c.parla?(c.d.parla?(c.d.i===0?'ride':'parla'):'calmo'):Math.floor(due/2200)%2?'saluta':'ride';
 disegnaPadreSeduto(ctx,due,umore);
 if(c.parla&&c.d.i<PADRE_DICE.length){
  if(dialogo(g,c.d,PADRE_DICE,560,236,[646,356],'padre_voce_')){c.r={da:due};suono('reliquia_appare',.8);suono('padre_ride',.4)}
 }else if(!c.parla&&t>1500){ // freccia verso il padre
  frecciaDestra(ctx,540,415)
 }
 if(c.r){
  disegnaReliquiaSole(g,ctx,c.r);
  const [x,y]=reliquiaPos(c.r),pronta=due-c.r.da>2900;
  if(pronta&&Math.floor(due/450)%4!==3)avviso(g,'JUMP AND TAKE THE SUN RELIC',118,2);
  if(pronta&&Math.hypot(g.jonny_x+34-x,g.jonny_y+46-y)<66)return true
 }
 return false
}
let pozzoOro;
const SALITA_MS=5200;
// Colonne di luce, volo dentro un tunnel d'oro, lampo: si arriva al villaggio.
function* ascesaLuce(g){
 const ctx=g.screen.ctx,da=due,x0=g.jonny_x,y0=g.jonny_y,c=g.tempioSole,fatti={};
 if(!pozzoOro){ // lo stesso pozzo della caduta, ma d'oro
  const p=images['pozzo.png'].img;pozzoOro=blank(p.width,p.height);const q=pozzoOro.getContext('2d');q.drawImage(p,0,0);
  q.globalCompositeOperation='color';q.fillStyle='#e8a93a';q.fillRect(0,0,p.width,p.height);q.globalCompositeOperation='soft-light';q.fillStyle='rgba(255,236,170,.8)';q.fillRect(0,0,p.width,p.height);
  q.globalCompositeOperation='destination-in';q.drawImage(p,0,0)
 }
 g.is_jumping=false;g.jump_count=15;g.score+=100;g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();suono('teletrasporto',.85);spostaTela(0,0);scuoti(g,3,1800);
 let strada=0;
 for(let t=0;t<SALITA_MS;t=due-da){
  let salta=false;for(const e of pygame.event.get())if(t>500&&e.type===pygame.KEYDOWN&&e.key===pygame.K_RETURN)salta=true;
  if(salta)break;
  const u=t/SALITA_MS;ctx.imageSmoothingEnabled=false;
  if(t<2000){
   const f=fascia01(t,150,800),su=max(0,(t-800)/1200)**2*560,gx=tra(x0,415-34,fascia01(t,0,500)),gy=tra(y0,360,fascia01(t,0,600));
   disegnaSfondo(g);disegnaPaesaggio(g);
   ctx.fillStyle='rgba(40,14,30,'+.45*f+')';ctx.fillRect(0,0,800,600);
   raggiera(ctx,415,195,t*2,.16*f,'#ffe08a',18,60,760);
   colonnaLuce(ctx,gx+34,492,190,f);colonnaLuce(ctx,656,488,190,f);
   const inPiedi=fascia01(t,550,850);
   if(inPiedi<1){ctx.globalAlpha=1-inPiedi;disegnaPadreSeduto(ctx,due,'ride');ctx.globalAlpha=1}
   if(inPiedi>0){ctx.save();ctx.globalAlpha=inPiedi;disegnaPadrePiedi(ctx,626,350-su+6*Math.sin(t/230),due,'grazie');ctx.restore()}
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,656,425,130,'255,240,180',Math.sin(Math.PI*fascia01(t,400,1000)));ctx.restore();
   ctx.save();ctx.translate(0,-su);fotogramma('esulta',Math.floor(t/140)%6,ctx,int(gx),int(gy+6*Math.sin(t/200)));
   const k=1-fascia01(t,500,1100);if(k>0){ctx.globalAlpha=k;ctx.drawImage(g.tesoro5_image.img,gx+34-40,gy-74,80,80);ctx.globalAlpha=1}
   ctx.restore();
   for(let i=0;i<40;i++){const a=i*2.4+t/170,v=(t/900+caso(i))%1;stella(ctx,gx+34+Math.cos(a)*(60+20*caso(i)),490-v*460,i%3?2:4)}
   const l=t<260?.8*(1-t/260):fascia01(t,1750,2000);if(l){ctx.fillStyle='rgba(255,248,214,'+l+')';ctx.fillRect(0,0,800,600)}
  }else{
   const q=t-2000,v=q/(SALITA_MS-2000);strada+=11+q*.012;
   ctx.fillStyle='#ffcf6a';ctx.fillRect(0,0,800,600);
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,400,-40,tra(300,900,v),'255,250,220',tra(.5,1,v));ctx.restore();
   const parete=(k,vel,alfa)=>{const w=800*k,h=600*k,y=(strada*vel)%h-h;ctx.globalAlpha=alfa;for(let z=y;z<600;z+=h)ctx.drawImage(pozzoOro,400-w/2,z,w,h)};
   parete(.72,.45,.5);parete(1,.9,1);ctx.globalAlpha=1;
   raggiera(ctx,400,-20,t*2,.13,'#fffbe0',20,40,900);
   ctx.fillStyle='#fffbe0';for(let i=0;i<44;i++){const z=(strada*(.0022+caso(i)*.0016)+caso(i+7))%1;ctx.globalAlpha=.3+.6*caso(i+3);ctx.fillRect(int(180+caso(i+11)*440),int(-60+z*720),2,16+40*caso(i+5))}
   ctx.globalAlpha=1;
   const entra=1-fascia01(q,0,650),esce=fascia01(q,2500,3200);
   for(const [x,y,chi] of[[330,330,0],[480,300,1]]){
    const px=x+22*Math.sin(t/520+chi*2),py=y+16*Math.sin(t/330+chi)+420*entra-560*esce;
    ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,px,py,105,'255,235,150',.7);ctx.restore();
    ctx.save();ctx.translate(px,py);ctx.rotate((8*Math.sin(t/400+chi*2))*RAD);
    if(chi)disegnaPadrePiedi(ctx,-30,-60,t,'grazie');else fotogramma('esulta',Math.floor(t/140)%6,ctx,-34,-50);
    ctx.restore();
    for(let i=0;i<12;i++){const z=(t/600+caso(i+chi*20))%1;ctx.globalAlpha=1-z;ctx.fillStyle=i%2?'#fff3b0':'#ffb52e';ctx.fillRect(int(px-26+caso(i+3)*52),int(py+46+z*120),3,5)}
    ctx.globalAlpha=1
   }
   const l=max(q<400?1-q/400:0,fascia01(q,2700,3200));if(l){ctx.fillStyle='rgba(255,248,214,'+l+')';ctx.fillRect(0,0,800,600)}
  }
  applicaScossa(g);yield 1000/60
 }
 ctx.fillStyle='#fff8d6';ctx.fillRect(0,0,800,600);g.scossa=null;spostaTela(0,0);
 g.current_background=12;g.citta=null;g.tempioSole=null;[g.jonny_x,g.jonny_y]=[118,CITTA_Y];g.keys={};
 yield 60
}

// ---- Scena 12: il villaggio in festa ------------------------------------------------------
const CITTA_Y=345,JANA_X=450,ABBRACCIO_X=378;
const JANA_DICE=['Jonny, you saved my father!','Our people will never\nforget your bravery.','To help you on your journey\u2026','we will grant you safe passage\nacross the river!'];
const VERSI_JANA=['With courage bright, Jonny stood tall,','Saving Akamu from fate\u2019s cruel call.','Now the path of light shines ever true,','A journey awaits in golden hue.'];
const VERSI_CANOA=['The path leads down to waters blue,','There Jonny finds a wooden canoe!','The river calls to see him through.'];
// umore 'grazie': mani giunte davanti al petto e inchino, poi si rialza.
function disegnaPadrePiedi(ctx,x,y,t,umore){
 const r=Math.sin(t/430),su=-.9*r-.9;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(x,y);
 if(umore==='grazie'){
  const c=t%3600,giu=fascia01(c,500,1050)*(1-fascia01(c,2000,2700));
  pezzoRitorno(ctx,'padre_giu');
  ctx.translate(30,62);ctx.rotate(-17*giu*RAD);ctx.translate(-30,-62+su*(1-giu));
  pezzoRitorno(ctx,'padre_su');
  pezzoRitorno(ctx,'padre_testa',-4*giu+1.2*Math.sin(t/700));
  pezzoRitorno(ctx,'padre_grazie')
 }else{
  pezzoRitorno(ctx,'padre_corpo',0,0,0,1,1+.012*r);
  pezzoRitorno(ctx,'padre_sin',4*r,0,su);pezzoRitorno(ctx,'padre_des',-4*r,0,su);
  pezzoRitorno(ctx,'padre_testa',2*Math.sin(t/700),0,su)
 }
 ctx.restore()
}
function disegnaGuerrieroFesta(ctx,x,y,t,festa){
 const r=Math.sin(t/470+1),colpo=festa?max(0,Math.sin(t/210)):0,salto=festa?abs(Math.sin(t/210))*7:0;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(x,y);ctx.fillStyle='rgba(20,30,20,.3)';ctx.beginPath();ctx.ellipse(52,138,30,5,0,0,7);ctx.fill();ctx.translate(0,-salto);
 pezzoRitorno(ctx,'guerriero_corpo',0,0,0,1,1+.012*r);
 pezzoRitorno(ctx,'guerriero_lancia',2*r+colpo*4,0,-1.2*r-colpo*20);
 pezzoRitorno(ctx,'guerriero_mano',festa?120+18*Math.sin(t/120):5*r,0,-1.2*r);
 pezzoRitorno(ctx,'guerriero_testa',festa?6*Math.sin(t/210):2.5*Math.sin(t/800),0,-1.4*r);
 ctx.restore()
}
function disegnaScimmietta(ctx,t,festa){
 const c=t%2600,salta=festa||c<1500,u=(t%430)/430,alto=salta?26*4*u*(1-u):0,schiaccia=salta?(u<.12||u>.9?.9:1.05):1+.02*Math.sin(t/300);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(10,30,10,.35)';ctx.beginPath();ctx.ellipse(53,442,18-alto*.25,4,0,0,7);ctx.fill();
 ctx.translate(20,370-alto);ctx.translate(33,72);ctx.scale(1/Math.sqrt(schiaccia),schiaccia);ctx.translate(-33,-72);
 const giro=salta?26*Math.sin(t/70):8*Math.sin(t/300);
 pezzoRitorno(ctx,'zampa_su',-12+giro,18,10);pezzoRitorno(ctx,salta?'zampa_su':'zampa_giu',salta?22-giro:giro,36,10,salta?-1:1,1);
 pezzoRitorno(ctx,'scimmia',salta?5*Math.sin(t/215):2*Math.sin(t/500));
 ctx.restore();
 if(salta)for(let i=0;i<2;i++){const v=(t/800+i/2)%1;ctx.globalAlpha=1-v;ctx.fillStyle='#fff3b0';ctx.fillRect(int(26+i*50),int(392-alto-20*v),3,8);ctx.globalAlpha=1}
}
function coriandoli(ctx,t,n=60){ // petali e foglie lanciati in festa
 const tinte=['#ff5a7a','#ffd84a','#7fd64a','#5ac8ff','#ff9a3a'];
 for(let i=0;i<n;i++){const v=t/(3600+2400*caso(i))+caso(i+9),u=v%1;ctx.globalAlpha=min(1,(1-u)*4);ctx.fillStyle=tinte[i%5];const l=abs(Math.sin(t/160+i))*5+1;ctx.fillRect(int(caso(i*7+Math.floor(v))*820-10+20*Math.sin(t/500+i)),int(-10+u*470),int(l),4)}
 ctx.globalAlpha=1
}
function tastiRitorno(g){
 if(g.current_background===12&&g.citta&&g.citta.fase!=='dopo'&&g.citta.fase!=='attesa'){g.keys={};g.scatto=null}
}
// 'scenetta' quando Jana ha abbracciato Jonny.
function aggiornaCitta(g){
 const ctx=g.screen.ctx;
 let c=g.citta;
 if(!c){
  c=g.citta={da:due,fase:'arrivo',faseDa:due,d:{i:0},fatti:{},festa:false};
  g.jonny_y=CITTA_Y;g.is_jumping=false;g.jump_count=15;suono('arrivo_luce',.7)
 }
 const t=due-c.faseDa,fase=f=>{c.fase=f;c.faseDa=due},festa=c.fase!=='attesa'&&c.fase!=='parla'||c.d.i===0&&c.fase==='parla';
 if(cambiato(c,'verso',Math.floor((due-c.da)/(festa?2300:5200))))suono('scimmietta',festa?.35:.2);
 disegnaScimmietta(ctx,due,festa);
 disegnaGuerrieroFesta(ctx,212,300,due,festa);
 if(c.fase==='arrivo'){
  const f=Math.sin(Math.PI*min(1,t/1500)),giu=1-fascia01(t,0,800);
  colonnaLuce(ctx,g.jonny_x+34,439,170,f);colonnaLuce(ctx,562,439,150,f);
  disegnaPadrePiedi(ctx,532,320-130*giu,due-c.da,'grazie');fotogramma(t<800?'salto':'esulta',t<800?3:Math.floor(t/140)%6,ctx,int(g.jonny_x),int(CITTA_Y-130*giu));
  fotogramma('citta_festa',Math.floor(t/130)%6,ctx,JANA_X,CITTA_Y);
  if(volta(c,'gioia',t>900)){suono('jana_gioia',.45);suono('guerriero_festa',.35)}
  if(t<500){ctx.fillStyle='rgba(255,248,214,'+(1-t/500)+')';ctx.fillRect(0,0,800,600)}
  if(t>1700)fase('attesa');
  return false
 }
  disegnaPadrePiedi(ctx,532,320,due-c.da,c.fase==='attesa'?'calmo':'grazie');
 if(c.fase==='attesa'){
  g.jonny_x=min(g.jonny_x,ABBRACCIO_X-20);
  fotogramma('citta',Math.floor(due/150)%8,ctx,JANA_X,CITTA_Y);
  if(g.jonny_x>=352&&!g.is_jumping){fase('parla');g.scatto=null}
  else if(t>700)frecciaDestra(ctx,g.jonny_x+90,CITTA_Y+40)
 }else if(c.fase==='parla'){
  fotogramma(c.d.parla?'citta_parla':'citta',Math.floor(due/(c.d.parla?110:150))%8,ctx,JANA_X,CITTA_Y);
  if(dialogo(g,c.d,JANA_DICE,440,234,[474,350],'jana_voce_'))fase('corre')
 }else if(c.fase==='corre'){
  const u=min(1,t/420);fotogramma('citta_corre',Math.floor(t/45)%12,ctx,int(tra(JANA_X,g.jonny_x+38,u)),CITTA_Y);
  if(volta(c,'corre',true))suono('jana_gioia',.45);
  if(u>=1){fase('abbraccio');suono('abbraccio',.6)}
 }else if(c.fase==='abbraccio'){
  const su=6*max(0,Math.sin(min(t,900)/900*Math.PI)),x=int(g.jonny_x);
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x+48,CITTA_Y+45,130+8*onda(t,4),'255,170,150',.4*min(1,t/500));ctx.restore();
  fotogramma('abbraccio',Math.floor(t/170)%6,ctx,x,int(CITTA_Y-su));
  for(let i=0;i<9;i++){const v=(t-i*230)/1600;if(v<0||v>1.5)continue;const q=v%1;ctx.globalAlpha=Math.sin(q*Math.PI);cuore(ctx,x+48+(caso(i)-.5)*110+10*Math.sin(t/260+i),CITTA_Y+10-q*110,1.6+caso(i+4)*1.6)}
  ctx.globalAlpha=1;coriandoli(ctx,t);
  const b=fascia01(t,2700,3200);if(b){ctx.fillStyle='rgba(0,0,0,'+b+')';ctx.fillRect(0,0,800,600)}
  if(t>3250){fase('dopo');return true}
 }else{
  fotogramma('citta_festa',Math.floor(due/140)%6,ctx,JANA_X,CITTA_Y);coriandoli(ctx,due,34);
  if(cambiato(c,'evviva',Math.floor(t/4200)))suono('guerriero_festa',.3);
  if(t>600&&g.jonny_x<640){frecciaDestra(ctx,735,CITTA_Y+40);if(t<6000)avviso(g,'TO THE RIVER!',150,3)}
 }
 return false
}

// ---- Scena 13: piranha sotto il ponte --------------------------------------------------
const PIRANHA_X=[345,440,535],PELO_Y=520,PONTE13=290;
function disegnaPiranha(g){ // davanti a Jonny: saltano fra lui e chi guarda
 if(g.current_background!==13){g.piranha=null;return}
 const ctx=g.screen.ctx;
 const v=g.piranha??=PIRANHA_X.map((x,i)=>({x,da:due+900+i*700,stato:'giu'}));
 for(const p of v){
  const t=due-p.da;
  if(p.stato==='giu'){
   if(t>-750){ // bolle: sta per saltare
    const u=1+t/750;for(let i=0;i<9;i++){const q=(due/360+caso(i))%1;ctx.globalAlpha=u*(1-q);ctx.fillStyle='#eafffb';ctx.fillRect(int(p.x-24+caso(i+3)*48),int(PELO_Y+6-q*13),4,4)}
    ctx.globalAlpha=1;ctx.strokeStyle='rgba(230,255,250,'+.7*u+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,PELO_Y+4,14+22*u,4+5*u,0,0,7);ctx.stroke()
   }
   if(t>=0){p.stato='su';p.da=due;p.preso=false;suono('pirana_salto',.5);suono('acqua_tuffo',.35);schegge(g,p.x,PELO_Y-4,16,['#eafffb','#8fdcf0','#ffffff'],4.4)}
   continue
  }
  const u=t/1250;
  if(u>=1){p.stato='giu';p.da=due+random.randint(1500,3000);suono('acqua_tuffo',.4);schegge(g,p.x,PELO_Y-4,14,['#eafffb','#8fdcf0','#ffffff'],4);continue}
  const y=PELO_Y+34-262*4*u*(1-u),a=180*fascia01(u,.4,.62),morde=.5+.5*Math.sin(t/55);
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,PELO_Y+4);ctx.clip();ctx.imageSmoothingEnabled=false;
  ctx.translate(p.x+4*Math.sin(t/90),y);ctx.rotate(a*RAD);ctx.scale(.78,.78*(1+.05*morde));ctx.translate(-40,-50);pezzoRitorno(ctx,'piranha',4*Math.sin(t/60));ctx.restore();
  ctx.fillStyle='#d8fbff';for(let i=0;i<7;i++){const q=(t/500+caso(i))%1;ctx.globalAlpha=(1-q)*.8;ctx.fillRect(int(p.x-18+caso(i+5)*36),int(y+22+q*46),3,4)}ctx.globalAlpha=1;
  if(!p.preso&&!invulnerabile(g)&&abs(g.jonny_x+34-p.x)<38&&abs(g.jonny_y+52-y)<56){p.preso=true;g.life-=20;suono('pirana_morso',.6)}
 }
}
const jonnyInScena=g=>g.current_background===12&&(g.citta?.fase==='arrivo'||g.citta?.fase==='abbraccio'); // qui lo disegna questo file
function pulisciRitorno(g){
 if(g.current_background!==11)g.tempioSole=null;
 if(g.current_background!==12)g.citta=null
}

// ---- Dettagli dei paesaggi ---------------------------------------------------------------
Object.assign(paesaggi,{
 11(ctx){
  const t=due;ctx.save();ctx.globalCompositeOperation='lighter';
  alone(ctx,...SOLE_T,175+12*onda(t,1.5),'255,226,150',.42+.1*onda(t,1.5));ctx.restore();
  raggiera(ctx,...SOLE_T,t,.055,'#ffe9b0',14,44,520);
  ctx.save();ctx.globalCompositeOperation='lighter';
  [[98,410],[728,395],[770,425],[618,345],[782,520]].forEach(([x,y],i)=>alone(ctx,x,y,54,'255,170,110',.2+.17*onda(t,1.1,i*1.9)));ctx.restore();
  [[149,220,9],[207,186,6],[207,261,7],[268,221,9],[648,255,7],[727,240,7],[704,283,5],[170,301,5],[657,534,8]].forEach(([x,y,r],i)=>{const v=onda(t,1.6+caso(i),i*2.2);if(v>0)stella(ctx,x,y,Math.round(r*v*1.4))});
  for(let i=0;i<30;i++){const u=(t/1000*(.03+.04*caso(i))+caso(i+5))%1;ctx.globalAlpha=.8*Math.sin(u*Math.PI);ctx.fillStyle='#ffe9a8';ctx.fillRect(int(150+caso(i+8)*500+26*Math.sin(u*9+i)),int(470-u*400),2,2)} // pulviscolo
  for(let i=0;i<4;i++){const u=(t/1300+caso(i)*3)%3;if(u<1){ctx.globalAlpha=.9;ctx.fillStyle='#bfe6ff';ctx.fillRect([92,213,598,676][i],int([165,118,130,122][i]+u*u*430),2,7)}} // gocce
  for(let i=0;i<34;i++){const v=onda(t,1.8+2*caso(i),i*2.3);if(v>0){const x=i%2?10+caso(i)*270:560+caso(i)*230;ctx.globalAlpha=.7*v;ctx.fillStyle='#e8fbff';ctx.fillRect(int(x+8*onda(t,.7,i)),int(566+caso(i+9)*30),int(8+18*caso(i+4)),2)}}
  ctx.globalAlpha=1
 },
 12(ctx){foglieCadenti(ctx,4,520);
  for(let i=0;i<16;i++){const u=(due/1000*(.03+.03*caso(i))+caso(i+5))%1,v=onda(due,2.4,i*2);ctx.globalAlpha=max(0,.4+.6*v)*Math.sin(u*Math.PI);ctx.fillStyle='#f4ffb0';ctx.fillRect(int(caso(i+8)*800+34*Math.sin(u*8+i)),int(520-u*430),3,3)}
  ctx.globalAlpha=1;
  for(let i=0;i<3;i++){const x=[210,600,690][i]+60*onda(due,.4+.1*i,i*2),y=[250,360,390][i]+26*onda(due,1.1,i),l=abs(onda(due,13,i))*6+2;ctx.fillStyle='#26122c';ctx.fillRect(int(x-1),int(y-4),2,8);ctx.fillStyle=['#ffb52e','#5ac8ff','#ff7ab0'][i];ctx.fillRect(int(x-l-1),int(y-4),int(l),6);ctx.fillRect(int(x+1),int(y-4),int(l),6)}
 },
 13(ctx){foglieCadenti(ctx,4,500,['#7fc742','#4c9a3a','#a8d87a']);
  ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){ctx.globalAlpha=.05+.03*onda(due,.6,i*1.5);ctx.fillStyle='#eafff0';ctx.beginPath();ctx.moveTo(400+i*44,0);ctx.lineTo(424+i*44,0);ctx.lineTo(390+i*70,500);ctx.lineTo(330+i*70,500);ctx.fill()}ctx.restore();
  for(let i=0;i<14;i++){const u=(due/1000*(.03+.03*caso(i))+caso(i+5))%1;ctx.globalAlpha=max(0,.4+.6*onda(due,2.2,i*2))*Math.sin(u*Math.PI);ctx.fillStyle='#e8ffb0';ctx.fillRect(int(caso(i+8)*800+34*Math.sin(u*8+i)),int(490-u*380),3,3)}ctx.globalAlpha=1
 }
});
