'use strict';
// ---- Voci e rumori dei nemici -------------------------------------------------
// Gli effetti (creati da suoni.py) partono quando lo stato di un nemico cambia:
// qui si confronta ogni fotogramma con il precedente, senza toccare il gioco.
const suoniPronti={},ultimoSuono={};
function suono(nome,volume=.5,pausa=0){
 if(due-(ultimoSuono[nome]??-1e9)<pausa&&due>=ultimoSuono[nome])return;
 ultimoSuono[nome]=due;
 const s=suoniPronti[nome]??=Sound('s_'+nome+'.mp3');
 s.set_volume(volume);s.play()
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
 if(g.colpito&&cambiato(u,'ferito',g.colpito.da)||!('ferito' in u)&&g.colpito&&due-g.colpito.da<20)if(g.life>0)suono('jonny_colpito',.45,300);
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
 }else if(id===3){
  const s=g.nemico;
  if(s.alive&&!u.allarme&&t>150){u.allarme=true;suono('soldato_allarme',.5)}
  if(s.alive&&s.bullets.length>(u.colpi??0))suono('soldato_sparo',.36);
  u.colpi=s.bullets.length;
  if(cambiato(u,'soldato',s.alive))suono('soldato_morte',.55)
 }else if(id===4){
  const d=g.duello_indiano1;
  if(cambiato(u,'guerriero',d.alive))suono('guerriero_morte',.55);
  else if(calato(u,'vita',d.life)&&d.alive)suono('guerriero_colpito',.5,150);
  if(d.alive){
   if(a.attacca)suono('guerriero_attacco',.42,900);
   else if(t>300)suono('guerriero_grido',.4,4600)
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
   if(f.morte&&!u.travolto){u.travolto=true;suono('masso',.9);suono('jonny_colpito',.6)}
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
