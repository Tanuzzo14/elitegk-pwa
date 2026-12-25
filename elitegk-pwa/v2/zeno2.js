/* Zeno 4 · la lepre di Gino Fit, costruita con la grammatica delle mascotte di Duolingo (vedi docs/ZENO.md):
   - una sola forma per testa e corpo (campana arrotondata), simmetrica e di fronte;
   - poche forme base: cerchi, rettangoli arrotondati, semicerchi; niente contorni, niente ombre sfumate;
   - maschera più chiara attorno agli occhi, occhi grandi con pupille scure e un punto di luce;
   - le espressioni vengono dalle palpebre (sopra e sotto), dalla bocca e dalle braccia;
   - braccia a semicerchio ai lati (come le ali di Duo), piedi a pillola, pancia chiara con tre segni di pelo.
   Quello che fa è fitness, non lingua: telefono col piano, manubrio, borraccia, sonno.
   Script classico caricato prima di js/app.js: anche le parti disegnate dal motore usano questo Zeno.
   window.zeno2(umore, larghezza, posa) → SVG (stringa fissa nostra, nessun testo dell'utente).
   Umori: ok happy proud sleepy worried wink think sad stern
   Pose: clip (braccia giù) coach (telefono col piano) cheer (braccia su) wave rest lift (manubrio) drink (borraccia) flex
   Gruppi animabili (ui/ZenoLive.jsx): z-all z-sh z-body z-tail z-armL z-armR z-head z-earL z-earR z-eyes z-pupL z-pupR
   z-lidL z-lidR (palpebre: data-k = apertura di base) z-mouth z-prop z-zz */
(function(){
"use strict";
var C={f:"#FF8A2A",fd:"#F07116",fl:"#FFB062",c:"#FFF3E3",cs:"#F6DCBF",pk:"#FFA9A3",pn:"#FF8B85",e:"#1B1E2B",w:"#FFFFFF",m:"#8A2414",t:"#FF6F6A",
  ph:"#262A36",scr:"#FFFFFF",gr:"#C9CED8",ac:"#FF8A2A",tick:"#FFC247",tear:"#9CC8F0",db:"#3A3F4D",dbl:"#5B6172",bt:"#E9EEF5"};
var uid=0;
var EX={L:78,R:122},EY=82,ER=18.5;
// palpebre: apertura (0 aperto … 1 chiuso) e inclinazione in gradi verso il centro (+ arrabbiato, − preoccupato)
var LID={ok:[.12,0],happy:[.08,0],proud:[1,0],sleepy:[.72,0],worried:[.26,-16],wink:[.08,0],think:[.3,8],sad:[.3,-18],stern:[.42,18]};
var LOW={happy:.28,proud:0,wink:.25,think:0,ok:.06};
function eye(side,m,id){
  var x=EX[side],s=side==="L"?1:-1,cp="ze"+side+id,l=LID[m]||LID.ok,k=l[0],r=l[1]*s,low=LOW[m]||0;
  var px=x+s*3,py=EY+1;
  if(m==="think"){px=x+5;py=EY-5;}
  var closedArc=function(){return '<path d="M'+(x-13)+' '+(EY+4)+'q13-15 26 0" stroke="'+C.e+'" stroke-width="6" fill="none" stroke-linecap="round"/>';};
  if(m==="proud"||(m==="wink"&&side==="R"))return '<g class="z-eye'+side+'">'+closedArc()+'</g>';
  return '<g class="z-eye'+side+'"><clipPath id="'+cp+'"><circle cx="'+x+'" cy="'+EY+'" r="'+(ER+1.2)+'"/></clipPath>'+
    '<circle cx="'+x+'" cy="'+EY+'" r="'+ER+'" fill="'+C.w+'"/>'+
    '<g class="z-pup'+side+'"><circle cx="'+px+'" cy="'+py+'" r="10.5" fill="'+C.e+'"/><circle cx="'+(px+3.6)+'" cy="'+(py-4)+'" r="3.6" fill="'+C.w+'"/></g>'+
    '<g clip-path="url(#'+cp+')">'+
      '<g transform="rotate('+r+' '+x+' '+EY+')"><rect class="z-lid'+side+'" data-k="'+k+'" x="'+(x-30)+'" y="'+(EY-ER-8)+'" width="60" height="'+(2*ER+8)+'" fill="'+C.f+'" style="transform-box:fill-box;transform-origin:50% 0%;transform:scaleY('+k+')"/></g>'+
      (low?'<rect x="'+(x-30)+'" y="'+(EY+ER-2*ER*low)+'" width="60" height="'+(2*ER*low+2)+'" rx="'+(ER*low)+'" fill="'+C.f+'"/>':'')+
    '</g></g>';
}
function mouth(m){
  if(m==="sleepy")return '<ellipse cx="100" cy="115" rx="4.5" ry="5" fill="'+C.m+'"/>';
  if(m==="worried"||m==="sad")return '<path d="M89 118q11-8 22 0" stroke="'+C.m+'" stroke-width="4.6" fill="none" stroke-linecap="round"/>';
  if(m==="stern")return '<rect x="91" y="112" width="18" height="5" rx="2.5" fill="'+C.m+'"/>';
  if(m==="think")return '<path d="M93 115q7 4 15-2" stroke="'+C.m+'" stroke-width="4.4" fill="none" stroke-linecap="round"/>';
  if(m==="ok")return '<path d="M91.5 110.5q8.5 7 17 0" stroke="'+C.m+'" stroke-width="3.8" fill="none" stroke-linecap="round"/>';
  // bocca aperta (happy, proud, wink): piccola, sotto il naso, con dentini e lingua
  return '<path d="M90.5 109h19a2 2 0 0 1 2 2.3c-1.5 7.4-5.7 11.7-11.5 11.7s-10-4.3-11.5-11.7a2 2 0 0 1 2-2.3z" fill="'+C.m+'"/>'+
    '<rect x="95.5" y="109" width="9" height="5.5" rx="2" fill="'+C.w+'"/>'+
    '<path d="M93.6 119.6c2-2.2 4.2-3.2 6.4-3.2s4.4 1 6.4 3.2c-1.8 1.7-4 2.6-6.4 2.6s-4.6-.9-6.4-2.6z" fill="'+C.t+'"/>';
}
// braccio a semicerchio con il perno alla spalla; a = rotazione (0 = giù)
function arm(cls,sx,a,extra){
  return '<g transform="translate('+sx+' 130) rotate('+a+')"><g class="'+cls+'"><rect x="-10.5" y="-8" width="21" height="50" rx="10.5" fill="'+C.fd+'"/><circle cx="0" cy="44" r="12" fill="'+C.f+'"/>'+(extra||"")+'</g></g>';
}
function phone(){
  return '<g class="z-prop" transform="translate(118 124) rotate(8)">'+
    '<rect x="0" y="0" width="42" height="66" rx="9" fill="'+C.ph+'"/><rect x="4" y="5" width="34" height="56" rx="6" fill="'+C.scr+'"/>'+
    '<circle cx="21" cy="24" r="9.5" fill="none" stroke="'+C.gr+'" stroke-width="4"/><path d="M21 14.5a9.5 9.5 0 0 1 9.1 12.3" fill="none" stroke="'+C.ac+'" stroke-width="4" stroke-linecap="round"/>'+
    '<rect x="9" y="41" width="24" height="4" rx="2" fill="'+C.gr+'"/><rect x="9" y="49" width="16" height="4" rx="2" fill="'+C.gr+'"/>'+
    '<g stroke="'+C.tick+'" stroke-width="4.5" stroke-linecap="round"><path d="M46 4l8 -6"/><path d="M48 16l10 0"/></g></g>';
}
function dumbbell(x,y,rot){
  return '<g class="z-prop" transform="translate('+x+' '+y+') rotate('+rot+')"><rect x="-17" y="-2.6" width="34" height="5.2" rx="2.6" fill="'+C.dbl+'"/>'+
    '<rect x="-22" y="-10" width="9" height="20" rx="3.5" fill="'+C.db+'"/><rect x="13" y="-10" width="9" height="20" rx="3.5" fill="'+C.db+'"/></g>';
}
function bottle(){
  return '<g class="z-prop" transform="translate(166 54) rotate(10)"><rect x="5" y="-8" width="14" height="10" rx="3" fill="'+C.db+'"/><rect x="0" y="0" width="24" height="46" rx="9" fill="'+C.bt+'"/>'+
    '<rect x="0" y="18" width="24" height="16" fill="'+C.ac+'" opacity=".9"/><rect x="5" y="6" width="4" height="10" rx="2" fill="'+C.w+'"/></g>';
}
function zeno2(m,size,pose){
  m=m||"ok";if(!LID[m])m="ok";size=size||96;pose=pose||"coach";var id=++uid;
  var aL=14,aR=-14,front="",back="";
  var mus='<circle cx="-8" cy="20" r="9" fill="'+C.fd+'"/>';
  if(pose==="cheer"){aL=145;aR=-145;}
  else if(pose==="wave"){aR=-145;}
  else if(pose==="rest"){aL=9;aR=-9;}
  else if(pose==="coach"){aR=-8;back=phone();}
  else if(pose==="lift"){aR=-150;back=dumbbell(178,86,-8);}
  else if(pose==="flex"){aL=118;aR=-118;}
  else if(pose==="drink"){aR=-140;back=bottle();}
  var zz=m==="sleepy"?'<g class="z-zz" fill="#8A91A3" font-family="Space Grotesk,system-ui,sans-serif" font-weight="500"><text x="150" y="30" font-size="22">z</text><text x="168" y="10" font-size="15">z</text></g>':"";
  var tear=m==="sad"?'<path d="M'+(EX.L-10)+' '+(EY+22)+'c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="'+C.tear+'"/>':"";
  var h=Math.round(size*254/200);
  return '<svg class="zn2" viewBox="0 -34 200 254" width="'+size+'" height="'+h+'" aria-hidden="true" focusable="false" shape-rendering="geometricPrecision">'+
  '<style>@media (prefers-reduced-motion:reduce){.zn2 *{animation:none!important}}</style>'+
  '<g class="z-all">'+
  '<ellipse class="z-sh" cx="100" cy="218" rx="54" ry="4.5" fill="#1B1E2B" opacity=".12"/>'+
  '<g class="z-body">'+
    '<g class="z-tail"><circle cx="139" cy="171" r="8" fill="'+C.c+'"/></g>'+
    '<g class="z-earL"><rect x="62" y="-22" width="30" height="84" rx="15" fill="'+C.f+'" transform="rotate(-8 77 56)"/><rect x="69.5" y="-12" width="15" height="58" rx="7.5" fill="'+C.pk+'" transform="rotate(-8 77 56)"/></g>'+
    '<g class="z-earR"><rect x="108" y="-22" width="30" height="84" rx="15" fill="'+C.f+'" transform="rotate(8 123 56)"/><rect x="115.5" y="-12" width="15" height="58" rx="7.5" fill="'+C.pk+'" transform="rotate(8 123 56)"/></g>'+
    '<rect x="72" y="170" width="24" height="38" rx="12" fill="'+C.fd+'"/><rect x="104" y="170" width="24" height="38" rx="12" fill="'+C.fd+'"/>'+
    '<path d="M48 126C48 117 58 112 72 112H128C142 112 152 117 152 126L137 170C135 179 128 184 119 184H81C72 184 65 179 63 170Z" fill="'+C.f+'"/>'+
    '<path d="M80 124H120C127 124 131 129 129 136L121 166C119 173 114 177 107 177H93C86 177 81 173 79 166L71 136C69 129 73 124 80 124Z" fill="'+C.c+'"/>'+
    '<g fill="'+C.cs+'"><rect x="88" y="144" width="10" height="7" rx="3.5"/><rect x="102" y="144" width="10" height="7" rx="3.5"/><rect x="89" y="155" width="9" height="7" rx="3.5"/><rect x="102" y="155" width="9" height="7" rx="3.5"/></g>'+
    back+'<rect x="54" y="202" width="42" height="15" rx="7.5" fill="'+C.c+'"/><rect x="104" y="202" width="42" height="15" rx="7.5" fill="'+C.c+'"/>'+
    arm("z-armL",56,aL,pose==="flex"?mus.replace('cx="-8"','cx="8"'):"")+arm("z-armR",144,aR,pose==="flex"?mus:"")+front+
  '</g>'+
  '<g class="z-head">'+
    '<path d="M100 30C134 30 156 50 156 80C156 108 134 126 100 126C66 126 44 108 44 80C44 50 66 30 100 30Z" fill="'+C.f+'"/>'+

    
    '<g class="z-eyes">'+eye("L",m,id)+eye("R",m,id)+'</g>'+tear+
    '<ellipse cx="58" cy="104" rx="8" ry="5" fill="'+C.pn+'" opacity=".5"/><ellipse cx="142" cy="104" rx="8" ry="5" fill="'+C.pn+'" opacity=".5"/>'+
    '<path d="M94.6 95.6h10.8a2.3 2.3 0 0 1 1.7 3.8l-5.4 6a2.3 2.3 0 0 1-3.4 0l-5.4-6a2.3 2.3 0 0 1 1.7-3.8z" fill="'+C.pn+'"/>'+
    '<g class="z-mouth">'+mouth(m)+'</g>'+
  '</g>'+zz+'</g></svg>';
}
window.zeno2=zeno2;
var POSE={rest:"rest",wave:"wave",cheer:"cheer",think:"clip",coach:"coach",clip:"clip",lift:"lift",drink:"drink",flex:"flex"};
// Parti disegnate dal motore (HTML a stringa): mostrano l'immagine della mascotte fornita dall'utente (/v2/mascot/);
// se l'immagine non si carica, torna il disegno vettoriale qui sopra. Stessa mappa umore/posa di src/ui/ZenoLive.jsx.
var MOOD={ok:"idle",happy:"happiness",proud:"joy",sleepy:"idle",worried:"exhausted",wink:"happiness",think:"thinking",sad:"sadness",stern:"anger"};
var PIMG={cheer:"joy",flex:"flex",wave:"happiness",lift:"flex"};
window.zeno=function(m,sz,p){m=m||"ok";sz=sz||72;var st=PIMG[p]||MOOD[m]||"idle",po=POSE[p]||(m==="proud"?"cheer":m==="sleepy"?"rest":"coach");
 var svg=zeno2(m,sz,po).replace('class="zn2"','class="zn zn2"').replace(/"/g,"&quot;");
 return '<img class="zn zn2 zimg" src="/v2/mascot/'+st+'.webp" width="'+sz+'" height="'+sz+'" alt="" draggable="false" decoding="async" onerror="this.onerror=null;this.outerHTML=this.dataset.svg" data-svg="'+svg+'">';};})();
