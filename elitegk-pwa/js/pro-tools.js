/* Zeno Fit · Promemoria, abbonamenti e procedura guidata per il nuovo cliente */
/* ---------- promemoria (inviati dal server con la voce di Zeno) ---------- */
const RMD={wo:1,sc:1,jd:1,m:0,su:1,rt:1,bk:1,pq:1};const rmS=()=>Object.assign({},RMD,st.set.rm||{});
function remCalc(){if(!me||!hasPlan())return[];const R=rmS(),out=[],now=Date.now(),t=today(),S=streaks(),cut=s=>s.length>90?s.slice(0,88)+"…":s;
 const at=(d,h)=>{const x=new Date(d);x.setHours(Math.floor(h),Math.round((h%1)*60),0,0);return x.getTime()};
 for(let i=0;i<2;i++){const d=addD(t,i),ds=iso(d),g=st.log[ds]||{},td=!i;
  // pensiero del giorno alle 7:30: stessa citazione che compare in Oggi
  if(R.pq){const qi=(dd(new Date(d.getFullYear(),0,1),d)+d.getFullYear()*3)%QS.length,Q=QS[qi],q=Q[0].length>170?Q[0].slice(0,167).replace(/\s+\S*$/,"")+"…":Q[0];out.push({id:ds+":pq",k:"pq",ds,at:at(d,7.5),t:"🏛️ Pensiero del giorno",b:`«${q}» — ${Q[1]}`,p:"/?go=t"})}
  if(R.wo){const ex=exOf(d,ds),s=ses(d,ds),dn=ex.filter(e=>g.e&&g.e[e.id]).length;if(ex.length&&!dn&&!g.ws){const z=zrot("wo",ds,{s:s.n||"allenamento",x:ex.length});out.push({id:ds+":wo",k:"wo",ds,at:at(d,sessT(d,ds)-.25),t:cut(z.t),b:z.b,p:"/?go=w"})}}
  if(R.m)for(const m of slots(d,ds))if(!(g.m&&g.m[m.id])){const h=Math.max(7,m.h[0]);if(h<22)out.push({id:ds+":m:"+m.id,k:"m",s:m.id,ds,at:at(d,h),t:`🐇 ${m.n}`,b:cut(m.t)+" · Spunta quando hai fatto.",p:"/?go=m"})}
  if(R.su)supOf(d,ds).forEach(x=>{if(!(g.su&&g.su[x.id])&&x.h<23.9)out.push({id:ds+":su:"+x.id,k:"su",s:x.id,ds,at:at(d,x.h),t:`💊 ${x.n}`,b:(x.dose?x.dose+". ":"")+"Segnalo quando l’hai preso.",p:"/?go=m"})});
  if(R.rt)rtOf(d,ds).forEach(r=>{if(!(g.rt&&g.rt[r.id]))out.push({id:ds+":rt:"+r.id,k:"rt",s:r.id,ds,at:at(d,r.h),t:`⏱️ ${r.n}`,b:(r.steps||[]).length+" passaggi guidati. Si parte?",p:"/?go=t"})});
  if(R.sc){const sc=td?(dstat(ds).sc||0):0;if(sc<GOAL){const ser=td?S.cur:(dstat(iso(t)).sc||0)>=GOAL?S.cur+(S.cur?0:1):S.cur,miss=GOAL-sc;
   {const z=zrot(ser>0?"sc":"sc0",ds,{n:ser+" "+(ser==1?"giorno":"giorni"),miss,sc,goal:GOAL});out.push({id:ds+":sc",k:"sc",ds,at:at(d,20.5),t:z.t,b:z.b+(S.fzOk&&ser>0?" Il salva-serie c’è, ma non sprecarlo.":""),p:"/?go=t"});
    if(ser>0){const z2=zrot("sc2",ds,{n:ser+" "+(ser==1?"giorno":"giorni"),miss});out.push({id:ds+":sc2",k:"sc",ds,at:at(d,22.5),t:z2.t,b:z2.b,p:"/?go=t"})}}}}
  if(R.jd&&!g.jd){const z=zrot("jd",ds,{});out.push({id:ds+":jd",k:"jd",ds,at:at(d,21.5),t:z.t,b:z.b,p:"/?go=j"})}
 }
 // rientro: se non riapri l’app, tre messaggi che si diradano (dopo 2, 4 e 7 giorni), poi silenzio.
 // Si annullano da soli: ogni volta che apri l’app la lista viene ricalcolata e salvata.
 if(R.bk)[2,3,5,7,30].forEach(n=>{const d=addD(t,n),ds=iso(d),z=zrot("bk"+n,iso(t),{});out.push({id:iso(t)+":bk"+n,k:"bk",ds,at:at(d,19),t:z.t,b:z.b,p:"/?go=t"})});
 const L=out.filter(x=>x.at>now-6e4).sort((a,b)=>a.at-b.at);return[...L.filter(x=>x.k!="bk").slice(0,12),...L.filter(x=>x.k=="bk")]}
function rmBox(){if(!me||!PUSH)return"";const R=rmS(),it=(k,ic,n,s)=>`<label class="rmi"><span class="hi">${ic}</span><span class="f1"><b>${n}</b><br><small class="mu">${s}</small></span><input type="checkbox" ${R[k]?"checked":""} onchange="st.set.rm=Object.assign(rmS(),{${k}:this.checked?1:0});sv()"></label>`;
 return `<div class="sm" style="font-weight:800;margin:14px 0 4px">Promemoria di Zeno 🐇</div><div class="xs mu" style="margin-bottom:6px">Arrivano solo se non hai ancora fatto la cosa.</div>`+it("wo","🏋️","Allenamento",`15 minuti prima (alle ${st.set.tt||"18:30"} parte la seduta)`)+it("sc","🔥","Serie a rischio","alle 20:30, se sei sotto i "+GOAL+" punti")+it("pq","🏛️","Pensiero del giorno","alle 7:30, la citazione stoica di oggi")+it("jd","🏛️","Esame serale","alle 21:30, se non l’hai ancora fatto")+it("bk","🐇","Se ti perdo di vista","dopo 2, 3, 5 e 7 giorni senza aprire l’app, un saluto dopo un mese, poi basta")+(hasML(PL())?it("m","🍽️","Pasti","all’orario di ogni pasto del piano"):"")+((PL().sup||[]).length?it("su","💊","Integratori","all’orario indicato nel piano"):"")+((PL().rt||[]).length?it("rt","⏱️","Routine","all’orario della routine"):"")}

/* icone lineari minimal del pannello Pro (disegnate a mano, tratto 1.8) */
const IK={
grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/>',
bolt:'<path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z"/>',
msg:'<path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12z"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
link:'<path d="M10 14a4.5 4.5 0 0 0 6.4.2l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4-.2l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
uplus:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5 1.6 0 3 .4 4.1 1.2M19 14v6M16 17h6"/>',
badge:'<path d="M12 2.8 14.4 5l3.2-.3.6 3.2 2.8 1.6-1.3 3 1.3 3-2.8 1.6-.6 3.2-3.2-.3L12 21.2 9.6 19l-3.2.3-.6-3.2L3 14.5l1.3-3L3 8.5l2.8-1.6.6-3.2L9.6 5z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.7-4 3.7-6.3 7.5-6.3s6.8 2.3 7.5 6.3"/>',
coach:'<circle cx="9" cy="7" r="3.5"/><path d="M3 20c.6-3.5 3-5.5 6-5.5 1.3 0 2.5.3 3.5 1"/><path d="M14 13h7v7h-7zM16.5 16.5h2"/>',
trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
euro:'<path d="M18 6.5A7 7 0 1 0 18 17.5"/><path d="M4 10h9M4 14h9"/>',
flame:'<path d="M12 21.5c4 0 7-2.8 7-6.8 0-4.5-4-6.5-4.5-11.2C11 5.5 9 8.5 9.5 11.5 7.5 10.5 7 8.8 7 8.8 5.7 10.4 5 12.5 5 14.7c0 4 3 6.8 7 6.8z"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
glove:'<path d="M8 21v-3.5L5 13.5V7.5a1.5 1.5 0 0 1 3 0V11M8 11V4.5a1.5 1.5 0 0 1 3 0V11M11 11V3.5a1.5 1.5 0 0 1 3 0V11M14 11V5a1.5 1.5 0 0 1 3 0v8.5L15 17.5V21z"/>',
pen:'<path d="M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="m13.5 6.5 3 3"/>',
skip:'<path d="m5 5 8 7-8 7zM13 5l8 7-8 7z"/>',
leaf:'<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-6.5 9.5-8"/>',
hands:'<path d="m11 17 2 2a1.4 1.4 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.4 1.4 0 0 0 2-2l-3.8-3.8a3 3 0 0 0-4.2 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a5 5 0 0 1 6 -.8l.5.3a3 3 0 0 0 1.9.4H21"/><path d="M21 3.5v9.5h-2M3 3.5v9.5h2l5.5 5.5a1.4 1.4 0 0 0 2-2"/><path d="M3 4.5h6"/>',
ban:'<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
spark:'<path d="M12 3.5 13.8 9l5.7 1.5-5.7 1.5L12 17.5 10.2 12 4.5 10.5 10.2 9z"/><path d="M19 3v4M17 5h4"/>',
send:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
wa:'<path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.5 4.5 0 0 1-2.3-2.3l.8-1-1-2z"/>',
copy:'<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
pause:'<rect x="6" y="4.5" width="4" height="15" rx="1.5"/><rect x="14" y="4.5" width="4" height="15" rx="1.5"/>',
play:'<path d="M7 4.5v15l12-7.5z"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
alert:'<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.5v.1"/>',
card:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>',
swap:'<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
logo:'<path d="M12 2.5 20 6v6c0 5-3.4 8.4-8 9.5C7.4 20.4 4 17 4 12V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'
};
const ik=(n,s=20,c="")=>`<svg class="ik ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[n]||""}</svg>`;

/* ---------- abbonamenti ---------- */
const eur=v=>"€ "+(+v||0).toLocaleString("it-IT",{minimumFractionDigits:(+v)%1?2:0,maximumFractionDigits:2});
const dIT=s=>s?pd(s).toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric"}):"";
const durT=(n,u)=>n+" "+(u=="w"?(n==1?"settimana":"settimane"):(n==1?"mese":"mesi"));
const subTxt=s=>s?`${eur(s.price)} ${s.per=="m"?"al mese":"per il pacchetto"} · ${durT(s.n,s.u)}`:"";
const subSt=s=>{if(!s||!s.end)return null;const l=dd(today(),pd(s.end));return{l,exp:l<0,soon:l>=0&&l<=7}};
const mrr=s=>!s||!s.price?0:s.per=="m"?+s.price:+s.price/Math.max(1,s.u=="w"?s.n/4.345:s.n);
function subEnd(start,n,u){const d=pd(start);if(u=="w")d.setDate(d.getDate()+7*n);else d.setMonth(d.getMonth()+n);d.setDate(d.getDate()-1);return iso(d)}
function subBadge(s){const x=subSt(s);if(!x)return`<span class="dkst">Nessun abbonamento</span>`;return x.exp?`<span class="dkst bad">Scaduto il ${dIT(s.end)}</span>`:x.soon?`<span class="dkst hot">Scade ${x.l==0?"oggi":x.l==1?"domani":"tra "+x.l+" g"}</span>`:`<span class="dkst ok">Fino al ${dIT(s.end)}</span>`}
function subForm(s,pre){s=s||{};const st0=s.start||iso(today());
 return `<div class="two"><label class="fl"><span>Prezzo (€)</span><input id="${pre}pr" type="number" inputmode="decimal" min="0" step="0.5" value="${s.price??""}" placeholder="es. 80"></label><label class="fl"><span>Il prezzo è</span><select id="${pre}pe"><option value="m" ${s.per!="p"?"selected":""}>al mese</option><option value="p" ${s.per=="p"?"selected":""}>per tutto il pacchetto</option></select></label></div>
<div class="two"><label class="fl"><span>Durata</span><input id="${pre}n" type="number" inputmode="numeric" min="1" max="104" value="${s.n||3}"></label><label class="fl"><span>&nbsp;</span><select id="${pre}u"><option value="m" ${s.u!="w"?"selected":""}>mesi</option><option value="w" ${s.u=="w"?"selected":""}>settimane</option></select></label></div>
<label class="fl"><span>Inizio</span><input id="${pre}st" type="date" value="${st0}"></label><p class="xs mu" id="${pre}end"></p>`}
function subRead(pre){const g=k=>$(pre+k).value,n=Math.max(1,parseInt(g("n"))||1),u=g("u"),start=g("st")||iso(today()),price=parseFloat(String(g("pr")).replace(",","."));
 return{price:isNaN(price)?0:price,per:g("pe"),n,u,start,end:subEnd(start,n,u)}}
function subHint(pre){const f=()=>{try{const s=subRead(pre);$(pre+"end").innerHTML=`Termina il <b>${dIT(s.end)}</b>${s.price?" · "+eur(s.price)+(s.per=="m"?" al mese":" in totale"):""}`}catch(e){}};["pr","pe","n","u","st"].forEach(k=>{const e=$(pre+k);if(e)e.oninput=e.onchange=f});f()}
function subS(id){const c=PD.clients.find(x=>x.id==id);if(!c)return;const s=c.sub,x=subSt(s);const nx=s?{...s,start:x&&!x.exp?iso(addD(pd(s.end),1)):iso(today())}:null;
 sheet(`<h2>Abbonamento di ${esc(c.username)}</h2>${s?`<div class="card" style="margin:8px 0"><b>Attuale:</b> ${subTxt(s)}<br><span class="sm mu">dal ${dIT(s.start)} al ${dIT(s.end)}</span> ${subBadge(s)}</div><p class="sm b" style="margin:14px 0 4px">Rinnova o modifica</p>`:`<p class="sm mu">Imposta prezzo e durata del percorso. Il cliente vede fino a quando lo segui.</p>`}
${subForm(nx||{},"sb")}<button class="btn" onclick="subSave(${id})">${s?"Salva il rinnovo":"Salva l’abbonamento"}</button>${s?`<button class="btn g" onclick="if(confirm('Togliere l’abbonamento?'))subSave(${id},1)">Rimuovi l’abbonamento</button>`:""}<button class="btn g" onclick="pcS(${id})">Indietro</button>`);subHint("sb")}
async function subSave(id,del){const r=await api("pro/sub","POST",{client:id,sub:del?null:subRead("sb"),notify:1});if(!r.ok){toast(r.d.e||"Errore");return}toast(del?"Abbonamento rimosso":"Abbonamento salvato ✓");await proLoad();draw(1);pcS(id)}

/* ---------- nuovo cliente dalla A alla Z (wizard in 6 passi) ---------- */
let NW=null;
const slug=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,".").replace(/^\.+|\.+$/g,"").slice(0,24);
function nwOpen(){NW={st:1,name:"",user:"",goal:"",lim:"",tr:"base",nu:"me",hb:clone(BASE.habits||[]),focus:{on:1,n:"Studio",goal:120},rw:{on:1,n:"Cioccolatino",ic:"🍫",min:70},pf:pfN({sport:false}),sub:{price:"",per:"m",n:3,u:"m",start:iso(today())}};nwDraw()}
function nwRd(){const v=id=>{const e=$(id);return e?e.value:undefined};if(!NW)return;
 if(NW.st==1){NW.name=v("nwn")??NW.name;NW.user=v("nwu")??NW.user;NW.goal=v("nwg")??NW.goal;NW.lim=v("nwl")??NW.lim}
 if(NW.st==5){if($("nwfo"))NW.focus={on:$("nwfo").checked?1:0,n:v("nwfn")||"Studio",goal:Math.max(10,parseInt(v("nwfg"))||60)};if($("nwrw"))NW.rw={on:$("nwrw").checked?1:0,n:v("nwrn")||"Premio",ic:NW.rw.ic,min:70};if($("sbpr"))NW.sub=subRead("sb")}}
function nwGo(d){nwRd();NW.dir=d>0?"fw":"bk";if(d>0&&NW.st==1){if(!NW.name.trim()){toast("Scrivi il nome del cliente");return}if(!/^[a-z0-9_.-]{3,32}$/.test(NW.user)){toast("Nome utente: 3-32 caratteri tra a-z, 0-9, . _ -");return}}
 if(d>0&&NW.st==3&&NW.tr=="skip"&&NW.nu!="me"){toast("Segui almeno un’area: allenamento o alimentazione");return}NW.st=Math.max(1,Math.min(6,NW.st+d));nwDraw()}
function nwScope(){const w=NW.tr!="skip",m=NW.nu=="me";return w&&m?"wm":w?"w":"m"}
function nwPlan(){const sc=nwScope();let p=["gk","gk5","sq","fit","rip"].includes(NW.tr)?clone(TPL[NW.tr]):clone(BASE);NW.pf.ty=({gk:"gk",gk5:"gki",sq:"sq",fit:"me",rip:"rip"})[NW.tr]||"";if(["gk","gk5","sq"].includes(NW.tr))NW.pf.sport=true;if(["fit","rip"].includes(NW.tr)){NW.pf.sport=false;TPL[NW.tr].habits.filter(h=>h.mn&&!NW.hb.some(x=>x.id==h.id)).forEach(h=>NW.hb.push(clone(h)))}if(NW.tr=="zero"||NW.tr=="skip"){p.sessions={};p.ex={};p.week={};p.gk=0;delete p.weeks;delete p.prog;delete p.sem;delete p.tests}
 if(NW.tr=="zero")p.sessions={s1:{n:"Allenamento A",k:"gym",s:"",blocks:[{h:"",it:[]}]}};
 if(sc=="w")delete p.meals,delete p.shop;else if(!p.meals){p.meals={fix:{},day:{}};p.shop={fix:[],day:{}}}
 p.name="Percorso di "+NW.name.trim().split(" ")[0];p.focus=NW.focus.on?{n:NW.focus.n,ic:"🎯",goal:NW.focus.goal,len:[25,50]}:null;p.reward=NW.rw.on?{n:NW.rw.n,ic:NW.rw.ic,min:NW.rw.min}:null;p.habits=NW.hb;if(NW.goal)p.goals=[NW.goal];return p}
function nwDraw(){const s=NW.st,T=["Cliente","Allenamento","Alimentazione","Abitudini","Obiettivi e abbonamento","Invito"],pr=`<div class="nwp">${T.map((t,i)=>`<i class="${i+1<s?"dn":i+1==s?"on":""}"></i>`).join("")}</div><div class="ey">Passo ${s} di 6 · ${T[s-1]}</div>`;let h="";
 const opt=(k,v,ic,t,d)=>`<button class="nwo ${NW[k]==v?"on":""}" onclick="nwRd();NW.${k}='${v}';nwDraw()"><span class="nwi">${ik(ic,22)}</span><span class="f1"><b>${t}</b><small>${d}</small></span><span class="nwck">${ik("check",14)}</span></button>`;
 if(s==1)h=`<h2>Nuovo cliente</h2><p class="sm mu">Prepari tutto tu: piano, abitudini e abbonamento. Il cliente riceve un link, sceglie la sua password e trova il percorso pronto. Tu non conosci mai la sua password.</p>
<label class="fl"><span>Nome e cognome</span><input id="nwn" value="${esc(NW.name)}" placeholder="es. Marco Bianchi" oninput="if(!NW.uT){$('nwu').value=slug(this.value)}"></label>
<label class="fl"><span>Nome utente proposto (lo potrà usare per accedere)</span><input id="nwu" value="${esc(NW.user)}" autocapitalize="none" oninput="NW.uT=1"></label>
<label class="fl"><span>Obiettivo</span><input id="nwg" value="${esc(NW.goal)}" placeholder="es. Perdere 5 kg entro giugno, tornare a correre"></label>
<label class="fl"><span>Limitazioni o note (le vedi solo tu)</span><textarea id="nwl" rows="2" placeholder="es. fastidio al ginocchio destro, turni di notte">${esc(NW.lim)}</textarea></label>
<p class="xs mu">Se ha già un account Zeno Fit, dal link sceglie «Ho già un account» e il piano si aggiunge al suo profilo dopo il consenso.</p>`;
 if(s==2)h=`<h2>Allenamento</h2>`+opt("tr","base","book","Piano base","Abitudini e obiettivo principale, senza sedute fisse")+opt("tr","gk","glove","Elite GK","Portieri: palestra, primer e recupero attorno a squadra e partite")+opt("tr","gk5","glove","Portiere: ipertrofia","5 sedute da 30’ divise, casa o palestra, attorno a squadra e partite")+opt("tr","sq","users","Sport di squadra","Stesso calendario automatico, senza esercizi da portiere")+opt("tr","fit","dumb","Forma e forza","Linee guida OMS: forza 2 giorni e cardio, minuti attivi della settimana")+opt("tr","rip","leaf","Ripartenza","Sedute da 10 minuti per chi è fermo da tempo")+opt("tr","zero","pen","Da zero","Una seduta vuota da riempire nell’editor")+opt("tr","skip","skip","Non seguo l’allenamento","Lo segue un altro professionista o nessuno")+(["gk","gk5","sq"].includes(NW.tr)?`<div style="margin-top:8px">${spBox("nw")}</div>`:["fit","rip"].includes(NW.tr)?`<div style="margin-top:8px">${glBox("nw")}</div>`:"");
 if(s==3)h=`<h2>Alimentazione</h2>`+opt("nu","me","leaf","Me ne occupo io","Prepari pasti e lista della spesa nell’editor dopo questo passo")+opt("nu","other","hands","Un altro professionista","Il nutrizionista lo inviterà lui: tu vedi solo l’allenamento")+opt("nu","none","ban","Nessuno","Niente piano alimentare per ora");
 if(s==4)h=`<h2>Abitudini</h2><p class="sm mu">Le spunte quotidiane del cliente. Contano nei punti del giorno.</p><div>`+NW.hb.map((x,i)=>`<div class="he"><input class="ei" value="${esc(x.i)}" maxlength="4" oninput="NW.hb[${i}].i=this.value"><input value="${esc(x.n)}" maxlength="44" oninput="NW.hb[${i}].n=this.value"><button onclick="NW.hb.splice(${i},1);nwDraw()" aria-label="Elimina">×</button></div>`).join("")+`</div><button class="btn g sm" onclick="NW.hb.push({id:rid('h'),n:'',i:'✳️'});nwDraw()">＋ Abitudine</button>`;
 if(s==5){h=`<h2>Obiettivi e abbonamento</h2><label class="row" style="gap:10px;margin:8px 0"><input type="checkbox" id="nwfo" ${NW.focus.on?"checked":""} style="width:22px;height:22px"><b>Obiettivo principale con timer</b></label><div class="two"><label class="fl"><span>Nome</span><input id="nwfn" value="${esc(NW.focus.n)}" maxlength="24"></label><label class="fl"><span>Minuti al giorno</span><input id="nwfg" type="number" value="${NW.focus.goal}"></label></div>
<label class="row" style="gap:10px;margin:8px 0"><input type="checkbox" id="nwrw" ${NW.rw.on?"checked":""} style="width:22px;height:22px"><b>Premio giornaliero a 70 punti</b></label><label class="fl"><span>Premio</span><input id="nwrn" value="${esc(NW.rw.n)}" maxlength="30"></label>
<p class="sm b" style="margin:16px 0 4px">Abbonamento</p>${subForm(NW.sub,"sb")}`}
 if(s==6){const sc=nwScope();h=`<div class="zco zint">${zeno("happy",80,"cheer")}<div class="zcob">Tutto pronto! Controlla e crea il link: al resto penso io.</div></div><h2>Riepilogo</h2><div class="card nwr"><div><small>Cliente</small><b>${esc(NW.name)}</b><span class="mu">@${esc(NW.user)}</span></div><div><small>Segui</small><b>${esc(SCN[sc])}</b></div><div><small>Piano</small><b>${NW.tr=="gk"?"Elite GK":NW.tr=="zero"?"Da zero":NW.tr=="skip"?"—":"Piano base"}</b>${NW.nu=="me"?`<span class="mu">+ alimentazione</span>`:""}</div><div><small>Abitudini</small><b>${NW.hb.filter(x=>x.n.trim()).length}</b></div><div><small>Abbonamento</small><b>${NW.sub.price?eur(NW.sub.price):"—"}</b><span class="mu">${durT(NW.sub.n,NW.sub.u)} · fino al ${dIT(subEnd(NW.sub.start,NW.sub.n,NW.sub.u))}</span></div></div>
<p class="sm mu">Creando il link, il percorso resta in attesa finché il cliente non accetta. Intanto puoi rifinire sedute, pasti e spesa nell’editor.</p>`}
 const nav=s<6?`<div class="two nwnav"><button class="btn g" onclick="${s==1?"NW=null;closeS()":"nwGo(-1)"}">${s==1?"Annulla":ik("back",18)+" Indietro"}</button><button class="btn" onclick="nwGo(1)">Avanti ${ik("arrow",18)}</button></div>`:`<button class="btn" onclick="nwMake()">${ik("link",18)} Crea il link per ${esc(NW.name.split(" ")[0]||"il cliente")}</button><button class="btn g" onclick="nwGo(-1)">Indietro</button>`;
 const html=pr+`<div class="nwb ${NW.dir||""}" onkeydown="if(event.key=='Enter'&&event.target.tagName=='INPUT'){event.preventDefault();${s<6?"nwGo(1)":"nwMake()"}}">`+h+`</div>`+nav;
 if($("sh").classList.contains("on")&&$("shc").classList.contains("nw")){$("shc").innerHTML=html;$("shc").scrollTop=0;const f=$("shc").querySelector(".nwb input:not([type=checkbox])");if(f&&!matchMedia("(pointer:coarse)").matches)f.focus()}else{sheet(html);$("shc").classList.add("nw")}NW.dir="";if(s==5)subHint("sb")}
async function nwMake(){const sc=nwScope(),plan=nwPlan(),data={user:NW.user,info:{name:NW.name,goal:NW.goal,lim:NW.lim},sub:NW.sub.price||NW.sub.n?NW.sub:null,profile:["gk","gk5","sq","fit","rip"].includes(NW.tr)?NW.pf:{sport:false},habits:NW.hb.filter(x=>x.n.trim()),plan};
 const r=await api("pro/invite","POST",{scope:sc,label:NW.name,data});if(!r.ok){toast(r.d.e||"Errore");return}const nm=NW.name;NW=null;await proLoad();draw(1);invShow(r.d.code,r.d.user===""?"Il nome utente proposto è già usato: il cliente ne sceglierà un altro.":"")}
/* editor sul piano di un invito in attesa */
function peOpenInv(code){const i=PD.invites.find(x=>x.code==code);if(!i)return;const d=i.data||{},plan=d.plan?clone(d.plan):blankPlan({});plan.ex=plan.ex||{};plan.sessions=plan.sessions||{};plan.week=plan.week||{};plan.w=plan.w||{wo:30,m:25,hb:20,sl:15,j:10,fo:0};
 PE={c:{id:null,username:(d.info&&d.info.name)||i.label||"cliente",scope:i.scope,profile:d.profile},inv:code,dat:d,plan,hb:clone(d.habits||plan.habits||[]),hbCh:0,pf:pfN(d.profile||{sport:false}),pfCh:0,tab:i.scope=="m"?"m":"w",open:{}};peDraw()}
