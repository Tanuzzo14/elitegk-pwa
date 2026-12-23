/* Zeno Fit v2 · BFF (backend-for-frontend) nel browser.
   Gira come script classico dopo il motore dell'app attuale (js/core.js … js/studio.js) e prima di js/app.js:
   vede le stesse variabili globali (st, tab, me, PD…) e le stesse funzioni.
   Espone a React solo due cose:
   - ZF.vm.*  : dati pronti per lo schermo (view-model), niente HTML salvo i blocchi «ospitati» dichiarati come tali
   - ZF.act() : le azioni, che chiamano le funzioni del motore (salvataggio, sincronizzazione, server restano quelli)
   e ZFH, l'aggancio che js/app.js usa al posto di disegnare le viste (draw/nav).
   Regola: il testo dell'utente arriva a React come testo (React lo protegge); l'HTML ospitato è prodotto dal motore,
   che usa già esc() su tutto ciò che viene dall'utente. */
(function(){
"use strict";
const subs=new Set();let ver=0,keepScroll=false;
// ZFH: draw()/nav() dell'app attuale passano da qui
window.ZFH={draw(keep){try{gSync()}catch(e){}ver++;keepScroll=!!keep;subs.forEach(f=>{try{f(ver,keep)}catch(e){console.error(e)}})},
 sub(f){subs.add(f);return()=>subs.delete(f)},get ver(){return ver}};

// azioni permesse: solo funzioni del motore elencate qui (niente eval, la CSP lo vieta)
const ACT=new Set(["tm","th","te","ss","sLoad","setAlt","mrDone","rwTake","foStart","foStop","foAdd","tsp","spAll","spReset","xDel","go","sleepS","jourS","wtS","msS","tsS","xS","aiS","setS","fstart","tsu","rtS","evX","ttoS","bcT","eaS","wkCyc","wkReset","mvS","lesS","dgSheet","zPet","inf","rpeSet","apAct","apIcs","apAll","consSheet","shareSheet","ezSet","nuS","fbS","pcS","peOpen","nwOpen","invS","proAddS","proGrS","proSelf","agEd","stMg","stAg","msgS","noteS","plImp","tutStart","dmExit","pRen","cheer","closeS","rd","jump","exp","plEdit"]);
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
  kc:s.kc,kt:s.kt,hasMeals:!!p.meals,wo:{done:exd,of:ex.length},sleep:s.sl,hb:{done:st.hb.filter(x=>g.h&&g.h[x.id]).length,of:st.hb.length},
  focus:p.focus?{n:p.focus.n,ic:icon(p.focus.ic),min:g.fo||0,goal:p.focus.goal,len:p.focus.len,running:st.ft?foMin():null}:null,
  reward:p.reward?{n:p.reward.n,min:p.reward.min,taken:!!g.rw}:null,
  quote:{t:Q[0],a:Q[1],w:Q[2]},lesson:{i:li,of:LS.length,t:les.t,x:les.i,p:les.p},jd:!!g.jd,
  zeno:{mood:z.m,t:z.t,s:z.s},
  // blocchi ancora disegnati dal motore (HTML già protetto con esc): compaiono solo se hanno contenuto
  host:{sem:semBox(ds),cons:consCard(),ap:apCard(),st:me&&!me.pro?stBox():"",wk:wkAsk(),team:teamCard(),lg:lgCard(),fb:typeof fbCard=="function"?fbCard():""}}}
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
function path(){const S=streaks(),lv=level(S.full),XL=lvXP(S.xp);let rest="";try{const h=vPath();const i=h.indexOf("</section>");rest=i>=0?h.slice(i+10):h}catch(e){}
 return{streak:S.cur,best:S.best,full:S.full,xp:S.xp,xpW:S.xpW,level:XL.n,lvA:XL.a,lvB:XL.b,grade:lv.l[1],gradeIc:icon(lv.l[2]),gradeN:lv.i+1,grades:LV.length,
  next:lv.nx?{n:lv.nx[1],left:lv.nx[0]-S.full,p:(S.full-lv.l[0])/(lv.nx[0]-lv.l[0])}:null,goal:GOAL,fzOk:S.fzOk,host:rest}}
// viste non ancora riscritte in React: HTML del motore, ospitato così com'è
function legacy(t){switch(t){case"welcome":return vWelcome();case"easy":return vEasy();case"pro":return vPro();case"desk":return vProDesk();default:return""}}
function after(t){try{if(t=="desk")requestAnimationFrame(dkAnim)}catch(e){}}
function today_(){return new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())}

// elementi che il motore aggiunge a <body> (guida, feedback, conferme del calendario, cuoricini): stile vecchio anche per loro
new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType==1&&n.parentNode==document.body&&/(^|\s)(fbc|tuo|calq|zht)(\s|$)/.test(n.className||""))n.classList.add("lg","zx")})}).observe(document.body,{childList:true});
window.ZF={vm:{shell,today:todayVM,work,diet,shop,path,legacy},act,run,parse,icon,set:setv,after,
 zeno:(m,s,p)=>zeno(m,s,p),toast:(t)=>toast(t)};
})();
