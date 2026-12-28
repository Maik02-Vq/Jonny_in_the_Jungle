'use strict';
// ---- Checkpoint, Game Over e partita salvata ----------------------------------------------------
// Ogni punto dice dove si riparte e che cosa va preparato. L'ordine e' quello del gioco: tornando
// indietro di una scena il punto raggiunto non si perde. Dopo ogni fotogramma (step, in player.js)
// puntoOra() guarda a che punto e' la partita; se e' piu' avanti, il punto si segna e si salva.
const PUNTI=[
 {id:'0',scena:0,nome:'THE JUNGLE'},
 {id:'1',scena:1,nome:'THE MONKEY'},
 {id:'2',scena:2,nome:'THE PATH'},
 {id:'3',scena:3,nome:'THE HUT',x:165},
 {id:'gemme',scena:3,nome:'THE HUT',x:480,prepara:g=>{preparaCovo(g);for(const s of g.covo.soldati)Object.assign(s,{vita:0,morto:-1e9,aTerra:-1e9});g.covo.soldati[2].stordito=true}},
 {id:'4',scena:4,nome:'THE DUEL'},
 {id:'5',scena:5,nome:'THE TREASURE'},
 {id:'golem',scena:5,nome:'THE GOLEM',prepara:g=>{for(const t of g.treasures2)t.collected=true;g.golem_data.alive=true}},
 {id:'golem_2',scena:5,nome:'THE STONE GOLEM',prepara:g=>golemAlloStadio(g,2)},
 {id:'golem_3',scena:5,nome:'THE FURIOUS GOLEM',prepara:g=>golemAlloStadio(g,3)},
 {id:'golem_vinto',scena:5,nome:'THE GOLEM',x:300,prepara:g=>{for(const t of g.treasures2)t.collected=true;Object.assign(g.golem_data,{alive:false,life:0})}},
 {id:'6',scena:6,nome:'JANA',x:50},
 {id:'7',scena:7,nome:'THE BAT CAVE'},
 {id:'fuga',scena:7,nome:'THE ROCKFALL',x:340,prepara:g=>{const punti=g.score;iniziaFuga(g);g.score=punti}},
 {id:'8',scena:8,nome:'THE RIDDLE',x:50},
 {id:'9',scena:9,nome:'THE TRAP'},
 {id:'duskar',scena:10,nome:'DUSKAR'},
 {id:'duskar_2',scena:10,nome:'DUSKAR, BURNING',prepara:g=>{g.duskarMeta=true}},
 {id:'ponte',scena:10,nome:'THE LAVA BRIDGE',prepara:g=>{Object.assign(g,{boss_state:'completed',boss_life:0,boss_fermo_x:-500,boss_fermo_y:-500});iniziaPonte(g)}},
 {id:'11',scena:11,nome:'THE TEMPLE'},
 {id:'12',scena:12,nome:"JANA'S CITY",x:118},
 {id:'13',scena:13,nome:'THE RIVER BANK',y:290},
 {id:'14',scena:14,nome:'THE CANOE',y:350,prepara:g=>{g.previous_background=13}},
 {id:'canoa',scena:14,nome:'THE CANOE',x:330,y:350,prepara:g=>{g.previous_background=14}},
 {id:'15',scena:15,nome:'THE RIVER',x:165,y:360,prepara:g=>{g.canoa_x=100;g.is_on_canoa=true}},
 {id:'16',scena:16,nome:'THE RAPIDS',x:165,y:360,prepara:g=>{g.canoa_x=100;g.is_on_canoa=true}},
 {id:'torre',scena:17,nome:'THE TOWER',x:50,y:330,prima:g=>torre(g)},
 {id:'torre_meta',scena:17,nome:'HALFWAY UP THE TOWER',x:50,y:330,prima:g=>torre(g,TORRE_META)},
 {id:'17',scena:17,nome:'THE WINGED WARRIOR',x:50,y:330},
 {id:'guerriero',scena:17,nome:'THE WINGED WARRIOR',x:300,y:330,prepara:g=>pontePronto(g,true)},
 {id:'aliante',scena:17,nome:'THE HANG GLIDER',x:200,y:330,prepara:g=>{pontePronto(g,false);preparaAlato(g);Object.assign(g.guerriero,{vittoria:true,vinto:true,life:0})}},
 {id:'18',scena:18,nome:'THE SKY'},
 {id:'19',scena:19,nome:'THE CROWS'},
 {id:'20',scena:20,nome:'THE STORM'},
 {id:'21',scena:21,nome:'THE CONDOR'},
 {id:'22',scena:22,nome:'KARU'},
 {id:'serpente',scena:22,nome:'KARU AND THE SERPENT',prepara:g=>{g.karuFase='serpente'}},
 {id:'tempesta',scena:22,nome:'KARU IN THE STORM',prepara:g=>{g.karuFase='tempesta'}},
 {id:'finale',scena:22,nome:'THE LAST LEAP',prepara:g=>{g.karuFase='finale'}},
 {id:'portale',scena:22,nome:'THE GATE',prima:g=>portaleKaru(g),prepara:g=>{g.treasures10[0].collected=true;g.boss_karu.defeated=true;g.boss_karu.life=0}},
 {id:'23',scena:23,nome:'THE SUN BRIDGE',x:170,y:310},
 {id:'balestra',scena:23,nome:'THE THREE SUNS',x:300,y:310,prepara:g=>{g.balestra=true;g.treasures11[0].collected=true}},
 {id:'p2',scena:SCENA_P2,nome:'THE LANDING',prima:g=>riprendiP2(g)}, // parte 2 (parte2.js)
 {id:'p2_giungla',scena:SCENA_P2,nome:'THE LIVING JUNGLE',prima:g=>riprendiP2(g,'strana')},
 {id:'p2_ragno',scena:SCENA_P2,nome:'THE IRON SPIDER',prima:g=>riprendiP2(g,'ragno')},
 {id:'p2_guida',scena:SCENA_P2,nome:'YOUR TURN',prima:g=>riprendiP2(g,'guida')},
 {id:'p2_fuga',scena:SCENA_P2,nome:'THE ROOT BRIDGE',prima:g=>riprendiP2(g,'ponte')},
 {id:'p2_drago',scena:SCENA_P2,nome:"KARU'S SERPENT",prima:g=>riprendiP2(g,'drago')},
 {id:'p2_citta',scena:SCENA_P2,nome:"KARU'S CITY",prima:g=>riprendiP2(g,'citta')},
 {id:'p2_tetti',scena:SCENA_P2,nome:'THE WINDMILL ROOFS',prima:g=>riprendiP2(g,'tetti')},
 {id:'p2_giardini',scena:SCENA_P2,nome:'THE HANGING GARDENS',prima:g=>riprendiP2(g,'giardini')},
 {id:'p2_belvedere',scena:SCENA_P2,nome:'THE LOOKOUT',prima:g=>riprendiP2(g,'belvedere')},
 {id:'p2_attacco',scena:SCENA_P2,nome:'CITY ON FIRE',prima:g=>riprendiP2(g,'attacco')},
 {id:'p2_torre',scena:SCENA_P2,nome:'THE OLD TOWER',prima:g=>riprendiP2(g,'torre')},
 {id:'p2_catene',scena:SCENA_P2,nome:'THE LEANING ROOFS',prima:g=>riprendiP2(g,'catene')},
 {id:'p2_duello',scena:SCENA_P2,nome:'THE SABER',prima:g=>riprendiP2(g,'duello')},
 {id:'p2_duello_2',scena:SCENA_P2,nome:'THE EYE',prima:g=>riprendiP2(g,'duello_2')},
 {id:'p2_duello_3',scena:SCENA_P2,nome:'THE FALLING DECK',prima:g=>riprendiP2(g,'duello_3')}
].filter(p=>PARTE2||p.scena!==SCENA_P2);
function golemAlloStadio(g,n){for(const t of g.treasures2)t.collected=true;Object.assign(g.golem_data,{alive:true,stadio:n,life:SOGLIA_GOLEM[n-1]})}
const TORRE_META=11; // il ripiano solido a meta' della salita
const TESORI=['treasures','treasures1','treasures2','treasures3','treasures4','treasures6','treasures7','treasures8','treasures9','treasures10','treasures11'];
const alMenu=Symbol(),CHIAVE_PARTITA='jonny-in-the-jungle-partita',SEGNALE_MS=2100;
const indicePunto=id=>PUNTI.findIndex(p=>p.id===id);
function pontePronto(g,lotta){ // la scena 17 dopo il dialogo e la vignetta
 Object.assign(g,{mostro_dialogo_finito:true,scena_mostrata:true,dialogo_start_time:0,mostro_volante_attivo:lotta,mostro_volante_alive:lotta,mostro_volante_vita:lotta?100:0,mostro_volante_x:400,mostro_volante_y:230,mostro_volante_velocita:-5,mostro_attacco_start_time:due})
}
// Il punto in cui si trova la partita adesso; null mentre si passa da una scena all'altra.
function puntoOra(g){
 const id=g.current_background;
 if(id===3)return covoVinto(g)?'gemme':'3';
 if(id===5&&g.treasures2.every(t=>t.collected))return g.golem_data.alive?['golem','golem','golem_2','golem_3'][g.golem_data.stadio??1]:g.pietra?'golem_vinto':null;
 if(id===7&&g.fuga)return'fuga';
 if(id===10)return g.ponte?'ponte':g.boss_state==='completed'||g.duskar?.stato==='cuore'?null:g.duskar?.giro===2?'duskar_2':'duskar';
 if(id===14&&g.canoa?.riparata)return'canoa';
 if(id===17){
  if(g.torre)return g.torre.salvo>=TORRE_META?'torre_meta':'torre';
  return!g.guerriero?null:g.guerriero.vinto?'aliante':g.mostro_volante_attivo?'guerriero':g.scena_mostrata?null:'17'
 }
 if(id===22){
  if(g.boss_karu.defeated)return'portale';
  const f=g.volo?.karu?.fase;
  return['richiamo','serpente'].includes(f)?'serpente':['annuvola','tempesta','spaccata'].includes(f)?'tempesta':f==='finale'?'finale':'22'
 }
 if(id===23&&g.balestra)return'balestra';
 if(id===SCENA_P2)return puntoP2(g);
 return String(id)
}
function segnaPunto(g){
 if(g.phase!=='play'||g.fine)return;
 const id=puntoOra(g);
 if(id==null||id===g.punto?.id)return;
 const n=indicePunto(id);
 if(n<0||n<=indicePunto(g.punto?.id))return;
 g.punto=fotografa(g,id);contaTappa(id);
 if(n){g.segnale={da:null};salvaPartita(g.punto)} // l'inizio del gioco non e' ancora una partita da riprendere
}
// Conta fin dove arriva chi gioca (TT-019): manda al nostro server il nome della tappa, nient'altro, la prima volta che
// una partita ci arriva; chi riprova o continua non conta di nuovo. Altrove (itch.io, copia di prova, file) tace.
const CONTA_TAPPE=['play.echomaikstudio.com','staging-play.echomaikstudio.com'];
function contaTappa(id){
 try{if(CONTA_TAPPE.includes(location.hostname)&&!navigator.webdriver)navigator.sendBeacon('/tappe',id)}catch{} // senza contatore si gioca lo stesso
}
function contaFine(g){if(g.credits_image&&!g.fineContata){g.fineContata=true;contaTappa('fine')}} // titoli di coda
// Solo valori semplici: la stessa cosa serve a riprovare subito e a continuare un altro giorno.
function fotografa(g,id){
 return{
  versione:1,id,punti:g.score,pietra:g.pietra||0,schianto:!!g.schiantoImparato,balestra:!!g.balestra,barra:!!g.barraLunga,gemme:g.gemme||0,
  aliante:g.aliante?{...g.aliante}:null,
  canoa:g.canoa?{presi:[...g.canoa.presi],qualita:g.canoa.qualita,riparata:g.canoa.riparata}:null,
  tesori:TESORI.map(n=>g[n].map(t=>t.collected?1:0)),
  passaggi:tesoriPassaggi(g),baratti:{...g.baratti},fucile:g.colpiFucile||0,fiasca:!!g.fiasca,polvere:!!g.polvereSole, // villaggio (baratti.js)
  pistole2:!!(g.pistole2||g.parte2?.forgia),arma:g.arma??null,costume:!!g.costume,imparato:g.imparato||0,favori:g.favoriP2??null // parte 2 (parte2_armi.js)
 }
}
// Una partita nuova portata al punto p, con tutto quello che si era conquistato.
function riparti(p){
 reset(true);run.next(); // prepara il gioco; il primo fotogramma lo copre quello giusto, qui sotto
 const g=game,punto=p&&PUNTI[indicePunto(p.id)];
 if(!punto){step();return}
 const piena=p.polvere?VITA_SOLE:100;
 Object.assign(g,{punto:p,score:p.punti,life:piena,vita:piena,passaggiPresi:p.passaggi,baratti:{...p.baratti},colpiFucile:p.fucile||0,fiasca:!!p.fiasca,polvereSole:!!p.polvere,pistole2:!!p.pistole2,arma:p.arma??null,costume:!!p.costume,imparato:p.imparato||0,favoriP2:p.favori?[...p.favori]:null,hud:null,pietra:p.pietra,schiantoImparato:p.schianto,balestra:p.balestra,barraLunga:p.barra,gemme:p.gemme||null,aliante:p.aliante&&{...p.aliante},current_background:punto.scena,jonny_x:punto.x??100,jonny_y:punto.y??400,is_jumping:false,jump_count:15});
 if(p.canoa)g.canoa={...p.canoa,presi:[...p.canoa.presi],quando:{}};
 TESORI.forEach((n,i)=>g[n].forEach((t,k)=>{t.collected=!!p.tesori[i]?.[k]}));
 punto.prepara?.(g);
 if(indicePunto(punto.id)>indicePunto('4'))duelloVinto(g);
 g.disco=discoPunto(punto);g.pezzo=null; // i pezzi del disco che si hanno a quel punto
 if(punto.prima)run=(function*(gioco){yield* punto.prima(g);yield* gioco})(run);
 clearKeys();step()
}

// ---- Salvataggio nel browser ----------------------------------------------------------------------
// Resta su questo dispositivo. Dove il browser non lo permette vale la copia in memoria, finche'
// la pagina e' aperta: il gioco funziona lo stesso.
let partita=leggiPartita();
function leggiPartita(){
 try{return controllaPartita(JSON.parse(localStorage.getItem(CHIAVE_PARTITA)))}catch{return null}
}
function controllaPartita(p){ // quello che arriva dal browser puo' essere vecchio o rovinato
 if(p?.versione!==1||indicePunto(p.id)<1||!Number.isFinite(p.punti)||!Array.isArray(p.tesori))return null;
 const c=p.canoa,a=p.aliante;
 return{
  versione:1,id:p.id,punti:p.punti,pietra:[1,2].includes(p.pietra)?p.pietra:0,schianto:!!p.schianto,balestra:!!p.balestra,barra:!!p.barra,gemme:Math.max(0,Math.trunc(Number(p.gemme)||0)),
  aliante:a?{tipo:a.tipo==='stabile'?'stabile':'veloce',dritta:!!a.dritta,stelle:Number(a.stelle)||1}:null,
  canoa:c?{presi:LISTA_CANOA.filter(n=>c.presi?.includes?.(n)),qualita:Math.max(0,Math.min(1,Number(c.qualita)||0)),riparata:!!c.riparata}:null,
  tesori:TESORI.map((n,i)=>Array.isArray(p.tesori[i])?p.tesori[i].map(v=>v?1:0):[]),
  passaggi:Object.fromEntries(Object.keys(PASSAGGI).filter(k=>Array.isArray(p.passaggi?.[k])).map(k=>[k,p.passaggi[k].map(v=>v?1:0)])),
  baratti:Object.fromEntries(['pane','fucile','fiasca','polvere'].map(k=>[k,!!p.baratti?.[k]])),fucile:Math.max(0,Math.min(COLPI_FUCILE,Math.trunc(Number(p.fucile)||0))),fiasca:!!p.fiasca,polvere:!!p.polvere,
  pistole2:!!p.pistole2||p.ordine==='pagato',arma:['pistole','balestra'].includes(p.arma)?p.arma:null,costume:!!p.costume,imparato:[1,2].includes(p.imparato)?p.imparato:0,favori:Array.isArray(p.favori)?['ladra','uccello','fiori','spie'].filter(n=>p.favori.includes(n)):null
 }
}
function salvaPartita(p){partita=p;try{localStorage.setItem(CHIAVE_PARTITA,JSON.stringify(p))}catch{}}
function cancellaPartita(){partita=null;try{localStorage.removeItem(CHIAVE_PARTITA)}catch{}}

// ---- Il segnale: una bandierina che si alza sotto la barra della vita ---------------------------------
function disegnaSegnale(g,ctx){
 const s=g.segnale;if(!s)return;
 if(s.da==null){s.da=due;suono('pezzo',.35)}
 const t=due-s.da;if(t>SEGNALE_MS){g.segnale=null;return}
 const u=fascia01(t,0,260)*(1-fascia01(t,SEGNALE_MS-300,SEGNALE_MS)),x=int(tra(-210,14,u)),y=conRiquadro(g)?152:borsaVisibile(g)?130:94,su=fascia01(t,200,620);
 ctx.fillStyle='#1a0d14';ctx.fillRect(x,y,186,34);ctx.fillStyle='#8a5a1e';ctx.fillRect(x+2,y+2,182,30);ctx.fillStyle='#2a1420';ctx.fillRect(x+4,y+4,178,26);
 ctx.fillStyle='#ffe8b0';ctx.fillRect(x+16,y+7,3,21);ctx.fillStyle='#c98a4a';ctx.fillRect(x+12,y+26,11,3);
 for(let i=0;i<14;i++){const h=12-Math.abs(i-7)*.2,q=Math.round(1.6*Math.sin(due/110-i*.55));ctx.fillStyle=i%5>2?'#d8402a':'#f0593a';ctx.fillRect(x+19+i,Math.round(y+17-10*su+q),1,Math.round(h*(1-i*.035)))}
 const w=scritta('CHECKPOINT',2,'#ffffff','#ffd84a');ctx.drawImage(w,x+46,y+8)
}

// ---- Game Over ------------------------------------------------------------------------------------
const FINE_X=[262,538],FINE_Y=556,FINE_L=236,FINE_H=46;
function* schermataGameOver(g){
 if(beveFiasca(g))return; // la fiasca del vasaio (baratti.js): si continua
 perdePolvere(g);
 const ctx=g.screen.ctx,o=g.fine={da:due,scelta:0,via:null},voci=['TRY AGAIN','MENU'],nome=PUNTI[indicePunto(g.punto?.id)]?.nome??PUNTI[0].nome;
 g.scossa=null;spostaTela(0,0);clearKeys();Object.assign(puntatore,{giu:false,premuto:false,lasciato:false,mosso:false});
 while(true){
  pygame.event.get();
  const t=due-o.da,pronta=t>1100,sopra=voci.findIndex((v,i)=>abs(puntatore.x-FINE_X[i])<FINE_L/2+6&&abs(puntatore.y-FINE_Y)<FINE_H/2+12);
  ctx.globalAlpha=1;
  if(t<480){ctx.fillStyle='rgba(0,0,0,.13)';ctx.fillRect(0,0,800,600)} // la scena si spegne
  else{
   ctx.imageSmoothingEnabled=false;ctx.drawImage(g.game_over_image.img,0,0,800,600);
   const q=scritta('CHECKPOINT: '+nome,2,'#ffffff','#ffd84a');ctx.fillStyle='rgba(20,8,22,.62)';ctx.fillRect(int(400-q.width/2)-14,120,q.width+28,q.height+12);ctx.drawImage(q,int(400-q.width/2),126);
   const e=fascia01(t,800,1200),sale=46*(1-e)*(1-e);
   if(e>0)voci.forEach((voce,i)=>{
    const scelta=o.scelta===i,y=int(FINE_Y+sale)+(scelta?Math.round(1.4*onda(due,4)):0),s=scelta?scritta(voce,3,'#ffffff','#ffd84a'):scritta(voce,3,'#ffe8b0','#e8a848');
    ctx.globalAlpha=e;ctx.drawImage(asse(FINE_L,FINE_H,scelta),FINE_X[i]-FINE_L/2-4,y-FINE_H/2-4);ctx.drawImage(s,int(FINE_X[i]-s.width/2),int(y-s.height/2));ctx.globalAlpha=1
   });
   const buio=max(1-(t-480)/420,o.via?(due-o.via)/300:0);if(buio>0){ctx.fillStyle='rgba(0,0,0,'+min(1,buio)+')';ctx.fillRect(0,0,800,600)}
  }
  if(pronta&&!o.via){
   if(puntatore.mosso&&sopra>=0)o.scelta=sopra;
   if(tap.ArrowLeft||tap.ArrowUp)o.scelta=0;
   if(tap.ArrowRight||tap.ArrowDown)o.scelta=1;
   if(puntatore.premuto&&sopra>=0){o.scelta=sopra;o.via=due}
   if(tap.Enter||tap.Space||tap.KeyA)o.via=due;
   if(o.via)suono('presa',.5)
  }
  puntatore.premuto=puntatore.lasciato=puntatore.mosso=false;
  yield 1000/60;
  if(o.via&&due-o.via>320)throw o.scelta?alMenu:restart
 }
}
