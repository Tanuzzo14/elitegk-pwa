"use strict";
/* ---------- cartella clinica nutrizionale (solo per chi segue l'alimentazione) ----------
   Dati in links.info.clin, visibili solo ai professionisti collegati per l'alimentazione.
   Gli intervalli di riferimento degli esami li inserisce il professionista dal referto: l'app non ne inventa. */
Object.assign(IK,{
 steth:'<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
 flask:'<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.3 21.5h11.4a2 2 0 0 0 1.8-3L14 9V3"/><path d="M7.5 15h9"/>',
 pill:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="m9.2 9.2 5.6 5.6"/>',
 body:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7v7M8 9.5h8M10 21l2-7 2 7"/>',
 clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
 print:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'});
const CLR=[["dietologo","Medico dietologo"],["endocrinologo","Endocrinologo"],["diabetologo","Diabetologo"],["biologo","Biologo nutrizionista"],["dietista","Dietista"],["psicologo","Psicologo / psicoterapeuta"],["mmg","Medico di medicina generale"],["cardiologo","Cardiologo"],["gastro","Gastroenterologo"],["chirurgo","Chirurgo bariatrico"],["fisio","Fisioterapista"],["pt","Personal trainer / chinesiologo"],["medsport","Medico dello sport"],["osteo","Osteopata"],["prep","Preparatore atletico"],["altro","Altra figura"]];
const CLRn=k=>(CLR.find(r=>r[0]==k)||[0,k||"Figura"])[1];
// esami: nome, unità più usata nei referti italiani, gruppo. Nessun valore di riferimento predefinito.
const LAB=[
 ["gl","Glicemia a digiuno","mg/dL","Metabolismo"],["hba1c","Emoglobina glicata (HbA1c)","%","Metabolismo"],["ins","Insulina a digiuno","µU/mL","Metabolismo"],
 ["ct","Colesterolo totale","mg/dL","Lipidi"],["ldl","Colesterolo LDL","mg/dL","Lipidi"],["hdl","Colesterolo HDL","mg/dL","Lipidi"],["tg","Trigliceridi","mg/dL","Lipidi"],
 ["tsh","TSH","mUI/L","Tiroide"],["ft4","FT4","ng/dL","Tiroide"],
 ["alt","ALT (GPT)","U/L","Fegato"],["ast","AST (GOT)","U/L","Fegato"],["ggt","Gamma GT","U/L","Fegato"],
 ["crea","Creatinina","mg/dL","Rene"],["uric","Acido urico","mg/dL","Rene"],
 ["hb","Emoglobina","g/dL","Ferro e sangue"],["ferr","Ferritina","ng/mL","Ferro e sangue"],
 ["vitd","Vitamina D (25-OH)","ng/mL","Vitamine"],["b12","Vitamina B12","pg/mL","Vitamine"],["fol","Folati","ng/mL","Vitamine"],
 ["na","Sodio","mmol/L","Elettroliti"],["k","Potassio","mmol/L","Elettroliti"],["pcr","Proteina C reattiva","mg/L","Infiammazione"],
 ["pas","Pressione sistolica","mmHg","Pressione"],["pad","Pressione diastolica","mmHg","Pressione"]];
const LABm=Object.fromEntries(LAB.map(x=>[x[0],x]));
const BIAF=[["w","Peso","kg"],["fm","Massa grassa","%"],["ffm","Massa magra (FFM)","kg"],["mm","Massa muscolare","kg"],["tbw","Acqua corporea totale","%"],["pa","Angolo di fase","°"],["vf","Grasso viscerale","livello"],["vita","Circonferenza vita","cm"],["fian","Circonferenza fianchi","cm"],["pl","Somma delle pliche","mm"]];
const BIM={bia:"BIA",pli:"Plicometro",met:"Metro",bil:"Bilancia"},MDEP=["fm","ffm","mm","tbw","pa","vf"];
const VIST=[["prima","Prima visita"],["ctrl","Controllo"],["tele","Televisita"],["bia","Solo misure (BIA)"],["equipe","Riunione d’équipe"]];
const GLP=/semaglutide|tirzepatide|liraglutide|ozempic|wegovy|mounjaro|saxenda|glp-?1/i;
const clNum=v=>{const x=parseFloat(String(v??"").replace(",","."));return Number.isFinite(x)?x:null};
const clOf=()=>{const c=(CX&&CX.c&&CX.c.info&&CX.c.info.clin)||{};return{h:c.h??null,an:c.an||{},dx:c.dx||"",meds:c.meds||[],bia:(c.bia||[]).slice().sort((a,b)=>a.d<b.d?-1:1),labs:c.labs||[],team:c.team||[],vis:(c.vis||[]).slice().sort((a,b)=>a.d<b.d?-1:1),next:c.next||null,ref:c.ref||[],goal:c.goal||{}}};
async function clSave(patch){const cur=(CX.c.info&&CX.c.info.clin)||{};await cxSaveInfo({clin:{...cur,...patch}})}
const clDt=s=>{if(!s)return"—";const d=pd(s);return d.getDate()+" "+["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"][d.getMonth()]+" "+d.getFullYear()};
const clTo=s=>s?Math.round((pd(s)-today())/864e5):null;
// ultimo valore di ogni esame con lo stato rispetto all'intervallo del referto
function labLast(L){const by={};for(const x of L){if(x.v==null)continue;(by[x.k]=by[x.k]||[]).push(x)}for(const k in by)by[k].sort((a,b)=>a.d<b.d?-1:1);
 return Object.entries(by).map(([k,a])=>{const l=a[a.length-1],out=(l.lo!=null&&l.v<l.lo)?"low":(l.hi!=null&&l.v>l.hi)?"high":(l.lo!=null||l.hi!=null)?"ok":"nr";return{k,a,l,out}})}
function clStats(){const C=clOf(),lb=C.bia[C.bia.length-1],fb=C.bia[0],F=CX.D&&CX.D.f,wl=lb&&lb.w!=null?lb.w:(F&&F.wp&&F.wp.length?F.wp[F.wp.length-1][1]:null),bmi=C.h&&wl?wl/((C.h/100)**2):null;
 const LL=labLast(C.labs),out=LL.filter(x=>x.out=="low"||x.out=="high"),nx=clTo(C.next),whtr=C.h&&lb&&lb.vita?lb.vita/C.h:null;return{C,lb,fb,wl,bmi,LL,out,nx,whtr}}

// può scrivere? accordo accettato e consenso del cliente valido
const dpaDone=()=>!!(PD&&PD.pro&&PD.pro.dpa&&PD.pro.dpa==PD.pro.dver);
const csOf=(c,k)=>((c&&c.cs)||{})[k]||{};
const clCan=(k)=>dpaDone()&&csOf(CX.c,k||(CX.tab=="at"?"ath":"clin")).st=="ok";
function clGate(kind){const c=CX.c,st=csOf(c,kind).st,at=csOf(c,kind).at,nm=esc((c.info&&c.info.name)||c.username),K=kind=="clin"?"cartella nutrizionale":"scheda atletica";
 if(!dpaDone())return`<section class="card clgate"><h3>${ik("clip",18)} Prima di registrare dati sanitari</h3><p class="sm">La ${K} contiene dati sulla salute. Per usarla accetti una volta l’accordo sul trattamento dei dati: tu sei titolare dei dati dei tuoi clienti, Zeno Fit li conserva per tuo conto.</p><button class="btn" onclick="clDpa()">Leggi e accetta l’accordo</button></section>`;
 if(st=="ok")return"";
 const msg={ask:`Richiesta inviata${at?" il "+dIT(iso(new Date(at))):""}: in attesa che ${nm} legga e decida.`,old:"Il testo dell’informativa è cambiato: il cliente deve rileggerlo.",rev:`${nm} ha revocato il consenso${at?" il "+dIT(iso(new Date(at))):""}. Quello che c’era resta consultabile, ma non puoi aggiungere dati.`,no:`${nm} non ha dato il consenso. Puoi seguirlo come sempre, senza ${K}.`}[st]||`Per registrare la ${K} serve il consenso di ${nm}. Riceve una notifica, legge l’informativa nell’app e decide.`;
 return`<section class="card clgate ${st=="rev"||st=="no"?"w":""}"><h3>${ik("clip",18)} Consenso del cliente</h3><p class="sm">${msg}</p><div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn sm" onclick="clAsk('${kind}')">${st=="ask"?"Invia di nuovo":"Chiedi il consenso"}</button><button class="btn g sm" onclick="clPreview('${kind}')">Cosa legge il cliente</button></div></section>`}
function clDpa(){const v=esc(PD.pro.dver||"");clInline(`<h2 style="margin-top:0">Accordo sul trattamento dei dati</h2>${DPA_TXT}<p class="xs mu">Versione ${v}.</p><div class="two"><button class="btn" onclick="dpaOk('${v}')">Accetto l’accordo</button><button class="btn g" onclick="this.closest('.cxed').remove()">Non ora</button></div>`)}
async function clAsk(kind){const r=await api("pro/consent/ask","POST",{client:CX.c.id,kind});if(!r.ok){toast(r.d.e||"Non riuscito");return}CX.c.cs=CX.c.cs||{};CX.c.cs[kind]={st:r.d.st,at:Date.now()};toast(r.d.st=="ok"?"Il consenso c’è già ✓":"Richiesta inviata ✓");cxDraw(1)}
// riquadro dentro la scheda del cliente (il foglio laterale è già occupato dalla scheda stessa)
function clInline(h){document.querySelectorAll(".cxed").forEach(e=>e.remove());const box=document.createElement("div");box.className="cxed";box.innerHTML=`<div class="card clread">${h}</div>`;const host=document.querySelector(".cxb");if(!host){sheet(h);return}host.prepend(box);$("shc").scrollTop=0}
function clPreview(kind){const nm=(PD&&PD.pro&&PD.pro.name)||"Il tuo professionista";clInline(`<p class="xs mu" style="margin:0 0 6px">Anteprima: è quello che legge il cliente</p><h2 style="margin-top:0">Consenso per ${KT[kind]}</h2>${infoTxt(kind,nm)}<button class="btn g" onclick="this.closest('.cxed').remove()">Chiudi l’anteprima</button>`)}
async function clWipe(kind){const K=kind=="clin"?"la cartella nutrizionale e i suoi allegati":"la scheda atletica";if(!confirm("Eliminare "+K+" di questo cliente? Non si può annullare."))return;
 const r=await api("pro/health/del","POST",{client:CX.c.id,kind});if(!r.ok){toast(r.d.e||"Non riuscito");return}CX.c.info=r.d.info;toast("Eliminata");cxDraw(1)}
function cxCl(){setTimeout(clFilesLoad,0);const{c}=CX,S=clStats(),C=S.C,glp=C.meds.some(m=>GLP.test(m.n||"")),refOpen=C.ref.filter(r=>r.st!="f");
 const k=[cxK("BMI",S.bmi?n1(S.bmi):"—",C.h?`altezza ${C.h} cm${S.wl?" · "+n1(S.wl)+" kg":""}`:`<button class="lk" onclick="clEdAn()">inserisci l’altezza</button>`,"body","linear-gradient(135deg,#0B1F3A,#17406D)"),
  cxK("MASSA GRASSA",S.lb&&S.lb.fm!=null?n1(S.lb.fm)+"<small>%</small>":"—",S.fb&&S.lb&&S.fb!==S.lb&&S.fb.fm!=null&&S.lb.fm!=null?`${S.lb.fm-S.fb.fm>0?"+":""}${n1(S.lb.fm-S.fb.fm)} punti dal ${clDt(S.fb.d)}`:"dall’ultima BIA","spark","linear-gradient(135deg,#1F9D55,#0E9F8E)"),
  cxK("ESAMI FUORI RANGE",S.LL.length?String(S.out.length):"—",S.LL.length?`su ${S.LL.length} con l’ultimo valore`:"nessun esame inserito","flask",S.out.length?"linear-gradient(135deg,#D64545,#E8590C)":"linear-gradient(135deg,#2F6FDB,#6C63D9)"),
  cxK("PROSSIMO CONTROLLO",C.next?(S.nx<0?`<span style="color:#D64545">scaduto</span>`:S.nx==0?"oggi":S.nx+" g"):"—",C.next?clDt(C.next)+(S.nx<0?" · da riprogrammare":""):`<button class="lk" onclick="clEdVis()">fissalo</button>`,"cal","linear-gradient(135deg,#E8590C,#E3A008)")];
 const ro=!clCan(),has=!!(c.info&&c.info.clin),gate=clGate("clin");
 if(!has&&ro)return gate+`<section class="card"><h3>Cosa contiene la cartella</h3><p class="sm">Équipe di cura e consulti, anamnesi, farmaci e integratori, composizione corporea con obiettivi, esami con gli intervalli del referto, visite e prossimo controllo, referti allegati, relazione stampabile e accesso in sola lettura per i medici che approvi insieme al cliente.</p></section>`;
 return gate+`<div class="${ro?"clro":""}"><div class="clbar"><div><b>${ik("clip",18)} Cartella nutrizionale di ${esc((c.info&&c.info.name)||c.username)}</b><small>Dati sanitari: li vedono solo i professionisti che seguono l’alimentazione di questo cliente. Il cliente non li vede.</small></div><button class="btn g" onclick="clPrint()">${ik("print",17)} Relazione per l’équipe</button></div>
<div class="cxkp">${k.join("")}</div>
${glp?`<div class="clal">${ik("pill",18)}<span><b>Terapia farmacologica per il peso in corso.</b> Coordina il piano alimentare con il medico che l’ha prescritta.</span></div>`:""}
${S.out.length?`<div class="clal w">${ik("alert",18)}<span><b>Fuori dall’intervallo del referto:</b> ${S.out.map(x=>`${esc(LABm[x.k]?LABm[x.k][1]:x.k)} ${n1(x.l.v)} ${esc(LABm[x.k]?LABm[x.k][2]:"")} (${x.out=="high"?"alto":"basso"})`).join(" · ")}</span></div>`:""}
<div class="cxg2">${clTeam(C,refOpen)}${clNext(C,refOpen)}</div>
${clFilesBox()}
${clBia(C,S,{sh:(c.xs&&c.xs.meas)||[],ctl:measCtl()})}
${tnCard()}${pnFrom()}
${clLabs(C,S)}
<div class="cxg2">${clAnam(C)}${clMeds(C)}</div>
${clTimeline(C)}<p class="xs mu" style="text-align:right"><button class="lk" style="color:#D64545" onclick="clWipe('clin')">Elimina la cartella</button></p></div>`}

function clTeam(C,R){return `<section class="card"><div class="ch"><h3>${ik("users",18)} Équipe di cura</h3><button class="lk" onclick="clEdTeam()">+ Aggiungi</button></div>
${C.team.length?`<div class="clteam">${C.team.map((t,i)=>`<div class="cltm"><span class="clav">${esc((t.n||CLRn(t.r)).trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase())}</span><span class="f1"><b>${esc(t.n||"—")}</b><small>${esc(CLRn(t.r))}${t.c?" · "+esc(t.c):""}</small>${t.note?`<em>${esc(t.note)}</em>`:""}</span><span class="clta"><button class="lk" onclick="clEdShare(${i})">Accesso</button><button class="lk" onclick="clEdRef(${i})">Consulto</button><button class="lk mu" onclick="clEdTeam(${i})">Modifica</button></span></div>`).join("")}</div>`:`<p class="sm mu">Aggiungi le figure che seguono questo paziente con te: medico dietologo, endocrinologo, psicologo, medico di base, personal trainer. Ognuna con il suo contatto.</p>`}
<div id="clrefs">${clRefList(C,R)}</div></section>`}

function clNext(C,R){const up=C.vis.filter(v=>v.d>=iso(today())),last=C.vis.filter(v=>v.d<iso(today())).slice(-1)[0];
 return `<section class="card"><div class="ch"><h3>${ik("cal",18)} Visite e controlli</h3><span class="row" style="gap:14px"><button class="lk" onclick="agEd(0,CX.c.id)">Fissa in agenda</button><button class="lk" onclick="clEdVis()">+ Visita</button></span></div>
<div class="clnx"><div><small>Ultima visita</small><b>${last?clDt(last.d):"—"}</b><em>${last?esc((VIST.find(t=>t[0]==last.t)||[0,"Visita"])[1]):"nessuna registrata"}</em></div><div><small>Prossimo controllo</small><b>${C.next?clDt(C.next):"da fissare"}</b><em>${C.next?(clTo(C.next)<0?"scaduto":"tra "+clTo(C.next)+" giorni"):""}</em></div></div>
${last&&last.note?`<p class="sm" style="margin:10px 0 0;white-space:pre-wrap"><b>Note dell’ultima visita:</b> ${esc(last.note)}</p>`:""}
${up.length?`<p class="sm b" style="margin:12px 0 6px">In agenda</p>${up.map(v=>`<div class="cxrw"><span class="f1">${esc((VIST.find(t=>t[0]==v.t)||[0,"Visita"])[1])}</span><b>${clDt(v.d)}</b></div>`).join("")}`:""}
${C.dx?`<p class="sm" style="margin:12px 0 0;white-space:pre-wrap"><b>Condizioni note:</b> ${esc(C.dx)}</p>`:""}</section>`}

// misure: le proprie più quelle condivise dagli altri professionisti del cliente (con il suo consenso)
function clBia(C,S,o={}){const at=!!o.at,sh=(o.sh||[]).flatMap(x=>x.rows.map(r=>({...r,_f:x.from}))),B=[...C.bia.map(b=>({...b,_o:1})),...sh].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),ser=k=>B.map(b=>b[k]??null),has=k=>B.some(b=>b[k]!=null),G=C.goal||{},last=B[B.length-1];
 const gl=[["w","Peso","kg",-1],["fm","Massa grassa","%",-1],["vita","Vita","cm",-1]].filter(([k])=>G[k]!=null).map(([k,n,u])=>{const R0=B.filter(b=>b[k]!=null),lm=R0.length?R0[R0.length-1].m:null,R=MDEP.includes(k)?R0.filter(b=>(b.m||"")==(lm||"")):R0,st=R.length?R[0][k]:null,cu=R.length?R[R.length-1][k]:null;if(st==null||cu==null)return`<div class="clgo"><span>${n}</span><b>obiettivo ${n1(G[k])} ${u}</b><em>servono misure</em></div>`;
  const tot=st-G[k],done=st-cu,p=tot?Math.max(0,Math.min(100,100*done/tot)):100;return`<div class="clgo"><span>${n}: ${n1(cu)} → ${n1(G[k])} ${u}</span><div class="bar"><i style="width:${p}%"></i></div><em>${Math.round(p)}% del percorso · partenza ${n1(st)} ${u}</em></div>`}).join("");
 return `<section class="card"><div class="ch"><h3>${ik("body",18)} Composizione corporea</h3><span>${at?"":`<button class="lk" onclick="clEdGoal()">Obiettivi</button> · `}<button class="lk" onclick="clEdBia()">+ Misura</button></span></div>${o.ctl||""}
${B.length?`<div class="clsp">${BIAF.filter(([k])=>has(k)).map(([k,n,u])=>{
  // grasso, magra, acqua, angolo di fase e viscerale cambiano con lo strumento: l’andamento usa solo misure fatte con lo stesso metodo dell’ultima
  const R0=B.filter(b=>b[k]!=null),lm=R0[R0.length-1].m,R=MDEP.includes(k)?R0.filter(b=>(b.m||"")==(lm||"")):R0,v=R.map(b=>b[k]),l=v[v.length-1],f=v[0];
  return`<div><small>${n}${MDEP.includes(k)&&lm?` · ${BIM[lm]}`:""}</small><b>${n1(l)} <i>${u}</i></b><em>${v.length>1?(l-f>0?"+":"")+n1(l-f)+" "+u+" dal "+clDt(R[0].d):"una misura"}${R.length<R0.length?" · stesso metodo":""}</em>${v.length>1?cxSpark(v,150,34,k=="fm"||k=="vf"||k=="vita"||k=="pl"?"#E8590C":"#2F6FDB"):""}</div>`}).join("")}</div>
${S.whtr?`<p class="xs mu" style="margin:6px 0 0">Rapporto vita/altezza (WHtR): <b>${S.whtr.toFixed(2).replace(".",",")}</b> · calcolato dall’ultima circonferenza vita e dall’altezza.</p>`:""}
${gl?`<div class="clgl">${gl}</div>`:""}
<details style="margin-top:10px"><summary class="sm b">Tutte le misure (${B.length})</summary><div class="tw"><table class="cltb"><thead><tr><th>Data</th><th>Metodo</th>${BIAF.filter(([k])=>has(k)).map(([,n,u])=>`<th>${n}<small>${u}</small></th>`).join("")}<th></th></tr></thead><tbody>${B.slice().reverse().map(b=>`<tr><td>${clDt(b.d)}</td><td>${BIM[b.m]||"—"}</td>${BIAF.filter(([k])=>has(k)).map(([k])=>`<td>${b[k]!=null?n1(b[k]):"—"}</td>`).join("")}<td>${b._o?`<button class="lk mu" onclick="clDel('bia','${b.d}')">Togli</button>`:`<small class="mu">da ${esc(b._f)}</small>`}</td></tr>`).join("")}</tbody></table></div></details>`
:`<p class="sm mu">Inserisci peso, circonferenze, somma delle pliche o i valori della bioimpedenziometria (BIA). Con due misure compaiono gli andamenti${at?"":" e gli obiettivi"}.</p>`}${sh.length?`<p class="xs mu" style="margin:8px 0 0">Comprende ${sh.length} misur${sh.length==1?"a":"e"} condivis${sh.length==1?"a":"e"} da ${[...new Set(sh.map(x=>x._f))].map(esc).join(", ")}, con il consenso del cliente.</p>`:""}</section>`}

function clLabs(C,S){const L=S.LL,G=[...new Set(LAB.map(x=>x[3]))];
 return `<section class="card"><div class="ch"><h3>${ik("flask",18)} Esami e parametri</h3><button class="lk" onclick="clEdLab()">+ Esami</button></div>
${L.length?`<div class="cllg">${G.map(g=>{const it=L.filter(x=>LABm[x.k]&&LABm[x.k][3]==g);return it.length?`<div><p class="xs b mu" style="margin:0 0 6px;letter-spacing:.06em;text-transform:uppercase">${g}</p>${it.map(x=>{const M=LABm[x.k],vs=x.a.map(y=>y.v),pv=x.a.length>1?x.a[x.a.length-2]:null;return`<div class="cllb ${x.out}"><span class="f1"><b>${esc(M[1])}</b><small>${x.l.lo!=null||x.l.hi!=null?"referto: "+(x.l.lo!=null?n1(x.l.lo):"…")+"–"+(x.l.hi!=null?n1(x.l.hi):"…")+" "+esc(M[2]):"intervallo non inserito"} · ${clDt(x.l.d)}</small></span>${vs.length>1?cxSpark(vs,64,24,x.out=="high"||x.out=="low"?"#D64545":"#2F6FDB"):""}<span class="cllv"><b>${n1(x.l.v)}</b><small>${esc(M[2])}${pv?` · prima ${n1(pv.v)}`:""}</small></span></div>`}).join("")}</div>`:""}).join("")}</div>
${L.some(x=>x.k=="gl")&&L.some(x=>x.k=="ins")?(()=>{const g=L.find(x=>x.k=="gl").l,i=L.find(x=>x.k=="ins").l;return g.d==i.d?`<p class="xs mu" style="margin:8px 0 0">HOMA-IR (glicemia × insulina / 405, stesso prelievo del ${clDt(g.d)}): <b>${n1(g.v*i.v/405)}</b>. Va interpretato dal medico.</p>`:""})():""}`
:`<p class="sm mu">Inserisci gli esami dal referto: glicemia, emoglobina glicata, profilo lipidico, tiroide, fegato, ferro, vitamina D, pressione. Copia anche l’intervallo di riferimento del laboratorio: l’app segnala solo i valori fuori da quell’intervallo.</p>`}</section>`}

function clAnam(C){const A=C.an,row=(l,v)=>v?`<p class="sm" style="margin:8px 0 0;white-space:pre-wrap"><b>${l}:</b> ${esc(v)}</p>`:"";
 return `<section class="card"><div class="ch"><h3>${ik("steth",18)} Anamnesi</h3><button class="lk" onclick="clEdAn()">Modifica</button></div>
${A.pat||A.fam||A.life||A.obj||C.h?`${C.h?`<p class="sm" style="margin:0"><b>Altezza:</b> ${C.h} cm</p>`:""}${row("Patologica",A.pat)}${row("Familiare",A.fam)}${row("Stile di vita, sonno, lavoro",A.life)}${row("Obiettivi clinici",A.obj)}`:`<p class="sm mu">Anamnesi patologica e familiare, stile di vita, obiettivi clinici concordati.</p>`}</section>`}
function clMeds(C){return `<section class="card"><div class="ch"><h3>${ik("pill",18)} Farmaci e integratori</h3><button class="lk" onclick="clEdMed()">+ Aggiungi</button></div>
${C.meds.length?C.meds.map((m,i)=>`<div class="cxrw"><span class="f1"><b>${esc(m.n)}</b>${m.dose?` · ${esc(m.dose)}`:""}<small style="display:block" class="xs mu">${m.k=="i"?"integratore":"farmaco"}${m.note?" · "+esc(m.note):""}</small></span><button class="lk mu" onclick="clEdMed(${i})">Modifica</button></div>`).join(""):`<p class="sm mu">Terapie in corso e integratori, con dose e medico che li ha prescritti.</p>`}</section>`}
function clTimeline(C){const E=[...C.vis.map(v=>({d:v.d,i:"cal",t:(VIST.find(t=>t[0]==v.t)||[0,"Visita"])[1],s:v.note||""})),...C.bia.map(b=>({d:b.d,i:"body",t:"Misure corporee",s:[b.w!=null?n1(b.w)+" kg":"",b.fm!=null?"MG "+n1(b.fm)+"%":"",b.vita!=null?"vita "+n1(b.vita)+" cm":""].filter(Boolean).join(" · ")})),
 ...Object.entries(C.labs.reduce((a,x)=>{(a[x.d]=a[x.d]||[]).push(x);return a},{})).map(([d,a])=>({d,i:"flask",t:"Esami",s:a.map(x=>(LABm[x.k]?LABm[x.k][1]:x.k)+" "+n1(x.v)).slice(0,5).join(" · ")+(a.length>5?" …":"")})),
 ...C.ref.map(r=>({d:r.d,i:"users",t:"Consulto: "+CLRn(r.to),s:r.why}))].filter(e=>e.d).sort((a,b)=>a.d<b.d?1:-1).slice(0,30);
 return E.length?`<section class="card"><div class="ch"><h3>Diario del percorso</h3><span>${E.length} eventi</span></div><div class="cltl">${E.map(e=>`<div><span class="clti">${ik(e.i,15)}</span><span class="f1"><b>${esc(e.t)}</b><small>${clDt(e.d)}</small>${e.s?`<em>${esc(e.s)}</em>`:""}</span></div>`).join("")}</div></section>`:""}

/* ---------- editor ---------- */
function clBox(title,body,save){if(!clCan()){toast(!dpaDone()?"Prima accetta l’accordo sul trattamento dei dati":"Serve il consenso del cliente");return}document.querySelectorAll(".cxed").forEach(e=>e.remove());const box=document.createElement("div");box.className="cxed";
 box.innerHTML=`<div class="card"><h3 style="margin:0 0 10px">${title}</h3>${body}<p class="sm" id="cler" style="color:#D64545;min-height:16px;margin:6px 0 0"></p><div class="two"><button class="btn" id="clok">Salva</button><button class="btn g" onclick="this.closest('.cxed').remove()">Annulla</button></div></div>`;
 document.querySelector(".cxb").prepend(box);$("shc").scrollTop=0;box.querySelector("#clok").onclick=async()=>{const e=await save(box);if(typeof e=="string"){box.querySelector("#cler").textContent=e;return}};const f=box.querySelector("input,textarea,select");f&&f.focus()}
const clFl=(id,l,v,a="")=>`<label class="fl"><span>${l}</span><input id="${id}" value="${esc(v??"")}" ${a}></label>`;
const clTa=(id,l,v,ph="")=>`<label class="fl"><span>${l}</span><textarea id="${id}" rows="3" maxlength="1500" placeholder="${esc(ph)}">${esc(v||"")}</textarea></label>`;
const clSel=(id,l,opts,v)=>`<label class="fl"><span>${l}</span><select id="${id}">${opts.map(([k,n])=>`<option value="${k}" ${k==v?"selected":""}>${esc(n)}</option>`).join("")}</select></label>`;
const clGv=(b,id)=>(b.querySelector("#"+id)||{}).value?.trim()??"";
const clOkD=s=>/^\d{4}-\d{2}-\d{2}$/.test(s);
function clEdTeam(i){const C=clOf(),t=i!=null?C.team[i]:{r:"endocrinologo"};
 clBox(i!=null?"Modifica figura dell’équipe":"Aggiungi all’équipe",clSel("clr","Ruolo",CLR,t.r)+clFl("cln","Nome","" + (t.n||""),'maxlength="80" placeholder="es. Dott. Luca Bianchi"')+clFl("clc","Contatto (email, telefono o struttura)",t.c,'maxlength="120"')+clFl("clno","Nota",t.note,'maxlength="200" placeholder="es. segue la terapia tiroidea, controllo ogni 6 mesi"')+(i!=null?`<button class="lk" style="color:#D64545;margin-top:6px" onclick="clTeamDel(${i})">Togli dall’équipe</button>`:""),
 async b=>{const n=clGv(b,"cln");if(!n)return"Scrivi il nome";const T=C.team.slice(),o={r:clGv(b,"clr"),n,c:clGv(b,"clc"),note:clGv(b,"clno")};if(i!=null)T[i]=o;else T.push(o);await clSave({team:T})})}
async function clTeamDel(i){const C=clOf();if(!confirm("Togliere questa figura dall’équipe?"))return;const T=C.team.slice();T.splice(i,1);await clSave({team:T})}
function clEdRef(i){const C=clOf(),t=C.team[i]||{};clBox("Richiesta di consulto a "+esc(t.n||CLRn(t.r)),clTa("clw","Motivo del consulto","", "es. TSH alto all’ultimo controllo: valutare la terapia prima di ridurre le calorie"),
 async b=>{const w=clGv(b,"clw");if(!w)return"Scrivi il motivo";const ref=[...C.ref,{d:iso(today()),to:t.r,tn:t.n||"",tc:t.c||"",why:w,st:"i"}];await clSave({ref});setTimeout(()=>clRefSend(ref.length-1),350)})}
/* ---- consulti: messaggio già pronto da mandare dal proprio telefono, risposta registrata dal professionista ----
   Stati: i da inviare · a inviato (sd = data dell'invio, n = invii) · f chiuso (ans = {d, t} risposta registrata). Nessun esterno entra nell'app:
   la risposta può arrivare su WhatsApp/email (la registra il Pro) o dalla pagina del link con password (la trova sotto, «Usa come risposta»). */
const clRefDays=r=>dd(pd(r.sd||r.d),today());
function clRefList(C,R){const done=C.ref.filter(r=>r.st=="f").slice(-6).reverse(),reps=(CX.fl&&CX.fl.ind)||[];
 return`${R.length?`<p class="sm b" style="margin:12px 0 6px">Consulti aperti</p>${R.map(r=>{const i=C.ref.indexOf(r),dd0=clRefDays(r),late=r.st=="a"&&dd0>=7,rp=reps.filter(x=>x.role==r.to&&x.created>=pd(r.d).getTime());
  return`<div class="clref${late?" late":""}"><span class="f1"><b>${esc(r.tn||CLRn(r.to))}</b> · ${esc(r.why)}<small>${r.st=="a"?`inviato il ${clDt(r.sd||r.d)}${r.n>1?" ("+r.n+" invii)":""} · ${late?`<b style="color:var(--ac)">senza risposta da ${dd0} giorni</b>`:"in attesa di risposta"}`:`creato il ${clDt(r.d)} · da inviare`}</small>${rp.length?`<em class="clrp">↩ Risposta dal link, ${clDt(iso(new Date(rp[0].created)))}: ${esc(rp[0].text)}</em>`:""}</span>
  <span class="clta"><button class="lk" onclick="clRefSend(${i})">${r.st=="i"?"Invia":late?"Sollecita":"Rinvia"}</button><button class="lk" onclick="clRefAns(${i}${rp.length?`,${rp[0].id}`:""})">Registra la risposta</button></span></div>`}).join("")}`:""}
${reps.filter(x=>!R.some(r=>r.to==x.role)).slice(0,3).map(x=>`<div class="clref"><span class="f1"><b>↩ ${esc(x.name)}</b> · ${esc(CLRn(x.role))}<small>risposta dal link del ${clDt(iso(new Date(x.created)))}</small><em class="clrp">${esc(x.text)}</em></span></div>`).join("")}
${done.length?`<details class="clhist"><summary class="sm">Consulti chiusi (${C.ref.filter(r=>r.st=="f").length})</summary>${done.map(r=>`<div class="clref"><span class="f1"><b>${esc(r.tn||CLRn(r.to))}</b> · ${esc(r.why)}<small>${clDt(r.d)}${r.ans?" · risposta del "+clDt(r.ans.d):""}</small>${r.ans&&r.ans.t?`<em class="clrp">${esc(r.ans.t)}</em>`:""}</span></div>`).join("")}</details>`:""}`}
// componi il messaggio: motivo + solo i dati che il professionista sceglie
function clRefMsg(i,f){const C=clOf(),S=clStats(),r=C.ref[i],c=CX.c,nm=(c.info&&c.info.name)||c.username,pro=(PD&&PD.pro&&PD.pro.name)||me.username,L=[];
 L.push(`${r.st=="a"?"Buongiorno, le riscrivo per il consulto che le avevo chiesto il "+clDt(r.sd||r.d)+".":"Buongiorno"+(r.tn?" "+r.tn:"")+", sono "+pro+" e seguo "+nm+" per l’alimentazione."}`);
 L.push(`Le chiedo un parere su ${nm}: ${r.why}`);
 if(f.dx&&C.dx)L.push(`Condizioni note: ${C.dx}`);
 if(f.meds&&C.meds.length)L.push(`Terapia in corso: ${C.meds.map(m=>m.n+(m.dose?" "+m.dose:"")).join("; ")}`);
 if(f.out&&S.out.length)L.push(`Valori fuori dall’intervallo del referto: ${S.out.map(x=>{const d=LAB.find(y=>y[0]==x.k)||[x.k,x.k,""];return d[1]+" "+String(x.l.v).replace(".",",")+" "+d[2]+" ("+clDt(x.l.d)+")"}).join("; ")}`);
 if(f.w&&S.wl!=null)L.push(`Peso ${n1(S.wl)} kg${S.bmi?", BMI "+n1(S.bmi):""}`);
 L.push(`Grazie, ${pro}`);return L.join("\n\n")}
function clRefSend(i){const C=clOf(),S=clStats(),r=C.ref[i];if(!r)return;const tc=String(r.tc||(C.team.find(t=>t.r==r.to)||{}).c||""),ph=(tc.match(/\+?\d[\d\s]{7,}/)||[""])[0].replace(/\D/g,""),em=(tc.match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[""])[0];
 let pv=false;try{pv=!!localStorage.getItem("zfcpv")}catch(e){}
 const ck=(k,l,on,dis)=>`<label class="clck${dis?" mu":""}"><input type="checkbox" data-k="${k}" ${on?"checked":""} ${dis?"disabled":""} onchange="clRefUpd(${i})"> ${l}</label>`;
 clInline(`<h2 style="margin-top:0">${r.st=="a"?"Sollecita il consulto":"Invia il consulto"}</h2><p class="sm mu" style="margin-top:-4px">A ${esc(r.tn||CLRn(r.to))}${tc?" · "+esc(tc):""}</p>
${pv?"":`<div class="clal"><span aria-hidden="true">🔒</span><span>Il messaggio parte dal tuo telefono con WhatsApp o email: sono dati sanitari, quindi aggiungi solo quelli che servono al consulto e mandalo alla persona giusta.</span></div>`}
<p class="sm b" style="margin:10px 0 4px">Cosa aggiungere al motivo</p><div class="clcks" id="clcks">${ck("out","Valori fuori range"+(S.out.length?" ("+S.out.length+")":""),false,!S.out.length)}${ck("meds","Terapia in corso",false,!C.meds.length)}${ck("dx","Condizioni note",false,!C.dx)}${ck("w","Peso e BMI",false,S.wl==null)}</div>
<label class="fl" style="margin-top:10px"><span>Messaggio (puoi modificarlo)</span><textarea id="clmsg" rows="8">${esc(clRefMsg(i,{}))}</textarea></label>
<div class="clsend"><button class="btn" onclick="clRefGo(${i},'wa','${ph}')">WhatsApp</button><button class="btn g" onclick="clRefGo(${i},'mail','${esc(em)}')">Email</button>${navigator.share?`<button class="btn g" onclick="clRefGo(${i},'share')">Condividi</button>`:""}<button class="btn g" onclick="clRefGo(${i},'copy')">Copia</button></div>
<p class="xs mu">Quando arriva la risposta, tocca «Registra la risposta» sul consulto. Se ti risponde dal link con password, la trovi già lì.</p><button class="lk" onclick="this.closest('.cxed').remove()">Chiudi</button>`)}
function clRefUpd(i){const f={};document.querySelectorAll("#clcks input").forEach(x=>f[x.dataset.k]=x.checked);$("clmsg").value=clRefMsg(i,f)}
async function clRefGo(i,how,to){const t=$("clmsg").value.trim();if(!t)return;try{localStorage.setItem("zfcpv",1)}catch(e){}
 const sub="Richiesta di consulto";
 if(how=="wa")window.open("https://wa.me/"+(to?(to.length<=10?"39"+to:to):"")+"?text="+encodeURIComponent(t),"_blank","noopener");
 else if(how=="mail")location.href="mailto:"+encodeURIComponent(to||"")+"?subject="+encodeURIComponent(sub)+"&body="+encodeURIComponent(t);
 else if(how=="share"){try{await navigator.share({title:sub,text:t})}catch(e){return}}
 else{try{await navigator.clipboard.writeText(t);toast("Messaggio copiato ✓")}catch(e){toast("Copia non riuscita");return}}
 const C=clOf(),R=C.ref.slice(),r=R[i];R[i]={...r,st:"a",sd:iso(today()),n:(r.n||0)+1};await clSave({ref:R});toast(r.st=="a"?"Sollecito segnato ✓":"Consulto segnato come inviato ✓")}
// registra la risposta (arrivata su WhatsApp, email, a voce o dal link): chiude il consulto e resta nella storia; può andare al PT come nota per l'allenamento
function clRefAns(i,rid){const C=clOf(),r=C.ref[i];if(!r)return;const rp=rid?((CX.fl&&CX.fl.ind)||[]).find(x=>x.id==rid):null,pt=others("w");
 clBox("Risposta di "+esc(r.tn||CLRn(r.to)),`<p class="sm mu" style="margin:0 0 8px">Consulto: ${esc(r.why)}</p>`+clTa("clans","Risposta",rp?rp.text:"","Incolla il messaggio o dettalo con il microfono della tastiera")+clFl("clad","Data della risposta",rp?iso(new Date(rp.created)):iso(today()),'type="date"')+
 (pt.length?`<label class="clck" style="margin-top:6px"><input type="checkbox" id="cltn"> Manda anche a ${pt.map(t=>esc(t.name)).join(", ")} come nota per l’allenamento</label><p class="xs mu" style="margin:2px 0 0">Solo con il consenso del cliente alla nota per l’allenamento. Scrivi solo ciò che cambia il modo di allenarlo.</p>`:"")+
 `<p class="xs mu" style="margin-top:8px">Se è un referto, caricalo anche in «Referti allegati».</p>`,
 async b=>{const t=clGv(b,"clans"),d=clGv(b,"clad");if(!t)return"Scrivi la risposta";if(!clOkD(d))return"Data non valida";const R=C.ref.slice();R[i]={...r,st:"f",ans:{d,t}};await clSave({ref:R});
  const x=b.querySelector("#cltn");if(x&&x.checked){const T=(CX.c.info&&CX.c.info.tn)||{};await cxSaveInfo({tn:{...T,con:((T.con?T.con+"\n":"")+"Dal consulto con "+(r.tn||CLRn(r.to))+" ("+clDt(d)+"): "+t).slice(-1500),at:iso(today())}})}})}
async function clRefSt(i,st){const C=clOf(),R=C.ref.slice();R[i]={...R[i],st};await clSave({ref:R})}
function clEdVis(){const C=clOf();clBox("Visita o controllo",clSel("clt","Tipo",VIST,"ctrl")+clFl("cld","Data",iso(today()),'type="date"')+clTa("clvn","Note della visita","","es. Aderenza buona nei giorni feriali, difficoltà nel weekend. Ridotto lo spuntino serale.")+clFl("clnx","Prossimo controllo",C.next||"",'type="date"'),
 async b=>{const d=clGv(b,"cld"),nx=clGv(b,"clnx");if(!clOkD(d))return"Data non valida";await clSave({vis:[...C.vis,{d,t:clGv(b,"clt"),note:clGv(b,"clvn")}],next:clOkD(nx)?nx:C.next})})}
function clEdBia(){const at=CX.tab=="at";clBox("Nuova misura corporea",clFl("clbd","Data",iso(today()),'type="date"')+clSel("clbm","Metodo",Object.entries(BIM),at?"pli":"bia")+`<div class="clfg">${BIAF.map(([k,n,u])=>clFl("clb_"+k,n+" ("+u+")","",'inputmode="decimal"')).join("")}</div><p class="xs mu">Lascia vuoto quello che non hai misurato.</p>`,
 async b=>{const d=clGv(b,"clbd");if(!clOkD(d))return"Data non valida";const o={d,m:clGv(b,"clbm")};let n=0;for(const[k]of BIAF){const v=clNum(clGv(b,"clb_"+k));if(v!=null){o[k]=v;n++}}if(!n)return"Inserisci almeno un valore";
  if(at){const A=(CX.c.info&&CX.c.info.ath)||{};await atSave({bia:[...(A.bia||[]).filter(x=>x.d!=d),o]})}else{const C=clOf();await clSave({bia:[...C.bia.filter(x=>x.d!=d),o]})}})}
function clEdLab(){const G=[...new Set(LAB.map(x=>x[3]))];clBox("Esami dal referto",clFl("clld","Data del prelievo o della misura",iso(today()),'type="date"')+`<p class="xs mu" style="margin:0 0 8px">Per ogni esame scrivi il valore e, se vuoi, l’intervallo di riferimento del laboratorio (min e max) come sul referto.</p>`+G.map(g=>`<details ${g=="Metabolismo"||g=="Lipidi"?"open":""}><summary class="sm b">${g}</summary><div class="cllf">${LAB.filter(x=>x[3]==g).map(([k,n,u])=>`<div><span>${esc(n)} <small>${esc(u)}</small></span><input id="cll_${k}" inputmode="decimal" placeholder="valore"><input id="cllo_${k}" inputmode="decimal" placeholder="min"><input id="clhi_${k}" inputmode="decimal" placeholder="max"></div>`).join("")}</div></details>`).join(""),
 async b=>{const C=clOf(),d=clGv(b,"clld");if(!clOkD(d))return"Data non valida";const N=[];for(const[k]of LAB){const v=clNum(clGv(b,"cll_"+k));if(v==null)continue;const lo=clNum(clGv(b,"cllo_"+k)),hi=clNum(clGv(b,"clhi_"+k));if(lo!=null&&hi!=null&&lo>hi)return"Per "+LABm[k][1]+" il minimo è più alto del massimo";N.push({d,k,v,lo,hi})}
  if(!N.length)return"Inserisci almeno un valore";await clSave({labs:[...C.labs.filter(x=>!(x.d==d&&N.some(y=>y.k==x.k))),...N]})})}
function clEdAn(){const C=clOf(),A=C.an;clBox("Anamnesi",clFl("clh","Altezza (cm)",C.h??"",'inputmode="decimal"')+clTa("clap","Anamnesi patologica",A.pat,"es. ipotiroidismo dal 2019, reflusso")+clTa("claf","Anamnesi familiare",A.fam,"es. diabete tipo 2 nel padre")+clTa("clal","Stile di vita, sonno, lavoro",A.life,"es. turni, sedentario, dorme 6 ore")+clTa("clao","Obiettivi clinici concordati",A.obj,"es. −6 kg in 6 mesi, migliorare il profilo lipidico")+clTa("cldx","Condizioni note (dal medico)",C.dx,""),
 async b=>{const h=clNum(clGv(b,"clh"));if(h!=null&&(h<80||h>250))return"Altezza in centimetri, ad esempio 172";await clSave({h,an:{pat:clGv(b,"clap"),fam:clGv(b,"claf"),life:clGv(b,"clal"),obj:clGv(b,"clao")},dx:clGv(b,"cldx")})})}
function clEdMed(i){const C=clOf(),m=i!=null?C.meds[i]:{k:"f"};clBox(i!=null?"Modifica terapia":"Farmaco o integratore",clSel("clmk","Tipo",[["f","Farmaco"],["i","Integratore"]],m.k)+clFl("clmn","Nome",m.n,'maxlength="60" placeholder="es. Levotiroxina"')+clFl("clmd","Dose e orario",m.dose,'maxlength="60" placeholder="es. 75 µg al mattino a digiuno"')+clFl("clmo","Nota (chi lo prescrive, da quando)",m.note,'maxlength="200"')+(i!=null?`<button class="lk" style="color:#D64545;margin-top:6px" onclick="clMedDel(${i})">Togli</button>`:""),
 async b=>{const n=clGv(b,"clmn");if(!n)return"Scrivi il nome";const M=C.meds.slice(),o={k:clGv(b,"clmk"),n,dose:clGv(b,"clmd"),note:clGv(b,"clmo")};if(i!=null)M[i]=o;else M.push(o);await clSave({meds:M})})}
async function clMedDel(i){if(!confirm("Togliere questa voce?"))return;const M=clOf().meds.slice();M.splice(i,1);await clSave({meds:M})}
function clEdGoal(){const G=clOf().goal;clBox("Obiettivi",clFl("clgw","Peso obiettivo (kg)",G.w??"",'inputmode="decimal"')+clFl("clgf","Massa grassa obiettivo (%)",G.fm??"",'inputmode="decimal"')+clFl("clgv","Circonferenza vita obiettivo (cm)",G.vita??"",'inputmode="decimal"'),
 async b=>{await clSave({goal:{w:clNum(clGv(b,"clgw")),fm:clNum(clGv(b,"clgf")),vita:clNum(clGv(b,"clgv"))}})})}
async function clDel(k,d){if(!confirm("Togliere questa misura?"))return;if(CX.tab=="at"){const A=(CX.c.info&&CX.c.info.ath)||{};await atSave({[k]:(A[k]||[]).filter(x=>x.d!=d)});return}const C=clOf();await clSave({[k]:C[k].filter(x=>x.d!=d)})}

/* ---------- relazione stampabile per l'équipe ---------- */
function clPrint(){const{c}=CX,S=clStats(),C=S.C,nm=(c.info&&c.info.name)||c.username,F=CX.D&&CX.D.f,pro=(PD&&PD.pro&&PD.pro.name)||me.username;
 const r=(l,v)=>v?`<p><b>${l}:</b> ${esc(v)}</p>`:"",h=`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Relazione · ${esc(nm)}</title><style>body{font:13px/1.5 system-ui,sans-serif;color:#0E1B2C;max-width:780px;margin:24px auto;padding:0 16px}h1{font-size:22px;margin:0}h2{font-size:15px;border-bottom:2px solid #E8590C;padding-bottom:4px;margin:22px 0 8px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:5px 6px;text-align:left;font-size:12px}small{color:#5E6878}.k{display:flex;gap:18px;flex-wrap:wrap}.k div{border:1px solid #ddd;border-radius:8px;padding:8px 12px}.hi{color:#B42318;font-weight:700}@media print{button{display:none}}</style></head><body>
<button onclick="print()" style="float:right;padding:8px 14px">Stampa o salva PDF</button><h1>Relazione nutrizionale · ${esc(nm)}</h1><small>Redatta da ${esc(pro)} il ${clDt(iso(today()))} con Zeno Fit Pro · documento riservato con dati sanitari</small>
<h2>Sintesi</h2><div class="k"><div>BMI<br><b>${S.bmi?n1(S.bmi):"—"}</b></div><div>Peso<br><b>${S.wl?n1(S.wl)+" kg":"—"}</b></div><div>Massa grassa<br><b>${S.lb&&S.lb.fm!=null?n1(S.lb.fm)+"%":"—"}</b></div><div>Aderenza pasti (14 g)<br><b>${F&&F.per&&F.per.length?Math.round(100*F.per.reduce((a,o)=>a+o.dn,0)/Math.max(1,F.per.reduce((a,o)=>a+o.pl,0)))+"%":"—"}</b></div><div>Prossimo controllo<br><b>${C.next?clDt(C.next):"—"}</b></div></div>
<h2>Anamnesi e terapie</h2>${r("Altezza",C.h?C.h+" cm":"")}${r("Patologica",C.an.pat)}${r("Familiare",C.an.fam)}${r("Stile di vita",C.an.life)}${r("Obiettivi clinici",C.an.obj)}${r("Condizioni note",C.dx)}
${C.meds.length?`<table><tr><th>Farmaco / integratore</th><th>Dose</th><th>Nota</th></tr>${C.meds.map(m=>`<tr><td>${esc(m.n)}</td><td>${esc(m.dose||"")}</td><td>${esc(m.note||"")}</td></tr>`).join("")}</table>`:""}
${C.bia.length?`<h2>Composizione corporea</h2><table><tr><th>Data</th>${BIAF.map(([,n,u])=>`<th>${n} (${u})</th>`).join("")}</tr>${C.bia.map(b=>`<tr><td>${clDt(b.d)}</td>${BIAF.map(([k])=>`<td>${b[k]!=null?n1(b[k]):""}</td>`).join("")}</tr>`).join("")}</table>`:""}
${S.LL.length?`<h2>Esami (ultimo valore)</h2><table><tr><th>Esame</th><th>Valore</th><th>Intervallo del referto</th><th>Data</th></tr>${S.LL.map(x=>`<tr><td>${esc(LABm[x.k]?LABm[x.k][1]:x.k)}</td><td class="${x.out=="high"||x.out=="low"?"hi":""}">${n1(x.l.v)} ${esc(LABm[x.k]?LABm[x.k][2]:"")}</td><td>${x.l.lo!=null||x.l.hi!=null?(x.l.lo!=null?n1(x.l.lo):"…")+"–"+(x.l.hi!=null?n1(x.l.hi):"…"):"—"}</td><td>${clDt(x.l.d)}</td></tr>`).join("")}</table>`:""}
${C.team.length?`<h2>Équipe</h2><table><tr><th>Ruolo</th><th>Nome</th><th>Contatto</th></tr>${C.team.map(t=>`<tr><td>${esc(CLRn(t.r))}</td><td>${esc(t.n||"")}</td><td>${esc(t.c||"")}</td></tr>`).join("")}</table>`:""}
${C.vis.length?`<h2>Visite</h2><table><tr><th>Data</th><th>Tipo</th><th>Note</th></tr>${C.vis.slice().reverse().map(v=>`<tr><td>${clDt(v.d)}</td><td>${esc((VIST.find(t=>t[0]==v.t)||[0,"Visita"])[1])}</td><td>${esc(v.note||"")}</td></tr>`).join("")}</table>`:""}
</body></html>`;
 const w=window.open("","_blank");if(!w){toast("Consenti l’apertura delle finestre per stampare");return}w.document.open();w.document.write(h);w.document.close()}

/* ---------- per il cruscotto del team: controlli in arrivo ed esami fuori range ---------- */
function clPulse(C){const L=C.filter(c=>c.status=="on"&&c.scope!="w"&&c.info&&c.info.clin).map(c=>{const k=c.info.clin,nx=k.next?clTo(k.next):null,LL=labLast(k.labs||[]).filter(x=>x.out=="high"||x.out=="low");return{c,nx,out:LL.length,open:(k.ref||[]).filter(r=>r.st!="f").length}}).filter(o=>(o.nx!=null&&o.nx<=7)||o.out||o.open);
 if(!L.length)return"";L.sort((a,b)=>(a.nx??99)-(b.nx??99));
 return `<section class="card dkc"><div class="ch"><h3>${ik("steth",18)} Cartelle da guardare</h3><span>controlli entro 7 giorni, esami fuori range, consulti aperti</span></div>${L.map(o=>`<button class="clpl" onclick="pcS(${o.c.id},'cl')"><b>${esc((o.c.info&&o.c.info.name)||o.c.username)}</b><span>${o.nx!=null&&o.nx<=7?`<i class="${o.nx<0?"r":""}">${o.nx<0?"controllo scaduto":o.nx==0?"controllo oggi":"controllo tra "+o.nx+" g"}</i>`:""}${o.out?`<i class="r">${o.out} esam${o.out==1?"e":"i"} fuori range</i>`:""}${o.open?`<i>${o.open} consult${o.open==1?"o":"i"} apert${o.open==1?"o":"i"}</i>`:""}</span></button>`).join("")}</section>`}


/* ---------- scheda atletica (solo per chi segue l'allenamento) ----------
   Test datati, infortuni strutturati e carico settimanale = fatica (1-10) × minuti, dichiarati dal cliente a fine seduta.
   Nessuna previsione di infortunio: il rapporto carico acuto/cronico (ACWR) non è un predittore affidabile
   (Impellizzeri et al., Sports Medicine 2021). Mostriamo solo la variazione, da interpretare. */
const atOf=()=>{const a=(CX.c.info&&CX.c.info.ath)||{};return{tests:a.tests||[],ct:a.ct||[],inj:(a.inj||[]).slice().sort((x,y)=>x.d<y.d?1:-1),note:a.note||""}};
const atDefs=A=>[...ATT.map(([k,n,u,hi])=>({k,n,u,hi:!!hi})),...A.ct];
async function atSave(patch){const cur=(CX.c.info&&CX.c.info.ath)||{};await cxSaveInfo({ath:{...cur,...patch}})}
// carico per settimana (lunedì-domenica) dagli ultimi 70 giorni del diario del cliente
function atLoad(){const lg=(CX.c.state&&CX.c.state.log)||{},W={},mon=d=>{const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return iso(x)};
 for(let i=0;i<70;i++){const d=addD(today(),-i),g=lg[iso(d)];if(!g||!g.rp)continue;const k=mon(d),o=W[k]||(W[k]={w:k,l:0,n:0,r:0});o.l+=g.rp*(g.mn||60);o.n++;o.r+=g.rp}
 const out=[];for(let i=9;i>=0;i--){const k=mon(addD(today(),-7*i));out.push(W[k]||{w:k,l:0,n:0,r:0})}
 // finestre mobili: ultimi 7 giorni contro la media settimanale dei 28 giorni prima
 const sum=(a,b)=>{let l=0,n=0,r=0;for(let i=a;i<b;i++){const g=lg[iso(addD(today(),-i))];if(g&&g.rp){l+=g.rp*(g.mn||60);n++;r+=g.rp}}return{l,n,r}};
 out.r7=sum(0,7);out.p28=sum(7,35);return out}
function cxAt(){setTimeout(atFlLoad,0);const{c}=CX,gate=clGate("ath"),ro=!clCan("ath"),has=!!(c.info&&c.info.ath);
 if(!has&&ro)return gate+tnFrom()+`<section class="card"><h3>Cosa contiene la scheda atletica</h3><p class="sm">Test fisici con data e andamento (salto, sprint, forza, mobilità e test tuoi), storico degli infortuni con zona, tipo, giorni di stop e rientro, e il carico settimanale calcolato dalla fatica che il cliente segna a fine seduta.</p></section>`+atLoadCard();
 const A=atOf(),D=atDefs(A),open=A.inj.filter(x=>x.st!="ok");
 return gate+`<div class="${ro?"clro":""}"><div class="clbar"><div><b>${ik("bolt",18)} Scheda atletica di ${esc((c.info&&c.info.name)||c.username)}</b><small>Dati sanitari (infortuni): li vedi solo tu. Il nutrizionista e il cliente non li vedono.</small></div></div>
${open.length?`<div class="clal w">${ik("alert",18)}<span><b>Infortuni aperti:</b> ${open.map(x=>`${esc((ATZ.find(z=>z[0]==x.z)||[0,x.z])[1])}${x.side!="-"?" "+({sx:"sinistra",dx:"destra",bil:"bilaterale"}[x.side]):""} · ${ATS[x.st][0].toLowerCase()}`).join(" · ")}</span></div>`:""}
${tnFrom()}${atLoadCard()}
${atIndAlert()}<div class="cxg2">${atTests(A,D)}${atInj(A)}</div>
${atTeamBox()}
${clBia({bia:((c.info&&c.info.ath)||{}).bia||[]},{},{at:1,sh:(c.xs&&c.xs.meas)||[],ctl:measCtl()})}
${pnCard()}
<section class="card"><div class="ch"><h3>Note del preparatore</h3><button class="lk" onclick="atEdNote()">Modifica</button></div><p class="sm" style="white-space:pre-wrap;margin:0">${A.note?esc(A.note):'<span class="mu">Obiettivi atletici, limitazioni, indicazioni per le prossime settimane.</span>'}</p></section>
<p class="xs mu" style="text-align:right"><button class="lk" style="color:#D64545" onclick="clWipe('ath')">Elimina la scheda atletica</button></p></div>`}
/* ---------- scheda atletica: équipe di riabilitazione, documenti e indicazioni ricevute ----------
   Stessa logica della cartella nutrizionale (allegati e accessi in sola lettura approvati dal cliente), area "ath" sul server.
   In più chi riceve l'accesso (fisioterapista, medico dello sport…) può lasciare indicazioni: le vedi qui e nell'editor delle sedute. */
const ATSEC=[["inj","Infortuni"],["tests","Test fisici"],["bia","Misure corporee"],["note","Note del preparatore"],["files","Documenti allegati"]];
const ATR=["fisio","medsport","osteo","prep","altro"];
async function atFlLoad(){if(!CX||CX.tab!="at"||!$("atfiles"))return;const id=CX.c.id;const r=DEMO?{ok:true,d:atDemo()}:await api("pro/files?a=ath&c="+id);if(!CX||CX.c.id!=id)return;CX.afl=r.ok?r.d:{on:false,files:[],shares:[],ind:[]};const b=$("atfiles");if(b)b.outerHTML=atTeamBox();const al=$("atind");if(al)al.outerHTML=atIndAlert();
 if(!DEMO&&CX.afl.ind&&CX.afl.ind.some(i=>!i.seen))api0("pro/ind/seen","POST",{client:id,a:"ath"})}
function atDemo(){const c=dmInit().clients.find(x=>x.id==CX.c.id)||{};if(!c.afl)c.afl={on:true,files:[{id:"dma1",name:"Referto ecografia coscia",mime:"application/pdf",size:182000,d:iso(addD(today(),-12))}],shares:[{id:"dms1",role:"fisio",name:"Dott. Paolo Neri",secs:["inj","tests","files"],exp:Date.now()+20*864e5,st:"ok",views:4,created:Date.now()-10*864e5,haspw:1}],
 ind:[{id:1,text:"Lesione di primo grado al bicipite femorale in via di guarigione. Per altre 2 settimane niente sprint né stacchi pesanti; sì a bici e forza isometrica.",created:Date.now()-2*864e5,seen:0,name:"Dott. Paolo Neri",role:"fisio"}]};return c.afl}
function atIndAlert(){const I=(CX.afl&&CX.afl.ind)||[],u=I.filter(i=>Date.now()-i.created<30*864e5)[0];return u?`<div class="clal" id="atind" style="background:color-mix(in srgb,#2F6FDB 10%,var(--card))">${ik("msg",18)}<span><b>Indicazione di ${esc(u.name)} (${esc(CLRn(u.role))}), ${clDt(iso(new Date(u.created)))}:</b> ${esc(u.text)}</span></div>`:`<span id="atind"></span>`}
function atTeamBox(){const F=CX.afl;if(!F)return`<section class="card" id="atfiles"><div class="ch"><h3>${ik("users",18)} Riabilitazione e documenti</h3></div><p class="sm mu">Carico…</p></section>`;
 const now=Date.now(),stS=s=>s.revoked?["revocato","mu"]:!s.haspw?["senza password: non vale più, creane uno nuovo","mu"]:s.exp<now?["scaduto","mu"]:s.st=="ok"?["attivo","ok"]:s.st=="no"?["rifiutato dal cliente","r"]:["in attesa del cliente","w"];
 return`<section class="card" id="atfiles"><div class="ch"><h3>${ik("users",18)} Riabilitazione e documenti</h3><button class="lk" onclick="atShareEd()">+ Dai accesso</button></div>
<p class="sm mu" style="margin:0 0 8px">Fisioterapista, medico dello sport, osteopata: vedono in sola lettura le sezioni che scegli, dopo l’approvazione del cliente, e possono lasciarti indicazioni.</p>
${F.shares.length?F.shares.slice(0,8).map(s=>{const[t,c]=stS(s);return`<div class="clref"><span class="f1"><b>${esc(s.name)}</b> · ${esc(CLRn(s.role))}<small>${s.secs.map(k=>(ATSEC.find(x=>x[0]==k)||[0,k])[1]).join(", ")} · fino al ${clDt(iso(new Date(s.exp)))} · <span class="shs ${c}">${t}</span>${s.views?" · aperto "+s.views+(s.views==1?" volta":" volte"):""}</small></span>${!s.revoked&&s.haspw&&s.exp>now&&s.st!="no"?`<button class="lk" style="color:#D64545" onclick="atShDel('${esc(s.id)}')">Chiudi</button>`:""}</div>`}).join(""):""}
${(F.ind||[]).length?`<p class="sm b" style="margin:14px 0 6px">Indicazioni ricevute</p>${F.ind.slice(0,6).map(i=>`<div class="clref"><span class="f1">${esc(i.text)}<small>${esc(i.name)} · ${esc(CLRn(i.role))} · ${clDt(iso(new Date(i.created)))}</small></span></div>`).join("")}`:""}
<div class="ch" style="margin-top:14px"><p class="sm b" style="margin:0">Documenti</p>${F.on?`<label class="lk" style="cursor:pointer">+ Carica<input type="file" accept="application/pdf,image/jpeg,image/png" style="display:none" onchange="atUp(this)"></label>`:""}</div>
${!F.on?`<p class="sm mu">Gli allegati non sono ancora attivi su questo server.</p>`:F.files.length?F.files.map(f=>`<div class="cxrw"><span class="f1"><button class="lk" style="font-size:13.5px" onclick="clOpen('${esc(f.id)}')">${f.mime=="application/pdf"?"📄":"🖼️"} ${esc(f.name)}</button><small class="xs mu" style="display:block">${clDt(f.d)} · ${fSize(f.size)}</small></span><button class="lk mu" onclick="atFDel('${esc(f.id)}')">Togli</button></div>`).join(""):`<p class="sm mu">Referti, certificato medico-sportivo, ecografie: PDF o foto, fino a 10 MB.</p>`}</section>`}
async function atUp(inp){const f=inp.files&&inp.files[0];inp.value="";if(!f)return;if(!clCan("ath")){toast("Serve il consenso del cliente");return}
 if(!/^(application\/pdf|image\/(jpeg|png))$/.test(f.type)){toast("Si possono caricare solo PDF, JPG o PNG");return}
 let blob=f.type.startsWith("image/")?await clImg(f):f;if(blob.size>10*1048576){toast("File troppo grande: massimo 10 MB");return}
 const nm=(f.name||"documento").replace(/\.[a-z0-9]+$/i,""),d=iso(today());
 if(DEMO){CX.afl.files.unshift({id:"dm"+Date.now(),name:nm,mime:blob.type,size:blob.size,d});$("atfiles").outerHTML=atTeamBox();toast("Demo: file aggiunto (non viene salvato)");return}
 toast("Carico…");const r=await fetch(`/api/pro/file/up?a=ath&c=${CX.c.id}&n=${encodeURIComponent(nm)}&d=${d}`,{method:"PUT",credentials:"same-origin",headers:{"content-type":blob.type||"application/octet-stream"},body:blob});
 let j={};try{j=await r.json()}catch(e){}if(!r.ok){toast(j.e||"Caricamento non riuscito");return}toast("Documento caricato ✓");CX.afl=null;atFlLoad()}
async function atFDel(id){if(!confirm("Togliere questo documento? Non si può annullare."))return;if(!DEMO){const r=await api("pro/file/del","POST",{client:CX.c.id,f:id});if(!r.ok){toast(r.d.e||"Non riuscito");return}}CX.afl.files=CX.afl.files.filter(f=>f.id!=id);$("atfiles").outerHTML=atTeamBox()}
async function atShDel(id){if(!confirm("Chiudere questo accesso? Il link smette subito di funzionare."))return;if(!DEMO){const r=await api("pro/share/del","POST",{client:CX.c.id,id});if(!r.ok){toast(r.d.e||"Non riuscito");return}CX.afl=null;atFlLoad()}else{CX.afl.shares=CX.afl.shares.filter(s=>s.id!=id);$("atfiles").outerHTML=atTeamBox()}}
function atShareEd(){if(!clCan("ath")){toast("Serve il consenso del cliente alla scheda atletica");return}
 clBox("Accesso in sola lettura alla scheda atletica",clFl("asn","Nome","",'maxlength="80" placeholder="es. Dott.ssa Bianchi"')+clSel("asr","Ruolo",ATR.map(r=>[r,CLRn(r)]),"fisio")+
 `<p class="sm b" style="margin:8px 0 6px">Cosa può vedere</p><div class="chips" id="ass">${ATSEC.map(([k,n])=>`<button class="chip ${["inj","tests","files"].includes(k)?"on":""}" data-k="${k}" onclick="this.classList.toggle('on')">${n}</button>`).join("")}</div>
<p class="xs mu" style="margin:6px 0 0">Vedrà solo queste sezioni e potrà lasciarti indicazioni. Il cliente riceve la richiesta e il link funziona solo dopo la sua approvazione.</p>${clSel("asd","Per quanto tempo",[["30","30 giorni"],["60","60 giorni"],["90","90 giorni"]],"60")}`,
 async b=>{const name=clGv(b,"asn"),secs=[...b.querySelectorAll("#ass .chip.on")].map(x=>x.dataset.k);if(!name)return"Scrivi il nome";if(!secs.length)return"Scegli almeno una sezione";
  if(DEMO){CX.afl.shares.unshift({id:"dm"+Date.now(),role:clGv(b,"asr"),name,secs,exp:Date.now()+(+clGv(b,"asd"))*864e5,st:"ask",views:0});$("atfiles").outerHTML=atTeamBox();toast("Demo: richiesta creata (non viene inviata)");return}
  const r=await api("pro/share","POST",{client:CX.c.id,a:"ath",role:clGv(b,"asr"),name,secs,days:+clGv(b,"asd")});if(!r.ok)return r.d.e||"Non riuscito";
  const url=location.origin+"/share.html#t="+r.d.token;CX.afl=null;
  clInline(`<h2 style="margin-top:0">Link creato per ${esc(name)}</h2><p class="sm">Copialo adesso: per sicurezza non lo mostriamo più. Funziona quando il cliente approva; puoi chiuderlo in ogni momento.</p>${shPwBox(url,r.d.pw)}<p class="xs mu">Mandalo solo alla persona indicata, meglio per email o messaggio diretto.</p><button class="btn g" onclick="this.closest('.cxed').remove();atFlLoad()">Fatto</button>`)})}
// nell'editor delle sedute: l'ultima indicazione del fisioterapista (o di chi ha l'accesso alla scheda atletica), degli ultimi 30 giorni
function peInd(c){if(!c||c.scope=="m")return"";if(!CX||!CX.c||CX.c.id!=c.id){return""}
 if(!CX.afl){if(!CX.aflL){CX.aflL=1;(DEMO?Promise.resolve({ok:true,d:atDemo()}):api0("pro/files?a=ath&c="+c.id)).then(r=>{if(!CX||CX.c.id!=c.id)return;CX.afl=r.ok?r.d:{on:false,files:[],shares:[],ind:[]};CX.aflL=0;if(PE&&PE.c.id==c.id&&(CX.afl.ind||[]).length)peDraw()})}return""}
 const u=(CX.afl.ind||[]).filter(i=>Date.now()-i.created<30*864e5)[0];return u?`<div class="clal" style="margin:10px 16px 0;background:color-mix(in srgb,#2F6FDB 10%,var(--card))">${ik("msg",18)}<span><b>${esc(u.name)} (${esc(CLRn(u.role))}):</b> ${esc(u.text)}</span></div>`:""}
// link e password dell'accesso, mostrati una volta sola: vanno mandati su due canali diversi
function shPwBox(url,pw){return`<div class="shl"><input id="shu" readonly value="${esc(url)}" aria-label="Link"><button class="btn sm" onclick="navigator.clipboard&&navigator.clipboard.writeText($('shu').value).then(()=>toast('Link copiato ✓'))">Copia link</button></div>
<div class="shl"><input id="shp" readonly value="${esc(pw||"")}" aria-label="Password" style="font-weight:800;letter-spacing:.06em"><button class="btn sm" onclick="navigator.clipboard&&navigator.clipboard.writeText($('shp').value).then(()=>toast('Password copiata ✓'))">Copia password</button></div>
<p class="xs mu">Manda il link e la password <b>su due canali diversi</b> (es. il link per email, la password per SMS o a voce). Senza password non si vede niente; dopo 5 tentativi sbagliati l’accesso si blocca per un’ora.</p>`}
function atLoadCard(){const W=atLoad(),cur=W.r7,pm=W.p28.n>=4?W.p28.l/4:0,ch=pm?Math.round(100*(cur.l-pm)/pm):null,mx=Math.max(1,...W.map(w=>w.l)),any=W.some(w=>w.n);
 return`<section class="card"><div class="ch"><h3>${ik("trend",18)} Carico settimanale</h3><span>fatica × minuti, dichiarati dal cliente</span></div>
${any?`<div class="atbars">${W.map(w=>`<div title="${w.n} sedute"><i style="height:${Math.round(100*w.l/mx)}%"></i><b>${w.l?Math.round(w.l):""}</b><small>${clDt(w.w).replace(/ \d{4}$/,"")}</small></div>`).join("")}</div>
<p class="sm" style="margin:10px 0 0">Ultimi 7 giorni: <b>${Math.round(cur.l)}</b> (${cur.n} sedute${cur.n?", fatica media "+n1(cur.r/cur.n):""})${ch!=null?` · <b style="color:${ch>=30?"#C2410C":"inherit"}">${ch>0?"+":""}${ch}%</b> rispetto alla media settimanale dei 28 giorni prima`:" · servono almeno 4 sedute nei 28 giorni prima per il confronto"}.</p>
${ch!=null&&ch>=30?`<p class="xs" style="margin:4px 0 0;color:#C2410C">Aumento marcato rispetto alle settimane precedenti: valuta tu se è voluto. Il dato è informativo, non una previsione di infortunio.</p>`:`<p class="xs mu" style="margin:4px 0 0">Il dato è informativo: nessun indice predice gli infortuni da solo.</p>`}`
:`<p class="sm mu">Il cliente segna a fine seduta quanto è stata dura (da 1 a 10) e quanti minuti è durata: qui compare il carico di ogni settimana. Non ci sono ancora sedute segnate.</p>`}</section>`}
const n2=v=>(Math.round(v*100)/100).toString().replace(".",",");
function atTests(A,D){const by={};A.tests.forEach(x=>(by[x.k]=by[x.k]||[]).push(x));Object.values(by).forEach(a=>a.sort((x,y)=>x.d<y.d?-1:1));
 const rows=D.filter(t=>by[t.k]).map(t=>{const a=by[t.k],l=a[a.length-1],f=a[0],dv=a.length>1?l.v-f.v:null,good=dv==null?null:(t.hi?dv>0:dv<0);
  return`<div class="cllb ${good==null?"nr":good?"ok":"high"}" style="${good===false?"":""}"><span class="f1"><b>${esc(t.n)}</b><small>${clDt(l.d)}${a.length>1?" · prima "+n2(f.v)+" "+esc(t.u)+" il "+clDt(f.d):""}</small></span>${a.length>1?cxSpark(a.map(x=>x.v),64,24,good?"#1F9D55":"#E8590C"):""}<span class="cllv"><b>${n2(l.v)}</b><small>${esc(t.u)}${dv!=null?" · "+(dv>0?"+":"")+n2(dv):""}</small></span></div>`}).join("");
 return`<section class="card"><div class="ch"><h3>${ik("dumb",18)} Test fisici</h3><span><button class="lk" onclick="atEdCt()">Test personalizzato</button> · <button class="lk" onclick="atEdTest()">+ Risultati</button></span></div>${rows||`<p class="sm mu">Segna i test con la data: salto, sprint, Yo-Yo, forza, mobilità, o un test tuo. Con due misure vedi l’andamento.</p>`}<p class="xs mu" style="margin:6px 0 0">Verde: migliorato. Arancio: peggiorato rispetto al primo test.</p></section>`}
function atInj(A){return`<section class="card"><div class="ch"><h3>${ik("alert",18)} Infortuni</h3><button class="lk" onclick="atEdInj()">+ Infortunio</button></div>
${A.inj.length?A.inj.map(x=>{const i=((CX.c.info.ath||{}).inj||[]).indexOf(((CX.c.info.ath||{}).inj||[]).find(y=>y.d==x.d&&y.z==x.z&&y.tp==x.tp));return`<div class="atin"><span class="atst" style="background:${ATS[x.st][1]}"></span><span class="f1"><b>${esc((ATZ.find(z=>z[0]==x.z)||[0,x.z])[1])}${x.side!="-"?" · "+({sx:"sinistra",dx:"destra",bil:"bilaterale"}[x.side]):""}</b><small>${esc((ATP.find(z=>z[0]==x.tp)||[0,x.tp])[1])} · dal ${clDt(x.d)}${x.stop!=null?" · "+x.stop+" giorni di stop":""}${x.ret?" · rientro "+clDt(x.ret):""} · ${ATS[x.st][0]}</small>${x.note?`<em>${esc(x.note)}</em>`:""}</span><button class="lk mu" onclick="atEdInj(${i})">Modifica</button></div>`}).join(""):`<p class="sm mu">Zona, lato, tipo, giorni di stop e rientro: lo storico ti aiuta a dosare i carichi.</p>`}</section>`}
function atEdTest(){const A=atOf(),D=atDefs(A);clBox("Risultati dei test",clFl("atd","Data",iso(today()),'type="date"')+`<p class="xs mu" style="margin:0 0 8px">Compila solo i test che hai fatto.</p><div class="cllf atf">${D.map(t=>`<div><span>${esc(t.n)} <small>${esc(t.u)}</small></span><input id="at_${t.k}" inputmode="decimal" placeholder="valore"></div>`).join("")}</div>`,
 async b=>{const d=clGv(b,"atd");if(!clOkD(d))return"Data non valida";const N=[];for(const t of D){const v=clNum(clGv(b,"at_"+t.k));if(v!=null)N.push({d,k:t.k,v})}if(!N.length)return"Inserisci almeno un valore";
  await atSave({tests:[...A.tests.filter(x=>!(x.d==d&&N.some(y=>y.k==x.k))),...N]})})}
function atEdCt(){const A=atOf();clBox("Nuovo test personalizzato",clFl("atcn","Nome del test",'','maxlength="40" placeholder="es. Tuffo laterale a 2 m"')+clFl("atcu","Unità",'','maxlength="10" placeholder="es. s, cm, ripetizioni"')+clSel("atch","Il risultato è migliore se",[["1","è più alto"],["0","è più basso"]],"1"),
 async b=>{const n=clGv(b,"atcn");if(!n)return"Scrivi il nome";const k="c"+Date.now().toString(36).slice(-6);await atSave({ct:[...A.ct,{k,n,u:clGv(b,"atcu"),hi:clGv(b,"atch")=="1"}]})})}
function atEdInj(i){const A=(CX.c.info&&CX.c.info.ath)||{},L=(A.inj||[]).slice(),x=i!=null?L[i]:{z:"coscia_post",side:"-",tp:"muscolare",st:"att",d:iso(today())};
 clBox(i!=null?"Modifica infortunio":"Nuovo infortunio",clSel("atz","Zona",ATZ,x.z)+clSel("ats","Lato",[["-","Non applicabile"],["sx","Sinistra"],["dx","Destra"],["bil","Bilaterale"]],x.side)+clSel("att","Tipo",ATP,x.tp)+clFl("atdd","Data",x.d,'type="date"')+clFl("atsp","Giorni di stop",x.stop??"",'inputmode="numeric"')+clSel("atst","Stato",Object.entries(ATS).map(([k,v])=>[k,v[0]]),x.st)+clFl("atrt","Rientro in squadra o all’allenamento pieno",x.ret||"",'type="date"')+clTa("atno","Note",x.note,"es. lesione di primo grado, ecografia del 12/10, progressione in 3 settimane")+(i!=null?`<button class="lk" style="color:#D64545;margin-top:6px" onclick="atInjDel(${i})">Togli</button>`:""),
 async b=>{const d=clGv(b,"atdd");if(!clOkD(d))return"Data non valida";const sp=clNum(clGv(b,"atsp")),rt=clGv(b,"atrt");const o={z:clGv(b,"atz"),side:clGv(b,"ats"),tp:clGv(b,"att"),d,stop:sp,st:clGv(b,"atst"),ret:clOkD(rt)?rt:null,note:clGv(b,"atno")};if(i!=null)L[i]=o;else L.push(o);await atSave({inj:L})})}
async function atInjDel(i){if(!confirm("Togliere questo infortunio?"))return;const L=(((CX.c.info&&CX.c.info.ath)||{}).inj||[]).slice();L.splice(i,1);await atSave({inj:L})}
function atEdNote(){const A=atOf();clBox("Note del preparatore",clTa("atnt","Note",A.note,""),async b=>{await atSave({note:clGv(b,"atnt")})})}


/* ---------- referti allegati e accesso in sola lettura per l'équipe ---------- */
const SHSEC=[["an","Anamnesi e condizioni"],["meds","Farmaci e integratori"],["bia","Misure corporee"],["labs","Esami"],["vis","Visite e prossimo controllo"],["goal","Obiettivi"],["files","Referti allegati"]];
const MED=["dietologo","endocrinologo","diabetologo","mmg","cardiologo","gastro","chirurgo","biologo","dietista"];
const shDef=r=>MED.includes(r)?SHSEC.map(x=>x[0]):r=="psicologo"?["an","vis","goal"]:["goal"];
const fSize=n=>n>1048576?n1(n/1048576)+" MB":Math.max(1,Math.round(n/1024))+" kB";
async function clFilesLoad(){if(!CX||CX.tab!="cl"||!$("clfiles"))return;const id=CX.c.id;const r=await api("pro/files?c="+id);if(!CX||CX.c.id!=id)return;CX.fl=r.ok?r.d:{on:false,files:[],shares:[],ind:[]};const b=$("clfiles");if(b)b.outerHTML=clFilesBox();const q=$("clrefs");if(q){const C=clOf();q.innerHTML=clRefList(C,C.ref.filter(r=>r.st!="f"))}if(!DEMO&&(CX.fl.ind||[]).some(i=>!i.seen))api0("pro/ind/seen","POST",{client:id,a:"clin"})}
function clFilesBox(){const F=CX.fl;if(!F)return`<section class="card" id="clfiles"><div class="ch"><h3>${ik("clip",18)} Referti e accessi</h3></div><p class="sm mu">Carico…</p></section>`;
 const now=Date.now(),stS=s=>s.revoked?["revocato","mu"]:!s.haspw?["senza password: non vale più, creane uno nuovo","mu"]:s.exp<now?["scaduto","mu"]:s.st=="ok"?["attivo","ok"]:s.st=="no"?["rifiutato dal cliente","r"]:["in attesa del cliente","w"],act=F.shares.filter(s=>!s.revoked&&s.exp>now&&s.st!="no");
 return`<section class="card" id="clfiles"><div class="ch"><h3>${ik("clip",18)} Referti allegati</h3>${F.on?`<label class="lk" style="cursor:pointer">+ Carica referto<input type="file" accept="application/pdf,image/jpeg,image/png" style="display:none" onchange="clUp(this)"></label>`:""}</div>
${!F.on?`<p class="sm mu">Gli allegati non sono ancora attivi su questo server.</p>`:F.files.length?F.files.map(f=>`<div class="cxrw"><span class="f1"><button class="lk" style="font-size:13.5px" onclick="clOpen('${esc(f.id)}')">${f.mime=="application/pdf"?"📄":"🖼️"} ${esc(f.name)}</button><small class="xs mu" style="display:block">${clDt(f.d)} · ${fSize(f.size)}</small></span><button class="lk mu" onclick="clFDel('${esc(f.id)}')">Togli</button></div>`).join(""):`<p class="sm mu">PDF o foto dei referti (massimo 10 MB). Dalle foto togliamo i dati nascosti, come la posizione GPS.</p>`}
<p class="sm b" style="margin:14px 0 6px">Accessi in sola lettura per l’équipe</p>
${F.shares.length?F.shares.slice(0,10).map(s=>{const[t,c]=stS(s);return`<div class="clref"><span class="f1"><b>${esc(s.name)}</b> · ${esc(CLRn(s.role))}<small>${s.secs.map(k=>(SHSEC.find(x=>x[0]==k)||[0,k])[1]).join(", ")} · fino al ${clDt(iso(new Date(s.exp)))} · <span class="shs ${c}">${t}</span>${s.views?" · aperto "+s.views+(s.views==1?" volta":" volte"):""}</small></span>${!s.revoked&&s.haspw&&s.exp>now&&s.st!="no"?`<button class="lk" style="color:#D64545" onclick="clShDel('${esc(s.id)}')">Chiudi</button>`:""}</div>`}).join(""):`<p class="sm mu">Dal pulsante “Accesso” accanto a ogni figura dell’équipe crei un link in sola lettura, solo per le sezioni che scegli e con una scadenza. Il link funziona dopo che il cliente lo approva.</p>`}
${act.length?`<p class="xs mu" style="margin:6px 0 0">${act.length} access${act.length==1?"o aperto":"i aperti"} o in attesa. Ogni apertura viene registrata.</p>`:""}</section>`}
// le foto passano da un canvas: si riducono e perdono i metadati prima di partire
async function clImg(file){try{const bm=await createImageBitmap(file),k=Math.min(1,2200/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
 return await new Promise(r=>c.toBlob(b=>r(b),"image/jpeg",.86))}catch(e){return file}}
async function clUp(inp){const f=inp.files&&inp.files[0];inp.value="";if(!f)return;if(!clCan("clin")){toast("Serve il consenso del cliente");return}
 if(!/^(application\/pdf|image\/(jpeg|png))$/.test(f.type)){toast("Si possono caricare solo PDF, JPG o PNG");return}
 let blob=f.type.startsWith("image/")?await clImg(f):f;if(blob.size>10*1048576){toast("File troppo grande: massimo 10 MB");return}
 const d=prompt("Data del referto (AAAA-MM-GG)",iso(today()));if(d===null)return;const nm=(f.name||"referto").replace(/\.[a-z0-9]+$/i,"");
 if(DEMO){CX.fl.files.unshift({id:"dm"+Date.now(),name:nm,mime:blob.type,size:blob.size,d:clOkD(d)?d:iso(today())});const c=dmInit().clients.find(x=>x.id==CX.c.id);if(c)c.files=CX.fl.files;$("clfiles").outerHTML=clFilesBox();toast("Demo: file aggiunto (non viene salvato)");return}
 toast("Carico…");const r=await fetch(`/api/pro/file/up?c=${CX.c.id}&n=${encodeURIComponent(nm)}&d=${encodeURIComponent(clOkD(d)?d:"")}`,{method:"PUT",credentials:"same-origin",headers:{"content-type":blob.type||"application/octet-stream"},body:blob});
 let j={};try{j=await r.json()}catch(e){}if(!r.ok){toast(j.e||"Caricamento non riuscito");return}toast("Referto caricato ✓");CX.fl=null;clFilesLoad()}
function clOpen(id){if(DEMO){toast("Nella demo i file non si aprono");return}window.open(`/api/pro/file?c=${CX.c.id}&f=${encodeURIComponent(id)}`,"_blank","noopener")}
async function clFDel(id){if(!confirm("Togliere questo referto? Non si può annullare."))return;const r=await api("pro/file/del","POST",{client:CX.c.id,f:id});if(!r.ok){toast(r.d.e||"Non riuscito");return}CX.fl.files=CX.fl.files.filter(f=>f.id!=id);$("clfiles").outerHTML=clFilesBox()}
async function clShDel(id){if(!confirm("Chiudere questo accesso? Il link smette subito di funzionare."))return;const r=await api("pro/share/del","POST",{client:CX.c.id,id});if(!r.ok){toast(r.d.e||"Non riuscito");return}CX.fl=null;clFilesLoad()}
function clEdShare(i){const t=clOf().team[i]||{},def=shDef(t.r);
 clBox("Accesso in sola lettura per "+esc(t.n||CLRn(t.r)),`<p class="sm" style="margin:0 0 8px">${esc(t.n||"")} · ${esc(CLRn(t.r))}. Vedrà solo le sezioni scelte, senza poter modificare nulla. Il cliente riceve una richiesta e il link funziona solo dopo la sua approvazione.</p>
<p class="sm b" style="margin:8px 0 6px">Cosa può vedere</p><div class="chips" id="shs">${SHSEC.map(([k,n])=>`<button class="chip ${def.includes(k)?"on":""}" data-k="${k}" onclick="this.classList.toggle('on')">${n}</button>`).join("")}</div>
<p class="xs mu" style="margin:6px 0 0">Di partenza: tutto per i medici e i colleghi della nutrizione, anamnesi, visite e obiettivi per lo psicologo, solo gli obiettivi per personal trainer e fisioterapista.</p>
${clSel("shd","Per quanto tempo",[["7","7 giorni"],["30","30 giorni"],["90","90 giorni"]],"30")}`,
 async b=>{const secs=[...b.querySelectorAll("#shs .chip.on")].map(x=>x.dataset.k);if(!secs.length)return"Scegli almeno una sezione";
  const r=await api("pro/share","POST",{client:CX.c.id,role:t.r,name:t.n||CLRn(t.r),secs,days:+clGv(b,"shd")});if(!r.ok)return r.d.e||"Non riuscito";
  const url=location.origin+"/share.html#t="+r.d.token;CX.fl=null;
  clInline(`<h2 style="margin-top:0">Link creato per ${esc(t.n||CLRn(t.r))}</h2><p class="sm">Copialo adesso: per sicurezza non lo mostriamo più. Funziona quando il cliente approva; puoi chiuderlo in ogni momento.</p>${shPwBox(url,r.d.pw)}<p class="xs mu">Mandalo solo alla persona indicata, meglio per email o messaggio diretto.</p><button class="btn g" onclick="this.closest('.cxed').remove();clFilesLoad()">Fatto</button>`)})}


/* ---------- tra professionisti dello stesso cliente: nota per l'allenamento, nota per il nutrizionista, misure ---------- */
const others=(area)=>((CX.c.team)||[]).filter(t=>t.scope=="wm"||t.scope==area);
function csLine(kind,what){const c=CX.c,st=csOf(c,kind).st,nm=esc((c.info&&c.info.name)||c.username);
 return st=="ok"?`<p class="xs" style="margin:4px 0 0;color:#16774A">✓ ${nm} ha dato il consenso: ${what}.</p>`:`<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px"><span class="xs mu">${st=="ask"?"Richiesta inviata, in attesa del cliente.":st=="rev"?"Il cliente ha revocato il consenso.":st=="no"?"Il cliente non ha dato il consenso.":"Serve il consenso del cliente per condividerla."}</span><button class="btn g sm" style="width:auto" onclick="clAsk('${kind}')">${st=="ask"?"Invia di nuovo":"Chiedi il consenso"}</button><button class="lk" onclick="clPreview('${kind}')">Cosa legge il cliente</button></div>`}
function measCtl(){const O=(CX.c.team||[]);if(!O.length)return"";return`<div class="clsh">${csLine("meas","le tue misure sono visibili agli altri professionisti a cui ha dato lo stesso consenso, e tu vedi le loro")}</div>`}
// nutrizionista: scrive la nota per il PT
function tnCard(){if(!others("w").length)return"";const T=(CX.c.info&&CX.c.info.tn)||{},pt=others("w").map(t=>esc(t.name)).join(", ");
 return`<section class="card"><div class="ch"><h3>${ik("dumb",18)} Nota per l’allenamento</h3><button class="lk" onclick="tnEd()">${T.cond||T.ther||T.lim||T.goal?"Modifica":"Scrivi"}</button></div>
<p class="xs mu" style="margin:0 0 6px">La vede ${pt} nella sua scheda, solo con il consenso del cliente. Scrivi solo ciò che cambia il modo di allenarlo: niente esami né altri dettagli della cartella.</p>
${T.cond||T.ther||T.lim||T.goal||T.con?[["Condizioni da considerare",T.cond],["Terapie che influenzano l’allenamento",T.ther],["Limitazioni",T.lim],["Obiettivi di peso e composizione",T.goal],["Dai consulti",T.con]].filter(x=>x[1]).map(([k,v])=>`<p class="sm" style="margin:6px 0 0;white-space:pre-wrap"><b>${k}:</b> ${esc(v)}</p>`).join("")+(T.at?`<p class="xs mu" style="margin:6px 0 0">Aggiornata il ${clDt(T.at)}</p>`:""):`<p class="sm mu">Esempio: “Ipotiroidismo in terapia: evitare l’allenamento a digiuno al mattino. Obiettivo −4 kg mantenendo la massa magra.”</p>`}
${csLine("tn","la nota è visibile al personal trainer")}</section>`}
function tnEd(){const T=(CX.c.info&&CX.c.info.tn)||{};clBox("Nota per l’allenamento",clTa("tnc","Condizioni da considerare",T.cond,"es. ipotiroidismo in terapia, reflusso")+clTa("tnt","Terapie che influenzano l’allenamento",T.ther,"es. levotiroxina al mattino: allenamento almeno 1 ora dopo")+clTa("tnl","Limitazioni",T.lim,"es. evitare digiuno prolungato prima dell’allenamento")+clTa("tng","Obiettivi di peso e composizione",T.goal,"es. −4 kg in 4 mesi mantenendo la massa magra"),
 async b=>{await cxSaveInfo({tn:{cond:clGv(b,"tnc"),ther:clGv(b,"tnt"),lim:clGv(b,"tnl"),goal:clGv(b,"tng"),con:T.con||"",at:iso(today())}})})}
// PT: legge la nota del nutrizionista
function tnFrom(){const T=CX.c.xs&&CX.c.xs.tn;if(!T){return others("m").length?`<div class="clal">${ik("leaf",18)}<span>${others("m").map(t=>esc(t.name)).join(", ")} segue anche l’alimentazione: può condividere con te una nota per l’allenamento, se il cliente acconsente.</span></div>`:""}
 return`<section class="card cltn"><div class="ch"><h3>${ik("leaf",18)} Dal nutrizionista · ${esc(T.from)}</h3>${T.at?`<span>aggiornata il ${clDt(T.at)}</span>`:""}</div>${[["Condizioni da considerare",T.cond],["Terapie che influenzano l’allenamento",T.ther],["Limitazioni",T.lim],["Obiettivi di peso e composizione",T.goal],["Dai consulti",T.con]].filter(x=>x[1]).map(([k,v])=>`<p class="sm" style="margin:6px 0 0;white-space:pre-wrap"><b>${k}:</b> ${esc(v)}</p>`).join("")||'<p class="sm mu">Nota vuota.</p>'}<p class="xs mu" style="margin:8px 0 0">Condivisa con il consenso del cliente. Per dubbi clinici rivolgiti al nutrizionista.</p></section>`}
// PT: scrive la nota per il nutrizionista (gli infortuni aperti passano in automatico)
function pnCard(){if(!others("m").length)return"";const A=(CX.c.info&&CX.c.info.ath)||{},open=(A.inj||[]).filter(x=>x.st!="ok"),nu=others("m").map(t=>esc(t.name)).join(", ");
 return`<section class="card"><div class="ch"><h3>${ik("leaf",18)} Nota per il nutrizionista</h3><button class="lk" onclick="pnEd()">${A.pn?"Modifica":"Scrivi"}</button></div>
<p class="xs mu" style="margin:0 0 6px">La vede ${nu}, insieme agli infortuni in corso (${open.length}), solo con il consenso del cliente. Non vede test, storico né le tue note interne.</p>
${A.pn?`<p class="sm" style="white-space:pre-wrap;margin:0">${esc(A.pn)}</p>`:`<p class="sm mu">Esempio: “Da questa settimana 4 sedute invece di 3, due con corsa lunga: carico in aumento.”</p>`}
${csLine("pn","la nota è visibile al nutrizionista")}</section>`}
function pnEd(){const A=(CX.c.info&&CX.c.info.ath)||{};clBox("Nota per il nutrizionista",clTa("pnt","Nota",A.pn,"es. preparazione per la gara di marzo: volume in aumento fino a febbraio"),async b=>{await atSave({pn:clGv(b,"pnt")})})}
// nutrizionista: legge la nota del PT
function pnFrom(){const P=CX.c.xs&&CX.c.xs.pn;if(!P)return"";
 return`<section class="card cltn"><div class="ch"><h3>${ik("dumb",18)} Dal personal trainer · ${esc(P.from)}</h3></div>${P.note?`<p class="sm" style="white-space:pre-wrap;margin:0">${esc(P.note)}</p>`:""}
${P.inj.length?`<p class="sm b" style="margin:8px 0 4px">Infortuni in corso</p>${P.inj.map(x=>`<p class="sm" style="margin:2px 0">• ${esc((ATZ.find(z=>z[0]==x.z)||[0,x.z])[1])}${x.side!="-"?" "+({sx:"sinistra",dx:"destra",bil:"bilaterale"}[x.side]||""):""} · ${esc((ATP.find(z=>z[0]==x.tp)||[0,x.tp])[1]).toLowerCase()} · dal ${clDt(x.d)} · ${ATS[x.st][0].toLowerCase()}</p>`).join("")}`:`<p class="xs mu" style="margin:6px 0 0">Nessun infortunio in corso.</p>`}<p class="xs mu" style="margin:8px 0 0">Condivisa con il consenso del cliente.</p></section>`}
