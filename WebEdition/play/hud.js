'use strict';
// ---- Caratteri a pixel, barra della vita e punteggio --------------------------
// Ogni lettera: cinque colonne da sette punti (bit basso in alto).
const LETTERE=(()=>{
 const c={},righe="A7E1111117E B7F49494936 C3E41414122 D7F4141221C E7F49494941 F7F09090901 G3E4149497A H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040 M7F020C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946 S4649494931 T01017F0101 U3F4040403F V1F2040201F W3F4038403F X6314081463 Y0708700807 Z6151494543 03E5149453E 100427F4000 24261514946 32141454B31 41814127F10 52745454539 63C4A494930 70171090503 83649494936 9064949291E !00005F0000 '0005030000 ,0050300000 -0808080808 .0060600000 :0036360000 ?0201510906 +08083E0808 >0041221408".split(' ');
 for(const r of righe)if(r.length===11)c[r[0]]=[0,1,2,3,4].map(i=>parseInt(r.substr(1+i*2,2),16));
 return c
})();
const scritte=new Map();
// Scritta con contorno scuro e sfumatura a due tinte, tenuta in memoria.
function scritta(testo,k=2,alto='#fff3b0',basso='#f2a51f',bordo='#26122c'){
 const chiave=[testo,k,alto,basso].join('|');
 let c=scritte.get(chiave);
 if(c)return c;
 const t=testo.toUpperCase().replace(/[\u2018\u2019]/g,"'");
 c=blank(t.length*6*k+k+2,9*k+2);
 const x=c.getContext('2d'),punti=(dx,dy)=>{
  for(let i=0;i<t.length;i++)LETTERE[t[i]]?.forEach((col,cx)=>{for(let y=0;y<7;y++)if(col>>y&1)x.fillRect((i*6+cx+1)*k+dx,(y+1)*k+dy,k,k)})
 };
 x.fillStyle=bordo;for(const [dx,dy] of[[-k,0],[k,0],[0,-k],[0,k],[-k,-k],[k,-k],[-k,k],[k,k]])punti(dx,dy);
 const s=x.createLinearGradient(0,k,0,8*k);s.addColorStop(.35,alto);s.addColorStop(.65,basso);
 x.fillStyle=s;punti(0,0);
 if(scritte.size>400)scritte.clear();
 scritte.set(chiave,c);return c
}
function cornice(c,x,y,w,h){ // cuoio con bordo d'ottone
 c.fillStyle='#1a0d14';c.fillRect(x-4,y-4,w+8,h+8);
 c.fillStyle='#c98a2e';c.fillRect(x-3,y-3,w+6,h+6);
 c.fillStyle='#ffe08a';c.fillRect(x-3,y-3,w+6,1);c.fillRect(x-3,y-3,1,h+6);
 c.fillStyle='#7a4516';c.fillRect(x-3,y+h+2,w+6,1);c.fillRect(x+w+2,y-3,1,h+6);
 c.fillStyle='#2b1512';c.fillRect(x-1,y-1,w+2,h+2)
}
function riempi(c,x,y,w,h,u,scia,tinte,tacca){
 if(scia>u){c.fillStyle='#fff1c9';c.fillRect(x,y,Math.round(w*scia),h)}
 const l=Math.round(w*u);
 if(l>0){
  c.fillStyle=tinte[1];c.fillRect(x,y,l,h);
  c.fillStyle=tinte[0];c.fillRect(x,y+1,l,int(h*.35));
  c.fillStyle=tinte[2];c.fillRect(x,y+h-int(h*.25),l,int(h*.25))
 }
 c.fillStyle='#2b1512';for(let i=tacca;i<w;i+=tacca)c.fillRect(x+i-1,y,1,h)
}
const ORO_VITA=['#fffbe0','#ffcf3a','#d98a12'],VERDE=['#c9ff6b','#5fd12f','#2c8a24'],AMBRA=['#fff08a','#ffb21f','#c76a12'],ROSSO=['#ff9a7a','#ef3524','#9c1424'];
const targhe=[]; // col cappello e, nella parte 2, col costume dell'albatros
function preparaTarga(costume){ // parte fissa: medaglione, cornice, nome
 const targa=blank(270,84),c=targa.getContext('2d');
 cornice(c,66,28,184,14);
 for(const [r,t] of[[33,'#1a0d14'],[31,'#c98a2e'],[29,'#ffe08a'],[27,'#7a4516'],[25,'#1f5a4a']]){c.fillStyle=t;c.beginPath();c.arc(38,40,r,0,7);c.fill()}
 c.fillStyle='#2f8064';c.beginPath();c.arc(38,34,19,0,7);c.fill();
 for(let i=0;i<8;i++){c.fillStyle='#fff0b8';c.fillRect(int(37+29*Math.cos(i*Math.PI/4)),int(39+29*Math.sin(i*Math.PI/4)),2,2)}
 c.save();c.beginPath();c.arc(38,40,25,0,7);c.clip();c.imageSmoothingEnabled=false;
 if(costume){const v=blank(80,110);fotogramma('fermo',0,v.getContext('2d'),0,10,1,34,ANIM_ALBATROS);c.drawImage(v,2,0,64,52,38-33,10,68,55)}
 else c.drawImage(images['jonny_fermo.png'].img,8,4,54,44,38-31,16,62,50);
 c.restore();
 c.drawImage(scritta('JONNY',2),70,4);return targa
}
function disegnaHud(g){
 const c=g.screen.ctx,u=max(0,min(1,g.life/100));
 const targa=targhe[+!!g.costume]??=preparaTarga(!!g.costume);
 const oro=g.polvereSole?max(0,min(1,(g.life-100)/(VITA_SOLE-100))):0; // la vita in piu' della polvere di sole
 let h=g.hud;
 if(!h)h=g.hud={vita:u,oro,scia:u,punti:g.score,colpo:-1e9,preso:-1e9,visti:g.score};
 if(u+oro<h.vita+h.oro-.001){h.colpo=due;h.scia=max(h.scia,h.vita)}
 h.vita=u;h.oro=oro;
 if(due-h.colpo>350)h.scia=max(u,h.scia-.012);
 if(g.score!==h.visti){if(g.score>h.visti)h.preso=due;h.visti=g.score}
 h.punti=abs(g.score-h.punti)<2?g.score:h.punti+(g.score-h.punti)*.14;
 const t=due-h.colpo,dx=t<260?Math.round(Math.sin(t/18)*4*(1-t/260)):0;
 c.save();c.translate(4+dx,2);c.imageSmoothingEnabled=false;
 c.drawImage(targa,0,0);
 const largo=g.barraLunga&&!g.polvereSole?276:184; // premio: la piuma del ponte con almeno 2000 punti allunga la barra
 if(g.barraLunga||g.polvereSole)cornice(c,66,28,276,14);
 if(t<200){c.fillStyle='rgba(255,40,20,'+(.6*(1-t/200))+')';c.beginPath();c.arc(38,40,25,0,7);c.fill()}
 const poca=u<=.3;
 riempi(c,66,28,largo,14,u,h.scia,u>.6?VERDE:u>.3?AMBRA:ROSSO,int(184/10));
 if(g.polvereSole){c.save();c.translate(250,28);riempi(c,0,0,92,14,oro,0,ORO_VITA,18);c.fillStyle='#ffe08a';c.fillRect(-1,-1,2,16);if(oro>0){c.fillStyle='rgba(255,255,255,'+(.25+.25*Math.sin(due/260))+')';c.fillRect(0,3,Math.round(92*oro),2)}c.restore()}
 if(poca&&u>0&&Math.floor(due/220)%2){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(66,28,Math.round(largo*u),14)}
 // Gemma e punteggio che scorre fino al valore nuovo.
 const p=due-h.preso,salto=p<260?Math.sin(p/260*Math.PI):0;
 if(monetaP2(g))stellaPunti(c,80,60); // con le gemme da spendere (parte 2) i punti hanno una stella
 else{c.fillStyle='#1a0d14';c.beginPath();c.moveTo(80,49);c.lineTo(90,59);c.lineTo(80,72);c.lineTo(70,59);c.fill();
 c.fillStyle='#38d6ff';c.beginPath();c.moveTo(80,52);c.lineTo(87,59);c.lineTo(80,69);c.lineTo(73,59);c.fill();
 c.fillStyle='#d8fbff';c.fillRect(77,56,4,3)}
 const n=scritta(String(Math.round(h.punti)).padStart(6,'0'),2,salto?'#ffffff':'#fff3b0',salto?'#8ff06a':'#f2a51f'),z=1.25+.25*salto;
 if(g.pietra)disegnaPietra(c,228,66,0,g.pietra); // cosa c'e' in punta alla frusta
 c.translate(94,60);c.scale(z,z);c.drawImage(n,0,-n.height/2);
 c.restore();
 gemmeHud(g,c);if(g.pistole2)iconaArmi(g,c);
 disegnaDiscoHud(g,c);
 borsaHud(g,c);
 disegnaSalvataggio(g,c);
 disegnaSegnale(g,c)
}
// Barra di un nemico, nello stesso stile di quella di Jonny.
function barraNemico(g,d,x,y,w,nome){
 const c=g.screen.ctx,u=max(0,min(1,d.life/100));
 d.scia=d.scia==null||u>=d.scia?u:max(u,d.scia-.006);
 c.save();c.translate(int(x),int(y));
 cornice(c,0,0,w,10);riempi(c,0,0,w,10,u,d.scia,ROSSO,int(w/10));
 if(nome){const s=scritta(nome,2,'#f4f0e0','#a8a08c');c.drawImage(s,int((w-s.width)/2),-26)}
 c.restore()
}
function titolone(g,testo){
 const s=scritta(testo,7),c=g.screen.ctx;
 c.fillStyle='rgba(12,6,16,.55)';c.fillRect(0,240,800,110);
 c.fillStyle='#c98a2e';c.fillRect(0,240,800,3);c.fillRect(0,347,800,3);
 const z=min(1,740/s.width);c.drawImage(s,int(400-s.width*z/2),int(295-s.height*z/2),s.width*z,s.height*z)
}
