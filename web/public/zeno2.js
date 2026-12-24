/* Zeno 2 · la mascotte di Zeno Fit (disegno sul riferimento dell'utente: coniglio arancione, fascia blu annodata,
   pollice in su, cartellina con le spunte). Script classico: caricato prima di js/app.js, così anche le parti
   disegnate dal motore (pannello Pro, finestre, guida) usano subito questo Zeno.
   window.zeno2(umore, larghezza, posa) → SVG (stringa fissa scritta da noi, nessun testo dell'utente).
   Umori: ok happy proud sleepy worried wink · pose: coach (pollice + cartellina) cheer (braccia su) rest clip wave
   Gruppi con classe per l'animazione (ui/ZenoLive.jsx): z-all z-sh z-body z-tail z-armL z-armR z-head z-earL z-earR z-eyes z-pupL z-pupR z-zz */
(function(){
"use strict";
var C={f:"#EC7F33",fd:"#B4521A",fs:"#D9692A",c:"#FFF3E3",cs:"#EAD2B4",p:"#F59C98",pi:"#F8C1BB",n:"#1F3B63",nd:"#142a49",e:"#3B1D0E",w:"#FFFFFF"};
var LN='stroke="'+C.fd+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
function eyes(m){
  if(m==="proud"||m==="happy2")return '<path d="M66 86q12-13 24 0M110 86q12-13 24 0" stroke="'+C.e+'" stroke-width="4.4" fill="none" stroke-linecap="round"/>';
  if(m==="sleepy")return '<path d="M66 88q12 7 24 0M110 88q12 7 24 0" stroke="'+C.e+'" stroke-width="4" fill="none" stroke-linecap="round"/>';
  var one=function(x,cls,wink){
    if(wink)return '<path d="M'+(x-12)+' 88q12-11 24 0" stroke="'+C.e+'" stroke-width="4.4" fill="none" stroke-linecap="round"/>';
    return '<ellipse cx="'+x+'" cy="86" rx="13" ry="15" fill="'+C.w+'" stroke="'+C.fd+'" stroke-width="1.6"/>'+
      '<g class="'+cls+'"><ellipse cx="'+(x+1)+'" cy="88" rx="9.4" ry="11" fill="#7C3B15"/><ellipse cx="'+(x+1)+'" cy="89" rx="5.8" ry="7" fill="'+C.e+'"/>'+
      '<circle cx="'+(x+4.5)+'" cy="83" r="3.6" fill="'+C.w+'"/><circle cx="'+(x-2.5)+'" cy="93" r="1.6" fill="'+C.w+'" opacity=".85"/></g>';
  };
  var br=m==="worried"?'<path d="M64 69l17 4M136 69l-17 4" stroke="'+C.fd+'" stroke-width="3.4" stroke-linecap="round"/>':"";
  return '<g class="z-eyes">'+one(78,"z-pupL",false)+one(122,"z-pupR",m==="wink")+'</g>'+br;
}
function mouth(m){
  if(m==="sleepy")return '<ellipse cx="100" cy="116" rx="3.6" ry="4.4" fill="'+C.e+'"/>';
  if(m==="worried")return '<path d="M91 119q9-6 18 0" stroke="'+C.e+'" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  if(m==="ok")return '<path d="M87 112q13 11 26 0" stroke="'+C.e+'" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M95 113.5h10v6.5a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5z" fill="'+C.w+'" stroke="'+C.fd+'" stroke-width=".9"/><path d="M100 113.5v8" stroke="'+C.cs+'" stroke-width=".9"/>';
  return '<path d="M83 110q17 26 34 0z" fill="#7A2716" stroke="'+C.e+'" stroke-width="2.2" stroke-linejoin="round"/>'+
    '<path d="M94.5 110.5h11v7.5a1.6 1.6 0 0 1-1.6 1.6h-7.8a1.6 1.6 0 0 1-1.6-1.6z" fill="'+C.w+'" stroke="'+C.fd+'" stroke-width=".9"/><path d="M100 110.5v9" stroke="'+C.cs+'" stroke-width=".9"/>'+
    '<path d="M89 123q11 8 22 0q-11-7-22 0z" fill="#EE7272"/>';
}
// zampetta: piccolo ovale con tre polpastrelli
function paw(x,y){return '<ellipse cx="'+x+'" cy="'+y+'" rx="10.5" ry="9.5" fill="'+C.f+'" '+LN+'/><path d="M'+(x-4.5)+' '+(y-1)+'v4M'+x+' '+(y-2)+'v5M'+(x+4.5)+' '+(y-1)+'v4" stroke="'+C.fd+'" stroke-width="1.3" stroke-linecap="round"/>';}
function thumb(x,y){return '<ellipse cx="'+x+'" cy="'+y+'" rx="11" ry="10" fill="'+C.f+'" '+LN+'/><path d="M'+(x-7)+' '+(y-4)+'q-2-15 5-18q6-2 6 5l-2 11" fill="'+C.f+'" '+LN+'/><path d="M'+(x-6)+' '+(y+2)+'h12M'+(x-6)+' '+(y+6)+'h11" stroke="'+C.fd+'" stroke-width="1.2" stroke-linecap="round"/>';}
// braccio corto e tondo dal fianco: d = tracciato della «manica», poi la zampa
function arm(d,end){return '<path d="'+d+'" stroke="'+C.fd+'" stroke-width="19" fill="none" stroke-linecap="round"/><path d="'+d+'" stroke="'+C.f+'" stroke-width="14.5" fill="none" stroke-linecap="round"/>'+end;}
function clip(){return '<g transform="translate(108 136) rotate(10)"><rect x="0" y="0" width="44" height="56" rx="5" fill="'+C.n+'" stroke="'+C.nd+'" stroke-width="2"/><rect x="5" y="8" width="34" height="43" rx="2" fill="'+C.w+'"/><rect x="14" y="-4" width="16" height="9" rx="3" fill="#9AA7B8" stroke="#5E6B7C" stroke-width="1.4"/>'+
  [18,28,38].map(function(yy,i){return '<rect x="9" y="'+(yy-4)+'" width="7" height="7" rx="1.2" fill="none" stroke="#5E6B7C" stroke-width="1.3"/>'+(i<2?'<path d="M10 '+(yy-1)+'l2.4 2.6 4.6-5.6" stroke="#2F9E5B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':"")+'<path d="M20 '+yy+'h15" stroke="#B8C2CF" stroke-width="2" stroke-linecap="round"/>';}).join("")+'</g>';}
function zeno2(m,size,pose){
  m=m||"ok";size=size||96;pose=pose||"coach";
  var L,R,front="";
  if(pose==="cheer"){L=arm("M66 150q-16-12-20-34",paw(46,114));R=arm("M134 150q16-12 20-34",paw(154,114));}
  else if(pose==="wave"){L=arm("M66 152q-12 12-10 28",paw(56,182));R=arm("M134 150q18-10 20-32",paw(154,116));}
  else if(pose==="rest"){L=arm("M66 152q-10 12-8 26",paw(58,180));R=arm("M134 152q10 12 8 26",paw(142,180));}
  else{
    L=pose==="clip"?arm("M66 152q-10 12-8 26",paw(58,180)):arm("M66 150q-18-4-24-24",thumb(42,124));
    R=arm("M134 152q8 8 10 16","");front=clip()+paw(146,170);
  }
  var zz=m==="sleepy"?'<g class="z-zz" fill="'+C.n+'" font-family="Barlow,system-ui,sans-serif" font-weight="600"><text x="150" y="30" font-size="20">z</text><text x="166" y="10" font-size="14">z</text></g>':"";
  var h=Math.round(size*254/200);
  return '<svg class="zn2" viewBox="0 -34 200 254" width="'+size+'" height="'+h+'" aria-hidden="true" focusable="false">'+
  '<style>.zn2 g{transform-box:fill-box}.zn2 .z-body{transform-origin:50% 100%;animation:zbr 3.4s ease-in-out infinite}.zn2 .z-eyes{transform-origin:50% 50%;animation:zbl 5.5s infinite}.zn2 .z-earL{transform-origin:70% 100%;animation:zel 7s ease-in-out infinite}.zn2 .z-earR{transform-origin:30% 100%;animation:zer 8.5s ease-in-out infinite}.zn2 .z-tail{transform-origin:20% 50%;animation:ztl 4s ease-in-out infinite}.zn2 .z-zz{animation:zzz 3s ease-in-out infinite}'+
  '@keyframes zbr{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,.975)}}@keyframes zbl{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}@keyframes zel{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-7deg)}90%{transform:rotate(3deg)}}@keyframes zer{0%,60%,100%{transform:rotate(0)}66%{transform:rotate(6deg)}72%{transform:rotate(-2deg)}}@keyframes ztl{0%,100%{transform:rotate(0)}50%{transform:rotate(12deg)}}@keyframes zzz{0%,100%{transform:translateY(0);opacity:.9}50%{transform:translateY(-6px);opacity:.5}}'+
  '.zn2.live *{animation:none}@media (prefers-reduced-motion:reduce){.zn2 *{animation:none!important}}</style>'+
  '<g class="z-all">'+
  '<ellipse class="z-sh" cx="100" cy="214" rx="52" ry="7" fill="#000" opacity=".12"/>'+
  '<g class="z-tail"><circle cx="146" cy="186" r="13" fill="'+C.c+'" stroke="'+C.cs+'" stroke-width="2"/></g>'+
  '<g class="z-body">'+
    '<path d="M100 120c-30 0-48 22-48 50c0 26 20 42 48 42s48-16 48-42c0-28-18-50-48-50z" fill="'+C.f+'" '+LN+'/>'+
    '<path d="M100 140c-17 0-27 15-27 32c0 17 11 28 27 28s27-11 27-28c0-17-10-32-27-32z" fill="'+C.c+'"/>'+
    '<g class="z-armL">'+L+'</g><g class="z-armR">'+R+'</g>'+front+
    '<ellipse cx="76" cy="206" rx="21" ry="11" fill="'+C.c+'" '+LN+'/><ellipse cx="124" cy="206" rx="21" ry="11" fill="'+C.c+'" '+LN+'/>'+
    '<circle cx="70" cy="207" r="2.6" fill="'+C.pi+'"/><circle cx="77" cy="209" r="2.6" fill="'+C.pi+'"/><circle cx="84" cy="207" r="2.6" fill="'+C.pi+'"/><circle cx="116" cy="207" r="2.6" fill="'+C.pi+'"/><circle cx="123" cy="209" r="2.6" fill="'+C.pi+'"/><circle cx="130" cy="207" r="2.6" fill="'+C.pi+'"/>'+
  '</g>'+
  '<g class="z-head">'+
    '<g class="z-earL"><path d="M82 46Q50 20 56-20q2-9 11-5q26 20 30 68z" fill="'+C.f+'" '+LN+'/><path d="M82 38Q60 18 63-10q15 16 25 46z" fill="'+C.pi+'"/></g>'+
    '<g class="z-earR"><path d="M112 44q4-48 30-66q8-4 10 4q2 22-10 38q8 4 2 10q-10 6-20 22z" fill="'+C.f+'" '+LN+'/><path d="M116 38q6-38 26-54q-2 26-14 40z" fill="'+C.pi+'"/></g>'+
    '<path d="M42 90c0-34 26-56 58-56s58 22 58 56c0 30-24 48-58 48s-58-18-58-48z" fill="'+C.f+'" '+LN+'/>'+
    '<path d="M88 37q7-11 13-3q6-9 13 2" fill="'+C.f+'" '+LN+'/>'+
    '<path d="M42 96q-8 4-6 12q6-1 10-4M158 96q8 4 6 12q-6-1-10-4" fill="'+C.f+'" '+LN+'/>'+
    '<path d="M68 108c2 20 14 26 32 26s30-6 32-26c-6-10-18-14-32-14s-26 4-32 14z" fill="'+C.c+'"/>'+
    '<path d="M44 59q56-26 112 0l-2 13q-54-24-108 0z" fill="'+C.n+'" stroke="'+C.nd+'" stroke-width="2" stroke-linejoin="round"/>'+
    '<path d="M48 63q-15-5-23 3q8 3 12 9M48 67q-12 9-13 21q8-5 16-9" fill="'+C.n+'" stroke="'+C.nd+'" stroke-width="2" stroke-linejoin="round"/><circle cx="49" cy="66" r="6.5" fill="'+C.n+'" stroke="'+C.nd+'" stroke-width="2"/>'+
    eyes(m)+
    '<circle cx="62" cy="106" r="8.5" fill="'+C.p+'" opacity=".55"/><circle cx="138" cy="106" r="8.5" fill="'+C.p+'" opacity=".55"/>'+
    '<path d="M94.5 101q5.5-4.5 11 0q-1 5.5-5.5 6.5q-4.5-1-5.5-6.5z" fill="#E98585" stroke="'+C.fd+'" stroke-width="1.2"/><path d="M100 107.5v3" stroke="'+C.fd+'" stroke-width="1.4"/>'+
    '<g class="z-mouth">'+mouth(m)+'</g>'+
  '</g>'+zz+'</g></svg>';
}
window.zeno2=zeno2;
// le parti disegnate dal motore chiamano zeno(umore, misura, posa): stesso Zeno anche lì
var POSE={rest:"rest",wave:"wave",cheer:"cheer",think:"clip",coach:"coach"};
window.zeno=function(m,sz,p){m=m||"ok";var po=POSE[p]||(m==="proud"?"cheer":m==="sleepy"?"rest":"coach");return zeno2(m,sz||72,po).replace('class="zn2"','class="zn zn2"');};
})();
