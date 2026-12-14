/* ---------- Agenda: appuntamenti tra professionista e cliente ----------
   Server: lib/api/appt.js (appt/list, appt/save, appt/act). Promemoria push dal cron: il giorno prima e un'ora prima.
   Lato cliente: card "Prossimo appuntamento" in Oggi (apCard) e elenco (apAll).
   Lato Pro: riquadro Agenda nel pannello (agBox), scheda appuntamento (agEd), blocco nella scheda cliente (agCx).
   Nella demo i dati sono inventati e restano solo in memoria (agDapi). */
let AG=null,AGL=0,AGB=null,AGC=0,AGPRE=null;
const AGK={vis:"Visita",ctl:"Controllo",all:"Allenamento",vid:"Videochiamata",alt:"Appuntamento"};
const AGS={set:["Da confermare","#B45309"],ok:["Confermato","#1F6B41"],mv:["Chiede di spostarlo","#C2410C"],no:["Annullato dal cliente","#8A96A8"],x:["Annullato","#8A96A8"]};
const AGLIVE=["set","ok","mv"];
async function agLoad(force){if(AGL||(AG&&!force)||!me)return;AGL=1;try{const r=await api0("appt/list");if(r.ok)AG={me:r.d.me||[],pro:r.d.pro||null,col:r.d.col||null}}catch(e){}AGL=0;if(AG)rd()}
function agNeed(){if(!AG&&!AGL&&me)setTimeout(()=>agLoad(),0);return AG}
const agD=at=>new Date(at),agHm=at=>agD(at).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});
function agDay(at){const t=iso(today()),d=iso(agD(at));if(d==t)return "Oggi";if(d==iso(addD(today(),1)))return "Domani";const s=agD(at).toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"});return s.charAt(0).toUpperCase()+s.slice(1)}
const agWhen=at=>agDay(at)+" · "+agHm(at);
const agNm=c=>c?((c.info&&c.info.name)||c.username):"cliente non più collegato";
const agCl=id=>PD&&PD.clients.find(c=>c.id==id);
function agPl(p){p=String(p||"");return /^https:\/\/[^\s]+$/.test(p)?`<a href="${esc(p)}" target="_blank" rel="noopener noreferrer">Apri il link della chiamata</a>`:esc(p)}
const agBd=s=>`<span class="agb" style="--c:${(AGS[s]||AGS.set)[1]}">${(AGS[s]||AGS.set)[0]}</span>`;

/* ---- lato cliente ---- */
function apNext(){const A=agNeed();if(!A)return null;const now=Date.now();return A.me.filter(a=>AGLIVE.includes(a.st)&&a.at+a.dur*60000>now).sort((a,b)=>a.at-b.at)[0]||null}
function apCard(){const a=apNext();if(!a||a.at-Date.now()>30*864e5)return "";const n=AG.me.filter(x=>AGLIVE.includes(x.st)&&x.at>Date.now()).length;
 return `<section class="card agc" id="apc"><div class="ch"><div class="ey">${ik("cal",15)} Prossimo appuntamento</div>${agBd(a.st)}</div>
<h3 style="margin:6px 0 2px">${esc(agWhen(a.at))}</h3><p class="sm mu" style="margin:0">${esc(AGK[a.kind]||"Appuntamento")} con ${esc(a.pn||"il tuo professionista")} · ${a.dur} min</p>
${a.place?`<p class="sm" style="margin:8px 0 0">📍 ${agPl(a.place)}</p>`:""}${a.note?`<p class="sm" style="margin:6px 0 0;white-space:pre-wrap">${esc(a.note)}</p>`:""}
<div class="two" style="margin-top:12px">${a.st=="set"?`<button class="btn" onclick="apAct(${a.id},'ok')">Confermo</button><button class="btn g" onclick="apAct(${a.id},'mv')">Chiedi di spostare</button>`:`<button class="btn g" onclick="apIcs(${a.id})">${ik("cal",16)} Aggiungi al calendario</button>`}</div>
${a.st=="set"?`<button class="lk" style="margin-top:10px" onclick="apIcs(${a.id})">Aggiungi al calendario del telefono</button>`:""}${n>1?`<button class="lk" style="margin-top:10px;display:block" onclick="apAll()">Tutti gli appuntamenti (${n}) ›</button>`:""}</section>`}
// cliente: i suoi appuntamenti nel calendario, con il colore del professionista
function apAll(){if(!AG)return;calOpen({k:"cli",t:"I tuoi appuntamenti",v:"w",ev:()=>AG.me.filter(a=>AGLIVE.includes(a.st)).map(a=>({id:a.id,at:a.at,dur:a.dur,st:a.st,col:calCol(a.pro,a.col),t:(AGK[a.kind]||"Appuntamento")+" con "+(a.pn||"il tuo professionista")})),onOpen:id=>apList(id),
 foot:()=>`<p class="xs mu" style="margin:10px 0 0">Tocca un appuntamento per confermarlo, spostarlo o aggiungerlo al calendario del telefono. Ti avvisiamo il giorno prima e un’ora prima.</p><button class="lk" onclick="apList()">Vedi come elenco</button>`})}
function apList(only){const A=AG?AG.me:[],now=Date.now(),up=A.filter(a=>a.at+a.dur*60000>now&&(!only||a.id==only)).sort((a,b)=>a.at-b.at),past=only?[]:A.filter(a=>a.at+a.dur*60000<=now).sort((a,b)=>b.at-a.at).slice(0,10);
 const row=(a,live)=>`<div class="agr"><div class="f1"><b>${esc(agWhen(a.at))}</b><small>${esc(AGK[a.kind]||"Appuntamento")} con ${esc(a.pn||"il tuo professionista")} · ${a.dur} min${a.place?" · "+agPl(a.place):""}</small>${a.note?`<small style="white-space:pre-wrap">${esc(a.note)}</small>`:""}</div><div class="agra">${agBd(a.st)}${live&&AGLIVE.includes(a.st)?`${a.st=="set"?`<button class="lk" onclick="apAct(${a.id},'ok')">Confermo</button>`:""}<button class="lk" onclick="apIcs(${a.id})">Calendario</button>${a.st!="mv"?`<button class="lk" onclick="apAct(${a.id},'mv')">Sposta</button>`:""}<button class="lk" style="color:var(--mu)" onclick="apNo(${a.id},this)">Annulla</button>`:""}</div></div>`;
 sheet(`<button class="lk" onclick="apAll()">‹ Calendario</button><h2 style="margin-top:6px">${only?"Appuntamento":"I tuoi appuntamenti"}</h2>${up.length?up.map(a=>row(a,1)).join(""):`<p class="mu">Nessun appuntamento in programma.</p>`}${past.length?`<p class="sm b" style="margin:18px 0 4px">Passati</p>`+past.map(a=>row(a,0)).join(""):""}<p class="xs mu" style="margin-top:14px">Ti avvisiamo il giorno prima e un’ora prima, se le notifiche sono attive.</p><button class="btn g" onclick="closeS()">Chiudi</button>`)}
function apNo(id,b){if(b.dataset.sure){apAct(id,"no");return}b.dataset.sure=1;b.textContent="Tocca di nuovo per annullare";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="Annulla"}},4000)}
async function apAct(id,a){const r=await api("appt/act","POST",{id,a});if(!r.ok){toast(r.d.e||"Non riuscito");return}const x=AG&&AG.me.find(y=>y.id==id);if(x)x.st=a;
 toast(a=="ok"?"Confermato ✓":a=="mv"?"Richiesta inviata: ti proporrà un altro orario":"Appuntamento annullato");const sh=$("sh").classList.contains("on")&&$("shc").querySelector(".agr");rd();await agLoad(1);if(sh)apList()}
function apIcs(id){const a=(AG&&(AG.me.find(x=>x.id==id)||(AG.pro||[]).find(x=>x.id==id)));if(!a)return;
 const z=t=>new Date(t).toISOString().replace(/[-:]/g,"").replace(/\.\d+/,""),tx=s=>String(s||"").replace(/[\\;,]/g,m=>"\\"+m).replace(/\r?\n/g,"\\n");
 const who=a.pn?" con "+a.pn:(agCl(a.client)?" con "+agNm(agCl(a.client)):"");
 const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Zeno Fit//Agenda//IT","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT","UID:zf-appt-"+a.id+"@zenofit","DTSTAMP:"+z(Date.now()),"DTSTART:"+z(a.at),"DTEND:"+z(a.at+a.dur*60000),
  "SUMMARY:"+tx((AGK[a.kind]||"Appuntamento")+who),...(a.place?["LOCATION:"+tx(a.place)]:[]),...(a.note?["DESCRIPTION:"+tx(a.note)]:[]),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+tx(AGK[a.kind]||"Appuntamento"),"TRIGGER:-PT1H","END:VALARM","END:VEVENT","END:VCALENDAR"];
 const u=URL.createObjectURL(new Blob([L.join("\r\n")+"\r\n"],{type:"text/calendar;charset=utf-8"})),l=document.createElement("a");l.href=u;l.download="appuntamento.ics";document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("Apri il file per aggiungerlo al calendario")}

/* ---- lato professionista ---- */
// pannello Pro: il calendario sta direttamente nella pagina (come in Teams). Nello studio, per titolare e segreteria, è quello di tutti.
function agCfg(){return{k:"pro",t:"La tua agenda",h:innerWidth<700?520:640,
 ev:()=>(AG&&AG.pro||[]).filter(a=>AGLIVE.includes(a.st)).map(a=>({id:a.id,at:a.at,dur:a.dur,st:a.st,col:AG.col||CALP[0],t:(AGK[a.kind]||"Appuntamento")+" di "+agNm(agCl(a.client))})),
 onOpen:id=>agEd(id),reload:()=>agLoad(1),
 onMove:(id,at,p,force)=>{const a=AG.pro.find(x=>x.id==id);if(!a)return null;return api0("appt/save","POST",{id,client:a.client,at,dur:a.dur,kind:a.kind,place:a.place,note:a.note,force})},
 quick:{clients:()=>(PD?PD.clients:[]).filter(c=>c.status=="on").map(c=>({id:c.id,name:agNm(c)})),save:o=>api0("appt/save","POST",{client:o.client,at:o.at,dur:o.dur,kind:o.kind,place:o.place,force:o.force}),more:o=>{AGPRE={d:o.d,t:o.t,dur:o.dur,kind:o.kind,place:o.place};agEd(0,o.client)}}}}
function agBox(desk){const A=agNeed();if(typeof stNeed=="function")stNeed();if(stStaff()&&typeof stInline=="function")return stInline(desk);const now=Date.now(),mv=A&&A.pro?A.pro.filter(a=>a.st=="mv"&&a.at>now):[];
 return `<section class="card${desk?" dkc":""} calcard" id="${desk?"dk-ag":"agp"}"><div class="ch"><h3>${ik("cal",18)} Agenda</h3>${mv.length?`<span class="agb" style="--c:#C2410C">${mv.length} da spostare</span>`:""}</div>
${mv.length?`<div class="calmv">${mv.map(a=>`<button onclick="agEd(${a.id})"><b>${esc(agNm(agCl(a.client)))}</b> chiede di spostare ${esc(agDay(a.at).toLowerCase())} alle ${agHm(a.at)} ›</button>`).join("")}</div>`:""}
${!A?`<div class="sm mu">Un momento…</div>`:calInline(agCfg())}</section>`}
function agRow(a,wd){const c=agCl(a.client);return `<button class="agr agrb" onclick="agEd(${a.id})"><time>${agHm(a.at)}</time><span class="f1"><b>${esc(agNm(c))}</b><small>${wd?esc(agDay(a.at))+" · ":""}${esc(AGK[a.kind]||"Appuntamento")} · ${a.dur} min${a.place?" · "+esc(a.place):""}</small></span>${agBd(a.st)}</button>`}
// professionista: la sua agenda nel calendario (settimana o giorno)
function agAllP(){if(!AG||!AG.pro)return;calOpen({...agCfg(),h:0})}
function agCx(cid){const A=agNeed(),P=A&&A.pro?A.pro.filter(a=>a.client==cid&&AGLIVE.includes(a.st)&&a.at+a.dur*60000>Date.now()).sort((a,b)=>a.at-b.at):[];
 return `<section class="card" style="margin-bottom:14px"><div class="ch"><h3>${ik("cal",18)} Appuntamenti</h3><button class="lk" onclick="agEd(0,${Number(cid)})">+ Fissa</button></div>${P.length?P.map(a=>`<button class="agr agrb" onclick="agEd(${a.id})"><time>${agHm(a.at)}</time><span class="f1"><b>${esc(agDay(a.at))}</b><small>${esc(AGK[a.kind]||"Appuntamento")} · ${a.dur} min</small></span>${agBd(a.st)}</button>`).join(""):`<div class="sm mu">Nessun appuntamento fissato. Il cliente riceve una notifica quando lo fissi, e un promemoria il giorno prima e un’ora prima.</div>`}</section>`}
function agClose(){const b=AGB,c=AGC;AGB=null;AGC=0;if(b)pcS(b.id,b.tab);else if(c)calBack(c);else{closeS();if(CALS.pro)calDraw("pro")}}
function agEd(id,cid){calQClose();const cw=$("sh").classList.contains("on")&&$("shc").querySelector(".calw");AGC=cw?cw.dataset.k:0;if(typeof CX!="undefined"&&CX&&CX.c&&$("sh").classList.contains("on")&&$("shc").querySelector(".cxw"))AGB={id:CX.c.id,tab:CX.tab};const a=id&&AG&&AG.pro?AG.pro.find(x=>x.id==id):null,C=(PD?PD.clients:[]).filter(c=>c.status=="on"||(a&&c.id==a.client));
 if(!C.length){toast("Prima collega almeno un cliente");return}
 const pre=AGPRE;AGPRE=null;const d0=a?agD(a.at):pre?new Date(pre.d+"T"+pre.t):(()=>{const x=addD(today(),1);x.setHours(10,0,0,0);return x})(),pad=n=>String(n).padStart(2,"0");
 const sel=a?a.client:cid||C[0].id,opt=(v,l,s)=>`<option value="${esc(v)}"${s?" selected":""}>${esc(l)}</option>`;
 sheet(`<h2>${a?"Modifica appuntamento":"Nuovo appuntamento"}</h2>
<label class="fl"><span>Cliente</span><select id="agc"${a?" disabled":""}>${C.map(c=>opt(c.id,agNm(c),c.id==sel)).join("")}</select></label>
<div class="two"><label class="fl"><span>Giorno</span><input type="date" id="agd" value="${iso(d0)}" min="${iso(addD(today(),a?-7:0))}"></label><label class="fl"><span>Ora</span><input type="time" id="agt" value="${pad(d0.getHours())}:${pad(d0.getMinutes())}" step="300"></label></div>
<div class="two"><label class="fl"><span>Tipo</span><select id="agk">${Object.entries(AGK).map(([k,l])=>opt(k,l,(a?a.kind:pre&&pre.kind||"vis")==k)).join("")}</select></label><label class="fl"><span>Durata</span><select id="agu">${[15,30,45,60,90,120].map(n=>opt(n,n+" minuti",(a?a.dur:pre&&pre.dur||60)==n)).join("")}</select></label></div>
<label class="fl"><span>Dove (indirizzo o link della videochiamata)</span><input id="agw" maxlength="200" value="${esc(a?a.place:pre&&pre.place||"")}" placeholder="es. Studio, via Roma 10 · oppure https://meet.google.com/…"></label>
<label class="fl"><span>Nota per il cliente (facoltativa)</span><textarea id="agn" rows="2" maxlength="300" placeholder="es. Porta gli ultimi esami del sangue">${esc(a?a.note:"")}</textarea></label>
<p class="xs mu" style="margin:-4px 0 12px">La nota la vede il cliente. Non scrivere dati sanitari: per quelli c’è la cartella. La notifica dice solo giorno, ora e il tuo nome.</p>
${a&&a.st=="mv"?`<p class="sm" style="color:var(--ac);margin:0 0 10px">Il cliente chiede di spostarlo: scegli un nuovo orario e salva.</p>`:""}
<div class="two"><button class="btn" onclick="agSave(${a?a.id:0})">${a?"Salva e avvisa":"Fissa e avvisa"}</button><button class="btn g" onclick="agClose()">Chiudi</button></div>
${a?`<div class="two" style="margin-top:10px"><button class="btn g" onclick="apIcs(${a.id})">${ik("cal",16)} Nel mio calendario</button><button class="btn g" style="color:var(--ac)" onclick="agDel(${a.id},this)">Annulla appuntamento</button></div>`:""}`);$("shc").classList.remove("cx")}
async function agSave(id){const d=$("agd").value,t=$("agt").value;if(!d||!t){toast("Scegli giorno e ora");return}const at=new Date(d+"T"+t).getTime();if(!Number.isFinite(at)){toast("Data non valida");return}
 if(!id&&at<Date.now()-5*60000){toast("L’orario è già passato");return}
 const r=await api("appt/save","POST",{id:id||undefined,client:Number($("agc").value),at,dur:Number($("agu").value),kind:$("agk").value,place:$("agw").value.trim(),note:$("agn").value.trim()});
 if(!r.ok){toast(r.d.e||"Non riuscito");return}toast(id?"Aggiornato: il cliente è stato avvisato":"Fissato: il cliente è stato avvisato");await agLoad(1);agClose();rd();fbAsk("ap")}
async function agDel(id,b){if(b&&!b.dataset.sure){b.dataset.sure=1;b.textContent="Tocca di nuovo per annullarlo";return}const r=await api("appt/act","POST",{id,a:"x"});if(!r.ok){toast(r.d.e||"Non riuscito");return}toast("Annullato: il cliente è stato avvisato");await agLoad(1);agClose();rd()}

/* ---- demo: appuntamenti inventati, solo in memoria ---- */
function agDapi(pp,b,D,ok,ko){const now=Date.now(),at=(d,h,m=0)=>{const x=addD(today(),d);x.setHours(h,m,0,0);return x.getTime()};
 if(!D.appt){const ids=D.clients.map(c=>c.id),K=["vis","ctl","vid","all","ctl"];let n=1;D.appt=[];
  [[0,17,30,"ok"],[1,10,0,"set"],[2,18,0,"mv"],[3,9,30,"ok"],[5,16,0,"set"],[9,11,0,"set"]].forEach(([d,h,m,s],i)=>{const t=at(d,h,m);if(t>now-36e5)D.appt.push({id:n++,client:ids[i%ids.length],at:t,dur:i%2?30:60,kind:K[i%K.length],place:i==2?"https://meet.example.com/demo":"Studio",note:"",st:s})})}
 if(pp=="appt/list")return ok({me:[],pro:clone(D.appt)});
 if(Number(b.pro)<0&&D.st){const L=D.st.xa;if(pp=="appt/save"){const x=b.id?L.find(a=>a.id==b.id):null,v={pro:Number(b.pro),client:Number(b.client),at:Number(b.at),dur:Number(b.dur)||60,kind:b.kind,place:String(b.place||""),note:String(b.note||""),st:"set"};if(x)Object.assign(x,v);else L.push({id:990+L.length,...v})}return ok({ok:1})}
 if(pp=="appt/act"&&D.st&&D.st.xa.some(a=>a.id==b.id)){D.st.xa.find(a=>a.id==b.id).st=b.a;return ok({ok:1})}
 if(pp=="appt/save"){const at2=Number(b.at);if(!Number.isFinite(at2))return ko("Data non valida");const x=b.id?D.appt.find(a=>a.id==b.id):null,v={client:Number(b.client),at:at2,dur:Number(b.dur)||60,kind:b.kind,place:String(b.place||"").slice(0,200),note:String(b.note||"").slice(0,300),st:"set"};
  if(x)Object.assign(x,v);else D.appt.push({id:Math.max(0,...D.appt.map(a=>a.id))+1,...v});return ok({ok:1})}
 if(pp=="appt/act"){const x=D.appt.find(a=>a.id==b.id);if(x)x.st=b.a;return ok({ok:1})}
 return ko("?",404)}
