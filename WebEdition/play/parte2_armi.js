'use strict';
// ---- Parte 2: la seconda pistola, il cambio arma e il costume dell'albatros ------------------------------------------
// g.pistole2 = Jonny ha la seconda pistola; g.arma = cosa fa A tenuto ('pistole': raffica, 'balestra'); g.costume = completo di piume,
// fino alla sconfitta del Capitano; g.imparato = 1 vista la pergamena, 2 colpiti i bersagli (parte2_prova.js); g.favoriP2 = favori fatti: allungano la planata.
// A toccato e' sempre un colpo di pistola. Disegni: p2_albatros.py (pose) e tasti.py (icona). Il salvataggio e' in ripresa.js.
if(PARTE2)for(const n of['albatros','pistole','planata','scambio','revolver','armi','bersagli','pergamena'])files['p2_'+n+'.png']??='p2_'+n+'.webp';
const cambiaArmi=g=>!!g.pistole2&&!!g.balestra&&g.current_background===SCENA_P2;
const conPistole=g=>cambiaArmi(g)&&g.arma!=='balestra';

// --- La raffica: le due pistole una dopo l'altra. Dopo tre secondi le canne scottano e fumano per uno
const RAFFICA_DOPO=230,RAFFICA_OGNI=110,RAFFICA_MS=3000,FREDDO_MS=1000,FORZA_RAFFICA=.7;
function colpoRaffica(g,fermo){ // chiamata da drawPlayerAndFire: vero quando parte un colpo
 const r=g.raffica??={giu:null,caldo:0,fuma:null,mano:1,colpo:-1e9};
 if(tap.KeyD&&!g.inScena&&cambiaArmi(g)){g.arma=conPistole(g)?'balestra':'pistole';g.armaDa=due;if(g.arco)g.arco.giu=g.arco.tesa=null;r.giu=null;suono('legno_incastro',.6);if(g.parte2)g.parte2.avvisaScudo=null}
 if(r.fuma!=null&&due-r.fuma>=FREDDO_MS){r.fuma=null;r.caldo=0;r.giu=due-RAFFICA_DOPO}
 if(!g.keys.KeyA||fermo||g.colpito&&due-g.colpito.da<COLPITO_MS||g.inScena&&!g.parte2?.cade||!conPistole(g)){r.giu=null;if(r.fuma==null)r.caldo=max(0,r.caldo-1000/40);return false}
 r.giu??=due;
 if(r.fuma!=null||due-r.giu<RAFFICA_DOPO)return false;
 r.caldo+=1000/60;
 if(r.caldo>=RAFFICA_MS){r.fuma=due;suono('vapore',.3);return false}
 if(due-r.colpo<RAFFICA_OGNI)return false;
 r.colpo=due;r.mano=1-r.mano;return true
}
const inRaffica=g=>g.raffica?.colpo===g.ultimoColpo&&g.ultimoColpo!=null; // l'ultimo colpo era della raffica
function colpoArmi(g){ // da dove parte il colpo appena sparato; null = la pistola di sempre
 const b=g.bocche;if(b?.da!==due)return null;
 const [x,y]=b.punti[inRaffica(g)?min(g.raffica.mano,b.punti.length-1):0];
 return{x:x+2*b.verso,y:y-2,verso:b.verso,forza:inRaffica(g)?FORZA_RAFFICA:1}
}

// --- Jonny con le armi nuove. Chiamata da disegnaJonny: vero se lo ha disegnato lei
function armiInMano(g,ctx,x,y,verso,base,i,colpo,spara,frusta){
 const p=g.planata,plana=g.costume&&p?.su&&due-p.fatto<40&&!frusta,r=g.raffica,fumo=r?.fuma!=null&&g.keys.KeyA&&!frusta,raf=spara&&inRaffica(g)||fumo;
 if(!plana&&!raf&&!(g.costume&&spara))return false;
 let serie,n=i,foglio;
 if(plana){
  const t=due-p.da;foglio=ANIM_PLANATA;serie=spara||fumo?raf?'plana_ala2':'plana_ala1':'plana';
  n=serie==='plana'?t<110?0:t<260?2:1:0;y+=Math.round(2*Math.sin(due/210))
 }else{
  const prima=base==='fermo'?'':(base==='scatto'?'corsa':base)+'_',mano=r?.mano,t=colpo;
  if(g.costume){foglio=ANIM_ALBATROS;serie=prima+(raf?'ala2':'ala1');if(spara&&t<70)x-=2*verso}
  else{foglio=ANIM_PISTOLE;serie=prima+'due'+(fumo||t>=95?'':(mano?'_l':'_v')+(t<48?0:1))}
  n=base==='fermo'?0:base==='salto'?min(i,4):i%12
 }
 const punti=(BOCCHE_P[serie]?.[n]??[]).map(([a,b])=>[x+34+verso*(a-34),y+b]);
 ctx.save();if(plana){const a=.05*Math.sin(due/420)*verso;ctx.translate(x+34,y+40);ctx.rotate(a);ctx.translate(-x-34,-y-40)}
 fotogramma(serie,n,ctx,x,y,verso,34,foglio);
 if(spara&&punti.length&&colpo<(raf?105:150)){const [a,b]=punti[raf?min(r.mano,punti.length-1):0];fotogramma('vampa',colpo<48?0:colpo<92?1:2,ctx,int(a)-34,int(b)-50,verso,34,ANIM_PISTOLE)}
 ctx.restore();
 if(fumo)for(const [a,b] of punti)for(let k=0;k<5;k++){const u=mod(due/760+k/5,1),l=4+int(6*u);ctx.globalAlpha=.75*(1-u);ctx.fillStyle=k%2?'#d8d4e4':'#a8a2bc';ctx.fillRect(int(a+verso*3+5*Math.sin(due/150+k*2)*u-l/2),int(b-4-34*u-l/2),l,l)}ctx.globalAlpha=1;
 if(punti.length)g.bocche={punti,verso,da:due};
 return true
}

// --- La planata: Salto tenuto in aria. Un colpo d'ali, poi le ali larghe finche' dura il fiato
const PLANA_MS=[1000,1000,1500,2000,2500],SCENDE_P=1.5;
const planaMs=g=>PLANA_MS[max(1,min(4,g.favoriP2?.length??1))];
function planaP2(g,q){ // chiamata da muoviJonnyQ mentre e' in aria: di quanto cambia l'altezza; null = cade come sempre
 const p=g.planata??={su:false,da:0,fatto:-1e9,resta:planaMs(g)};
 if(!g.keys.Space||g.jump_count>=0||g.inScena||g.arco?.tesa!=null||frustaOccupata(g)||p.resta<=0){p.su=false;return null}
 if(!p.su){p.su=true;p.da=due;colpoDAli(g)}
 p.fatto=due;p.resta-=1000/60;g.jump_count=-3;
 return due-p.da<150?0:-SCENDE_P
}
function colpoDAli(g){suono('fendente',.35);suono('ombra',.12);for(const l of[-1,1])schegge(g,g.jonny_x+34+l*30,g.jonny_y+44,3,['#ffffff','#e8e2f0','#5aa8ee'],2.2)}

// --- L'arma scelta: un riquadro sotto il ritratto, il primo della fila degli oggetti (borsaHud). Col pulsante a schermo la D non serve
const DITA_P2=matchMedia('(pointer:coarse)'),RIQUADRO_ARMA=[8,105,85,41]; // x, y, larghezza, altezza
const lampoArmi=g=>g.parte2?.avvisaScudo!=null&&conPistole(g)&&due-g.parte2.avvisaScudo<6000;
function tastinoP2(ctx,l,x,y,giu){ // il tasto piccolo: 19 punti
 const d=giu?2:0;ctx.fillStyle='#1a0d14';ctx.fillRect(x-10,y-10,20,22);ctx.fillStyle='#a8854a';ctx.fillRect(x-8,y+5,16,5);ctx.fillStyle=giu?'#ffe45c':'#fff3c8';ctx.fillRect(x-8,y-8+d,16,14);
 const s=scritta(l,1,'#4a2418','#4a2418','#fff3c8');ctx.drawImage(s,int(x-s.width/2)+1,int(y-1-s.height/2)+d)
}
function riquadroArma(g,c){ // chiamata da borsaHud
 const [x,y,w,h]=RIQUADRO_ARMA,t=due-(g.armaDa??-1e9),lampo=lampoArmi(g)&&Math.floor(due/160)%2,dita=DITA_P2.matches,X=x+(dita?w/2:33),Y=y+h/2;
 if(lampo){c.save();c.globalCompositeOperation='lighter';alone(c,x+w/2,Y,70,'255,220,90',.9);c.restore()}
 c.fillStyle='#1a0d14';c.fillRect(x,y,w,h);c.fillStyle=lampo||t<200?'#ffe45c':'#c98a2e';c.fillRect(x+2,y+2,w-4,h-4);c.fillStyle='#2a1620';c.fillRect(x+4,y+4,w-8,h-8);
 const u=min(1,t/240),pist=conPistole(g)===u>=.5; // con D il disegno si gira e diventa l'altra arma
 c.save();c.translate(int(X),int(Y));c.scale(max(.08,abs(Math.cos(u*Math.PI))),1);c.imageSmoothingEnabled=false;c.drawImage(disP2('armi'),pist?0:30,0,30,20,-26,-17,52,34);c.restore();
 if(!dita)tastinoP2(c,'D',x+w-16,int(Y),!!keys.KeyD||t<140)
}
let classiArmi='';
function mostraArmi(g){ // chiamata a ogni passo: le classi che accendono il pulsante D (screen.css)
 const c=(g&&cambiaArmi(g)?['due',conPistole(g)?'':'balestra',lampoArmi(g)?'scambia':'']:[]).concat(g?.parte2?.luce??[]).join(' ');
 if(c===classiArmi)return;
 classiArmi=c;for(const n of['due','balestra','scambia','luce-a','luce-s'])$('stage').classList.toggle(n,c.split(' ').includes(n));misure=null
}

// --- La fabbra: si compra e si riceve subito, in strada. Vicino a lei S paga; due martellate, un lampo, e la pistola e' in mano
const PREZZO_PISTOLA=40,MOSTRA_PISTOLA=1900,VOLO_PISTOLA=560; // prima la fa vedere in grande, poi gliela lancia
const BATTE_P=[1250,2050],LAMPO_P=2350,COLPO_M=800; // le due martellate, quando appare, quanto dura una martellata
const DICE_FABBRA={offre:'One pistol against an airship?\nForty gems and I forge you another.',fatto:'Deal! Two strikes,\nand she is yours.',poco:'Not enough gems, friend.\nHelp my people, then come back.',spara:'Two pistols!\nNow make some noise.'};
// Il revolver di perla (p2_revolver.py): nel foglio il piccolo, poi il grande. x,y = centro, canna verso destra se verso = 1
const REVOLVER_P={piccolo:[0,40,24],grande:[40,90,0]};
function revolverP2(ctx,x,y,k=2,a=0,verso=1,quale='piccolo'){
 const im=disP2('revolver'),[sx,w,h0]=REVOLVER_P[quale],h=h0||im.height;ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);ctx.scale(verso*k,k);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,sx,0,w,h,-w/2,-h/2,w,h);ctx.restore()
}
const fabbraP2=q=>q.gente.find(s=>s.n==='fabbra'),venderebbe=g=>!g.pistole2;
function vicinoFabbra(g,q){ // la fabbra, se ha qualcosa da vendere ed e' a portata di mano
 const s=q.tappa==='citta'&&q.fase==='gira'&&!q.passa&&!q.forgia&&venderebbe(g)?fabbraP2(q):null;
 return s&&abs(s.x-g.jonny_x-34-q.cam)<120&&q.alto<30?s:null
}
function salvaArmi(g){if(g.punto&&indicePunto(g.punto.id)>=indicePunto('p2_citta')){g.punto=fotografa(g,g.punto.id);salvaPartita(g.punto)}} // chi chiude o perde ritrova l'acquisto, anche se la ripresa era gia' piu' avanti (si torna in strada con le gemme dei tetti)
function fabbraVende(g,q,ctx){ // a ogni passo, davanti alla gente
 const s=fabbraP2(q);if(!s)return;
 const vicino=vicinoFabbra(g,q),sx=schermoC(q,s.x),jx=g.jonny_x+34,parla=q.frase&&q.parla===s,dice=(k,ms=3200)=>{q.parla=s;s.parlato=due;diceP2(q,DICE_FABBRA[k],ms,boccaC(q,s))};
 s.dice=[DICE_FABBRA[g.pistole2?'spara':'offre']];
 if(vicino&&tap.KeyS&&!g.is_jumping&&due-(q.pagaDa??-1e9)>500){
  q.pagaDa=due;
  if((g.gemme||0)<PREZZO_PISTOLA){suono('legno_no',.4);dice('poco');q.trema=due}
  else{
   g.gemme-=PREZZO_PISTOLA;g.gemmaDa=due;q.forgia={da:due,colpi:0};q.insegna='SOLD';for(let i=0;i<8;i++)q.voli.push({da:due+i*70,x0:jx+q.cam,x1:s.x});
   s.ferro=due+BATTE_P[0]-.632*COLPO_M;g.inScena=true;clearKeys();suono('gemma',.5);dice('fatto');salvaArmi(g) // chi chiude adesso la ritrova gia' comprata
  }
 }
 const f=q.forgia;
 if(f){
  const t=due-f.da,m=t-LAMPO_P,u=(m-MOSTRA_PISTOLA)/VOLO_PISTOLA;
  if(f.colpi<2&&t>=BATTE_P[f.colpi]){const x=sx+s.casa*44,y=TERRA_P2-66,k=++f.colpi;s.scintille=due;suono('metallo',.35+.2*k);suono('golem_colpito',.2);scuoti(g,3+3*k,200);schegge(g,x,y,14+12*k,['#ffffff','#ffe45c','#ff9a2a','#ff5a2a'],4+k)}
  if(t>400&&t<LAMPO_P+200){const l=.18+.3*f.colpi/2;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,sx+s.casa*44,TERRA_P2-66,34+22*f.colpi+4*Math.sin(due/50),'255,190,80',l);ctx.restore()}
  if(u>=1){
   q.forgia=null;s.ferro=null;g.inScena=false;Object.assign(g,{pistole2:true,arma:'pistole',armaDa:due});g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();suono('soldato_ricarica',.7);scuoti(g,3,200);schegge(g,jx,g.jonny_y+44,22,['#ffffff','#ffe45c','#c8d0e8'],4);salvaArmi(g);q.frase=null
  }else if(m>0){
   const v=max(0,u),e=dolce(v),X=max(300,min(500,(sx+jx)/2)),Y=190+4*Math.sin(due/300),x=tra(X,jx,e),y=tra(Y,g.jonny_y+44,e),z=min(1,m/200),k=tra(2.6*(z<1?z*1.18:1+.18*max(0,1-(m-200)/160)),.5,e);
   if(!f.vista){f.vista=true;q.frase=null;suono('sole',.6);schegge(g,X,Y,26,['#ffffff','#ffe45c','#fff3d8'],6)}
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(x,y);ctx.save();ctx.rotate(due/2600);for(let i=0;i<10;i++){ctx.rotate(Math.PI/5);ctx.fillStyle='rgba(255,226,130,'+.13*z*(1-v)+')';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(210,-24);ctx.lineTo(210,24);ctx.fill()}ctx.restore();alone(ctx,0,0,tra(170,54,e)*z,'255,220,130',.75);ctx.restore();
   revolverP2(ctx,x,y,k,v*6.283,1,'grande');
   if(!v)for(let i=0;i<4;i++){const l=Math.sin(due/150+i*1.7);if(l>.1)stella(ctx,int(x+[-86,-18,58,104][i]),int(y+[30,-34,-40,-14][i]),int(12*l))}
   if(m<240){ctx.fillStyle='rgba(255,252,238,'+.8*(1-m/240)+')';ctx.fillRect(0,0,800,600)}
  }
 }
 q.voli=q.voli.filter(f=>{const u=(due-f.da)/420;if(u<0)return true;if(u>=1){suono('gemma',.2);return false}gemmaP2(ctx,tra(f.x0,f.x1,u)-q.cam,TERRA_P2-60-70*Math.sin(u*Math.PI),.9);return true});
 if(!venderebbe(g)||q.fase!=='gira'||q.passa||q.forgia)return;
 if(!vicino){ // sopra la testa: che cosa vende
  if(parla)return;const X=int(sx),Y=int(TERRA_P2-disP2('fabbra').height-34+1.5*Math.sin(due/420));
  ctx.fillStyle='#1a0d14';ctx.fillRect(X-5,Y+17,10,4);ctx.fillRect(X-3,Y+21,6,3);cornice(ctx,X-50,Y-42,100,60);ctx.fillStyle='#8a5a1e';ctx.fillRect(X-3,Y+17,6,2);revolverP2(ctx,X,Y-12);return
 }
 // da vicino: la pistola, il prezzo e il tasto, sotto alle sue parole
 const t=due-(q.trema??-1e9),X=int(min(538,max(sx+66,jx+42))+(t<300?4*Math.sin(t/16):0)),Y=TERRA_P2-119,basta=(g.gemme||0)>=PREZZO_PISTOLA,w=scritta('X'+PREZZO_PISTOLA,2,basta?'#ffffff':'#ffb0a0',basta?'#7dffa0':'#ef3524');
 cornice(ctx,X,Y,198,62);ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X+52,Y+31,48+4*Math.sin(due/240),'255,214,90',.5);ctx.restore();
 revolverP2(ctx,X+52,Y+32+Math.round(1.5*Math.sin(due/170)));gemmaP2(ctx,X+124,Y+31,1.15);ctx.drawImage(w,X+140,Y+22);tastoLettera(ctx,'S',X+230,Y+31,!!keys.KeyS)
}

// --- Il dono dell'anziana, dopo le lanterne: le piume girano attorno a Jonny, un lampo, ed e' vestito
const DONO_C=13100,VESTE_C=DONO_C+6600,SECONDA_C=DONO_C+10900;
function piumaP2(ctx,x,y,a,l,k=0){ctx.save();ctx.translate(int(x),int(y));ctx.rotate(a);for(const [m,t] of[[2,'#2a1a3a'],[0,k%3?'#f6f1fa':'#5aa8ee']]){ctx.fillStyle=t;ctx.fillRect(-l/2-m,-2-m,l+2*m,5+2*m);ctx.fillRect(-l/2+3-m,-4-m,l*.6+2*m,9+2*m)}ctx.fillStyle=k%3?'#b9aecb':'#2c6cc0';ctx.fillRect(-l/2,0,l,1);ctx.restore()}
function donoP2(g,q,ctx,una,t){ // chiamata da salutoC; Invio manda avanti
 if(t<DONO_C-300)return;
 const a=q.gente.find(s=>s.n==='anziana'),x=g.jonny_x+34,y=g.jonny_y+48;
 if(t>DONO_C&&t<SCENETTA_C-500){chiamaEnter=due;if(tap.Enter&&t>DONO_C+300){const poi=[VESTE_C,SECONDA_C,SCENETTA_C-460].find(v=>v>t+60);if(poi){q.da-=poi-t;q.frase=null}}}
 if(una('dono',t>DONO_C))diceP2(q,'The first rider wore these feathers.\nTonight they are yours, child.',VESTE_C-DONO_C+1200,boccaC(q,a));
 if(una('gira',t>VESTE_C-2600))suono('raggio',.25);
 const u=(t-VESTE_C+2600)/2600;
 if(u>0&&u<1.25){ // un vortice di piume che si stringe
  const r=tra(170,26,dolce(min(1,u))),v=u>1?1-(u-1)*4:1;ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,70+60*min(1,u),'190,220,255',.55*min(1,u)*v);ctx.restore();
  ctx.globalAlpha=max(0,min(1,u*3))*v;for(let i=0;i<18;i++){const f=i*.349+u*u*9,h=62*Math.sin(i*2.4+u*5);piumaP2(ctx,x+r*Math.cos(f)*1.15,y+h*(1.1-min(1,u)*.5)+r*.3*Math.sin(f),f+1.6,18,i)}ctx.globalAlpha=1
 }
 if(una('veste',t>VESTE_C)){g.costume=true;g.costumeDa=due;suono('sole',.7);suono('vittoria',.3);scuoti(g,5,300);schegge(g,x,y,40,['#ffffff','#e8e2f0','#5aa8ee','#ffd84a'],6.5)}
 if(una('seconda',t>SECONDA_C))diceP2(q,'Every favor is a feather.\nThe more you helped,\nthe farther you glide.',SCENETTA_C-SECONDA_C-600,boccaC(q,a))
}
function lampoCostume(g,ctx){const t=due-(g.costumeDa??-1e9);if(t<420){ctx.fillStyle='rgba(255,255,255,'+.9*(1-t/420)+')';ctx.fillRect(0,0,800,600)}}

// --- Il primo colpo del dirigibile rompe il balcone: Jonny precipita verso la strada in fiamme e impara a planare
function balconeRotto(g,q,ctx,t){ // t = da quando si spezza
 const x=q.bucoX??=g.jonny_x+34+q.cam,X=x-q.cam,y=TERRA_P2-6,l=min(1,t/120);
 if(volta(q,'spezza',true)){suono('legno_spezza',.8);suono('masso',.6);scuoti(g,14,900);schegge(g,X,y,46,['#8a5a32','#5a3018','#c08a4c','#ffffff','#ff9a2a'],7)}
 const s=ctx.createLinearGradient(0,y,0,600);s.addColorStop(0,'#2a1440');s.addColorStop(1,'#a8485a');ctx.fillStyle=s;ctx.beginPath();ctx.moveTo(X-96*l,y);
 for(let i=0;i<=12;i++)ctx.lineTo(X+(-96+16*i)*l,y+(i%2?9:-3));for(let i=12;i>=0;i--)ctx.lineTo(X+(-70+12*i+14*(i%2))*l,602);ctx.fill();
 ctx.fillStyle='#1c0e20';for(let i=0;i<12;i++)ctx.fillRect(int(X+(-94+16*i)*l),y+(i%2?6:-4),7,16+9*caso(i+3));
 for(let i=0;i<11;i++){const u=t/1000,dx=(caso(i)-.5)*300*u,dy=-(120+170*caso(i+5))*u+560*u*u;ctx.save();ctx.translate(int(X+(i-5)*14+dx),int(y+dy));ctx.rotate((caso(i+9)-.5)*t*.02);ctx.fillStyle='#26122c';ctx.fillRect(-20,-6,40,12);ctx.fillStyle=i%2?'#8a5a32':'#6b4326';ctx.fillRect(-18,-4,36,8);ctx.restore()}
 if(volta(q,'precipita',t>140)){q.abisso=true;q.sopra=null;g.is_jumping=true;g.jump_count=-1;suono('jonny_caduta',.5)}
}
const ALTO_CADE=2150,Y_CADE=210,LENTO_DA=1250,LENTO_MS=5000; // da dove cade; dove sta sullo schermo; quando il tempo rallenta e per quanto, al massimo
function cieloCade(ctx,q,h,off,jy){ // il cielo della sera scorre verso l'alto, poi sale la strada
 const s=ctx.createLinearGradient(0,0,0,600);s.addColorStop(0,'#1c1040');s.addColorStop(.6,'#54245c');s.addColorStop(1,'#9c4452');ctx.fillStyle=s;ctx.fillRect(0,0,800,600);
 if(off<620){ctx.save();ctx.translate(0,off);sfondoStradaA(ctx,q);ctx.restore()}
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,400,640+min(260,off*.25),420,'255,110,50',.42);ctx.restore();
 for(let i=0;i<15;i++){const k=.7+.75*caso(i+4),alt=560+i*150,y=jy+47+(h-alt)*(.75+.5*caso(i+8)),n=nuvolaTramonto(i%3);if(y<-240||y>700)continue;ctx.globalAlpha=.55+.35*caso(i+2);ctx.drawImage(n,int(-140+900*caso(i+17)-n.width*k/3),int(y),int(n.width*k),int(n.height*k))}
 if(off>0&&off<760)for(let i=0;i<6;i++){const n=nuvolaTramonto(i%3);ctx.globalAlpha=.95;ctx.drawImage(n,int(-190+165*i),int(off-88+26*(i%2)),int(n.width*1.7),int(n.height*1.7))} // l'orlo della strada resta fra le nuvole
 ctx.globalAlpha=1
}
function* cadutaA(g,q){
 const ctx=g.screen.ctx,una=(k,o)=>volta(q,k,o),s={h:ALTO_CADE,v:10,stato:'giu',da:due,mano:false};
 const gemme=Array.from({length:16},(_,i)=>({alt:1500-i*78,x:560+150*Math.sin(i*.52),presa:false})),tiene=()=>!!(keys.Space||tap.Space);
 Object.assign(g,{costume:true,inScena:true,jonny_x:470,is_jumping:true,jump_count:-9,planata:{su:false,da:0,fatto:-1e9,resta:1e9}});clearKeys();q.cade=true;q.fatti={};
 while(s.h>0){
  const t=due-s.da;pygame.event.get();
  g.keys=s.stato==='giu'?{}:{ArrowLeft:keys.ArrowLeft||tap.ArrowLeft,ArrowRight:keys.ArrowRight||tap.ArrowRight,KeyA:keys.KeyA||tap.KeyA,Space:tiene()};
  if(s.stato==='giu'){if(t>LENTO_DA){s.stato='lento';s.da=due;suono('ombra',.4)}}
  else if(s.stato==='lento'){
   s.v=tra(s.v,.8,.12);
   if(t>350&&tiene()||t>LENTO_MS){s.stato='plana';s.da=due;s.mano=tiene();s.sola=!s.mano;scuoti(g,4,220);schegge(g,g.jonny_x+34,g.jonny_y+44,20,['#ffffff','#e8e2f0','#5aa8ee'],4.5);suono('sole',.35)}
  }
  let ali=false;
  if(s.stato==='plana'){
   if(s.sola&&tiene())s.sola=false; // chi non ha premuto plana lo stesso, finche' non prende lui il comando
   ali=s.sola||tiene();s.v=tra(s.v,ali?3.2:9.5,ali?.14:.05);
   const p=g.planata;if(ali&&!p.su){p.da=due;colpoDAli(g)}p.su=ali;p.fatto=due
  }
  if(s.stato!=='giu')g.jonny_x+=(g.keys.ArrowRight?1:0)*g.velocity-(g.keys.ArrowLeft?1:0)*g.velocity;
  const basso=1-fascia01(s.h,300,900);g.jonny_x=max(tra(40,410,basso),min(728,g.jonny_x));
  s.h=max(0,s.h-s.v);
  const off=max(0,s.h-(TERRA_P2-PIEDI-Y_CADE)),jy=TERRA_P2-PIEDI-s.h+off;g.jonny_y=jy;q.alto=s.h;
  advanceBullets(g);cieloCade(ctx,q,s.h,off,jy);
  if(off<560){ctx.save();ctx.translate(0,off);for(const p of q.gente){ctx.save();ctx.translate(int(1.6*Math.sin(due/28+p.seme)),0);disegnaAbitante(ctx,q,p);ctx.restore()}ctx.restore()}
  const su=ALTO_CADE-s.h;if(su<900){Object.assign(q.nave,{x:tra(300,360,su/900),y:40-su*.5,k:2.2});disegnaNaveP2(ctx,q.nave)}
  if(su<700)for(let i=0;i<9;i++){const u=su/700;ctx.save();ctx.translate(int(300+44*i+(caso(i)-.5)*260*u),int(jy-40+(caso(i+6)-.6)*520*u));ctx.rotate(due/(110+60*caso(i))+i);ctx.fillStyle='#26122c';ctx.fillRect(-19,-6,38,12);ctx.fillStyle=i%2?'#8a5a32':'#6b4326';ctx.fillRect(-17,-4,34,8);ctx.restore()} // le assi del balcone cadono con lui
  for(const p of gemme){
   if(p.presa)continue;const y=jy+47+(s.h-p.alt);if(y<-20||y>630)continue;
   if(abs(p.x-g.jonny_x-34)<54&&abs(y-jy-47)<58){p.presa=true;g.gemme=(g.gemme||0)+1;g.gemmaDa=due;suono('gemma',.4);schegge(g,p.x,y,6,VERDI_P2,2.4);continue}
   ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,p.x,y,24,'90,255,140',.4);ctx.restore();gemmaP2(ctx,p.x,y,1)
  }
  if(s.v>2.5){ctx.fillStyle='#ffffff';for(let i=0;i<20;i++){const l=16+s.v*7*caso(i+3),y=640-mod(due*(.35+s.v*.07)*(.7+.6*caso(i))+caso(i+9)*900,760);ctx.globalAlpha=min(.5,s.v*.045);ctx.fillRect(int(800*caso(i+21)),int(y),2,int(l))}ctx.globalAlpha=1} // il vento
  const gira=s.stato==='giu'?t*.0062:s.stato==='lento'?LENTO_DA*.0062+t*.0004:0;s.a=s.stato==='plana'?tra(s.a>Math.PI?s.a-6.283:s.a,0,.25):gira;
  ctx.save();ctx.translate(g.jonny_x+34,jy+47);ctx.rotate(s.a);ctx.translate(-g.jonny_x-34,-jy-47);drawPlayerAndFire(g);ctx.restore();
  disegnaSchegge(g);faville(ctx,26,q.cam);
  if(s.stato!=='plana'&&(s.stato!=='giu'||t>150)){ // l'anziana grida da lassu'
   parla('JONNY!\nOPEN YOUR WINGS!');const u=s.stato==='giu'?min(1,(t-150)/160):1;
   for(const [i,r] of['JONNY!','OPEN YOUR WINGS!'].entries()){const w=scritta(r,i?3:4,'#ffffff','#9ad0ff');ctx.globalAlpha=u;ctx.drawImage(w,int(400-w.width/2+2*Math.sin(due/34+i)),i?124:84)}ctx.globalAlpha=1
  }
  if(s.stato==='lento'){
   const u=min(1,t/300);ctx.fillStyle='rgba(16,6,36,'+.42*u+')';ctx.fillRect(0,0,800,600);ctx.save();ctx.translate(g.jonny_x+34,jy+47);ctx.rotate(s.a);ctx.translate(-g.jonny_x-34,-jy-47);disegnaJonny(g,g.jonny_x,jy);ctx.restore();
   const w=scritta('HOLD JUMP TO GLIDE',4,'#ffffff','#ffd84a'),k=1+.04*Math.sin(due/120);ctx.save();ctx.translate(400,430);ctx.scale(k*u,k*u);ctx.fillStyle='rgba(14,6,26,.8)';ctx.fillRect(-w.width/2-22,-14,w.width+44,w.height+28);ctx.fillStyle='#c98a2e';ctx.fillRect(-w.width/2-22,-14,w.width+44,3);ctx.fillRect(-w.width/2-22,w.height+11,w.width+44,3);ctx.drawImage(w,int(-w.width/2),0);ctx.restore()
  }else if(s.stato==='plana'&&!ali&&s.h>300)consiglio(g,'HOLD JUMP TO GLIDE');
  else if(s.stato==='plana'&&due-s.da<2600)consiglio(g,'STEER WITH THE ARROWS');
  disegnaHud(g);applicaScossa(g);
  const b=1-fascia01(due-q.entrato,0,350);if(b>0){ctx.fillStyle='rgba(255,214,150,'+b+')';ctx.fillRect(0,0,800,600)}
  yield 1000/60
 }
 q.cade=false;Object.assign(q,{alto:0,da:due,entrato:-1e9,fatti:{},frase:null});Object.assign(q.nave,{x:1100,y:40,k:1.5});
 Object.assign(g,{inScena:false,is_jumping:false,jump_count:15,planata:null,jonny_y:TERRA_P2-PIEDI});suono('golem_passo',.4);scuoti(g,4,200);clearKeys()
}
