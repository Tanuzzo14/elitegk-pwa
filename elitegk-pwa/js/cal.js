/* ---------- Calendario (stile Teams / Google Calendar) ----------
   Una griglia con le ore a lato: vista Settimana (lun–dom) o Giorno. Nello studio la vista Giorno ha una colonna per professionista.
   Ogni appuntamento ha il colore del professionista (lo sceglie il titolare in Gestisci lo studio; altrimenti un colore fisso per persona).
   Titolo: «Allenamento di Tizio con Caio» per i professionisti, «Allenamento con Caio» per il cliente.
   calOpen(cfg) apre il calendario in una finestra: cfg = {t:titolo, ev:()=>eventi, people:()=>persone, onNew:(giorno,ora,persona)=>…, onOpen:id=>…}
   Usato da agenda.js (la tua agenda e quella del cliente) e da studio.js (agenda dello studio). */
const CALP=["#2F6FDB","#E8590C","#1F9D55","#6C63D9","#D64545","#0E9F8E","#B45309","#C2185B"];
const calCol=(k,c)=>c||CALP[Math.abs(Number(k)||0)%CALP.length];
const CALH=48; // pixel per ora
let CAL=null; // {cfg, v:"w"|"d", d:"AAAA-MM-GG", hide:{}}
function calOpen(cfg){CAL={cfg,v:cfg.v||(innerWidth<700?"d":"w"),d:(CAL&&CAL.cfg&&CAL.cfg.k==cfg.k&&CAL.d)||iso(today()),hide:(CAL&&CAL.cfg&&CAL.cfg.k==cfg.k&&CAL.hide)||{}};calDraw()}
function calGo(n){if(!CAL)return;if(n==0)CAL.d=iso(today());else CAL.d=iso(addD(pd(CAL.d),n*(CAL.v=="w"?7:1)));calDraw()}
function calSet(v){CAL.v=v;calDraw()}
function calHide(k){CAL.hide[k]=!CAL.hide[k];calDraw()}
// colloca gli appuntamenti che si sovrappongono uno accanto all'altro (corsie)
function calLanes(L){L.sort((a,b)=>a.at-b.at||b.dur-a.dur);const G=[];let cur=[],end=0;for(const e of L){if(cur.length&&e.at>=end){G.push(cur);cur=[];end=0}cur.push(e);end=Math.max(end,e.at+e.dur*60000)}if(cur.length)G.push(cur);
 for(const g of G){const lanes=[];for(const e of g){let i=lanes.findIndex(t=>t<=e.at);if(i<0){i=lanes.length;lanes.push(0)}lanes[i]=e.at+e.dur*60000;e._l=i}g.forEach(e=>e._n=lanes.length)}return L}
function calDraw(){if(!CAL)return;const C=CAL.cfg,P=(C.people?C.people():[]),E=C.ev().filter(e=>!(e.p!=null&&CAL.hide[e.p])),d0=pd(CAL.d),wk=CAL.v=="w";
 const days=wk?[...Array(7)].map((_,i)=>addD(mon(d0),i)):[d0];
 // colonne: in settimana un giorno per colonna; nel giorno di uno studio una colonna per professionista
 const byPerson=!wk&&P.length>1,cols=byPerson?P.filter(p=>!CAL.hide[p.k]).map(p=>({d:d0,p})):days.map(d=>({d,p:null}));
 const inCol=(e,c)=>iso(new Date(e.at))==iso(c.d)&&(!c.p||e.p==c.p.k);
 let h0=7,h1=21;for(const e of E)if(cols.some(c=>inCol(e,c))){const s=new Date(e.at),hs=s.getHours(),he=Math.ceil((s.getHours()*60+s.getMinutes()+e.dur)/60);h0=Math.min(h0,hs);h1=Math.max(h1,Math.min(24,he))}
 const H=[...Array(h1-h0)].map((_,i)=>h0+i),tdy=iso(today()),now=new Date(),nowY=(now.getHours()+now.getMinutes()/60-h0)*CALH;
 const lbl=wk?`${days[0].getDate()} ${MN[days[0].getMonth()].slice(0,3)} – ${days[6].getDate()} ${MN[days[6].getMonth()].slice(0,3)} ${days[6].getFullYear()}`:agDay(d0.getTime()+12*36e5)+(iso(d0)==tdy?"":" "+d0.getFullYear());
 const ev=(e,c)=>{const s=new Date(e.at),top=(s.getHours()+s.getMinutes()/60-h0)*CALH,ht=Math.max(22,e.dur/60*CALH-2),w=100/(e._n||1);
  return`<button class="cale ${e.st=="mv"?"mv":e.st=="set"?"set":""}" style="top:${top}px;height:${ht}px;left:calc(${w*(e._l||0)}% + 2px);width:calc(${w}% - 4px);--c:${e.col}" onclick="event.stopPropagation();CAL.cfg.onOpen(${e.id})" title="${esc(agHm(e.at)+" · "+e.t)}"><b>${esc(e.t)}</b><small>${agHm(e.at)}–${agHm(e.at+e.dur*60000)}${e.st=="set"?" · da confermare":e.st=="mv"?" · da spostare":""}</small></button>`};
 const head=c=>c.p?`<div class="calh"><i style="background:${c.p.col}"></i><b>${esc(c.p.n)}</b></div>`:`<div class="calh ${iso(c.d)==tdy?"tdy":""}" onclick="CAL.d='${iso(c.d)}';calSet('d')"><small>${GN[c.d.getDay()].slice(0,3)}</small><b>${c.d.getDate()}</b></div>`;
 const body=c=>{const L=calLanes(E.filter(e=>inCol(e,c)).map(e=>({...e})));return`<div class="calc" style="height:${H.length*CALH}px" onclick="calClick(event,'${iso(c.d)}',${c.p?JSON.stringify(c.p.k):"null"})">${H.map(()=>`<i></i>`).join("")}${iso(c.d)==tdy&&nowY>0&&nowY<H.length*CALH?`<span class="caln" style="top:${nowY}px"></span>`:""}${L.map(e=>ev(e,c)).join("")}</div>`};
 const leg=P.length>1?`<div class="calleg">${P.map(p=>`<button class="${CAL.hide[p.k]?"off":""}" onclick="calHide(${JSON.stringify(p.k).replace(/"/g,"&quot;")})"><i style="background:${p.col}"></i>${esc(p.n)}</button>`).join("")}</div>`:"";
 sheet(`<div class="calw"><div class="calt"><h2>${esc(C.t)}</h2><div class="calnav"><button class="btn g sm" onclick="calGo(0)">Oggi</button><button class="ib" onclick="calGo(-1)" aria-label="Indietro">‹</button><button class="ib" onclick="calGo(1)" aria-label="Avanti">›</button><b>${esc(lbl)}</b></div>
<div class="calv"><button class="${wk?"":"on"}" onclick="calSet('d')">Giorno</button><button class="${wk?"on":""}" onclick="calSet('w')">Settimana</button></div>${C.onNew?`<button class="btn sm" onclick="CAL.cfg.onNew(CAL.d,'10:00',null)">+ Nuovo</button>`:""}<button class="btn g sm" onclick="CAL=null;closeS()">Chiudi</button></div>${leg}
<div class="calg"><div class="calhr"><div class="calh"></div><div style="position:relative;height:${H.length*CALH}px">${H.map((h,i)=>`<span style="top:${i*CALH}px">${String(h).padStart(2,"0")}:00</span>`).join("")}</div></div>
${cols.map(c=>`<div class="calcol">${head(c)}${body(c)}</div>`).join("")||`<p class="sm mu" style="padding:20px">Nessuno da mostrare: riattiva qualcuno dalla legenda.</p>`}</div>
${C.foot?C.foot():""}</div>`);$("sh").classList.add("pefull");$("shc").classList.add("calsh");try{document.activeElement.blur()}catch(e){}
 const g=$("shc").querySelector(".calg"),first=E.filter(e=>cols.some(c=>inCol(e,c))).sort((a,b)=>new Date(a.at).getHours()-new Date(b.at).getHours())[0];
 if(g){const y=first?(new Date(first.at).getHours()-h0)*CALH-20:Math.max(0,(8-h0)*CALH);g.scrollTop=Math.max(0,y)}}
function calClick(ev,d,p){if(!CAL||!CAL.cfg.onNew||ev.target.closest(".cale"))return;const r=ev.currentTarget.getBoundingClientRect(),y=ev.clientY-r.top,H0=+(ev.currentTarget.parentNode.parentNode.querySelector(".calhr span")||{textContent:"07"}).textContent.slice(0,2);
 const m=Math.round((y/CALH*60)/15)*15,h=H0+Math.floor(m/60),mm=m%60;CAL.cfg.onNew(d,String(Math.min(23,h)).padStart(2,"0")+":"+String(mm).padStart(2,"0"),p)}
