"use strict";
// Gino HQ: cabina di regia dell'amministratore. Dati da /api/hq (solo admin) e /api/hq/market.
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>{if(n==null||isNaN(n))return"—";const s=Number(n).toLocaleString("it-IT",{maximumFractionDigits:n<10?2:0});return/^\d{4}(,|$)/.test(s)?s.replace(/^(\d)(\d{3})/,"$1.$2"):s};
const eur=n=>n==null||isNaN(n)?"—":Number(n).toLocaleString("it-IT",{style:"currency",currency:"EUR",maximumFractionDigits:n<100?2:0});
const pct=n=>n==null||isNaN(n)?"—":(n*100).toLocaleString("it-IT",{maximumFractionDigits:1})+"%";
const day=t=>t?new Date(t).toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric"}):"—";
const ago=t=>{if(!t)return"mai";const d=(Date.now()-t)/864e5;return d<1/24?"adesso":d<1?Math.round(d*24)+" h fa":d<30?Math.round(d)+" g fa":day(t)};
let D=null,MK=null,LV=null;
async function api(p,m="GET",b){const r=await fetch("/api/"+p,{method:m,credentials:"same-origin",headers:b?{"content-type":"application/json"}:{},body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw Object.assign(new Error(j.e||"Errore "+r.status),{status:r.status});return j}
function toast(t,err){const d=document.createElement("div");d.className="toast"+(err?" err":"");d.textContent=t;d.setAttribute("role","status");document.body.appendChild(d);setTimeout(()=>d.remove(),err?4200:2200)}
async function busy(btn,fn){if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent="…"}try{return await fn()}catch(e){toast(e.message||"Non è andata",1)}finally{if(btn){btn.disabled=false;btn.textContent=btn.dataset.t}}}

// ---------- icone
const IC={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',pros:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.9.7 3.1 2.6 3.5 5.4"/>',leads:'<path d="M4 4h16l-6 8v6l-4 2v-8z"/>',iv:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',hyp:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',mkt:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',num:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',study:'<path d="M3 6l9-3 9 3-9 3z"/><path d="M7 8v5c0 1.5 2.2 3 5 3s5-1.5 5-3V8M21 6v6"/>',road:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>'};
const ico=(k,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const NAV=[["Oggi",[["home","Plancia"],["road","Prossimi step"]]],["Persone",[["pros","Professionisti"],["studi","Studi"],["leads","Lead e sondaggio"]]],["Ricerca",[["iv","Interviste"],["hyp","Ipotesi"],["mkt","Mercato"]]],["Pilota",[["fb","Feedback"],["err","Errori dell’app"],["sec","Accessi"]]],["Strumenti",[["num","Numeri"],["study","Ripasso master"]]]];
const SECS=NAV.flatMap(g=>g[1]);
// "come funziona" di ogni sezione: tre passi, si può nascondere
const HELP={home:["In alto trovi il prossimo passo della roadmap: è la cosa più importante da fare adesso.","Gli avvisi sotto nascono dai dati (lead da contattare, professionisti fermi…).","Scrivi nel diario le decisioni importanti e il perché."],
 road:["Sei fasi, dal prodotto al lancio. Quello che abbiamo già fatto è segnato.","Alcuni step si aggiornano da soli con i dati (interviste, ipotesi, professionisti).","Spunta gli altri quando li completi, o aggiungine di tuoi."],
 pros:["Crea l’account: la password provvisoria si vede una volta sola.","Mandala in un messaggio separato e chiedi di cambiarla al primo accesso.","Guarda la colonna Attività: un professionista fermo da 7 giorni va chiamato."],
 leads:["Qui arrivano le risposte del questionario della landing /pro.","Cambia lo stato di ogni persona man mano che la contatti.","Premi Intervista: si apre la traccia già intestata a quella persona."],
 iv:["Prima dell’intervista leggi la traccia qui sotto.","Durante l’intervista scrivi le sue parole, metti etichette e segna ✓ o ✗ sulle ipotesi.","Dopo, completa la sintesi: Empathy Map e insight con le 4R."],
 hyp:["Ogni ipotesi è una frase che deve essere vera perché il progetto funzioni.","Le ✓ e ✗ arrivano dalle interviste.","Quando hai almeno 3 evidenze, decidi: confermata o smentita."],
 mkt:["Dati: ogni numero ha fonte, data e affidabilità A, B o C.","Concorrenti e Dimensione mostrano prezzi e ordine di grandezza del mercato.","Conclusioni: le ipotesi che le interviste devono confermare."],
 num:["Inserisci solo i numeri che hai davvero.","Quello che dipende da un dato mancante resta vuoto.","Le formule sono quelle della lezione 01 di Pini."],
 study:["Lezioni: una scheda per ogni lezione del master, prima quelle che usi. Aprila per concetti chiave, chicca e dove la usi.","Concetti che usi: quelli già dentro la cabina di regia; i link 📘 nelle altre sezioni portano qui.","Glossario: ogni sigla dell’app e della cabina di regia. Le sigle sottolineate nel testo si spiegano passandoci sopra."]};

// ---------- dati salvati (documenti chiave-valore)
const KVD={mkt:()=>({f:{},add:[],src:{},log:[]}),hyp:()=>({h:HYP0.map(h=>({...h,st:"t",n:""}))}),leads:()=>({}),ue:()=>({}),goal:()=>({iv:12}),notes:()=>([]),todo:()=>({dis:[],my:[],help:[]}),road:()=>({s:{},c:{}})};
const kv=k=>{if(!D.kv[k])D.kv[k]={v:KVD[k](),u:0};return D.kv[k].v};
const kvT={};
function kvSave(k,now){clearTimeout(kvT[k]);const go=()=>api("hq/kv","POST",{k,v:kv(k)}).then(()=>{D.kv[k].u=Date.now()}).catch(e=>toast(e.message,1));if(now)return go();kvT[k]=setTimeout(go,700)}

// ---------- avvio
async function boot(){
 let me=null;try{me=await api("me")}catch(e){}
 if(!me||!me.user||!me.user.admin)return vLogin(me&&me.user);
 try{[D,MK]=await Promise.all([api("hq"),api("hq/market")])}catch(e){$("root").innerHTML=`<div class="login"><div class="card"><h3>Non riesco a caricare i dati</h3><p class="mu sm">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Riprova</button></div></div>`;return}
 MK0=MK;applyMkt();shell();route();
 const dr=draftGet();if(dr&&dr.iv&&dr.iv.st=="live"&&!LV)setTimeout(()=>{if(confirm("C’è un’intervista non chiusa con "+(dr.iv.name||"senza nome")+". La riprendo?"))liveOpen(dr.iv,dr.id)},300);
}
function vLogin(u){$("root").innerHTML=`<div class="login"><div class="brand" style="color:var(--tx);padding:0 0 18px"><i>G</i><div>Gino HQ<small>Cabina di regia</small></div></div><div class="card">${u?`<h3>Accesso riservato</h3><p class="mu sm">Sei entrato come @${esc(u.username)}: questa pagina è solo per l’amministratore.</p><a class="btn g" href="/">Torna all’app</a>`:`<h3>Accedi</h3><p class="sub">Solo l’amministratore di Gino Fit.</p><form id="lf"><label class="l" for="lu">Utente</label><input class="f" id="lu" autocomplete="username" required><label class="l" for="lp">Password</label><input class="f" id="lp" type="password" autocomplete="current-password" required><p id="le" class="sm" style="color:var(--ko);min-height:18px"></p><button class="btn" style="width:100%">Entra</button></form>`}</div></div>`;
 const f=$("lf");if(f)f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");await busy(b,async()=>{try{await api("login","POST",{u:$("lu").value.trim(),p:$("lp").value});location.reload()}catch(x){$("le").textContent=x.message}})}}
function shell(){const ivN=D.iv.length,wlN=D.wl.length,R=roadAll(),cur=R.cur;
 const ct=k=>k=="leads"&&wlN?`<span class="ct">${wlN}</span>`:k=="iv"&&ivN?`<span class="ct">${ivN}</span>`:k=="pros"?`<span class="ct">${D.pros.length}</span>`:k=="road"?`<span class="ct">${R.pct}%</span>`:"";
 $("root").innerHTML=`<div class="app"><nav class="side" aria-label="Sezioni"><div class="brand"><i>G</i><div>Gino HQ<small>Cabina di regia</small></div></div>${NAV.map(([g,items])=>`<div class="ng">${g}</div>${items.map(([k,n])=>`<button class="nav" data-s="${k}" onclick="go('${k}')">${ico(k)}<span>${n}</span>${ct(k)}</button>`).join("")}`).join("")}
 <button class="sbr" onclick="go('road')"><span class="xs">Fase ${cur.i+1} di ${ROAD.length}</span><b>${esc(cur.f.t)}</b><span class="bar"><i style="width:${R.pct}%"></i></span></button>
 <div class="foot">@${esc(D.me)} · <a href="/">App</a> · <a href="/pro" target="_blank" rel="noopener">Landing</a><br>Dati di mercato aggiornati al ${day(new Date(MK.updated).getTime())}</div></nav><main class="main" id="v" tabindex="-1"></main></div>`}
function go(s){location.hash=s}
function route(){const h=(location.hash||"#home").slice(1),[s,arg]=h.split("/");const sec=SECS.some(x=>x[0]==s)?s:"home";
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("on",b.dataset.s==sec));
 const VW={studi:vStudi,fb:vFb,err:vErr,sec:vSec,home:vHome,road:vRoad,pros:vPros,leads:vLeads,iv:vIv,hyp:vHyp,mkt:vMkt,num:vNum,study:vStudy},V=Object.hasOwn(VW,sec)?VW[sec]:vHome,same=route.last==h;route.last=h;const y=scrollY;
 CURSEC=sec;$("v").innerHTML=V(arg);if(sec=="num")numCalc();if(sec=="mkt")setTimeout(mSpy,0);
 if(same)window.scrollTo(0,y);else{window.scrollTo(0,0);motion($("v"))}}
// motion: ingresso a cascata, barre che crescono, numeri che contano. Solo quando cambi sezione.
const RM=matchMedia("(prefers-reduced-motion: reduce)");
function motion(el){if(!el||RM.matches)return;el.classList.remove("in");void el.offsetWidth;el.classList.add("in");
 el.querySelectorAll("[data-n]").forEach(b=>{const to=parseFloat(b.dataset.n);if(!(to>0))return;const t0=performance.now(),D=700,suf=b.dataset.suf||"";const dec=(b.dataset.n.split(".")[1]||"").length,fm=v=>v.toLocaleString("it-IT",{minimumFractionDigits:dec,maximumFractionDigits:dec});const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);b.firstChild.nodeValue=fm(k<1?to*e:to)+suf;if(k<1)requestAnimationFrame(step)};b.firstChild.nodeValue=fm(0)+suf;requestAnimationFrame(step)})}
const num=(v,suf="")=>{const d=(String(+v||0).split(".")[1]||"").length;return`<span data-n="${+v||0}" data-suf="${suf}">${(+v||0).toLocaleString("it-IT",{minimumFractionDigits:d,maximumFractionDigits:d})}${suf}</span>`};
function helpBox(sec){const H=HELP[sec];if(!H)return"";const seen=new Set(kv("todo").help||[]),open=!seen.has(sec);if(open){const t=kv("todo");t.help=[...seen,sec];kvSave("todo")}
 return`<details class="hlp" ${open?"open":""}><summary>${ico("help",16)} Come funziona questa sezione</summary><ol>${H.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></details>`}
// finestra modale al posto dei prompt del browser
function modal({t,sub="",body="",ok="Salva",danger,onOk}){const w=document.createElement("div");w.className="mdl";w.innerHTML=`<div class="mdc" role="dialog" aria-modal="true" aria-labelledby="mdt"><h3 id="mdt">${t}</h3>${sub?`<p class="sub">${sub}</p>`:""}<form id="mdf">${body}<p class="sm" id="mde" style="color:var(--ko);min-height:18px;margin:8px 0 0"></p><div class="row" style="justify-content:flex-end;margin-top:6px"><button type="button" class="btn g" id="mdx">Annulla</button><button class="btn ${danger?"d":""}" id="mdo">${ok}</button></div></form></div>`;
 document.body.appendChild(w);const prev=document.activeElement,close=()=>{w.classList.add("out");setTimeout(()=>w.remove(),160);removeEventListener("keydown",esck);prev&&prev.focus&&prev.focus()},esck=e=>{if(e.key=="Escape")close()};addEventListener("keydown",esck);
 w.addEventListener("mousedown",e=>{if(e.target==w)close()});w.querySelector("#mdx").onclick=close;
 w.querySelector("#mdf").onsubmit=async e=>{e.preventDefault();const b=w.querySelector("#mdo");b.disabled=true;try{const r=await onOk(w);if(r===false){b.disabled=false;return}if(typeof r=="string"){w.querySelector("#mde").textContent=r;b.disabled=false;return}close()}catch(x){w.querySelector("#mde").textContent=x.message||"Non è andata";b.disabled=false}};
 setTimeout(()=>{const f=w.querySelector("input,textarea,select");(f||w.querySelector("#mdo")).focus()},30);return w}
const chipsH=(id,opts,on)=>`<div class="chips" id="${id}">${opts.map(([v,n])=>`<button type="button" class="chip ${on.includes(v)?"on":""}" data-v="${v}" onclick="this.classList.toggle('on')">${n}</button>`).join("")}</div>`;
const chipsOne=(id,opts,on)=>`<div class="chips" id="${id}">${opts.map(([v,n])=>`<button type="button" class="chip ${on==v?"on":""}" data-v="${v}" onclick="this.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c==this))">${n}</button>`).join("")}</div>`;
const chipVals=(w,id)=>[...w.querySelectorAll("#"+id+" .chip.on")].map(b=>b.dataset.v);
addEventListener("hashchange",route);
let CURSEC="home";
const hdr=(t,p,r="")=>`<div class="top"><div><div class="ey">Gino Fit Pro · crescita</div><h1>${t}</h1>${p?`<p>${p}</p>`:""}</div><div class="row">${r}</div></div>`+helpBox(CURSEC);
const hb=(rows,max,color)=>rows.map(([l,v])=>`<div class="hb"><span class="lb" title="${esc(l)}">${esc(l)}</span><div class="bar"><i style="width:${max?Math.round(100*v/max):0}%;${color?`background:${color}`:""}"></i></div><span class="v">${v}</span></div>`).join("");
const conc=id=>{const c=CONC.find(x=>x.id==id);return c?`<button class="link" onclick="go('study/${c.id}')">📘 ${esc(c.t)}</button>`:""};

// ---------- calcoli trasversali
const ivDone=()=>D.iv.filter(i=>i.st=="done");
function hypEv(){const E={};for(const h of kv("hyp").h)E[h.id]={y:0,n:0,x:[]};
 for(const iv of D.iv){const G=GUIDE[iv.role]||GUIDE.pt;for(const s of G.s)for(const q of s.q){const a=(iv.ans||{})[q.id];if(!a||!a.h)continue;for(const hid in a.h){if(!E[hid])continue;const v=a.h[hid];if(v==1)E[hid].y++;if(v==-1)E[hid].n++;if(v)E[hid].x.push({v,who:iv.name||"Senza nome",id:iv.id,t:(a.t||"").slice(0,240),q:q.q})}}}return E}
function leadSt(w){return(kv("leads")[w.id]||{}).st||(/^Sì/.test(w.interview||"")?"todo":"new")}
function actions(){const A=[],dis=new Set(kv("todo").dis||[]),goal=kv("goal").iv||12,done=ivDone().length,E=hypEv(),HY=kv("hyp").h;
 const avail=D.wl.filter(w=>/^Sì/.test(w.interview||"")&&["new","todo"].includes(leadSt(w)));
 if(avail.length)A.push({id:"contact",t:`Contatta ${avail.length} ${avail.length==1?"lead che ha":"lead che hanno"} accettato la chiacchierata`,w:"Le interviste qualitative vengono prima del questionario: gli insight non li danno i clienti, li costruisci interpretando quello che racconti (Pini).",c:"ins4r",g:"leads"});
 if(done<goal)A.push({id:"iv",t:`Fai altre ${goal-done} interviste (obiettivo ${goal}, ne hai ${done})`,w:"Le ipotesi del modello di business si confermano con fatti raccolti, non con opinioni: è il validated learning della Lean Startup.",c:"lean",g:"iv"});
 const ns=D.iv.filter(i=>i.st=="done"&&!(i.ins&&i.ins.t));if(ns.length)A.push({id:"syn",t:`Completa la sintesi di ${ns.length} ${ns.length==1?"intervista":"interviste"} (Empathy Map e insight)`,w:"Una sintesi scritta entro 24 ore conserva i dettagli che domani avrai dimenticato.",c:"emp",g:"iv"});
 const ready=HY.filter(h=>h.st=="t"&&E[h.id]&&E[h.id].y+E[h.id].n>=3);if(ready.length)A.push({id:"hyp",t:`Decidi lo stato di ${ready.length} ${ready.length==1?"ipotesi":"ipotesi"}: hai almeno 3 evidenze`,w:"Un’ipotesi resta un dogma finché non decidi se è confermata o smentita.",c:"dog",g:"hyp"});
 const idle=D.pros.filter(p=>!p.cl&&p.username!=D.me);if(idle.length)A.push({id:"act",t:`Aiuta ${idle.slice(0,3).map(p=>p.name).join(", ")}${idle.length>3?" e altri":""} a collegare il primo cliente`,w:"Un professionista senza clienti nell’app non vede il valore e se ne va. L’attivazione viene prima della retention.",c:"srv",g:"pros"});
 const cold=D.pros.filter(p=>p.cl&&p.act&&Date.now()-p.act>7*864e5);if(cold.length)A.push({id:"cold",t:`${cold.length} professionisti hanno clienti fermi da più di 7 giorni`,w:"Clienti fermi oggi sono abbandoni domani: chiama il professionista prima che succeda.",c:"cltv",g:"pros"});
 if(done>=5&&!(kv("ue").price))A.push({id:"ue",t:"Inserisci i primi numeri in Numeri (prezzo, retention, costo per contatto)",w:"Con 5 o più interviste hai abbastanza fatti per un primo calcolo di CLTV e CAC, da correggere col pilota.",c:"cltv",g:"num"});
 const weak=MK.facts.filter(f=>f.q=="C");if(weak.length)A.push({id:"weak",t:`Verifica ${weak.length} dati di mercato con affidabilità C`,w:"Sono stime di terzi: prima di usarle in un pitch o in un business plan serve una fonte primaria.",c:"src",g:"mkt"});
 A.push({id:"survey",t:"Separa il questionario di ricerca dalla lista d’attesa",w:"Chi si iscrive a una lista d’attesa è già interessato: il campione è distorto. La domanda sul prezzo va fatta a prezzi fissi con la scala di intenzione d’acquisto.",c:"trial",g:"leads"});
 return A.filter(a=>!dis.has(a.id))}
function dismiss(id){const t=kv("todo");t.dis=[...new Set([...(t.dis||[]),id])];kvSave("todo");route()}


// ---------- PROSSIMI STEP (roadmap)
function roadAuto(a){const goal=kv("goal").iv||12,done=ivDone(),HY=kv("hyp").h,yes=D.wl.filter(w=>/^Sì/.test(w.interview||"")),others=D.pros.filter(p=>p.username!=D.me);
 if(a=="contact"){const c=yes.filter(w=>!["new","todo"].includes(leadSt(w))).length;return{d:yes.length>0&&c==yes.length,p:yes.length?`${c}/${yes.length} contattati`:"nessun lead disponibile"}}
 if(a=="ivs")return{d:done.length>=goal,p:`${done.length}/${goal}`};
 if(a=="synth"){const n=done.filter(i=>i.ins&&i.ins.t).length;return{d:done.length>0&&n==done.length,p:`${n}/${done.length}`}}
 if(a=="hypdec"){const n=HY.filter(h=>h.st=="y"||h.st=="n").length;return{d:HY.length>0&&n==HY.length,p:`${n}/${HY.length}`}}
 if(a=="num"){const U=kv("ue");const ok=["price","ret","cpc"].every(k=>U[k]!==undefined&&U[k]!=="");return{d:ok,p:ok?"calcolato":"mancano prezzo, retention o costo per contatto"}}
 if(a=="pilot"){const n=done.filter(i=>i.pilot=="si").length;return{d:n>=5,p:`${n}/5 sì al pilota`}}
 if(a=="pros")return{d:others.length>=5,p:`${others.length}/5 account`};
 if(a=="act"){const n=others.filter(p=>p.cl>=3).length;return{d:others.length>0&&n>=Math.min(5,others.length),p:`${n} con almeno 3 clienti`}}
 return{d:false,p:""}}
function roadSt(st){const m=(kv("road").s||{})[st.id];if(m=="d")return{d:1,man:1};if(m=="u")return{d:0,man:1};if(st.a){const r=roadAuto(st.a);return{d:r.d?1:0,p:r.p,auto:1}}return{d:st.pre?1:0}}
function roadSteps(f){return[...f.steps,...((kv("road").c||{})[f.id]||[]).map(x=>({...x,my:1}))]}
function roadAll(){let tot=0,dn=0,cur=null,next=null;ROAD.forEach((f,i)=>{for(const st of roadSteps(f)){tot++;const r=roadSt(st);if(r.d)dn++;else{if(!cur)cur={f,i};if(!next)next={st,f,i,r}}}});return{pct:tot?Math.round(100*dn/tot):0,tot,dn,cur:cur||{f:ROAD[ROAD.length-1],i:ROAD.length-1},next}}
function vRoad(){const R=roadAll();
 return hdr("Prossimi step","Dalla ricerca al lancio: cosa è fatto, cosa stai facendo, cosa viene dopo e perché.",`<span class="pill">${R.dn}/${R.tot} step · ${R.pct}%</span>`)+`
 <div class="card"><div class="stp">${ROAD.map((f,i)=>{const S=roadSteps(f),d=S.filter(st=>roadSt(st).d).length,stt=d==S.length?"ok":i==R.cur.i?"now":"";return`<a href="#road" onclick="event.preventDefault();document.getElementById('ph_${f.id}').scrollIntoView({behavior:'smooth',block:'start'})" class="st1 ${stt}"><span class="dot">${stt=="ok"?"✓":i+1}</span><b>${esc(f.t)}</b><small>${d}/${S.length}</small></a>`}).join("")}</div><div class="bar" style="margin-top:14px;height:10px"><i style="width:${R.pct}%"></i></div></div>
 ${ROAD.map((f,i)=>{const S=roadSteps(f),d=S.filter(st=>roadSt(st).d).length,now=i==R.cur.i;return`<section class="card ph ${now?"now":""} ${d==S.length?"done":""}" id="ph_${f.id}" style="margin-top:14px"><div class="row"><span class="phn">${i+1}</span><div class="sp"><h3>${esc(f.t)} ${now?`<span class="st st-p">Fase attuale</span>`:d==S.length?`<span class="st st-y">Completata</span>`:""}</h3><p class="sub" style="margin:0">${esc(f.goal)}</p></div><span class="pill">${d}/${S.length}</span></div>
  <div class="rs">${S.map(st=>{const r=roadSt(st);return`<div class="rstep ${r.d?"ok":""}"><button class="rck" onclick="roadTog('${st.id}',${r.d?0:1})" aria-label="${r.d?"Segna da fare":"Segna fatto"}: ${esc(st.t)}" aria-pressed="${!!r.d}">${r.d?"✓":""}</button><div class="sp"><b>${esc(st.t)}</b>${st.w?`<div class="why">${esc(st.w)}</div>`:""}<div class="row xs" style="margin-top:5px;gap:12px">${r.auto?`<span class="pill" title="Si aggiorna da solo con i dati della cabina di regia">⚡ ${esc(r.p||"automatico")}</span>`:""}${r.man&&st.a?`<button class="link" style="color:var(--mu)" onclick="roadTog('${st.id}',null)">torna automatico</button>`:""}${st.c?conc(st.c):""}${st.g?`<button class="link" onclick="go('${st.g}')">Vai →</button>`:""}${st.my?`<button class="link" style="color:var(--mu)" onclick="roadDel('${f.id}','${st.id}')">Togli</button>`:""}</div></div></div>`}).join("")}</div>
  <button class="link" style="margin-top:10px" onclick="roadAdd('${f.id}')">+ Aggiungi uno step a questa fase</button></section>`}).join("")}`}
function roadTog(id,v){const R=kv("road");R.s=R.s||{};if(v==null)delete R.s[id];else R.s[id]=v?"d":"u";kvSave("road");shell();route()}
function roadAdd(fid){modal({t:"Nuovo step",sub:"Scrivilo come un’azione verificabile.",body:`<label class="l" for="rat">Step</label><input class="f" id="rat" maxlength="160" required placeholder="es. Presentare il pilota all’associazione dei PT di Catania"><label class="l" for="raw">Perché (facoltativo)</label><input class="f" id="raw" maxlength="240">`,ok:"Aggiungi",onOk:w=>{const t=w.querySelector("#rat").value.trim();if(!t)return"Scrivi lo step";const R=kv("road");R.c=R.c||{};(R.c[fid]=R.c[fid]||[]).push({id:"my"+Date.now().toString(36),t,w:w.querySelector("#raw").value.trim()});kvSave("road",1);shell();route()}})}
function roadDel(fid,id){const R=kv("road");R.c[fid]=(R.c[fid]||[]).filter(x=>x.id!=id);delete (R.s||{})[id];kvSave("road");shell();route()}

// ---------- PLANCIA
function vHome(){const goal=kv("goal").iv||12,done=ivDone().length,HY=kv("hyp").h,okH=HY.filter(h=>h.st=="y").length,noH=HY.filter(h=>h.st=="n").length,actP=D.pros.filter(p=>p.cl).length,wl7=D.wl.filter(w=>Date.now()-w.created<7*864e5).length,A=actions();
 const cnt={};for(const w of D.wl){const s=leadSt(w);cnt[s]=(cnt[s]||0)+1}const mx=Math.max(1,...Object.values(cnt));
 const my=kv("todo").my||[],notes=kv("notes");
 const R=roadAll(),nx=R.next;
 return hdr("Plancia","Cosa sta succedendo e cosa fare adesso, con il perché.")+`
 ${nx?`<div class="hero"><div class="sp"><div class="ey" style="color:#F4B183">Il tuo prossimo passo · fase ${nx.i+1}: ${esc(nx.f.t)}</div><h2>${esc(nx.st.t)}</h2><p>${esc(nx.st.w||"")}</p><div class="row" style="margin-top:12px">${nx.st.g?`<button class="btn" onclick="go('${nx.st.g}')">Inizia →</button>`:""}${nx.st.a?`<span class="pill hp">⚡ ${esc(nx.r.p||"")}</span>`:`<button class="btn g" onclick="roadTog('${nx.st.id}',1)">Segna fatto</button>`}<button class="link" style="color:#C5D1E0" onclick="go('road')">Tutti gli step</button></div></div><div class="ring" style="--p:${R.pct}"><b>${num(R.pct,"%")}</b><small>roadmap</small></div></div>`:""}
 <div class="grid g5" style="margin-top:14px">
  <div class="card kpi"><div class="ey">Lead</div><b>${num(D.wl.length)}</b><small>+${wl7} negli ultimi 7 giorni</small></div>
  <div class="card kpi"><div class="ey">Interviste</div><b>${num(done)}<span class="mu" style="font-size:16px"> / ${goal}</span></b><small>obiettivo modificabile <button class="link" onclick="goalSet()">cambia</button></small><div class="bar"><i style="width:${Math.min(100,100*done/goal)}%"></i></div></div>
  <div class="card kpi"><div class="ey">Ipotesi decise</div><b>${num(okH+noH)}<span class="mu" style="font-size:16px"> / ${HY.length}</span></b><small>${okH} confermate · ${noH} smentite</small></div>
  <div class="card kpi"><div class="ey">Professionisti attivi</div><b>${num(actP)}<span class="mu" style="font-size:16px"> / ${D.pros.length}</span></b><small>con almeno un cliente collegato</small></div>
  <div class="card kpi"><div class="ey">Clienti seguiti</div><b>${num(D.links)}</b><small>${D.users.n} account totali · +${D.users.n30||0} in 30 g</small></div>
 </div>
 <div class="grid g3" style="margin-top:14px">
  <div class="card span2"><h3>Avvisi dai dati</h3><p class="sub">Cose da sistemare che emergono dai tuoi dati, ognuna con il perché.</p>
   ${A.length?A.map((a,i)=>`<div class="act"><span class="n">${i+1}</span><div class="sp"><b>${esc(a.t)}</b><div class="why">${esc(a.w)}</div><div class="row src">${conc(a.c)}<button class="link" onclick="go('${a.g}')">Vai →</button><button class="link" style="color:var(--mu)" onclick="dismiss('${a.id}')">Fatto, nascondi</button></div></div></div>`).join(""):`<div class="empty">Niente in sospeso. Ottimo lavoro.</div>`}
   ${my.length?`<h3 style="margin-top:18px">I tuoi promemoria</h3>`+my.map((t,i)=>`<label class="row" style="padding:6px 0"><input type="checkbox" ${t.done?"checked":""} onchange="myTog(${i},this.checked)"> <span style="${t.done?"text-decoration:line-through;color:var(--mu)":""}">${esc(t.t)}</span><span class="sp"></span><button class="link" style="color:var(--mu)" onclick="myDel(${i})">Togli</button></label>`).join(""):""}
   <form class="row" style="margin-top:12px" onsubmit="event.preventDefault();myAdd()"><input class="f sp" id="myt" placeholder="Aggiungi un promemoria" maxlength="160" style="flex:1"><button class="btn g sm">Aggiungi</button></form>
  </div>
  <div class="card"><h3>Pipeline dei lead</h3><p class="sub">Dove sono le persone che ti hanno lasciato il contatto.</p><div class="funnel">${STAGES.map(([k,n,c])=>`<div class="fs"><span>${n}</span><div class="bar"><i style="width:${Math.round(100*(cnt[k]||0)/mx)}%;background:${c}"></i></div><b>${cnt[k]||0}</b></div>`).join("")}</div><button class="btn g sm" style="margin-top:12px" onclick="go('leads')">Apri i lead</button></div>
 </div>
 <div class="grid g2" style="margin-top:14px">
  <div class="card"><h3>Diario delle decisioni</h3><p class="sub">Cosa hai deciso e perché. Tra sei mesi ti servirà sapere su quali dati l’avevi deciso.</p>
   <form onsubmit="event.preventDefault();noteAdd()"><input class="f" id="nd" placeholder="Decisione (es. il pilota parte con i PT, non con le palestre)" maxlength="200"><textarea class="f" id="nw" rows="2" style="margin-top:8px" placeholder="Perché, e su quali dati" maxlength="600"></textarea><button class="btn sm" style="margin-top:8px">Salva la decisione</button></form>
   ${notes.length?notes.slice().reverse().slice(0,8).map(n=>`<div style="border-top:1px solid var(--bd);padding:10px 0;margin-top:10px"><div class="xs mu">${day(n.at)}</div><b>${esc(n.d)}</b>${n.w?`<div class="sm mu">${esc(n.w)}</div>`:""}</div>`).join(""):""}
  </div>
  <div class="card"><h3>Ultime interviste</h3><p class="sub">${D.iv.length?"Apri per completare la sintesi.":"Ancora nessuna: la traccia è pronta."}</p>
   ${D.iv.slice(0,6).map(i=>`<div class="row" style="border-top:1px solid var(--bd);padding:9px 0"><span class="pill">${i.role=="nu"?"🥗 NU":"🏋️ PT"}</span><b class="sp">${esc(i.name||"Senza nome")}</b><span class="xs mu">${day(i.created)}</span><button class="link" onclick="go('iv/${i.id}')">Apri</button></div>`).join("")||`<div class="row"><button class="btn" onclick="ivNew('pt')">Inizia con un PT</button><button class="btn g" onclick="ivNew('nu')">Con un nutrizionista</button></div>`}
  </div>
 </div>`}
function goalSet(){modal({t:"Obiettivo di interviste",sub:"Quante interviste vuoi fare prima di decidere sulle ipotesi? È una tua soglia, non un dato.",body:`<input class="f" id="gv" type="number" min="1" max="200" value="${kv("goal").iv||12}">`,onOk:w=>{const v=parseInt(w.querySelector("#gv").value);if(!(v>0&&v<=200))return"Scrivi un numero tra 1 e 200";kv("goal").iv=v;kvSave("goal");shell();route()}})}
function myAdd(){const t=$("myt").value.trim();if(!t)return;kv("todo").my=[...(kv("todo").my||[]),{t,done:0}];kvSave("todo");route()}
function myTog(i,v){kv("todo").my[i].done=v?1:0;kvSave("todo");route()}
function myDel(i){kv("todo").my.splice(i,1);kvSave("todo");route()}
function noteAdd(){const d=$("nd").value.trim(),w=$("nw").value.trim();if(!d)return toast("Scrivi la decisione",1);D.kv.notes={v:[...kv("notes"),{at:Date.now(),d,w}].slice(-200),u:0};kvSave("notes",1).then(()=>{toast("Decisione salvata");route()})}

// ---------- PROFESSIONISTI
// Pilota: feedback degli utenti ed errori JavaScript dal campo (lib/api/pilot.js). Mai dati sanitari: si chiede agli utenti di non scriverne.
const FBN={af:"Hai mangiato altro?",ap:"Agenda",pl:"Invio del piano",ez:"Vista essenziale",st:"Studio",settimana:"Domanda della settimana",altro:"Messaggio libero"};
// Studi con più professionisti: solo numeri (membri, clienti attivi, appuntamenti ±30 giorni), mai dati dei clienti
function vStudi(){const S=D.studios||[];return hdr("Studi","Palestre e studi con più professionisti: titolare, colleghi e segreteria con l’agenda in comune.")+`
 <div class="card">${S.length?`<div class="tw"><table class="t"><thead><tr><th>Studio</th><th>Persone</th><th>Clienti attivi</th><th>Appuntamenti ±30 giorni</th><th>Creato</th></tr></thead><tbody>${S.map(s=>`<tr><td><b>${esc(s.name)}</b><div class="xs mu">fondato da @${esc(s.owner)}</div></td><td>${s.members}</td><td>${s.clients}</td><td>${s.appts}</td><td>${day(s.created)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="sub">Ancora nessuno studio. Lo crea un professionista da Impostazioni › Studio.</p>`}</div>`}
function vFb(){const F=D.fb||[],M={"-1":"😕","0":"😐","1":"🙂"},by={};F.forEach(f=>{const k=f.k||"altro";by[k]=by[k]||{n:0,bad:0,ok:0};by[k].n++;if(f.mood==-1)by[k].bad++;if(f.mood==1)by[k].ok++});
 return hdr("Feedback del pilota","Cosa dicono gli utenti dopo aver usato una funzione, la domanda settimanale ai professionisti e i messaggi liberi.")+`
 <div class="grid g3"><div class="card"><h3>Per funzione</h3>${Object.keys(by).length?`<table class="t"><thead><tr><th>Funzione</th><th>Risposte</th><th>😕</th><th>🙂</th></tr></thead><tbody>${Object.entries(by).sort((a,b)=>b[1].bad-a[1].bad).map(([k,v])=>`<tr><td>${esc(FBN[k]||k)}</td><td>${v.n}</td><td><b style="color:${v.bad?"var(--ko)":"inherit"}">${v.bad}</b></td><td>${v.ok}</td></tr>`).join("")}</tbody></table>`:`<p class="sub">Ancora nessuna risposta.</p>`}</div>
 <div class="card span2"><h3>Ultimi messaggi</h3>${F.length?`<div class="tw"><table class="t"><thead><tr><th></th><th>Su cosa</th><th>Messaggio</th><th>Chi</th><th>Quando</th></tr></thead><tbody>${F.slice(0,200).map(f=>`<tr><td style="font-size:20px">${M[f.mood]||"·"}</td><td>${esc(FBN[f.k]||f.k)}<div class="xs mu">${esc(f.page||"")} · ${esc(f.dev||"")}</div></td><td style="white-space:pre-wrap;max-width:420px">${esc(f.text||"")}</td><td>@${esc(f.username||"?")}${f.pro?` <span class="pill">Pro</span>`:""}</td><td>${ago(f.created)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="sub">Ancora nessun messaggio.</p>`}</div></div>`}
function vSec(){const S=D.sec||[],L=S.filter(x=>x.act=="login_lock"),F=S.filter(x=>x.act=="login_fail");
 return hdr("Accessi","Password sbagliate e blocchi degli ultimi 30 giorni. Dopo 5 errori l’account si blocca per 15 minuti (20 per lo stesso indirizzo) e ti arriva una notifica. Gli indirizzi hanno l’ultima parte nascosta.")+`
 <div class="grid g3"><div class="card"><h3>Blocchi</h3><p class="sub">${L.length}</p></div><div class="card"><h3>Password sbagliate</h3><p class="sub">${F.length}</p></div></div>
 <div class="card">${S.length?`<div class="tw"><table class="t"><thead><tr><th>Quando</th><th>Cosa</th><th>Utente e indirizzo</th></tr></thead><tbody>${S.map(e=>`<tr><td>${ago(e.at)}</td><td>${e.act=="login_lock"?"<b>blocco</b>":"password sbagliata"}</td><td>${esc(e.tgt||"")}</td></tr>`).join("")}</tbody></table></div>`:`<p class="sub">Nessun accesso sbagliato negli ultimi 30 giorni.</p>`}</div>`}
function vErr(){const E=D.errs||[];return hdr("Errori dell’app","Errori JavaScript sui dispositivi degli utenti, raggruppati: stesso messaggio e stessa riga = una voce. Anonimi.")+`
 <div class="card">${E.length?`<div class="tw"><table class="t"><thead><tr><th>Volte</th><th>Errore</th><th>Dove</th><th>Pagina</th><th>Ultima volta</th></tr></thead><tbody>${E.map(e=>`<tr><td><b>${e.n}</b></td><td style="max-width:420px">${esc(e.m)}</td><td class="xs">${esc(e.src||"")}<div class="mu">${esc(e.ua||"")}</div></td><td>${esc(e.page||"")}</td><td>${ago(e.last)}<div class="xs mu">dal ${day(e.first)}</div></td></tr>`).join("")}</tbody></table></div>`:`<p class="sub">Nessun errore registrato negli ultimi 60 giorni.</p>`}</div>`}
function vPros(){const R={pt:"PT",nu:"Nutrizionista"};
 return hdr("Professionisti","Crea gli account, attiva il pannello Pro e guarda chi sta usando davvero l’app.")+`
 <div class="grid g3">
  <div class="card span2"><h3>Account professionisti</h3><p class="sub">Attività = ultimo aggiornamento di un loro cliente. Un professionista senza clienti attivi è a rischio abbandono.</p>
  ${D.pros.length?`<div class="tw"><table class="t"><thead><tr><th>Professionista</th><th>Ruoli</th><th>Clienti</th><th>Inviti aperti</th><th>Attività clienti</th><th>Ultimo messaggio</th><th></th></tr></thead><tbody>${D.pros.map(p=>`<tr><td><b>${esc(p.name)}</b><div class="xs mu">@${esc(p.username)} · dal ${day(p.created)}</div></td><td>${String(p.roles||"").split(",").map(r=>`<span class="pill">${R[r]||esc(r)}</span>`).join(" ")}</td><td><b>${p.cl||0}</b></td><td>${p.inv||0}</td><td><span style="color:${!p.act?"var(--mu)":Date.now()-p.act>7*864e5?"var(--ko)":"var(--ok)"};font-weight:800">${ago(p.act)}</span></td><td>${ago(p.msg)}</td><td>${p.username==D.me?`<span class="xs mu">tu</span>`:`<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn g sm" onclick="proEdit('${esc(p.username)}')">Ruoli</button><button class="btn g sm" onclick="proReset('${esc(p.username)}',this)">Nuova password</button><button class="btn d sm" onclick="proOff('${esc(p.username)}',this)">Disattiva</button></div>`}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Nessun professionista ancora.</div>`}
  </div>
  <div class="card"><h3>Crea un account professionista</h3><p class="sub">Crea l’utente con una password provvisoria e il pannello Pro già attivo.</p>
   <form id="pcf" onsubmit="event.preventDefault();proCreate(this)"><label class="l" for="pcu">Nome utente</label><input class="f" id="pcu" required pattern="[a-zA-Z0-9_.\\-]{3,32}" placeholder="es. marta.rossi" autocomplete="off"><label class="l" for="pcn">Nome visibile ai clienti</label><input class="f" id="pcn" maxlength="60" placeholder="es. Marta Rossi PT"><label class="l">Ruoli</label><div class="chips" id="pcr"><button type="button" class="chip on" data-r="pt" onclick="this.classList.toggle('on')">Personal trainer</button><button type="button" class="chip" data-r="nu" onclick="this.classList.toggle('on')">Nutrizionista</button></div><button class="btn" style="width:100%;margin-top:14px">Crea account</button></form>
   <div id="pco"></div>
   <details style="margin-top:16px"><summary class="b sm">Ha già un account? Attiva solo il pannello Pro</summary><form onsubmit="event.preventDefault();proSet(this)"><label class="l" for="psu">Nome utente esistente</label><input class="f" id="psu" required><label class="l" for="psn">Nome visibile</label><input class="f" id="psn" maxlength="60"><div class="chips" id="psr" style="margin-top:10px"><button type="button" class="chip on" data-r="pt" onclick="this.classList.toggle('on')">PT</button><button type="button" class="chip" data-r="nu" onclick="this.classList.toggle('on')">Nutrizionista</button></div><button class="btn g" style="width:100%;margin-top:10px">Attiva pannello</button></form></details>
  </div>
 </div>`}
const rolesOf=id=>[...$(id).querySelectorAll(".chip.on")].map(b=>b.dataset.r);
function credBox(u,pw){const link=location.origin+"/";return`<div class="card" style="margin-top:14px;border-color:var(--ac)"><h3>Credenziali di @${esc(u)}</h3><p class="sub">La password si vede solo adesso. Mandala in un messaggio separato da nome utente e link, e chiedigli di cambiarla dopo il primo accesso (Impostazioni › Sicurezza dell’account).</p><div class="secret">${esc(pw)}</div><div class="row" style="margin-top:10px"><button class="btn g sm" onclick="navigator.clipboard.writeText('${esc(pw)}').then(()=>toast('Password copiata'))">Copia password</button><button class="btn g sm" onclick="navigator.clipboard.writeText(${esc(JSON.stringify(`Ciao! Il tuo account Gino Fit Pro è pronto.\nApri ${link} e accedi con l’utente: ${u}\nTi mando la password in un messaggio a parte: cambiala dopo il primo accesso.`))}).then(()=>toast('Messaggio copiato'))">Copia messaggio di benvenuto</button></div></div>`}
async function proCreate(f){const b=f.querySelector("button[type=submit],button:not([type])");await busy(b,async()=>{const r=await api("hq/pro/create","POST",{u:$("pcu").value.trim(),name:$("pcn").value.trim(),roles:rolesOf("pcr")});D=await api("hq");toast("Account creato");shell();route();$("pco").innerHTML=credBox(r.u,r.pw)})}
async function proSet(f){await busy(f.querySelector("button:not([type])"),async()=>{await api("hq/pro/set","POST",{u:$("psu").value.trim(),name:$("psn").value.trim(),roles:rolesOf("psr")});D=await api("hq");toast("Pannello Pro attivato");shell();route()})}
function proEdit(u){const p=D.pros.find(x=>x.username==u);modal({t:"Modifica "+esc(p.name),sub:"@"+esc(u),body:`<label class="l" for="pen">Nome visibile ai clienti</label><input class="f" id="pen" maxlength="60" value="${esc(p.name)}"><label class="l">Ruoli</label>${chipsH("per",[["pt","Personal trainer"],["nu","Nutrizionista"]],String(p.roles||"pt").split(","))}`,onOk:async w=>{const roles=chipVals(w,"per");if(!roles.length)return"Scegli almeno un ruolo";await api("hq/pro/set","POST",{u,name:w.querySelector("#pen").value.trim()||p.name,roles});D=await api("hq");route();toast("Professionista aggiornato")}})}
async function proReset(u,b){if(!confirm("Generare una nuova password per @"+u+"? Verrà disconnesso da tutti i dispositivi."))return;await busy(b,async()=>{const r=await api("hq/pro/reset","POST",{u});route();$("pco").innerHTML=credBox(r.u,r.pw);$("pco").scrollIntoView({behavior:"smooth"})})}
async function proOff(u,b){if(!confirm("Disattivare il pannello Pro di @"+u+"?\nI collegamenti con i clienti vanno in pausa (i clienti tengono i loro dati) e gli inviti aperti vengono cancellati. L’account resta."))return;await busy(b,async()=>{await api("hq/pro/off","POST",{u});D=await api("hq");shell();route();toast("Pannello disattivato")})}

// ---------- LEAD E SONDAGGIO
function count(rows,key,split){const c={};for(const w of rows){const v=w[key];if(!v)continue;for(const x of split?String(v).split(split):[v]){const k=x.trim();if(k)c[k]=(c[k]||0)+1}}return Object.entries(c).sort((a,b)=>b[1]-a[1])}
function vLeads(){const W=D.wl,RL={pt:"Personal trainer",nu:"Nutrizionista",both:"PT e nutrizionista",gym:"Palestra o studio"};
 const prices=W.map(w=>parseFloat(String(w.price||"").replace(",","."))).filter(n=>n>=0&&n<10000).sort((a,b)=>a-b),med=prices.length?(prices.length%2?prices[(prices.length-1)/2]:(prices[prices.length/2-1]+prices[prices.length/2])/2):null;
 const box=(t,rows,c)=>{const m=Math.max(1,...rows.map(r=>r[1]));return`<div class="card"><h3>${t}</h3>${rows.length?hb(rows.slice(0,6),m,c):`<p class="mu sm">Nessuna risposta.</p>`}</div>`};
 const L=kv("leads");
 return hdr("Lead e sondaggio","Chi ha compilato il questionario della landing, e a che punto è con te.",`<a class="btn g sm" href="/api/waitlist?csv=1">Scarica CSV</a><a class="btn g sm" href="/pro#lista" target="_blank" rel="noopener">Apri il sondaggio</a>`)+`
 <div class="card" style="margin-bottom:14px;border-left:4px solid var(--am)"><b>Come leggere questi numeri</b><div class="sm mu" style="margin-top:4px">Chi compila una lista d’attesa è già interessato: il campione è auto-selezionato e non rappresenta il mercato. Usa questi dati per scegliere chi intervistare, non per stimare la domanda. Le risposte sul prezzo sono intenzioni dichiarate: vanno corrette (vedi ${conc("trial")}).</div></div>
 <div class="grid g4">
  <div class="card kpi"><div class="ey">Risposte</div><b>${W.length}</b><small>${W.filter(w=>/^Sì/.test(w.interview||"")).length} disponibili per l’intervista</small></div>
  <div class="card kpi"><div class="ey">Prezzo dichiarato</div><b>${med==null?"—":eur(med)}</b><small>mediana su ${prices.length} risposte${prices.length?` · da ${eur(prices[0])} a ${eur(prices[prices.length-1])}`:""}</small></div>
  <div class="card kpi"><div class="ey">Pilota: sì</div><b>${W.filter(w=>w.pilot=="Sì").length}</b><small>${W.filter(w=>/^Forse/.test(w.pilot||"")).length} “forse” · ${W.filter(w=>w.pilot=="No").length} no</small></div>
  <div class="card kpi"><div class="ey">Ultima risposta</div><b style="font-size:22px">${W[0]?ago(W[0].created):"—"}</b><small>${W[0]?esc(W[0].name):"ancora nessuna"}</small></div>
 </div>
 <div class="grid g3" style="margin-top:14px">${box("Ruolo",count(W,"role").map(([k,v])=>[RL[k]||k,v]))}${box("Clienti seguiti",count(W,"clients"))}${box("Ore a settimana su piani e messaggi",count(W,"hours"))}${box("Difficoltà più grande",count(W,"pain"," | "),"var(--ko)")}${box("Strumenti usati oggi",count(W,"tools",","),"var(--bl)")}${box("Modello di pagamento preferito",count(W,"model"),"var(--vi)")}</div>
 <div class="card" style="margin-top:14px"><div class="row"><h3 class="sp">Tutti i lead</h3><select class="f" style="width:auto" id="lfi" onchange="leadFilter()"><option value="">Tutti gli stati</option>${STAGES.map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select></div>
 ${W.length?`<div class="tw" style="margin-top:10px"><table class="t" id="ltab"><thead><tr><th>Persona</th><th>Profilo</th><th>Cosa ha detto</th><th>Stato</th><th>Note tue</th><th></th></tr></thead><tbody>${W.map(w=>{const st=leadSt(w);return`<tr data-st="${st}"><td><b>${esc(w.name)}</b><div class="xs">${esc(w.contact)}</div><div class="xs mu">${esc(w.city||"")} · ${day(w.created)}${w.src?" · da "+esc(w.src):""}</div></td><td class="sm">${esc(RL[w.role]||w.role||"")}<div class="xs mu">${esc(w.clients||"?")} clienti · ${esc(w.hours||"?")}</div><div class="xs mu">${esc(w.tools||"")}</div></td><td class="sm" style="max-width:300px">${w.pain?`<div>😣 ${esc(w.pain)}</div>`:""}${w.price?`<div>💶 ${esc(w.price)} €/mese · ${esc(w.model||"")}</div>`:""}<div>🧪 Pilota: ${esc(w.pilot||"—")} · 🎙️ ${esc(w.interview||"—")}</div>${w.note?`<div class="mu">“${esc(w.note)}”</div>`:""}</td><td><select class="f" style="min-width:150px" onchange="leadSet(${w.id},'st',this.value)">${STAGES.map(([k,n])=>`<option value="${k}" ${k==st?"selected":""}>${n}</option>`).join("")}</select></td><td><textarea class="f" rows="2" style="min-width:180px" placeholder="Appunti" onchange="leadSet(${w.id},'n',this.value)">${esc((L[w.id]||{}).n||"")}</textarea></td><td><div class="row" style="gap:6px;flex-direction:column;align-items:stretch"><button class="btn sm" onclick="ivNew('${w.role=="nu"?"nu":"pt"}',${w.id})">Intervista</button><button class="btn d sm" onclick="leadDel(${w.id},this)">Elimina</button></div></td></tr>`}).join("")}</tbody></table></div>`:`<div class="empty" style="margin-top:10px">Nessuna risposta al sondaggio. Condividi <b>${esc(location.origin)}/pro</b> nei gruppi di PT e nutrizionisti.</div>`}</div>`}
function leadFilter(){const v=$("lfi").value;document.querySelectorAll("#ltab tbody tr").forEach(r=>r.hidden=!!v&&r.dataset.st!=v)}
function leadSet(id,k,v){const L=kv("leads");L[id]={...(L[id]||{}),[k]:v.slice(0,600)};kvSave("leads");if(k=="st")toast("Stato aggiornato")}
async function leadDel(id,b){if(!confirm("Eliminare definitivamente questo lead? (Ad esempio se chiede la cancellazione dei suoi dati)"))return;await busy(b,async()=>{await api("hq/wl/del","POST",{id});D.wl=D.wl.filter(w=>w.id!=id);delete kv("leads")[id];kvSave("leads");route();toast("Lead eliminato")})}

// ---------- INTERVISTE: elenco, preparazione, sintesi
function vIv(arg){if(arg){const iv=D.iv.find(i=>String(i.id)==arg);return iv?vSynth(iv):hdr("Intervista non trovata","")}
 const done=ivDone(),tg={};for(const iv of D.iv)for(const k in iv.ans||{})for(const t of iv.ans[k].tags||[])tg[t]=(tg[t]||0)+1;
 const tgr=TAGS.map(([k,n])=>[n,tg[k]||0]),tm=Math.max(1,...tgr.map(r=>r[1]));
 const pil={si:0,forse:0,no:0};for(const i of done)if(pil[i.pilot]!=null)pil[i.pilot]++;
 const emp={};for(const [k] of EMP)emp[k]=[];for(const i of done)for(const [k] of EMP)for(const l of String((i.emp||{})[k]||"").split("\n").map(s=>s.trim()).filter(Boolean))emp[k].push({l,w:i.name});
 return hdr("Interviste","Preparati, fai l’intervista con la traccia davanti, poi sintetizza.",`<button class="btn" onclick="ivNew('pt')">${ico("iv",17)} Nuova con un PT</button><button class="btn g" onclick="ivNew('nu')">Nuova con un nutrizionista</button>`)+`
 <div class="grid g4">
  <div class="card kpi"><div class="ey">Fatte</div><b>${done.length}</b><small>${D.iv.length-done.length} in corso o da chiudere</small></div>
  <div class="card kpi"><div class="ey">Con insight</div><b>${done.filter(i=>i.ins&&i.ins.t).length}</b><small>sintesi completate</small></div>
  <div class="card kpi"><div class="ey">Pilota (impegno)</div><b>${pil.si}</b><small>${pil.forse} forse · ${pil.no} no</small></div>
  <div class="card kpi"><div class="ey">Durata media</div><b>${done.length?Math.round(done.reduce((a,i)=>a+(i.dur||0),0)/done.length/60)+"′":"—"}</b><small>minuti per intervista</small></div>
 </div>
 <div class="grid g3" style="margin-top:14px">
  <div class="card span2"><h3>Elenco</h3>${D.iv.length?`<div class="tw"><table class="t"><thead><tr><th>Persona</th><th>Data</th><th>Stato</th><th>Insight</th><th></th></tr></thead><tbody>${D.iv.map(i=>`<tr><td><b>${esc(i.name||"Senza nome")}</b><div class="xs mu">${i.role=="nu"?"Nutrizionista":"Personal trainer"}${i.city?" · "+esc(i.city):""}</div></td><td class="sm">${day(i.created)}</td><td>${i.st=="done"?`<span class="st st-y">Chiusa</span>`:`<span class="st st-p">In corso</span>`}</td><td class="sm" style="max-width:340px">${esc((i.ins&&i.ins.t)||"—")}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn g sm" onclick="go('iv/${i.id}')">Sintesi</button><button class="btn g sm" onclick="liveOpenId(${i.id})">Riprendi</button></div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Nessuna intervista. Leggi le regole qui a destra e parti dal primo lead disponibile.</div>`}</div>
  <div class="card"><h3>Regole d’oro</h3><p class="sub">Regole pratiche diffuse tra chi fa interviste di scoperta, coerenti con il metodo degli insight del corso.</p><ol style="margin:0;padding-left:18px;font-size:14px">${IVRULES.map(r=>`<li style="margin:6px 0">${esc(r)}</li>`).join("")}</ol><div style="margin-top:10px">${conc("ins4r")}<br>${conc("emp")}</div></div>
 </div>
 <div class="grid g2" style="margin-top:14px">
  <div class="card"><h3>Cosa emerge (etichette)</h3><p class="sub">Quante volte hai segnato ogni etichetta durante le interviste.</p>${hb(tgr,tm)}</div>
  <div class="card"><h3>Prepara la traccia</h3><p class="sub">Leggila prima di chiamare. In intervista la vedi una domanda alla volta.</p>${["pt","nu"].map(r=>`<details style="margin:8px 0"><summary class="b">${GUIDE[r].n} · ${GUIDE[r].s.reduce((a,s)=>a+s.q.length,0)} domande, ~${GUIDE[r].min}′</summary><p class="sm mu">${esc(GUIDE[r].intro)}</p>${GUIDE[r].s.map(s=>`<div class="ey" style="margin-top:10px">${esc(s.t)}</div><ol style="margin:4px 0;padding-left:18px;font-size:13.5px">${s.q.map(q=>`<li style="margin:5px 0">${esc(q.q)}<div class="xs mu">${esc(q.w)}</div></li>`).join("")}</ol>`).join("")}</details>`).join("")}</div>
 </div>
 <div class="card" style="margin-top:14px"><h3>Empathy Map di tutte le interviste</h3><p class="sub">Le righe delle sintesi, una per riga. Quando una frase torna in più interviste, lì c’è un insight.</p><div class="emp">${EMP.map(([k,n])=>`<div class="card"><h4>${n}</h4>${emp[k].length?`<ul>${emp[k].slice(0,12).map(x=>`<li>${esc(x.l)} <span class="xs mu">· ${esc(x.w||"")}</span></li>`).join("")}</ul>`:`<p class="xs mu">Ancora vuota.</p>`}</div>`).join("")}</div></div>`}
function vSynth(iv){const G=GUIDE[iv.role]||GUIDE.pt,A=iv.ans||{},em=iv.emp||{},ins=iv.ins||{t:"",r:[0,0,0,0]};
 const byE={};for(const s of G.s)for(const q of s.q){const a=A[q.id];if(a&&a.t)(byE[q.e]=byE[q.e]||[]).push(a.t)}
 const R4=[["Reality","c’è sotto una verità profonda"],["Relevance","è rilevante per Gino Fit"],["Resonance","tocca davvero il professionista"],["Reaction","porta a un’idea che batte i concorrenti"]];
 return hdr(esc(iv.name||"Senza nome"),`${iv.role=="nu"?"Nutrizionista":"Personal trainer"} · ${day(iv.created)}${iv.dur?" · "+Math.round(iv.dur/60)+" minuti":""}${iv.city?" · "+esc(iv.city):""}`,`<button class="btn g" onclick="go('iv')">← Interviste</button><button class="btn g" onclick="liveOpenId(${iv.id})">Riprendi la traccia</button><button class="btn d sm" onclick="ivDel(${iv.id},this)">Elimina</button>`)+`
 <div class="grid g3">
  <div class="card span2"><h3>Empathy Map</h3><p class="sub">Una riga per idea. Sotto ogni riquadro trovi gli spunti dalle risposte che hai scritto.</p><div class="emp">${EMP.map(([k,n])=>`<div><label class="l" for="em_${k}">${n}</label><textarea class="f" id="em_${k}" rows="4" data-emp="${k}">${esc(em[k]||"")}</textarea>${(byE[k]||[]).length?`<details class="xs mu" style="margin-top:4px"><summary>Spunti (${byE[k].length})</summary>${byE[k].map(t=>`<p style="margin:4px 0">“${esc(t.slice(0,220))}”</p>`).join("")}</details>`:""}</div>`).join("")}</div></div>
  <div class="card"><h3>Segnali chiave</h3><label class="l" for="sy_spend">Spesa attuale per strumenti (fatto, non intenzione)</label><input class="f" id="sy_spend" value="${esc(iv.spend||"")}" placeholder="es. 0 €, oppure 29 €/mese per…"><label class="l">Ha accettato il pilota?</label><div class="chips" id="sy_pil">${[["si","Sì, con una data"],["forse","Forse"],["no","No"]].map(([k,n])=>`<button type="button" class="chip ${iv.pilot==k?"on":""}" data-v="${k}" onclick="this.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c==this&&!c.classList.contains('on')))">${n}</button>`).join("")}</div><label class="l" for="sy_q">La frase che ricorderai</label><textarea class="f" id="sy_q" rows="2">${esc(iv.quote||"")}</textarea><label class="l" for="sy_next">Prossimo passo con questa persona</label><input class="f" id="sy_next" value="${esc(iv.next||"")}" placeholder="es. richiamarla il 10/12 per partire"></div>
 </div>
 <div class="card" style="margin-top:14px"><h3>Insight</h3><p class="sub">Non è un riassunto: è la verità nascosta che spiega il comportamento. Controllalo con le 4R. ${conc("ins4r")}</p><textarea class="f" id="sy_ins" rows="3" placeholder="es. Il PT non perde i clienti per la scheda, ma perché tra una seduta e l’altra non sa chi si sta allenando">${esc(ins.t||"")}</textarea><div class="r4" style="margin-top:10px">${R4.map(([n,d],i)=>`<label><input type="checkbox" data-r4="${i}" ${ins.r&&ins.r[i]?"checked":""}><span><b>${n}</b>${d}</span></label>`).join("")}</div>
  <div class="row" style="margin-top:14px"><button class="btn" onclick="synthSave(${iv.id},this)">Salva la sintesi</button><span class="xs mu">Ultimo salvataggio ${ago(iv.updated)}</span></div></div>
 <div class="card" style="margin-top:14px"><h3>Risposte</h3>${Object.keys(A).length?"":`<p class="mu sm">Nessun appunto: riprendi la traccia per aggiungerli.</p>`}${G.s.filter(s=>s.q.some(q=>{const a=A[q.id];return a&&(a.t||(a.tags||[]).length||Object.values(a.h||{}).some(Boolean))})).map(s=>`<div class="ey" style="margin-top:12px">${esc(s.t)}</div>${s.q.map(q=>{const a=A[q.id];if(!a||!(a.t||(a.tags||[]).length||a.h))return"";const hs=Object.entries(a.h||{}).filter(([,v])=>v);return`<div style="padding:10px 0;border-top:1px solid var(--bd)"><div class="sm b">${esc(q.q)}</div><div style="white-space:pre-wrap;margin-top:4px">${esc(a.t||"")}</div><div class="row xs" style="margin-top:4px">${(a.tags||[]).map(t=>`<span class="pill">${esc((TAGS.find(x=>x[0]==t)||[0,t])[1])}</span>`).join("")}${hs.map(([h,v])=>`<span class="pill" style="color:${v==1?"var(--ok)":"var(--ko)"}">${v==1?"✓":"✗"} ${esc(h.toUpperCase())}</span>`).join("")}</div></div>`}).join("")}`).join("")}</div>`}
async function synthSave(id,b){const iv=D.iv.find(i=>i.id==id);const emp={};document.querySelectorAll("[data-emp]").forEach(t=>emp[t.dataset.emp]=t.value.slice(0,3000));
 const pc=document.querySelector("#sy_pil .chip.on");Object.assign(iv,{emp,spend:$("sy_spend").value.slice(0,200),pilot:pc?pc.dataset.v:"",quote:$("sy_q").value.slice(0,600),next:$("sy_next").value.slice(0,300),ins:{t:$("sy_ins").value.slice(0,1500),r:[0,1,2,3].map(i=>document.querySelector(`[data-r4="${i}"]`).checked?1:0)},st:"done"});
 await busy(b,async()=>{await api("hq/iv","POST",{id,data:ivData(iv)});iv.updated=Date.now();toast("Sintesi salvata")})}
async function ivDel(id,b){if(!confirm("Eliminare questa intervista e i suoi appunti?"))return;await busy(b,async()=>{await api("hq/iv/del","POST",{id});D.iv=D.iv.filter(i=>i.id!=id);shell();go("iv")})}
const ivData=iv=>{const{id,created,updated,...d}=iv;return d};

// ---------- INTERVISTA DAL VIVO
const draftGet=()=>{try{return JSON.parse(localStorage.getItem("hq_iv_draft")||"null")}catch(e){return null}};
const draftSet=v=>{try{v?localStorage.setItem("hq_iv_draft",JSON.stringify(v)):localStorage.removeItem("hq_iv_draft")}catch(e){}};
function ivNew(role,leadId){const w=leadId?D.wl.find(x=>x.id==leadId):null;
 if(w){liveOpen({role,name:String(w.name||"").slice(0,80),city:w.city||"",lead:w.id,contact:w.contact,ans:{},st:"live",dur:0},null);leadSet(w.id,"st","fix");return}
 modal({t:"Nuova intervista",sub:"La traccia si apre a schermo intero. Gli appunti si salvano da soli.",body:`<label class="l" for="ivn">Con chi parli?</label><input class="f" id="ivn" maxlength="80" required placeholder="Nome e cognome"><label class="l" for="ivc">Città (facoltativo)</label><input class="f" id="ivc" maxlength="60"><label class="l">Che lavoro fa?</label>${chipsOne("ivr",[["pt","Personal trainer"],["nu","Nutrizionista o dietista"]],role)}`,ok:"Apri la traccia",onOk:m=>{const n=m.querySelector("#ivn").value.trim();if(!n)return"Scrivi il nome";const r=chipVals(m,"ivr")[0]||role;setTimeout(()=>liveOpen({role:r,name:n,city:m.querySelector("#ivc").value.trim(),lead:null,contact:"",ans:{},st:"live",dur:0},null),170)}})}
function liveOpenId(id){const iv=D.iv.find(i=>i.id==id);if(iv)liveOpen({...ivData(iv),st:"live"},id)}
function liveOpen(iv,id){LV={iv,id,si:0,qi:0,t0:Date.now()-(iv.dur||0)*1000,saving:0};
 const el=document.createElement("div");el.className="live";el.id="live";el.setAttribute("role","dialog");el.setAttribute("aria-label","Intervista in corso");document.body.appendChild(el);document.body.style.overflow="hidden";
 LV.tick=setInterval(()=>{const s=Math.floor((Date.now()-LV.t0)/1000),t=$("lvt");if(t)t.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},1000);
 addEventListener("keydown",lvKey);liveDraw();liveSave(1)}
const lvQs=()=>{const G=GUIDE[LV.iv.role]||GUIDE.pt,L=[];G.s.forEach((s,si)=>s.q.forEach((q,qi)=>L.push({s,q,si,qi})));return L};
function liveDraw(){const G=GUIDE[LV.iv.role]||GUIDE.pt,L=lvQs(),idx=L.findIndex(x=>x.si==LV.si&&x.qi==LV.qi),cur=L[idx],a=LV.iv.ans[cur.q.id]||{t:"",tags:[],h:{}},HY=kv("hyp").h;
 const qk=cur.q.id,moved=LV.lastQ!=qk;LV.lastQ=qk;
 $("live").innerHTML=`<div class="lvtop"><b class="sp">🎙️ ${esc(LV.iv.name)} <span style="opacity:.7;font-weight:600">· ${G.n}</span></b><span class="tm" id="lvt">00:00</span><span class="xs" id="lvs" style="opacity:.8">salvato</span><button class="btn g sm" onclick="liveEnd()">Termina e sintetizza</button><button class="btn g sm" onclick="liveClose()" aria-label="Chiudi">✕</button></div>
 <div class="lvbody"><nav class="lvnav" aria-label="Domande">${idx==0?`<div class="why" style="margin-bottom:12px"><b>Apertura</b><br>${esc(G.intro)}</div>`:""}${G.s.map((s,si)=>`<h4>${esc(s.t)}</h4>${s.q.map((q,qi)=>{const d=LV.iv.ans[q.id]&&(LV.iv.ans[q.id].t||"").trim();return`<button class="lvq ${si==LV.si&&qi==LV.qi?"on":""} ${d?"dn":""}" onclick="liveGo(${si},${qi})"><i>${d?"✓":""}</i><span>${esc(q.q.length>70?q.q.slice(0,68)+"…":q.q)}</span></button>`}).join("")}`).join("")}</nav>
 <div class="lvmain"><div class="lvcard ${moved?"qin":""}"><div class="row"><span class="ey">${esc(cur.s.t)} · domanda ${idx+1} di ${L.length}</span><span class="sp"></span><span class="xs mu">Ctrl + → avanti · Ctrl + ← indietro</span></div>
  <div class="bar" style="margin:8px 0 4px"><i style="width:${Math.round(100*(idx+1)/L.length)}%"></i></div>
  <div class="bigq">${esc(cur.q.q)}</div>
  <details class="why"><summary><b>Perché la fai</b></summary><div style="margin-top:6px">${esc(cur.q.w)}</div>${cur.q.f.length?`<div style="margin-top:8px"><b>Rilanci:</b> ${cur.q.f.map(esc).join(" · ")}</div>`:""}</details>
  <label class="l" for="lvn">I tuoi appunti (si salvano da soli)</label><textarea class="f notes" id="lvn" oninput="liveTxt(this.value)" placeholder="Scrivi le sue parole, non le tue conclusioni. Le frasi tra virgolette sono oro.">${esc(a.t||"")}</textarea>
  <div class="chips" style="margin-top:10px">${TAGS.map(([k,n])=>`<button type="button" class="chip ${(a.tags||[]).includes(k)?"on":""}" onclick="liveTag('${k}')">${n}</button>`).join("")}</div>
  ${cur.q.h.length?`<label class="l">Cosa dice sulle ipotesi?</label><div class="hc">${cur.q.h.map(hid=>{const h=HY.find(x=>x.id==hid);if(!h)return"";const v=(a.h||{})[hid]||0;return`<div class="hyp"><span class="pill">${esc(hid.toUpperCase())}</span><span class="t1">${esc(h.t)}</span><span class="yn"><button class="${v==1?"y":""}" onclick="liveHyp('${hid}',1)">✓ conferma</button> <button class="${v==-1?"n":""}" onclick="liveHyp('${hid}',-1)">✗ smentisce</button></span></div>`}).join("")}</div>`:""}
  <div class="row" style="margin-top:18px"><button class="btn g" onclick="liveStep(-1)" ${idx==0?"disabled":""}>← Indietro</button><span class="sp"></span>${idx<L.length-1?`<button class="btn" onclick="liveStep(1)">Avanti →</button>`:`<button class="btn" onclick="liveEnd()">Termina e sintetizza</button>`}</div>
 </div></div></div>`;
 const t=$("lvn");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}
const lvA=()=>{const L=lvQs(),c=L.find(x=>x.si==LV.si&&x.qi==LV.qi);return LV.iv.ans[c.q.id]=LV.iv.ans[c.q.id]||{t:"",tags:[],h:{}}};
function liveTxt(v){lvA().t=v.slice(0,4000);liveSave()}
function liveTag(k){const a=lvA();a.tags=a.tags.includes(k)?a.tags.filter(x=>x!=k):[...a.tags,k];liveSave();liveDraw()}
function liveHyp(h,v){const a=lvA();a.h=a.h||{};a.h[h]=a.h[h]==v?0:v;liveSave();liveDraw()}
function liveGo(si,qi){LV.si=si;LV.qi=qi;liveDraw()}
function liveStep(d){const L=lvQs(),i=L.findIndex(x=>x.si==LV.si&&x.qi==LV.qi),n=L[Math.max(0,Math.min(L.length-1,i+d))];liveGo(n.si,n.qi)}
function lvKey(e){if(!LV)return;if((e.ctrlKey||e.metaKey)&&e.key=="ArrowRight"){e.preventDefault();liveStep(1)}if((e.ctrlKey||e.metaKey)&&e.key=="ArrowLeft"){e.preventDefault();liveStep(-1)}if(e.key=="Escape")liveClose()}
function liveSave(now){const lv=LV;if(!lv)return Promise.resolve();lv.iv.dur=Math.round((Date.now()-lv.t0)/1000);draftSet({iv:lv.iv,id:lv.id});const s=$("lvs");if(s)s.textContent="salvataggio…";clearTimeout(lv.st);
 const go=async()=>{if(lv.saving){lv.again=1;return}lv.saving=1;try{const r=await api("hq/iv","POST",{id:lv.id||undefined,data:lv.iv});if(!lv.id){lv.id=r.id;draftSet({iv:lv.iv,id:lv.id})}const x=D.iv.find(i=>i.id==lv.id);if(x)Object.assign(x,lv.iv,{updated:Date.now()});else D.iv.unshift({id:lv.id,created:Date.now(),updated:Date.now(),...lv.iv});if(LV===lv&&$("lvs"))$("lvs").textContent="salvato ✓"}catch(e){if(LV===lv&&$("lvs"))$("lvs").textContent="non salvato: riprovo";lv.st=setTimeout(go,5000)}finally{lv.saving=0;if(lv.again){lv.again=0;go()}}};
 if(now)return go();lv.st=setTimeout(go,1500);return Promise.resolve()}
async function liveEnd(){const lv=LV;lv.iv.st="done";await liveSave(1);for(let i=0;i<40&&(lv.saving||!lv.id);i++)await new Promise(r=>setTimeout(r,150));
 if(!lv.id)return toast("Non riesco a salvare: controlla la connessione e riprova",1);
 const lead=lv.iv.lead;liveClose(1,1);if(lead)leadSet(lead,"st","done");go("iv/"+lv.id);toast("Intervista chiusa: ora la sintesi")}
function liveClose(force,saved){if(!LV)return;if(!force&&!confirm("Chiudere la traccia? Gli appunti sono salvati e puoi riprenderla quando vuoi."))return;if(!saved)liveSave(1);clearInterval(LV.tick);removeEventListener("keydown",lvKey);if(LV.iv.st=="done")draftSet(null);const el=$("live");if(el)el.remove();document.body.style.overflow="";LV=null;shell();route()}

// ---------- IPOTESI
function vHyp(){const H=kv("hyp").h,E=hypEv(),ST=[["t","Da testare","st-t"],["p","In corso","st-p"],["y","Confermata","st-y"],["n","Smentita","st-n"]];
 return hdr("Ipotesi","Le cose che devono essere vere perché Gino Fit Pro funzioni. Le interviste le confermano o le smentiscono.",`<button class="btn g" onclick="hypAdd()">+ Nuova ipotesi</button>`)+`
 <div class="card" style="margin-bottom:14px"><div class="sm">Un’ipotesi si decide con le evidenze: le ✓ e ✗ che segni sulle risposte durante le interviste. Il criterio è una tua soglia di decisione, scrivila prima di guardare i risultati. ${conc("lean")} · ${conc("dog")}</div></div>
 <div class="grid g2">${H.map((h,i)=>{const e=E[h.id]||{y:0,n:0,x:[]},s=ST.find(x=>x[0]==h.st)||ST[0];return`<div class="card"><div class="row"><span class="pill">${esc(h.id.toUpperCase())} · ${esc(h.k||"")}</span><span class="st ${s[2]}">${s[1]}</span><span class="sp"></span><span class="ev"><span class="y">✓ ${e.y}</span><span class="n">✗ ${e.n}</span></span></div>
  <textarea class="f" rows="2" style="margin-top:10px;font-weight:800" onchange="hypSet(${i},'t',this.value)">${esc(h.t)}</textarea>
  <label class="l">Criterio di decisione</label><input class="f" value="${esc(h.c||"")}" onchange="hypSet(${i},'c',this.value)">
  <label class="l">Stato</label><div class="chips">${ST.map(([k,n])=>`<button class="chip ${h.st==k?"on":""}" onclick="hypSet(${i},'st','${k}');route()">${n}</button>`).join("")}</div>
  <label class="l">Note</label><textarea class="f" rows="2" onchange="hypSet(${i},'n',this.value)" placeholder="Cosa hai imparato">${esc(h.n||"")}</textarea>
  ${e.x.length?`<details style="margin-top:8px"><summary class="b sm">Evidenze dalle interviste (${e.x.length})</summary>${e.x.map(x=>`<div style="border-top:1px solid var(--bd);padding:8px 0" class="sm"><b style="color:${x.v==1?"var(--ok)":"var(--ko)"}">${x.v==1?"✓":"✗"} ${esc(x.who)}</b> <button class="link" onclick="go('iv/${x.id}')">apri</button><div class="xs mu">${esc(x.q)}</div><div>${esc(x.t)||"<i>nessun appunto</i>"}</div></div>`).join("")}</details>`:`<p class="xs mu" style="margin-top:8px">Nessuna evidenza ancora.</p>`}
 </div>`}).join("")}</div>`}
function hypSet(i,k,v){kv("hyp").h[i][k]=String(v).slice(0,600);kvSave("hyp")}
function hypAdd(){modal({t:"Nuova ipotesi",sub:"Una frase che puoi confermare o smentire con i fatti.",body:`<label class="l" for="hat">Ipotesi</label><textarea class="f" id="hat" rows="2" maxlength="300" required placeholder="es. I nutrizionisti preferiscono pagare a paziente attivo"></textarea><label class="l">Tipo</label>${chipsOne("hak",[["Problema","Problema"],["Soluzione","Soluzione"],["Ricavi","Ricavi"],["Canali","Canali"],["Concorrenza","Concorrenza"],["Altro","Altro"]],"Altro")}<label class="l" for="hac">Criterio di decisione</label><input class="f" id="hac" maxlength="300" placeholder="es. almeno metà degli intervistati lo dice con un esempio">`,ok:"Aggiungi",onOk:w=>{const t=w.querySelector("#hat").value.trim();if(!t)return"Scrivi l’ipotesi";const H=kv("hyp").h;let n=H.length+1;while(H.some(h=>h.id=="h"+n))n++;H.push({id:"h"+n,t,k:chipVals(w,"hak")[0]||"Altro",c:w.querySelector("#hac").value.trim(),st:"t",n:""});kvSave("hyp",1);route()}})}

// ---------- MERCATO
// ---------- MERCATO: dati modificabili dall'amministratore
// Le modifiche restano nel documento "mkt": {f:{id:{v,q,n,s}}, add:[dati nuovi], src:{id:{t,u,d}}, log:[storico]}
let MK0=null;
function applyMkt(){MK=structuredClone(MK0);const o=kv("mkt");Object.assign(MK.src,o.src||{});
 for(const f of MK.facts){const x=(o.f||{})[f.id];if(x)Object.assign(f,x,{mod:1})}
 for(const a of o.add||[])MK.facts.push({...a,mine:1})}
const urlOk=u=>!u||/^https:\/\/[^\s<>"']+$/.test(u);
function srcPick(sel){const all=Object.entries(MK.src);return`<div class="spk">${all.map(([k,x])=>`<label><input type="checkbox" value="${esc(k)}" ${sel.includes(k)?"checked":""}> <span>${esc(x.t)} <small class="mu">${esc(x.d)}</small></span></label>`).join("")}</div>
 <details class="nsrc"><summary class="b sm">+ Nuova fonte o studio</summary><label class="l" for="ns_t">Titolo (chi lo pubblica e cosa)</label><input class="f" id="ns_t" maxlength="200" placeholder="es. ENPAB, Bilancio tecnico 2025"><label class="l" for="ns_u">Link (https://…)</label><input class="f" id="ns_u" maxlength="400" placeholder="https://"><label class="l" for="ns_d">Data</label><input class="f" id="ns_d" maxlength="40" placeholder="es. dicembre 2025"></details>`}
function newSrc(w){const t=w.querySelector("#ns_t").value.trim(),u=w.querySelector("#ns_u").value.trim(),d=w.querySelector("#ns_d").value.trim();if(!t&&!u)return null;
 if(!t)return{e:"Dai un titolo alla nuova fonte"};if(!urlOk(u))return{e:"Il link deve iniziare con https://"};const id="u"+Date.now().toString(36);const o=kv("mkt");o.src=o.src||{};o.src[id]={t,u,d:d||"senza data"};return{id}}
const Q3=[["A","A · primaria"],["B","B · secondaria"],["C","C · da verificare"]];
function factForm(f){const areas=[...new Set(MK.facts.map(x=>x.a))];return`
 ${f?"":`<label class="l" for="ff_a">Area</label><input class="f" id="ff_a" list="ff_al" maxlength="40" placeholder="es. Professionisti"><datalist id="ff_al">${areas.map(a=>`<option value="${esc(a)}">`).join("")}</datalist><label class="l" for="ff_l">Dato</label><input class="f" id="ff_l" maxlength="160" placeholder="es. Biologi nutrizionisti iscritti all’ENPAB">`}
 <label class="l" for="ff_v">Valore</label><input class="f" id="ff_v" maxlength="300" value="${esc(f?f.v:"")}" placeholder="es. circa 20.000 (2025)">
 <label class="l">Affidabilità</label>${chipsOne("ff_q",Q3,f?f.q:"C")}
 <div class="xs mu" style="margin-top:4px">A: chi produce il dato (ISTAT, ordini, enti, pagine ufficiali, norme). B: fonte seria che lo riporta. C: stima o fonte da verificare.</div>
 <label class="l" for="ff_n">Nota (facoltativa)</label><textarea class="f" id="ff_n" rows="2" maxlength="600">${esc(f&&f.n||"")}</textarea>
 <label class="l">Fonti</label>${srcPick(f?f.s:[])}
 <label class="l" for="ff_w">Perché lo ${f?"modifichi":"aggiungi"}</label><input class="f" id="ff_w" maxlength="300" placeholder="es. trovato il dato ufficiale FNOB">`}
function factRead(w,f){const v=w.querySelector("#ff_v").value.trim(),q=chipVals(w,"ff_q")[0],n=w.querySelector("#ff_n").value.trim(),why=w.querySelector("#ff_w").value.trim();
 if(!v)return{e:"Scrivi il valore"};let s=[...w.querySelectorAll(".spk input:checked")].map(i=>i.value);const ns=newSrc(w);if(ns&&ns.e)return ns;if(ns)s.push(ns.id);
 if(!s.length)return{e:"Serve almeno una fonte: è la regola di questo report"};
 if(q=="A"&&s.every(id=>!(MK.src[id]||kv("mkt").src[id]||{}).u))return{e:"Per l’affidabilità A serve una fonte con il link"};
 if(f&&q!=f.q&&!why)return{e:"Scrivi perché cambi l’affidabilità: resta nello storico"};return{v,q,n,s,why}}
function factEdit(id){const f=MK.facts.find(x=>x.id==id);if(!f)return;
 modal({t:"Modifica il dato",sub:esc(f.l),body:factForm(f),onOk:w=>{const r=factRead(w,f);if(r.e)return r.e;const o=kv("mkt");
  if(f.mine){const a=o.add.find(x=>x.id==id);Object.assign(a,{v:r.v,q:r.q,n:r.n,s:r.s})}else{o.f=o.f||{};o.f[id]={v:r.v,q:r.q,n:r.n,s:r.s}}
  o.log=[...(o.log||[]),{at:Date.now(),id,l:f.l,from:f.q,to:r.q,why:r.why||"modifica"}].slice(-200);kvSave("mkt",1).then(()=>{applyMkt();route();toast("Dato aggiornato")})}})}
function factAdd(){modal({t:"Aggiungi un dato",sub:"Ogni dato nuovo entra nel report con la sua fonte e la sua affidabilità.",body:factForm(null),ok:"Aggiungi",onOk:w=>{const a=w.querySelector("#ff_a").value.trim(),l=w.querySelector("#ff_l").value.trim();if(!a||!l)return"Scrivi area e dato";const r=factRead(w,null);if(r.e)return r.e;
  const o=kv("mkt");o.add=o.add||[];const id="my"+Date.now().toString(36);o.add.push({id,a,l,v:r.v,q:r.q,n:r.n,s:r.s});o.log=[...(o.log||[]),{at:Date.now(),id,l,from:"",to:r.q,why:r.why||"nuovo dato"}].slice(-200);
  kvSave("mkt",1).then(()=>{applyMkt();route();toast("Dato aggiunto")})}})}
function srcAdd(){modal({t:"Aggiungi una fonte o uno studio",sub:"Poi la colleghi ai dati che sostiene.",body:`<label class="l" for="ns_t">Titolo (chi lo pubblica e cosa)</label><input class="f" id="ns_t" maxlength="200" required><label class="l" for="ns_u">Link (https://…)</label><input class="f" id="ns_u" maxlength="400" placeholder="https://"><label class="l" for="ns_d">Data</label><input class="f" id="ns_d" maxlength="40">`,ok:"Aggiungi",onOk:w=>{const r=newSrc(w);if(!r)return"Scrivi almeno il titolo";if(r.e)return r.e;kvSave("mkt",1).then(()=>{applyMkt();route();toast("Fonte aggiunta")})}})}
function factReset(id){if(!confirm("Tornare al dato originale del dossier?"))return;const o=kv("mkt");const f=MK.facts.find(x=>x.id==id);
 if(f&&f.mine){o.add=o.add.filter(x=>x.id!=id)}else if(o.f)delete o.f[id];o.log=[...(o.log||[]),{at:Date.now(),id,l:f?f.l:id,from:f?f.q:"",to:f&&f.mine?"tolto":"originale",why:f&&f.mine?"dato tolto":"ripristinato"}].slice(-200);
 kvSave("mkt",1).then(()=>{applyMkt();route();toast(f&&f.mine?"Dato tolto":"Dato ripristinato")})}

// ---------- MERCATO: report visivo
const F=id=>MK.facts.find(f=>f.id==id)||{s:[],q:"C"};
const srcs=ids=>`<div class="srcs">${(ids||[]).map(id=>{const s=MK.src[id];return s?(s.u?`<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">↗ ${esc(s.t)} <span class="mu">(${esc(s.d)})</span></a>`:`<span>${esc(s.t)} <span class="mu">(${esc(s.d)})</span></span>`):""}).join("")}</div>`;
const qb=q=>`<span class="q q${q}" data-tip="${{A:"Fonte primaria o istituzionale",B:"Fonte secondaria seria",C:"Stima di terzi: da verificare"}[q]}">${q}</span>`;
// chip della fonte: lettera di affidabilità + link alla prima fonte, le altre nel tooltip
const sc=id=>{const f=F(id),s=MK.src[f.s[0]];return`<span class="sch">${qb(f.q)}${s&&s.u?`<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer" data-tip="${esc(f.s.map(x=>MK.src[x]&&MK.src[x].t+" ("+MK.src[x].d+")").join(" · "))}">${esc(s.t.split(",")[0])}</a>`:""}</span>`};
// grafici SVG (si animano all'ingresso della sezione)
function donut(parts,lab){const r=42,c=2*Math.PI*r;let off=0;return`<svg class="dn" viewBox="0 0 100 100" role="img" aria-label="${esc(lab)}"><circle cx="50" cy="50" r="${r}" class="dnt"/>${parts.map(([p,col],i)=>{const len=c*p/100,el=`<circle cx="50" cy="50" r="${r}" class="dnv" stroke="${col}" stroke-dasharray="${Math.max(0,len-1.5).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" style="--d:${i*120}ms"/>`;off+=len;return el}).join("")}</svg>`}
function slope(a,b,la,lb,col){return`<svg class="slp" viewBox="0 0 220 120" role="img" aria-label="da ${a}% a ${b}%"><line x1="30" y1="104" x2="190" y2="104" class="ax"/><path pathLength="1" d="M30 ${104-a*2.4} L190 ${104-b*2.4}" stroke="${col}"/><circle cx="30" cy="${104-a*2.4}" r="6" fill="${col}"/><circle cx="190" cy="${104-b*2.4}" r="7" fill="${col}"/><text x="30" y="${104-a*2.4-14}" text-anchor="middle" class="sv">${a}%</text><text x="190" y="${104-b*2.4-14}" text-anchor="middle" class="sv">${b}%</text><text x="30" y="118" text-anchor="middle" class="sl">${la}</text><text x="190" y="118" text-anchor="middle" class="sl">${lb}</text></svg>`}
const gbar=(rows,max,suf="")=>`<div class="gb">${rows.map(([l,v,col,sub])=>`<div class="gbr"><span>${esc(l)}${sub?`<small>${esc(sub)}</small>`:""}</span><div class="gbt"><i style="width:${Math.max(2,100*v/max)}%;background:${col}"></i></div><b>${num(v,suf)}</b></div>`).join("")}</div>`;
function rangeBars(rows,max){return`<div class="rb">${rows.map(r=>{const f=F(r.f);return`<div class="rbr"><div class="rbl"><b>${esc(r.l)}</b>${qb(f.q)}</div><div class="rbt"><i class="${r.lo==r.hi?"pt":""}" style="left:${100*r.lo/max}%;width:${r.lo==r.hi?0:100*(r.hi-r.lo)/max}%"></i>${r.lo==r.hi?`<em style="left:${100*r.lo/max}%"></em>`:""}</div><span class="rbv">${r.lo==r.hi?fmt(r.lo):fmt(r.lo)+" – "+fmt(r.hi)}</span></div>`}).join("")}<div class="rbx"><span>0</span><span>${fmt(max/2)}</span><span>${fmt(max)}</span></div></div>`}
const pf=n=>Number.isInteger(n)?fmt(n):Number(n).toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2});
const yn=v=>`<span class="yn2 ${v=="sì"?"y":v=="no"?"n":v=="extra"?"x":"u"}" data-tip="${{sì:"Sì",no:"No",extra:"Sì, ma a pagamento a parte","n.d.":"Non trovato nelle fonti"}[v]||esc(v)}">${v=="sì"?"✓":v=="no"?"—":v=="extra"?"+€":"?"}</span>`;
function priceChart(){const C=MK.comp.filter(c=>!c.sq&&c.ep!=null),mx=55,row=cur=>{const L=C.filter(c=>c.cur==cur).sort((a,b)=>a.ep-b.ep);return`<div class="pcr"><span class="pcu">${cur=="€"?"in euro":"in dollari"}</span><div class="pct">${[0,10,20,30,40,50].map(v=>`<i class="g" style="left:${100*v/mx}%"><small>${v}</small></i>`).join("")}${L.filter(c=>c.ep2).map(c=>`<span class="prg" style="left:${100*c.ep/mx}%;width:${100*(c.ep2-c.ep)/mx}%"></span>`).join("")}${L.map((c,i)=>`<div class="pd" style="left:${100*c.ep/mx}%;--i:${i}" data-tip="${esc(c.n)}: ${esc(c.p)}"><b></b><label class="lv${i%3}">${esc(c.n.split(" ")[0]=="ABC"?"Trainerize":c.n)} <small>${cur}${pf(c.ep)}${c.ep2?"–"+pf(c.ep2):""}</small></label></div>`).join("")}</div></div>`};return`<div class="pc">${row("€")}${row("$")}</div><p class="xs mu" style="margin:6px 0 0">Prezzo d’ingresso a pagamento al mese, come pubblicato. Trainerize e TrueCoach: fatturazione annuale; Everfit: fatturazione mensile; App Palestre: modulo Personal Training, IVA esclusa (il gestionale è gratis fino a 20 clienti). Non converto i dollari in euro per non introdurre un cambio non verificato. MetaDieta, Dietosystem e Winfood non pubblicano il prezzo.</p>`}
const MSEC=[["sum","In 30 secondi"],["dem","Domanda"],["pros","Professionisti"],["comp","Concorrenti"],["size","Dimensione"],["law","Regole"],["concl","Conclusioni"],["src","Fonti"]];
let MQ="";// filtro di affidabilità nelle fonti
function vMkt(){const nC=MK.facts.filter(f=>f.q=="C").length,S=MK.size,lo=S.pros.reduce((a,p)=>a+p.lo,0),hi=S.pros.reduce((a,p)=>a+p.hi,0);
 return hdr("Analisi di mercato",`Ricerca desk su ${Object.keys(MK.src).length} fonti, aggiornata al ${day(new Date(MK.updated).getTime())}. La lettera accanto a ogni dato dice quanto è affidabile: A primaria, B secondaria, C da verificare.`,`<button class="btn g sm" onclick="window.print()">Stampa o salva PDF</button>`)+`
 <div class="rp"><nav class="toc" aria-label="Indice del report">${MSEC.map(([k,n],i)=>`<a href="#mkt" data-to="m_${k}" onclick="event.preventDefault();mGo('${k}')"><span>${String(i+1).padStart(2,"0")}</span>${n}</a>`).join("")}<div class="tocq"><div class="xs mu b">Affidabilità</div><div>${qb("A")} primaria</div><div>${qb("B")} secondaria</div><div>${qb("C")} da verificare <b>${nC}</b></div></div></nav>
 <div class="rpb">
 <section id="m_sum" class="rs1"><div class="ey">01 · In 30 secondi</div><h2 class="rh">Un mercato che cresce, professionisti frammentati, un vantaggio che nasce dalla legge</h2>
  <div class="big4">
   <div class="bg"><small>Fitness in Europa, ricavi 2025</small><b>${num(39.1)}<span class="u"> mld €</span></b><em class="up">+9,1% in un anno</em>${sc("eu_rev")}</div>
   <div class="bg"><small>Iscritti alle palestre in Italia, 2025</small><b>${num(5.9)}<span class="u"> mln</span></b><em>+11% dal 2017, Spagna +37%</em>${sc("it_mem")}</div>
   <div class="bg"><small>Italiani che hanno smesso uno sport</small><b>${num(25.4,"%")}</b><em>il problema che risolvi: l’aderenza</em>${sc("it_drop")}</div>
   <div class="bg"><small>Personal trainer in Italia (stima)</small><b>70–120<span class="u"> mila</span></b><em class="wn">non esiste un albo: ordine di grandezza</em>${sc("pt_n")}</div>
  </div>
  <div class="tk"><b>Cosa significa per Gino Fit Pro</b><ol>${MK.concl.slice(0,5).map(c=>`<li>${esc(c.t)}</li>`).join("")}</ol><button class="link" onclick="mGo('concl')">Leggi le conclusioni →</button></div>
 </section>
 <section id="m_dem" class="rs1"><div class="ey">02 · Domanda</div><h2 class="rh">Più persone si muovono, ma molti mollano</h2>
  <div class="grid g3">
   <div class="card ch2"><h3>Chi fa sport in Italia</h3><div class="dw">${donut([[37.5,"var(--ok)"],[29.7,"var(--am)"],[32.8,"var(--trk)"]],"Pratica sport 37,5%, solo attività fisica 29,7%, sedentari 32,8%")}<div class="dl"><b>37,5%</b><span>pratica sport (oltre 21,5 mln)</span></div></div><div class="leg"><span><i style="background:var(--ok)"></i>Pratica sport · 37,5%</span><span><i style="background:var(--am)"></i>Solo attività fisica · 29,7%</span><span><i style="background:var(--trk)"></i>Sedentari · 32,8%</span></div>${sc("it_sport")} ${sc("it_sed")}</div>
   <div class="card ch2"><h3>Iscritti in crescita, ma l’Italia rallenta</h3><p class="sub">Crescita degli iscritti alle palestre, 2017-2025</p>${gbar([["Italia",11,"var(--ac)","5,3 → 5,9 mln"],["Spagna",37,"var(--nv)",""]],40,"%")}<p class="xs mu" style="margin:10px 0 6px">In Europa gli iscritti sono 75,5 mln (+5,8% nel 2025).</p>${sc("it_mem")}</div>
   <div class="card ch2"><h3>Le app entrano in palestra</h3><p class="sub">Chi gestisce prenotazioni e abbonamenti via app</p>${slope(18,33,"2023","2025","var(--bl)")}${sc("it_app")}</div>
  </div>
  <div class="card tr2" style="margin-top:14px"><h3>Trend da cavalcare</h3><div class="tags">${["Forza","Functional training","Pilates e mind-body","Longevità","Mobilità e recupero"].map(t=>`<span>${t}</span>`).join("")}</div><p class="sm mu" style="margin:10px 0 6px">Il 46,8% degli over 65 è sedentario: un pubblico che cresce e che ha bisogno di essere seguito.</p>${sc("it_trend")} ${sc("it_inact")}</div>
 </section>
 <section id="m_pros" class="rs1"><div class="ey">03 · Professionisti</div><h2 class="rh">Chi compra Gino Fit Pro, e quanti sono</h2>
  <div class="grid g3"><div class="card span2"><h3>Quanti sono in Italia</h3><p class="sub">La barra mostra l’intervallo tra le stime: più è lunga, più il dato è incerto.</p>${rangeBars(S.pros,130000)}</div>
  <div class="card"><h3>Cosa li accomuna</h3><ul class="ck2"><li><b>Tanti piccoli acquirenti.</b> Circa 8.000 palestre, in gran parte indipendenti ${qb("C")}</li><li><b>Prezzo di una seduta</b> tra 40 e 80 € ${qb("C")}</li><li><b>Solo medici, biologi nutrizionisti e dietisti</b> possono fare diete personalizzate ${qb("A")}</li></ul><button class="link" onclick="go('road')">Verifica i dati C nella roadmap →</button></div></div>
 </section>
 <section id="m_comp" class="rs1"><div class="ey">04 · Concorrenti</div><h2 class="rh">Il primo rivale è Excel più WhatsApp</h2>
  <div class="card"><h3>Prezzi d’ingresso a confronto</h3>${priceChart()}</div>
  <div class="card" style="margin-top:14px"><div class="row"><h3 class="sp">Chi fa cosa</h3><span class="xs mu">✓ sì · — no · +€ a pagamento a parte · ? non trovato nelle fonti</span></div><div class="tw"><table class="t mx"><thead><tr><th>Soluzione</th><th>Per chi</th><th>Allenamento</th><th>Nutrizione</th><th>Gratis</th><th>Prezzo</th><th>App in italiano</th><th>Fonti</th></tr></thead><tbody>
   <tr class="me"><td><b>Gino Fit Pro</b><div class="xs mu">la tua proposta</div></td><td>PT e nutrizionisti in squadra</td><td>${yn("sì")}</td><td>${yn("sì")}</td><td class="sm">pilota</td><td class="sm">da validare</td><td>${yn("sì")}</td><td class="xs mu">conversione dei piani inclusa</td></tr>
   ${MK.comp.map(c=>`<tr${c.sq?' class="sq"':""}><td><b>${esc(c.n)}</b><div class="xs mu">${esc(c.k)}</div></td><td class="sm">${esc(c.t)}</td><td>${yn(c.tr)}</td><td>${yn(c.nu)}</td><td class="sm">${esc(c.fr)}</td><td class="sm"><details><summary>${c.ep==null?"su preventivo":c.ep===0?"0 €":(c.cur=="$"?"$":"")+pf(c.ep)+(c.cur=="€"?" €":"")+(c.ep2?"–"+pf(c.ep2):"")}</summary><div class="xs">${esc(c.p)}</div>${c.x?`<div class="xs mu">${esc(c.x)}</div>`:""}</details></td><td class="sm">${esc(c.it)}</td><td>${c.s.length?`<div class="smin">${c.s.map((id,i)=>{const x=MK.src[id];return x?(x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer" data-tip="${esc(x.t)} (${esc(x.d)})">${i+1}</a>`:`<a tabindex="0" data-tip="${esc(x.t)} (${esc(x.d)})">${i+1}</a>`):""}).join("")}${c.q=="A"?`<span class="ufc" data-tip="Prezzi dalla pagina ufficiale">ufficiale</span>`:""}</div>`:`<span class="xs mu">da misurare</span>`}</td></tr>`).join("")}</tbody></table></div></div>
 </section>
 <section id="m_size" class="rs1"><div class="ey">05 · Dimensione</div><h2 class="rh">Quanto vale il mercato in teoria, e cosa serve per stringere la stima</h2>
  <div class="tam">
   <div class="tl1"><small>TAM teorico · tutti i professionisti al prezzo d’ingresso dei concorrenti × 12 mesi</small><b>${eur(lo*S.price.lo*12)} – ${eur(hi*S.price.hi*12)}</b><div class="tlb"><i></i></div><em>${fmt(lo)}–${fmt(hi)} professionisti × ${eur(S.price.lo)}–${eur(S.price.hi)} al mese</em></div>
   <div class="tl2"><small>SAM · chi segue clienti in modo continuativo e userebbe un’app</small><b>da misurare</b><em>dalle interviste e dal questionario a prezzi fissi</em><button class="link" onclick="go('iv')">Interviste →</button></div>
   <div class="tl3"><small>SOM · la quota che raggiungi con i tuoi canali</small><b>da decidere</b><em>dipende da canali e budget: lo calcoli in Numeri</em><button class="link" onclick="go('num')">Numeri →</button></div>
  </div>
  <p class="xs mu" style="margin-top:8px">${esc(S.note)}</p>
 </section>
 <section id="m_law" class="rs1"><div class="ey">06 · Regole</div><h2 class="rh">Due regole che diventano un vantaggio</h2>
  <div class="grid g2"><div class="card lw"><span class="lwi">⚖️</span><h3>Le diete personalizzate solo a professionisti abilitati</h3><p class="sm">${esc(F("law_diet").v)}.</p><p class="sm mu">${esc(F("law_diet").n||"")}</p>${srcs(F("law_diet").s)}</div>
  <div class="card lw"><span class="lwi">🔒</span><h3>I dati sulla salute sono una categoria particolare</h3><p class="sm">${esc(F("law_gdpr").v)}.</p><p class="sm mu">Server in UE, consenso di ogni cliente e dati separati per professionista sono già nel prodotto. Informativa e termini vanno fatti rivedere da un professionista prima del lancio.</p>${srcs(F("law_gdpr").s)}</div></div>
 </section>
 <section id="m_concl" class="rs1"><div class="ey">07 · Conclusioni</div><h2 class="rh">${["Zero","Una","Due","Tre","Quattro","Cinque","Sei","Sette","Otto","Nove"][MK.concl.length]||MK.concl.length} conclusioni da confermare con le interviste</h2>
  <div class="cl">${MK.concl.map((c,i)=>`<div class="card cli"><span class="cln">${i+1}</span><div><h3>${esc(c.t)}</h3><p class="sm">${esc(c.b)}</p><div class="row" style="gap:6px">${c.f.map(id=>sc(id)).join("")}</div>${c.c?srcs(c.c):""}</div></div>`).join("")}</div>
 </section>
 <section id="m_src" class="rs1"><div class="ey">08 · Fonti</div><h2 class="rh">Tutti i dati, con la loro fonte</h2><p class="sm mu" style="margin:-8px 0 14px">Puoi cambiare valore e affidabilità di un dato, aggiungerne di nuovi e collegare nuovi studi. Ogni modifica chiede una fonte e resta nello storico. Per alzare un dato ad A serve una fonte con il link.</p>
  <div class="row" style="margin-bottom:10px"><button class="btn sm" onclick="factAdd()">+ Aggiungi un dato</button><button class="btn g sm" onclick="srcAdd()">+ Aggiungi una fonte o uno studio</button><span class="sp"></span><div class="chips">${[["","Tutti"],["A","Solo A"],["B","Solo B"],["C","Da verificare (C)"]].map(([k,n])=>`<button class="chip ${MQ==k?"on":""}" onclick="MQ='${k}';route();setTimeout(()=>mGo('src'),30)">${n}</button>`).join("")}</div></div>
  <div class="card"><div class="tw"><table class="t"><thead><tr><th></th><th>Dato</th><th>Valore</th><th>Fonti</th><th></th></tr></thead><tbody>${MK.facts.filter(f=>!MQ||f.q==MQ).map(f=>`<tr><td>${qb(f.q)}</td><td class="sm"><b>${esc(f.l)}</b><div class="xs mu">${esc(f.a)}${f.mine?` · <span class="tagm">aggiunto da te</span>`:f.mod?` · <span class="tagm">modificato da te</span>`:""}</div></td><td class="sm">${esc(f.v)}${f.n?`<div class="xs mu">${esc(f.n)}</div>`:""}</td><td>${srcs(f.s)}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn g sm" onclick="factEdit('${esc(f.id)}')">Modifica</button>${f.mod||f.mine?`<button class="btn g sm" onclick="factReset('${esc(f.id)}')" data-tip="${f.mine?"Togli questo dato":"Torna al dato originale"}">${f.mine?"Togli":"↺"}</button>`:""}</div></td></tr>`).join("")}</tbody></table></div></div>
  ${(()=>{const L=(kv("mkt").log||[]).slice().reverse();return L.length?`<details class="card" style="margin-top:14px"><summary class="b">Storico delle modifiche (${L.length})</summary>${L.slice(0,40).map(x=>`<div class="row sm" style="border-top:1px solid var(--bd);padding:8px 0"><span class="xs mu" style="width:110px">${day(x.at)}</span><b class="sp">${esc(x.l)}</b>${x.from?qb(x.from):""}${x.to&&x.to.length==1?` → ${qb(x.to)}`:` <span class="xs mu">${esc(x.to)}</span>`}<span class="xs mu" style="flex-basis:100%;padding-left:120px">${esc(x.why)}</span></div>`).join("")}</details>`:""})()}
 </section>
 </div></div>`}
function mGo(k){const e=$("m_"+k);if(e)e.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"})}
// evidenzia la voce dell'indice della sezione visibile
let mObs=null;function mSpy(){if(mObs)mObs.disconnect();const L=[...document.querySelectorAll(".rs1")];if(!L.length||!("IntersectionObserver" in window))return;
 mObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){document.querySelectorAll(".toc a").forEach(a=>a.classList.toggle("on",a.dataset.to==e.target.id));e.target.classList.add("seen")}},{rootMargin:"-30% 0px -60% 0px"});L.forEach(s=>mObs.observe(s));
 const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add("seen");io.unobserve(e.target)}},{threshold:.15});L.forEach(s=>io.observe(s))}

// ---------- NUMERI (unit economics, formule del corso)
const UEF=[
 ["pop","Popolazione target (professionisti)","num","Dalla sezione Mercato › Dimensione, oppure il tuo segmento (es. PT online in Lombardia)"],
 ["aw","Awareness: quota che ti conoscerà (%)","pct","Quanti del target sapranno che esisti, coi canali che userai"],
 ["cov","Copertura distributiva (%)","pct","Quanti possono davvero comprarti (online, in italiano…)"],
 ["sure","Risposte “comprerei sicuramente” (%)","pct","Dal sondaggio fatto a prezzo fisso, non dalla lista d’attesa"],
 ["prob","Risposte “probabilmente comprerei” (%)","pct",""],
 ["ws","Peso dei “sicuramente” (%)","pct","Il corso usa 80%"],
 ["wp","Peso dei “probabilmente” (%)","pct","Il corso usa 30%"],
 ["price","Prezzo mensile (€)","eur","Quello che testi nel pilota"],
 ["mar","Margine sul prezzo (%)","pct","Prezzo meno costi variabili (server, pagamenti, conversione dei piani)"],
 ["ret","Retention mensile (%)","pct","Quota di professionisti che resta da un mese all’altro: la misura il pilota"],
 ["disc","Tasso di sconto mensile (%)","pct","Il costo del denaro nel tempo, su base mensile"],
 ["cpc","Costo per contatto (€)","eur","Quanto spendi per raggiungere un professionista (annunci, eventi, tempo)"]];
function vNum(){const U=kv("ue"),dflt={ws:80,wp:30};
 return hdr("Numeri","Unit economics con le formule del corso. Si calcola solo con i dati che inserisci tu: nessun numero inventato.",`${conc("trial")} ${conc("cltv")}`)+`
 <div class="grid g2"><div class="card"><h3>Ipotesi di calcolo</h3><p class="sub">Lascia vuoto quello che non sai: il risultato che ne dipende resta “—”.</p>${UEF.map(([k,l,t,h])=>`<label class="l" for="ue_${k}">${l}</label><input class="f" id="ue_${k}" inputmode="decimal" value="${esc(U[k]??dflt[k]??"")}" oninput="ueSet('${k}',this.value)">${h?`<div class="xs mu" style="margin-top:3px">${esc(h)}</div>`:""}`).join("")}</div>
 <div><div class="card"><h3>Domanda attesa</h3><div id="ueo1"></div><div class="fx">trial corretto = sicuri × peso + probabili × peso\ntake rate = trial corretto × awareness × copertura\nclienti = take rate × popolazione target</div></div>
 <div class="card" style="margin-top:14px"><h3>Valore e costo del cliente</h3><div id="ueo2"></div><div class="fx">margine mensile = prezzo × margine %\nCLTV = margine × retention / (1 + sconto − retention)\nCAC = costo per contatto / take rate\npayback = CAC / margine mensile</div><p class="xs mu" style="margin-top:8px">La CLTV usa la formula della lezione 01 di Pini, su base mensile. Il CAC usa la formula del corso: costo per contatto diviso take rate.</p></div></div></div>`}
function ueSet(k,v){kv("ue")[k]=v.replace(",",".").slice(0,20);kvSave("ue");numCalc()}
function numCalc(){const U=kv("ue"),n=k=>{const v=U[k]??({ws:80,wp:30}[k]);const x=parseFloat(v);return isNaN(x)?null:x},p=k=>n(k)==null?null:n(k)/100;
 const tr=p("sure")!=null&&p("prob")!=null?p("sure")*p("ws")+p("prob")*p("wp"):null,take=tr!=null&&p("aw")!=null&&p("cov")!=null?tr*p("aw")*p("cov"):null,cl=take!=null&&n("pop")!=null?take*n("pop"):null;
 const mm=n("price")!=null&&p("mar")!=null?n("price")*p("mar"):null,ret=p("ret"),dis=p("disc"),cltv=mm!=null&&ret!=null&&dis!=null&&1+dis-ret>0?mm*ret/(1+dis-ret):null,cac=n("cpc")!=null&&take?n("cpc")/take:null,ratio=cltv&&cac?cltv/cac:null,pb=cac&&mm?cac/mm:null,mrr=cl!=null&&n("price")!=null?cl*n("price"):null;
 const o=(l,v,h)=>`<div class="out"><span>${l}${h?`<div class="xs mu">${h}</div>`:""}</span><b>${v}</b></div>`;
 if($("ueo1"))$("ueo1").innerHTML=o("Trial rate corretto",pct(tr))+o("Take rate",pct(take))+o("Clienti al primo acquisto",cl==null?"—":fmt(Math.round(cl)))+o("Ricavi mensili se restano tutti",eur(mrr),"tetto massimo, prima della retention");
 if($("ueo2"))$("ueo2").innerHTML=o("Margine mensile per cliente",eur(mm))+o("CLTV",eur(cltv))+o("CAC",eur(cac))+o("CLTV / CAC",ratio==null?"—":ratio.toLocaleString("it-IT",{maximumFractionDigits:2})+"×",ratio==null?"":ratio>=1?"ogni cliente vale più di quanto costa acquisirlo":"acquisire un cliente costa più di quanto rende")+o("Payback",pb==null?"—":fmt(pb)+" mesi","mesi di margine per ripagare il CAC")}

// ---------- RIPASSO MASTER
/* ---------- RIPASSO MASTER: lezioni, concetti in uso, glossario (dati in hq-study.js) ---------- */
const GLK=(()=>{const m=new Map();GLO.forEach(g=>g[0].split(" / ").forEach(k=>m.set(k.trim(),g)));return m})();
const GLRE=new RegExp("(^|[^\\wÀ-ÿ])("+[...GLK.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\wÀ-ÿ])","g");
// testo con le sigle spiegate al passaggio del mouse (o al tocco)
const gx=t=>esc(t).replace(GLRE,(m,a,k)=>{const g=GLK.get(k);return g?`${a}<abbr class="gl" tabindex="0" title="${esc(g[1]+" — "+g[2])}">${k}</abbr>`:m});
const PRI={3:["La usi in HQ","hq3"],2:["Ti serve per crescere","hq2"],1:["Cultura manageriale","hq1"]};
let SQ={c:"all",p:0,q:"",g:""};const SDONE=(()=>{try{return new Set(JSON.parse(localStorage.getItem("hq_rip")||"[]"))}catch(e){return new Set()}})();
function sDone(id){SDONE.has(id)?SDONE.delete(id):SDONE.add(id);try{localStorage.setItem("hq_rip",JSON.stringify([...SDONE]))}catch(e){}const b=$("lb_"+id);if(b){b.classList.toggle("on",SDONE.has(id));b.textContent=SDONE.has(id)?"✓ Ripassata":"Segna come ripassata"}const n=$("rip_n");if(n)n.textContent=LES.filter(l=>SDONE.has(l.id)).length}
function vStudy(arg){const isC=CONC.some(c=>c.id==arg),isL=LES.some(l=>l.id==arg),tab=arg=="g"?"g":isC||arg=="c"?"c":"l";
 if(isL){SQ.c="all";SQ.p=0;SQ.q=""}
 const T=[["l","Lezioni",LES.length],["c","Concetti che usi",CONC.length],["g","Glossario delle sigle",GLO.length]];
 const head=hdr("Ripasso master",`Tutte le lezioni del Polimi GSOM, in ordine di quanto le usi. Le sigle sottolineate si spiegano da sole: passaci sopra o toccale.`,
  `<span class="pill">Ripassate <b id="rip_n">${LES.filter(l=>SDONE.has(l.id)).length}</b>/${LES.length}</span>`);
 const tabs=`<div class="tabs" role="tablist">${T.map(([k,n,c])=>`<button class="tab ${tab==k?"on":""}" role="tab" aria-selected="${tab==k}" onclick="go('study/${k}')">${n} <span class="mu">${c}</span></button>`).join("")}</div>`;
 const body=tab=="g"?stGlo():tab=="c"?stConc(arg):stLes(arg);
 if(arg&&arg!="g"&&arg!="c"&&arg!="l")setTimeout(()=>{const e=$((isC?"c_":"l_")+arg);if(e){e.scrollIntoView({behavior:"smooth",block:"center"});if(e.tagName=="DETAILS")e.open=true}},80);
 return head+tabs+body}
function stLes(arg){const C=CRS.filter(c=>SQ.c=="all"||SQ.c==c[0]);
 const flt=`<div class="card stf"><div class="chips">${[["all","Tutti i corsi"],...CRS.map(c=>[c[0],c[1]])].map(([k,n])=>`<button class="chip ${SQ.c==k?"on":""}" onclick="SQ.c='${k}';route.last=null;$('v').innerHTML=vStudy('l')">${esc(n)}</button>`).join("")}</div>
 <div class="row" style="margin-top:10px;gap:10px;flex-wrap:wrap"><input class="f sp" id="sq" placeholder="Cerca un concetto, un docente, una sigla…" value="${esc(SQ.q)}" oninput="SQ.q=this.value;stLesList()" style="flex:1;min-width:220px">
 <div class="chips">${[[0,"Tutte"],[3,"Solo quelle che usi"],[2,"Usate o utili"]].map(([k,n])=>`<button class="chip ${SQ.p==k?"on":""}" onclick="SQ.p=${k};route.last=null;$('v').innerHTML=vStudy('l')">${n}</button>`).join("")}</div></div></div>`;
 return flt+`<div id="slist">${stLesHtml(C,arg)}</div>`}
function stLesList(){const C=CRS.filter(c=>SQ.c=="all"||SQ.c==c[0]);$("slist").innerHTML=stLesHtml(C)}
function stLesHtml(C,arg){const q=SQ.q.trim().toLowerCase(),hit=l=>!q||[l.t,l.doc,l.s,l.ch,l.w,...l.k,...l.f].join(" ").toLowerCase().includes(q);
 const out=C.map(c=>{const L=LES.filter(l=>l.c==c[0]&&l.p>=SQ.p&&hit(l)).sort((a,b)=>b.p-a.p);if(!L.length)return"";
  return `<section class="stc"><div class="sth"><h2>${esc(c[1])}</h2><p class="mu">${esc(c[2])} · ${gx(c[3])}</p></div>${L.map(l=>stCard(l,arg==l.id)).join("")}</section>`}).join("");
 return out||`<div class="empty">Nessuna lezione trovata${q?` per “${esc(SQ.q)}”`:""}. Prova con un’altra parola o guarda il glossario.</div>`}
function stCard(l,open){const P=PRI[l.p],dn=SDONE.has(l.id),CC=l.cc.map(id=>CONC.find(c=>c.id==id)).filter(Boolean);
 return `<details class="card stl" id="l_${l.id}" ${open?"open":""}><summary><span class="row" style="gap:8px;flex-wrap:wrap"><span class="pill ${P[1]}">${P[0]}</span>${dn?`<span class="pill hqd">✓ ripassata</span>`:""}</span>
 <h3>${esc(l.t)}</h3><span class="xs mu">${esc(l.doc)}</span><p>${gx(l.s)}</p></summary>
 <div class="stb"><div><h4>Concetti chiave</h4><ul>${l.k.map(k=>`<li>${gx(k)}</li>`).join("")}</ul></div>
 <div><div class="chic"><b>✦ La chicca</b><p>${gx(l.ch)}</p></div><div class="use"><b>Dove la usi:</b> ${gx(l.w)}</div>
 ${CC.length?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${CC.map(c=>`<button class="link" onclick="go('study/${c.id}')">📘 ${esc(c.t)}</button>`).join("")}</div>`:""}</div></div>
 <div class="stft"><span class="xs mu">📄 ${l.f.map(esc).join(" · ")}</span><button class="btn sm ${dn?"g on":"g"}" id="lb_${l.id}" onclick="sDone('${l.id}')">${dn?"✓ Ripassata":"Segna come ripassata"}</button></div></details>`}
function stConc(arg){return `<p class="mu" style="margin:0 0 12px">Sono i concetti già dentro la cabina di regia: il riquadro grigio dice in quale sezione. Da ogni concetto apri la lezione da cui viene.</p><div class="conc">${CONC.map(c=>{const L=LES.filter(l=>l.cc.includes(c.id));return `<div class="card" id="c_${c.id}" style="${arg==c.id?"border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 25%,transparent)":""}"><div class="row"><span class="pill">${esc(c.k)}</span></div><h3 style="margin-top:8px">${gx(c.t)}</h3><p>${gx(c.b)}</p><div class="use"><b>Dove lo usi qui:</b> ${gx(c.u)}</div>
 <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${L.map(l=>`<button class="link" onclick="go('study/${l.id}')">🎓 ${esc(l.t)}</button>`).join("")}</div><div class="xs mu" style="margin-top:6px">📄 ${esc(MAT[c.m]||"")}</div></div>`}).join("")}</div>`}
function stGlo(){return `<div class="card stf"><input class="f sp" id="gq" placeholder="Cerca una sigla o una parola (es. CAC, churn, tiroide)…" value="${esc(SQ.g)}" oninput="SQ.g=this.value;$('glist').innerHTML=stGloHtml()" style="width:100%"><p class="xs mu" style="margin:8px 0 0">Ogni sigla usata nella cabina di regia, nell’app e nella cartella nutrizionale, con dove la trovi.</p></div><div id="glist">${stGloHtml()}</div>`}
function stGloHtml(){const q=SQ.g.trim().toLowerCase(),G=GLO.filter(g=>!q||g.join(" ").toLowerCase().includes(q)).sort((a,b)=>a[0].localeCompare(b[0],"it"));if(!G.length)return`<div class="empty">Nessuna sigla trovata per “${esc(SQ.g)}”.</div>`;
 const by={};G.forEach(g=>{const L=g[0][0].toUpperCase();(by[L]=by[L]||[]).push(g)});
 return Object.entries(by).map(([L,a])=>`<section class="glg"><h2>${L}</h2><div class="gll">${a.map(g=>`<div class="gli"><b>${esc(g[0])}</b><span><i>${esc(g[1])}</i>${esc(g[2])}<small>📍 ${esc(g[3])}</small></span></div>`).join("")}</div></section>`).join("")}
boot();
