/* ---------- Pilota: feedback e guida di Zeno al primo utilizzo ----------
   Feedback (server: lib/api/pilot.js, endpoint fb; si leggono nell'HQ):
   - fbAsk(k): dopo il primo uso di una funzione, una domanda sola «Com'è andata?» (una volta per funzione, st.set.fbd)
   - fbS(): «Qualcosa non è chiaro?» da Impostazioni e dal pannello Pro
   - fbWeek(): una volta a settimana ai professionisti, «Cosa ti ha fatto perdere tempo?»
   Guida (tutStart): passi con Zeno sopra gli elementi veri della schermata; c = cliente, p = professionista, s = studio.
   Si vede una volta per tipo (st.set.tut), si può saltare e rivedere da Impostazioni. Nella demo la guida del Pro parte da sola. */
const FBK={af:"«Hai mangiato altro?»",ap:"l’agenda",pl:"l’invio del piano",ez:"la vista essenziale",st:"lo studio"};
function fbSeen(k){st.set.fbd=st.set.fbd||{};return !!st.set.fbd[k]}
function fbAsk(k){if(DEMO||!me||fbSeen(k))return;st.set.fbd[k]=Date.now();sv();setTimeout(()=>fbCard(k),900)}
function fbCard(k){const o=document.getElementById("fbc");if(o)o.remove();const d=document.createElement("div");d.id="fbc";d.className="fbc";d.setAttribute("role","dialog");d.setAttribute("aria-label","Com’è andata?");
 d.innerHTML=`<div class="row" style="gap:10px;align-items:flex-start">${zeno("happy",44)}<div class="f1"><b>Com’è andata con ${esc(FBK[k]||"questa funzione")}?</b><div class="fbm">${[[-1,"😕","Difficile"],[0,"😐","Così così"],[1,"🙂","Facile"]].map(([v,e,l])=>`<button onclick="fbMood('${k}',${v},this)" aria-label="${l}"><span>${e}</span><small>${l}</small></button>`).join("")}</div>
<div id="fbx" hidden><textarea id="fbt" rows="2" maxlength="600" placeholder="Cosa ti ha bloccato? (facoltativo)"></textarea><button class="btn sm" onclick="fbSend('${k}')">Invia</button></div></div><button class="ib" style="width:34px;height:34px" onclick="document.getElementById('fbc').remove()" aria-label="Chiudi">✕</button></div>`;
 document.body.appendChild(d)}
let FBM=null;
function fbMood(k,v,b){FBM=v;b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x==b));if(v>0){fbSend(k);return}$("fbx").hidden=false;$("fbt").focus()}
async function fbSend(k,txt){const t=txt!=null?txt:($("fbt")?$("fbt").value.trim():"");const r=await api0("fb","POST",{k,mood:FBM,text:t,page:typeof tab!="undefined"?tab:"",dev:(innerWidth<700?"telefono":"computer")+(/iPhone|iPad/.test(navigator.userAgent)?" iOS":/Android/.test(navigator.userAgent)?" Android":"")});
 const c=document.getElementById("fbc");if(c)c.remove();FBM=null;toast(r.ok?"Grazie. Lo leggiamo tutto":(r.d&&r.d.e)||"Non inviato: riprova più tardi");return r.ok}
function fbS(){FBM=null;sheet(`<h2>Qualcosa non è chiaro?</h2><div class="afz zint">${zeno("think",60,"coach")}<div class="aubb">Scrivi cosa hai provato a fare e dove ti sei bloccato. Leggiamo tutto, servono a migliorare l’app.</div></div>
<div class="fbm" style="margin:8px 0 10px">${[[-1,"😕","Difficile"],[0,"😐","Così così"],[1,"🙂","Facile"]].map(([v,e,l])=>`<button onclick="FBM=${v};this.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==this))"><span>${e}</span><small>${l}</small></button>`).join("")}</div>
<label class="fl"><span>Il tuo messaggio</span><textarea id="fbt2" rows="4" maxlength="600" placeholder="es. Non trovo dove cambiare l’orario del pranzo"></textarea></label>
<p class="xs mu">Non scrivere dati sanitari o di altre persone: per quelli c’è la cartella.</p><div class="two"><button class="btn" onclick="fbSend('altro',$('fbt2').value.trim()).then(ok=>{if(ok)closeS()})">Invia</button><button class="btn g" onclick="closeS()">Chiudi</button></div>`)}
// una volta a settimana, solo ai professionisti (pannello Pro)
function fbWeek(){if(DEMO||!me||!me.pro)return "";const w=st.set.fbw||0;if(Date.now()-w<7*864e5)return "";
 return `<section class="card fbw"><div class="row" style="gap:10px">${zeno("think",48,"coach")}<div class="f1"><b>Cosa ti ha fatto perdere tempo questa settimana?</b><div class="xs mu">Una riga basta. Ci aiuta a decidere cosa migliorare prima.</div></div></div>
<textarea id="fbwt" rows="2" maxlength="600" placeholder="es. Copiare lo stesso pasto su più giorni"></textarea><div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" onclick="fbWSend()">Invia</button><button class="lk" onclick="st.set.fbw=Date.now();sv();rd()">Non ora</button></div></section>`}
async function fbWSend(){const t=($("fbwt").value||"").trim();if(!t){toast("Scrivi una riga, oppure tocca Non ora");return}FBM=null;if(await fbSend("settimana",t)){st.set.fbw=Date.now();sv();rd()}}

/* ---- guida con Zeno ---- */
const TUT={
 c:[["",`Ciao, sono Zeno. Ti faccio vedere l’app in quattro passi. Se vuoi, puoi saltare.`],
  [".now,.card.ez",`Qui trovi cosa fare <b>adesso</b>: il pasto, l’allenamento o l’abitudine del momento.`],
  ["#hab,.ezhb",`Quando fai qualcosa, toccalo: si segna come <b>fatto</b> e chi ti segue lo vede.`],
  ["#nav [data-t=m],#nav button:nth-child(3)",`Nella scheda <b>Dieta</b> ci sono tutti i pasti. Se mangi qualcosa di diverso, scrivilo come lo diresti a un amico: le calorie le calcolo io.`],
  ["",`Ultima cosa: attiva le <b>notifiche</b>, così ti ricordo pasti, allenamenti e appuntamenti.`,"notif"]],
 p:[["",`Ciao, sono Zeno. Questo è il tuo pannello. Ti mostro le quattro cose che userai di più.`],
  ["#dk-pr,#prn",`Ogni mattina qui trovi <b>chi ha bisogno di te</b>: dolori, messaggi, chi si è fermato. Il resto procede da solo.`],
  ["#dk-cl,#pcl",`Tocca un cliente per aprire la sua <b>scheda</b>: aderenza, piano, cartella, messaggi.`],
  ["#dk-ag,#agp",`L’<b>agenda</b>: fissi un appuntamento e al cliente arriva la notifica, più un promemoria il giorno prima e un’ora prima.`],
  [".dkac .btn,#pnew",`Da qui aggiungi un <b>nuovo cliente</b>: il piano lo prepari tu, o lo convertiamo noi dai tuoi file.`]],
 s:[["#dk-st,#stp",`Questo è lo <b>studio</b>: vedi l’agenda di tutti i professionisti e fissi appuntamenti per loro.`],
  ["#stinv",`Da qui <b>inviti i colleghi</b>. Ognuno vede solo i suoi clienti; tu vedi l’agenda di tutti.`]]};
// giro guidato della demo per i professionisti: apre davvero le schermate, passo per passo (anche da telefono)
const dmC=()=>(typeof PD!="undefined"&&PD&&PD.clients||[]).find(c=>c.status=="on"&&c.x&&!c.x.np)||(PD&&PD.clients[0]);
const TUD=()=>{const nu=DEMO=="nu",pt=DEMO=="pt";return[
 {t:`Ciao, sono Zeno. In due minuti ti mostro come lavoreresti con Gino Fit ${nu?"con i tuoi pazienti":"con i tuoi clienti"}. I dati sono inventati e non salviamo niente. Puoi uscire quando vuoi con «Salta».`,go:()=>{closeS();if(tab!="x")go("x")}},
 {s:"#dk-pr,#prn",t:`Ogni mattina qui trovi <b>chi ha bisogno di te</b>: dolori o difficoltà segnalati, messaggi, chi si è fermato, abbonamenti da rinnovare. Chi procede bene non ti fa perdere tempo.`},
 {s:"#dk-ag,#agp",t:`La tua <b>agenda</b>, come Teams o Google Calendar. ${matchMedia("(pointer:coarse)").matches?"Tocca":"Trascina su"} uno spazio libero per fissare un appuntamento: ${nu?"il paziente":"il cliente"} riceve la notifica e i promemoria il giorno prima e un’ora prima.`},
 {s:".cxt",t:`Questa è la <b>scheda ${nu?"del paziente":"del cliente"}</b>. In Panoramica vedi l’aderenza, i check-in e cosa ha segnato giorno per giorno.`,go:()=>{const c=dmC();if(c)pcS(c.id,"ov")}},
 {s:".cxha .btn.g,.cxha .btn",t:`Da qui <b>modifichi il piano</b>: ${pt?"sedute, esercizi, carichi":nu?"pasti, grammature, sostituzioni":"allenamento e pasti"}, abitudini. Quando salvi, lo trova aggiornato nell’app.`,go:()=>{if(!CX){const c=dmC();if(c)pcS(c.id,"ov")}else cxTab("ov")}},
 {s:".clbar",t:pt?`La <b>scheda atletica</b>: test fisici con l’andamento, infortuni, carico settimanale. Qui arrivano anche le indicazioni del fisioterapista.`:`La <b>cartella clinica</b>: anamnesi, esami del referto con i valori fuori range, misure e bioimpedenza, équipe di cura. Solo con il consenso ${nu?"del paziente":"del cliente"}, che le note cliniche non le vede.`,
  go:()=>{if(!CX){const c=dmC();if(c)pcS(c.id)}const T=cxTabs(CX.c).map(x=>x[0]);cxTab(T.includes(pt?"at":"cl")?(pt?"at":"cl"):T.includes("at")?"at":"cl")}},
 {s:"#shc .cxb .card",t:`<b>Messaggi e gestione</b>: gli appuntamenti di ${nu?"questo paziente":"questo cliente"}, i messaggi e l’abbonamento con prezzo e scadenza.`,go:()=>{if(!CX){const c=dmC();if(c)pcS(c.id,"mg")}else cxTab("mg")}},
 {s:".dkac .btn,#pnew",t:`<b>Nuovo ${nu?"paziente":"cliente"}</b> in 6 passi: scegli cosa segui, prepari il piano (da un modello, da zero o dai tuoi file: la conversione la facciamo noi) e mandi l’invito su WhatsApp.`,go:()=>{closeS();if(tab!="x")go("x")}},
 {s:".now,.card.ez",t:`E questo è quello che vede ${nu?"il tuo paziente":"il tuo cliente"}: <b>cosa fare adesso</b>, ora per ora. Spunta pasti e allenamenti e tu lo vedi subito nel pannello.`,go:()=>{closeS();go("t")}},
 {s:".dmx",t:`Ti piace? <b>Chiedi l’accesso</b> al pilota: partiamo con pochi professionisti e i tuoi piani li convertiamo noi. Puoi rifare questo giro quando vuoi da «Giro guidato».`,go:()=>{closeS();go("x")}}]};
let TU=null;
function tutOn(k){return !(st.set.tut&&st.set.tut[k])}
const tutDemo=k=>{try{return !!sessionStorage.getItem("tut"+k)}catch(e){return false}};
const TUM={};
// la guida parte solo dopo l'accesso (o nella demo), mai sopra la schermata di login
const tutReady=()=>(DEMO||!!me)&&!document.getElementById("au").classList.contains("on");
function tutMaybe(k){if(DEMO){if(k!="p")return;k="d"}if(TU||TUM[k]||!tutOn(k)||!tutReady()||(DEMO&&tutDemo(k)))return;TUM[k]=setTimeout(()=>{TUM[k]=0;
  // parte solo se si è ancora sulla schermata giusta e non c'è una finestra aperta
  if(TU||!tutReady()||document.getElementById("sh").classList.contains("on")||(k=="c"&&tab!="t")||(k!="c"&&tab!="x"))return;if(DEMO){if(tutDemo(k))return;try{sessionStorage.setItem("tut"+k,1)}catch(e){}}tutStart(k)},900)}
const tutSteps=k=>k=="d"?TUD():TUT[k].map(([s,t,a])=>({s,t,a}));
function tutStart(k){closeS();TU={k,i:0,S:tutSteps(k)};tutStep()}
function tutStep(){const st=TU&&TU.S[TU.i];if(st&&st.go){try{st.go()}catch(e){}setTimeout(tutDraw,450)}else tutDraw()}
function tutEnd(){if(!TU)return;st.set.tut=st.set.tut||{};st.set.tut[TU.k]=1;if(!DEMO)sv();TU=null;const o=document.getElementById("tuo");if(o)o.remove()}
function tutGo(d){if(!TU)return;TU.i+=d;if(TU.i>=TU.S.length){const k=TU.k;tutEnd();toast(k=="d"?"Buon giro. Prova pure tutto da solo":"Buon lavoro. La guida la ritrovi in Impostazioni");return}TU.i=Math.max(0,TU.i);tutStep()}
function tutDraw(){if(!TU)return;const S=TU.S,I=TU.i,{s:sel,t:txt,a:act}=S[I];let el=null;if(sel)for(const q of sel.split(",")){const e=document.querySelector(q);if(e&&e.offsetParent!==null){el=e;break}}
 if(sel&&!el&&S.length>1){TU.i++;if(TU.i>=S.length){tutEnd();return}return tutStep()}
 let o=document.getElementById("tuo");if(!o){o=document.createElement("div");o.id="tuo";o.className="tuo";o.setAttribute("role","dialog");o.setAttribute("aria-live","polite");document.body.appendChild(o)}
 const place=()=>{if(!TU||TU.i!=I||!o.isConnected)return;const r=el?el.getBoundingClientRect():null,H=innerHeight,W=innerWidth,pad=8;
  o.innerHTML=`${r?`<div class="tuh" style="top:${r.top-pad}px;left:${Math.max(4,r.left-pad)}px;width:${Math.min(W-8,r.width+pad*2)}px;height:${Math.min(H*.6,r.height+pad*2)}px"></div>`:`<div class="tub0"></div>`}
<div class="tub" style="${r?(r.top>H/2?`bottom:${H-r.top+16}px`:`top:${Math.min(H-220,r.top+Math.min(H*.6,r.height)+16)}px`):"top:50%;transform:translateY(-50%)"}"><div class="row" style="gap:12px;align-items:flex-start">${zeno(TU.i==S.length-1?"proud":"happy",56,"coach")}<p class="f1">${txt}</p></div>
<div class="row" style="gap:10px;margin-top:10px"><span class="xs mu" style="white-space:nowrap">${TU.i+1} di ${S.length}</span><button class="lk" onclick="tutEnd()">Salta</button><span class="f1"></span>${TU.i?`<button class="btn g sm" onclick="tutGo(-1)">Indietro</button>`:""}${act=="notif"&&typeof pushOn=="function"&&me?`<button class="btn g sm" onclick="tutEnd();pushOn()">Attiva</button>`:""}<button class="btn sm" onclick="tutGo(1)">${TU.i==S.length-1?"Fatto":"Avanti"}</button></div></div>`};
 if(el){el.scrollIntoView({block:"center",behavior:"instant"});requestAnimationFrame(place)}else place()}
addEventListener("resize",()=>{if(TU)tutDraw()});
