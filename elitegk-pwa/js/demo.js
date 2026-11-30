/* Zeno Fit · Modalità demo con dati finti, senza server */
/* ---------- modalità demo: pannello Pro provabile da tutti, dati finti, niente server ---------- */
let DM=null;
function dmRole(){return DEMO=="nu"?"nu":DEMO=="both"?"pt,nu":"pt"}
function dmPlanPT(){const ex={sq:X("Squat con bilanciere","4×6","Scendi controllato, petto alto","squat bilanciere tecnica",1,"2’"),bp:X("Panca piana","4×8","Scapole addotte, piedi a terra","panca piana tecnica",1,"2’"),rw:X("Rematore con manubrio","3×10","Schiena neutra","rematore manubrio",1,"90”"),lg:X("Affondi in camminata","3×12","Ginocchio in linea col piede","affondi camminata",1,"90”"),pl:X("Plank","3×40”","Glutei attivi","plank",0,"45”"),dl:X("Stacco rumeno","4×8","Anche indietro, bilanciere vicino","stacco rumeno",1,"2’"),op:X("Military press","4×8","Addome contratto","military press",1,"2’"),pu:X("Trazioni assistite","3×8","Petto verso la sbarra","trazioni assistite",0,"90”"),bk:X("Bike a intervalli","8×30”","30” forte, 60” piano","",0,""),mb:X("Mobilità anche e spalle","10’","","mobilità anche",0,"")};
 const p=clone(BASE);p.name="Forza e ricomposizione · 3 giorni";p.ex=ex;
 p.sessions={fa:{n:"Forza A",k:"gym",s:"Gambe e spinta, 60’",blocks:[{h:"Riscaldamento",it:[{e:"mb"}]},{h:"Forza",it:[{e:"sq"},{e:"bp"},{e:"rw"}]},{h:"Core",it:[{e:"pl"}]}]},
  fb:{n:"Forza B",k:"gym",s:"Catena posteriore e tirata, 60’",blocks:[{h:"Riscaldamento",it:[{e:"mb"}]},{h:"Forza",it:[{e:"dl"},{e:"op"},{e:"pu"},{e:"lg"}]}]},
  cd:{n:"Cardio e mobilità",k:"home",s:"Intervalli e recupero, 35’",blocks:[{h:"Intervalli",it:[{e:"bk"}]},{h:"Defaticamento",it:[{e:"mb"}]}]}};
 p.week={1:"fa",3:"fb",5:"cd"};return p}
function dmMeals(p,kc){p.meals={fix:{c:["Yogurt greco 170 g, fiocchi d’avena 40 g, frutti rossi",380],s:["Frutto e 20 g di mandorle",190],n:["Latte parzialmente scremato 200 ml",100]},day:{}};
 const L=[["Riso 80 g, pollo 150 g, zucchine",620],["Pasta integrale 80 g, tonno, pomodorini",600],["Farro 70 g, ceci, verdure grigliate",580],["Pasta 80 g al pomodoro, petto di tacchino",610],["Riso basmati 80 g, salmone 130 g, spinaci",640],["Pizza margherita (pasto libero)",850],["Lasagna in famiglia, insalata",800]],D=[["Merluzzo 200 g, patate 200 g, insalata",520],["Frittata di 2 uova, pane integrale, verdure",480],["Petto di pollo, quinoa 60 g, broccoli",500],["Hamburger di manzo 150 g, patate al forno",560],["Orata al forno, pane, finocchi",500],["Zuppa di legumi, pane tostato",470],["Bresaola, rucola e grana, pane",460]];
 [1,2,3,4,5,6,0].forEach((d,i)=>p.meals.day[d]=[L[i],D[i]]);p.kcal=kc;
 p.shop={fix:[["Yogurt greco",170,LT,"g"],["Fiocchi d’avena",40,P,"g"],["Frutti rossi",80,V,"g"],["Mandorle",20,P,"g"],["Latte parzialmente scremato",200,LT,"ml"]],day:{1:[["Riso",80,P,"g"],["Petto di pollo",150,C,"g"],["Zucchine",200,V,"g"],["Merluzzo",200,C,"g"]],3:[["Farro",70,P,"g"],["Ceci",120,P,"g"]],5:[["Salmone",130,C,"g"],["Spinaci",150,V,"g"]]}};return p}
function dmLog(q,nu){const t=today();st.start=iso(addD(t,-40));st.wt={};let w=nu?84.5:76.2;
 for(let i=40;i>=0;i--){const ds=iso(addD(t,-i)),g=L(ds),r=()=>Math.random();if(i%7==0){w-=nu?.35+r()*.2:r()*.2-.05;st.wt[ds]=Math.round(w*10)/10}
  if(r()>q*1.05||(i==0&&r()<.3))continue;g.h={};(st.hb||[]).forEach(h=>{if(r()<q+.1)g.h[h.id]=1});if(r()<q)g.jd=1;{const h=Math.round((5.5+r()*2.5+q)*2)/2;g.sl={b:"23:30",w:"07:30",h:Math.min(9.5,h),q:Math.max(1,Math.min(5,Math.round(1+q*3+r()*1.5)))};if(r()<.8)g.dm=Math.round(r()*6*(1.2-q));if(r()<.75)g.hr=Math.round(53+r()*6+(1-q)*8);if(r()<.6){g.bo=Math.round(14+q*16+r()*6);g.rr=Math.round(11+r()*4)}}
  g.e={};g.s={};st.lg=st.lg||{};exOf(pd(ds),ds).forEach(e=>{const ns=nSets(e.d||"");if(r()<q+.15)g.e[e.id]=1;else if(ns>1&&r()<.5)g.s[e.id]=(1<<Math.max(1,Math.floor(r()*ns)))-1;if(e.ld&&(g.e[e.id]||g.s[e.id])){const h0=[...e.id].reduce((a,ch)=>a+ch.charCodeAt(0),0),b=20+h0%60;(st.lg[e.id]=st.lg[e.id]||{})[ds]=Math.round((b*(1+(40-i)*.004)+r()*2)*2)/2}});if(nu&&r()<.12)g.x=[[r()<.5?"Gelato":"Aperitivo con amici",r()<.5?220:380]];g.m={};slots(pd(ds),ds).forEach(s=>{if(r()<q+.15)g.m[s.id]=1});if(PL().focus)g.fo=Math.round(q*PL().focus.goal*(.6+r()*.6))}}
function dmInit(){if(DM)return DM;const R=dmRole(),pt=R.includes("pt"),nu=R.includes("nu"),both=pt&&nu,now=Date.now(),t=today(),dIso=n=>iso(addD(t,n));
 const C=[["luca.ferri","Luca Ferri",.92,"gk",both?"wm":pt?"w":"m",{price:90,per:"m",n:3,u:"m",start:dIso(-50)},"Tornare titolare entro marzo","Pubalgia l’anno scorso"],
  ["giulia.marino","Giulia Marino",.78,"pt",both?"wm":pt?"w":"m",{price:240,per:"p",n:12,u:"w",start:dIso(-80)},"Perdere 6 kg mantenendo la forza",""],
  ["andrea.conti","Andrea Conti",.55,"pt",pt?"w":"m",{price:70,per:"m",n:1,u:"m",start:dIso(-27)},"Ricomposizione corporea","Turni di notte due volte a settimana"],
  ["sara.gallo","Sara Gallo",.35,"base",both?"m":pt?"w":"m",{price:60,per:"m",n:1,u:"m",start:dIso(-40)},"Più energia durante lo studio",""],
  ["matteo.riva","Matteo Riva",.85,"pt",both?"wm":pt?"w":"m",{price:110,per:"m",n:6,u:"m",start:dIso(-20)},"Preparare la mezza maratona","Fastidio al tendine d’Achille"]];
 const clients=C.map(([u,nm,q,tp,sc,sub,goal,lim],i)=>{let plan=tp=="gk"?clone(GK):tp=="base"?clone(BASE):dmPlanPT();plan.name=(tp=="gk"?"Elite GK · ":"")+plan.name;if(sc!="w")dmMeals(plan,tp=="pt"?2100:1900);if(sc=="m"&&tp!="gk"){plan.sessions={};plan.week={}}
  const pr=tp=="gk"?{sport:true,sp:"futsal",nt:2,team:[2,4],mt:[6]}:{sport:false};const s=withSt({v:3,plan},pr,()=>{dmLog(q,sc!="w");return clone(st)})||{v:3,plan};
  sub.end=subEnd(sub.start,sub.n,sub.u);return{id:101+i,username:u,scope:sc,status:"on",pb:null,sub,info:{name:nm,goal,lim},team:!both&&i<3?[{name:pt?"Nutrizionista Marta Re":"Coach Davide Sala",scope:pt?"m":"w"}]:[],since:now-864e5*(30+i*9),updated:now-36e5*(i*5+1),un:0,uk:null,profile:pr,state:s}});
 const notes={101:[{dir:"p2c",kind:null,text:"Ottima settimana, sabato tieni il primer leggero.",created:now-864e5*2,seen:1}],102:[{dir:"c2p",kind:"domanda",text:"Posso spostare Forza B a giovedì questa settimana?",created:now-36e5*3,seen:0}],103:[],104:[{dir:"c2p",kind:"difficolta",text:"Settimana di esami, faccio fatica con gli orari.",created:now-36e5*20,seen:0}],105:[{dir:"c2p",kind:"dolore",text:"Fastidio al tendine dopo la corsa di ieri, 4/10.",created:now-36e5*5,seen:0}]};
 const EXI={101:{inj:"Pubalgia l’anno scorso: progressione lenta sugli adduttori, niente cambi di direzione massimali a freddo."},102:{fp:{t:["lattosio","reflusso"],req:"Non ama il pesce · vorrebbe un dolce la domenica",cl:"Gonfiore dopo latte e yogurt; cena spesso dopo le 21:30 per lavoro"}},104:{fp:{t:["celiachia"],req:"Mangia in mensa universitaria a pranzo",cl:"Celiachia diagnosticata nel 2021"}},105:{inj:"Fastidio al tendine d’Achille: niente salti ad alto impatto finché non passa."}};clients.forEach(c=>Object.assign(c.info,EXI[c.id]||{}));notes[102].push({dir:"c2p",kind:"cibo",text:"Lo yogurt a colazione mi gonfia: posso sostituirlo?",created:now-36e5*26,seen:1});
 clients.forEach(c=>{const N=notes[c.id]||[];c.un=N.filter(n=>n.dir=="c2p"&&!n.seen).length;c.uk=(N.find(n=>n.dir=="c2p"&&!n.seen)||{}).kind||null});
 const mine=fresh("base");
 DM={pro:{name:R=="nu"?"Dott.ssa Demo":R=="pt"?"Coach Demo":"Coach Demo",roles:R},clients,notes,invites:[{code:"DEMO1234",scope:pt?"w":"m",label:"Elena Fabbri",created:now-864e5,data:{user:"elena.fabbri",info:{name:"Elena Fabbri",goal:"Tornare in forma dopo la gravidanza",lim:""},sub:{price:80,per:"m",n:3,u:"m",start:iso(t),end:subEnd(iso(t),3,"m")},plan:pt?dmPlanPT():dmMeals(clone(BASE),1800),habits:BASE.habits,profile:{sport:false}}}],me:mine};return DM}
async function dapi(p,m="GET",b){const ok=d=>({ok:true,s:200,d}),ko=(e,s=400)=>({ok:false,s,d:{e}});const D=dmInit(),u=new URL("/api/"+p,location.origin),pp=u.pathname.slice(5),cid=Number((b&&b.client)||u.searchParams.get("c")),c=D.clients.find(x=>x.id==cid);
 await new Promise(r=>setTimeout(r,120));
 switch(pp){
  case "me":return ok({user:{username:"demo",admin:false,pro:{...D.pro},canPro:false},profile:{sport:false},state:clone(D.me),pros:[],push:false});
  case "pro":return ok({pro:{...D.pro},clients:clone(D.clients),invites:clone(D.invites)});
  case "pro/notes":if(!c)return ko("?");(D.notes[cid]||[]).forEach(n=>n.seen=1);c.un=0;c.uk=null;return ok({notes:clone([...(D.notes[cid]||[])].sort((a,b)=>b.created-a.created))});
  case "pro/msg":if(!c)return ko("?");(D.notes[cid]=D.notes[cid]||[]).push({dir:"p2c",kind:null,text:String(b.text||"").slice(0,500),created:Date.now(),seen:0});return ok({ok:1});
  case "pro/plan":if(!c)return ko("?");{const x=subSt(c.sub);if(x&&x.exp)return ko("Abbonamento scaduto: rinnovalo per modificare il piano",403)}c.state.plan=b.plan;c.state.planRev=(c.state.planRev||0)+1;if(b.habits)c.state.hb=b.habits;return ok({ok:1,planRev:c.state.planRev});
  case "pro/sub":if(!c)return ko("?");c.sub=b.sub?{...b.sub,end:b.sub.end||subEnd(b.sub.start,b.sub.n,b.sub.u)}:null;return ok({ok:1});
  case "pro/profile":if(!c)return ko("?");c.profile=pfN(b);return ok({ok:1});
  case "pro/info":if(!c)return ko("?");c.info={...(c.info||{}),...(b.info||{})};return ok({ok:1,info:c.info});
  case "pro/link":if(!c)return ko("?");c.status=b.status=="off"?"off":"on";return ok({ok:1});
  case "pro/invite":{const code="DEMO"+Math.random().toString(36).slice(2,8).toUpperCase();D.invites.unshift({code,scope:b.scope,label:b.label||"",created:Date.now(),data:b.data||null});return ok({ok:1,code,user:b.data&&b.data.user})}
  case "pro/invite/data":{const i=D.invites.find(x=>x.code==b.code);if(!i)return ko("Invito non trovato",404);i.data=b.data;return ok({ok:1})}
  case "pro/invite/del":D.invites=D.invites.filter(x=>x.code!=b.code);return ok({ok:1});
  case "state":if(m=="PUT"){D.me=clone(b);return ok({ok:1})}return ok({});
  case "profile":return ok({ok:1});
  case "notes":return ok({notes:[]});
  case "logout":dmExit();return ok({ok:1});
  case "pro/self":case "pro/add":case "pro/grant":return ko("Non disponibile nella demo");
  default:return ko("Le notifiche e gli inviti reali non sono attivi nella demo")}}
function dmExit(){try{sessionStorage.removeItem("demo")}catch(e){}location.href="/pro"}
function dmBar(){if(!DEMO)return"";const R=[["pt","Personal trainer"],["nu","Nutrizionista"],["both","Entrambi"]];
 return `<div class="dmb"><span class="dmt">${ik("spark",16)} <b>Demo</b><span class="hide-s"> · dati di prova, nulla viene salvato</span></span><span class="dmr">${R.map(([k,l])=>`<a class="${DEMO==k?"on":""}" href="/?demo=${k}">${l}</a>`).join("")}</span><a class="dmx" href="/pro#lista">Voglio l’accesso</a><button class="dmq" onclick="dmExit()" aria-label="Esci dalla demo">${ik("x",16)}</button></div>`}
