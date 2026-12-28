'use strict';
// ---- I baratti al villaggio Maya, fra il Golem e Jana -------------------------------------------
// Niente menu e niente pause: vicino a chi baratta compare l'oggetto col prezzo, S per accettare. Tutto facoltativo.
// g.baratti = scambi fatti; g.fiasca = ancora piena; g.colpiFucile = colpi rimasti; g.polvereSole = vita massima piu' alta.
// Stato e tesori presi nei tratti fra le scene vanno nei checkpoint (ripresa.js).
const PEZZI_BARATTI={pane:[0,0,42,42],fiasca:[44,0,41,48],polvere:[87,0,46,42],fucile:[135,0,90,20],fiasca_p:[227,0,23,27],fucile_p:[252,0,54,13],colpo_p:[308,0,6,21],polvere_i:[316,0,28,26],fucile_i:[346,0,46,11]};
const COLPI_FUCILE=10,CADENZA_FUCILE=420,VITA_SOLE=150,VITA_FIASCA=50,PANE_BARATTI='You beat the stone giant!\nHere, eat. Mama made it.';
const BARATTI={ // chi, che cosa da', prezzo, che cosa dice
 vasaio:{da:'fiasca',prezzo:['tesori',4],offre:'Good clay, strong medicine.\nFour treasures.',fatto:"Keep it close.\nIt'll save you once.",poco:'Not enough, friend.\nLook around the village.'},
 anziano:{da:'polvere',prezzo:['tesori',4],offre:'Dust of the sun.\nIt makes a heart burn longer.\nFour treasures.',fatto:'Carry the light, young one.',poco:'Not enough, young one.\nThe village hides more.'},
 macina:{da:'fucile',prezzo:['gemme',3],offre:"The red coats ran. They left this.\nThree gems, and it's yours.",fatto:"Hmm, ten shots.\nMake 'em count."}
};
const vitaPiena=g=>g.polvereSole?VITA_SOLE:100;
const forzaColpo=(b,k=3)=>b.fucile?k:b.forza??1; // quanti colpi di pistola vale
const presi=l=>(l??[]).filter(t=>t.collected).length;
const tesoriPassaggi=g=>Object.fromEntries(Object.entries(PASSAGGI).filter(([,P])=>P.tesori).map(([da,P])=>[da,P.tesori.map((_,i)=>(g.passaggi?.[da]?.tesori[i].preso??g.passaggiPresi?.[da]?.[i])?1:0)]));
function borsaBaratti(g){ // quello che Jonny ha trovato, meno quello che ha gia' dato
 const b=g.baratti??{},spesi=k=>Object.values(BARATTI).reduce((n,o)=>n+(o.prezzo[0]===k&&b[o.da]?o.prezzo[1]:0),0);
 return{tesori:max(0,presi(g.treasures)+presi(g.treasures2)+Object.values(tesoriPassaggi(g)).flat().filter(Boolean).length-spesi('tesori')),gemme:max(0,presi(g.treasures1)-spesi('gemme'))}
}
function pezzoBaratto(ctx,nome,x,y,k=1,a=0,verso=1){ // x,y = centro
 const [sx,sy,w,h]=PEZZI_BARATTI[nome];ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.scale(verso*k,k);if(a)ctx.rotate(a);ctx.drawImage(images['baratti.png'].img,sx,sy,w,h,-int(w/2),-int(h/2),w,h);ctx.restore()
}
function moneta(g,ctx,tipo,x,y,l){ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage((tipo==='gemme'?g.tesoro1_image:g.treasure_image).img,int(x-l/2),int(y-l/2),l,l);ctx.restore()}

// --- Il villaggio, un fotogramma. X = dove sta sullo schermo; chiamate da passaggi.js
const statoVillaggio=(g,s)=>s.villa??={bimba:{x:470,stato:g.baratti?.pane?'saluta':'aspetta',da:due,verso:-1},detto:{},voce:null,voli:[]};
function barattoVicino(g,s){ // chi ha ancora qualcosa da dare, a portata di mano
 if(!PASSAGGI[g.current_background]?.villaggio)return null;
 const x=g.jonny_x+34+s.cam-800;let meglio=null;
 for(const [n,X] of GENTE_VILLAGGIO){const o=BARATTI[n];if(o&&!g.baratti?.[o.da]&&abs(X-x)<74&&(!meglio||abs(X-x)<abs(meglio.X-x)))meglio={n,X,o}}
 return meglio
}
function barattoConS(g,s){ // vero se S serve a questo: niente frusta
 const b=barattoVicino(g,s);if(!b)return false;
 if(tap.KeyS&&!g.is_jumping)scambia(g,s,b);
 return true
}
function diceVilla(v,chi,testo,forte){if(forte||!v.voce)v.voce={chi,testo,da:due,ms:max(1800+testo.length*38,durataVoce(testo))}}
function scambia(g,s,{n,X,o}){
 const v=statoVillaggio(g,s),[tipo,quanti]=o.prezzo;
 if(v.preso&&due-v.preso<400)return;
 v.preso=due;
 if(borsaBaratti(g)[tipo]<quanti){v.no=due;suono('legno_no',.4);if(o.poco)diceVilla(v,n,o.poco,true);return}
 (g.baratti??={})[o.da]=true;
 for(let i=0;i<quanti;i++)v.voli.push({tipo,da:due+i*90,ms:420,x0:g.jonny_x+34+s.cam-800,y0:430,x1:X,y1:430});
 v.voli.push({cosa:o.da,da:due+quanti*90+260,ms:560,x0:X,y0:330});
 diceVilla(v,n,o.fatto,true);suono('gemma',.5)
}
function riceve(g,cosa){ // l'oggetto arriva in mano a Jonny
 g.jonny_treasure_sound.stop();g.jonny_treasure_sound.play();schegge(g,g.jonny_x+34,g.jonny_y+36,18,['#ffffff','#ffe45c','#ffb21f'],3.6);
 if(cosa==='pane'){g.cresceVita=due;suono('vittoria',.3)}
 else if(cosa==='fucile'){g.colpiFucile=COLPI_FUCILE;suono('soldato_ricarica',.6)}
 else if(cosa==='fiasca')g.fiasca=true;
 else{g.polvereSole=true;g.cresceVita=due;suono('sole',.6);scuoti(g,3,300)}
 if(cosa!=='pane')g.avvisoBorsa={cosa,da:due};
 if(g.punto&&puntoOra(g)===g.punto.id){g.punto=fotografa(g,g.punto.id);salvaPartita(g.punto)} // chi chiude qui ritrova gli scambi fatti
}
function cresceLaVita(g){ // il pane e la polvere riempiono la barra un po' per volta
 if(g.cresceVita==null)return;
 if(g.life<=0||g.life>=vitaPiena(g)){g.cresceVita=null;return}
 g.life=min(vitaPiena(g),g.life+1.6);g.vita=g.life;
 if(Math.floor((due-g.cresceVita)/90)!==g.cresceN){g.cresceN=Math.floor((due-g.cresceVita)/90);schegge(g,g.jonny_x+34+random.uniform(-20,20),g.jonny_y+80,1,g.polvereSole?['#ffe45c','#fffbe0']:['#c9ff6b','#5fd12f'],1.4)}
}
function muoviBimba(g,v,X){ // corre incontro a Jonny col pane, poi resta a salutare
 const b=v.bimba,d=g.jonny_x+34-X;
 if(b.stato==='aspetta'&&d>-430){b.stato='corre';b.da=due}
 if(b.stato==='corre'){
  if(abs(d)>58){b.verso=d<0?-1:1;b.x+=b.verso*4.4}
  else{(g.baratti??={}).pane=true;b.stato='da';b.da=due;v.voli.push({cosa:'pane',da:due+500,ms:520,x0:b.x,y0:400});diceVilla(v,'bimba',PANE_BARATTI,true);suono('gemma',.4)}
 }else if(abs(d)<260)b.verso=d<0?-1:1
}
function baratti(g,s,ctx){ // davanti alla gente: cartelli, monete che volano, parole
 const v=statoVillaggio(g,s),o=800-s.cam,vicino=barattoVicino(g,s);
 muoviBimba(g,v,v.bimba.x+o);cresceLaVita(g);
 if(vicino&&!v.detto[vicino.n]&&!v.voce){v.detto[vicino.n]=true;diceVilla(v,vicino.n,vicino.o.offre)}
 for(const [n,x] of GENTE_VILLAGGIO){
  const b=BARATTI[n];if(!b||x+o<-90||x+o>890)continue;
  const fatto=!!g.baratti?.[b.da],lontano=abs(g.jonny_x+34-x-o)>150;
  if(fatto||lontano){if(v.voce?.chi!==n)iconaBaratto(ctx,b,x+o-4,n==='macina'?362:352,fatto);continue} // il cartello col prezzo solo da vicino
  cartelloBaratto(g,ctx,b,x+o,vicino?.n===n,vicino?.n===n&&v.no&&due-v.no<360?Math.round(5*Math.sin((due-v.no)/22)):0)
 }
 v.voli=v.voli.filter(f=>{
  const t=due-f.da,u=t/f.ms;if(t<0)return true;
  const x1=f.x1??g.jonny_x+34-o,y1=f.y1??g.jonny_y+40;
  if(u>=1){if(f.cosa)riceve(g,f.cosa);else suono('gemma',.25);return false}
  const x=tra(f.x0,x1,dolce(u))+o,y=tra(f.y0,y1,u)-90*4*u*(1-u)*.6;
  if(f.cosa)pezzoBaratto(ctx,f.cosa,x,y,1,.5*Math.sin(u*Math.PI));else moneta(g,ctx,f.tipo,x,y,24);
  return true
 });
 v.zona=vicino
}
function chiudeVillaggio(g,s){ // lasciando il villaggio di corsa arriva tutto lo stesso
 const v=s.villa;if(!v)return;
 for(const f of v.voli.splice(0))if(f.cosa)riceve(g,f.cosa);
 if(g.cresceVita!=null){g.cresceVita=null;g.life=g.vita=vitaPiena(g)}
}
function paroleVilla(g,s,ctx){ // sopra a tutto
 const v=s.villa,f=v?.voce;if(!f)return;
 const t=due-f.da,x=(f.chi==='bimba'?v.bimba.x:GENTE_VILLAGGIO.find(p=>p[0]===f.chi)[1])+800-s.cam;
 if(t>f.ms||x<-160||x>960){v.voce=null;return}
 const righe=f.testo.split('\n').length;nuvoletta(ctx,f.testo,max(190,min(610,x-20)),236-righe*24,t/26,[max(30,min(770,x-6)),f.chi==='macina'?392:382])
}
const ICONE_BARATTI={fiasca:'fiasca_p',polvere:'polvere_i',fucile:'fucile_i'};
function iconaBaratto(ctx,b,x,y,fatto){ // sopra la testa: che cosa vende, o che cosa ha gia' venduto (con la spunta)
 const nome=ICONE_BARATTI[b.da],l=PEZZI_BARATTI[nome][2]+14,X=int(x),Y=int(y+1.5*Math.sin(due/420+x*.01));
 ctx.fillStyle='#1a0d14';ctx.fillRect(X-5,Y+17,10,4);ctx.fillRect(X-3,Y+21,6,3);
 cornice(ctx,X-int(l/2),Y-18,l,36);ctx.fillStyle='#8a5a1e';ctx.fillRect(X-3,Y+17,6,2);
 pezzoBaratto(ctx,nome,X,Y);
 if(fatto){const sx=X+int(l/2)-5,sy=Y+12;for(const [t,d] of[['#1a0d14',1],['#7fe06a',0]]){ctx.fillStyle=t;for(const [i,j] of[[-3,0],[-2,1],[-1,2],[0,1],[1,0],[2,-1],[3,-2],[4,-3]])ctx.fillRect(sx+i*2-d*2,sy+j*2-d*2,2+d*4,4+d*4)}}
}
function cartelloBaratto(g,ctx,b,x,qui,trema){ // tavoletta appesa accanto a chi baratta: l'oggetto, il prezzo e, da vicino, il tasto
 const [tipo,quanti]=b.prezzo,[,,w]=PEZZI_BARATTI[b.da],l=max(74,w+16),X=int(x+30+l/2+trema),Y=300+Math.round(2*Math.sin(due/420+x*.01));
 if(!qui)ctx.globalAlpha=.9;
 cornice(ctx,X-int(l/2),Y,l,80);
 ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X,Y+28,34+3*Math.sin(due/240),'255,214,90',qui?.5:.28);ctx.restore();
 pezzoBaratto(ctx,b.da,X,Y+27+(qui?Math.round(2*Math.sin(due/170)):0));
 const s=scritta('X'+quanti,2,borsaBaratti(g)[tipo]>=quanti?'#ffffff':'#ffb0a0',borsaBaratti(g)[tipo]>=quanti?'#ffd84a':'#ef3524');
 moneta(g,ctx,tipo,X-14,Y+66,22);ctx.drawImage(s,X+1,Y+57);ctx.globalAlpha=1;
 if(qui)tastoLettera(ctx,'S',X,Y+112,!!keys.KeyS)
}

// --- La fila sotto la barra della vita: tesori e gemme nel villaggio, fucile e fiasca finche' ci sono
const fucileInSpalla=g=>g.colpiFucile>0&&!g.pistole2&&!g.costume; // con le armi della parte 2 resta da parte
const conRiquadro=g=>!!g.pistole2&&cambiaArmi(g); // l'arma scelta, nella parte 2 (parte2_armi.js)
const borsaPiena=g=>!!(fucileInSpalla(g)||g.fiasca||g.passaggio&&PASSAGGI[g.current_background]?.villaggio&&g.passaggio.cam>330),borsaVisibile=g=>borsaPiena(g)||conRiquadro(g);
function borsaHud(g,c){
 const armi=conRiquadro(g);if(armi)riquadroArma(g,c);
 if(!borsaPiena(g))return;
 if(armi){c.save();c.translate(82,20)} // gli oggetti si spostano a destra
 const pezzi=[],a=g.avvisoBorsa,salta=n=>a?.cosa===n&&due-a.da<500?-Math.round(7*Math.sin((due-a.da)/500*Math.PI)):0;
 if(g.passaggio&&PASSAGGI[g.current_background]?.villaggio){const b=borsaBaratti(g);for(const t of['tesori','gemme']){const s=scritta('X'+b[t],2);pezzi.push([28+s.width,x=>{moneta(g,c,t,x+13,106,24);c.drawImage(s,x+28,97)}])}}
 if(fucileInSpalla(g)){const s=scritta('X'+g.colpiFucile,2,g.colpiFucile>3?'#fff3b0':'#ffb0a0',g.colpiFucile>3?'#f2a51f':'#ef3524');pezzi.push([60+s.width,x=>{pezzoBaratto(c,'fucile_p',x+29,106+salta('fucile'));c.drawImage(s,x+60,97)}])}
 if(g.fiasca)pezzi.push([27,x=>pezzoBaratto(c,'fiasca_p',x+15,105+salta('fiasca'))]);
 const aria=14; // fra un oggetto e l'altro, anche coi numeri a due cifre
 let x=20;const l=pezzi.reduce((n,p)=>n+p[0]+aria,0)-aria+12;cornice(c,x-4,90,l,32);
 for(const [w,f] of pezzi){f(x);x+=w+aria}
 if(armi)c.restore()
}

// --- Il fucile dei soldati: prende il posto della pistola finche' ha colpi, poi Jonny lo butta
const haFucile=g=>fucileInSpalla(g)&&g.current_background!==2&&!(g.current_background>=18&&g.current_background<=22);
function sparaFucile(g,shot){ // da drawPlayerAndFire
 shot.fucile=true;shot.x+=shot.verso*(g.is_jumping?16:10);shot.y+=5;g.colpiFucile--;g.nextShot=due+CADENZA_FUCILE;
 suono('soldato_sparo',.62);scuoti(g,3.5,130);schegge(g,shot.x,shot.y,7,LAMPO,3.2);
 if(!g.colpiFucile)g.fucileVia={da:due+430}
}
const TEMPI_FUCILE=[60,140,210,320]; // vampa, rinculo, torna giu', otturatore; poi resta in mira
function fucileInMano(g,ctx,x,y,verso,base,i){ // da disegnaJonny: vero se lo ha disegnato lei
 const t=due-(g.colpoFucile??-1e9);if(t>=700||t<0||g.colpoFucile!==g.ultimoColpo||g.fucileVia&&due>=g.fucileVia.da)return false;
 const n=passo(TEMPI_FUCILE,t),serie=(base==='fermo'?'':base==='salto'?'salto_':'corsa_')+'fucile'+n,k=base==='fermo'?0:base==='salto'?min(i,4):i%12;
 fotogramma(serie,k,ctx,x,y,verso);
 const [bx,by]=MANI[serie][k],X=x+34+verso*(bx-34),Y=y+by;
 if(n===0){
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,X+verso*8,Y,34,'255,190,70',.9);ctx.restore();
  for(const [tinta,q] of[['#ff8a2a',1],['#ffe45c',.72],['#fffbe0',.45]]){ctx.fillStyle=tinta;for(let j=0;j<5;j++){const a=(j-2)*.5,l=[11,14,26,14,11][j]*q;for(let r=0;r<l;r+=2)ctx.fillRect(int(X+verso*Math.cos(a)*r)-2,int(Y+Math.sin(a)*r)-2,4,4)}}
 }else if(n<3)for(let j=0;j<3;j++){ctx.globalAlpha=.55*(1-t/210);ctx.fillStyle='#e8e6ea';ctx.fillRect(int(X+verso*(4+j*6)),int(Y-3-t/22-j*3),6-j,6-j)} // fumo
 ctx.globalAlpha=1;
 if(n===3&&g.bossolo!==g.colpoFucile){g.bossolo=g.colpoFucile;schegge(g,x+34+verso*14,Y-2,2,['#ffd84a','#c98a2a'],3.4)}
 return true
}
function fucileBrutto(g,ctx){ // scarico: vola via girando
 const f=g.fucileVia;if(!f||due<f.da)return;
 const verso=g.animazione?.verso??1,t=due-f.da;
 if(f.x==null){Object.assign(f,{x:g.jonny_x+34+verso*16,y:g.jonny_y+44,vx:-verso*3.4,vy:-6.5,a:0,scena:g.current_background});suono('legno_no',.45);g.avvisoFucile=due}
 if(t>1500||f.scena!==g.current_background){g.fucileVia=null;return}
 f.vy+=.42;f.x+=f.vx;f.y+=f.vy;f.a-=.2*verso;if(f.y>488&&f.vy>0){f.y=488;f.vy*=-.35;f.vx*=.5;if(abs(f.vy)>1)suono('legno_no',.2,120)}
 if(t<1000||Math.floor(due/70)%2){ctx.save();ctx.translate(int(f.x),int(f.y));ctx.rotate(f.a);fotogramma('fucile_solo',0,ctx,-34,-50,verso);ctx.restore()}
 const s=scritta('EMPTY!',3,'#ffffff','#ef3524');ctx.globalAlpha=1-fascia01(t,900,1400);ctx.drawImage(s,int(max(6,min(794-s.width,g.jonny_x+34-s.width/2))),int(g.jonny_y-34-24*min(1,t/600)));ctx.globalAlpha=1
}

// --- La fiasca: quando un colpo lo ucciderebbe Jonny la beve da solo, una volta. Non salva da una caduta nel vuoto o da una frana.
function beveFiasca(g){
 if(!g.fiasca||g.fuga?.morte||g.guerriero?.caduta)return false;
 g.fiasca=false;if(g.punto?.fiasca){g.punto.fiasca=false;salvaPartita(g.punto)}
 g.life=g.vita=VITA_FIASCA;g.salvato=due;
 const x=g.volo?centroV(g.volo)[0]:g.is_on_canoa?g.canoa_x+60:g.jonny_x+34,y=g.volo?centroV(g.volo)[1]:g.jonny_y+48;
 g.colpito={da:due,verso:g.colpito?.verso??1,forte:true,danno:0,x,y};if(g.volo)g.volo.feritoDa=due;
 suono('crepa',.6);suono('reliquia_appare',.5);suono('vittoria',.3);scuoti(g,6,300);schegge(g,x,y,30,['#ffffff','#ff9a6a','#c8502e','#7fe06a','#c9ff6b'],5);
 return true
}
function disegnaSalvataggio(g,ctx){
 const t=due-(g.salvato??-1e9);if(t>1900||t<0)return;
 const x=g.colpito?.x??g.jonny_x+34,y=max(150,(g.colpito?.y??g.jonny_y+48)-70),s=scritta('SAVED BY THE FLASK!',3,'#ffffff','#7fe06a'),X=int(max(6,min(794-s.width,x-s.width/2)));
 if(t<600){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y+70,130*Math.sqrt(t/600)+20,'140,255,120',1-t/600);ctx.restore()}
 ctx.globalAlpha=1-fascia01(t,1400,1900);ctx.drawImage(s,X,int(y-26*min(1,t/700)));ctx.globalAlpha=1
}
function perdePolvere(g){ // la prima morte la porta via, anche dal checkpoint
 if(!g.polvereSole)return;
 g.polvereSole=false;if(g.punto){g.punto.polvere=false;salvaPartita(g.punto)}
}
