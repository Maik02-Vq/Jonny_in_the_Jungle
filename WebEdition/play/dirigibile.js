'use strict';
// ---- Il dirigibile di ferro del Capitano ---------------------------------------------------------
// Nella prima parte si vede due volte, senza parole: lontano dietro le nuvole nel volo al tramonto (tratto 2)
// e come sagoma nel finale, sulla scia dell'albatros. Il disegno viene da dirigibile.py, prua a destra.
const NAVE_L=300,NAVE_H=150,NAVE_FANALE=[232,112],NAVE_ASTA=[49,4],NAVE_ELICA=[52,101],NAVE_VOLO=15000;
const sagomeNave={};
// tinta e quanto coprono il disegno: 0 = com'e', 1 = solo sagoma
function immagineNave(tinta,quanto){
 const chiave=tinta+quanto;if(sagomeNave[chiave])return sagomeNave[chiave];
 const c=blank(NAVE_L,NAVE_H),x=c.getContext('2d');x.drawImage(images['dirigibile.png'].img,0,0);
 x.globalCompositeOperation='source-atop';x.globalAlpha=quanto;x.fillStyle=tinta;x.fillRect(0,0,NAVE_L,NAVE_H);
 return sagomeNave[chiave]=c
}
function disegnaDirigibile(ctx,x,y,k,{tinta='#000000',quanto=0,alfa=1,rosso='#c42c30'}={}){ // x,y = centro dello scafo
 ctx.save();ctx.globalAlpha*=alfa;ctx.imageSmoothingEnabled=false;ctx.translate(int(x),int(y));ctx.rotate(.012*Math.sin(due/1300));ctx.scale(k,k);ctx.translate(-150,-62);
 ctx.fillStyle=rosso; // la bandiera, rossa come i cappotti dei soldati
 for(let i=0;i<13;i++){const h=14-i*.35,o=Math.round(2.2*Math.sin(due/110+i*.62)*min(1,i/4));ctx.fillRect(NAVE_ASTA[0]-3-(i+1)*3,NAVE_ASTA[1]+o,3,h)}
 ctx.drawImage(immagineNave(tinta,quanto),0,0);
 const [ex,ey]=NAVE_ELICA,r=17*Math.abs(Math.cos(due/38)); // l'elica, quasi di taglio
 ctx.fillStyle=quanto>.5?tinta:'#30344a';ctx.fillRect(ex-3,ey-r,3,2*r);ctx.fillRect(ex-6,ey-2,6,5);
 ctx.restore();
 const b=max(0,Math.sin(due/420))**3,fx=x+(NAVE_FANALE[0]-150)*k,fy=y+(NAVE_FANALE[1]-62)*k; // il fanale rosso si accende e si spegne
 ctx.save();ctx.globalAlpha*=alfa;ctx.globalCompositeOperation='lighter';alone(ctx,fx,fy,(26+52*b)*max(.5,k),'255,40,30',.35+.6*b);ctx.restore();
 ctx.save();ctx.globalAlpha*=alfa;ctx.fillStyle=b>.4?'#ffd0b0':'#ff3a2a';const l=max(2,Math.round(4*k));ctx.fillRect(int(fx-l/2),int(fy-l/2),l,l);ctx.restore()
}
function nuvolaTramonto(i){ // le nuvole bianche del volo, con i colori del cielo del secondo tratto
 if(sagomeNave[i])return sagomeNave[i];
 const [sx,sy,w,h]=VOLO['bianca'+i],c=blank(w,h),x=c.getContext('2d');x.drawImage(images['volo_pezzi.png'].img,sx,sy,w,h,0,0,w,h);
 const m=x.getImageData(0,0,w,h),q=m.data,T=[[178,106,120],[222,150,120],[246,200,142],[255,236,190]];
 for(let k=0;k<q.length;k+=4){const l=max(0,min(2.99,(q[k]*.6+q[k+1]*.3+q[k+2]*.1-60)/65)),n=int(l);for(let j=0;j<3;j++)q[k+j]=tra(T[n][j],T[n+1][j],l-n)}
 x.putImageData(m,0,0);return sagomeNave[i]=c
}
// Nel volo: passa piano da sinistra a destra, piccolo e velato dal cielo. E' sfondo: non si colpisce e non attacca.
function naveLontana(ctx,v){
 const t=v.nave==null?-1:due-v.nave;if(t<0||t>NAVE_VOLO)return;
 const u=t/NAVE_VOLO,x=tra(-120,920,u),y=150+10*Math.sin(t/1700)-(v.y-240)*.02;
 disegnaDirigibile(ctx,x,y,.62,{tinta:'#7a4a78',quanto:.72,alfa:.92,rosso:'#8e2f4e'});
 ctx.save();ctx.globalAlpha*=fascia01(t,0,1500)*(1-fascia01(t,NAVE_VOLO-1500,NAVE_VOLO));ctx.imageSmoothingEnabled=false; // nuvole del tramonto che lo coprono a tratti
 for(let i=0;i<4;i++){const c=nuvolaTramonto(i%3);ctx.drawImage(c,int(tra(-160,720,(i+.4)/4)+30*Math.sin(t/4000+i)-u*70),int(y-c.height*.3+[14,-34,20,-22][i]),int(c.width*.9),int(c.height*.66))}
 ctx.restore()
}
// Nel finale: l'albatros e' passato, lui lo segue.
function sagomaNave(ctx,t){
 const q=t-TEMPI_U.nave;if(!OMBRA_FINALE||q<=0||q>3400)return;
 const u=q/3400,scuro=Math.sin(Math.PI*u);
 ctx.fillStyle='rgba(8,10,28,'+.26*scuro+')';ctx.fillRect(0,0,800,600);
 disegnaDirigibile(ctx,tra(-420,1250,u),138-14*Math.sin(u*Math.PI),2,{tinta:'#120d22',quanto:.93,alfa:.94,rosso:'#4a1024'})
}
