'use strict';
// ---- Voci e rumori dei nemici -------------------------------------------------
// Gli effetti (creati da suoni.py ed effetti_suno.py) partono quando lo stato di un nemico cambia:
// qui si confronta ogni fotogramma con il precedente, senza toccare il gioco.
const suoniPronti={},ultimoSuono={},ultimaVariante={},ultimaRaffica={};
// Effetti registrati (effetti_suno.py). Per ognuno: il volume chiesto dal gioco nel suo uso principale, poi i file col volume
// giusto per quell'uso. Dove il gioco chiede piu' o meno forte, la proporzione resta.
const VARIANTI={
 revolver:[1,['revolver_1',.37],['revolver_2',.37],['revolver_3',.38]],
 soldato_sparo:[.4,['fucile_1',.23],['fucile_2',.25]],
 scimmia_verso:[.34,['scimmia_verso_1',.19],['scimmia_verso_2',.18],['scimmia_verso_3',.21]],
 scimmia_lancio:[.38,['scimmia_lancio',.2]],scimmia_morte:[.5,['scimmia_morte',.31]],
 golem_ruggito:[.6,['golem_ruggito',.66]],golem_sorge:[.85,['golem_sorge',.83]],
 guerriero_grido:[.4,['guerriero_grido_1',.66],['guerriero_grido_2',.66]],
 serpente_sibilo:[.4,['serpente_1',.42],['serpente_2',.42],['serpente_3',.42]],
 pipistrello_verso:[.34,['pipistrello_1',.59],['pipistrello_2',.59],['pipistrello_3',.59]],
 pipistrello_picchia:[.34,['pipistrello_1',.59],['pipistrello_2',.59],['pipistrello_3',.59]],
 legno_spezza:[.5,['legno_1',.59],['legno_2',.59],['legno_3',.59]],
 masso:[.4,['masso_1',.75],['masso_2',.74],['masso_3',.75]],
 rombo:[.5,['rombo_1',.5],['rombo_2',.5]], // due, perche' uno si accavalli all'altro
 volante:[1,['volante_1',.94],['volante_2',.94],['volante_3',.94]],
 soldato_esce:[.4,['soldato_hey',.28],['soldato_there',.24],['soldato_gethim',.27],['soldato_stop',.23]],soldato_allarme:[.4,['soldato_hey',.28],['soldato_there',.24]],
 guerriero_attacco:[.42,['guerriero_attacco_1',.21],['guerriero_attacco_2',.3],['guerriero_attacco_3',.25]],
 guerriero_colpito:[.5,['guerriero_colpito_1',.27],['guerriero_colpito_2',.31],['guerriero_colpito_3',.24]],guerriero_morte:[.5,['guerriero_morte',.33]],
 jonny_salto:[.4,['jonny_salto_1',.18],['jonny_salto_2',.19]],jonny_caduta:[.5,['jonny_caduta',.26]],
 soldato_colpito:[.4,['soldato_colpito_1',.31],['soldato_colpito_2',.26]],soldato_morte:[.5,['soldato_morte_1',.33],['soldato_morte_2',.38],['soldato_morte_3',.26]],soldato_ride:[.5,['soldato_ride',.28]]
};
const GRIDA=['soldato_esce','soldato_allarme','soldato_ride','duskar_risata','guerriero_attacco','guerriero_colpito','guerriero_morte','jonny_salto','jonny_caduta'];
const A_RAFFICA=['masso','legno_spezza']; // suoni lunghi che nei crolli partono uno sull'altro
function variante(nome,volume){ // il file da suonare e il suo volume: mai lo stesso due volte di fila
 const v=VARIANTI[nome];if(!v)return ['s_'+nome+'.mp3',volume];
 const [chiesto,...tutti]=v,chi=tutti[0][0],altri=tutti.length>1?tutti.filter(t=>t[0]!==ultimaVariante[chi]):tutti; // chi: due nomi possono avere gli stessi file
 const [file,suo]=altri[Math.floor(Math.random()*altri.length)];
 ultimaVariante[chi]=file;return ['s_'+file+'.mp3',volume*suo/chiesto]
}
let gridoPrima=null;
const sfumaSuono=(nome,ms)=>suoniPronti['s_'+nome+'.mp3']?.sfuma(ms);
function suono(nome,volume=.5,pausa=0){
 if(GRIDA.includes(nome)&&voceInCorso())return; // non grida sopra a una battuta
 if(due-(ultimoSuono[nome]??-1e9)<pausa&&due>=ultimoSuono[nome])return;
 ultimoSuono[nome]=due;
 const [file,forte]=variante(nome,volume),s=suoniPronti[file]??=Sound(file);
 if(nome.startsWith('guerriero_')){if(gridoPrima&&gridoPrima!==s)gridoPrima.sfuma(90);gridoPrima=s} // il guerriero ha una bocca sola
 s.set_volume(Math.min(1,forte));s.play();
 if(!A_RAFFICA.includes(nome))return;
 // Il colpo nuovo fa svanire la coda di quello prima, cosi' una raffica resta fatta di colpi. Uno piano non copre uno forte.
 const prima=ultimaRaffica[nome];
 if(!prima||due<prima.da||due-prima.da>900||forte>=.7*prima.forte){if(prima&&prima.s!==s)prima.s.sfuma(110);ultimaRaffica[nome]={s,forte,da:due}}
}
// Vero nel fotogramma in cui il valore cambia, dopo la prima volta che lo si vede.
function cambiato(u,chiave,valore){
 const prima=u[chiave],nuovo=chiave in u&&prima!==valore;
 u[chiave]=valore;return nuovo
}
// Vero quando un valore scende (vita persa).
function calato(u,chiave,valore){
 const prima=u[chiave];u[chiave]=valore;return prima!=null&&valore<prima
}
function suoniNemici(g){
 const id=g.current_background,a=g.nemiciAnimati??{};
 let u=g.udito;
 if(!u||u.scena!==id)u=g.udito={scena:id,da:due};
 const t=due-u.da;
 if(id===0&&!g.arrivo){
  if(cambiato(u,'serpente',g.snake_alive))suono('serpente_morte',.5);
  if(g.snake_alive){
   const dx=abs(g.jonny_x-g.snake.x);
   if(dx<170&&abs(g.jonny_y-g.snake.y)<90){if(cambiato(u,'morso',Math.floor(due/900)))suono('serpente_morso',.5)}
   else if(dx<520)suono('serpente_sibilo',.12+.3*(1-dx/520),2600)
  }
 }else if(id===1){
  const s=g.mostro_scimmia_data;
  if(cambiato(u,'scimmia',s.alive))suono('scimmia_morte',.5);
  if(s.alive){
   if(cambiato(u,'lancio',Math.floor(due/2000)))suono('scimmia_lancio',.38);
   if(cambiato(u,'verso',Math.floor((due-700)/4000)))suono('scimmia_verso',.34)
  }
 }else if(id===4){
  const d=g.duello_indiano1;
  if(cambiato(u,'guerriero',d.alive))suono('guerriero_colpito',.6);
  else if(calato(u,'vita',d.life)&&d.alive)suono('guerriero_colpito',.5,150);
  if(d.alive&&!presentazione(g)){
   if(a.attacca)suono('guerriero_attacco',.42,900);
   else if(t>300&&!voceInCorso()&&abs(due-(ultimoSuono.guerriero_attacco??-1e9))>800)suono('guerriero_grido',.4,4600) // una bocca sola
  }
 }else if(id===5){
  const d=g.golem_data;
  if(d.nato!=null&&!u.sorge&&due-d.nato<200){u.sorge=true;suono('golem_sorge',.85)}
  if(d.life>0&&calato(u,'vita',d.life))suono('golem_colpito',.45,90);
  u.vita=d.life;
  if(d.crollo!=null&&!u.crollo&&due-d.crollo<200){u.crollo=true;suono('golem_crollo',.85)}
  if(d.attacco!=null&&cambiato(u,'attacco',d.attacco)||d.attacco!=null&&!u.ruggito){u.ruggito=true;suono('golem_ruggito',.6)}
 }else if(id===7){
  const f=g.fuga;
  if(!f)for(const p of g.pipistrelli){
   if(cambiato(u,'p'+p.i,p.alive))suono('pipistrello_morte',.45);
   if(p.alive&&cambiato(u,'s'+p.i,p.stato)){
    if(p.stato==='sveglia'||p.stato==='punta')suono('pipistrello_verso',.34);
    else if(p.stato==='picchia')suono('pipistrello_picchia',.42)
   }
  }else{
   if(!f.morte&&!f.salvo)suono('terremoto',.6,2500);
   const rotti=f.massi.filter(m=>m.rotto&&due-m.rotto<20).length;
   if(rotti)suono('masso',.4,140);
   if(f.morte&&!u.travolto){u.travolto=true;suono('masso',.9)}
  }
 }
 // Boss e mostri volanti: avevano solo il verso d'attacco.
 if(id===10&&g.boss_life!=null){
  if(calato(u,'boss',g.boss_life))if(g.boss_life>0)suono('mostro_colpito',.4,320);else suono('duskar_morte',.95)
 }
 if((id===11||id===17)&&g.mostro_volante_attivo){
  if(calato(u,'volante',g.mostro_volante_vita))if(!(g.arde&&due-g.arde.tic<40))suono(g.mostro_volante_vita>0?'mostro_colpito':'mostro_morte',.5,220)
 }
}
