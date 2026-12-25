'use strict';
// ---- Pistola, frusta e danni -------------------------------------------------
// La pistola spara un colpo per ogni pressione del tasto. I nemici con la barra
// della vita perdono piu' energia a colpo di quando sparava a raffica.
const CADENZA=220; // ms minimi tra due colpi
const DANNI={
 colpo:{guerriero:10,golem:6,duskar:2,volante:6,karu:6,condor:6},
 frusta:{guerriero:25,golem:15,duskar:7,volante:12}, // Karu si affronta sull'aliante, senza frusta
 pietra:{guerriero:40,golem:20,duskar:7,volante:11},
 brace:{guerriero:50,golem:25,duskar:9,volante:11}, // piu' la bruciatura (frusta.js)
 schianto:{guerriero:100,golem:35,duskar:14,volante:17} // tarati perche' Duskar e il guerriero alato durino quanto prima
};
function schegge(g,x,y,quante,tinte,forza=3){
 g.schegge??=[];
 for(let i=0;i<quante;i++)g.schegge.push({x,y,vx:random.uniform(-forza,forza),vy:random.uniform(-forza*1.3,.4),nata:due,vita:random.uniform(260,560),l:random.randint(2,5),tinta:random.choice(tinte)})
}
function disegnaSchegge(g){
 if(!g.schegge?.length)return;
 const ctx=g.screen.ctx;
 g.schegge=g.schegge.filter(s=>due-s.nata<s.vita);
 for(const s of g.schegge){
  s.x+=s.vx;s.y+=s.vy;s.vy+=.22;
  ctx.globalAlpha=min(1,2*(1-(due-s.nata)/s.vita));ctx.fillStyle=s.tinta;ctx.fillRect(int(s.x),int(s.y),s.l,s.l)
 }
 ctx.globalAlpha=1
}
const LAMPO=['#fffbe0','#ffe45c','#ffae27'];
// Con la pietra (frusta.js) la frusta fa piu' male; lo schianto colpisce anche tutt'intorno.
const DANNI_FRUSTA=g=>g.pietra>1?DANNI.brace:g.pietra?DANNI.pietra:DANNI.frusta;
// La frusta colpisce solo dal lato in cui guarda Jonny, mentre e' distesa,
// e ogni frustata ferisce lo stesso nemico una volta sola.
function frustataColpisce(g){
 const quando=g.last_whip_time,t=due-quando,id=g.current_background;
 if(!(quando>0)||t<130||t>330||id===2||g.is_on_canoa||!g.animazione||g.animazione.scena!==id)return;
 if(g.frustati?.quando!==quando)g.frustati={quando,chi:new Set()};
 const verso=g.animazione.verso,x=verso>0?g.jonny_x+34:g.jonny_x-62;
 colpisciConFrusta(g,pygame.Rect(x,g.jonny_y+15,g.pietra?104:96,80),g.frustati.chi,DANNI_FRUSTA(g),verso)
}
// chi = gia' colpiti da questa mossa; d = danni ai nemici con la barra (null: solo i piccoli); centro = punto dello schianto.
function colpisciConFrusta(g,area,chi,d,verso,centro=null){
 const id=g.current_background,x=area.x;
 const colpita=(nome,rx,ry,w,h,danno=0)=>{
  if(chi.has(nome)||!area.colliderect(pygame.Rect(rx,ry,w,h)))return false;
  chi.add(nome);
  const X=centro!=null?max(rx+8,min(rx+w-8,centro)):verso>0?max(rx+8,min(x+92,rx+w/2)):min(rx+w-8,max(x+4,rx+w/2)),Y=centro!=null?max(ry+20,area.y+40):g.jonny_y+50;
  schegge(g,X,Y,centro!=null?20:9,g.pietra>1?['#fffbe0','#ffe45c','#ff8a2a','#ef3524']:LAMPO,centro!=null?5:3);
  if(g.pietra&&danno)numeroFrusta(g,X,Y-20,danno,centro!=null);
  return true
 };
 if(id===0&&g.snake_alive&&colpita('serpente',g.snake.x+10,g.snake.y+20,80,80))g.snake_alive=false;
 const s=g.mostro_scimmia_data;
 if(id===1&&s.alive&&colpita('scimmia',s.x,s.y,100,120)){s.alive=false;g.score+=400}
 if(id===3&&g.nemico.alive&&colpita('soldato',g.nemico.x,g.nemico.y,80,100))g.nemico.alive=false;
 if(id===7&&g.pipistrelli)for(const p of g.pipistrelli)if(p.alive&&colpita(p,p.x,p.y,80,80)){
  p.alive=false;schegge(g,p.x+40,p.y+40,16,['#3a2145','#6b3f7d','#1d1026']);
  if(g.pietra)p.spinta=centro!=null?[(p.x+40<centro?-1:1)*.42,.75]:[verso*.38,.42] // sbalzato via
 }
 if(!d)return;
 const i=g.duello_indiano1;
 if(id===4&&i.alive&&colpita('guerriero',i.x,i.y,i.width,i.height,d.guerriero)){i.life-=d.guerriero;if(i.life<=0)i.alive=false}
 if(id===5&&golemVulnerabile(g)&&colpita('golem',g.golem_data.x+20,g.golem_data.y,160,300,d.golem))g.golem_data.life-=d.golem;
 if(id===10&&g.boss_life>0&&g.duskar?.stato!=='ritorna'&&colpita('duskar',g.boss_fermo_x+70,g.boss_fermo_y+40,160,310,d.duskar)){
  g.boss_life-=d.duskar;if(centro!=null)g.duskar.spinta={da:due,v:(g.duskar.x<g.jonny_x+34?-1:1)*5}
 }
 if(g.mostro_volante_attivo&&g.mostro_volante_vita>0&&(id===11||id===17)&&colpita('volante',g.mostro_volante_x,g.mostro_volante_y,205,200,d.volante)){
  g.mostro_volante_vita-=d.volante;if(g.pietra>1)accendi(g)
 }
}
// Lampo bianco di chi viene colpito: lo stesso disegno sommato a se stesso (piu' leggero di un filtro).
function lampeggia(ctx,quanto,disegna){
 disegna();
 if(!quanto)return;
 ctx.save();ctx.globalAlpha*=quanto;ctx.globalCompositeOperation='lighter';disegna();ctx.restore()
}
// Tremolio dello schermo: sposta la tela dentro la cornice, senza ridisegnare nulla.
function scuoti(g,forza,durata,terra=false){
 const s=g.scossa;
 if(s&&due-s.da<s.durata&&s.forza*(1-(due-s.da)/s.durata)>forza)return; // non spegne una scossa piu' forte
 g.scossa={forza,durata,terra,da:due}
}
function spostaTela(x,y,zoom=1){
 const s=$('canvas').style,v=x||y?`translate(${x/8}%,${y/6}%) scale(${zoom})`:'';
 if(s.transform!==v)s.transform=v
}
function applicaScossa(g){
 const s=g.scossa,t=s?due-s.da:1e9;
 if(!s||t>=s.durata){spostaTela(0,0);return}
 const f=s.forza*(1-t/s.durata),x=random.uniform(-f,f)*(s.terra?.35:1),y=s.terra?Math.cos(t/21)*f:random.uniform(-f,f);
 spostaTela(x.toFixed(1),y.toFixed(1),(1+f/290).toFixed(4)) // quel tanto di ingrandimento copre i bordi
}
