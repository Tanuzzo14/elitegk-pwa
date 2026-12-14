/* ---------- Studio: più professionisti insieme (server: lib/api/studio.js) ----------
   Ruoli che si sommano: titolare (gestisce lo studio e l'agenda di tutti), segreteria (agenda di tutti), professionista (i suoi clienti).
   Chi gestisce l'agenda di tutti vede dei colleghi solo nomi dei clienti attivi e appuntamenti: mai piani, diari o cartelle.
   - stSet(): sezione "Studio" in Impostazioni (crea, entra con un codice, apri l'agenda, gestisci, esci)
   - stBox(desk): riquadro nel pannello Pro per titolare e segreteria
   - stAg(): agenda dello studio, una colonna per professionista; stEd(): fissa o sposta per un collega
   - stMg(): gestione (inviti, ruoli, nome, chiusura); stJoinAsk(code): invito ricevuto con ?studio=CODICE
   Nella demo lo studio è inventato e resta solo in memoria (stDapi). */
let STU=null,STL=0,STA=null,STF=0;
async function stLoad(force){if(STL||(STU&&!force)||!me)return;STL=1;try{const r=await api0("studio");if(r.ok)STU=r.d}catch(e){}STL=0;if(STU)rd()}
function stNeed(){if(!STU&&!STL&&me)setTimeout(()=>stLoad(),0);return STU}
const stRole=m=>m?[m.owner?"fondatore":"",m.adm?"titolare":"",m.desk?"segreteria":""].filter(Boolean).join(" · ")||"professionista":"";
const stStaff=()=>!!(STU&&STU.studio&&(STU.me.adm||STU.me.desk));

/* ---- Impostazioni ---- */
function stSet(){const S=stNeed();if(!S)return`<h4>Studio</h4><p class="sm mu">Un momento…</p>`;
 if(!S.studio)return`<h4>Studio</h4><p class="sm mu" style="margin-top:0">Lavori con altri professionisti? Nello studio ognuno segue i suoi clienti e il titolare o la segreteria gestiscono l’agenda di tutti.</p>
${me&&me.pro?`<div class="shl"><input id="stn" class="fin" maxlength="60" placeholder="Nome dello studio" style="min-width:0"><button class="btn sm" onclick="stCreate()">Crea lo studio</button></div>`:""}
<div class="shl"><input id="stc" class="fin" maxlength="16" placeholder="Codice invito" style="min-width:0"><button class="btn g sm" onclick="stJoinAsk($('stc').value.trim())">Entra</button></div>`;
 return`<h4>Studio</h4><p class="sm" style="margin-top:0"><b>${esc(S.studio.name)}</b> · ${esc(stRole(S.me))}</p><div class="two">${stStaff()?`<button class="btn g sm" onclick="stAg()">Agenda dello studio</button>`:""}${S.me.adm?`<button class="btn g sm" onclick="stMg()">Gestisci lo studio</button>`:""}${S.me.owner?"":`<button class="btn g sm" onclick="stLeave(this)">Esci dallo studio</button>`}</div>`}
async function stCreate(){const n=$("stn").value.trim();if(n.length<2){toast("Scrivi il nome dello studio");return}const r=await api("studio/create","POST",{name:n});if(!r.ok){toast(r.d.e||"Non riuscito");return}toast("Studio creato ✓");await stLoad(1);setS();setTimeout(()=>stMg(),300)}
async function stLeave(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tocca di nuovo per uscire";return}const r=await api("studio/leave","POST",{});if(!r.ok){toast(r.d.e||"Non riuscito");return}STU=null;toast("Sei uscito dallo studio");await stLoad(1);setS()}
async function stJoinAsk(code){code=String(code||"").trim();if(!code){toast("Scrivi il codice");return}const r=await api0("studio/join","POST",{code,peek:1});if(!r.ok){toast(r.d.e||"Codice non valido");return}
 sheet(`<h2>Entrare nello studio?</h2><div class="afz zint">${zeno("happy",60,"coach")}<div class="aubb">Ti hanno invitato in <b>${esc(r.d.name)}</b> come <b>${r.d.role=="desk"?"segreteria":"professionista"}</b>.</div></div>
<p class="sm">${r.d.role=="desk"?"Potrai fissare, spostare e annullare gli appuntamenti di tutti i professionisti dello studio. Vedrai solo nomi dei clienti e orari, mai piani o cartelle.":"I tuoi clienti restano tuoi: il titolare e la segreteria vedranno solo i loro nomi e i tuoi appuntamenti, per gestire l’agenda. Puoi uscire quando vuoi."}</p>
<div class="two"><button class="btn" onclick="stJoin('${esc(code)}')">Entra</button><button class="btn g" onclick="closeS()">Non ora</button></div>`)}
async function stJoin(code){const r=await api("studio/join","POST",{code});if(!r.ok){toast(r.d.e||"Non riuscito");return}closeS();toast("Benvenuto in "+r.d.name+" ✓");try{sessionStorage.removeItem("stc")}catch(e){}await stLoad(1);rd()}

/* ---- gestione (titolare) ---- */
function stMg(){const S=STU;if(!S||!S.studio||!S.me.adm)return;const url=c=>location.origin+"/?studio="+c;
 sheet(`<h2>${esc(S.studio.name)}</h2><p class="sm mu" style="margin-top:-4px">I permessi si sommano: chi è titolare o segreteria gestisce l’agenda di tutti e vede solo nomi dei clienti e orari dei colleghi.</p>
<h4>Persone</h4>${S.members.map(m=>`<div class="agr"><span class="f1"><b>${esc(m.name)}</b><small>@${esc(m.username)}${m.pro?" · "+m.cl+(m.cl==1?" cliente":" clienti"):" · senza pannello Pro"}</small></span><div class="agra">${m.pro?`<div class="calsw" role="group" aria-label="Colore nel calendario">${CALP.map(c=>`<button style="background:${c}" class="${calCol(m.uid,m.col)==c?"on":""}" onclick="stColor(${m.uid},'${c}')" aria-label="Colore"></button>`).join("")}</div>`:""}<label class="xs"><input type="checkbox" ${m.adm?"checked":""} ${m.uid==S.studio.owner?"disabled":""} onchange="stRoleSet(${m.uid},this.checked,null)"> titolare</label><label class="xs"><input type="checkbox" ${m.desk?"checked":""} onchange="stRoleSet(${m.uid},null,this.checked)"> segreteria</label>${m.uid==S.studio.owner?"":`<button class="lk" style="color:var(--mu)" onclick="stRemove(${m.uid},this)">Togli</button>`}</div></div>`).join("")}
<h4>Inviti</h4><div class="two"><button class="btn g sm" id="stinv" onclick="stInvite('pro')">Invita un professionista</button><button class="btn g sm" onclick="stInvite('desk')">Invita la segreteria</button></div>
<div id="stlk"></div>${S.invites.length?`<p class="xs mu" style="margin:10px 0 4px">Inviti aperti (valgono 14 giorni, una volta sola)</p>`+S.invites.map(i=>`<div class="cxrw"><span class="f1 sm">${i.role=="desk"?"Segreteria":"Professionista"} · <code>${esc(i.code)}</code></span><button class="lk mu" onclick="stInvDel('${esc(i.code)}')">Annulla</button></div>`).join(""):""}
<h4>Nome</h4><div class="shl"><input id="stnm" class="fin" maxlength="60" value="${esc(S.studio.name)}" style="min-width:0"><button class="btn g sm" onclick="stRename()">Salva</button></div>
${S.me.owner?`<p style="margin-top:18px"><button class="lk" style="color:#D64545" onclick="stClose(this)">Chiudi lo studio</button></p><p class="xs mu">Chiudendo lo studio ognuno tiene i suoi clienti e i suoi appuntamenti.</p>`:""}
<button class="btn g" style="margin-top:12px" onclick="closeS()">Fatto</button>`)}
async function stInvite(role){const r=await api("studio/invite","POST",{role});if(!r.ok){toast(r.d.e||"Non riuscito");return}const u=location.origin+"/?studio="+r.d.code;await stLoad(1);stMg();
 $("stlk").innerHTML=`<div class="shl" style="margin-top:10px"><input id="stu" readonly value="${esc(u)}"><button class="btn sm" onclick="navigator.clipboard&&navigator.clipboard.writeText($('stu').value).then(()=>toast('Link copiato ✓'))">Copia</button></div><p class="xs mu">Mandalo alla persona da invitare. ${role=="pro"?"Serve che abbia il pannello Pro attivo.":"Basta un account Zeno Fit."} Vale 14 giorni e una volta sola.${DEMO?" <b>Nella demo il link è finto.</b>":""}</p>`}
async function stColor(uid,col){const r=await api0("studio/color","POST",{uid,col});if(!r.ok){toast(r.d.e||"Non riuscito");return}const m=STU.members.find(x=>x.uid==uid);if(m)m.col=col;if(STA){const n=STA.members.find(x=>x.uid==uid);if(n)n.col=col}toast("Colore aggiornato ✓");stMg()}
async function stInvDel(code){const r=await api("studio/inv/del","POST",{code});if(r.ok){await stLoad(1);stMg()}}
async function stRoleSet(uid,adm,desk){const m=STU.members.find(x=>x.uid==uid);const r=await api("studio/role","POST",{uid,adm:adm==null?m.adm:adm,desk:desk==null?m.desk:desk});if(!r.ok){toast(r.d.e||"Non riuscito");await stLoad(1);stMg();return}toast("Permessi aggiornati ✓");await stLoad(1);stMg()}
async function stRemove(uid,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tocca di nuovo";return}const r=await api("studio/remove","POST",{uid});if(!r.ok){toast(r.d.e||"Non riuscito");return}await stLoad(1);stMg()}
async function stRename(){const r=await api("studio/name","POST",{name:$("stnm").value.trim()});if(!r.ok){toast(r.d.e||"Non riuscito");return}toast("Nome aggiornato ✓");await stLoad(1)}
async function stClose(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tocca di nuovo per chiudere lo studio";return}const r=await api("studio/del","POST",{});if(!r.ok){toast(r.d.e||"Non riuscito");return}STU=null;closeS();toast("Studio chiuso");await stLoad(1);rd()}

/* ---- riquadro nel pannello Pro ---- */
function stBox(desk){const S=stNeed();if(!S||!S.studio||!stStaff())return"";tutMaybe("s");
 return`<section class="card${desk?" dkc":""}" id="${desk?"dk-st":"stp"}"><div class="ch"><h3>${ik("users",18)} ${esc(S.studio.name)}</h3><span>${S.members.filter(m=>m.pro).length} professionisti</span></div>
<p class="sm mu" style="margin:0 0 10px">Sei ${esc(stRole(S.me))}: gestisci l’agenda di tutti. Dei colleghi vedi solo nomi dei clienti e orari.</p>
<div class="two"><button class="btn" onclick="stAg()">${ik("cal",17)} Agenda dello studio</button>${S.me.adm?`<button class="btn g" id="stinv" onclick="stMg()">${ik("uplus",17)} Invita e gestisci</button>`:""}</div></section>`}

/* ---- agenda dello studio ---- */
async function stAgLoad(){const r=await api0("studio/agenda");if(!r.ok){toast(r.d.e||"Agenda non disponibile");return false}STA=r.d;return true}
// agenda dello studio nel calendario: un colore per professionista, nella vista Giorno una colonna a testa
const stPeople=()=>(STA?STA.members:[]).map(m=>({k:m.uid,n:m.name,col:calCol(m.uid,m.col)}));
let STPRE=null;
function stCfg(){const nm=id=>(STA.members.find(m=>m.uid==id)||{name:"?"}).name,cl=id=>(STA.clients.find(c=>c.id==id)||{name:"cliente"}).name;
 return{k:"st",t:STU&&STU.studio?STU.studio.name:"Agenda dello studio",people:stPeople,h:innerWidth<700?520:680,
  ev:()=>STA.appts.filter(a=>["set","ok","mv"].includes(a.st)).map(a=>{const m=STA.members.find(x=>x.uid==a.pro)||{};return{id:a.id,at:a.at,dur:a.dur,st:a.st,p:a.pro,col:calCol(a.pro,m.col),t:(AGK[a.kind]||"Appuntamento")+" di "+cl(a.client)+" con "+nm(a.pro)}}),
  onOpen:id=>stEd(id),reload:()=>stAgLoad(),
  onMove:(id,at,p,force)=>{const a=STA.appts.find(x=>x.id==id);if(!a)return null;if(p!=null&&p!=a.pro){toast("Per affidarlo a un altro professionista annulla e fissane uno nuovo");return null}return api0("appt/save","POST",{id,pro:a.pro,client:a.client,at,dur:a.dur,kind:a.kind,place:a.place,note:a.note,force})},
  quick:{people:true,clients:p=>STA.clients.filter(c=>c.pro==p).map(c=>({id:c.id,name:c.name})),save:o=>api0("appt/save","POST",{pro:o.p,client:o.client,at:o.at,dur:o.dur,kind:o.kind,place:o.place,force:o.force}),more:o=>{STPRE={d:o.d,t:o.t,dur:o.dur,kind:o.kind,place:o.place,client:o.client};stEd(0,o.p)}},
  foot:()=>STU&&STU.me.adm?`<p class="xs mu" style="margin:6px 0 0">I colori dei professionisti li scegli in <button class="lk" onclick="stMg()">Gestisci lo studio</button>.</p>`:""}}
async function stAg(){if(!await stAgLoad())return;calOpen({...stCfg(),h:0})}
let STAL=0;
// nel pannello, per titolare e segreteria: il calendario di tutto lo studio al posto della sola agenda personale
function stInline(desk){const S=STU;if(!STA&&!STAL){STAL=1;stAgLoad().then(()=>{STAL=0;rd()})}tutMaybe("s");
 const mv=STA?STA.appts.filter(a=>a.st=="mv"&&a.at>Date.now()):[];
 return`<section class="card${desk?" dkc":""} calcard" id="${desk?"dk-ag":"agp"}"><div class="ch" id="${desk?"dk-st":"stp"}"><h3>${ik("users",18)} ${esc(S.studio.name)} · agenda di tutti</h3><span class="row" style="gap:12px">${mv.length?`<span class="agb" style="--c:#C2410C">${mv.length} da spostare</span>`:""}${S.me.adm?`<button class="lk" id="stinv" onclick="stMg()">Gestisci lo studio</button>`:""}</span></div>
${STA?calInline(stCfg()):`<div class="sm mu">Un momento…</div>`}</section>`}
function stEd(id,pro){const A=STA,a=id?A.appts.find(x=>x.id==id):null,P=a?a.pro:pro!=null?pro:(A.members[0]||{}).uid,pre=STPRE,d0=a?new Date(a.at):pre?new Date(pre.d+"T"+pre.t):(()=>{const x=addD(today(),1);x.setHours(10,0,0,0);return x})(),pad=n=>String(n).padStart(2,"0"),opt=(v,l,s)=>`<option value="${esc(v)}"${s?" selected":""}>${esc(l)}</option>`;
 STF=0;STPRE=null;sheet(`<h2>${a?"Modifica appuntamento":"Nuovo appuntamento"}</h2>
<label class="fl"><span>Professionista</span><select id="stp2" ${a?"disabled":""} onchange="stCl()">${A.members.map(m=>opt(m.uid,m.name,m.uid==P)).join("")}</select></label>
<label class="fl"><span>Cliente</span><select id="agc" ${a?"disabled":""}></select></label>
<div class="two"><label class="fl"><span>Giorno</span><input type="date" id="agd" value="${iso(d0)}"></label><label class="fl"><span>Ora</span><input type="time" id="agt" value="${pad(d0.getHours())}:${pad(d0.getMinutes())}" step="300"></label></div>
<div class="two"><label class="fl"><span>Tipo</span><select id="agk">${Object.entries(AGK).map(([k,l])=>opt(k,l,(a?a.kind:pre&&pre.kind||"vis")==k)).join("")}</select></label><label class="fl"><span>Durata</span><select id="agu">${[15,30,45,60,90,120].map(n=>opt(n,n+" minuti",(a?a.dur:pre&&pre.dur||60)==n)).join("")}</select></label></div>
<label class="fl"><span>Dove (indirizzo o link della videochiamata)</span><input id="agw" maxlength="200" value="${esc(a?a.place:pre&&pre.place||"")}"></label>
<label class="fl"><span>Nota per il cliente (facoltativa)</span><textarea id="agn" rows="2" maxlength="300">${esc(a?a.note:"")}</textarea></label>
<p class="xs mu" style="margin:-4px 0 12px">La nota la vede il cliente: niente dati sanitari.</p>
<div class="two"><button class="btn" id="stsv" onclick="stSave(${a?a.id:0})">${a?"Salva e avvisa":"Fissa e avvisa"}</button><button class="btn g" onclick="calBack('st')">Indietro</button></div>
${a?`<button class="lk" style="color:var(--ac);margin-top:12px" onclick="stDel(${a.id},this)">Annulla appuntamento</button>`:""}`);stCl(a?a.client:pre&&pre.client||0)}
function stCl(sel){const p=+$("stp2").value,L=STA.clients.filter(c=>c.pro==p);$("agc").innerHTML=L.length?L.map(c=>`<option value="${c.id}"${c.id==sel?" selected":""}>${esc(c.name)}</option>`).join(""):`<option value="">Nessun cliente attivo</option>`}
async function stSave(id){const c=+$("agc").value,d=$("agd").value,t=$("agt").value;if(!c){toast("Scegli il cliente");return}if(!d||!t){toast("Scegli giorno e ora");return}
 const body={id:id||undefined,pro:+$("stp2").value,client:c,at:new Date(d+"T"+t).getTime(),dur:+$("agu").value,kind:$("agk").value,place:$("agw").value.trim(),note:$("agn").value.trim(),force:STF?1:undefined};
 const r=await api("appt/save","POST",body);if(r.s==409&&r.d.clash){STF=1;const b=$("stsv");if(b){b.textContent="Sovrapposto: salva lo stesso";b.classList.remove("okd")}toast(r.d.e);return}
 if(!r.ok){toast(r.d.e||"Non riuscito");return}STF=0;toast("Fatto: professionista e cliente avvisati");if(CALS.st)CALS.st.d=d;await stAgLoad();calBack("st");fbAsk("st")}
async function stDel(id,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tocca di nuovo per annullarlo";return}const r=await api("appt/act","POST",{id,a:"x"});if(!r.ok){toast(r.d.e||"Non riuscito");return}toast("Annullato: avvisati professionista e cliente");await stAgLoad();calBack("st")}

/* ---- demo: uno studio inventato, solo in memoria ---- */
function stDapi(pp,b,D,ok,ko){const now=Date.now(),me0=0;
 if(!D.st){const at=(d,h,m=0)=>{const x=addD(today(),d);x.setHours(h,m,0,0);return x.getTime()};
  D.st={members:[{uid:me0,name:D.pro.name,roles:D.pro.roles,username:"demo",pro:true,adm:true,desk:false,cl:D.clients.length},{uid:-1,name:"Marco Gallo",roles:"pt",username:"marco.gallo",pro:true,adm:false,desk:false,cl:3},{uid:-2,name:"Chiara Esposito",roles:"nu",username:"chiara.esposito",pro:true,adm:false,desk:false,cl:2},{uid:-3,name:"Reception",roles:"",username:"reception",pro:false,adm:false,desk:true,cl:0}],
   xc:[{pro:-1,id:-11,name:"Paolo Riva"},{pro:-1,id:-12,name:"Elena Sala"},{pro:-1,id:-13,name:"Davide Fumagalli"},{pro:-2,id:-21,name:"Laura Conti"},{pro:-2,id:-22,name:"Simone Greco"}],
   xa:[[-1,-11,0,9,0],[-1,-12,0,18,30],[-1,-13,1,7,30],[-2,-21,0,11,0],[-2,-22,1,15,0],[-1,-11,2,18,0],[-2,-21,3,10,0]].map(([p,c,d,h,m],i)=>({id:900+i,pro:p,client:c,at:at(d,h,m),dur:i%2?30:60,kind:p==-1?"all":"ctl",place:"Studio",note:"",st:i%3?"ok":"set"}))}}
 const S=D.st,mine=(D.appt||[]).map(a=>({...a,pro:me0}));
 if(pp=="studio")return ok({studio:{id:1,name:"Studio Demo",owner:me0},me:{adm:true,desk:false,owner:true},members:S.members,invites:[]});
 if(pp=="studio/agenda")return ok({members:S.members.filter(m=>m.pro).map(m=>({uid:m.uid,name:m.name,roles:m.roles,col:m.col||null})),clients:[...D.clients.map(c=>({pro:me0,id:c.id,name:(c.info&&c.info.name)||c.username})),...S.xc],appts:[...mine,...S.xa]});
 if(pp=="studio/invite")return ok({ok:1,code:"DEMO"+Math.random().toString(36).slice(2,8).toUpperCase(),role:b.role});
 if(pp=="studio/color"){const m=S.members.find(x=>x.uid==b.uid);if(m)m.col=b.col;return ok({ok:1})}
 return ok({ok:1})}
