'use strict';
// ---- Il giochino del deltaplano: bilancia le ali, poi accendi il motore con la frusta ------------
// 1) L'ala dondola su un ceppo: si appendono foglie, canne, corde e sacche finche' sta dritta.
//    Pochi pesi = deltaplano VELOCE, tanti = STABILE. Le raffiche staccano l'ultimo pezzo se e' storta.
// 2) La frusta e' avvolta sull'elica: S quando l'ago e' sul verde, tre strappi buoni.
// Mouse o dito, oppure frecce e Spazio (prendi/lascia); S lega l'ala e tira la frusta.
const OFFICINA_MS=50000,PERNO_O=[400,346],PIEDI_O=500,FILA_O=528,PEZZI_MINIMI=4,PESO_STABILE=8;
const TIPI_O={foglia_g:3,canne:2,sacca:2,foglia_p:1,corda:1};
const VERDI_O=[.26,.2,.15],GIRO_O=[2300,1950,1650]; // larghezza della zona buona e durata di un andata e ritorno dell'ago
const pezzoOfficina=(ctx,nome,x,y,a=0,sx=1,sy=1)=>{
 const [X,Y,w,h,px,py]=ALIANTE[nome];
 ctx.save();ctx.translate(x,y);ctx.rotate(a*RAD);ctx.scale(sx,sy);ctx.drawImage(images['aliante_pezzi.png'].img,X,Y,w,h,-px,-py,w,h);ctx.restore()
};
function nuovaOfficina(){
 const nomi=random.sample(['foglia_g','foglia_g','canne','canne','sacca','foglia_p','foglia_p','corda'],8);
 const pezzi=nomi.map((nome,i)=>({nome,peso:TIPI_O[nome],cx:58+i*98,x:58+i*98,y:FILA_O,dove:null,pa:0,pv:0}));
 const o={fase:0,da:due,faseDa:due,pezzi,rotta:random.choice([-6,-5,-4,-3,3,4,5,6]),a:0,va:0,presa:null,ordine:[],jx:150,jv:1,raffica:due+9000,tiri:0,buoni:0,perfetti:0,zona:.5,elica:78,giri:0,zoom:0,testo:null};
 o.a=o.meta=inclina(o.rotta);return o
}
const inclina=T=>13*Math.tanh(T/5.5);
const appesi=o=>o.pezzi.filter(p=>p.dove!=null);
const torcia=o=>o.rotta+appesi(o).reduce((s,p)=>s+p.peso*(p.dove<3?-1:1)*(p.dove%3+1),0); // <0 pende a sinistra
const pesoAla=o=>appesi(o).reduce((s,p)=>s+p.peso,0);
const ladritta=o=>o.fase===0&&!o.presa&&torcia(o)===0&&appesi(o).length>=PEZZI_MINIMI;
function daAla(o,x,y){const c=Math.cos(o.a*RAD),s=Math.sin(o.a*RAD);return[PERNO_O[0]+x*c-y*s,PERNO_O[1]+x*s+y*c]}
const gancio=(o,i)=>daAla(o,(i<3?-1:1)*(133+75*(i%3)),-84);
const centroPezzo=(o,p)=>{if(p.dove==null)return[p.x,p.y];const [x,y]=gancio(o,p.dove);return[x,y+12+ALIANTE[p.nome][3]/2]};
function dilloO(o,testo,ok,k=4){o.testo={testo,da:due,ok,k}}
function prendiO(o,x,y){
 const v=o.pezzi.map(p=>[p,Math.hypot(centroPezzo(o,p)[0]-x,(centroPezzo(o,p)[1]-y)*.8)]).sort((a,b)=>a[1]-b[1])[0];
 if(v[1]>62)return;
 const p=v[0];[p.x,p.y]=centroPezzo(o,p);if(p.dove!=null){p.dove=null;o.ordine=o.ordine.filter(q=>q!==p)}
 p.torna=0;o.presa={p,dx:p.x-x,dy:p.y-y,x,y,da:due,strada:0};suono('legno_prendi',.35)
}
function gancioVicino(o,p){ // il gancio piu' vicino alla cima del pezzo
 const cima=p.y-ALIANTE[p.nome][3]/2;let m=null,d=78;
 for(let i=0;i<6;i++){const [x,y]=gancio(o,i),q=Math.hypot(x-p.x,(y+12-cima)*.7);if(q<d&&!o.pezzi.some(r=>r.dove===i)){d=q;m=i}}
 return m
}
function lasciaO(g,o){
 const p=o.presa.p,i=gancioVicino(o,p);o.presa=null;
 if(i==null){p.torna=due;return}
 p.dove=i;o.ordine.push(p);p.pa=0;p.pv=(i<3?-1:1)*1.6;o.va+=(i<3?-1:1)*.12*p.peso;p.messo=due;
 suono('legno_incastro',.55);const [x,y]=gancio(o,i);schegge(g,x,y+8,9,['#fff3b0','#ffd84a','#8fdc3a'],3)
}
function legaO(g,o,fretta){ // l'ala e' finita: dal peso si decide che deltaplano sara'
 const T=torcia(o),peso=pesoAla(o);if(o.presa){o.presa.p.torna=due;o.presa=null}
 o.tipo=peso>=PESO_STABILE?'stabile':'veloce';o.dritta=T===0;o.resta=max(0,OFFICINA_MS-(due-o.da));
 o.fase=1;o.faseDa=due;o.meta=0;o.fissata=due;
 suono(fretta?'legno_spezza':'pezzo',.6);if(!fretta){suono('vittoria',.35);lampo(o)}
 scuoti(g,4,200);for(const l of[-1,1]){const [x,y]=daAla(o,l*200,-84);schegge(g,x,y,18,['#8ff06a','#ffe45c','#ffffff'],5)}
 dilloO(o,fretta?'IT WILL DO...':o.tipo==='veloce'?'FAST GLIDER!':'STEADY GLIDER!',!fretta,5)
}
const lampo=o=>{o.lampo=due};
function bilanciaO(g,o){
 const lato=(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0),su=(g.keys.ArrowDown?1:0)-(g.keys.ArrowUp?1:0);
 if(lato||su){o.tastiera=true;o.rapida=min(10,(o.rapida??4)+.3);puntatore.x=max(20,min(780,puntatore.x+lato*o.rapida));puntatore.y=max(110,min(580,puntatore.y+su*o.rapida))}else o.rapida=4;
 if(puntatore.mosso){o.tastiera=false;puntatore.mosso=false}
 const x=puntatore.x,y=puntatore.y,suS=o.tasto&&Math.hypot(o.tasto[0]-x,o.tasto[1]-y)<38;
 if(tap.KeyS||puntatore.premuto&&suS){
  if(ladritta(o)){legaO(g,o);puntatore.premuto=puntatore.lasciato=false;return}
  if(!puntatore.premuto){suono('legno_no',.35);dilloO(o,appesi(o).length<PEZZI_MINIMI?'HANG '+PEZZI_MINIMI+' PIECES FIRST!':'NOT LEVEL YET!')}
 }
 if(puntatore.premuto){if(o.presa){[o.presa.p.x,o.presa.p.y]=[x+o.presa.dx,y+o.presa.dy];lasciaO(g,o)}else{prendiO(o,x,y);if(o.presa)o.presa.dito=true}}
 else if(tap.Space){if(o.presa)lasciaO(g,o);else prendiO(o,x,y)}
 if(o.presa){
  const s=o.presa;s.dy=tra(s.dy,0,.2);s.dx=tra(s.dx,0,.2);s.p.x=x+s.dx;s.p.y=y+s.dy;s.strada=max(s.strada,Math.hypot(x-s.x,y-s.y));
  if(puntatore.lasciato&&s.dito){if(s.strada<9&&due-s.da<320)s.dito=false;else lasciaO(g,o)} // un tocco breve: il pezzo resta in mano fino al prossimo
 }
 puntatore.premuto=puntatore.lasciato=false;
 // Raffica: avvisa, poi soffia. Se l'ala e' storta cade l'ultimo pezzo appeso.
 const v=due-o.raffica;
 if(v>-1400&&!o.avvisata){o.avvisata=true;suono('voragine',.25)}
 if(v>0&&!o.soffiata){
  o.soffiata=true;const T=torcia(o),p=o.ordine.at(-1);scuoti(g,3,300);o.va+=random.choice([-1,1])*1.1;for(const q of appesi(o))q.pv+=5;
  if(abs(T)>1&&p){p.x=centroPezzo(o,p)[0];p.y=centroPezzo(o,p)[1];p.dove=null;p.torna=due;p.cade=1.5;o.ordine.pop();suono('legno_no',.6);dilloO(o,'THE WIND TOOK IT!')}
  else if(p){suono('pezzo',.35);dilloO(o,'IT HOLDS!',true)}
 }
 if(v>900){o.raffica=due+random.randint(7500,10000);o.avvisata=o.soffiata=false}
 o.meta=inclina(torcia(o));
 if(due-o.da>OFFICINA_MS)legaO(g,o,true)
}
function muoviOfficina(o){ // l'ala dondola, i pezzi oscillano, quelli lasciati tornano a terra
 const soffio=o.fase===0?fascia01(due,o.raffica-1400,o.raffica-300)*(1-fascia01(due,o.raffica+300,o.raffica+900)):0;o.vento=soffio;
 o.va+=(o.meta-o.a)*.016+soffio*.05*Math.sin(due/90);o.va*=.94;o.a+=o.va;
 for(const p of o.pezzi){
  if(p.dove!=null){p.pv+=-p.pa*.035-o.va*.5+soffio*.35*(1+Math.sin(due/110+p.cx));p.pv*=.955;p.pa+=p.pv}
  else if(p.torna&&o.presa?.p!==p){
   if(p.y<FILA_O-4&&p.cade!=null){p.cade+=.6;p.y=min(FILA_O,p.y+p.cade);p.x+=(p.cx-p.x)*.06;p.pa=16*Math.sin(due/90);if(p.y>=FILA_O){p.cade=null;suono('legno_prendi',.3)}}
   else{p.cade=null;p.pa=0;p.x+=(p.cx-p.x)*.2;p.y+=(FILA_O-p.y)*.2;if(abs(p.x-p.cx)<1&&abs(p.y-FILA_O)<1){p.x=p.cx;p.y=FILA_O;p.torna=0}}
  }
 }
}
// --- La frusta sull'elica: strappi a tempo
const agoO=o=>.5-.5*Math.cos((due-o.agoDa)/GIRO_O[min(2,o.buoni)]*2*Math.PI);
function preparaStrappo(o){o.zona=random.uniform(.32,.72);o.agoDa=due;o.strappo=null}
function motoreO(g,o){
 const s=o.strappo;
 if(!s){
  if((tap.KeyS||tap.Space||puntatore.premuto)&&due-o.faseDa>500){
   const v=agoO(o),largo=VERDI_O[o.buoni],d=v-o.zona,ok=abs(d)<=largo/2,oro=abs(d)<=largo/7;
   o.strappo={da:due,ok,oro,ago:v};o.tiri++;suono('fendente',.6);
   if(ok){o.buoni++;if(oro){o.perfetti++;g.score+=20}}
   else{const va=Math.sin((due-o.agoDa)/GIRO_O[min(2,o.buoni)]*2*Math.PI);o.perche=d*va<0?'TOO EARLY!':'TOO LATE!'}
  }
 }else{
  const t=due-s.da;
  if(t>170&&!s.fatto){
   s.fatto=true;
   if(s.ok){o.spinta=(o.spinta??0)+[16,25,34][o.buoni-1];suono('masso',.35+.15*o.buoni);scuoti(g,2+2*o.buoni,240);o.fumo=[...(o.fumo??[]),{da:due,k:.7+.6*o.buoni,seme:o.buoni*17}];o.scoppi=[...(o.scoppi??[]),due];dilloO(o,s.oro?'PERFECT PULL! +20':['GOOD PULL!','IT COUGHS!','IT STARTS!'][o.buoni-1],true)}
   else{suono('eruzione',.18);suono('jonny_colpito',.35);scuoti(g,5,260);o.nero=due;o.spinta=-7;dilloO(o,o.perche)}
  }
  if(o.buoni>=3&&t>900){o.fase=3;o.faseDa=due;suono('eruzione',.35);return}
  if(t>(s.ok?1050:1500))preparaStrappo(o)
 }
 puntatore.premuto=puntatore.lasciato=false
}
let jonnyNero;
function jonnyOfficina(ctx,serie,i,x,y,verso,k,piega=0,nero=0){ // x,y = fra i piedi; nero = fuliggine, da 0 a 1
 ctx.save();ctx.translate(x,y);ctx.rotate(piega*RAD);ctx.scale(k*verso,k);
 fotogramma(serie,i,ctx,-34,-94);
 if(nero>.02){
  jonnyNero??=blank(200,160);const c=jonnyNero.getContext('2d');c.clearRect(0,0,200,160);c.globalCompositeOperation='source-over';fotogramma(serie,i,c,60,40);
  c.globalCompositeOperation='source-atop';c.fillStyle='#17121a';c.fillRect(0,0,200,160);
  ctx.globalAlpha=.9*nero;ctx.imageSmoothingEnabled=false;ctx.drawImage(jonnyNero,-94,-134);ctx.globalAlpha=1;
  if(nero>.4&&due%700>110){ctx.fillStyle='#ffffff';ctx.fillRect(5,-72,5,5);ctx.fillRect(14,-72,4,5);ctx.fillStyle='#1b1420';ctx.fillRect(8,-70,2,3);ctx.fillRect(16,-70,2,3)}
 }
 ctx.restore()
}
function disegnaDeltaplano(ctx,o){ // l'ala vista di fronte sul ceppo, col motore al centro
 const [X,Y]=PERNO_O,trema=o.fase>=3?1.5*Math.sin(due/17):0;
 ctx.fillStyle='rgba(20,8,16,.35)';ctx.beginPath();ctx.ellipse(X,PIEDI_O+4,130,13,0,0,7);ctx.fill();
 pezzoOfficina(ctx,'ceppo',X,Y);
 ctx.save();ctx.translate(X+trema,Y+trema*.6);ctx.rotate(o.a*RAD);
 pezzoOfficina(ctx,'ala',24,-96,1.2*Math.sin(due/420)+(o.vento??0)*2*Math.sin(due/60));pezzoOfficina(ctx,'ala',-24,-96,-1.2*Math.sin(due/420)-(o.vento??0)*2*Math.sin(due/60),-1,1);
 ctx.fillStyle='#26122c';ctx.fillRect(-46,-14,92,16);ctx.fillStyle='#96603a';ctx.fillRect(-44,-12,88,11);ctx.fillStyle='#d99a5a';ctx.fillRect(-44,-12,88,3);
 for(const x of[-36,28]){ctx.fillStyle='#26122c';ctx.fillRect(x-1,-18,10,24);ctx.fillStyle='#e8cf8a';ctx.fillRect(x+1,-16,6,20)}
 pezzoOfficina(ctx,'motore',0,-66);
 const caldo=max(0,...(o.scoppi??[]).map(d=>Math.exp(-(due-d)/380)),o.fase>=3?.55+.15*Math.sin(due/31):0);
 if(caldo>.02){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,0,-66,95,'255,140,40',.8*caldo);ctx.restore()}
 const veloce=fascia01(abs(o.giri),9,24); // pale: ferme, a scatti, poi un disco che luccica
 if(veloce>0){for(const [q,a,c] of[[156,.2,'#ffcf8a'],[146,.15,'#d9822e'],[90,.14,'#8a4a1c']]){ctx.globalAlpha=a*veloce;ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,-66,q,0,7);ctx.fill()}ctx.globalAlpha=.5*veloce;ctx.strokeStyle='#ffe6b0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-66,155,0,7);ctx.stroke()}
 for(let i=0;i<(veloce>.3?4:1);i++){ctx.globalAlpha=i?(.34-.06*i)*veloce:1-.45*veloce;pezzoOfficina(ctx,'elica',0,-66,o.elica-i*25)}
 ctx.globalAlpha=1;
 if(o.fase===2&&!(o.strappo?.fatto&&o.strappo.ok&&due-o.strappo.da<800))for(let i=0;i<4;i++){const y=-74+i*5;for(const [l,t] of[[7,'#26120f'],[4,'#8a4a24'],[1.6,'#e0a060']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.ellipse(0,y,17,4,-.12,0,7);ctx.stroke()}} // frusta avvolta sul mozzo
 ctx.restore();
}
function pezzoAppeso(ctx,o,p){
 const [x,y]=gancio(o,p.dove);
 ctx.save();ctx.translate(x,y);ctx.rotate(p.pa*RAD);ctx.fillStyle='#26122c';ctx.fillRect(-3,-2,6,18);ctx.fillStyle='#e8cf8a';ctx.fillRect(-1,-2,3,17);
 const q=min(1,(due-(p.messo??-1e9))/170);pezzoOfficina(ctx,p.nome,0,14,0,1+.18*(1-q),1-.14*(1-q));ctx.restore()
}
function puntini(ctx,x,y,n){ // quanto pesa: uno, due o tre pallini
 const w=n*11+5;ctx.fillStyle='#26122c';ctx.fillRect(int(x-w/2),y,w,14);for(let i=0;i<n;i++){ctx.fillStyle='#ffd84a';ctx.fillRect(int(x-w/2+5+i*11),y+4,6,6);ctx.fillStyle='#fff3b0';ctx.fillRect(int(x-w/2+5+i*11),y+4,6,2)}
}
function testataO(ctx,o){
 ctx.fillStyle='rgba(14,6,16,.78)';ctx.fillRect(0,0,800,66);ctx.fillStyle='#c98a2e';ctx.fillRect(0,64,800,2);
 const motore=o.fase>=2;
 ['BALANCE','ENGINE'].forEach((nome,i)=>{
  const ora=i===(motore?1:0),fatta=i===0&&o.fase>0||o.fase>=3,x=12+i*142;cornice(ctx,x,14,34,34);if(ora||fatta){ctx.fillStyle=fatta?'#3f7a3a':'#8a5a1e';ctx.fillRect(x,14,34,34)}
  ctx.globalAlpha=ora||fatta?1:.4;const n=scritta(String(i+1),3),w=scritta(nome,2,ora?'#ffffff':'#d8c8a0',ora?'#ffe45c':'#b89b6c');ctx.drawImage(n,int(x+18-n.width/2),17);ctx.drawImage(w,x+42,int(31-w.height/2));ctx.globalAlpha=1
 });
 if(!motore){
  const T=torcia(o),dritta=T===0; // livella: la bolla va dalla parte che sale
  cornice(ctx,304,20,120,22);ctx.fillStyle=dritta?'#2f8a3a':'#4a7a1e';ctx.fillRect(304,20,120,22);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(304,20,120,5);
  ctx.fillStyle='#1a0d14';ctx.fillRect(347,20,2,22);ctx.fillRect(379,20,2,22);
  const bx=364-o.a*3.4;ctx.fillStyle='#26122c';ctx.beginPath();ctx.ellipse(bx,31,13,9,0,0,7);ctx.fill();ctx.fillStyle=dritta?'#d8ffb0':'#e8ff7a';ctx.beginPath();ctx.ellipse(bx,31,11,7,0,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.fillRect(int(bx-6),26,6,3);
  const lv=scritta('LEVEL',1.5);ctx.drawImage(lv,int(364-lv.width/2),48);
  const peso=pesoAla(o),k=max(0,min(1,(peso-3)/10)); // piu' peso = piu' stabile, meno = piu' veloce
  cornice(ctx,452,20,148,22);const meta=148*(PESO_STABILE-.5-3)/10;ctx.fillStyle='#b8541e';ctx.fillRect(452,20,meta,22);ctx.fillStyle='#2f7a4a';ctx.fillRect(452+meta,20,148-meta,22);ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(452,20,148,5);
  const f=scritta('FAST',1.5,'#ffe9b0','#ffb84a'),s=scritta('STEADY',1.5,'#e0ffd0','#8fe06a');ctx.drawImage(f,452,48);ctx.drawImage(s,int(602-s.width),48);
  o.ago=tra(o.ago??0,k,.15);const ax=int(452+148*o.ago);ctx.fillStyle='#26122c';ctx.fillRect(ax-5,14,10,34);ctx.fillStyle='#ffffff';ctx.fillRect(ax-2,16,5,30);
  const resta=max(0,OFFICINA_MS-(due-o.da)),poco=resta<10000,q=o.fase?o.resta:resta,c=q/OFFICINA_MS;cornice(ctx,626,24,104,16);ctx.fillStyle=poco&&Math.floor(due/180)%2?'#ffffff':poco?'#ef3524':'#38b6e6';ctx.fillRect(626,24,104*c,16);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(626,24,104*c,5);
  const sec=scritta(String(Math.ceil(q/1000)),3,poco?'#ff9a7a':'#fff3b0',poco?'#ef3524':'#f2a51f');ctx.drawImage(sec,742,18)
 }else for(let i=0;i<3;i++){const x=340+i*52,su=i<o.buoni&&!(o.strappo&&!o.strappo.fatto&&i===o.buoni-1);ctx.fillStyle='#26122c';ctx.beginPath();ctx.arc(x,32,20,0,7);ctx.fill();ctx.fillStyle='#c98a2e';ctx.beginPath();ctx.arc(x,32,17,0,7);ctx.fill();ctx.fillStyle=su?'#8ff06a':'#4a3440';ctx.beginPath();ctx.arc(x,32,13,0,7);ctx.fill();if(su){ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,32,30,'140,255,110',.6);ctx.restore()}}
}
function quadranteO(ctx,o){ // l'ago che va e viene
 const x=190,y=538,w=420,h=30,s=o.strappo,ago=s?s.ago:agoO(o),largo=VERDI_O[min(2,s?.ok?o.buoni-1:o.buoni)];
 ctx.fillStyle='rgba(14,6,16,.55)';ctx.fillRect(x-16,y-18,w+32,h+36);cornice(ctx,x,y,w,h);
 for(let i=0;i<w;i+=6){const d=abs((i+3)/w-o.zona);ctx.fillStyle=d<=largo/7?'#fff08a':d<=largo/2?'#57c23a':d<largo?'#e8a22a':'#a83224';ctx.fillRect(x+i,y,6,h)}
 ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(x,y,w,6);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x,y+h-6,w,6);
 const ax=int(x+w*ago);ctx.fillStyle='#26122c';ctx.fillRect(ax-7,y-12,14,h+24);ctx.fillStyle='#fffbe0';ctx.fillRect(ax-4,y-9,8,h+18);ctx.fillStyle='#ef3524';ctx.fillRect(ax-4,y-9,8,7);
 if(!s)tastoLettera(ctx,'S',int(x+w*o.zona),y-46,abs(ago-o.zona)<=largo/2)
}
function disegnaOfficina(g,o){
 const ctx=g.screen.ctx;ctx.imageSmoothingEnabled=false;
 const meta=o.fase>=2||o.fase===1&&due-o.faseDa>1500?1:0;o.zoom=tra(o.zoom,meta,.06);const z=1+.5*o.zoom;
 ctx.fillStyle='#103028';ctx.fillRect(0,0,800,600);ctx.save();ctx.translate(400,300);ctx.scale(z,z);ctx.translate(-tra(400,428,o.zoom),-tra(300,346,o.zoom));
 ctx.drawImage(images['aliante_fondo.png'].img,0,0,800,600);
 for(let i=0;i<3;i++){const x=mod(i*330+due*(.006+.004*i),1000)-120,y=120+i*76;ctx.globalAlpha=.35;ctx.fillStyle='#cfe8b8';ctx.fillRect(int(x),y,70+20*i,6);ctx.fillRect(int(x)+14,y-6,40+12*i,6);ctx.fillRect(int(x)-10,y+6,56+10*i,4)}ctx.globalAlpha=1;
 const s=o.presa;
 disegnaDeltaplano(ctx,o);
 if(o.fase===0)for(let i=0;i<6;i++)if(!o.pezzi.some(p=>p.dove===i)){ // ganci liberi
  const [x,y]=gancio(o,i),qui=s&&gancioVicino(o,s.p)===i,r=qui?11+2*Math.sin(due/90):7;
  ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,x,y+16,qui?44:24,qui?'150,255,110':'255,220,90',qui?.9:s?.6+.2*Math.sin(due/150+i):.3);ctx.restore();
  for(const [l,t] of[[6,'#26122c'],[3,qui?'#b8ff7a':'#ffd84a']]){ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.arc(x,y+14,r,0,7);ctx.stroke()}
 }
 for(const p of o.pezzi)if(p.dove!=null)pezzoAppeso(ctx,o,p);
 // fumo degli strappi e del motore acceso
 const mozzo=daAla(o,0,-66);
 for(const f of o.fumo??[]){sbuffo(ctx,due,f.da,mozzo[0]-44,mozzo[1]+20,205,f.k,f.seme);sbuffo(ctx,due,f.da+60,mozzo[0]-20,mozzo[1]-50,262,f.k*.9,f.seme+5);if(f.k>1.5)sbuffo(ctx,due,f.da+120,mozzo[0]+40,mozzo[1]-30,318,f.k*.8,f.seme+9);scintille(ctx,due,f.da,mozzo[0],mozzo[1],14,f.seme)}
 if(o.fase>=3)for(let i=0;i<4;i++)sbuffo(ctx,due,o.faseDa+Math.floor((due-o.faseDa-i*375)/1500)*1500+i*375,mozzo[0]-58,mozzo[1]+22,196,.8,i*13);
 // Jonny
 if(o.fase<2){
  const mira=o.fase===0?(s?s.p.x:puntatore.x):520,verso=mira>o.jx?1:-1,lontano=abs(mira-o.jx),fermo=s?50:34;
  if(lontano>fermo){const v=min(7,(lontano-fermo)*.16);o.jx+=verso*v;o.passi=(o.passi??0)+v*.09;o.jv=verso}else if(lontano>12)o.jv=verso;
  const cammina=lontano>fermo+4,alto=s&&s.p.y<430;
  ctx.fillStyle='rgba(20,8,16,.35)';ctx.beginPath();ctx.ellipse(o.jx,PIEDI_O+2,34,7,0,0,7);ctx.fill();
  if(cammina)jonnyOfficina(ctx,'corsa',Math.floor(o.passi*2)%12,o.jx,PIEDI_O,o.jv,1.5);
  else if(o.fase===1)jonnyOfficina(ctx,'esulta',Math.floor(due/110)%6,o.jx,PIEDI_O,-1,1.5);
  else jonnyOfficina(ctx,alto?'esulta':s?'corsa':'fermo',alto?2+Math.floor(due/200)%2:s?0:Math.floor(due/160)%8,o.jx,PIEDI_O,o.jv,1.5)
 }else{
  const p=o.strappo,t=p?due-p.da:0,nero=o.nero?1-fascia01(due-o.nero,1100,1500):0,A=ANIM;
  let piega=2+1.2*Math.sin(due/300),jx=556;
  if(p){const tira=fascia01(t,0,170)*(1-fascia01(t,520,900));piega=2+(p.ok?25:12)*tira;jx+=(p.ok?26:10)*tira;if(!p.ok&&t>170)piega+=12*Math.exp(-(t-170)/260)}
  o.jx=o.zoom<.9?tra(o.jx,jx,.12):jx;
  ctx.fillStyle='rgba(20,8,16,.35)';ctx.beginPath();ctx.ellipse(o.jx,PIEDI_O+2,34,7,0,0,7);ctx.fill();
  const festa=o.fase>=3&&due-o.faseDa>500,k=1.5;
  // mano di Jonny: pugno davanti, girato verso il motore
  const lx=-(95-A.ox-34)*k,ly=(70-A.oy-94)*k,c=Math.cos(piega*RAD),q=Math.sin(piega*RAD),mx=o.jx+lx*c-ly*q,my=PIEDI_O+lx*q+ly*c;
  if(festa)jonnyOfficina(ctx,'esulta',Math.floor(due/100)%6,o.jx,PIEDI_O,-1,k);
  else jonnyOfficina(ctx,p&&!p.ok&&t>170&&t<620?'colpito':'corsa',0,o.jx,PIEDI_O,-1,k,piega,nero);
  if(!festa&&o.fase===2){
   if(p?.ok&&t>170){ // la frusta si srotola e schiocca via
    const u=min(1,(t-170)/420);lineaFrusta(ctx,mx,my,tra(mozzo[0]+14,mx-120+30*Math.sin(t/60),u),tra(mozzo[1],my-90*Math.sin(u*2.6)+20,u),18*(1-u)+4)
   }else if(p&&!p.ok&&t>170&&t<620)lineaFrusta(ctx,mozzo[0]+15,mozzo[1]-4,mozzo[0]+70+20*Math.sin(t/90),mozzo[1]+150,14); // gli e' sfuggita di mano
   else lineaFrusta(ctx,mx,my,mozzo[0]+15,mozzo[1]-4,p?1:5+2*Math.sin(due/200))
  }
  if(p&&!p.ok&&t>170){const d=p.da+170;for(const [dx,dy,f] of[[-70,-10,1],[-30,-20,1.1]])sbuffo(ctx,due,d,o.jx+dx,PIEDI_O-120+dy,20,f,dx+90);scintille(ctx,due,d,mozzo[0]+20,mozzo[1],12,3)}
  if(nero>0)for(let i=0;i<3;i++){const u=(due/900+i/3)%1;ctx.globalAlpha=.6*nero*(1-u);ctx.fillStyle='#3a3440';const l=4+8*u;ctx.fillRect(int(o.jx-14+i*12+5*Math.sin(u*6+i)),int(PIEDI_O-142-46*u),l,l)}ctx.globalAlpha=1;
 }
 // pezzi a terra e quello in mano
 if(o.zoom<.97){ctx.globalAlpha=1-o.zoom;
  for(const p of o.pezzi)if(p.dove==null&&p!==s?.p){const h=ALIANTE[p.nome][3];if(!p.torna){ctx.fillStyle='rgba(20,8,16,.4)';ctx.beginPath();ctx.ellipse(p.x,p.y+h/2-2,ALIANTE[p.nome][2]*.5,7,0,0,7);ctx.fill()}pezzoOfficina(ctx,p.nome,p.x,p.y-h/2+ALIANTE[p.nome][5],p.torna?p.pa:0)}
  if(o.fase===0)for(const p of o.pezzi)if(p.dove==null&&p!==s?.p&&!p.torna)puntini(ctx,p.x,582,p.peso);
  ctx.globalAlpha=1}
 if(s){const h=ALIANTE[s.p.nome][3];pezzoOfficina(ctx,s.p.nome,s.p.x,s.p.y-h/2+ALIANTE[s.p.nome][5],4*Math.sin(due/130),1.06,1.06);puntini(ctx,s.p.x,int(s.p.y+h/2+6),s.p.peso)}
 if(o.fase>=3){ // aria spinta dall'elica
  const v=fascia01(due-o.faseDa,0,700);for(let i=0;i<30;i++){const a=caso(i)*6.283,u=(due/900*(.7+.6*caso(i+4))+caso(i+8))%1,r=90+420*u;ctx.globalAlpha=v*Math.sin(u*Math.PI)*.8;ctx.fillStyle=i%3?['#8fdc3a','#4c9a3a','#d9b24a'][i%3]??'#8fdc3a':'#ffffff';ctx.fillRect(int(mozzo[0]+Math.cos(a)*r),int(mozzo[1]+Math.sin(a)*r*.7),i%3?6:22,i%3?5:2)}ctx.globalAlpha=1
 }
 disegnaSchegge(g);ctx.restore();
 if(o.lampo&&due-o.lampo<200){ctx.fillStyle='rgba(255,250,220,'+.5*(1-(due-o.lampo)/200)+')';ctx.fillRect(0,0,800,600)}
 if(o.vento>0)ventoAlato(ctx,o.vento*.8);
 testataO(ctx,o);if(o.fase===2&&o.zoom>.8)quadranteO(ctx,o);
 o.tasto=null;
 if(ladritta(o)&&abs(o.a)<2.5){o.tasto=[400,150];ctx.save();ctx.globalCompositeOperation='lighter';alone(ctx,400,150,70,'150,255,110',.5+.2*Math.sin(due/120));ctx.restore();tastoLettera(ctx,'S',400,150,Math.floor(due/260)%2)}
 if(o.tastiera&&o.fase===0){ctx.strokeStyle='#ffe45c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(puntatore.x,puntatore.y,17+2*Math.sin(due/120),0,7);ctx.stroke()}
 const n=appesi(o).length,avviso_=o.fase===0&&due>o.raffica-1400&&due<o.raffica+100;
 const aiuto=avviso_?null:o.fase===0?(o.tasto?'LEVEL! PRESS S TO TIE IT':s?'HANG IT ON A RING':n<PEZZI_MINIMI?(o.tastiera?'ARROWS + SPACE: ':'')+'HANG PIECES UNTIL THE WINGS ARE LEVEL':torcia(o)<0?'TOO HEAVY ON THE LEFT':torcia(o)>0?'TOO HEAVY ON THE RIGHT':null):o.fase===2&&!o.strappo?'PRESS S ON GREEN TO YANK THE WHIP':null;
 if(aiuto){const w=scritta(aiuto,2);ctx.fillStyle='rgba(14,6,16,.7)';ctx.fillRect(int(400-w.width/2-12),72,w.width+24,w.height+8);ctx.drawImage(w,int(400-w.width/2),76)}
 if(avviso_&&Math.floor(due/140)%2){const w=scritta('A GUST IS COMING!',4,'#ffffff','#7ad8ff');ctx.drawImage(w,int(400-w.width/2),84)}
 if(o.testo&&due-o.testo.da<1100){const u=(due-o.testo.da)/1100,w=scritta(o.testo.testo,o.testo.k,o.testo.ok?'#e8ffb0':'#ffd0b0',o.testo.ok?'#5fd12f':'#ef3524'),k=u<.15?1.4-.4*u/.15:1;ctx.globalAlpha=min(1,(1-u)*3);ctx.drawImage(w,int(400-w.width*k/2+(o.testo.ok?0:Math.sin(due/20)*5*(1-u))),int((o.fase<2?200:128)-w.height*k/2-14*u),w.width*k,w.height*k);ctx.globalAlpha=1}
}
function cartaO(ctx,o,t){ // risultato: che deltaplano e' venuto fuori
 const veloce=o.tipo==='veloce',e=1-(1-min(1,t/260))**3,y=int(96-60*(1-e));ctx.globalAlpha=e;
 ctx.fillStyle='rgba(14,6,16,.88)';ctx.fillRect(190,y,420,262);cornice(ctx,190,y,420,262);ctx.fillStyle='#241420';ctx.fillRect(190,y,420,262);
 const s=scritta(veloce?'FAST GLIDER':'STEADY GLIDER',5,veloce?'#ffe9b0':'#e0ffd0',veloce?'#ff8a2a':'#5fd12f');ctx.drawImage(s,int(400-s.width/2),y+16);
 [['SPEED',veloce?5:3],['CONTROL',veloce?3:5],['STRENGTH',veloce?2:4]].forEach(([nome,n],i)=>{
  const Y=y+78+i*32,w=scritta(nome,2.5);ctx.drawImage(w,220,Y);
  for(let j=0;j<5;j++){const su=j<n&&t>350+i*180+j*70;ctx.fillStyle='#0e060c';ctx.fillRect(388+j*38,Y+1,32,20);ctx.fillStyle=su?(veloce?'#ff9a2a':'#6ad04a'):'#4a3440';ctx.fillRect(390+j*38,Y+3,28,16);if(su){ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(390+j*38,Y+3,28,4)}}
 });
 for(let i=0;i<3;i++){const su=o.stelle>i&&t>1000+i*180;ctx.globalAlpha=e*(su?1:.4);stellona(ctx,270+i*52,y+206,21,su)}ctx.globalAlpha=e;
 if(t>1500){const b=scritta('+'+o.bonus,4);ctx.drawImage(b,int(500-b.width/2),y+190)}
 ctx.globalAlpha=1
}
function* officina(g){
 const o=g.officina=nuovaOfficina(),ctx=g.screen.ctx;g.schegge=[];g.scossa=null;g.bullets.length=0;spostaTela(0,0);Object.assign(puntatore,{x:200,y:470,giu:false,premuto:false,lasciato:false,mosso:false});clearKeys();
 while(true){
  pygame.event.get();g.keys={...keys,...tap};
  if(o.fase===0)bilanciaO(g,o);
  else if(o.fase===1){puntatore.premuto=puntatore.lasciato=false;if(due-o.faseDa>2300){o.fase=2;o.faseDa=due;preparaStrappo(o)}}
  else if(o.fase===2)motoreO(g,o);
  else if(!o.uscita&&due-o.faseDa>1300){
   o.uscita=due;o.stelle=(o.dritta?1:0)+(o.tiri<=3?1:0)+(o.resta>20000||o.perfetti>1?1:0);o.stelle=max(1,o.stelle);
   o.bonus=o.stelle*50+Math.round(o.resta/1000)*2;g.score+=o.bonus;suono('vittoria',.45)
  }
  if(o.fase>=3){o.giri=min(30,o.giri+.45);if(cambiato(o,'rombo',Math.floor((due-o.faseDa)/430)))suono('masso',.1)}
  else{o.giri+=((o.spinta??0)-o.giri)*.4;o.spinta=(o.spinta??0)*.93}
  o.elica+=o.giri;muoviOfficina(o);disegnaOfficina(g,o);
  if(o.uscita){
   const t=due-o.uscita;cartaO(ctx,o,t);
   if(t<1300)puntatore.premuto=false;
   else if(!o.via){ // si va avanti solo con Enter o con un tocco
    if(due%900<620){const s=scritta('PRESS ENTER',3,'#ffffff','#ffd84a');ctx.drawImage(s,int(400-s.width/2),326)}
    if(tap.Enter||puntatore.premuto){o.via=due;suono('presa',.4)}
   }
  }
  const buio=max(1-(due-o.da)/450,o.via?(due-o.via)/400:0);
  if(buio>0){ctx.fillStyle='rgba(0,0,0,'+min(1,buio)+')';ctx.fillRect(0,0,800,600)}
  applicaScossa(g);yield 1000/60;
  if(o.via&&due-o.via>430)break
 }
 g.aliante={tipo:o.tipo,dritta:o.dritta,stelle:o.stelle};
 g.officina=null;g.scossa=null;spostaTela(0,0);clearKeys();g.keys={};g.schegge=[];g.animazione=null;g.colpito=null
}
// Preso il deltaplano rotto: lo si ripara, poi la vignetta con l'elica che gira.
function* dopoIlPonte(g){
 yield* officina(g);
 yield* scenetta(g,13,["Broken wings of leaf and wood,","Jonny mends them as he should.","The engine coughs, the blades now fly,","The sun disc points him to the sky."])
}
