"use strict";
/* Zeno Fit · Gioco: obiettivo giornaliero scelto, fiamma della serie, traguardi, suoni, frasi di Zeno, classifica.
   Meccaniche ispirate alle app di abitudini (serie, salva-serie, traguardi, classifiche settimanali);
   suoni, frasi e animazioni sono originali di Zeno Fit. */

/* ---------- obiettivo giornaliero: lo sceglie la persona, vale da quel giorno in poi ---------- */
const DGO=[[50,"Leggero","Per le settimane piene di impegni"],[70,"Regolare","Il ritmo consigliato"],[85,"Serio","Quasi tutto, quasi ogni giorno"],[95,"Intenso","Ogni cosa, ogni giorno"]];
function gOn(ds){const H=(st&&st.set&&Array.isArray(st.set.dg))?st.set.dg:[];let g=70;for(const[f,v]of H)if(f<=ds)g=v;return g}
function gSync(){GOAL=gOn(iso(today()))}
function dgSet(v){const ds=iso(today());st.set.dg=((st.set.dg||[]).filter(x=>x[0]<ds)).concat([[ds,v]]);gSync();sv();snd("tap");closeS();draw(1);toast("Obiettivo: "+v+" punti al giorno ✓")}
function dgSheet(){const cur=gOn(iso(today()));sheet(`<div style="text-align:center">${zeno("happy",88,"coach")}</div><h2 style="text-align:center">Il tuo obiettivo giornaliero</h2><p class="sm mu" style="text-align:center;margin-top:-4px">Quanti punti vuoi fare ogni giorno? La serie cresce ogni giorno che lo raggiungi. Puoi cambiarlo quando vuoi: vale da oggi.</p>
<div class="dgl">${DGO.map(([v,n,s])=>`<button class="dgo ${v==cur?"on":""}" onclick="dgSet(${v})"><b>${n}</b><span>${s}</span><i>${v} punti</i></button>`).join("")}</div>`)}

/* ---------- fiamma della serie: cresce con i giorni ---------- */
function flame(n,sz=22){const t=n>=100?"f4":n>=30?"f3":n>=7?"f2":n>=1?"f1":"f0";
 return `<span class="fl ${t}" style="--s:${sz}px" aria-hidden="true"><svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><path class="fo" d="M12 2c1.2 3.2 5.5 5.6 5.5 10.6A5.5 5.5 0 0 1 12 18.2a5.5 5.5 0 0 1-5.5-5.6c0-2.3 1.2-3.9 2.4-5 .2 1.7 1 2.8 2.1 3.2C10.6 7.6 11.2 4.6 12 2Z"/><path class="fi" d="M12 9.6c.7 1.5 2.6 2.7 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.2.6-2 1.3-2.6.1.8.5 1.3 1 1.5-.1-1.5.1-2.9.3-3.9Z"/></svg></span>`}

/* ---------- traguardi della serie ---------- */
const MSD=[3,7,14,30,50,100,150,200,365,500,730,1000];
const MSN={3:"Primi passi",7:"Una settimana intera",14:"Due settimane",30:"Un mese",50:"Cinquanta",100:"Cento giorni",150:"Centocinquanta",200:"Duecento",365:"Un anno",500:"Cinquecento",730:"Due anni",1000:"Mille giorni"};
function msNext(n){return MSD.find(m=>m>n)||null}
// controllo dopo ogni salvataggio: se la serie ha appena superato un traguardo nuovo, festa speciale
function msCheck(){const S=streaks();st.msk=st.msk||[];const hit=MSD.filter(m=>S.cur>=m&&!st.msk.includes(m));if(!hit.length)return false;const m=hit[hit.length-1];st.msk.push(...hit);msParty(m,S);return true}
function msParty(m,S){const c=$("cel"),nx=msNext(m);snd("ms");
 c.innerHTML=`<div class="cb msb"><div class="msf">${flame(m,96)}<b class="msn" data-n="${m}">0</b></div>${zeno("proud",92).replace('class="zn','class="zn zA-jump')}<h2>${m} giorni di fila!</h2><p class="msl">${esc(MSN[m]||"Traguardo")}</p><p class="sm mu">${esc(zpick(ZMS))}${nx?` Prossimo traguardo: ${nx} giorni.`:""}</p><button class="btn" onclick="$('cel').classList.remove('on')">Continua</button></div>`+Array.from({length:36},(_,i)=>`<i class="cf" style="left:${(i*29)%100}%;animation-delay:${(i%9)*.07}s;background:${["#E8590C","#E3A008","#FFB547","#1F9D55","#2F6FDB"][i%5]}"></i>`).join("");
 c.classList.add("on");const el=c.querySelector(".msn");countUp(el,m,900);try{navigator.vibrate&&navigator.vibrate([20,40,20,40,60])}catch(e){}}
function countUp(el,to,ms){if(!el)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent=to;return}const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function msGrid(){const S=streaks(),got=new Set(st.msk||[]);
 return `<section class="card"><div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">Traguardi della serie</h3><span class="xs mu">record ${S.best} ${S.best==1?"giorno":"giorni"}</span></div><div class="msg">${MSD.map(m=>{const on=got.has(m)||S.best>=m;return`<div class="msi ${on?"on":""}" title="${esc(MSN[m])}">${flame(on?m:0,28)}<b>${m}</b><small>${on?esc(MSN[m]):"da sbloccare"}</small></div>`}).join("")}</div>${msNext(S.cur)?`<p class="xs mu" style="margin:10px 0 0">Prossimo: ${msNext(S.cur)} giorni · te ne mancano ${msNext(S.cur)-S.cur}.</p>`:""}</section>`}

/* ---------- suoni: sintetizzati nel browser, nessun file audio ---------- */
let AC=null;const sndOn=()=>!(st&&st.set&&st.set.snd===0);
function snd(k,step=0){if(!sndOn())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state=="suspended")AC.resume()}catch(e){return}
 const t=AC.currentTime,note=(f,d,s=0,type="sine",v=.16,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t+s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+s+d);g.gain.setValueAtTime(0,t+s);g.gain.linearRampToValueAtTime(v,t+s+.012);g.gain.exponentialRampToValueAtTime(.0008,t+s+d);o.connect(g).connect(AC.destination);o.start(t+s);o.stop(t+s+d+.02)};
 // note in Hz: do5 523, mi5 659, sol5 784, do6 1047, la4 440, sol4 392
 ({tap:()=>note(880,.06,0,"triangle",.07),
   ok:()=>{note(659,.09,0,"triangle",.13);note(988,.16,.07,"triangle",.13)},
   undo:()=>{note(392,.12,0,"sine",.1,330)},
   goal:()=>{[523,659,784,1047].forEach((f,i)=>note(f,.22,i*.09,"triangle",.14));note(1568,.35,.4,"sine",.06)},
   ms:()=>{[392,523,659,784,1047,1319].forEach((f,i)=>note(f,.26,i*.08,"triangle",.13));note(1047,.6,.5,"sine",.09);note(1319,.6,.5,"sine",.07)},
   pet:()=>{note(1175,.08,0,"sine",.06);note(1397,.1,.06,"sine",.06)},
   boop:()=>note(523,.08,0,"sine",.09,784),
   // esercizio: "pop" brillante che sale con la serie di tocchi; dal 5° tocco una scintilla in più
   k_e:()=>{const f=PENTA[step];note(f,.07,0,"square",.05);note(f*1.5,.14,.05,"triangle",.12);if(step>=4)note(f*2,.18,.12,"sine",.05)},
   // pasto: doppio "bloop" morbido
   k_m:()=>{const f=PENTA[Math.min(step,5)]*.75;note(f,.1,0,"sine",.14,f*1.25);note(f*1.25,.12,.09,"sine",.1,f*1.5)},
   // abitudine: campanellino a due note
   k_h:()=>{const f=PENTA[step];note(f*1.5,.25,0,"sine",.09);note(f*2,.3,.06,"sine",.06)},
   // studio/concentrazione: tic-tac leggero
   k_fo:()=>{note(1760,.03,0,"square",.04);note(1320,.05,.07,"triangle",.07)},
   // esame serale: campana calda
   k_jd:()=>{note(392,.6,0,"sine",.12);note(588,.5,.02,"sine",.06);note(784,.4,.04,"sine",.04)},
   // peso: clic secco
   k_w:()=>note(660,.05,0,"triangle",.09),
   // allenamento completo: fanfara breve con accordo finale
   wo:()=>{[392,523,659].forEach((f,i)=>note(f,.12,i*.1,"square",.06));[523,659,784,1047].forEach(f=>note(f,.55,.32,"triangle",.08));note(2093,.4,.45,"sine",.04)}}[k]||(()=>{}))()}

/* ---------- suoni diversi per ogni cosa che segni, con la "serie di tocchi" ----------
   Più cose segni di fila (entro 4 secondi), più la nota sale: da 1 a 8 gradini della scala pentatonica.
   Esercizio, pasto, abitudine, studio e diario hanno timbri diversi; l'allenamento completo ha una fanfara. */
let CMB={n:0,t:0};const PENTA=[523,587,659,784,880,1047,1175,1319,1568];
function sndK(k,d){if(d<0){CMB.n=0;snd("undo");return}const now=Date.now();CMB.n=now-CMB.t<4000?Math.min(8,CMB.n+1):0;CMB.t=now;
 if(k=="e"&&woDone()){CMB.n=0;snd("wo");return}snd("k_"+(({e:"e",m:"m",h:"h",fo:"fo",jd:"jd",mr:"h",x:"m",w:"w"})[k]||"e"),CMB.n)}
// allenamento di oggi completato con l'ultimo esercizio segnato?
function woDone(){try{const d=today(),ds=iso(d),ex=exOf(d,ds),g=G(ds);return ex.length>0&&ex.every(e=>g.e&&g.e[e.id])&&!woDone.ds?(woDone.ds=ds,true):false}catch(e){return false}}
/* ---------- frasi di Zeno (originali): reazioni e promemoria ---------- */
const ZMS=["Le orecchie non mi stavano più dritte dall’emozione.","Costanza vera, non fortuna.","Seneca direbbe che il tempo usato bene non si perde mai.","Così si costruisce un’abitudine: un giorno sopra l’altro.","Non sei veloce: sei costante. Ed è meglio."];
// Notifiche a fasi: amichevole → urgenza serale → "ti ho beccato" → assenza (triste) → addio → cambio di voce.
// Crono è la tartaruga del paradosso di Zenone (Achille e la tartaruga): arriva quando Zeno viene ignorato.
const ZN={
 // 20:30, serie in corso e obiettivo non raggiunto: urgenza e "ti ho beccato" a rotazione
 sc:[["🔥 La fiamma trema","{n} di serie e ti mancano {miss} punti. Dieci minuti adesso valgono più di un’ora domani."],
  ["⏰ Zeno ha guardato l’orologio due volte","La serie di {n} scade a mezzanotte. Un’abitudine e un pasto segnato, e sei a posto."],
  ["👀 Telefono in mano, eh?","Visto che ci sei: apri Zeno Fit e porta a casa gli ultimi {miss} punti. La serie di {n} ringrazia."],
  ["🐇 Zeno ha drizzato le orecchie","Ha sentito il rumore di una serie che sta per spegnersi. {n}, mancano {miss} punti."],
  ["🔥 {n} non si buttano così","Hai sudato per ognuno di quei giorni. Mancano {miss} punti per tenerli tutti."]],
 // 20:30, nessuna serie in corso
 sc0:[["🐇 Oggi sei a {sc} su {goal}","Basta poco per chiudere la giornata in positivo e accendere la fiamma."],
  ["🔥 Zeno ha un fiammifero in mano","Arriva a {goal} punti oggi e domani la serie parte da uno."],
  ["🐇 Una cosa sola, giuro","Segna un’abitudine o un pasto: è così che si riparte."]],
 // 22:30, ultima chiamata (solo con una serie in corso)
 sc2:[["🚨 Ultima chiamata, davvero","Entro mezzanotte: {miss} punti e la serie di {n} è salva."],
  ["🚨 Zeno ha già il pigiama. Tu?","Prima di spegnere la luce: {miss} punti per tenere viva la serie di {n}."],
  ["🚨 Novanta minuti a mezzanotte","Come nei recuperi: si può ancora vincere. Mancano {miss} punti."]],
 wo:[["🐇 Tra 15 minuti: {s}","Scarpe, borraccia, telefono in modalità focus. Al resto penso io."],["🏋️ {s} ti aspetta","{x} esercizi, uno alla volta. Si parte tra un quarto d’ora."],["🐇 Riscaldamento mentale","Tra 15 minuti {s}. Respira: oggi conta esserci."]],
 jd:[["🏛️ Esame serale","Cosa ho fatto bene? Dove ho sbagliato? Cosa posso migliorare? Due minuti, poi si dorme da stoici."],["🏛️ Due minuti per te","Rileggi la giornata prima di chiuderla. Marco Aurelio lo faceva ogni sera."]],
 // assenza: si parte dal tono triste, poi l'addio, poi cambia voce
 bk2:[["🥺 Due giorni senza di te","Le orecchie di Zeno stanno scendendo. Cinque minuti, un’abitudine sola?"],["🐇 Zeno ti ha tenuto il posto","Sono passati due giorni. Il tuo piano è ancora lì, uguale a come l’hai lasciato."]],
 bk3:[["😢 Zeno conta i giorni","Sono tre. Il corpo non ha dimenticato nulla: ricominciare costa meno di quanto pensi."],["🐇 Ho provato a correre da solo","Non è la stessa cosa. Torna per un allenamento corto, anche solo il riscaldamento."]],
 bk5:[["🐢 Sono Crono, l’amico lento di Zeno","Dice che lo stai ignorando. Io sono una tartaruga: vado piano, ma almeno mi muovo."],["🐢 Crono qui","Zeno è troppo agitato per scriverti. Io ti dico solo: un passo al giorno, anche piccolo."]],
 bk7:[["🐇 Va bene, ho capito","Smetto di scriverti, promesso. Quando vorrai ripartire, la serie ricomincia da uno e io sarò qui."],["🐇 Mi faccio da parte","Una settimana di silenzio è un messaggio chiaro. Niente più notifiche da me. Ma la porta resta aperta."]],
 bk30:[["🐢 È passato un mese","Crono nel frattempo ha fatto più strada di te. Un allenamento breve e lo raggiungi."],["🐢 Crono ti saluta","Trenta giorni. La lepre è ancora qui ad aspettare. Ripartiamo da una cosa sola?"]]};
const zfill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
// sceglie una frase diversa a seconda del giorno: varia senza essere casuale ad ogni ricalcolo
const zrot=(k,ds,o)=>{const L=ZN[k];let h=0;for(const c of ds+k)h=(h*31+c.charCodeAt(0))>>>0;const p=L[h%L.length];return{t:zfill(p[0],o),b:zfill(p[1],o)}};

/* ---------- classifica settimanale (gruppi con codice, adesione volontaria) ---------- */
let LGD=null;
async function lgLoad(){if(!me||DEMO){LGD=DEMO?dmLeague():{groups:[]};return}const r=await api("league");LGD=r.ok?r.d:{groups:[]}}
function lgCard(){if(!me&&!DEMO)return"";if(!LGD){lgLoad().then(()=>{const b=$("lgc");if(b)b.outerHTML=lgCard()});return`<section class="card" id="lgc"><h3 style="margin:0">Classifica della settimana</h3><p class="sm mu">Carico…</p></section>`}
 const G=LGD.groups||[],end=(()=>{const d=addD(mon(today()),7);const h=Math.round((d-new Date())/36e5);return h>48?Math.ceil(h/24)+" giorni":h+" ore"})();
 return `<section class="card" id="lgc"><div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">🏆 Classifica della settimana</h3><span class="xs mu">si chiude tra ${end}</span></div>
${G.length?G.map(g=>`<div class="lgg"><div class="row" style="justify-content:space-between;align-items:center;margin:10px 0 6px"><b>${esc(g.name)}</b><span class="xs mu">codice <b>${esc(g.code)}</b> · <button class="lk" onclick="lgLeave('${esc(g.code)}')">esci</button></span></div>
 ${g.rank.map((r,i)=>`<div class="lgr ${r.me?"me":""}"><span class="lgp ${i<3?"p"+(i+1):""}">${i+1}</span><span class="f1"><b>${esc(r.nick)}${r.me?" (tu)":""}</b>${r.cur?` <small>${flame(r.cur,14)} ${r.cur}</small>`:""}</span><b>${r.xp} XP</b></div>`).join("")}</div>`).join("")
 :`<p class="sm mu" style="margin:8px 0 10px">Sfida amici, compagni di squadra o gli altri clienti del tuo coach: vince chi fa più punti dal lunedì alla domenica. Si vede solo il soprannome che scegli.</p>`}
<div class="two" style="margin-top:10px"><button class="btn g sm" onclick="lgNew()">Crea un gruppo</button><button class="btn g sm" onclick="lgJoin()">Entra con un codice</button></div></section>`}
async function lgNew(){const name=prompt("Nome del gruppo (es. Amici della palestra)");if(!name)return;const nick=prompt("Il tuo soprannome in classifica",me?me.username:"");if(!nick)return;const r=await api("league/new","POST",{name,nick});if(!r.ok){toast(r.d.e||"Non riuscito");return}toast("Gruppo creato: codice "+r.d.code);snd("ok");await lgLoad();draw(1)}
async function lgJoin(){const code=prompt("Codice del gruppo");if(!code)return;const nick=prompt("Il tuo soprannome in classifica",me?me.username:"");if(!nick)return;const r=await api("league/join","POST",{code:code.trim().toUpperCase(),nick});if(!r.ok){toast(r.d.e||"Codice non valido");return}toast("Sei nel gruppo ✓");snd("ok");await lgLoad();draw(1)}
async function lgLeave(code){if(!confirm("Uscire da questo gruppo?"))return;const r=await api("league/leave","POST",{code});if(r.ok){await lgLoad();draw(1)}}
// punti della settimana salvati con lo stato: il server li usa per la classifica
function xwSync(){try{const S=streaks();st.xw={w:iso(mon(today())),xp:Math.min(700,S.xpW),cur:S.cur}}catch(e){}}
