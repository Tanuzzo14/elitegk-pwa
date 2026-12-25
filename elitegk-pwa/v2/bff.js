/* Gino Fit v2 · BFF (backend-for-frontend) nel browser.
   Gira come script classico dopo il motore dell'app attuale (js/core.js … js/studio.js) e prima di js/app.js:
   vede le stesse variabili globali (st, tab, me, PD…) e le stesse funzioni.
   Espone a React solo due cose:
   - ZF.vm.*  : dati pronti per lo schermo (view-model), niente HTML salvo i blocchi «ospitati» dichiarati come tali
   - ZF.act() : le azioni, che chiamano le funzioni del motore (salvataggio, sincronizzazione, server restano quelli)
   e ZFH, l'aggancio che js/app.js usa al posto di disegnare le viste (draw/nav).
   Regola: il testo dell'utente arriva a React come testo (React lo protegge); l'HTML ospitato è prodotto dal motore,
   che usa già esc() su tutto ciò che viene dall'utente. */

// Mascotte: segnali dal motore (src/mascot/useMascotController.ts, evento "zf-mascot"). Si avvolgono api() e afRun()
// a pagina caricata, perché js/app.js arriva dopo questo file. Nessun dato dell'utente nell'evento: solo il tipo.
const mEv=e=>{try{dispatchEvent(new CustomEvent("zf-mascot",{detail:{event:e}}))}catch(x){}};
addEventListener("load",()=>{
 if(typeof window.api=="function"&&!window.api.zfm){const a0=window.api;window.api=async function(p,m,b){const r=await a0.apply(this,arguments);try{if(m&&m!="GET"&&r&&r.ok===false&&r.s>=400&&r.s!=401&&r.s!=404)mEv("logError")}catch(x){}return r};window.api.zfm=1}
 if(typeof window.afRun=="function"&&!window.afRun.zfm){const f0=window.afRun;window.afRun=async function(){mEv("planGenerating");try{const r=await f0.apply(this,arguments);mEv("planReady");return r}catch(x){mEv("logError");mEv("resume");throw x}};window.afRun.zfm=1}
});


// PWA: il browser propone l'installazione solo quando l'app è davvero installabile. Si tiene l'evento per il pulsante
// «Installa» del Percorso (src/pwa/pwa.js); arriva presto, prima che React parta, per questo si ascolta qui.
window.ZFPWA={bip:null,done:0};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ZFPWA.bip=e;dispatchEvent(new Event("zf-pwa"))});
addEventListener("appinstalled",()=>{ZFPWA.bip=null;ZFPWA.done=1;dispatchEvent(new Event("zf-pwa"))});

(function(){
"use strict";
const subs=new Set();let ver=0,keepScroll=false;
// ZFH: draw()/nav() dell'app attuale passano da qui
window.ZFH={draw(keep){try{gSync()}catch(e){}ver++;keepScroll=!!keep;subs.forEach(f=>{try{f(ver,keep)}catch(e){console.error(e)}})},
 sub(f){subs.add(f);return()=>subs.delete(f)},get ver(){return ver}};

// azioni permesse: solo funzioni del motore elencate qui (niente eval, la CSP lo vieta)
const ACT=new Set(["tm","th","te","ss","sLoad","setAlt","mrDone","rwTake","foStart","foStop","foAdd","tsp","spAll","spReset","xDel","go","sleepS","jourS","wtS","msS","tsS","xS","aiS","setS","fstart","tsu","rtS","evX","ttoS","bcT","eaS","wkCyc","wkReset","mvS","lesS","dgSheet","zPet","inf","rpeSet","apAct","apIcs","apAll","consSheet","shareSheet","ezSet","nuS","fbS","pcS","peOpen","nwOpen","invS","proAddS","proGrS","proSelf","agEd","stMg","stAg","msgS","noteS","plImp","tutStart","dmExit","pRen","cheer","closeS","rd","jump","exp","plEdit","tutStart","iosInstall","privacyS","aiPre"]);
// Privacy e dati (Step 3): documenti, copia dei dati, eliminazione dell'account. Testi fissi; exp() e delS() sono del motore
function privacyS(){sheet(`<h2>Privacy e dati</h2><p class="sm">Cosa raccogliamo, perché, per quanto tempo e quali sono i tuoi diritti.</p><div style="display:grid;gap:8px"><a class="btn g" href="/privacy/" target="_blank" rel="noopener">Informativa sulla privacy</a><a class="btn g" href="/termini/" target="_blank" rel="noopener">Termini d’uso</a><a class="btn g" href="/cookie/" target="_blank" rel="noopener">Cookie e memoria del telefono</a></div><h3 style="margin-top:18px">I tuoi dati</h3><p class="sm">Scarica una copia di tutto quello che hai nell’app, in un file che puoi aprire o portare altrove.</p><button class="btn" onclick="exp()">Scarica i miei dati</button>${typeof me!="undefined"&&me?`<p class="sm" style="margin-top:14px">Puoi eliminare l’account quando vuoi: si cancellano piano, diario, misure e messaggi.</p><button class="btn g" onclick="delS()">Elimina il mio account</button>`:""}<h3 style="margin-top:18px">Domande sulla privacy</h3><p class="sm">Gino Fit è in sviluppo: per una richiesta sui tuoi dati scrivici da qui.</p><button class="btn g" onclick="fbS()">Scrivici</button><p class="xs mu" style="margin-top:14px">Consensi per il tuo professionista: Impostazioni › Il tuo team.</p>`)}
window.privacyS=privacyS;
// Home v2 (direzione B): la tessera «Hai mangiato altro?» apre la stessa finestra di sempre (aiS) con il testo già scritto;
// il calcolo parte solo quando l'utente lo conferma nella finestra, come prima.
function aiPre(ds,txt){aiS(ds);if(txt&&typeof AF!="undefined"&&AF){AF.txt=String(txt).slice(0,300);afDraw()}}
window.aiPre=aiPre;
// senza rete con giorni non ancora inviati: la Home lo dice (stato «errore» della direzione B); si ridisegna quando cambia la rete
function syncVM(){try{if(typeof DEMO!="undefined"&&DEMO||typeof me=="undefined"||!me||typeof SYN=="undefined"||!SYN||navigator.onLine!==false)return null;let n=0;for(const k in st.log)if(SYN.d[k]!==JSON.stringify(st.log[k]))n++;return n?{n}:null}catch(e){return null}}
addEventListener("online",()=>{try{draw()}catch(e){}});addEventListener("offline",()=>{try{draw()}catch(e){}});
// iPhone e iPad: Safari non ha un pulsante per installare, si spiega come fare (testo fisso)
function iosInstall(){sheet(`<h2>Installa Gino Fit</h2><p>Su iPhone e iPad si aggiunge dalla schermata di condivisione.</p><ol class="sm" style="line-height:1.7"><li>Tocca <b>Condividi</b> (il quadrato con la freccia in su).</li><li>Scegli <b>Aggiungi alla schermata Home</b>.</li><li>Tocca <b>Aggiungi</b>.</li></ol><p class="mu sm">Dalla schermata Home si apre come un'app, anche senza rete, e riceve le notifiche.</p><button class="btn" onclick="closeS()">Ho capito</button>`)}
window.iosInstall=iosInstall;
function act(name,...a){if(!ACT.has(name)||typeof window[name]!="function"){console.warn("azione non permessa",name);return}return window[name](...a)}
// stringhe d'azione del motore, es. "tm('2026-12-23','p')": si leggono senza eseguirle
function parse(code){const m=/^\s*([A-Za-z_]\w*)\(([^()]*)\)\s*;?\s*$/.exec(String(code||""));if(!m)return null;const args=[],re=/\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|(-?\d+(?:\.\d+)?)|(true|false|null))\s*(?:,|$)/y;let s=m[2].trim(),i=0;
 if(s){re.lastIndex=0;while(re.lastIndex<s.length){const x=re.exec(s);if(!x)return null;args.push(x[1]!=null?x[1]:x[2]!=null?x[2]:x[3]!=null?+x[3]:x[4]=="true"?true:x[4]=="false"?false:null);if(++i>8)return null}}
 return{n:m[1],a:args}}
function run(code){const p=parse(code);if(!p)return false;act(p.n,...p.a);return true}
// emoji del piano → icona a linee (stesso dizionario di js/icons.js)
function icon(e){try{const k=String(e||"").trim();if(!k)return"";const n=EMO[k]||EMO[k.replace(/\uFE0F/g,"")];return n?zi(n,22):""}catch(x){return""}}
function setv(k,v){switch(k){case"sel":sel=v;break;case"sm":sm=v;break;case"pv":pv=v;break;case"po":po=v;break}ZFH.draw(1)}

// ---------- view-model ----------
function shell(){const t=typeof tab!="undefined"?tab:"t";return{ver,tab:t,demo:!!DEMO,me:me?{u:me.username,pro:!!me.pro,minor:!!me.minor}:null,
 hasPlan:hasPlan(),ez:hasPlan()&&ezOn(),desk:t=="x"&&DESK(),dmBar:dmBar(),planName:hasPlan()?PL().name:"",keep:keepScroll}}
function zenoMood(sc,h){if(h>=23||h<5)return"sleepy";if(sc>=70)return"happy";if(sc>=40)return"ok";return h>=18?"worried":"ok"}
function todayVM(){if(!hasPlan())return null;const p=PL(),t=new Date(),ds=iso(today0()),g=G(ds),s=dstat(ds),N=nowItems(),S=streaks(),lv=level(S.full),pw=pweek(),Ss=ses(today0(),ds),ex=exOf(today0(),ds),exd=ex.filter(e=>g.e&&g.e[e.id]).length,wi=workInfo(ds);
 const qi=(dd(new Date(t.getFullYear(),0,1),t)+t.getFullYear()*3)%QS.length,Q=QS[qi],li=Math.max(0,dd(pd(st.start),today0()))%LS.length,les=LS[li];
 const it=x=>x?{ic:icon(x.ic),t:x.t,s:x.s||"",k:x.k||0,b:x.b||"",a:x.a||"",tone:x.tone||"",at:x.at!=null?hm(x.at):""}:null;
 let z={m:zenoMood(s.sc,nowH()),t:"",s:""};try{z=znMsg()}catch(e){}
 return{ds,date:`${GN[t.getDay()]} ${t.getDate()} ${MN[t.getMonth()]}`,now:hm(nowH()),
  score:s.sc,goal:gOn(ds),streak:S.cur,best:S.best,level:lvXP(S.xp).n,xp:S.xp,grade:lv.l[1],gradeIc:icon(lv.l[2]),week:pw?{n:pw.n,of:pw.of,c:pw.c}:null,
  kind:{k:Ss.k,n:KL[Ss.k]?KL[Ss.k][0]:"",col:kc(Ss.k)[1]},session:Ss.n,
  hero:it(N.hero),also:N.also.map(it),later:N.later.slice(0,5).map(it),
  planUpd:st.planRev&&st.planSeen!=st.planRev&&!(me&&me.pro&&st.planBy==me.pro.name)?{by:st.planBy||"Il tuo professionista",name:PL().name,at:st.planAt?new Date(st.planAt).toLocaleDateString("it-IT",{day:"numeric",month:"long"}):""}:null,
  habits:st.hb.map(x=>({id:x.id,n:x.n,ic:icon(x.i),on:!!(g.h&&g.h[x.id])})),work:wi?{n:wi.W.n,done:wi.done,of:wi.n,every:wi.W.every,from:st.set.wf,to:st.set.wt}:null,
  kc:s.kc,kt:s.kt,hasMeals:!!p.meals,ml:(()=>{const sl=slots(today0(),ds);return{done:sl.filter(x=>g.m&&g.m[x.id]).length,of:sl.length}})(),sync:syncVM(),sleep:sleepVM(ds,g,p),wo:{done:exd,of:ex.length},slh:s.sl,hb:{done:st.hb.filter(x=>g.h&&g.h[x.id]).length,of:st.hb.length},
  focus:p.focus?{n:p.focus.n,ic:icon(p.focus.ic),min:g.fo||0,goal:p.focus.goal,len:p.focus.len,running:st.ft?foMin():null}:null,
  reward:p.reward?{n:p.reward.n,min:p.reward.min,taken:!!g.rw}:null,
  quote:{t:Q[0],a:Q[1],w:Q[2]},lesson:{i:li,of:LS.length,t:les.t,x:les.i,p:les.p},jd:!!g.jd,
  zeno:{mood:z.m,t:z.t,s:z.s},
  // blocchi ancora disegnati dal motore (HTML già protetto con esc): compaiono solo se hanno contenuto
  host:{sem:semBox(ds),cons:consCard(),ap:apCard(),st:me&&!me.pro?stBox():"",wk:wkAsk(),team:teamCard(),lg:lgCard()}}}
const today0=()=>today_();
function work(){const p=PL(),d=selDate(),ds=iso(d),S=ses(d,ds),ex=exOf(d,ds),g=G(ds),pw=pweek(),past=ds<=iso(today_()),pr=pw&&p.prog?p.prog[pw.c-1]:null;
 const days=ORD.map((wd,i)=>{const dd0=addD(mon(today_()),i),s=ses(dd0);return{wd,l:GD[wd],n:dd0.getDate(),on:wd==sel,td:iso(dd0)==iso(today_()),col:s.k=="rest"?"":kc(s.k)[1]}});
 let lastH="";const list=ex.map(e=>{const h=e.h!==lastH?(lastH=e.h,e.h):null,n=nSets(e.d),bm=(g.s&&g.s[e.id])||0;
  return{id:e.id,base:e.base,h,n:e.n,d:e.d,no:e.no||"",rec:e.rec||"",ss:e.ss||"",on:!!(g.e&&g.e[e.id]),sets:n>1?Array.from({length:n},(_,i)=>!!(bm&(1<<i))):[],ld:!!e.ld,prev:prevLoad(e.id,ds),cur:st.lg[e.id]&&st.lg[e.id][ds],alts:e.alts}});
 const B=S.baseS,alts=B&&B.alts?[S.base,...B.alts].map(id=>{const x=id==S.base?B:p.sessions[id];return{id:id==S.base?"":id,n:x.n,on:S.id==id}}):null;
 const PS=slots(d,ds).find(x=>x.rel=="post");
 return{ds,day:GN[d.getDay()],eyebrow:pw?`Settimana ${pw.n} di ${pw.of} · ciclo ${pw.c}/4${pw.c==4?" · scarico":""}`:p.name,days,
  kind:{k:S.k,n:KL[S.k]?KL[S.k][0]:"",col:kc(S.k)[1]},name:S.n,desc:S.s||"",time:S.k&&S.k!="rest"?sessHM(d,ds):"",timeChanged:!!(st.tto&&st.tto[ds]),
  done:list.filter(x=>x.on).length,list,past,started:!!g.ws,alts,prog:pr?{t:pr[1],n:pr[2]}:null,note:S.note||"",
  post:PS?{id:PS.id,n:PS.n,t:PS.t,k:PS.k,on:!!(g.m&&g.m[PS.id])}:null,
  host:{sem:ds==iso(today_())?semBox(ds):"",rpe:rpeBox(ds,g,S,list.filter(x=>x.on).length,ex),wk:wkBox(d),
   cb:condBlocks(d,ds).map(x=>({bk:x.bk,h:x.b.h||"Blocco extra",c:x.b.c,on:!!(g.bc&&g.bc[x.bk])})),info:infoBox(),
   extra:((p.sessions&&p.sessions.match)||pfN(prof).sport)&&ds>=iso(today_())?{on:!!(st.evx&&st.evx[ds]),can:DAY[d.getDay()]!="match",w:spOf(pfN(prof).sp).t=="s"?"partita":"gara"}:null}}}
function diet(){const p=PL(),d=selDate(),ds=iso(d),g=G(ds),s=dstat(ds),sl=slots(d,ds),isT=ds==iso(today_()),h=nowH(),S=ses(d,ds),lw=Object.keys(st.wt).sort().pop();
 const days=ORD.map((wd,i)=>{const dd0=addD(mon(today_()),i);return{wd,l:GD[wd],n:dd0.getDate(),on:wd==sel,td:iso(dd0)==iso(today_())}});
 return{ds,eyebrow:`${GN[d.getDay()]} · ${S.n}`,days,hasMeals:!!p.meals,kc:s.kc,kt:s.kt,
  meals:sl.map(x=>({id:x.id,n:x.n,ic:icon(x.ic),at:hm(x.at),rel:x.rel||"",t:x.t,k:x.k,mac:x.mac,vn:x.vn||"",on:!!(g.m&&g.m[x.id]),
   now:isT&&h>=x.h[0]&&h<x.h[1],repl:(g.x||[]).some(e=>e[3]==x.id&&e[4]),canSwap:!!(x.nalt||(p.sw&&p.sw.length)),nalt:x.nalt,
   extra:(g.x||[]).map((e,i)=>({i,n:e[0],k:+e[1]||0,m:e[3],r:!!e[4]})).filter(e=>e.m==x.id)})),
  extras:(g.x||[]).map((e,i)=>({i,n:e[0],k:+e[1]||0,m:e[3]})).filter(e=>e.m==null),
  weight:lw?{kg:st.wt[lw],avg:wAvg(lw)}:null,
  host:{mac:macBox(ds,sl,g),sup:supBox(d,ds,g),nu:nuBtn(ds),wt:wtChart(56),kcal:p.kcal?`<section class="card info"><details><summary>Come regolare le calorie ›</summary>${p.kcal}</details></section>`:""}}}
function shop(){const p=PL();if(!p.shop&&!hasIng(p))return{empty:true};const k=spKey(),sp=spGet(),all=agg(ORD),c=all.filter(x=>sp.i[x[0]]).length,sd=pd(k),it=sm=="w"?all:agg([sel]);
 const cats=[...new Set(it.map(x=>x[2]))].map(cat=>({cat,items:it.filter(x=>x[2]==cat).map(x=>({n:x[0],q:fqty(x[1],x[3]),pk:sm=="w"?pkTxt(x)||"":"",on:!!sp.i[x[0]]}))}));
 return{from:`${GN[sd.getDay()].toLowerCase()} ${sd.getDate()} ${MN[sd.getMonth()]}`,done:spDone(),c,of:all.length,day:GN[st.set.sd].toLowerCase(),mode:sm,sel:GN[sel].toLowerCase(),
  days:ORD.map((wd,i)=>{const dd0=addD(mon(today_()),i);return{wd,l:GD[wd],n:dd0.getDate(),on:wd==sel}}),cats,tips:p.shop&&p.shop.tips||""}}
function path(){const S=streaks(),lv=level(S.full),XL=lvXP(S.xp);let rest="";try{const h=vPath();const i=h.indexOf("</section>");rest=(i>=0?h.slice(i+10):h).replace(/<small>([^<a-z]{3,})<\/small>/g,(m,x)=>"<small>"+x.charAt(0)+x.slice(1).toLowerCase()+"</small>")}catch(e){} // etichette in maiuscolo del motore → in minuscolo (Unslop)
 return{streak:S.cur,best:S.best,full:S.full,xp:S.xp,xpW:S.xpW,level:XL.n,lvA:XL.a,lvB:XL.b,grade:lv.l[1],gradeIc:icon(lv.l[2]),gradeN:lv.i+1,grades:LV.length,
  next:lv.nx?{n:lv.nx[1],left:lv.nx[0]-S.full,p:(S.full-lv.l[0])/(lv.nx[0]-lv.l[0])}:null,goal:GOAL,fzOk:S.fzOk,host:rest}}

// sonno: stessi campi di slSave (b a letto, w sveglia, h ore, q qualità 1-5); la notte prima propone gli orari dell'ultima volta
function sleepVM(ds,g,p){const last=Object.keys(st.log).filter(k=>k<ds&&st.log[k].sl).sort().pop(),pl=last?st.log[last].sl:null,s=g.sl||null;
 const ok=v=>typeof v=="string"&&/^\d\d:\d\d$/.test(v);
 return{done:!!(s&&s.h),h:s?s.h:0,q:s?s.q||0:0,b:s&&ok(s.b)?s.b:(pl&&ok(pl.b)?pl.b:"23:30"),w:s&&ok(s.w)?s.w:(pl&&ok(pl.w)?pl.w:"07:30"),sem:!!p.sem,sem2:!!(p.sem&&g.dm==null)}}
function sleepSet(b,w,q){const ds=iso(today_()),g=L(ds),t=/^\d\d:\d\d$/;if(!t.test(b)||!t.test(w))return;const[a,c]=b.split(":").map(Number),[d,e]=w.split(":").map(Number);let m=(d*60+e)-(a*60+c);if(m<=0)m+=1440;
 const prev=g.sl||{};g.sl=Object.assign({},prev,{b,w,h:Math.round(m/6)/10,q:+q||prev.q||0});sv();toast("Sonno registrato ✓");rd()}
// Mente: abitudini, pratica e lezione del giorno, pensiero, concentrazione, esame serale
function mind(){if(!hasPlan())return null;const p=PL(),t=new Date(),ds=iso(today_()),g=G(ds),qi=(dd(new Date(t.getFullYear(),0,1),t)+t.getFullYear()*3)%QS.length,Q=QS[qi],li=Math.max(0,dd(pd(st.start),today_()))%LS.length,les=LS[li];
 return{ds,habits:st.hb.map(x=>({id:x.id,n:x.n,ic:icon(x.i),on:!!(g.h&&g.h[x.id])})),hb:{done:st.hb.filter(x=>g.h&&g.h[x.id]).length,of:st.hb.length},
  lesson:{i:li,of:LS.length,t:les.t,x:les.i,p:les.p||""},quote:{t:Q[0],a:Q[1],w:Q[2]},jd:!!g.jd,
  focus:p.focus?{n:p.focus.n,min:g.fo||0,goal:p.focus.goal,len:p.focus.len,running:st.ft?foMin():null}:null,sx:st.set.sx=="f"?"f":"m"}}
// micronutrienti del giorno e della settimana: stessi riferimenti EFSA di nuRow (uomo/donna da st.set.sx)
function nuVM(){const ds=iso(today_()),fem=st.set.sx=="f",D=nuDay(ds),W=nuWeek(7);
 const rows=t=>NUS.map(([sec,items])=>({sec,items:items.map(([k,n,u,ty,vm,vf,no])=>{const v=t[k]||0,ref=ty=="v"?null:(fem?vf:vm);return{k,n,u,ty,v:Math.round(v*10)/10,ref,pc:ref?v/ref:null,no:no||""}})}));
 return{day:{rows:rows(D.t),n:D.n,m:D.m,pl:D.pl},week:{rows:rows(W.t),d:W.d},idx:nuIdx(D.t).map(x=>({n:x[0],v:x[1],no:x[2]})),sx:fem?"f":"m"}}
function setSx(v){st.set.sx=v=="f"?"f":"m";sv();ZFH.draw(1)}
// messaggi con il professionista (stessi endpoint di msgS/noteSend)
async function chatLoad(){const r=await api("notes"),N=r.ok?r.d.notes:[];try{PROS.forEach(p=>p.un=0)}catch(e){}
 const pros=(typeof PROS!="undefined"?PROS:[]).filter(p=>p.status=="on").map(p=>({pro:p.pro,name:p.name}));
 return{pros,notes:N.slice().reverse().map((n,i)=>({id:n.id||i,me:n.dir=="c2p",name:n.name||"",kind:n.dir=="c2p"?((KN[n.kind]||KN.domanda)[1]):"",text:n.text,ago:ago(n.created)})),
  kinds:["domanda","dolore","difficolta","cibo"].map(k=>({k,l:KN[k][1]}))}}
async function chatSend(pro,kind,text){text=String(text||"").trim().slice(0,500);if(!text)return{ok:false,e:"Scrivi un messaggio"};const r=await api("note","POST",{pro:+pro,kind,text});return r.ok?{ok:true}:{ok:false,e:(r.d&&r.d.e)||"Non è stato inviato: riprova"}}
// viste non ancora riscritte in React: HTML del motore, ospitato così com'è
function legacy(t){switch(t){case"welcome":return vWelcome();case"easy":return vEasy();case"pro":return vPro();case"desk":return vProDesk();default:return""}}
function after(t){try{if(t=="desk")requestAnimationFrame(dkAnim)}catch(e){}try{proRings()}catch(e){}try{document.querySelectorAll(".lg .dkt2:not([tabindex])").forEach(x=>{x.tabIndex=0;x.setAttribute("aria-label","Elenco dei clienti: scorri di lato per vedere tutte le colonne")})}catch(e){}}
// v2 · direzione B nella scrivania Pro: i riquadri dei numeri con una percentuale o una frazione («64%», «3/5») hanno
// l'anello al posto dell'icona colorata (stessi colori degli anelli della Home). Solo decorazione: il numero e il testo
// restano quelli del motore; nella v1 non succede (questo file non c'è).
const PRC=["light-dark(#c93d00, #ec7b38)","light-dark(#c2642a, #f4b48a)","light-dark(#94694a, #efe3d3)"];
function proRings(){let i=0;document.querySelectorAll(".lg .dkk").forEach(k=>{if(k.dataset.ring)return;const b=k.querySelector("b"),cu=k.querySelector(".cu"),ic=k.querySelector(".dkki");if(!b||!cu||!ic)return;
 const v=+cu.dataset.v||0,suf=(b.textContent.replace(cu.textContent,"")||"").trim();let p=null;if(suf=="%")p=v/100;else{const m=suf.match(/^\/\s*(\d+)/);if(m&&+m[1]>0)p=v/(+m[1])}
 if(p==null)return;p=Math.max(0,Math.min(1,p));const c=PRC[i++%3],r=21,C=2*Math.PI*r;k.dataset.ring="1";ic.classList.add("dkring");
 ic.insertAdjacentHTML("afterbegin",`<svg class="dkrs" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="${r}" fill="none" stroke-width="5" style="stroke:color-mix(in srgb, ${c} 16%, transparent)"/><circle cx="26" cy="26" r="${r}" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}" transform="rotate(-90 26 26)" style="stroke:${c}"/></svg>`)})}
function today_(){return new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())}

// guida di Zeno: per il cliente (c) e per il giro della demo (d) la v2 usa la sua (ui/Guida.jsx), le altre restano del motore
const tut0=window.tutStart;window.tutStart=function(k){if(k=="c"||k=="d"){try{closeS()}catch(e){}window.dispatchEvent(new CustomEvent("zf-guida",{detail:k}));return}return tut0.apply(this,arguments)};
function tutDone(k){st.set.tut=st.set.tut||{};st.set.tut[k]=1;if(!DEMO)sv()}
// tema della v2: scuro «HUD» se l'utente non ha scelto il chiaro (st.set.th), anche per le parti ospitate; React riceve zf-theme
window.theme=function(){const q=new URLSearchParams(location.search).get("modo"),md=q=="light"||q=="chiaro"?"light":q=="dark"?"dark":st.set.th=="light"?"light":"dark",h=document.documentElement;h.dataset.theme=md;h.style.colorScheme=md;window.dispatchEvent(new CustomEvent("zf-theme",{detail:md}))};
// elementi che il motore aggiunge a <body> (guida, feedback, conferme del calendario, cuoricini): stile vecchio anche per loro
new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType==1&&n.parentNode==document.body&&/(^|\s)(fbc|tuo|calq|zht)(\s|$)/.test(n.className||""))n.classList.add("lg","zx")})}).observe(document.body,{childList:true});
// Unslop nelle parti ospitate: niente etichette tutte in maiuscolo (il motore su / le lascia com'erano). Solo testi di small/b/th
// con una parola di almeno 6 lettere o più parole: le sigle corte (BMI, PRAL, UE) restano.
function capsFix(r){if(!r||!r.querySelectorAll)return;r.querySelectorAll(".lg small,.lg b,.lg th").forEach(e=>{if(e.children.length)return;const x=e.textContent;
 if(e.matches(".dkb small")){if(x=="PRO")e.textContent="Pro";return}
 if(/[a-zà-ÿ]/.test(x)||!/[A-ZÀ-Ý]{6,}|[A-ZÀ-Ý]{2,}\s+[A-ZÀ-Ý]{2,}/.test(x))return;const l=x.toLowerCase(),i=l.search(/\p{L}/u);e.textContent=i<0?l:l.slice(0,i)+l[i].toUpperCase()+l.slice(i+1)})}
let capsT=0;new MutationObserver(()=>{if(!capsT)capsT=requestAnimationFrame(()=>{capsT=0;capsFix(document.body);const m=document.querySelector('#au .aum svg');if(m)m.outerHTML='<img src="/v2/mascot/portrait.webp" width="40" height="40" alt="" style="display:block;border-radius:10px;background:#121417">'})}).observe(document.body,{childList:true,subtree:true});
window.ZF={vm:{shell,today:todayVM,work,diet,shop,path,legacy,mind,nu:nuVM},act,run,parse,icon,set:setv,after,sleep:sleepSet,setSx,tutDone,chat:{load:chatLoad,send:chatSend},
 zeno:(m,s,p)=>zeno(m,s,p),toast:(t)=>toast(t)};
})();
