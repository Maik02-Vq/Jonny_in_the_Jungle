'use strict';
// Runtime for the subset of Python and Pygame used in the original game.
// La versione nell'indirizzo degli script vale anche per immagini e suoni: chi ha gia' giocato non mescola file vecchi e nuovi.
const VERSIONE=document.currentScript.src.split('?')[1],indirizzo=file=>file.startsWith('data:')?file:'assets/'+file+(VERSIONE?'?'+VERSIONE:'');
const $=id=>document.getElementById(id), noop=()=>{}, restart=Symbol(),finished=Symbol();
const {abs,min,max,trunc:int}=Math, math=Math, mod=(v,n)=>((v%n)+n)%n;
const len=a=>a.length, enumerate=a=>Array.from(a.entries()), all=a=>a.every(Boolean);
function range(a,b,d=1){if(b==null){b=a;a=0}let list=[];for(let i=a;d>0?i<b:i>b;i+=d)list.push(i);return list}
const random={
 random:Math.random,uniform:(a,b)=>a+Math.random()*(b-a),
 randint:(a,b)=>Math.floor(a+Math.random()*(b+1-a)),
 choice:a=>a[Math.floor(Math.random()*a.length)],
 sample(a,n){a=a.slice();return range(n).map(()=>a.splice(random.randint(0,a.length-1),1)[0])}
};
const contains=(obj,k)=>Array.isArray(obj)||typeof obj==='string'?obj.includes(k):Object.hasOwn(obj,k);
const py_get=(obj,k,d=null)=>Object.hasOwn(obj,k)?obj[k]:d, getattr=py_get, hasattr=(obj,k)=>k in obj;
const py_setdefault=(obj,k,d)=>Object.hasOwn(obj,k)?obj[k]:(obj[k]=d);
const py_append=(a,v)=>a.push(v),py_remove=(a,v)=>{let i=a.indexOf(v);if(i>=0)a.splice(i,1)};
const py_pop=(a,i=-1)=>a.splice(i,1)[0], py_update=Object.assign,py_index=(a,v)=>a.indexOf(v),py_startswith=(s,p)=>s.startsWith(p);
const __file__='',sys={exit(msg){if(msg)throw Error(msg);throw finished}},os={path:{join:(...parts)=>parts.at(-1),dirname:()=>'',exists:k=>k==='Testing_Sounds'||k==='Tema_Giungla.mp3'||!!files[k.toLowerCase()]}};
const color=([r,g,b,a=255])=>'rgba('+[r,g,b,a/255].join(',')+')';
function Rect(x,y,w,h){
 return {x:int(x),y:int(y),w:int(w),h:int(h),topleft:[int(x),int(y)],
 colliderect(r){return this.w>0&&this.h>0&&r.w>0&&r.h>0&&this.x<r.x+r.w&&r.x<this.x+this.w&&this.y<r.y+r.h&&r.y<this.y+this.h}};
}
function blank(w,h){
 const c=document.createElement('canvas');c.width=max(1,int(w));c.height=max(1,int(h));return c
}
class Surface {
 constructor(image,w=image.width,h=image.height){this.img=image;this.w=w;this.h=h;this.alpha=255}
 get ctx(){return this.context??=this.img.getContext('2d')}
 get_width(){return this.w}
 get_height(){return this.h}
 get_alpha(){return this.alpha}
 set_alpha(v){this.alpha=max(0,min(255,v??255))}
 get_rect(mode,[x,y]){return mode==='center'?Rect(x-int(this.w/2),y-int(this.h/2),this.w,this.h):Rect(x,y,this.w,this.h)}
 fill(col){let c=this.ctx;c.clearRect(0,0,this.w,this.h);c.fillStyle=color(col);c.fillRect(0,0,this.w,this.h)}
 blit(src,p){
  const [x,y]=p.topleft||p,c=this.ctx;
  c.globalAlpha=src.alpha/255;c.imageSmoothingEnabled=false;
  c.drawImage(src.img,int(x),int(y),src.w,src.h);c.globalAlpha=1;
 }
 copy(){let dest=new Surface(blank(this.w,this.h));dest.blit(this,[0,0]);return dest}
}
const images={},scale=(s,[w,h])=>new Surface(s.img,w,h);
function load_image(path,size){
 const s=images[path.toLowerCase()];if(!s)throw Error('Missing '+path);
 return scale(s,size||[s.w,s.h])
}
function rotate(s,degrees){
 const a=-degrees*Math.PI/180,cs=abs(Math.cos(a)),sn=abs(Math.sin(a));
 const r=new Surface(blank(s.w*cs+s.h*sn,s.h*cs+s.w*sn));
 r.ctx.translate(r.w/2,r.h/2);r.ctx.rotate(a);r.blit(s,[-s.w/2,-s.h/2]);return r
}
const textCache=new Map(),measure=blank(1,1).getContext('2d');
function speech(t,x,y,font,w=250,h=60){
 parla(t);
 const left=min(795-w,max(5,x-int(w/2))),top=max(4,y-h-20);
 pygame.draw.rect(screenSurface,[255,255,255],[left,top,w,h],0,10);
 pygame.draw.rect(screenSurface,[0,0,0],[left,top,w,h],2,10);
 const lines=t.split('\n'),lineHeight=min((h-12)/lines.length,font.size('Tg')[1]);
 lines.forEach((line,i)=>{
  const s=font.render(line,true,[0,0,0]);
  screenSurface.blit(scale(s,[min(w-18,s.w),lineHeight]),[left+9,top+(h-lines.length*lineHeight)/2+i*lineHeight])
 })
}
function Font(_,pt){
 const style='bold '+Math.round(pt*.68)+'px Arial, sans-serif',h=Math.ceil(pt*.8);
 function size(t){measure.font=style;return [min(744,Math.ceil(measure.measureText(t).width)+2),h]}
 return {size,render(t,aa,col){
  const key=JSON.stringify([pt,t,col]);
  if(textCache.has(key))return textCache.get(key);
  const s=new Surface(blank(...size(t))),ctx=s.ctx;
  ctx.font=style;ctx.textBaseline='middle';ctx.fillStyle=color(col);ctx.fillText(t,1,h*.52,s.w-1);
  if(textCache.size>=240)textCache.delete(textCache.keys().next().value);
  textCache.set(key,s);return s
 }}
}
const soundBank={},active=new Set();
let muted=false,paused=false;
// Use a fresh low-latency voice for each round. Never seek or interrupt the
// previous attack. The HTML audio element remains as a compatibility fallback.
let audioContext,shotBus;
async function preparePistol(){
 if(!window.AudioContext)return;
 try{
  audioContext??=new AudioContext({latencyHint:'interactive'});
  audioContext.resume().catch(noop);
  if(navigator.audioSession)navigator.audioSession.type='playback'; // iPhone col tasto silenzioso: la musica si sente come prima
  tieniAudio(!muted);
  if(!shotBus){shotBus=audioContext.createGain();shotBus.connect(audioContext.destination)}
 }catch(err){console.warn('Using standard audio for shots',err)}
}
// Dentro una cornice (copia di test, itch.io) Safari ignora la riga di audioSession e il silenzioso spegne tutto.
// Un elemento audio in funzione, anche se muto di contenuto, fa trattare la pagina come un lettore musicale.
let ponteAudio;
function tieniAudio(si){
 if(!navigator.audioSession||navigator.audioSession.type==='playback')return;
 if(!ponteAudio){
  const n=160000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0)); // 20 secondi di silenzio, 8 kHz
  t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);
  let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
  ponteAudio=new Audio('data:audio/wav;base64,'+btoa(s));ponteAudio.loop=true
 }
 if(si)ponteAudio.play().catch(noop);else ponteAudio.pause()
}
function playShot(){
 if(paused||muted)return;
 if(!effetti['s_revolver_1.mp3']||audioContext.state!=='running'){suono('revolver',1);return}
 const [file,volume]=variante('revolver',1),voice=audioContext.createBufferSource(),b=voice.buffer=effetti[file];
 // Alcuni browser lasciano il silenzio che l'MP3 mette all'inizio: si parte da dove comincia il colpo.
 if(b.inizio==null){const i=b.getChannelData(0).findIndex(v=>Math.abs(v)>.01);b.inizio=Math.max(0,i)/b.sampleRate}
 shotBus.gain.value=volume;
 abbassaEffetti();
 voice.connect(shotBus);
 voice.start(0,b.inizio);
}
// Effetti brevi gia' decodificati in memoria: partono senza bloccare il gioco.
// Dove WebAudio manca si usa l'elemento audio normale. Musica e voci: musica.js e voci.js.
const effetti={};
let effettiBus;
// Tiene i picchi lontani dal massimo quando piu' effetti suonano insieme alla musica.
function limitatore(contesto,ingresso){
 const l=contesto.createDynamicsCompressor(),g=contesto.createGain();
 l.threshold.value=-9;l.knee.value=6;l.ratio.value=12;l.attack.value=.003;l.release.value=.2;g.gain.value=.9;
 ingresso.connect(l);l.connect(g);return g
}
async function preparaEffetto(key,url){
 if(!audioContext||effetti[key])return;
 try{
  const dati=url.startsWith('data:')?Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0)).buffer:await(await fetch(url)).arrayBuffer();
  effetti[key]=await audioContext.decodeAudioData(dati);
  if(!effettiBus){effettiBus=audioContext.createGain();effettiBus.gain.value=muted?0:1;limitatore(audioContext,effettiBus).connect(audioContext.destination)}
 }catch(err){console.warn('Using standard audio for '+key,err)}
}
// Lo sparo si sente anche mentre si raccoglie un tesoro: gli altri effetti si abbassano per un attimo.
function abbassaEffetti(){
 if(!effettiBus)return;
 const g=effettiBus.gain,t=audioContext.currentTime;
 g.cancelScheduledValues(t);g.setTargetAtTime(.32,t,.002);g.setTargetAtTime(1,t+.045,.023)
}
const voci=new Set(),fermaVoci=()=>{for(const v of voci)v.stop();voci.clear()};
function Sound(name){
 let audio,volume=1,chiave,voce,forza;
 const handle={
  load(k){chiave=k.toLowerCase();audio=soundBank[chiave]},
  set_volume(v){volume=v;if(audio)audio.volume=v},
  set_endevent:noop,
  play(loops=0){
   if(!audio)return;
   if(effetti[chiave]&&!loops&&audioContext.state==='running'){
    handle.sfuma(12);
    const v=voce=audioContext.createBufferSource(),g=forza=audioContext.createGain();
    g.gain.value=volume;v.buffer=effetti[chiave];v.connect(g);g.connect(effettiBus);
    v.onended=()=>voci.delete(v);voci.add(v);v.start();return
   }
   audio.loop=loops===-1;audio.volume=volume;audio.muted=muted;
   audio.currentTime=0;active.add(audio);audio.onended=()=>active.delete(audio);
   if(!paused)audio.play().catch(noop)
  },
  sfuma(ms){ // si spegne in ms millesimi, senza lo schiocco di un taglio netto
   if(!voce||!voci.has(voce))return;
   const t=audioContext.currentTime;forza.gain.setValueAtTime(forza.gain.value,t);forza.gain.linearRampToValueAtTime(0,t+ms/1000);voce.stop(t+ms/1000+.005);voce=null
  },
  stop(){if(voce&&voci.delete(voce))voce.stop();if(audio){audio.pause();active.delete(audio)}}
 };
 if(name)handle.load(name);return handle
}
const screenSurface=new Surface($('canvas'));
screenSurface.context=$('canvas').getContext('2d',{alpha:false});
const keys={},tap={},events=[];
let now=0;
const pygame={
 init:noop,quit:noop,KEYDOWN:1,QUIT:2,USEREVENT:3,SRCALPHA:1,
 K_LEFT:'ArrowLeft',K_RIGHT:'ArrowRight',K_UP:'ArrowUp',K_DOWN:'ArrowDown',
 K_RETURN:'Enter',K_SPACE:'Space',K_a:'KeyA',K_s:'KeyS',K_k:'KeyK',K_p:'KeyP',
 event:{get:()=>events.splice(0)},key:{get_pressed:()=>({...keys,...tap})},
 display:{set_caption:noop,update:noop,set_mode:()=>screenSurface},
 mixer:{init:noop,Sound,music:{load:noop,play:noop,set_volume:noop,set_endevent:noop}},time:{Clock:noop,get_ticks:()=>Math.floor(due)},
 font:{Font},image:{load:load_image},transform:{scale,rotate},Rect,Surface:([w,h])=>new Surface(blank(w,h)),
 draw:{
  rect(s,col,[x,y,w,h],line=0,radius=0){
   if(w<=0||h<=0)return;const c=s.ctx;c.fillStyle=c.strokeStyle=color(col);
   if(!radius&&!line){c.fillRect(int(x),int(y),int(w),int(h));return}
   c.beginPath();c.roundRect(x,y,w,h,radius);if(line){c.lineWidth=line;c.stroke()}else c.fill()
  },
  circle(s,col,[x,y],r){const c=s.ctx;c.fillStyle=color(col);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 }
};
function advanceBullets(g){
 if(g.arrivo||presentazione(g))g.keys={};
 tastiCapanna(g);
 tastiEnigma(g);
 tastiTrappola(g);
 tastiPonte(g);
 tastiRitorno(g);
 tastiCanoa(g);
 tastiAlato(g);
 tastiFrusta(g);
 tastiBalestra(g);
 aggiornaScatto(g);
 g.scenaDisegnata=g.current_background;
 if(g.shotScene!==g.current_background){
  g.bullets.length=0;g.shotScene=g.current_background;
  g.nextShot=0;g.ultimoColpo=-1e9;g.pendingShot=-1;
 }
 for(let i=g.bullets.length-1;i>=0;i--){
  const b=g.bullets[i];
  b.x+=g.bullet_velocity*b.verso;
  if(b.x>g.WINDOW_WIDTH||b.x<-5)g.bullets.splice(i,1);
  else if(g.current_background===0&&g.snake_alive&&abs(b.x-g.snake.x)<60&&abs(b.y-g.snake.y)<60){
   g.snake_alive=false;g.bullets.splice(i,1)
  }
 }
}
function drawPlayerAndFire(g){
 const id=g.current_background,air=id>=18&&id<=22;
 muoviCapanna(g);
 muoviPonte(g);
 controllaColpi(g);
 const locked=!!g.arrivo||!!g.fuga?.morte||g.casa?.piano==='scala'||g.enigma?.fase==='sale'||g.trappola?.jonny||g.ponte?.volo||g.guerriero?.caduta||jonnyInScena(g)||furtoInCorso(g)||!!g.armeggia||presentazione(g)||frustaOccupata(g)||g.is_on_canoa||id===15||id===16||g.showing_light_portal||g.shotScene!==id;
 // A tap survives a single short cooldown, never a scene or a pause.
 if(tap.KeyA&&!locked)g.pendingShot=due+CADENZA;
 if(locked)g.pendingShot=-1;
 // One round per key press: holding the key does not fire again.
 const fire=!locked&&g.pendingShot>=due&&due+.01>=g.nextShot;
 if(fire){
  g.nextShot=due+CADENZA;
  g.ultimoColpo=due;if(haFucile(g))g.colpoFucile=due;
  g.pendingShot=-1;
 }
 const x=int(g.jonny_x),y=int(g.jonny_y);
 if(g.arrivo)disegnaArrivo(g);
 else if(g.fuga?.morte)disegnaTravolto(g,g.screen.ctx,x);
 else if(air)disegnaAliante(g,x,y+Math.round(2*Math.sin(due/300)));
 else if(scendeScala(g))disegnaDiscesa(g);
 else if(g.trappola?.jonny||jonnyInScena(g)||g.nascosto); // lo disegnano trappola.js e ritorno.js
 else if(g.ponte&&id===10){ // piu' piccolo sul ponte, che e' piu' lontano
  const c=g.screen.ctx,k=scalaPonte(g);c.save();c.translate(x+34,y+PIEDI);c.scale(k,k);c.translate(-x-34,-y-PIEDI);disegnaJonny(g,x,y);c.restore()
 }
 else if(id===2)disegnaSentiero(g);
 else if(g.casa?.piano==='scala')disegnaSullaScala(g,x,y);
 else if(alQuadro(g))disegnaArmeggio(g,x,y);
 else if(g.guerriero?.caduta?.fase==='giu'){ // precipita dalla piattaforma, girando su se stesso
  const c=g.screen.ctx,a=(due-g.guerriero.caduta.da)*.17;c.save();c.translate(x+34,y+50);c.rotate(a*RAD);c.translate(-x-34,-y-50);disegnaJonny(g,x,y);c.restore()
 }
 else if(id<14||id>16)disegnaJonny(g,x,y-(id===5&&!g.is_jumping?Math.round(altezzaTerra(g,x+40)):0));
 disegnaDavantiCapanna(g);
 disegnaPallottole(g);
 troncoVia(g);
 disegnaDavantiEnigma(g);
 disegnaDavantiPonte(g);
 raccogliCanoa(g);
 disegnaPiranha(g);
 disegnaFiume(g);
 pulisciTrappola(g);
 pulisciRitorno(g);
 if(fire){
  // Jonny spara dove guarda; a sinistra la canna e' speculare attorno al perno.
  let shot;
  if(id===2)shot=boccaSentiero(g);
  else{
   const verso=air?1:g.animazione.verso,canna=air?148:g.is_jumping?72:79;
   const k=scalaPonte(g),avanti=verso>0?canna:63-canna;
   shot={x:x+34+(avanti-34)*k,y:air?y+92:y+PIEDI-(PIEDI-37)*k,verso};
  }
  g.bullets.push(shot);
  if(air){suono('fendente',.4);suono('legno_gira',.25)}else if(haFucile(g))sparaFucile(g,shot);else playShot(); // in volo la balestra, a terra la pistola
 }
 for(const b of g.bullets){
  const c=g.screen.ctx;
  if(air){c.globalAlpha=.4;c.fillStyle='#ff8a2a';c.fillRect(int(b.x-46),int(b.y),28,3);c.globalAlpha=1;pezzoVolo(c,'freccia',b.x,b.y+2,0,1.35,1.35);continue}
  if(b.fucile)for(let i=1;i<7;i++){c.globalAlpha=.75-.11*i;c.fillStyle=i<3?'#fff2b0':'#ff9a2a';c.fillRect(int(b.x-b.verso*i*7),int(b.y+1),7,3)}
  c.globalAlpha=1;c.fillStyle='#ffae27';c.fillRect(b.verso>0?b.x-3:b.x+3,b.y+1,5,2);
  g.screen.blit(g.bullet_image,[b.x,b.y]);
  c.fillStyle='#fff9ab';c.fillRect(b.x+1,b.y+1,3,2);
 }
 fucileBrutto(g,g.screen.ctx);
}
// The simulation clock advances at the source frame rate, including during cutscenes.
let game,run,due=0,last=0,playing=false,loading=false;
function reset(skip){
 game={restart_game:skip?{_has_reset:true}:{}};run=adventure(game,skip);now=0;due=0;events.length=0;
 for(const a of active)a.pause();active.clear();fermaVoci();azzeraVoci();spostaTela(0,0)
}
function step(){
 try{
  riprendiDita();
  const result=run.next();
  segnaPunto(game);contaFine(game);
  aggiornaVoci(game);aggiornaMusica(game);accendiEnter();
  for(const key in tap)delete tap[key];
  events.length=0;
  if(result.done)throw finished;
  if(!Number.isFinite(result.value))throw Error('Invalid timer');
  due+=max(1,result.value)
 }catch(e){
  if(e===restart){riparti(game.punto);return} // si riprova dall'ultimo checkpoint
  if(e===alMenu){stop();return}
  if(e===finished){cancellaPartita();stop();return} // storia finita: non resta niente da riprendere
  throw e
 }
}
function tick(t){
 if(!playing)return;
 if(!paused){
  // Al massimo due passi per volta: recuperarne di piu' allungherebbe lo scatto.
  now+=last?min(34,t-last):0;
  // rAF timestamps are rounded. A small tolerance prevents alternating
  // duplicate and double steps on nominal 60 Hz displays.
  try{while(playing&&due<=now+1)step()}catch(e){console.error(e);stop('Game interrupted. Press play to restart.');return}
 }
 last=t;if(playing)requestAnimationFrame(tick)
}
const message=document.querySelector('output'),bar=document.querySelector('progress');
function stop(msg=''){
 playing=false;loading=false;paused=false;last=0;tieniAudio(false);$('stage').classList.remove('gioca','carica');
 for(const a of active)a.pause();active.clear();fermaVoci();azzeraVoci();fermaMusica();fermaFondo();clearKeys();
 $('paused').hidden=true;$('pause').disabled=true;$('cover').hidden=false;
 bar.hidden=true;$('play').hidden=false;message.textContent=msg;apriTitolo()
}
async function preload(){
 const entries=Object.entries(files);
 let count=0,current=0;
 async function worker(){
  while(current<entries.length){
   const [key,file]=entries[current++],url=indirizzo(file);
   if(key.endsWith('.mp3')){
    if(!soundBank[key]){const a=new Audio(url);a.preload='auto';soundBank[key]=a}
    await preparaEffetto(key,url)
   }else if(!images[key]){
    const img=new Image();
    for(let attempt=0;;attempt++){
     try{
      if(img.decode){img.src=url;await img.decode()}
      else await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url});
      break
     }catch(error){
      if(attempt||url.startsWith('data:'))throw error;
      await new Promise(resolve=>setTimeout(resolve,200));
     }
    }
    // Immagine gia' decodificata: nessuno scatto la prima volta che compare.
    images[key]=new Surface(window.createImageBitmap?await createImageBitmap(img).catch(()=>img):img)
   }
   bar.value=++count/entries.length;message.textContent='LOADING  '+Math.round(bar.value*100)+'%'
  }
 }
 const results=await Promise.allSettled(range(6).map(worker));
 for(const result of results)if(result.status==='rejected')throw result.reason;
 preparaJonny()
}
async function start(dalMenu,continua){
 if(playing||loading)return;
 titolo.scelta=menuOra().voci.indexOf(continua===true?'continua':'play'); // la barra di caricamento sta nel cartello scelto
 loading=true;$('stage').classList.add('carica');$('play').hidden=true;bar.hidden=false;bar.value=0;
 // Start media during the user gesture on browsers that restrict autoplay.
 for(const [name,file] of Object.entries(files)){
  if(!name.endsWith('.mp3'))continue;
  const a=soundBank[name]??=new Audio(indirizzo(file));
  a.muted=true;a.play().catch(noop);a.pause();
 }
 try{
  await preparePistol();caricaBrano('giungla');await preload();
  if(dalMenu===true)await chiudiTitolo();
  if(continua===true&&partita)riparti(partita);else reset(false);
  $('stage').classList.add('gioca');$('stage').classList.remove('carica');
  $('cover').hidden=true;$('pause').disabled=false;
  playing=true;loading=false;requestAnimationFrame(tick);
  if(document.hidden)pause(true)
 }catch(e){console.error(e);stop('Loading failed. Please try again.')}
}
function clearKeys(){
 for(const key in keys)delete keys[key];for(const key in tap)delete tap[key];events.length=0
}
function pause(value){
 if(!playing||paused===value)return;
 clearKeys();paused=value;last=0;$('paused').hidden=!paused;
 game.pendingShot=-1;
 if(shotBus&&paused)shotBus.gain.value=0;
 if(paused)audioContext?.suspend().catch(noop);else audioContext?.resume().catch(noop);
 tieniAudio(!paused&&!muted);
 for(const a of active)if(paused)a.pause();else a.play().catch(noop)
}
function toggleSound(){
 muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));
 tieniAudio(playing&&!paused&&!muted);
 if(muted&&shotBus)shotBus.gain.value=0;
 if(effettiBus){effettiBus.gain.cancelScheduledValues(0);effettiBus.gain.value=muted?0:1}
 if(busVoci)busVoci.gain.value=muted?0:VOLUME_VOCI;
 livelloMusica();livelloFondo(game);
 for(const a of active)a.muted=muted
}
async function full(){
 const stage=$('stage');
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(stage.classList.contains('expand')){stage.classList.remove('expand');return}
 if(stage.requestFullscreen){try{await stage.requestFullscreen();return}catch{}}
 stage.classList.toggle('expand')
}
function input(key,down){
 if(!playing||paused)return;
 if(down&&key==='Enter'&&game.phase==='intro')game.skipIntro=true;
 if(down&&!keys[key]){toccoFreccia(game,key);events.push({type:1,key});tap[key]=true}
 keys[key]=down
}
$('play').onclick=()=>start(true);$('continua').onclick=()=>start(true,true);$('resume').onclick=()=>pause(false);
$('pause').onclick=()=>pause(!paused);$('sound').onclick=toggleSound;$('full').onclick=full;
$('info').onclick=()=>{
 pause(true);
 $('credits').showModal();
};
document.addEventListener('keydown',e=>{
 if($('credits').open)return;
 if(e.code==='Escape')$('stage').classList.remove('expand');
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const key=e.code==='NumpadEnter'?'Enter':e.code;
 if(key==='Enter'&&e.target.matches?.('a:focus-visible'))return; // Impressum e privacy da tastiera
 if(!['KeyF','KeyM','KeyP','Enter','Space','KeyA','KeyS','KeyK','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(key))return;
 if(!playing&&tastoTitolo(key,e)){e.preventDefault();return}
 if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(key)&&e.target.matches(':focus-visible'))return;
 e.preventDefault();if(e.repeat)return;
 if(key==='KeyF')full();
 else if(key==='KeyM')toggleSound();
 else if(key==='KeyP')pause(!paused);
 else if(key==='Enter'&&!playing)start();
 else if(key==='Enter'&&paused)pause(false);
 else input(key,true)
});
document.addEventListener('keyup',e=>input(e.code==='NumpadEnter'?'Enter':e.code,false));
document.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>b.blur()));
// Pulsanti sullo schermo. Le dita appoggiate si rileggono per intero a ogni tocco (e.touches):
// se un rilascio va perso il tasto non resta giu'. Il dito puo' scivolare da un pulsante all'altro.
const pulsanti=[...document.querySelectorAll('[data-key]')],premuti=new Set;
const MOVIMENTO=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
let misure; // dove stanno i pulsanti: si misurano quando si appoggia un dito, non a ogni movimento
const misura=()=>{misure={croce:croce.getBoundingClientRect(),azioni:pulsanti.filter(b=>!b.closest('.pad')).map(b=>[b,b.getBoundingClientRect()])}};
function sotto(x,y){ // il pulsante a destra sotto il dito, o il piu' vicino entro 16 punti
 let scelto=null,minimo=16;
 for(const [b,r] of misure.azioni){
  const d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
  if(d<minimo){minimo=d;scelto=b;if(!d)break}
 }
 return scelto
}
// La croce e' un pezzo solo: conta da che parte del centro sta il dito, anche se scivola fuori. In diagonale valgono due frecce.
const croce=document.querySelector('.pad'),pulsante=k=>pulsanti.find(b=>b.dataset.key===k);
function direzioni(x,y){
 const r=misure.croce,dx=x-r.left-r.width/2,dy=y-r.top-r.height/2,a=Math.abs(dx),b=Math.abs(dy);
 if(Math.hypot(dx,dy)<r.width*.1)return [];
 return [a>b*.58&&pulsante(dx>0?'ArrowRight':'ArrowLeft'),b>a*.58&&pulsante(dy>0?'ArrowDown':'ArrowUp')].filter(Boolean)
}
function dita(e){
 if(e.cancelable)e.preventDefault(); // niente lente, selezione o doppio tocco di iOS
 const ora=new Set;let nuovo=false;
 if(e.type==='touchstart'||!misure)misura();
 for(const t of e.touches){
  if(t.target.closest?.('.pad'))direzioni(t.clientX,t.clientY).forEach(b=>ora.add(b));
  else if(t.target.closest?.('aside')){const b=sotto(t.clientX,t.clientY);if(b)ora.add(b)}
 }
 for(const b of ora)if(!premuti.has(b))nuovo=true;
 if(!nuovo&&ora.size===premuti.size)return; // il dito trema ma i tasti sono gli stessi
 premi(ora);
 if(nuovo)try{navigator.vibrate?.(10)}catch{} // Android; l'iPhone non lo permette alle pagine web
}
function premi(ora){
 for(const b of premuti)if(!ora.has(b)){premuti.delete(b);b.classList.remove('down');input(b.dataset.key,false)}
 for(const b of ora)if(!premuti.has(b)){premuti.add(b);b.classList.add('down');input(b.dataset.key,true)}
 const c=k=>premuti.has(pulsante(k))?1:0; // la croce si inclina verso il dito
 croce.style.setProperty('--x',c('ArrowRight')-c('ArrowLeft'));croce.style.setProperty('--y',c('ArrowDown')-c('ArrowUp'))
}
// Enter si illumina quando il gioco lo aspetta davvero (chiamaEnter: l'ultimo momento in cui lo ha chiesto).
let chiamaEnter=-1e9,enterAcceso=false;
function accendiEnter(){
 const vuole=Math.abs(due-chiamaEnter)<150;
 if(vuole!==enterAcceso)pulsante('Enter').classList.toggle('chiama',enterAcceso=vuole)
}
// Dopo una scenetta o una pausa i tasti si azzerano: la freccia ancora sotto il dito riparte da sola.
function riprendiDita(){for(const b of premuti)if(MOVIMENTO.includes(b.dataset.key))keys[b.dataset.key]=true}
for(const tipo of ['touchstart','touchmove','touchend','touchcancel'])document.querySelector('aside').addEventListener(tipo,dita,{passive:false});
pulsanti.forEach(b=>{
 b.onpointerdown=e=>{if(e.pointerType==='touch')return;e.preventDefault();b.setPointerCapture(e.pointerId);premi(new Set([b]))};
 b.onlostpointercapture=e=>{if(e.pointerType!=='touch')premi(new Set)};
 b.oncontextmenu=e=>e.preventDefault()
});
window.addEventListener('blur',()=>pause(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
preparaTitolo();
