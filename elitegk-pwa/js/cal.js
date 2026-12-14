/* ---------- Calendario in stile Teams / Google Calendar ----------
   Griglia con le ore a lato, vista Settimana (lun–dom) o Giorno; nello studio la vista Giorno ha una colonna per professionista.
   Ogni appuntamento ha il colore del suo professionista (scelto dal titolare in Gestisci lo studio, altrimenti fisso per persona).
   Come in Teams:
   - trascini su uno spazio libero (o lo tocchi) → si apre la finestrella «Nuovo appuntamento» con giorno, ora e durata già messi;
   - trascini un appuntamento per spostarlo (col mouse; da telefono lo tocchi e cambi l'orario nella scheda).
   Più calendari insieme, ognuno con una chiave (k): "pro" la tua agenda, "st" lo studio, "cli" il cliente.
   calInline(cfg) → HTML da mettere in una pagina (pannello Pro); calOpen(cfg) → apre in una finestra.
   cfg: {k, t:titolo, ev:()=>[{id,at,dur,st,col,t,p}], people:()=>[{k,n,col}], onOpen:id, onMove:(id,at,p)=>Promise<risposta api>,
         quick:{people:bool, clients:p=>[{id,name}], save:o=>Promise<risposta api>, more:o}, reload:()=>Promise, h:altezza} */
const CALP=["#2F6FDB","#E8590C","#1F9D55","#6C63D9","#D64545","#0E9F8E","#B45309","#C2185B"];
const calCol=(k,c)=>c||CALP[Math.abs(Number(k)||0)%CALP.length];
const CALH=48; // pixel per ora
const CALS={};
function calReg(cfg){const o=CALS[cfg.k]||{v:cfg.v||(innerWidth<700?"d":"w"),d:iso(today()),hide:{}};o.cfg=cfg;CALS[cfg.k]=o;return o}
function calInline(cfg){const o=calReg(cfg);o.m="cal-"+cfg.k;return`<div id="${o.m}" class="calin">${calHTML(cfg.k)}</div>`}
function calOpen(cfg){const o=calReg(cfg);o.m="sheet";calDraw(cfg.k)}
function calDraw(k){const o=CALS[k];if(!o)return;calQClose();if(o.m=="sheet"){sheet(calHTML(k));$("sh").classList.add("pefull");$("shc").classList.add("calsh");try{document.activeElement.blur()}catch(e){}}else{const e=$(o.m);if(!e)return;e.innerHTML=calHTML(k)}calScroll(k)}
// dopo un salvataggio: si torna al calendario (finestra) oppure si chiude la scheda e si ridisegna quello nella pagina
function calBack(k){const o=CALS[k];if(o&&o.m=="sheet")calDraw(k);else{closeS();if(o)calDraw(k)}}
function calGo(k,n){const o=CALS[k];o.d=n==0?iso(today()):iso(addD(pd(o.d),n*(o.v=="w"?7:1)));calDraw(k)}
function calSet(k,v,d){const o=CALS[k];o.v=v;if(d)o.d=d;calDraw(k)}
function calHide(k,p){const o=CALS[k];o.hide[p]=!o.hide[p];calDraw(k)}
function calScroll(k){const o=CALS[k],root=o.m=="sheet"?$("shc"):$(o.m);const g=root&&root.querySelector(".calg");if(!g)return;const y=+g.dataset.sy||0;g.scrollTop=y}
// appuntamenti che si sovrappongono: affiancati nella stessa colonna (corsie)
function calLanes(L){L.sort((a,b)=>a.at-b.at||b.dur-a.dur);const G=[];let cur=[],end=0;for(const e of L){if(cur.length&&e.at>=end){G.push(cur);cur=[];end=0}cur.push(e);end=Math.max(end,e.at+e.dur*60000)}if(cur.length)G.push(cur);
 for(const g of G){const lanes=[];for(const e of g){let i=lanes.findIndex(t=>t<=e.at);if(i<0){i=lanes.length;lanes.push(0)}lanes[i]=e.at+e.dur*60000;e._l=i}g.forEach(e=>e._n=lanes.length)}return L}
const calJ=v=>esc(JSON.stringify(v));
function calHTML(k){const o=CALS[k],C=o.cfg,P=(C.people?C.people():[]),E=C.ev().filter(e=>!(e.p!=null&&o.hide[e.p])),d0=pd(o.d),wk=o.v=="w",K=calJ(k);
 const days=wk?[...Array(7)].map((_,i)=>addD(mon(d0),i)):[d0];
 const byPerson=!wk&&P.length>1,cols=byPerson?P.filter(p=>!o.hide[p.k]).map(p=>({d:d0,p})):days.map(d=>({d,p:null}));
 const inCol=(e,c)=>iso(new Date(e.at))==iso(c.d)&&(!c.p||e.p==c.p.k);
 let h0=7,h1=21;for(const e of E)if(cols.some(c=>inCol(e,c))){const s=new Date(e.at);h0=Math.min(h0,s.getHours());h1=Math.max(h1,Math.min(24,Math.ceil((s.getHours()*60+s.getMinutes()+e.dur)/60)))}
 const H=[...Array(h1-h0)].map((_,i)=>h0+i),tdy=iso(today()),now=new Date(),nowY=(now.getHours()+now.getMinutes()/60-h0)*CALH;
 const first=E.filter(e=>cols.some(c=>inCol(e,c))).map(e=>new Date(e.at).getHours()).sort((a,b)=>a-b)[0],sy=Math.max(0,((first!=null?Math.min(first,8):8)-h0)*CALH-10);
 const lbl=wk?`${days[0].getDate()} ${MN[days[0].getMonth()].slice(0,3)} – ${days[6].getDate()} ${MN[days[6].getMonth()].slice(0,3)} ${days[6].getFullYear()}`:agDay(d0.getTime()+12*36e5)+(iso(d0)==tdy?"":" "+d0.getFullYear());
 const ev=e=>{const s=new Date(e.at),top=(s.getHours()+s.getMinutes()/60-h0)*CALH,ht=Math.max(22,e.dur/60*CALH-2),w=100/(e._n||1);
  return`<div class="cale ${e.st=="mv"?"mv":e.st=="set"?"set":""}" role="button" tabindex="0" data-id="${e.id}" style="top:${top}px;height:${ht}px;left:calc(${w*(e._l||0)}% + 2px);width:calc(${w}% - 4px);--c:${e.col}" onkeydown="if(event.key=='Enter')CALS[${K}].cfg.onOpen(${e.id})" title="${esc(agHm(e.at)+" · "+e.t)}"><b>${esc(e.t)}</b><small>${agHm(e.at)}–${agHm(e.at+e.dur*60000)}${e.st=="set"?" · da confermare":e.st=="mv"?" · da spostare":""}</small></div>`};
 const head=c=>c.p?`<div class="calh"><i style="background:${c.p.col}"></i><b>${esc(c.p.n)}</b></div>`:`<div class="calh ${iso(c.d)==tdy?"tdy":""}" onclick="calSet(${K},'d','${iso(c.d)}')"><small>${GN[c.d.getDay()].slice(0,3)}</small><b>${c.d.getDate()}</b></div>`;
 const body=c=>{const L=calLanes(E.filter(e=>inCol(e,c)).map(e=>({...e})));return`<div class="calc" data-k="${esc(k)}" data-d="${iso(c.d)}" data-p="${c.p?esc(String(c.p.k)):""}" data-h0="${h0}" style="height:${H.length*CALH}px">${H.map(()=>`<i></i>`).join("")}${iso(c.d)==tdy&&nowY>0&&nowY<H.length*CALH?`<span class="caln" style="top:${nowY}px"></span>`:""}${L.map(ev).join("")}</div>`};
 const leg=P.length>1?`<div class="calleg">${P.map(p=>`<button class="${o.hide[p.k]?"off":""}" onclick="calHide(${K},${calJ(p.k)})"><i style="background:${p.col}"></i>${esc(p.n)}</button>`).join("")}</div>`:"";
 return`<div class="calw" data-k="${esc(k)}"><div class="calt">${o.m=="sheet"?`<h2>${esc(C.t)}</h2>`:""}<div class="calnav"><button class="btn g sm" onclick="calGo(${K},0)">Oggi</button><button class="ib" onclick="calGo(${K},-1)" aria-label="Indietro">‹</button><button class="ib" onclick="calGo(${K},1)" aria-label="Avanti">›</button><b>${esc(lbl)}</b></div>
<div class="calv"><button class="${wk?"":"on"}" onclick="calSet(${K},'d')">Giorno</button><button class="${wk?"on":""}" onclick="calSet(${K},'w')">Settimana</button></div>${C.quick?`<button class="btn sm" onclick="calQuick(${K},{d:CALS[${K}].d,t:'10:00',dur:60,p:null})">+ Nuovo</button>`:""}${o.m=="sheet"?`<button class="btn g sm" onclick="closeS()">Chiudi</button>`:""}</div>${leg}
<div class="calg" data-sy="${sy}" style="${C.h?`max-height:${C.h}px`:""}"><div class="calhr"><div class="calh"></div><div style="position:relative;height:${H.length*CALH}px">${H.map((h,i)=>`<span style="top:${i*CALH}px">${String(h).padStart(2,"0")}:00</span>`).join("")}</div></div>
${cols.map(c=>`<div class="calcol">${head(c)}${body(c)}</div>`).join("")||`<p class="sm mu" style="padding:20px">Nessuno da mostrare: riattiva qualcuno dalla legenda.</p>`}</div>
${C.quick?`<p class="xs mu calhint">${matchMedia("(pointer:coarse)").matches?"Tocca un orario libero per fissare un appuntamento, tocca un appuntamento per aprirlo.":"Trascina su uno spazio libero per fissare un appuntamento, trascina un appuntamento per spostarlo."}</p>`:""}${C.foot?C.foot():""}</div>`}

/* ---- trascinamento: nuovo appuntamento (spazio libero) o spostamento (appuntamento) ---- */
let CALD=null;
const calSnap=(y,step)=>Math.max(0,Math.round(y/CALH*60/step)*step);
const calHM=(h0,m)=>{const t=h0*60+m;return String(Math.min(23,Math.floor(t/60))).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
addEventListener("pointerdown",e=>{if(e.button)return;const ce=e.target.closest(".cale"),cc=e.target.closest(".calc");if(!cc)return;const k=cc.dataset.k,o=CALS[k];if(!o)return;
 const r=cc.getBoundingClientRect(),touch=e.pointerType=="touch";
 if(ce){CALD={mode:"ev",k,id:+ce.dataset.id,el:ce,x0:e.clientX,y0:e.clientY,dy:e.clientY-ce.getBoundingClientRect().top,touch,moved:0};return}
 if(!o.cfg.quick)return;const m=calSnap(e.clientY-r.top,touch?30:15);
 CALD={mode:"new",k,cc,x0:e.clientX,y0:e.clientY,m0:touch?Math.floor((e.clientY-r.top)/CALH*2)*30:m,m1:null,touch};if(!touch){e.preventDefault();try{cc.setPointerCapture(e.pointerId)}catch(x){}}});
addEventListener("pointermove",e=>{const D=CALD;if(!D)return;
 if(D.mode=="new"&&!D.touch){const r=D.cc.getBoundingClientRect(),m=calSnap(e.clientY-r.top,15);D.m1=m;const a=Math.min(D.m0,m),b=Math.max(D.m0,m,a+15);calGhost(D.cc,a,b-a)}
 if(D.mode=="ev"&&!D.touch&&CALS[D.k].cfg.onMove){if(!D.moved&&Math.hypot(e.clientX-D.x0,e.clientY-D.y0)<6)return;D.moved=1;D.el.classList.add("drag");
  const t=document.elementFromPoint(e.clientX,e.clientY),cc=t&&t.closest(".calc");if(!cc||cc.dataset.k!=D.k)return;const r=cc.getBoundingClientRect(),m=calSnap(e.clientY-r.top-D.dy,15);D.to={d:cc.dataset.d,p:cc.dataset.p,m,h0:+cc.dataset.h0};calGhost(cc,m,Math.max(15,Math.round(D.el.offsetHeight/CALH*60/15)*15),1)}});
addEventListener("pointerup",e=>{const D=CALD;CALD=null;if(!D)return;const o=CALS[D.k];if(!o)return;
 if(D.mode=="ev"){D.el.classList.remove("drag");if(!D.moved||!D.to){calGhostOff();o.cfg.onOpen(D.id);return}calMove(D.k,D.id,D.to,e.clientX,e.clientY);return}
 if(D.touch&&Math.hypot(e.clientX-D.x0,e.clientY-D.y0)>8)return; // era uno scorrimento
 const h0=+D.cc.dataset.h0,a=D.m1==null?D.m0:Math.min(D.m0,D.m1),b=D.m1==null||Math.abs(D.m1-D.m0)<15?a+60:Math.max(D.m0,D.m1);
 calGhost(D.cc,a,b-a);calQuick(D.k,{d:D.cc.dataset.d,t:calHM(h0,a),dur:Math.min(480,b-a),p:D.cc.dataset.p===""?null:D.cc.dataset.p,x:e.clientX,y:e.clientY})});
function calGhost(cc,m,dur,mv){calGhostOff();const g=document.createElement("div");g.className="calgh"+(mv?" mv":"");g.style.top=(m/60*CALH)+"px";g.style.height=Math.max(12,dur/60*CALH-2)+"px";g.textContent=calHM(+cc.dataset.h0,m)+"–"+calHM(+cc.dataset.h0,m+dur);cc.appendChild(g)}
function calGhostOff(){document.querySelectorAll(".calgh").forEach(x=>x.remove())}
async function calMove(k,id,to,x,y,force){const o=CALS[k],at=new Date(to.d+"T"+calHM(to.h0,to.m)).getTime(),p=to.p===""?null:to.p;
 const r=await o.cfg.onMove(id,at,p==null?null:(isNaN(+p)?p:+p),force);if(!r)return calDraw(k);
 if(r.s==409&&r.d&&r.d.clash){calAsk(x,y,"In quell’orario c’è già un altro appuntamento.","Sposta lo stesso",()=>calMove(k,id,to,x,y,1),()=>calDraw(k));return}
 if(!r.ok){toast(r.d&&r.d.e||"Non riuscito");calDraw(k);return}toast("Spostato: il cliente è stato avvisato");if(o.cfg.reload)await o.cfg.reload();calDraw(k)}

/* ---- finestrella «Nuovo appuntamento», come in Teams ---- */
function calQClose(){const q=$("calq");if(q)q.remove();calGhostOff()}
function calPlace(q,x,y){const w=Math.min(360,innerWidth-16),h=q.offsetHeight;let l=x!=null?x+14:(innerWidth-w)/2,t=y!=null?y-40:(innerHeight-h)/2;if(l+w>innerWidth-8)l=Math.max(8,(x||innerWidth)-w-14);t=Math.max(8,Math.min(t,innerHeight-h-8));
 if(innerWidth<600){l=8;t=Math.max(8,innerHeight-h-8)}q.style.left=l+"px";q.style.top=t+"px";q.style.width=w+"px"}
function calAsk(x,y,msg,ok,yes,no){calQClose();const q=document.createElement("div");q.id="calq";q.className="calq";q.innerHTML=`<p style="margin:0 0 12px">${esc(msg)}</p><div class="two"><button class="btn">${esc(ok)}</button><button class="btn g">Annulla</button></div>`;document.body.appendChild(q);calPlace(q,x,y);
 const [b1,b2]=q.querySelectorAll("button");b1.onclick=()=>{calQClose();yes()};b2.onclick=()=>{calQClose();no&&no()}}
function calQuick(k,s){calQClose();const o=CALS[k],Q=o.cfg.quick;if(!Q)return;const P=o.cfg.people?o.cfg.people():[],needP=Q.people&&P.length>0,p=s.p!=null?s.p:needP?String(P[0].k):null;
 const q=document.createElement("div");q.id="calq";q.className="calq";q.setAttribute("role","dialog");q.setAttribute("aria-label","Nuovo appuntamento");q.dataset.k=k;q.dataset.d=s.d;
 const opt=(v,l,sel)=>`<option value="${esc(v)}"${sel?" selected":""}>${esc(l)}</option>`,dd=pd(s.d);
 q.innerHTML=`<div class="row" style="align-items:center;margin-bottom:8px"><b class="f1">Nuovo appuntamento</b><button class="ib" style="width:32px;height:32px" onclick="calQClose()" aria-label="Chiudi">✕</button></div>
<p class="sm mu" style="margin:0 0 10px">${esc(GN[dd.getDay()])} ${dd.getDate()} ${esc(MN[dd.getMonth()])}</p>
<div class="two"><label class="fl"><span>Ora</span><input type="time" id="cqt" value="${s.t}" step="300"></label><label class="fl"><span>Durata</span><select id="cqu">${[15,30,45,60,90,120,180].map(n=>opt(n,n<60?n+" min":(n/60).toString().replace(".",",")+" h",n==s.dur)).join("")}${[15,30,45,60,90,120,180].includes(s.dur)?"":opt(s.dur,s.dur+" min",1)}</select></label></div>
${needP?`<label class="fl"><span>Professionista</span><select id="cqp" onchange="calQCl()">${P.map(x=>opt(x.k,x.n,String(x.k)==String(p))).join("")}</select></label>`:""}
<label class="fl"><span>Cliente</span><select id="cqc"></select></label>
<label class="fl"><span>Tipo</span><select id="cqk">${Object.entries(AGK).map(([a,l])=>opt(a,l,a==(Q.kind||"vis"))).join("")}</select></label>
<label class="fl"><span>Dove</span><input id="cqw" maxlength="200" placeholder="Studio, indirizzo o link della videochiamata" value="${esc(Q.place||"")}"></label>
<p class="xs" id="cqe" style="color:var(--ac);margin:0 0 8px"></p>
<div class="two"><button class="btn" id="cqs" onclick="calQSave()">Salva e avvisa</button><button class="btn g" onclick="calQMore()">Altri dettagli</button></div>`;
 q.dataset.p=p==null?"":p;document.body.appendChild(q);calQCl();calPlace(q,s.x,s.y);setTimeout(()=>{const c=$("cqc");if(c&&!matchMedia("(pointer:coarse)").matches)c.focus()},30)}
function calQCl(){const q=$("calq");if(!q)return;const o=CALS[q.dataset.k],p=$("cqp")?$("cqp").value:q.dataset.p,L=o.cfg.quick.clients(p===""?null:(isNaN(+p)?p:+p));$("cqc").innerHTML=L.length?L.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join(""):`<option value="">Nessun cliente attivo</option>`}
function calQData(){const q=$("calq"),p=$("cqp")?$("cqp").value:q.dataset.p;return{k:q.dataset.k,d:q.dataset.d,t:$("cqt").value,dur:+$("cqu").value,p:p===""?null:(isNaN(+p)?p:+p),client:+$("cqc").value||0,kind:$("cqk").value,place:$("cqw").value.trim()}}
async function calQSave(){const s=calQData(),o=CALS[s.k],b=$("cqs");if(!s.client){$("cqe").textContent="Scegli il cliente";return}if(!s.t){$("cqe").textContent="Scegli l’ora";return}
 const at=new Date(s.d+"T"+s.t).getTime();if(at<Date.now()-5*60000){$("cqe").textContent="L’orario è già passato";return}
 const r=await o.cfg.quick.save({...s,at,force:b.dataset.force?1:undefined});
 if(r.s==409&&r.d&&r.d.clash){$("cqe").textContent=r.d.e+".";b.textContent="Salva lo stesso";b.dataset.force=1;return}
 if(!r.ok){$("cqe").textContent=r.d&&r.d.e||"Non riuscito";return}calQClose();toast("Fissato: il cliente è stato avvisato");if(o.cfg.reload)await o.cfg.reload();o.d=s.d;calDraw(s.k);if(typeof fbAsk=="function")fbAsk(s.k=="st"?"st":"ap")}
function calQMore(){const s=calQData(),o=CALS[s.k];calQClose();o.cfg.quick.more(s)}
addEventListener("keydown",e=>{if(e.key=="Escape"&&$("calq"))calQClose()});
addEventListener("pointerdown",e=>{const q=$("calq");if(q&&!q.contains(e.target)&&!e.target.closest(".calc"))calQClose()},true);
