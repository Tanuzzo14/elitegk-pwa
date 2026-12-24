/* Zeno 3 · la mascotte di Zeno Fit, ridisegnata con le regole delle mascotte moderne (stile Duolingo):
   solo forme base arrotondate (cerchio, rettangolo arrotondato, triangolo arrotondato), niente contorni,
   ombre piatte in un tono più scuro, occhi geometrici con la pupilla spostata, niente punte.
   Tocco futuristico: la fascia è una banda luminosa e la cartellina è un tablet olografico.
   Script classico caricato prima di js/app.js: anche le parti disegnate dal motore usano questo Zeno.
   window.zeno2(umore, larghezza, posa) → SVG (stringa fissa nostra, nessun testo dell'utente).
   Umori: ok happy proud sleepy worried wink · pose: coach (pollice + tablet) cheer (braccia su) rest clip wave
   Gruppi animabili (ui/ZenoLive.jsx): z-all z-sh z-body z-tail z-armL z-armR z-head z-earL z-earR z-eyes z-pupL z-pupR z-zz z-led */
(function(){
"use strict";
var C={f:"#FF8A2A",fs:"#EC6E12",fl:"#FFAA5C",c:"#FFF4E6",cs:"#F4D9BC",pk:"#FFB0AC",pn:"#FF8F8A",n:"#14203A",ns:"#0C1528",led:"#3DE8FF",e:"#1A1F36",w:"#FFFFFF",m:"#7A1E12",t:"#FF6B6B"};
var uid=0;
function eyes(m){
  var arc=function(x){return '<path d="M'+(x-11)+' 90q11-12 22 0" stroke="'+C.e+'" stroke-width="5.5" fill="none" stroke-linecap="round"/>';};
  if(m==="proud")return '<g class="z-eyes">'+arc(78)+arc(122)+'</g>';
  if(m==="sleepy")return '<g class="z-eyes"><path d="M67 91q11 6 22 0M111 91q11 6 22 0" stroke="'+C.e+'" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
  var one=function(x,cls,wink){
    if(wink)return arc(x);
    return '<circle cx="'+x+'" cy="88" r="13.5" fill="'+C.w+'"/><g class="'+cls+'"><circle cx="'+(x+2.5)+'" cy="86.5" r="8.6" fill="'+C.e+'"/><circle cx="'+(x+5.3)+'" cy="83.2" r="3.4" fill="'+C.w+'"/><circle cx="'+(x-0.5)+'" cy="90.6" r="1.5" fill="'+C.w+'" opacity=".9"/></g>';
  };
  var br=m==="worried"?'<rect x="64" y="66" width="20" height="5.5" rx="2.75" fill="'+C.fs+'" transform="rotate(14 74 69)"/><rect x="116" y="66" width="20" height="5.5" rx="2.75" fill="'+C.fs+'" transform="rotate(-14 126 69)"/>':"";
  return '<g class="z-eyes">'+one(78,"z-pupL",false)+one(122,"z-pupR",m==="wink")+'</g>'+br;
}
function mouth(m){
  if(m==="sleepy")return '<ellipse cx="100" cy="117" rx="4" ry="4.6" fill="'+C.m+'"/>';
  if(m==="worried")return '<rect x="92" y="115" width="16" height="5" rx="2.5" fill="'+C.m+'"/>';
  if(m==="ok")return '<path d="M87 111q13 11 26 0" stroke="'+C.m+'" stroke-width="4.6" fill="none" stroke-linecap="round"/>';
  return '<path d="M84 110h32a2 2 0 0 1 2 2.2c-1.6 11-9 17-18 17s-16.4-6-18-17a2 2 0 0 1 2-2.2z" fill="'+C.m+'"/>'+
    '<rect x="94.5" y="110" width="11" height="8.5" rx="2.4" fill="'+C.w+'"/><rect x="99.4" y="110" width="1.2" height="8.5" fill="'+C.cs+'"/>'+
    '<path d="M90.5 124.5c3-3.6 6-5 9.5-5s6.5 1.4 9.5 5c-2.8 2.7-6 4-9.5 4s-6.7-1.3-9.5-4z" fill="'+C.t+'"/>';
}
function arm(x1,y1,x2,y2,end){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+C.fs+'" stroke-width="17" stroke-linecap="round" transform="translate(0 2)"/><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+C.f+'" stroke-width="17" stroke-linecap="round"/>'+end;}
function paw(x,y){return '<circle cx="'+x+'" cy="'+y+'" r="10.5" fill="'+C.f+'"/><circle cx="'+(x+1.5)+'" cy="'+(y+2)+'" r="5" fill="'+C.fl+'" opacity=".55"/>';}
function thumb(x,y){return '<rect x="'+(x-13)+'" y="'+(y-10)+'" width="26" height="24" rx="10" fill="'+C.f+'"/><rect x="'+(x-12)+'" y="'+(y-31)+'" width="12" height="26" rx="6" fill="'+C.f+'"/><rect x="'+(x-10)+'" y="'+(y+1)+'" width="19" height="3.4" rx="1.7" fill="'+C.fs+'"/><rect x="'+(x-10)+'" y="'+(y+7)+'" width="18" height="3.4" rx="1.7" fill="'+C.fs+'"/>';}
function tab(id){return '<g transform="translate(106 132) rotate(9)"><rect x="0" y="0" width="46" height="58" rx="9" fill="'+C.n+'"/><rect x="3" y="3" width="40" height="52" rx="7" fill="'+C.led+'" opacity=".14"/><rect x="3" y="3" width="40" height="52" rx="7" fill="none" stroke="'+C.led+'" stroke-width="1.6" opacity=".85" filter="url(#zg'+id+')"/>'+
  [17,29,41].map(function(yy,i){return (i<2?'<path d="M10 '+yy+'l3 3.2 6-7" stroke="'+C.led+'" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#zg'+id+')"/>':'<rect x="9" y="'+(yy-3)+'" width="9" height="6" rx="3" fill="none" stroke="'+C.led+'" stroke-width="1.4" opacity=".7"/>')+'<rect x="23" y="'+(yy-1.6)+'" width="15" height="3.2" rx="1.6" fill="'+C.led+'" opacity="'+(i<2?".75":".4")+'"/>';}).join("")+'</g>';}
function zeno2(m,size,pose){
  m=m||"ok";size=size||96;pose=pose||"coach";var id=++uid;
  var L,R,front="";
  if(pose==="cheer"){L=arm(68,152,48,118,paw(48,114));R=arm(132,152,152,118,paw(152,114));}
  else if(pose==="wave"){L=arm(68,154,58,182,paw(58,184));R=arm(132,152,154,120,paw(155,115));}
  else if(pose==="rest"){L=arm(68,154,60,182,paw(60,184));R=arm(132,154,140,182,paw(140,184));}
  else{
    L=pose==="clip"?arm(68,154,60,182,paw(60,184)):arm(68,152,46,130,thumb(42,128));
    R=arm(132,154,142,170,"");front=tab(id)+paw(146,172);
  }
  var zz=m==="sleepy"?'<g class="z-zz" fill="'+C.n+'" font-family="Space Grotesk,system-ui,sans-serif" font-weight="700"><text x="152" y="26" font-size="22">z</text><text x="170" y="6" font-size="15">z</text></g>':"";
  var h=Math.round(size*254/200);
  return '<svg class="zn2" viewBox="0 -34 200 254" width="'+size+'" height="'+h+'" aria-hidden="true" focusable="false" shape-rendering="geometricPrecision">'+
  '<defs><filter id="zg'+id+'" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
  '<clipPath id="zh'+id+'"><path d="M40 92c0-34 27-58 60-58s60 24 60 58c0 31-25 50-60 50s-60-19-60-50z"/></clipPath>'+
  '<clipPath id="zb'+id+'"><path d="M100 118c-30 0-50 23-50 52c0 27 21 44 50 44s50-17 50-44c0-29-20-52-50-52z"/></clipPath></defs>'+
  '<style>.zn2 g{transform-box:fill-box}.zn2 .z-body{transform-origin:50% 100%;animation:zbr 3.4s ease-in-out infinite}.zn2 .z-eyes{transform-origin:50% 50%;animation:zbl 5.5s infinite}.zn2 .z-earL{transform-origin:60% 100%;animation:zel 7s ease-in-out infinite}.zn2 .z-earR{transform-origin:40% 100%;animation:zer 8.5s ease-in-out infinite}.zn2 .z-tail{transform-origin:20% 50%;animation:ztl 4s ease-in-out infinite}.zn2 .z-zz{animation:zzz 3s ease-in-out infinite}.zn2 .z-led{animation:zld 2.6s ease-in-out infinite}'+
  '@keyframes zbr{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,.975)}}@keyframes zbl{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}@keyframes zel{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-7deg)}90%{transform:rotate(3deg)}}@keyframes zer{0%,60%,100%{transform:rotate(0)}66%{transform:rotate(6deg)}72%{transform:rotate(-2deg)}}@keyframes ztl{0%,100%{transform:rotate(0)}50%{transform:rotate(12deg)}}@keyframes zzz{0%,100%{transform:translateY(0);opacity:.9}50%{transform:translateY(-6px);opacity:.5}}@keyframes zld{0%,100%{opacity:1}50%{opacity:.55}}'+
  '.zn2.live *{animation:none}.zn2.live .z-led{animation:zld 2.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.zn2 *{animation:none!important}}</style>'+
  '<g class="z-all">'+
  '<ellipse class="z-sh" cx="100" cy="216" rx="50" ry="6" fill="'+C.n+'" opacity=".14"/>'+
  '<g class="z-tail"><circle cx="147" cy="188" r="13" fill="'+C.c+'"/><circle cx="150" cy="191" r="7" fill="'+C.cs+'"/></g>'+
  '<g class="z-body">'+
    '<path d="M100 118c-30 0-50 23-50 52c0 27 21 44 50 44s50-17 50-44c0-29-20-52-50-52z" fill="'+C.f+'"/>'+
    '<g clip-path="url(#zb'+id+')"><rect x="122" y="110" width="40" height="110" fill="'+C.fs+'"/></g>'+
    '<path d="M100 140c-18 0-29 15-29 32c0 17 12 29 29 29s29-12 29-29c0-17-11-32-29-32z" fill="'+C.c+'"/>'+
    '<path d="M118 150c6 6 11 14 11 22c0 17-12 29-29 29c-4 0-8-1-11-2c18-1 28-14 28-30c0-7-1-13-4-19z" fill="'+C.cs+'"/>'+
    '<g class="z-armL">'+L+'</g><g class="z-armR">'+R+'</g>'+front+
    '<rect x="54" y="198" width="44" height="22" rx="11" fill="'+C.c+'"/><rect x="102" y="198" width="44" height="22" rx="11" fill="'+C.c+'"/>'+
    '<rect x="54" y="211" width="44" height="9" rx="4.5" fill="'+C.cs+'"/><rect x="102" y="211" width="44" height="9" rx="4.5" fill="'+C.cs+'"/>'+
    '<circle cx="66" cy="206" r="3" fill="'+C.pk+'"/><circle cx="76" cy="203.5" r="3" fill="'+C.pk+'"/><circle cx="86" cy="206" r="3" fill="'+C.pk+'"/><circle cx="114" cy="206" r="3" fill="'+C.pk+'"/><circle cx="124" cy="203.5" r="3" fill="'+C.pk+'"/><circle cx="134" cy="206" r="3" fill="'+C.pk+'"/>'+
  '</g>'+
  '<g class="z-head">'+
    '<g class="z-earL"><rect x="58" y="-28" width="30" height="88" rx="15" fill="'+C.f+'" transform="rotate(-14 73 58)"/><rect x="65" y="-17" width="16" height="62" rx="8" fill="'+C.pk+'" transform="rotate(-14 73 58)"/></g>'+
    '<g class="z-earR"><rect x="112" y="-26" width="30" height="86" rx="15" fill="'+C.f+'" transform="rotate(13 127 58)"/><rect x="119" y="-14" width="16" height="60" rx="8" fill="'+C.pk+'" transform="rotate(13 127 58)"/></g>'+
    '<path d="M40 92c0-34 27-58 60-58s60 24 60 58c0 31-25 50-60 50s-60-19-60-50z" fill="'+C.f+'"/>'+
    '<g clip-path="url(#zh'+id+')"><path d="M30 112c26 18 112 18 140 0v40H30z" fill="'+C.fs+'" opacity=".55"/></g>'+
    '<path d="M44 112c-9-2-12 6-10 12c5-1 10-4 14-8zM156 112c9-2 12 6 10 12c-5-1-10-4-14-8z" fill="'+C.f+'"/>'+
    '<path d="M66 110c3 19 15 27 34 27s31-8 34-27c-7-10-20-15-34-15s-27 5-34 15z" fill="'+C.c+'"/>'+
    '<path d="M43 62c35-18 79-18 114 0c1 5 0 10-2 14c-34-16-76-16-110 0c-2-4-3-9-2-14z" fill="'+C.n+'"/>'+
    '<path class="z-led" d="M58 64c27-10 57-10 84 0" stroke="'+C.led+'" stroke-width="3" fill="none" stroke-linecap="round" filter="url(#zg'+id+')"/>'+
    '<circle cx="100" cy="60.5" r="3.4" fill="'+C.led+'" class="z-led" filter="url(#zg'+id+')"/>'+
    '<rect x="20" y="66" width="28" height="11" rx="5.5" fill="'+C.n+'" transform="rotate(22 34 71)"/><rect x="24" y="78" width="24" height="10" rx="5" fill="'+C.ns+'" transform="rotate(52 36 83)"/><circle cx="46" cy="69" r="7" fill="'+C.n+'"/>'+
    eyes(m)+
    '<ellipse cx="61" cy="108" rx="9" ry="6" fill="'+C.pn+'" opacity=".55"/><ellipse cx="139" cy="108" rx="9" ry="6" fill="'+C.pn+'" opacity=".55"/>'+
    '<path d="M95.6 101.4h8.8a2 2 0 0 1 1.6 3.2l-4.4 5.4a2 2 0 0 1-3.2 0l-4.4-5.4a2 2 0 0 1 1.6-3.2z" fill="'+C.pn+'"/>'+
    '<g class="z-mouth">'+mouth(m)+'</g>'+
  '</g>'+zz+'</g></svg>';
}
window.zeno2=zeno2;
var POSE={rest:"rest",wave:"wave",cheer:"cheer",think:"clip",coach:"coach"};
window.zeno=function(m,sz,p){m=m||"ok";var po=POSE[p]||(m==="proud"?"cheer":m==="sleepy"?"rest":"coach");return zeno2(m,sz||72,po).replace('class="zn2"','class="zn zn2"');};
})();
