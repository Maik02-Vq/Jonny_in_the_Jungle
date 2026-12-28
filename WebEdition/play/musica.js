'use strict';
// ---- Musica: un brano per ogni parte del gioco ------------------------------------
// I brani (musica_suno.py) si caricano quando servono: in memoria restano quello in corso e il prossimo.
// Ognuno gira in ciclo fra i due punti di CICLI_MUSICA; al cambio il vecchio sfuma sotto al nuovo.
const VOLUME_MUSICA=.5,SFUMA_MS=450,HZ_MUSICA=32000,HZ_VOCI=24000;
const audioPacchi={}; // nome → base64, dove i file audio arrivano dentro uno script (AUDIO_A_PACCHI) o nella pagina stessa
const scriptAudio={},brani={};
let musica={ora:null},busMusica;
function caricaScript(url){
 return scriptAudio[url]??=new Promise((ok,ko)=>{
  const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=()=>{delete scriptAudio[url];ko(Error('Missing '+url))};document.head.append(s)
 })
}
async function leggiAudio(nome,pacco,hz){ // il file, gia' decodificato e pronto a suonare
 if(!audioPacchi[nome]&&typeof AUDIO_A_PACCHI!=='undefined')await caricaScript(pacco+'.js');
 let dati;
 if(audioPacchi[nome])dati=Uint8Array.from(atob(audioPacchi[nome]),c=>c.charCodeAt(0)).buffer;
 else{const r=await fetch('assets/'+nome+'.mp3');if(!r.ok)throw Error('Missing '+nome);dati=await r.arrayBuffer()}
 return new OfflineAudioContext(1,1,hz).decodeAudioData(dati)
}
function preparaBusMusica(){
 if(busMusica||!audioContext)return;
 busMusica=audioContext.createGain();busMusica.gain.value=muted?0:VOLUME_MUSICA;busMusica.connect(audioContext.destination)
}
function caricaBrano(nome){
 const b=brani[nome];if(b&&!(b.errore&&performance.now()-b.errore>5000))return b;
 const n=brani[nome]={};
 leggiAudio('mus_'+nome,'mus_'+nome,HZ_MUSICA).then(s=>{n.suono=s},e=>{n.errore=performance.now();console.warn('Music not loaded',e)});
 return n
}
function bossInCorso(g){
 const id=g.current_background;
 if(id===5)return g.golem_data.nato!=null&&g.golem_data.life>0;
 if(id===10)return !g.ponte&&g.duskar?.stato!=='morte'; // fino a quando esplode
 if(id===17)return !!g.mostro_volante_attivo&&g.mostro_volante_vita>0;
 if(id===21)return g.mostro_condor_data.alive;
 return id===22&&!g.boss_karu.defeated&&g.boss_karu.life>0
}
function branoP2(q){ // la seconda parte
 if(!q)return 'strana';
 if(q.tappa==='duello')return q.brano??'capitana'; // il finale lo zittisce, poi piano quello della citta'
 if(q.tappa==='attacco'||q.tappa==='guida'||q.tappa==='drago'&&q.fase==='lotta'||q.tappa==='ragno'&&!q.ragno?.aperto)return 'battaglia';
 if(q.brano)return q.brano; // dalla scenetta delle lanterne: silenzio, poi battaglia quando sale il dirigibile
 if(q.quart!=null)return q.quart===3?'belvedere':'citta';
 return q.tappa==='drago'&&q.fase==='citta'?'citta':'strana'
}
function temaGiusto(g){
 const id=g.current_background;
 if(id===SCENA_P2)return branoP2(g.parte2);
 const fin=id===22?g.volo?.karu?.fin:null; // l'ultima fase di Karu ha un brano suo, che tace quando si arrende
 if(fin?.tappa==='resa')return 'giungla';
 if(bossInCorso(g))return fin?'karu':'boss';
 if(id===9){ // "he is HERE!" zittisce la giungla; dall'atterraggio di Duskar il suo brano, che non si ferma piu' fino alla fine dello scontro
  const f=FASI_T.indexOf(g.trappola?.fase);
  if(f>=FASI_T.indexOf('arrivo')||!g.trappola&&musica.ora==='boss')return 'boss'; // senza trappola: cade nella voragine
  if(f>=FASI_T.indexOf('libero'))return 'silenzio'
 }
 return id===10&&!g.ponte?'silenzio':'giungla'
}
function branoDopo(g,ora){ // quello da tenere pronto
 const id=g.current_background,q=g.parte2;
 if(id===SCENA_P2&&q&&(q.tappa==='duello'||q.fase==='capitano'))return ora==='battaglia'?'capitana':ora==='citta'?null:q.fase==='lotta'&&q.giro<2?null:'citta';
 if(id===SCENA_P2&&q)return ora==='battaglia'?q.tappa==='drago'?'citta':'strana':ora==='citta'?'belvedere':ora==='belvedere'||ora==='silenzio'||q.tappa==='strana'||q.tappa==='cima'||q.tappa==='drago'?'battaglia':null;
 if(ora==='boss')return id===22?'karu':'giungla';
 if(ora==='karu')return 'giungla';
 if(id===23)return PARTE2?'strana':null;
 return [4,5,9,10,16,17,20,21,22].includes(id)?'boss':null
}
function suonaBrano(nome,b){
 const n=audioContext.createBufferSource(),v=audioContext.createGain(),t=audioContext.currentTime;
 n.buffer=b.suono;n.loop=true;[n.loopStart,n.loopEnd]=CICLI_MUSICA[nome];
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(1,t+.12);n.connect(v);v.connect(busMusica);n.start();
 musica.nodo=n;musica.volume=v
}
function fermaMusica(ms=SFUMA_MS){
 const {nodo,volume}=musica;musica={ora:null};if(!nodo)return;
 const t=audioContext.currentTime,g=volume.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+ms/1000);nodo.stop(t+ms/1000+.02)
}
function livelloMusica(){ // piano mentre qualcuno parla, zero senza audio
 if(!busMusica)return;
 const vuole=muted?0:VOLUME_MUSICA*(voceInCorso()?.42:1)*(game?.parte2?.piano??1);
 if(musica.livello!==vuole){musica.livello=vuole;busMusica.gain.cancelScheduledValues(0);busMusica.gain.setTargetAtTime(vuole,audioContext.currentTime,vuole&&vuole<VOLUME_MUSICA?.06:muted?.005:.25)}
}
// ---- Sottofondo di giungla: uccelli, insetti e foglie, piano sotto alla musica. Solo all'aperto -------------
const FONDI={giungla:.8,strana:.65,mare:.6,vento:.75},ALL_APERTO=[0,1,2,3,4,5,6,12,13,14,15,16,17],fondiPronti={};
let fondo={nome:null},busFondo,passoScenetta=-9;
function fondoGiusto(g){
 const id=g.current_background;
 if(id==null||g.phase==='intro'||passoScenetta>=passoVoci-1)return null; // nelle scenette c'e' il narratore
 if(id===SCENA_P2&&g.parte2?.tappa==='duello')return g.parte2.mare?'mare':g.parte2.vento?'vento':null;
 if(id===SCENA_P2)return ['strana','ragno','guida','ponte','cima'].includes(g.parte2?.tappa)?'strana':null;
 return ALL_APERTO.includes(id)?'giungla':null
}
function fermaFondo(ms=SFUMA_MS){
 const {nodo,volume}=fondo;fondo={nome:null};if(!nodo)return;
 const t=audioContext.currentTime,g=volume.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+ms/1000);nodo.stop(t+ms/1000+.02)
}
function livelloFondo(g){
 if(!busFondo)return;
 const vuole=muted?0:(voceInCorso()?.42:1)*(g?.current_background===3&&!g.passaggio?.4:1); // dentro la capanna arriva dalle finestre
 if(busFondo.livello!==vuole){busFondo.livello=vuole;busFondo.gain.cancelScheduledValues(0);busFondo.gain.setTargetAtTime(vuole,audioContext.currentTime,muted?.005:.2)}
}
function aggiornaFondo(g){
 if(!audioContext)return;
 if(!busFondo){busFondo=audioContext.createGain();busFondo.gain.value=0;busFondo.connect(audioContext.destination)}
 const vuole=fondoGiusto(g);
 if(vuole!==fondo.nome){fermaFondo();fondo.nome=vuole}
 for(const n in fondiPronti)if(vuole&&n!==vuole)delete fondiPronti[n];
 livelloFondo(g);if(!vuole||fondo.nodo)return;
 let b=fondiPronti[vuole];
 if(!b||b.errore&&performance.now()-b.errore>5000){
  b=fondiPronti[vuole]={};const n=b;
  leggiAudio('fondo_'+vuole,'fondo_'+vuole,HZ_MUSICA).then(s=>{n.suono=s},e=>{n.errore=performance.now();console.warn('Ambience not loaded',e)})
 }
 if(!b.suono)return;
 const nodo=audioContext.createBufferSource(),volume=audioContext.createGain(),t=audioContext.currentTime;
 nodo.buffer=b.suono;nodo.loop=true;[nodo.loopStart,nodo.loopEnd]=CICLI_FONDO[vuole];
 volume.gain.setValueAtTime(0,t);volume.gain.linearRampToValueAtTime(FONDI[vuole],t+1.2);
 nodo.connect(volume);volume.connect(busFondo);nodo.start(0,nodo.loopStart);Object.assign(fondo,{nodo,volume})
}
function aggiornaMusica(g){
 aggiornaFondo(g);preparaBusMusica();if(!busMusica)return;
 const vuole=g.current_background==null||g.phase==='intro'?'giungla':temaGiusto(g);
 if(vuole!==musica.ora){fermaMusica();musica.ora=vuole}
 const poi=branoDopo(g,vuole);
 for(const n in brani)if(n!==vuole&&n!==poi)delete brani[n];
 if(vuole!=='silenzio'){const b=caricaBrano(vuole);if(b.suono&&!musica.nodo)suonaBrano(vuole,b);if(poi&&musica.nodo)caricaBrano(poi)}
 else if(poi)caricaBrano(poi);
 livelloMusica()
}
