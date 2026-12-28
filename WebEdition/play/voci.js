'use strict';
// ---- Voci dei personaggi: seguono il testo a schermo -------------------------------
// Chi disegna una battuta chiama parla(testo) a ogni passo. La voce parte quando il testo compare e si ferma
// appena il testo sparisce o cambia: con Invio, saltando la scena, morendo. Mai due voci insieme.
// Testi, file e durate stanno in VOCI (voci_dati.js, creato da voci.py).
const VOLUME_VOCI=1,CODA_VOCE=300,TARDI_VOCE=1500; // ms: respiro dopo la voce; oltre questo ritardo non parte piu'
const chiaviVoce=new Map(),vociPronte={};
let passoVoci=0,righeViste={},parlato=null,busVoci;
function trovaVoce(testo,chi){
 let k=chiaviVoce.get(testo);
 if(k===undefined)chiaviVoce.set(testo,k=testo.toLowerCase().replace(/[^a-z0-9]/g,''));
 return VOCI[chi+':'+k]??VOCI[k]
}
const durataVoce=(testo,chi)=>{const v=trovaVoce(testo,chi);return v?v[1]+CODA_VOCE:0}; // quanto deve restare a schermo la battuta
const voceInCorso=()=>!!parlato;
function parla(testo,chi){
 const v=trovaVoce(testo,chi);if(!v)return;
 const r=righeViste[v[0]];
 if(r&&r.passo>=passoVoci-1){if(r.passo<passoVoci){r.passo=passoVoci;r.volte++}}
 else righeViste[v[0]]={passo:passoVoci,volte:1,da:due,detta:false,gruppo:v[2]}
}
function fermaVoce(){
 if(!parlato)return;
 const {nodo,volume}=parlato,t=audioContext.currentTime;parlato=null;
 nodo.onended=null;volume.gain.setValueAtTime(1,t);volume.gain.linearRampToValueAtTime(0,t+.05);nodo.stop(t+.06)
}
function azzeraVoci(){fermaVoce();righeViste={}}
function avviaVoce(nome,suono){
 fermaVoce();for(const n of['duskar_risata','jonny_caduta','capitana_affondo_1','capitana_affondo_2','capitana_affondo_3','capitana_colpita_1','capitana_colpita_2','capitana_colpita_3','capitana_sconfitta_1','capitana_sconfitta_2'])sfumaSuono(n,200); // chi parla non ha versi sotto
 if(!busVoci){busVoci=audioContext.createGain();busVoci.gain.value=muted?0:VOLUME_VOCI;limitatore(audioContext,busVoci).connect(audioContext.destination)}
 const nodo=audioContext.createBufferSource(),volume=audioContext.createGain(),p=parlato={nome,nodo,volume};
 nodo.buffer=suono;nodo.connect(volume);volume.connect(busVoci);nodo.onended=()=>{if(parlato===p)parlato=null};nodo.start()
}
function gruppoVoci(g){
 const id=g.current_background,q=g.parte2;
 if(id===SCENA_P2&&q)return q.tappa==='duello'?'g':q.tappa==='attacco'?'f':q.quart!=null?'e':'d';
 return id==null||id<9?'a':id<13?'b':id<23?'c':'d'
}
const DOPO_VOCI={a:g=>g.current_background>6?'b':null,b:g=>g.current_background>11?'c':null,c:g=>PARTE2&&g.current_background>21?'d':null,d:g=>g.parte2?.tappa==='drago'?'e':null,e:g=>g.parte2.quart===3?'f':null,f:()=>'g',g:()=>null};
function caricaVoci(gruppo){
 for(const [nome,,g] of Object.values(VOCI)){
  if(g!==gruppo||vociPronte[nome])continue;
  const v=vociPronte[nome]={gruppo};
  leggiAudio('voce_'+nome,'voci_'+g,HZ_VOCI).then(s=>{v.suono=s},e=>{console.warn('Voice not loaded',e);setTimeout(()=>{if(vociPronte[nome]===v)delete vociPronte[nome]},5000)})
 }
}
function aggiornaVoci(g){ // alla fine di ogni passo del gioco
 if(!audioContext)return;
 const ora=gruppoVoci(g),poi=DOPO_VOCI[ora](g);
 const servono=new Set([ora,poi,...Object.values(righeViste).map(r=>r.gruppo)]); // anche le voci dei testi a schermo, se il gioco e' altrove
 for(const v of servono)if(v)caricaVoci(v);
 let nuova=null;
 for(const nome in righeViste){
  const r=righeViste[nome];
  if(r.passo!==passoVoci){delete righeViste[nome];if(parlato?.nome===nome)fermaVoce()}
  else if(!r.detta&&r.volte>1&&(!nuova||r.da>=righeViste[nuova].da))nuova=nome // due passi: le battute di un solo fotogramma non contano
 }
 if(nuova){
  const r=righeViste[nuova],suono=vociPronte[nuova]?.suono;
  for(const n in righeViste)if(n!==nuova&&righeViste[n].da<=r.da)righeViste[n].detta=true; // chi parla adesso zittisce chi parlava prima
  if(suono){r.detta=true;avviaVoce(nuova,suono)}else if(parlato||due-r.da>TARDI_VOCE){fermaVoce();if(due-r.da>TARDI_VOCE)r.detta=true}
 }
 for(const n in vociPronte){const v=vociPronte[n];if(v.suono&&!servono.has(v.gruppo)&&parlato?.nome!==n)delete vociPronte[n]}
 passoVoci++
}
