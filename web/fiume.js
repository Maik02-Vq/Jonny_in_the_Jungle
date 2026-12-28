'use strict';
// ---- La canoa: pezzi da raccogliere (scena 13), molo (14) e discesa del fiume (15 e 16) ----
// I pezzi disegnati stanno in canoa_pezzi.png (canoa.py); il montaggio dall'alto e' in cantiere.js.
const LISTA_CANOA=['asse_a','asse_b','corda','resina','pagaia'];
const POSTI_CANOA={asse_a:[214,346],corda:[292,250],asse_b:[398,346],resina:[490,248],pagaia:[672,346]}; // due si prendono saltando
const PELO=70,SPRUZZI=['#eafffb','#8fdcf0','#ffffff'];                     // PELO: linea d'acqua sotto il perno della canoa
const pienaCanoa=()=>({presi:[...LISTA_CANOA],qualita:1,riparata:true});
function pezzoCanoa(ctx,nome,x,y,a=0,sx=1,sy=sx){ // perno del pezzo in x,y
 const [px,py,w,h,ox,oy]=CANOA[nome];
 ctx.save();ctx.translate(x,y);ctx.rotate(a*RAD);ctx.scale(sx,sy);ctx.drawImage(images['canoa_pezzi.png'].img,px,py,w,h,-ox,-oy,w,h);ctx.restore()
}
const nellaFigura=(ctx,nome,a=0,dx=0,dy=0)=>pezzoCanoa(ctx,nome,CANOA[nome][6]+dx,CANOA[nome][7]+dy,a);

// ---- Piranha -------------------------------------------------------------------------------
// verso 1 = guarda a sinistra; morso da 0 (chiuso) a 1 (spalancato); x,y = centro del corpo.
function mostroPiranha(ctx,x,y,{a=0,morso=0,verso=1,k=.8,rabbia=.6,lampo=0}={}){
 const t=due+x;
 ctx.save();ctx.translate(x,y);ctx.scale(verso*k,k);ctx.rotate(a*RAD);ctx.translate(-42,-48);ctx.imageSmoothingEnabled=false;
 lampeggia(ctx,lampo,()=>{
  nellaFigura(ctx,'p_coda',22*Math.sin(t/45));
  nellaFigura(ctx,'p_zampa2',18*Math.sin(t/60+1));
  nellaFigura(ctx,'p_mandibola',-34*morso);
  nellaFigura(ctx,'p_corpo',-7*morso);
  nellaFigura(ctx,'p_zampa1',20*Math.sin(t/60))
 });
 ctx.globalCompositeOperation='lighter';alone(ctx,28,35,15+4*Math.sin(t/70),'255,60,30',rabbia);
 ctx.restore()
}
// Sotto il pelo dell'acqua: ombra che guizza, pinna fuori, scia a V e occhi accesi.
function ombraPiranha(ctx,x,y,verso,k=1,rabbia=.4){
 const c=Math.sin((due+x*3)/75);
 ctx.save();ctx.translate(x,y);ctx.scale(verso*k,k);
 ctx.fillStyle='rgba(4,26,36,.5)';ctx.beginPath();ctx.ellipse(0,6,25,8,0,0,7);ctx.fill();
 ctx.beginPath();ctx.moveTo(20,6);ctx.lineTo(39,-1+5*c);ctx.lineTo(39,13+5*c);ctx.fill();
 ctx.strokeStyle='rgba(232,255,250,.6)';ctx.lineWidth=2;
 for(const l of[-1,1]){ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(44,l*(9+2*c));ctx.stroke()}
 ctx.fillStyle='#26122c';ctx.beginPath();ctx.moveTo(-9,1);ctx.lineTo(6,-17);ctx.lineTo(12,1);ctx.fill();
 ctx.fillStyle='#c8452e';ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(5,-13);ctx.lineTo(9,0);ctx.fill();
 ctx.globalCompositeOperation='lighter';alone(ctx,-19,4,8,'255,60,30',rabbia);alone(ctx,-13,8,7,'255,60,30',rabbia*.8);
 ctx.restore()
}
function bolle(ctx,x,y,u){ // qualcosa sta per uscire
 for(let i=0;i<10;i++){const q=(due/330+caso(i))%1;ctx.globalAlpha=u*(1-q);ctx.fillStyle='#eafffb';const l=2+int(caso(i+6)*4);ctx.fillRect(int(x-26+caso(i+3)*52),int(y+7-q*15),l,l)}
 ctx.globalAlpha=u;ctx.strokeStyle='#eafffb';ctx.lineWidth=2;for(const r of[12+20*u,24+26*u]){ctx.beginPath();ctx.ellipse(x,y+4,r,r*.24,0,0,7);ctx.stroke()}ctx.globalAlpha=1
}
function tuffo(g,x,y,forza=4.4,n=18){schegge(g,x,y-3,n,SPRUZZI,forza);(g.cerchi??=[]).push({x,y,da:due})}
function disegnaCerchi(g){
 const ctx=g.screen.ctx;g.cerchi=(g.cerchi??[]).filter(c=>due-c.da<900);
 for(const c of g.cerchi){const u=(due-c.da)/900;ctx.globalAlpha=1-u;ctx.strokeStyle='#eafffb';ctx.lineWidth=2;for(const r of[10+46*u,4+24*u]){ctx.beginPath();ctx.ellipse(c.x,c.y+4,r,r*.24,0,0,7);ctx.stroke()}}
 ctx.globalAlpha=1
}

// ---- Scena 13: i cinque pezzi e i piranha sotto il ponte --------------------------------------
const PIRANHA_X=[345,440,535],PELO_Y=520;
function disegnaPiranha(g){ // davanti a Jonny: saltano fra lui e chi guarda
 if(g.current_background!==13){g.piranha=null;return}
 const ctx=g.screen.ctx,v=g.piranha??=PIRANHA_X.map((x,i)=>({x,da:due+1300+i*850,stato:'giu'}));
 disegnaCerchi(g);
 for(const p of v){
  const t=due-p.da;
  if(p.stato==='giu'){
   if(t<-700){const giro=(due/1000+p.x)*1.1,x=p.x+34*Math.sin(giro);ombraPiranha(ctx,x,PELO_Y+12,Math.cos(giro)<0?1:-1,.85)}
   else{const u=min(1,1+t/700);ombraPiranha(ctx,p.x,PELO_Y+12,1,.85*(1-.4*u),.5+.5*u);bolle(ctx,p.x,PELO_Y,u)}
   if(t>=0){Object.assign(p,{stato:'su',da:due,preso:false,verso:g.jonny_x+34<p.x?1:-1});suono('pirana_salto',.5);tuffo(g,p.x,PELO_Y,4.8)}
   continue
  }
  const u=t/1250;
  if(u>=1){p.stato='giu';p.da=due+random.randint(1700,3200);suono('acqua_tuffo',.4);tuffo(g,p.x,PELO_Y,4);continue}
  const y=PELO_Y+34-262*4*u*(1-u),morso=u<.32?.35:abs(Math.cos((u-.32)*21));
  if(volta2(p,'morde'+p.da,u>.4))suono('pirana_morso',.25);
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,PELO_Y+4);ctx.clip();
  mostroPiranha(ctx,p.x+4*Math.sin(t/90),y,{a:tra(72,-72,fascia01(u,.3,.72)),morso,verso:p.verso,k:.82,rabbia:.9});ctx.restore();
  ctx.fillStyle='#d8fbff';for(let i=0;i<9;i++){const q=(t/480+caso(i))%1;ctx.globalAlpha=(1-q)*.85;ctx.fillRect(int(p.x-20+caso(i+5)*40),int(y+22+q*50),3,4)}ctx.globalAlpha=1;
  if(!p.preso&&!invulnerabile(g)&&abs(g.jonny_x+34-p.x)<38&&abs(g.jonny_y+52-y)<56){p.preso=true;g.life-=20;suono('pirana_morso',.6)}
 }
}
const ICONA={asse_a:['assetta',.62],asse_b:['assetta',.62],corda:['corda',.72],resina:['resina',.68],pagaia:['pagaia',.24]};
function iconaPezzo(ctx,nome,x,y,k=1,a){const [p,s]=ICONA[nome];pezzoCanoa(ctx,p,x,y,a??(nome==='pagaia'?-42:nome==='asse_b'?12:nome==='asse_a'?-12:0),s*k)}
function disegnaRaccolta(g){ // riquadri in alto a destra: grigi finche' manca il pezzo
 const ctx=g.screen.ctx,c=g.canoa;
 LISTA_CANOA.forEach((n,i)=>{
  const x=556+i*50,y=16,q=due-(c.quando?.[n]??-1e9),preso=c.presi.includes(n),k=q<300?1+.35*Math.sin(q/300*Math.PI):1;
  cornice(ctx,x,y,38,38);if(preso){ctx.fillStyle='#3f7a3a';ctx.fillRect(x,y,38,38)}
  ctx.globalAlpha=preso?1:.4;iconaPezzo(ctx,n,x+19,y+19,k);ctx.globalAlpha=1
 })
}
function raccogliCanoa(g){
 if(g.current_background!==13)return;
 g.canoa??={presi:[],qualita:0,riparata:false,quando:{}};
 const c=g.canoa,ctx=g.screen.ctx;
 if(c.riparata)return;
 for(const n of LISTA_CANOA){
  if(c.presi.includes(n))continue;
  const [x,y0]=POSTI_CANOA[n],y=y0+Math.round(5*Math.sin(due/330+x));
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y,46+4*Math.sin(due/200),'255,214,90',.55);ctx.restore();
  iconaPezzo(ctx,n,x,y,n==='pagaia'?1.3:1.15);
  for(let i=0;i<3;i++){const v=(due/900+i/3+x)%1,m=Math.floor(due/900+i/3+x)+i*11;stella(ctx,x-24+caso(m)*48,y-20+caso(m+5)*40,Math.round(5*Math.sin(v*Math.PI)))}
  if(abs(g.jonny_x+34-x)<40&&g.jonny_y<y+16&&g.jonny_y+96>y){
   c.presi.push(n);c.quando[n]=due;g.score+=50;suono('pezzo',.6);schegge(g,x,y,14,['#fff3b0','#ffd84a','#ffffff'],3.6)
  }
 }
 const tutti=c.presi.length===LISTA_CANOA.length;
 disegnaRaccolta(g);
 if(!tutti&&g.jonny_x>670){consiglio(g,'FIND ALL THE CANOE PARTS!');const x=LISTA_CANOA.filter(n=>!c.presi.includes(n)).map(n=>POSTI_CANOA[n])[0];ctx.save();ctx.translate(x[0],x[1]-34);ctx.rotate(Math.PI/2);frecciaDestra(ctx,-20,0);ctx.restore()}
 else if(due-(g.fiumeDa??=due)<4200&&!c.presi.length)consiglio(g,'COLLECT 5 PARTS FOR THE CANOE');
 if(tutti)frecciaDestra(ctx,745,335)
}

// ---- Tasti ------------------------------------------------------------------------------------
function tastiCanoa(g){
 const id=g.current_background,f=g.fiume;
 if(id===13&&g.canoa&&!g.canoa.riparata&&g.canoa.presi.length<LISTA_CANOA.length)g.jonny_x=min(g.jonny_x,700);
 if(id<14||id>16||!f)return;
 if(id!==14||g.is_on_canoa)g.scatto=null;
 if(id===14&&g.is_on_canoa)g.keys={ArrowRight:g.canoa_x>770}; // si parte con Spazio; si cambia scena quando la canoa e' uscita
 if(id===14&&!g.is_on_canoa){
  if(f.sale||f.pronta){g.keys={};return}
  if(g.canoa?.riparata)return;
  g.jonny_x=min(g.jonny_x,MOLO_FINE);
  if(vicinoCanoa(g)&&tap.KeyS&&!g.is_jumping){f.pronta=due;suono('presa',.4)}
  if(g.jonny_x>300)delete keys.KeyS
 }
}
const MOLO_FINE=388,vicinoCanoa=g=>g.jonny_x>MOLO_FINE-70;

// ---- Canoa e Jonny che rema -----------------------------------------------------------------
const qualita=g=>g.canoa?.qualita??1,fragile=g=>1+.5*(1-qualita(g));
function nuovoFiume(g,id){
 g.fiume={scena:id,da:due,v:0,fase:0,colpo:-1e9,para:0,guardia:3,rotta:0,ricarica:0,respinta:-1e9,onde:[],fatti:{}};g.schegge=[];g.cerchi=[];g.jonny_y=350;g.is_jumping=false;g.jump_count=15;
 if(id===14){g.canoa_x=500;g.is_on_canoa=false;g.canoa??={presi:[...LISTA_CANOA],qualita:0,riparata:false}}
 else{g.is_on_canoa=true;g.canoa??=pienaCanoa();g.canoa_x=100}
 return g.fiume
}
const centro=g=>[g.canoa_x+105,g.canoa_y+PELO-25+Math.round(6*(1-qualita(g)))]; // perno dello scafo
function muoviCanoa(g,f,limite){
 guardia(g,f);
 const verso=f.para?0:(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0),massima=3.1+1.3*qualita(g);
 f.v+=(verso*massima-f.v)*(verso?.075:.035);if(abs(f.v)<.05)f.v=0;
 g.canoa_x+=f.v;
 if(g.canoa_x<20){g.canoa_x=20;f.v=0}
 if(g.canoa_x>limite){g.canoa_x=limite;f.v=min(0,f.v)}
 const prima=f.fase;
 if(verso){
  f.fase=mod(f.fase+verso*.2,16);
  const p=Math.floor(prima/8),q=Math.floor(f.fase/8);
  if(p!==q){suono('pagaiata',.3,250);const [cx,cy]=centro(g);schegge(g,cx+34*verso,cy+(q?8:30),7,SPRUZZI,2.3)}
 }
 if(tap.KeyS&&due-f.colpo>400){f.colpo=due;f.para=0;f.verso=bersaglio(f,g.jonny_x+34);suono('fendente',.45)}
 if(abs(f.v)>1.2&&due-(f.scia??0)>110){f.scia=due;f.onde.push({x:centro(g)[0]-f.v*20,y:centro(g)[1]+27,da:due,v:-f.v*.25,l:random.randint(14,34)})}
 [g.jonny_x,g.jonny_y]=[g.canoa_x+65,g.canoa_y-20]
}
function bersaglio(f,x){ // la pagaia va dalla parte del nemico piu' vicino
 const n=[...(f.croc&&f.croc.stato!=='fugge'?[f.croc]:[]),...(f.piranha??[]).filter(p=>p.stato==='salta'||p.stato==='mira'),...(f.rami??[])].sort((a,b)=>abs(a.x-x)-abs(b.x-x))[0];
 return n&&n.x<x-6?-1:1
}
const pagaiaViva=f=>due-f.colpo>30&&due-f.colpo<320;
// Parata: A tiene la pagaia davanti. Regge tre colpi e si ricarica quando la si abbassa;
// alzata all'ultimo momento non si consuma e respinge chi attacca.
function guardia(g,f){
 if(!g.keys.KeyA){f.para=0;f.rompi=false}
 else if(!f.para&&!f.rompi&&f.guardia>0&&due>f.rotta&&due-f.colpo>300){f.para=due;f.verso=bersaglio(f,g.jonny_x+34);suono('legno_prendi',.35)}
 if(f.para)f.ricarica=due;
 else if(f.guardia<3&&due-f.ricarica>1300){f.guardia++;f.ricarica=due}
}
function parato(g,f,x,y){ // 0 = colpito, 1 = parato, 2 = parato al volo
 if(!f.para)return 0;
 const volo=due-f.para<420;
 f.respinta=due;f.verso=x<g.jonny_x+28?-1:1;scuoti(g,3,130);suono('pagaiata_colpo',.55);schegge(g,x,y,14,volo?['#ffffff','#fff08a','#ffd84a']:['#e8c98a','#ffffff','#c98a4a'],4.4);
 if(volo){f.detto={testo:'PERFECT BLOCK!',da:due,ok:true};return 2}
 if(--f.guardia<=0){f.para=0;f.rompi=true;f.rotta=due+900;f.ricarica=due;f.detto={testo:'GUARD BROKEN!',da:due};suono('legno_spezza',.5)}
 return 1
}
function disegnaCanoa(g,f){
 const ctx=g.screen.ctx,[cx,cy]=centro(g),t=due/1000,q=qualita(g),h=g.colpito,th=h?due-h.da:1e9,urto=th<500?Math.sin(th/40)*5*(1-th/500):0;
 const rema=(g.keys.ArrowRight||g.keys.ArrowLeft)&&abs(f.v)>.2,dy=2.4*Math.sin(t*1.9)+(rema?1.2*Math.sin(f.fase*Math.PI/4):0),a=1.3*Math.sin(t*1.4+1)-f.v*.55+urto;
 f.onde=f.onde.filter(o=>due-o.da<1500); // scia che si allarga e svanisce
 for(const o of f.onde){const u=(due-o.da)/1500;o.x+=o.v;ctx.globalAlpha=.6*(1-u);ctx.fillStyle='#e6fff8';ctx.fillRect(int(o.x-o.l*(1+u)/2),int(o.y-3-5*u),int(o.l*(1+u)),2);ctx.fillRect(int(o.x-o.l*(1+u)*.4),int(o.y+4+8*u),int(o.l*(1+u)*.8),2)}
 ctx.globalAlpha=1;
 const foglio=images['canoa_pezzi.png'].img,[sx,sy,w,sh]=CANOA.davanti; // riflesso capovolto a strisce
 for(let i=0;i<11;i++){ctx.globalAlpha=.3*(1-i/12);ctx.drawImage(foglio,sx,sy+sh-4-i*4,w,4,int(cx-116+3*Math.sin(t*3+i*.8)),int(cy+27+i*3),w,3)}
 ctx.globalAlpha=1;ctx.fillStyle='rgba(4,26,36,.35)';ctx.beginPath();ctx.ellipse(cx,cy+27,98,7,0,0,7);ctx.fill();
 ctx.save();ctx.translate(cx,cy+dy);ctx.rotate(a*RAD);ctx.imageSmoothingEnabled=false;
 pezzoCanoa(ctx,'dietro',0,0);
 const tc=due-f.colpo,colpo=tc<300,para=f.para&&!colpo,festa=f.festa&&due-f.festa<1800;
 const jonny=()=>{
  if(colpo)fotogramma('rema_colpo',min(4,int(tc/55)),ctx,-44,-60,f.verso??1,44);
  else if(para)fotogramma('rema_para',due-f.respinta<170?2:due-f.para<60?0:1,ctx,-44-(due-f.respinta<170?4*(f.verso??1):0),-60,f.verso??1,44);
  else if(festa)fotogramma('rema_festa',Math.floor(due/110)%4,ctx,-44,-60);
  else if(rema)fotogramma('rema',Math.floor(f.fase),ctx,-44,-60);
  else fotogramma('rema_fermo',Math.floor(due/170)%8,ctx,-44,-60)
 };
 if(th>COLPITO_MS&&invulnerabile(g)&&Math.floor(due/50)%2){ctx.globalAlpha=.45;jonny();ctx.globalAlpha=1}
 else lampeggia(ctx,th<110?1:0,jonny);
 pezzoCanoa(ctx,'davanti',0,0);
 if(rema&&!colpo&&!festa&&!para)fotogramma('rema_d',Math.floor(f.fase),ctx,-44,-60);
 if(colpo&&tc>50){ctx.globalAlpha=.75*(1-tc/300);ctx.strokeStyle='#ffffff';ctx.lineWidth=5;ctx.beginPath();const s=f.verso??1;ctx.arc(-6,-28,58,s>0?-1.7:Math.PI-.5,s>0?.5:Math.PI+1.7);ctx.stroke();ctx.globalAlpha=1}
 if(para){ // riflesso di guardia
  const v=f.verso??1,k=due-f.respinta<170?1:.45+.15*Math.sin(due/90);ctx.globalAlpha=k;ctx.strokeStyle='#fff3b0';ctx.lineWidth=4;ctx.beginPath();ctx.arc(-6,-26,46,v>0?-1.25:Math.PI-.55,v>0?.55:Math.PI+1.25);ctx.stroke();ctx.globalAlpha=1
 }
 if(para||f.guardia<3)for(let i=0;i<3;i++){ctx.fillStyle='#26122c';ctx.fillRect(-32+i*18,-84,15,9);ctx.fillStyle=i<f.guardia?'#ffd84a':'#5a4a5a';ctx.fillRect(-30+i*18,-82,11,5)}
 if(q<.98){ // montata male: zampilli dalle fessure
  ctx.fillStyle='#bfefff';const n=Math.round(1+4*(1-q));
  for(let i=0;i<n;i++)for(let j=0;j<5;j++){const u=(t*1.7+j/5+i*.13)%1;ctx.globalAlpha=.9*(1-u);ctx.fillRect(int(-66+i*37+u*9),int(-2-26*4*u*(1-u)*.6),3,4)}ctx.globalAlpha=1
 }
 ctx.restore();
 ctx.fillStyle='rgba(232,255,250,.75)';for(let i=0;i<26;i++){const x=cx-92+i*7.2,v=Math.sin(t*4+i*1.3);if(v>-.2)ctx.fillRect(int(x),int(cy+24+v*1.5+abs(i-13)*-.12),5,2)} // schiuma
}

// ---- Scena 15: branchi di piranha e rami che cadono --------------------------------------------
const ONDATE=[[[-1],[1]],[[1],[-1],[1]],[[-1],[1],[1],[-1]],[[1],[-1],[0,'capo']]];
function nuovoPiranha(f,i,lato,capo){
 return{x:lato<0?-60-i*50:860+i*50,y:random.randint(486,520),lato:lato||1,capo,vita:capo?3:1,salti:capo?5:2,k:capo?1.35:.85,stato:'nuota',pronto:due+1100+i*620+(capo?900:0),fase:i*1.7}
}
function muoviPiranha(g,f,p){
 const [cx]=centro(g),jx=g.jonny_x+34,t=due-p.da;
 if(p.stato==='nuota'){
  if(cx+p.lato*150>750||cx+p.lato*150<50)p.lato*=-1; // vicino alla riva passa dall'altra parte
  const meta=max(45,min(755,cx+p.lato*(p.capo?205:150)+46*Math.sin(due/620+p.fase))),dx=meta-p.x;
  p.x+=max(-6,min(6,dx*.05));p.verso=p.x>jx?1:-1;
  if(due>p.pronto&&abs(dx)<60&&p.x>30&&p.x<770)Object.assign(p,{stato:'mira',da:due})
 }else if(p.stato==='mira'){if(t>(p.capo?620:480)){Object.assign(p,{stato:'salta',da:due,x0:p.x,x1:jx+f.v*13,preso:false,durata:p.capo?1150:950});p.salti--;suono('pirana_salto',p.capo?.7:.45);tuffo(g,p.x,p.y,p.capo?6:4.6,p.capo?30:18)}}
 else if(p.stato==='salta'){
  const u=t/p.durata,arco=4*u*(1-u);p.x=tra(p.x0,p.x1+(p.x1-p.x0),u);p.alto=p.y+20-(p.capo?200:182)*arco;p.u=u;
  if(volta2(p,'m'+p.da,u>.36))suono('pirana_morso',.3);
  if(u>.12&&u<.85&&pagaiaViva(f)&&abs(p.x-jx)<(p.capo?135:112)&&abs(p.alto-(g.jonny_y+30))<115){suono('pagaiata_colpo',.6);scuoti(g,3,120);respingi(g,f,p,jx,1);return}
  if(!p.preso&&u>.28&&u<.72&&!invulnerabile(g)&&abs(p.x-jx)<(p.capo?46:36)&&abs(p.alto-(g.jonny_y+36))<54){
   const k=parato(g,f,p.x,p.alto);if(k){respingi(g,f,p,jx,k-1);return}
   p.preso=true;g.life-=Math.round((p.capo?12:8)*fragile(g));suono('pirana_morso',.65)
  }
  if(u>=1){tuffo(g,p.x,p.y);suono('acqua_tuffo',.35);p.lato*=-1;Object.assign(p,p.salti>0?{stato:'nuota',pronto:due+random.randint(900,1700)}:{stato:'via',da:due})}
 }else if(p.stato==='rimbalza'){const u=t/520;p.x=p.x0+p.vx*150*u;p.alto=p.y0+(p.y-p.y0)*u-60*4*u*(1-u);if(u>=1){tuffo(g,p.x,p.y,5);p.salti=max(1,p.salti);Object.assign(p,{stato:'nuota',pronto:due+900})}}
 else if(p.stato==='volato'){const u=t/900;p.x=p.x0+p.vx*420*u;p.alto=p.y0-230*u+430*u*u;if(p.alto>p.y&&u>.4){tuffo(g,p.x,p.y,4);p.stato='fine'}if(u>=1.2)p.stato='fine'}
 else if(p.stato==='via'){p.x+=p.lato*5;p.verso=-p.lato;if(p.x<-70||p.x>870)p.stato='fine'}
}
function respingi(g,f,p,jx,danno){ // colpito o parato: vola via, oppure torna in acqua
 schegge(g,p.x,p.alto,14,['#ffffff','#fff08a','#ffae27'],4.4);p.vita-=danno;
 const v=p.x<jx?-1:1;p.lato=v;Object.assign(p,{stato:p.vita>0?'rimbalza':'volato',da:due,x0:p.x,y0:p.alto,vx:v});
 if(p.vita<=0){const n=p.capo?100:25;g.score+=n;f.punti=[...(f.punti??[]),{x:p.x,y:p.alto,da:due,n}]}
}
const sottacqua=p=>p.stato==='nuota'||p.stato==='mira'||p.stato==='via';
function disegnaPiranhaFiume(ctx,p){
 if(sottacqua(p)){
  const u=p.stato==='mira'?min(1,(due-p.da)/400):0;ombraPiranha(ctx,p.x,p.y,p.verso??1,p.k*(1-.25*u),.35+.6*u);if(u){bolle(ctx,p.x,p.y-6,u);const e=scritta('!',4,'#ffe45c','#ef3524');ctx.drawImage(e,int(p.x-e.width/2),int(p.y-62))}return
 }
 if(p.stato==='fine')return;
 ctx.save();if(p.stato==='salta'){ctx.beginPath();ctx.rect(0,0,800,p.y+6);ctx.clip()}
 const v=p.stato==='salta'?(p.x1<p.x0?1:-1):-p.vx,colpito=p.stato!=='salta';
 mostroPiranha(ctx,p.x,p.alto,{verso:v,k:p.k,a:colpito?(due-p.da)*.9*v:tra(58,-62,p.u),morso:colpito?.7:p.u<.25?.4:abs(Math.cos((p.u-.25)*17)),rabbia:colpito?.2:.95,lampo:colpito&&due-p.da<90?1:0});ctx.restore();
 if(!colpito){ctx.fillStyle='#d8fbff';for(let i=0;i<9;i++){const q=(due/420+caso(i))%1;ctx.globalAlpha=(1-q)*.85;ctx.fillRect(int(p.x-20+caso(i+5)*40),int(p.alto+18+q*44),3,4)}ctx.globalAlpha=1}
}
function ramiFiume(g,f){
 const ctx=g.screen.ctx,jx=g.jonny_x+34;f.rami??=[];f.ramo??=due+4200;
 if(due>f.ramo&&!f.finito){f.ramo=due+random.randint(4300,6500);f.rami.push({x:max(60,min(740,jx+f.v*16+random.randint(-40,40))),da:due});suono('ramo',.5)}
 for(const r of f.rami){
  const t=due-r.da;
  if(t<950){ // un'ombra e qualche foglia avvisano dove cade
   const u=t/950;ctx.fillStyle='rgba(4,20,26,'+.45*u+')';ctx.beginPath();ctx.ellipse(r.x,454,20+34*u,5+6*u,0,0,7);ctx.fill();
   for(let i=0;i<7;i++){const q=u*1.4-caso(i)*.4;if(q>0&&q<1){ctx.fillStyle=i%2?'#7fc742':'#4c9a3a';ctx.fillRect(int(r.x-40+caso(i+4)*80+12*Math.sin(q*9+i)),int(q*430),6,3)}}
   if(Math.floor(t/120)%2){const s=scritta('!',4,'#ffe45c','#ef3524');ctx.drawImage(s,int(r.x-s.width/2),70)}
   continue
  }
  const s=(t-950)/1000;r.y=-60+260*s+520*s*s;
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(Math.sin(t/170)*.35);ctx.imageSmoothingEnabled=false;ctx.drawImage(g.rami_image.img,-50,-50,100,100);ctx.restore();
  if(pagaiaViva(f)&&abs(r.x-jx)<105&&r.y>230&&r.y<430){r.fine=true;g.score+=10;suono('legno_spezza',.6);schegge(g,r.x,r.y,24,['#8a5a2a','#c98a4a','#5fae3a','#fff3b0'],5)}
  else if(!invulnerabile(g)&&abs(r.x-jx)<52&&r.y>330&&r.y<430){r.fine=true;if(!parato(g,f,r.x,r.y-20))g.life-=Math.round(12*fragile(g));suono('legno_spezza',.6);schegge(g,r.x,r.y,20,['#8a5a2a','#c98a4a','#5fae3a'],4)}
  else if(r.y>455){r.fine=true;suono('acqua_tuffo',.5);tuffo(g,r.x,458,5.4,24)}
 }
 f.rami=f.rami.filter(r=>!r.fine)
}
function rapide(g,f){
 if(!f.finito&&(!f.piranha||f.piranha.every(p=>p.stato==='fine'))&&due-f.da>900){
  f.onda=(f.onda??-1)+1;
  if(f.onda<ONDATE.length)f.piranha=ONDATE[f.onda].map(([l,capo],i)=>nuovoPiranha(f,i,l,!!capo));
  else{f.finito=due;f.festa=due;g.score+=100;suono('vittoria',.35)}
 }
 for(const p of f.piranha??[])muoviPiranha(g,f,p)
}

// ---- Scena 16: il coccodrillo --------------------------------------------------------------------
// Punto di riferimento: il muso, che arriva sopra la prua. Si ferma a pagaiate mentre e' fuori.
function mostroCoccodrillo(ctx,x,y,{apre=0,a=0,lampo=0,k=1}={}){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(a*RAD);ctx.translate(-20,-62);ctx.imageSmoothingEnabled=false;
 lampeggia(ctx,lampo,()=>{nellaFigura(ctx,'c_corpo');nellaFigura(ctx,'c_mascella',-20+34*apre)});ctx.restore()
}
function coccodrillo(g,f){
 const ctx=g.screen.ctx,[cx]=centro(g),jx=g.jonny_x+34;
 const c=f.croc??={x:860,stato:'nuota',da:due,pronto:due+1500,vita:6,attacchi:0,barra:{life:100}},t=due-c.da;
 const passa=(s,o={})=>Object.assign(c,{stato:s,da:due},o),PELO_C=470;
 c.barra.life=max(0,c.vita)/6*100;
 if(c.stato==='nuota'){
  c.x+=max(-4.5,min(4.5,(min(700,cx+190)-c.x)*.04));
  if(due>c.pronto&&abs(min(700,cx+190)-c.x)<50){passa('mira');suono('croc_ringhio',.5)}
 }else if(c.stato==='mira'){if(t>720){passa('esce',{x0:c.x,x1:cx+26+f.v*8,morso:false,fermo:0});c.attacchi++;tuffo(g,c.x+60,PELO_C,7,34);suono('acqua_tuffo',.7);suono('croc_ruggito',.6)}}
 else if(c.stato==='esce'){
  c.x=tra(c.x0,c.x1,fascia01(t,0,430));
  if(t>470&&!c.morso){c.morso=true;suono('croc_morso',.8);scuoti(g,5,200);schegge(g,c.x+20,400,12,SPRUZZI,4);if(!invulnerabile(g)&&c.x<cx+62&&c.x>cx-110){const k=parato(g,f,c.x+20,392);if(!k)g.life-=Math.round(15*fragile(g));else{c.fermo=k>1?1100:500;c.lampo=due;if(k>1)c.vita--;if(c.vita<=0)passa('scende')}}}
  if(c.stato==='esce'&&t>1650+(c.fermo??0))passa('scende')
 }else if(c.stato==='scende'){if(t>420){tuffo(g,c.x+50,PELO_C,5,22);if(c.vita<=0||c.attacchi>=7)passa('fugge');else passa('nuota',{pronto:due+random.randint(900,1700)})}}
 else if(c.stato==='fugge'){c.x+=6;if(c.x>900&&!f.finito){f.finito=due;f.festa=due;if(c.vita<=0){g.score+=200;f.punti=[{x:640,y:300,da:due,n:200}]}suono('vittoria',.35)}}
 if((c.stato==='esce')&&pagaiaViva(f)&&c.botta!==f.colpo&&t>90&&abs(c.x+20-jx)<150){
  c.botta=f.colpo;c.vita--;c.lampo=due;suono('pagaiata_colpo',.7);scuoti(g,3,130);schegge(g,c.x+24,392,16,['#ffffff','#fff08a','#ffae27'],4.6);
  if(!c.morso)c.morso=true; // colpito in tempo: il morso salta
  if(c.vita<=0){passa('scende');suono('croc_ruggito',.5)}
 }
 const sotto=c.stato==='nuota'||c.stato==='mira'||c.stato==='fugge';
 if(sotto){ // solo occhi, narici e schiena fuori dall'acqua
  const u=c.stato==='mira'?min(1,t/500):0,y=PELO_C+2*Math.sin(due/300),v=c.stato==='fugge'?-1:1;
  ctx.save();ctx.translate(c.x+70,y);ctx.scale(v,1);
  ctx.fillStyle='rgba(4,26,30,.5)';ctx.beginPath();ctx.ellipse(20,8,105,13,0,0,7);ctx.fill();
  ctx.fillStyle='#0f1d2a';ctx.fillRect(-72,-6,16,8);ctx.fillRect(-30,-14,20,16);ctx.fillRect(-10,-7,96,9);for(let i=0;i<7;i++)ctx.fillRect(-4+i*13,-12+i%2*2,8,7);
  ctx.fillStyle='#2f5f68';ctx.fillRect(-70,-4,12,5);ctx.fillRect(-28,-11,16,12);ctx.fillRect(-8,-4,92,5);for(let i=0;i<7;i++)ctx.fillRect(-2+i*13,-9+i%2*2,4,5);
  ctx.fillStyle='#ffe45c';ctx.fillRect(-26,-10,9,7);ctx.fillStyle='#26122c';ctx.fillRect(-23,-10,3,7);
  ctx.globalCompositeOperation='lighter';alone(ctx,-21,-7,18+16*u,'255,120,40',.4+.6*u);ctx.globalCompositeOperation='source-over';
  ctx.strokeStyle='rgba(232,255,250,.6)';ctx.lineWidth=2;for(const l of[-1,1]){ctx.beginPath();ctx.moveTo(-76,3);ctx.lineTo(130,3+l*13);ctx.stroke()}
  ctx.restore();if(u){bolle(ctx,c.x+10,PELO_C-4,u);const e=scritta('!',5,'#ffe45c','#ef3524');ctx.drawImage(e,int(c.x+34-e.width/2),PELO_C-82)}
 }else{
  const su=c.stato==='esce'?fascia01(t,0,260):1-fascia01(t,0,420),apre=c.stato==='scende'?.25:t<430?fascia01(t,0,200):t<500?1-fascia01(t,430,490):.12+.1*abs(Math.sin(t/90));
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,PELO_C+4);ctx.clip();
  mostroCoccodrillo(ctx,c.x,tra(540,400,su),{apre,a:tra(26,7,su)+(t>500?2*Math.sin(t/60):0),lampo:due-(c.lampo??-1e9)<90?1:0});ctx.restore();
  ctx.fillStyle='rgba(232,255,250,.8)';for(let i=0;i<22;i++){const v=Math.sin(due/90+i*1.7);ctx.fillRect(int(c.x+30+i*10+v*3),int(PELO_C+v*3),8,3)}
 }
 if(!f.finito&&c.stato!=='fugge')barraNemico(g,c.barra,540,40,220,'CROCODILE')
}

// ---- Tutto insieme --------------------------------------------------------------------------
function disegnaFiume(g){ // chiamata da player.js prima della barra della vita
 const id=g.current_background,ctx=g.screen.ctx;
 if(id<14||id>16){g.fiume=null;return}
 const f=g.fiume?.scena===id?g.fiume:nuovoFiume(g,id),t=due-f.da;
 if(id===14)moloCanoa(g,f);
 else{
  muoviCanoa(g,f,f.finito?900:id===15?590:330);
  if(id===15){
   rapide(g,f);
   for(const p of f.piranha??[])if(p.stato==='via'||p.y<492&&sottacqua(p))disegnaPiranhaFiume(ctx,p);
   disegnaCerchi(g);disegnaCanoa(g,f);ramiFiume(g,f);
   for(const p of f.piranha??[])if(p.stato!=='via'&&!(p.y<492&&sottacqua(p)))disegnaPiranhaFiume(ctx,p)
  }else{disegnaCerchi(g);disegnaCanoa(g,f);coccodrillo(g,f)}
  if(t<3600)consiglio(g,(id===15?qualita(g)<.8?'IT LEAKS!   ':'ARROWS: ROW   ':'')+'S: HIT   A: BLOCK');
  if(f.finito){if(due-f.finito<2200)avviso(g,id===15?'RIVER CLEAR!':f.croc.vita<=0?'CROC DEFEATED!':'IT GAVE UP!',150,4);frecciaDestra(ctx,745,400)}
 }
 const minaccia=(f.piranha??[]).some(p=>p.stato==='mira'||p.stato==='salta'&&p.u<.35)||f.croc&&(f.croc.stato==='mira'||f.croc.stato==='esce'&&!f.croc.morso);
 if(minaccia&&!f.avvisato){f.avvisato=true;f.avvisi=(f.avvisi??0)+1}if(!minaccia)f.avvisato=false;
 if(minaccia&&f.avvisi<=4&&!f.para)tastoLettera(ctx,'A',int(g.jonny_x+34),int(g.jonny_y-58),Math.floor(due/130)%2); // le prime volte dice quando parare
 if(f.detto&&due-f.detto.da<900){const u=(due-f.detto.da)/900,w=scritta(f.detto.testo,3,f.detto.ok?'#e8ffb0':'#ffd0b0',f.detto.ok?'#5fd12f':'#ef3524');ctx.globalAlpha=min(1,(1-u)*3);ctx.drawImage(w,int(max(6,min(794-w.width,g.jonny_x+34-w.width/2))),int(g.jonny_y-96-24*u));ctx.globalAlpha=1}
 for(const p of f.punti??[]){const u=(due-p.da)/900;if(u<1){const s=scritta('+'+p.n,3);ctx.globalAlpha=1-u;ctx.drawImage(s,int(p.x-s.width/2),int(p.y-30-40*u));ctx.globalAlpha=1}}
 if(t<350&&id!==14){ctx.fillStyle='rgba(0,0,0,'+(1-t/350)+')';ctx.fillRect(0,0,800,600)}
}
function moloCanoa(g,f){
 const ctx=g.screen.ctx,c=g.canoa,[cx,cy]=centro(g),t=due/1000;
 g.jonny_y=min(g.jonny_y,350);
 disegnaCerchi(g);
 if(!g.is_on_canoa&&!f.sale)disegnaJonny(g,int(g.jonny_x),int(g.jonny_y));
 if(!c.riparata){ // relitto mezzo affondato, legato al molo
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,cy+34);ctx.clip();ctx.translate(0,1.6*Math.sin(t*1.3));
  pezzoCanoa(ctx,'dietro',cx,cy+9,5);pezzoCanoa(ctx,'rotta',cx,cy+9,5+.8*Math.sin(t));ctx.restore();
  ctx.fillStyle='rgba(232,255,250,.7)';for(let i=0;i<25;i++){const v=Math.sin(t*4+i*1.3);if(v>-.2)ctx.fillRect(int(cx-88+i*7.2),int(cy+32+v*1.5),5,2)}
  for(let i=0;i<5;i++){const u=(t*.8+i/5)%1;ctx.globalAlpha=1-u;ctx.strokeStyle='#eafffb';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx-30+i*17,cy+30-14*u,2+2*u,0,7);ctx.stroke()}ctx.globalAlpha=1;
  if(vicinoCanoa(g)){tastoLettera(ctx,'S',cx,cy-88,Math.floor(due/350)%2);const s=scritta('FIX THE CANOE',3);ctx.drawImage(s,int(min(790-s.width,cx-s.width/2)),int(cy-148))}
  else if(due-f.da>600)frecciaDestra(ctx,cx-20,cy-80)
 }else if(!g.is_on_canoa){
  if(f.sale){ // salto dal molo alla canoa
   const u=min(1,(due-f.sale)/520);[g.jonny_x,g.jonny_y]=[tra(f.x0,cx-44,u),tra(350,cy-60,u)-64*4*u*(1-u)];
   fotogramma('salto',u<.2?0:u<.45?1:u<.7?2:3,ctx,int(g.jonny_x),int(g.jonny_y));
   if(u>=1){g.is_on_canoa=true;f.v=0;tuffo(g,cx-60,cy+27,4);tuffo(g,cx+60,cy+27,4);suono('acqua_tuffo',.4)}
  }else{frecciaDestra(ctx,cx-20,cy-80);if(g.jonny_x>=MOLO_FINE-12&&!g.is_jumping){f.sale=due;f.x0=g.jonny_x;suono('presa',.25);g.jump_sound.stop();g.jump_sound.play()}}
  disegnaCanoaVuota(g,cx,cy)
 }else{
  if(!f.salpa){ // a bordo, ancora legati al molo: si parte con Spazio
   f.v=0;[g.jonny_x,g.jonny_y]=[g.canoa_x+65,g.canoa_y-20];disegnaCanoa(g,f);
   cima(ctx,396,cy-8,cx-86,cy+4+2.4*Math.sin(t*1.9));
   if(due-f.sale>850){
    const nome=TOCCO?'JUMP':'SPACE',s=scritta('CAST OFF!',4);
    ctx.drawImage(s,int(cx-s.width/2),int(cy-196));tastoLargo(ctx,nome,int(cx),int(cy-128),Math.floor(due/350)%2);
    if(tap.Space){f.salpa=due;f.colpo=due;f.verso=-1;suono('pagaiata_colpo',.5);suono('acqua_tuffo',.4);tuffo(g,cx-80,cy+27,6);schegge(g,cx-74,cy+20,16,SPRUZZI,4)}
   }
  }else{ // spinta contro il molo, poi rema da solo fuori dall'inquadratura
   const u=due-f.salpa,via=fascia01(g.canoa_x,640,770);g.keys={ArrowRight:u>330};if(u<330)f.v=max(f.v,2.6);
   muoviCanoa(g,f,900);disegnaCanoa(g,f);
   if(u<700){ctx.globalAlpha=1-u/700;cima(ctx,396,cy-8,tra(cx-86,408,min(1,u/300)),cy+26);ctx.globalAlpha=1}
   if(via){ctx.fillStyle='rgba(0,0,0,'+via+')';ctx.fillRect(0,0,800,600)}
  }
 }
 if(f.torna&&due-f.torna<450){ctx.fillStyle='rgba(0,0,0,'+(1-(due-f.torna)/450)+')';ctx.fillRect(0,0,800,600)}
}
function cima(ctx,x0,y0,x1,y1){ // corda d'ormeggio
 for(const [l,c] of[[6,'#26122c'],[3,'#d8b070']]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo((x0+x1)/2,max(y0,y1)+14,x1,y1);ctx.stroke()}
}
function tastoLargo(ctx,nome,x,y,giu){ // come tastoLettera, ma per i tasti con un nome intero
 const s=scritta(nome,3,'#5a2a12','#26122c','#fff3b0'),l=int(s.width/2)+16,d=giu?4:0;
 ctx.fillStyle='#26122c';ctx.fillRect(x-l-3,y-23,2*l+6,46);ctx.fillStyle='#8a5a1e';ctx.fillRect(x-l,y+12,2*l,8);
 ctx.fillStyle=giu?'#ffe45c':'#fff3b0';ctx.fillRect(x-l,y-20+d,2*l,33);ctx.drawImage(s,int(x-s.width/2)+1,int(y-16+d))
}
const TOCCO=matchMedia('(pointer:coarse)').matches;
function disegnaCanoaVuota(g,cx,cy){
 const ctx=g.screen.ctx,t=due/1000;ctx.save();ctx.translate(cx,cy+2*Math.sin(t*1.9));ctx.rotate(1.2*Math.sin(t*1.4)*RAD);
 pezzoCanoa(ctx,'dietro',0,0);pezzoCanoa(ctx,'pagaia',10,-4,-14,.55);pezzoCanoa(ctx,'davanti',0,0);ctx.restore();
 ctx.fillStyle='rgba(232,255,250,.75)';for(let i=0;i<26;i++){const v=Math.sin(t*4+i*1.3);if(v>-.2)ctx.fillRect(int(cx-92+i*7.2),int(cy+24+v*1.5),5,2)}
}

// ---- Paesaggi del fiume ------------------------------------------------------------------------
function lucciole(ctx,n,y0,y1){for(let i=0;i<n;i++){const u=(due/1000*(.03+.03*caso(i))+caso(i+5))%1;ctx.globalAlpha=max(0,.4+.6*onda(due,2.2,i*2))*Math.sin(u*Math.PI);ctx.fillStyle='#e8ffb0';ctx.fillRect(int(caso(i+8)*800+34*Math.sin(u*8+i)),int(y1-u*(y1-y0)),3,3)}ctx.globalAlpha=1}
function raggiSole(ctx,x,n,passo,largo,fondo){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<n;i++){ctx.globalAlpha=.05+.03*onda(due,.6,i*1.5);ctx.fillStyle='#eafff0';ctx.beginPath();ctx.moveTo(x+i*passo,0);ctx.lineTo(x+22+i*passo,0);ctx.lineTo(x-20+i*(passo+largo),fondo);ctx.lineTo(x-80+i*(passo+largo),fondo);ctx.fill()}ctx.restore()}
Object.assign(paesaggi,{
 14(ctx){
  for(let i=0;i<34;i++){const u=(due/1000*(.6+caso(i)*.35)+caso(i+20))%1;ctx.globalAlpha=.3+.5*caso(i+60);ctx.fillStyle=i%3?'#f4ffff':'#8fd4e6';ctx.fillRect(int(69+caso(i+40)*34),int(292+94*u*(.6+.4*u)),2,int(7+12*u))}
  ctx.globalAlpha=1;for(let i=0;i<9;i++){const u=(due/700+caso(i))%1;ctx.globalAlpha=.7*(1-u);ctx.fillStyle='#f4ffff';ctx.fillRect(int(62+caso(i+4)*48),int(392-9*u),4,3)}
  ctx.globalAlpha=1;foglieCadenti(ctx,3,470);lucciole(ctx,10,120,470)
 },
 15(ctx){raggiSole(ctx,330,3,46,30,300);foglieCadenti(ctx,4,440);lucciole(ctx,12,60,420)},
 16(ctx){raggiSole(ctx,360,4,52,34,380);foglieCadenti(ctx,4,460,['#7fc742','#4c9a3a','#a8d87a']);lucciole(ctx,12,80,440)}
});
