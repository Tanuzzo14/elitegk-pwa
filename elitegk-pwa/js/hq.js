"use strict";
// Zeno HQ: cabina di regia dell'amministratore. Dati da /api/hq (solo admin) e /api/hq/market.
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n==null||isNaN(n)?"—":Number(n).toLocaleString("it-IT",{maximumFractionDigits:n<10?2:0});
const eur=n=>n==null||isNaN(n)?"—":Number(n).toLocaleString("it-IT",{style:"currency",currency:"EUR",maximumFractionDigits:n<100?2:0});
const pct=n=>n==null||isNaN(n)?"—":(n*100).toLocaleString("it-IT",{maximumFractionDigits:1})+"%";
const day=t=>t?new Date(t).toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric"}):"—";
const ago=t=>{if(!t)return"mai";const d=(Date.now()-t)/864e5;return d<1/24?"adesso":d<1?Math.round(d*24)+" h fa":d<30?Math.round(d)+" g fa":day(t)};
let D=null,MK=null,LV=null,MT="facts";
async function api(p,m="GET",b){const r=await fetch("/api/"+p,{method:m,credentials:"same-origin",headers:b?{"content-type":"application/json"}:{},body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw Object.assign(new Error(j.e||"Errore "+r.status),{status:r.status});return j}
function toast(t,err){const d=document.createElement("div");d.className="toast"+(err?" err":"");d.textContent=t;d.setAttribute("role","status");document.body.appendChild(d);setTimeout(()=>d.remove(),err?4200:2200)}
async function busy(btn,fn){if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent="…"}try{return await fn()}catch(e){toast(e.message||"Non è andata",1)}finally{if(btn){btn.disabled=false;btn.textContent=btn.dataset.t}}}

// ---------- icone
const IC={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',pros:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.9.7 3.1 2.6 3.5 5.4"/>',leads:'<path d="M4 4h16l-6 8v6l-4 2v-8z"/>',iv:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',hyp:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',mkt:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',num:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',study:'<path d="M3 6l9-3 9 3-9 3z"/><path d="M7 8v5c0 1.5 2.2 3 5 3s5-1.5 5-3V8M21 6v6"/>'};
const ico=(k,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const SECS=[["home","Plancia"],["pros","Professionisti"],["leads","Lead e sondaggio"],["iv","Interviste"],["hyp","Ipotesi"],["mkt","Mercato"],["num","Numeri"],["study","Ripasso master"]];

// ---------- dati salvati (documenti chiave-valore)
const KVD={hyp:()=>({h:HYP0.map(h=>({...h,st:"t",n:""}))}),leads:()=>({}),ue:()=>({}),goal:()=>({iv:12}),notes:()=>([]),todo:()=>({dis:[],my:[]})};
const kv=k=>{if(!D.kv[k])D.kv[k]={v:KVD[k](),u:0};return D.kv[k].v};
const kvT={};
function kvSave(k,now){clearTimeout(kvT[k]);const go=()=>api("hq/kv","POST",{k,v:kv(k)}).then(()=>{D.kv[k].u=Date.now()}).catch(e=>toast(e.message,1));if(now)return go();kvT[k]=setTimeout(go,700)}

// ---------- avvio
async function boot(){
 let me=null;try{me=await api("me")}catch(e){}
 if(!me||!me.user||!me.user.admin)return vLogin(me&&me.user);
 try{[D,MK]=await Promise.all([api("hq"),api("hq/market")])}catch(e){$("root").innerHTML=`<div class="login"><div class="card"><h3>Non riesco a caricare i dati</h3><p class="mu sm">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Riprova</button></div></div>`;return}
 shell();route();
 const dr=draftGet();if(dr&&dr.iv&&dr.iv.st=="live"&&!LV)setTimeout(()=>{if(confirm("C’è un’intervista non chiusa con "+(dr.iv.name||"senza nome")+". La riprendo?"))liveOpen(dr.iv,dr.id)},300);
}
function vLogin(u){$("root").innerHTML=`<div class="login"><div class="brand" style="color:var(--tx);padding:0 0 18px"><i>Z</i><div>Zeno HQ<small>Cabina di regia</small></div></div><div class="card">${u?`<h3>Accesso riservato</h3><p class="mu sm">Sei entrato come @${esc(u.username)}: questa pagina è solo per l’amministratore.</p><a class="btn g" href="/">Torna all’app</a>`:`<h3>Accedi</h3><p class="sub">Solo l’amministratore di Zeno Fit.</p><form id="lf"><label class="l" for="lu">Utente</label><input class="f" id="lu" autocomplete="username" required><label class="l" for="lp">Password</label><input class="f" id="lp" type="password" autocomplete="current-password" required><p id="le" class="sm" style="color:var(--ko);min-height:18px"></p><button class="btn" style="width:100%">Entra</button></form>`}</div></div>`;
 const f=$("lf");if(f)f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");await busy(b,async()=>{try{await api("login","POST",{u:$("lu").value.trim(),p:$("lp").value});location.reload()}catch(x){$("le").textContent=x.message}})}}
function shell(){const ivN=D.iv.length,wlN=D.wl.length;
 $("root").innerHTML=`<div class="app"><nav class="side" aria-label="Sezioni"><div class="brand"><i>Z</i><div>Zeno HQ<small>Cabina di regia</small></div></div>${SECS.map(([k,n])=>`<button class="nav" data-s="${k}" onclick="go('${k}')">${ico(k)}<span>${n}</span>${k=="leads"&&wlN?`<span class="ct">${wlN}</span>`:k=="iv"&&ivN?`<span class="ct">${ivN}</span>`:k=="pros"?`<span class="ct">${D.pros.length}</span>`:""}</button>`).join("")}<div class="foot">@${esc(D.me)} · <a href="/">App</a> · <a href="/pro" target="_blank" rel="noopener">Landing</a><br>Dati di mercato aggiornati al ${day(new Date(MK.updated).getTime())}</div></nav><main class="main" id="v" tabindex="-1"></main></div>`}
function go(s){location.hash=s}
function route(){const h=(location.hash||"#home").slice(1),[s,arg]=h.split("/");const sec=SECS.some(x=>x[0]==s)?s:"home";
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("on",b.dataset.s==sec));
 const V={home:vHome,pros:vPros,leads:vLeads,iv:vIv,hyp:vHyp,mkt:vMkt,num:vNum,study:vStudy}[sec];$("v").innerHTML=V(arg);window.scrollTo(0,0);if(sec=="num")numCalc()}
addEventListener("hashchange",route);
const hdr=(t,p,r="")=>`<div class="top"><div><div class="ey">Zeno Fit Pro · crescita</div><h1>${t}</h1>${p?`<p>${p}</p>`:""}</div><div class="row">${r}</div></div>`;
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

// ---------- PLANCIA
function vHome(){const goal=kv("goal").iv||12,done=ivDone().length,HY=kv("hyp").h,okH=HY.filter(h=>h.st=="y").length,noH=HY.filter(h=>h.st=="n").length,actP=D.pros.filter(p=>p.cl).length,wl7=D.wl.filter(w=>Date.now()-w.created<7*864e5).length,A=actions();
 const cnt={};for(const w of D.wl){const s=leadSt(w);cnt[s]=(cnt[s]||0)+1}const mx=Math.max(1,...Object.values(cnt));
 const my=kv("todo").my||[],notes=kv("notes");
 return hdr("Plancia","Cosa sta succedendo e cosa fare adesso, con il perché.")+`
 <div class="grid g5">
  <div class="card kpi"><div class="ey">Lead</div><b>${D.wl.length}</b><small>+${wl7} negli ultimi 7 giorni</small></div>
  <div class="card kpi"><div class="ey">Interviste</div><b>${done}<span class="mu" style="font-size:16px"> / ${goal}</span></b><small>obiettivo modificabile <button class="link" onclick="goalSet()">cambia</button></small><div class="bar"><i style="width:${Math.min(100,100*done/goal)}%"></i></div></div>
  <div class="card kpi"><div class="ey">Ipotesi decise</div><b>${okH+noH}<span class="mu" style="font-size:16px"> / ${HY.length}</span></b><small>${okH} confermate · ${noH} smentite</small></div>
  <div class="card kpi"><div class="ey">Professionisti attivi</div><b>${actP}<span class="mu" style="font-size:16px"> / ${D.pros.length}</span></b><small>con almeno un cliente collegato</small></div>
  <div class="card kpi"><div class="ey">Clienti seguiti</div><b>${D.links}</b><small>${D.users.n} account totali · +${D.users.n30||0} in 30 g</small></div>
 </div>
 <div class="grid g3" style="margin-top:14px">
  <div class="card span2"><h3>Cosa fare adesso</h3><p class="sub">Calcolato dai tuoi dati. Ogni passo ha il perché e il concetto del master da ripassare.</p>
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
function goalSet(){const v=parseInt(prompt("Quante interviste vuoi fare prima di decidere? (es. 12)",kv("goal").iv||12));if(v>0&&v<500){kv("goal").iv=v;kvSave("goal");route()}}
function myAdd(){const t=$("myt").value.trim();if(!t)return;kv("todo").my=[...(kv("todo").my||[]),{t,done:0}];kvSave("todo");route()}
function myTog(i,v){kv("todo").my[i].done=v?1:0;kvSave("todo");route()}
function myDel(i){kv("todo").my.splice(i,1);kvSave("todo");route()}
function noteAdd(){const d=$("nd").value.trim(),w=$("nw").value.trim();if(!d)return toast("Scrivi la decisione",1);D.kv.notes={v:[...kv("notes"),{at:Date.now(),d,w}].slice(-200),u:0};kvSave("notes",1).then(()=>{toast("Decisione salvata");route()})}

// ---------- PROFESSIONISTI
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
function credBox(u,pw){const link=location.origin+"/";return`<div class="card" style="margin-top:14px;border-color:var(--ac)"><h3>Credenziali di @${esc(u)}</h3><p class="sub">La password si vede solo adesso. Mandala in un messaggio separato da nome utente e link, e chiedigli di cambiarla dopo il primo accesso (Impostazioni › Sicurezza dell’account).</p><div class="secret">${esc(pw)}</div><div class="row" style="margin-top:10px"><button class="btn g sm" onclick="navigator.clipboard.writeText('${esc(pw)}').then(()=>toast('Password copiata'))">Copia password</button><button class="btn g sm" onclick="navigator.clipboard.writeText(${esc(JSON.stringify(`Ciao! Il tuo account Zeno Fit Pro è pronto.\nApri ${link} e accedi con l’utente: ${u}\nTi mando la password in un messaggio a parte: cambiala dopo il primo accesso.`))}).then(()=>toast('Messaggio copiato'))">Copia messaggio di benvenuto</button></div></div>`}
async function proCreate(f){const b=f.querySelector("button[type=submit],button:not([type])");await busy(b,async()=>{const r=await api("hq/pro/create","POST",{u:$("pcu").value.trim(),name:$("pcn").value.trim(),roles:rolesOf("pcr")});D=await api("hq");toast("Account creato");shell();route();$("pco").innerHTML=credBox(r.u,r.pw)})}
async function proSet(f){await busy(f.querySelector("button:not([type])"),async()=>{await api("hq/pro/set","POST",{u:$("psu").value.trim(),name:$("psn").value.trim(),roles:rolesOf("psr")});D=await api("hq");toast("Pannello Pro attivato");shell();route()})}
async function proEdit(u){const p=D.pros.find(x=>x.username==u);const r=prompt("Ruoli di "+p.name+": scrivi pt, nu oppure pt,nu",p.roles||"pt");if(r==null)return;const roles=r.split(",").map(s=>s.trim()).filter(s=>s=="pt"||s=="nu");if(!roles.length)return toast("Ruoli non validi: usa pt e/o nu",1);await busy(null,async()=>{await api("hq/pro/set","POST",{u,name:p.name,roles});D=await api("hq");route();toast("Ruoli aggiornati")})}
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
  <div class="card span2"><h3>Elenco</h3>${D.iv.length?`<div class="tw"><table class="t"><thead><tr><th>Persona</th><th>Data</th><th>Stato</th><th>Insight</th><th></th></tr></thead><tbody>${D.iv.map(i=>`<tr><td><span class="pill">${i.role=="nu"?"🥗 NU":"🏋️ PT"}</span> <b>${esc(i.name||"Senza nome")}</b><div class="xs mu">${esc(i.city||"")}</div></td><td class="sm">${day(i.created)}</td><td>${i.st=="done"?`<span class="st st-y">Chiusa</span>`:`<span class="st st-p">In corso</span>`}</td><td class="sm" style="max-width:340px">${esc((i.ins&&i.ins.t)||"—")}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn g sm" onclick="go('iv/${i.id}')">Sintesi</button><button class="btn g sm" onclick="liveOpenId(${i.id})">Riprendi</button></div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Nessuna intervista. Leggi le regole qui a destra e parti dal primo lead disponibile.</div>`}</div>
  <div class="card"><h3>Regole d’oro</h3><p class="sub">Regole pratiche diffuse tra chi fa interviste di scoperta, coerenti con il metodo degli insight del corso.</p><ol style="margin:0;padding-left:18px;font-size:14px">${IVRULES.map(r=>`<li style="margin:6px 0">${esc(r)}</li>`).join("")}</ol><div style="margin-top:10px">${conc("ins4r")}<br>${conc("emp")}</div></div>
 </div>
 <div class="grid g2" style="margin-top:14px">
  <div class="card"><h3>Cosa emerge (etichette)</h3><p class="sub">Quante volte hai segnato ogni etichetta durante le interviste.</p>${hb(tgr,tm)}</div>
  <div class="card"><h3>Prepara la traccia</h3><p class="sub">Leggila prima di chiamare. In intervista la vedi una domanda alla volta.</p>${["pt","nu"].map(r=>`<details style="margin:8px 0"><summary class="b">${GUIDE[r].n} · ${GUIDE[r].s.reduce((a,s)=>a+s.q.length,0)} domande, ~${GUIDE[r].min}′</summary><p class="sm mu">${esc(GUIDE[r].intro)}</p>${GUIDE[r].s.map(s=>`<div class="ey" style="margin-top:10px">${esc(s.t)}</div><ol style="margin:4px 0;padding-left:18px;font-size:13.5px">${s.q.map(q=>`<li style="margin:5px 0">${esc(q.q)}<div class="xs mu">${esc(q.w)}</div></li>`).join("")}</ol>`).join("")}</details>`).join("")}</div>
 </div>
 <div class="card" style="margin-top:14px"><h3>Empathy Map di tutte le interviste</h3><p class="sub">Le righe delle sintesi, una per riga. Quando una frase torna in più interviste, lì c’è un insight.</p><div class="emp">${EMP.map(([k,n])=>`<div class="card"><h4>${n}</h4>${emp[k].length?`<ul>${emp[k].slice(0,12).map(x=>`<li>${esc(x.l)} <span class="xs mu">· ${esc(x.w||"")}</span></li>`).join("")}</ul>`:`<p class="xs mu">Ancora vuota.</p>`}</div>`).join("")}</div></div>`}
function vSynth(iv){const G=GUIDE[iv.role]||GUIDE.pt,A=iv.ans||{},em=iv.emp||{},ins=iv.ins||{t:"",r:[0,0,0,0]};
 const byE={};for(const s of G.s)for(const q of s.q){const a=A[q.id];if(a&&a.t)(byE[q.e]=byE[q.e]||[]).push(a.t)}
 const R4=[["Reality","c’è sotto una verità profonda"],["Relevance","è rilevante per Zeno Fit"],["Resonance","tocca davvero il professionista"],["Reaction","porta a un’idea che batte i concorrenti"]];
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
 const name=w?w.name:prompt("Con chi fai l’intervista? (nome e cognome)");if(name==null)return;
 liveOpen({role,name:String(name).slice(0,80),city:w?w.city||"":"",lead:w?w.id:null,contact:w?w.contact:"",ans:{},st:"live",dur:0},null);
 if(w){leadSet(w.id,"st","fix")}}
function liveOpenId(id){const iv=D.iv.find(i=>i.id==id);if(iv)liveOpen({...ivData(iv),st:"live"},id)}
function liveOpen(iv,id){LV={iv,id,si:0,qi:0,t0:Date.now()-(iv.dur||0)*1000,saving:0};
 const el=document.createElement("div");el.className="live";el.id="live";el.setAttribute("role","dialog");el.setAttribute("aria-label","Intervista in corso");document.body.appendChild(el);document.body.style.overflow="hidden";
 LV.tick=setInterval(()=>{const s=Math.floor((Date.now()-LV.t0)/1000),t=$("lvt");if(t)t.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},1000);
 addEventListener("keydown",lvKey);liveDraw();liveSave(1)}
const lvQs=()=>{const G=GUIDE[LV.iv.role]||GUIDE.pt,L=[];G.s.forEach((s,si)=>s.q.forEach((q,qi)=>L.push({s,q,si,qi})));return L};
function liveDraw(){const G=GUIDE[LV.iv.role]||GUIDE.pt,L=lvQs(),idx=L.findIndex(x=>x.si==LV.si&&x.qi==LV.qi),cur=L[idx],a=LV.iv.ans[cur.q.id]||{t:"",tags:[],h:{}},HY=kv("hyp").h;
 $("live").innerHTML=`<div class="lvtop"><b class="sp">🎙️ ${esc(LV.iv.name)} <span style="opacity:.7;font-weight:600">· ${G.n}</span></b><span class="tm" id="lvt">00:00</span><span class="xs" id="lvs" style="opacity:.8">salvato</span><button class="btn g sm" onclick="liveEnd()">Termina e sintetizza</button><button class="btn g sm" onclick="liveClose()" aria-label="Chiudi">✕</button></div>
 <div class="lvbody"><nav class="lvnav" aria-label="Domande">${idx==0?`<div class="why" style="margin-bottom:12px"><b>Apertura</b><br>${esc(G.intro)}</div>`:""}${G.s.map((s,si)=>`<h4>${esc(s.t)}</h4>${s.q.map((q,qi)=>{const d=LV.iv.ans[q.id]&&(LV.iv.ans[q.id].t||"").trim();return`<button class="lvq ${si==LV.si&&qi==LV.qi?"on":""} ${d?"dn":""}" onclick="liveGo(${si},${qi})"><i>${d?"✓":""}</i><span>${esc(q.q.length>70?q.q.slice(0,68)+"…":q.q)}</span></button>`}).join("")}`).join("")}</nav>
 <div class="lvmain"><div class="lvcard"><div class="row"><span class="ey">${esc(cur.s.t)} · domanda ${idx+1} di ${L.length}</span><span class="sp"></span><span class="xs mu">Ctrl + → avanti · Ctrl + ← indietro</span></div>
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
 return hdr("Ipotesi","Le cose che devono essere vere perché Zeno Fit Pro funzioni. Le interviste le confermano o le smentiscono.",`<button class="btn g" onclick="hypAdd()">+ Nuova ipotesi</button>`)+`
 <div class="card" style="margin-bottom:14px"><div class="sm">Un’ipotesi si decide con le evidenze: le ✓ e ✗ che segni sulle risposte durante le interviste. Il criterio è una tua soglia di decisione, scrivila prima di guardare i risultati. ${conc("lean")} · ${conc("dog")}</div></div>
 <div class="grid g2">${H.map((h,i)=>{const e=E[h.id]||{y:0,n:0,x:[]},s=ST.find(x=>x[0]==h.st)||ST[0];return`<div class="card"><div class="row"><span class="pill">${esc(h.id.toUpperCase())} · ${esc(h.k||"")}</span><span class="st ${s[2]}">${s[1]}</span><span class="sp"></span><span class="ev"><span class="y">✓ ${e.y}</span><span class="n">✗ ${e.n}</span></span></div>
  <textarea class="f" rows="2" style="margin-top:10px;font-weight:800" onchange="hypSet(${i},'t',this.value)">${esc(h.t)}</textarea>
  <label class="l">Criterio di decisione</label><input class="f" value="${esc(h.c||"")}" onchange="hypSet(${i},'c',this.value)">
  <label class="l">Stato</label><div class="chips">${ST.map(([k,n])=>`<button class="chip ${h.st==k?"on":""}" onclick="hypSet(${i},'st','${k}');route()">${n}</button>`).join("")}</div>
  <label class="l">Note</label><textarea class="f" rows="2" onchange="hypSet(${i},'n',this.value)" placeholder="Cosa hai imparato">${esc(h.n||"")}</textarea>
  ${e.x.length?`<details style="margin-top:8px"><summary class="b sm">Evidenze dalle interviste (${e.x.length})</summary>${e.x.map(x=>`<div style="border-top:1px solid var(--bd);padding:8px 0" class="sm"><b style="color:${x.v==1?"var(--ok)":"var(--ko)"}">${x.v==1?"✓":"✗"} ${esc(x.who)}</b> <button class="link" onclick="go('iv/${x.id}')">apri</button><div class="xs mu">${esc(x.q)}</div><div>${esc(x.t)||"<i>nessun appunto</i>"}</div></div>`).join("")}</details>`:`<p class="xs mu" style="margin-top:8px">Nessuna evidenza ancora.</p>`}
 </div>`}).join("")}</div>`}
function hypSet(i,k,v){kv("hyp").h[i][k]=String(v).slice(0,600);kvSave("hyp")}
function hypAdd(){const t=prompt("Scrivi l’ipotesi (una frase verificabile)");if(!t)return;const H=kv("hyp").h;let n=H.length+1;while(H.some(h=>h.id=="h"+n))n++;H.push({id:"h"+n,t:t.slice(0,300),k:"Altro",c:"",st:"t",n:""});kvSave("hyp",1);route()}

// ---------- MERCATO
const srcs=ids=>`<div class="srcs">${(ids||[]).map(id=>{const s=MK.src[id];return s?`<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">↗ ${esc(s.t)} <span class="mu">(${esc(s.d)})</span></a>`:""}).join("")}</div>`;
const qb=q=>`<span class="q q${q}" title="Affidabilità ${q}">${q}</span>`;
function vMkt(){const T=[["facts","Dati"],["comp","Concorrenti"],["size","Dimensione"],["concl","Conclusioni"],["src","Fonti"]];
 return hdr("Analisi di mercato","La ricerca desk a 360°: ogni numero ha la sua fonte. Le interviste completano il quadro.",`<span class="pill">Aggiornata al ${day(new Date(MK.updated).getTime())}</span>`)+`
 <div class="card" style="margin-bottom:14px"><div class="row sm"><b>Affidabilità:</b> ${qb("A")} fonte primaria o istituzionale ${qb("B")} fonte secondaria seria ${qb("C")} stima di terzi da verificare</div><div class="xs mu" style="margin-top:6px">${esc(MK.method)}</div></div>
 <div class="tabs" role="tablist">${T.map(([k,n])=>`<button class="tab ${MT==k?"on":""}" role="tab" aria-selected="${MT==k}" onclick="MT='${k}';route()">${n}</button>`).join("")}</div>${{facts:mkFacts,comp:mkComp,size:mkSize,concl:mkConcl,src:mkSrc}[MT]()}`}
function mkFacts(){const ar=[...new Set(MK.facts.map(f=>f.a))];return`<div class="grid g2">${ar.map(a=>`<div class="card"><h3>${esc(a)}</h3>${MK.facts.filter(f=>f.a==a).map(f=>`<div class="fact">${qb(f.q)}<div><div class="sm mu">${esc(f.l)}</div><div class="v">${esc(f.v)}</div>${f.n?`<div class="note">${esc(f.n)}</div>`:""}${srcs(f.s)}</div></div>`).join("")}</div>`).join("")}</div>`}
function mkComp(){return`<div class="card" style="margin-bottom:14px"><div class="sm">Prezzi nella valuta originale, come pubblicati. Diverse fonti sono siti di concorrenti, quindi di parte: verifica sul sito ufficiale prima di citarli. Il primo concorrente è lo status quo. ${conc("val")}</div></div><div class="cmp">${MK.comp.map(c=>`<div class="card"><div class="row"><h3 class="sp">${esc(c.n)}</h3><span class="pill">${esc(c.k)}</span></div><dl><dt>Per chi</dt><dd>${esc(c.t)}</dd><dt>Prezzo</dt><dd><b>${esc(c.p)}</b></dd><dt>Modello</dt><dd>${esc(c.m)}</dd><dt>App in italiano</dt><dd>${esc(c.it)}</dd><dt>Punti forti</dt><dd>${esc(c.f)}</dd><dt>Limiti</dt><dd>${esc(c.w)}</dd></dl>${c.x?`<div class="xs mu">${esc(c.x)}</div>`:""}${srcs(c.s)}</div>`).join("")}</div>`}
function mkSize(){const S=MK.size,lo=S.pros.reduce((a,p)=>a+p.lo,0),hi=S.pros.reduce((a,p)=>a+p.hi,0);
 return`<div class="grid g2"><div class="card"><h3>Quanti professionisti (ordine di grandezza)</h3><p class="sub">Somma di numeri con fonte; gli intervalli restano intervalli.</p><table class="t"><tbody>${S.pros.map(p=>{const f=MK.facts.find(x=>x.id==p.f);return`<tr><td>${esc(p.l)}<div class="xs">${f?qb(f.q):""}</div></td><td style="text-align:right"><b>${p.lo==p.hi?fmt(p.lo):fmt(p.lo)+" – "+fmt(p.hi)}</b></td></tr>`}).join("")}<tr><td><b>Totale</b></td><td style="text-align:right"><b>${fmt(lo)} – ${fmt(hi)}</b></td></tr></tbody></table></div>
 <div class="card"><h3>TAM teorico in euro all’anno</h3><p class="sub">Professionisti × prezzo d’ingresso dei concorrenti × 12 mesi. Prezzo: ${esc(S.price.why)}.</p><div class="out"><span>Minimo (${fmt(lo)} × ${eur(S.price.lo)} × 12)</span><b>${eur(lo*S.price.lo*12)}</b></div><div class="out"><span>Massimo (${fmt(hi)} × ${eur(S.price.hi)} × 12)</span><b>${eur(hi*S.price.hi*12)}</b></div><p class="sm mu" style="margin-top:10px">${esc(S.note)}</p><button class="btn g sm" onclick="go('num')">Vai ai Numeri per SAM e SOM</button></div></div>`}
function mkConcl(){return`<div class="card" style="margin-bottom:14px;border-left:4px solid var(--ac)"><b>Conclusioni preliminari della ricerca desk.</b> <span class="sm mu">Sono ipotesi informate. Diventano conclusioni quando le interviste le confermano (sezione Ipotesi).</span></div><div class="grid g2">${MK.concl.map((c,i)=>`<div class="card"><div class="ey">${i+1}</div><h3>${esc(c.t)}</h3><p class="sm" style="margin:6px 0">${esc(c.b)}</p>${c.f.length?`<div class="xs mu">Dati: ${c.f.map(id=>{const f=MK.facts.find(x=>x.id==id);return f?esc(f.l)+" "+qb(f.q):""}).join(" · ")}</div>`:""}</div>`).join("")}</div>`}
function mkSrc(){return`<div class="card"><h3>Tutte le fonti (${Object.keys(MK.src).length})</h3><ol style="padding-left:18px">${Object.entries(MK.src).map(([k,s])=>`<li style="margin:6px 0"><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a> <span class="xs mu">· ${esc(s.d)}</span></li>`).join("")}</ol></div>`}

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
function vStudy(arg){const K=[...new Set(CONC.map(c=>c.k))];
 return hdr("Ripasso master","I concetti del Polimi GSOM che usi in questa cabina di regia, con il file da riaprire.")+`<div class="conc">${CONC.map(c=>`<div class="card" id="c_${c.id}" style="${arg==c.id?"border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 25%,transparent)":""}"><div class="row"><span class="pill">${esc(c.k)}</span></div><h3 style="margin-top:8px">${esc(c.t)}</h3><p>${esc(c.b)}</p><div class="use"><b>Dove lo usi qui:</b> ${esc(c.u)}</div><div class="xs mu" style="margin-top:8px">📄 ${esc(MAT[c.m]||"")}</div></div>`).join("")}</div>`}
addEventListener("hashchange",()=>{const m=/^#study\/(\w+)/.exec(location.hash);if(m)setTimeout(()=>{const e=$("c_"+m[1]);if(e)e.scrollIntoView({behavior:"smooth",block:"center"})},60)});
boot();
