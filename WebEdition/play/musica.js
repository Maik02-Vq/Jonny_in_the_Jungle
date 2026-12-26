'use strict';
// ---- Musica: tema della giungla o dei boss --------------------------------------
// Il tema in corso sfuma, poi parte l'altro: mai due insieme, anche sui telefoni che
// non lasciano cambiare il volume.
const VOLUME_MUSICA=.5,SFUMA_MS=450;
let musica={ora:'giungla'},temaBoss;
function bossInCorso(g){
 const id=g.current_background;
 if(id===5)return g.golem_data.nato!=null&&g.golem_data.life>0;
 if(id===10)return !g.ponte&&g.boss_state!=='completed'&&g.duskar?.stato!=='morte';
 if(id===17)return !!g.mostro_volante_attivo&&g.mostro_volante_vita>0;
 if(id===SCENA_P2)return ['lotta','guida'].includes(g.parte2?.fase)||g.parte2?.tappa==='ragno'&&!g.parte2.ragno?.aperto;
 if(id===21)return g.mostro_condor_data.alive;
 return id===22&&!g.boss_karu.defeated&&g.boss_karu.life>0
}
function temaGiusto(g){
 if(bossInCorso(g))return 'boss';
 const id=g.current_background;
 if(id===9&&(musica.vuole==='silenzio'||FASI_T.indexOf(g.trappola?.fase)>2))return 'silenzio'; // l'arrivo di Duskar zittisce la giungla
 return id===10&&!g.ponte?'silenzio':'giungla'
}
const brano=nome=>nome==='boss'?temaBoss??=Sound('tema_boss.mp3'):nome==='giungla'?pygame.mixer.music:null;
function riavviaMusica(){musica={ora:'giungla'}} // il gioco fa ripartire da se' il tema della giungla
function aggiornaMusica(g){
 const m=musica,vuole=g.current_background==null||g.phase==='intro'?'giungla':temaGiusto(g);
 if(vuole!==m.vuole){m.vuole=vuole}
 if(m.ora===vuole){if(m.via!=null){m.via=null;brano(m.ora)?.set_volume(VOLUME_MUSICA)}return}
 m.via??=due;
 const u=(due-m.via)/SFUMA_MS,b=brano(m.ora);
 if(u<1&&b){b.set_volume(VOLUME_MUSICA*(1-u));return}
 b?.stop();m.ora=vuole;m.via=null;
 const n=brano(vuole);if(n){n.set_volume(VOLUME_MUSICA);n.play(-1)}
}
