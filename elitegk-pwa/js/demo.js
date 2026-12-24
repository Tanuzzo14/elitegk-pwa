/* Gino Fit · Modalità demo con dati finti, senza server */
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
  g.e={};g.s={};st.lg=st.lg||{};exOf(pd(ds),ds).forEach(e=>{const ns=nSets(e.d||"");if(r()<q+.15)g.e[e.id]=1;else if(ns>1&&r()<.5)g.s[e.id]=(1<<Math.max(1,Math.floor(r()*ns)))-1;if(e.ld&&(g.e[e.id]||g.s[e.id])){const h0=[...e.id].reduce((a,ch)=>a+ch.charCodeAt(0),0),b=20+h0%60;(st.lg[e.id]=st.lg[e.id]||{})[ds]=Math.round((b*(1+(40-i)*.004)+r()*2)*2)/2}});if(nu&&r()<.12)g.x=[[r()<.5?"Gelato":"Aperitivo con amici",r()<.5?220:380]];if(nu&&i<7)(g.x=g.x||[]).push(["Yogurt greco con frutti di bosco · 170 g",150,{p:15,c:12,f:4.5,mi:{fib:2,zuc:11,sat:2.9,sal:.1,ca:180,fe:.4,mg:20,k:260,zn:.9,va:40,vc:9,vd:.1,ve:.5,b12:.9,fol:15,o3:0,acq:135,ph:220,col:12,tra:.1,n3:.1,o6:.2,lat:5,leu:1.6,pur:8,cg:2.4,ci:12,g:170,kc:150,nv:1}}],["Insalata di ceci e tonno · 1 piatto",420,{p:28,c:38,f:16,mi:{fib:11,zuc:3,sat:2.3,sal:1.4,ca:110,fe:4.2,mg:85,k:720,zn:2.4,va:120,vc:14,vd:2.5,ve:2.8,b12:2.1,fol:190,o3:310,acq:210,ph:380,col:35,tra:0,n3:.6,o6:4.5,leu:2.2,pur:160,cg:11,ci:38,g:320,kc:420,nv:1}}]);g.m={};slots(pd(ds),ds).forEach(s=>{if(r()<q+.15)g.m[s.id]=1});if(PL().focus)g.fo=Math.round(q*PL().focus.goal*(.6+r()*.6));if(Object.keys(g.e).length){g.rp=Math.max(3,Math.min(9,Math.round(5+r()*2+(i<7?1:0))));g.mn=Math.round((45+r()*30+(i<7?15:0))/5)*5}}}
function dmInit(){if(DM)return DM;const R=dmRole(),pt=R.includes("pt"),nu=R.includes("nu"),both=pt&&nu,now=Date.now(),t=today(),dIso=n=>iso(addD(t,n));
 const C=[["luca.ferri","Luca Ferri",.92,"gk",both?"wm":pt?"w":"m",{price:90,per:"m",n:3,u:"m",start:dIso(-50)},"Tornare titolare entro marzo","Pubalgia l’anno scorso"],
  ["giulia.marino","Giulia Marino",.78,"pt",both?"wm":pt?"w":"m",{price:240,per:"p",n:12,u:"w",start:dIso(-80)},"Perdere 6 kg mantenendo la forza",""],
  ["andrea.conti","Andrea Conti",.55,"pt",pt?"w":"m",{price:70,per:"m",n:1,u:"m",start:dIso(-27)},"Ricomposizione corporea","Turni di notte due volte a settimana"],
  ["sara.gallo","Sara Gallo",.35,"base",both?"m":pt?"w":"m",{price:60,per:"m",n:1,u:"m",start:dIso(-40)},"Più energia durante lo studio",""],
  ["matteo.riva","Matteo Riva",.85,"pt",both?"wm":pt?"w":"m",{price:110,per:"m",n:6,u:"m",start:dIso(-20)},"Preparare la mezza maratona","Fastidio al tendine d’Achille"]];
 const clients=C.map(([u,nm,q,tp,sc,sub,goal,lim],i)=>{let plan=tp=="gk"?clone(GK):tp=="base"?clone(BASE):dmPlanPT();if(sc!="w")dmMeals(plan,tp=="pt"?2100:1900);if(sc=="m"&&tp!="gk"){plan.sessions={};plan.week={}}
  const pr=tp=="gk"?{sport:true,sp:"futsal",nt:2,team:[2,4],mt:[6]}:{sport:false};const s=withSt({v:3,plan},pr,()=>{dmLog(q,sc!="w");return clone(st)})||{v:3,plan};
  sub.end=subEnd(sub.start,sub.n,sub.u);return{id:101+i,username:u,scope:sc,status:"on",pb:null,sub,info:{name:nm,goal,lim},team:!both&&i<3?[{name:pt?"Nutrizionista Marta Re":"Coach Davide Sala",scope:pt?"m":"w"}]:[],since:now-864e5*(30+i*9),updated:now-36e5*(i*5+1),un:0,uk:null,profile:pr,state:s}});
 const notes={101:[{dir:"p2c",kind:null,text:"Ottima settimana, sabato tieni il primer leggero.",created:now-864e5*2,seen:1}],102:[{dir:"c2p",kind:"domanda",text:"Posso spostare Forza B a giovedì questa settimana?",created:now-36e5*3,seen:0}],103:[],104:[{dir:"c2p",kind:"difficolta",text:"Settimana di esami, faccio fatica con gli orari.",created:now-36e5*20,seen:0}],105:[{dir:"c2p",kind:"dolore",text:"Fastidio al tendine dopo la corsa di ieri, 4/10.",created:now-36e5*5,seen:0}]};
 const EXI={101:{inj:"Pubalgia l’anno scorso: progressione lenta sugli adduttori, niente cambi di direzione massimali a freddo."},102:{fp:{t:["lattosio","reflusso"],req:"Non ama il pesce · vorrebbe un dolce la domenica",cl:"Gonfiore dopo latte e yogurt; cena spesso dopo le 21:30 per lavoro"}},104:{fp:{t:["celiachia"],req:"Mangia in mensa universitaria a pranzo",cl:"Celiachia diagnosticata nel 2021"}},105:{inj:"Fastidio al tendine d’Achille: niente salti ad alto impatto finché non passa."}};clients.forEach(c=>Object.assign(c.info,EXI[c.id]||{}));
 // cartelle demo: pazienti e valori inventati per la presentazione, intervalli come su un referto tipo
 const L=(d,o)=>Object.entries(o).map(([k,a])=>({d:dIso(d),k,v:a[0],lo:a[1]??null,hi:a[2]??null}));
 const CLD={101:{h:183,an:{pat:"Pubalgia nel 2025, risolta con fisioterapia",fam:"",life:"Allenamenti 4 volte a settimana più la partita · dorme 7 ore",obj:"Mantenere il peso di gara, recuperare le scorte di ferro"},
   meds:[{k:"i",n:"Ferro bisglicinato",dose:"30 mg a giorni alterni",note:"consigliato dal medico sociale dopo gli esami di ottobre"}],
   bia:[{d:dIso(-48),w:79.8,fm:13.1,ffm:69.3,tbw:61.2,pa:7.1},{d:dIso(-20),w:79.1,fm:12.4,ffm:69.3,tbw:61.8,pa:7.3}],
   labs:[...L(-55,{hb:[13.4,13.5,17.5],ferr:[18,30,400],vitd:[27,30,100]}),...L(-6,{hb:[14.1,13.5,17.5],ferr:[34,30,400],vitd:[33,30,100]})],
   team:[{r:"dietologo",n:"Dott. Paolo Neri",c:"Medico sociale della squadra",note:"idoneità agonistica e controlli del sangue"},{r:"pt",n:"Coach Davide Sala",c:"preparatore dei portieri"}],
   vis:[{d:dIso(-48),t:"prima",note:"Prima visita. Ferritina bassa: più ferro eme e vitamina C nei pasti principali."},{d:dIso(-20),t:"ctrl",note:"Bene la colazione pre-allenamento. Aggiunto spuntino serale nei giorni doppi."}],next:dIso(10),ref:[],goal:{fm:12}},
  102:{h:165,dx:"Ipotiroidismo autoimmune (Hashimoto) in terapia · reflusso gastroesofageo",an:{pat:"Ipotiroidismo dal 2019 · reflusso",fam:"Madre con diabete di tipo 2",life:"Impiegata, sedentaria nei giorni feriali · cena spesso dopo le 21:30 · dorme 6 ore e mezza",obj:"−6 kg in 6 mesi mantenendo la forza · migliorare il profilo lipidico"},
   meds:[{k:"f",n:"Levotiroxina",dose:"75 µg al mattino a digiuno",note:"prescritta dall’endocrinologa · 30 minuti prima della colazione"},{k:"f",n:"Pantoprazolo",dose:"20 mg al bisogno",note:"medico di base"},{k:"i",n:"Vitamina D3",dose:"2.000 UI al giorno",note:"endocrinologa"}],
   bia:[{d:dIso(-78),w:72.4,fm:34.8,ffm:47.2,mm:25.1,tbw:47.9,pa:5.6,vf:7,vita:88,fian:104},{d:dIso(-50),w:70.9,fm:33.6,ffm:47.1,mm:25.2,tbw:48.6,pa:5.7,vf:7,vita:86,fian:103},{d:dIso(-22),w:69.6,fm:32.5,ffm:47.0,mm:25.3,tbw:49.1,pa:5.8,vf:6,vita:84,fian:102},{d:dIso(-3),w:68.9,fm:31.9,ffm:46.9,mm:25.3,tbw:49.4,pa:5.8,vf:6,vita:83,fian:101}],
   labs:[...L(-82,{gl:[98,70,100],ins:[14,2,25],hba1c:[5.6,4,6],ct:[228,0,200],ldl:[146,0,115],hdl:[52,45],tg:[150,0,150],tsh:[4.8,0.4,4],ft4:[1.0,0.9,1.7],vitd:[19,30,100],ferr:[42,15,150],pas:[128],pad:[82]}),
     ...L(-10,{gl:[91,70,100],ins:[9,2,25],ct:[205,0,200],ldl:[128,0,115],hdl:[55,45],tg:[118,0,150],tsh:[2.6,0.4,4],ft4:[1.2,0.9,1.7],vitd:[31,30,100],pas:[122],pad:[78]})],
   team:[{r:"endocrinologo",n:"Dott.ssa Elena Rizzo",c:"Ambulatorio di endocrinologia · e.rizzo@studio-demo.it",note:"segue la terapia tiroidea, controllo ogni 6 mesi"},{r:"mmg",n:"Dott. Marco Leone",c:"medico di base"},{r:"psicologo",n:"Dott.ssa Chiara Fumagalli",c:"psicologa",note:"lavoro sulla fame serale e sulla gestione dello stress"},{r:"pt",n:"Coach Davide Sala",c:"allenamento di forza 3 volte a settimana"}],
   vis:[{d:dIso(-78),t:"prima",note:"Prima visita. TSH alto: chiesto consulto endocrinologico prima di ridurre le calorie. Piano normocalorico per 2 settimane."},{d:dIso(-64),t:"tele",note:"Terapia aggiornata dall’endocrinologa. Avviato deficit moderato."},{d:dIso(-50),t:"ctrl",note:"−1,5 kg, massa magra stabile. Cena anticipata alle 20:30 due sere su cinque."},{d:dIso(-22),t:"ctrl",note:"Bene. Lo yogurt la gonfia: sostituito con kefir senza lattosio."},{d:dIso(-3),t:"bia",note:"Vita −5 cm dalla partenza."}],
   next:dIso(3),ref:[{d:dIso(-80),to:"endocrinologo",why:"TSH 4,8 con FT4 ai limiti: valutare la terapia prima del deficit calorico",st:"f"},{d:dIso(-9),to:"mmg",why:"LDL ancora sopra l’intervallo del referto dopo 10 settimane: valutare se approfondire",st:"a"}],goal:{w:66,fm:29,vita:80}},
  103:{h:178,dx:"",an:{pat:"",fam:"Padre con ipertensione",life:"Turni di notte due volte a settimana · pasti irregolari nei turni",obj:"Ricomposizione: meno grasso viscerale, più massa muscolare"},
   meds:[{k:"i",n:"Creatina monoidrato",dose:"3 g al giorno",note:""}],
   bia:[{d:dIso(-26),w:84.2,fm:24.6,ffm:63.5,mm:34.1,tbw:52.3,pa:6.2,vf:11,vita:96},{d:dIso(-5),w:83.5,fm:23.8,ffm:63.6,mm:34.4,tbw:52.9,pa:6.3,vf:10,vita:94}],
   labs:L(-30,{gl:[104,70,100],ins:[17,2,25],hba1c:[5.7,4,6],tg:[182,0,150],hdl:[41,40],alt:[48,0,41],ggt:[52,0,60],pas:[134],pad:[86]}),
   team:[{r:"mmg",n:"Dott.ssa Anna Greco",c:"medico di base"},{r:"pt",n:"Coach Davide Sala",c:"personal trainer"}],
   vis:[{d:dIso(-26),t:"prima",note:"Glicemia e trigliceridi sopra l’intervallo del referto: piano a basso indice glicemico, cena dei turni organizzata."}],
   next:dIso(-2),ref:[{d:dIso(-25),to:"mmg",why:"Glicemia a digiuno 104 e ALT 48: valutare approfondimenti",st:"i"}],goal:{w:80,vita:90}},
  104:{h:168,dx:"Celiachia (diagnosi 2021)",an:{pat:"Celiachia",fam:"",life:"Studentessa · pranzo in mensa universitaria · sessione d’esami a gennaio",obj:"Più energia nello studio · recuperare ferro e vitamina D"},
   meds:[],bia:[{d:dIso(-38),w:56.3,fm:24.1,ffm:42.7,pa:5.4}],
   labs:L(-40,{hb:[11.6,12,15.5],ferr:[9,15,150],vitd:[16,30,100],b12:[310,200,900],fol:[3.9,3.9,20],tsh:[1.8,0.4,4]}),
   team:[{r:"gastro",n:"Dott. Luigi Esposito",c:"Centro celiachia"},{r:"mmg",n:"Dott.ssa Rita Sarti",c:"medico di base"}],
   vis:[{d:dIso(-38),t:"prima",note:"Anemia da carenza di ferro probabile: chiesto al medico di base se avviare l’integrazione. Menù senza glutine per la mensa."}],
   next:dIso(5),ref:[{d:dIso(-38),to:"mmg",why:"Emoglobina e ferritina sotto l’intervallo del referto: valutare l’integrazione di ferro",st:"a"}],goal:{}},
  105:{h:176,an:{pat:"",fam:"",life:"Corre 4 volte a settimana, lavoro d’ufficio",obj:"Mezza maratona a marzo · gestire l’idratazione nei lunghi"},
   meds:[],bia:[{d:dIso(-18),w:71.2,fm:14.9,ffm:60.6,tbw:60.1,pa:6.9}],labs:L(-18,{hb:[14.8,13.5,17.5],ferr:[61,30,400],vitd:[38,30,100]}),
   team:[{r:"fisio",n:"Dott. Simone Villa",c:"fisioterapista",note:"tendine d’Achille"},{r:"pt",n:"Coach Davide Sala",c:"programma di corsa"}],
   vis:[{d:dIso(-18),t:"prima",note:"Strategia dei carboidrati nei lunghi della domenica."}],next:dIso(24),ref:[],goal:{}}};
 delete CLD[105];// Matteo: nessun consenso ancora, per mostrare la richiesta
 Object.entries(CLD).forEach(([id,v])=>{const c=clients.find(x=>x.id==id);if(c)c.info.clin=v});
 const CSD={101:{clin:{st:"ok",at:now-864e5*48},ath:{st:"ok",at:now-864e5*48}},102:{clin:{st:"ok",at:now-864e5*79},ath:{st:"ok",at:now-864e5*78}},103:{clin:{st:"ok",at:now-864e5*27}},104:{clin:{st:"ok",at:now-864e5*39}},105:{ath:{st:"ok",at:now-864e5*18}}};clients.forEach(c=>c.cs=CSD[c.id]||{});
 // schede atletiche demo: test e infortuni inventati per la presentazione
 const T=(d,o)=>Object.entries(o).map(([k,v])=>({d:dIso(d),k,v}));
 const ATD={101:{tests:[...T(-45,{cmj:41.2,sp10:1.84,cod:2.41,sq1:120,hrr:58}),...T(-14,{cmj:43.5,sp10:1.79,cod:2.36,sq1:127.5,hrr:55}),{d:dIso(-45),k:"ctuffo",v:1.62},{d:dIso(-14),k:"ctuffo",v:1.55}],ct:[{k:"ctuffo",n:"Tuffo laterale a 2 m",u:"s",hi:false}],
   inj:[{d:dIso(-400),z:"adduttori",side:"bil",tp:"sovraccarico",stop:35,st:"ok",ret:dIso(-365),note:"Pubalgia: progressione lenta sugli adduttori, niente cambi di direzione massimali a freddo."}],note:"Obiettivo: titolare entro marzo. Priorità a esplosività sul primo passo e tuffi bassi."},
  102:{tests:[...T(-76,{sq1:55,dl1:70,bp1:32.5,plk:45}),...T(-20,{sq1:65,dl1:82.5,bp1:35,plk:75})],ct:[],inj:[],note:"Forza mantenuta in deficit calorico: progressione +2,5 kg ogni 2 settimane sui fondamentali."},
  105:{tests:[...T(-18,{yoyo:1520,sp30:4.62,hrr:52})],ct:[],inj:[{d:dIso(-6),z:"polp",side:"dx",tp:"tendinea",stop:null,st:"att",ret:null,note:"Fastidio al tendine d’Achille dopo la corsa, 4/10. Niente salti ad alto impatto; ripetute in salita sospese."}],note:"Mezza maratona a marzo."}};
 {const g=clients.find(x=>x.id==102);if(g){g.files=[{id:"dmf1",name:"Esami del sangue – laboratorio",mime:"application/pdf",size:412000,d:dIso(-10)},{id:"dmf2",name:"Referto ecografia tiroidea",mime:"application/pdf",size:236000,d:dIso(-70)},{id:"dmf3",name:"Foto BIA",mime:"image/jpeg",size:318000,d:dIso(-3)}];
  g.shares=[{id:"dms1",role:"endocrinologo",name:"Dott.ssa Elena Rizzo",secs:["an","meds","bia","labs","vis","goal","files"],exp:now+864e5*21,created:now-864e5*9,st:"ok",revoked:null,views:3,last:now-864e5*2},{id:"dms2",role:"psicologo",name:"Dott.ssa Chiara Fumagalli",secs:["an","vis","goal"],exp:now+864e5*28,created:now-36e5*5,st:"ask",revoked:null,views:0,last:null}]}}
 // condivisioni tra professionisti (demo): nota per l’allenamento, nota per il nutrizionista, misure condivise
 if(pt&&!both){const X={101:{tn:{from:"Nutrizionista Marta Re",cond:"Nessuna condizione particolare.",ther:"",lim:"Nei giorni di partita: pasto principale almeno 3 ore prima.",goal:"Mantenere il peso di gara intorno a 79 kg.",at:dIso(-12)}},
   102:{tn:{from:"Nutrizionista Marta Re",cond:"Ipotiroidismo autoimmune in terapia · reflusso.",ther:"Levotiroxina al mattino a digiuno: allenarsi almeno un’ora dopo. Pantoprazolo al bisogno.",lim:"Evitare l’allenamento a digiuno; niente sedute intense dopo cena (reflusso).",goal:"−6 kg in 6 mesi mantenendo la massa magra.",at:dIso(-10)},meas:[{from:"Nutrizionista Marta Re",rows:[{d:dIso(-78),w:72.4,fm:34.8,ffm:47.2,vita:88,m:"bia"},{d:dIso(-50),w:70.9,fm:33.6,ffm:47.1,vita:86,m:"bia"},{d:dIso(-22),w:69.6,fm:32.5,ffm:47,vita:84,m:"bia"},{d:dIso(-3),w:68.9,fm:31.9,ffm:46.9,vita:83,m:"bia"}]}]}};
  clients.forEach(c=>{if(X[c.id])c.xs=X[c.id]});[101,102].forEach(id=>{const c=clients.find(x=>x.id==id);if(c)c.cs.pn={st:id==101?"ok":"ask",at:now-864e5*5}});{const c=clients.find(x=>x.id==102);if(c)c.cs.meas={st:"ok",at:now-864e5*20}}}
 if(nu&&!both){const X={101:{pn:{from:"Coach Davide Sala",note:"Da questa settimana doppia seduta il martedì: carico in aumento fino alla sosta.",inj:[]}},
   102:{pn:{from:"Coach Davide Sala",note:"Forza 3 volte a settimana, progressione regolare. Nessun calo di prestazione con il deficit.",inj:[]},meas:[{from:"Coach Davide Sala",rows:[{d:dIso(-35),w:70.4,pl:118,vita:85,m:"pli"},{d:dIso(-7),w:69.2,pl:109,vita:83.5,m:"pli"}]}]},
   103:{pn:{from:"Coach Davide Sala",note:"",inj:[{d:dIso(-9),z:"schiena",side:"-",tp:"sovraccarico",st:"rit",ret:null}]}}};
  clients.forEach(c=>{if(X[c.id])c.xs=X[c.id]});[[102,"ok"],[101,"ask"]].forEach(([id,st])=>{const c=clients.find(x=>x.id==id);if(c)c.cs.tn={st,at:now-864e5*4}});{const c=clients.find(x=>x.id==102);if(c){c.cs.meas={st:"ok",at:now-864e5*20};c.info.tn={cond:"Ipotiroidismo autoimmune in terapia · reflusso.",ther:"Levotiroxina al mattino a digiuno: allenarsi almeno un’ora dopo.",lim:"Evitare l’allenamento a digiuno; niente sedute intense dopo cena.",goal:"−6 kg in 6 mesi mantenendo la massa magra.",at:dIso(-10)}}}}
 Object.entries(ATD).forEach(([id,v])=>{const c=clients.find(x=>x.id==id);if(c&&c.scope!="m")c.info.ath=v});
 notes[102].push({dir:"c2p",kind:"cibo",text:"Lo yogurt a colazione mi gonfia: posso sostituirlo?",created:now-36e5*26,seen:1});
 clients.forEach(c=>{const N=notes[c.id]||[];c.un=N.filter(n=>n.dir=="c2p"&&!n.seen).length;c.uk=(N.find(n=>n.dir=="c2p"&&!n.seen)||{}).kind||null});
 const mine=fresh("base");
 CVER0="2026-11-1";DM={pro:{name:R=="nu"?"Dott.ssa Demo":R=="pt"?"Coach Demo":"Coach Demo",roles:R,dpa:"2026-11-1",dver:"2026-11-1"},clients,notes,invites:[{code:"DEMO1234",scope:pt?"w":"m",label:"Elena Fabbri",created:now-864e5,data:{user:"elena.fabbri",info:{name:"Elena Fabbri",goal:"Tornare in forma dopo la gravidanza",lim:""},sub:{price:80,per:"m",n:3,u:"m",start:iso(t),end:subEnd(iso(t),3,"m")},plan:pt?dmPlanPT():dmMeals(clone(BASE),1800),habits:BASE.habits,profile:{sport:false}}}],me:mine};return DM}
async function dapi(p,m="GET",b){const ok=d=>({ok:true,s:200,d}),ko=(e,s=400)=>({ok:false,s,d:{e}});const D=dmInit(),u=new URL("/api/"+p,location.origin),pp=u.pathname.slice(5),cid=Number((b&&b.client)||u.searchParams.get("c")),c=D.clients.find(x=>x.id==cid);
 await new Promise(r=>setTimeout(r,120));
 if(pp=="studio"||pp.startsWith("studio/"))return stDapi(pp,b||{},D,ok,ko);
 if(pp.startsWith("appt/"))return agDapi(pp,b||{},D,ok,ko);
 switch(pp){
  case "me":return ok({user:{username:"demo",admin:false,pro:{...D.pro},canPro:false},profile:{sport:false},state:clone(D.me),pros:[],push:false,cons:[],shares:[],cver:"2026-11-1"});
  case "pro":return ok({pro:{...D.pro},clients:clone(D.clients),invites:clone(D.invites)});
  case "pro/notes":if(!c)return ko("?");(D.notes[cid]||[]).forEach(n=>n.seen=1);c.un=0;c.uk=null;return ok({notes:clone([...(D.notes[cid]||[])].sort((a,b)=>b.created-a.created))});
  case "pro/msg":if(!c)return ko("?");(D.notes[cid]=D.notes[cid]||[]).push({dir:"p2c",kind:null,text:String(b.text||"").slice(0,500),created:Date.now(),seen:0});return ok({ok:1});
  case "pro/plan":if(!c)return ko("?");{const x=subSt(c.sub);if(x&&x.exp)return ko("Abbonamento scaduto: rinnovalo per modificare il piano",403)}c.state.plan=b.plan;c.state.planRev=(c.state.planRev||0)+1;if(b.habits)c.state.hb=b.habits;return ok({ok:1,planRev:c.state.planRev});
  case "pro/sub":if(!c)return ko("?");c.sub=b.sub?{...b.sub,end:b.sub.end||subEnd(b.sub.start,b.sub.n,b.sub.u)}:null;return ok({ok:1});
  case "pro/profile":if(!c)return ko("?");c.profile=pfN(b);return ok({ok:1});
  case "pro/info":if(!c)return ko("?");for(const k of["clin","ath","tn"])if(b.info&&b.info[k]!==undefined&&((c.cs||{})[k=="tn"?"clin":k]||{}).st!="ok")return ko("Serve il consenso del cliente: chiedilo dalla scheda",403);c.info={...(c.info||{}),...(b.info||{})};return ok({ok:1,info:c.info});
  case "pro/dpa":D.pro.dpa=b.ver;return ok({ok:1,dpa:b.ver});
  case "pro/consent/ask":if(!c)return ko("?");c.cs=c.cs||{};c.cs[b.kind]={st:"ask",at:Date.now()};
   setTimeout(()=>{c.cs[b.kind]={st:"ok",at:Date.now()};toast("Demo: "+(c.info.name||c.username)+" ha dato il consenso");if(CX&&CX.c&&CX.c.id==c.id){CX.c.cs=c.cs;cxDraw(1)}},4000);return ok({ok:1,st:"ask"});
  case "pro/health/del":if(!c)return ko("?");delete c.info[b.kind];if(b.kind=="clin")c.files=[];return ok({ok:1,info:c.info});
  case "pro/files":{if(!c)return ok({on:true,files:[],shares:[],ind:[]});const R=((c.info&&c.info.clin&&c.info.clin.ref)||[]).filter(r=>r.st=="a"&&r.d<iso(addD(today(),-20)));
   if(!c.ind)c.ind=R.length?[{id:1,text:"Ho visto i valori: inizierei ferro bisglicinato 30 mg al giorno per 3 mesi e ricontrollo emocromo e ferritina dopo. Nessun problema per l’allenamento.",created:Date.now()-2*864e5,seen:0,name:"Dott.ssa Anna Ricci",role:"mmg"}]:[];
   return ok({on:true,files:clone(c.files||[]),shares:clone((c.shares||[]).map(x=>({haspw:1,...x}))),ind:clone(c.ind)})}
  case "pro/file/del":if(c)c.files=(c.files||[]).filter(f=>f.id!=b.f);return ok({ok:1});
  case "pro/share":if(!c)return ko("?");if(!b.name)return ko("Scrivi il nome della persona");if(!(b.secs||[]).length)return ko("Scegli almeno una sezione");{const id="dm"+Date.now().toString(36);c.shares=[{id,role:b.role,name:b.name,secs:b.secs,exp:Date.now()+(b.days||30)*864e5,created:Date.now(),st:"ask",revoked:null,views:0,last:null},...(c.shares||[])];
   setTimeout(()=>{const s=(c.shares||[]).find(x=>x.id==id);if(s&&!s.revoked){s.st="ok";toast("Demo: il cliente ha approvato la condivisione")}},4000);return ok({ok:1,id,token:"DEMO-link-non-attivo",pw:"DEMO-PROVA-0000"})}
  case "pro/share/del":if(c)(c.shares||[]).forEach(s=>{if(s.id==b.id)s.revoked=Date.now()});return ok({ok:1});
  case "consent":return ok({cons:[],shares:[],cver:"2026-11-1"});
  case "league":return ok(dmLeague());case "league/new":case "league/join":case "league/leave":return ok({ok:1,code:"DEMO01"});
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
 return `<div class="dmb"><span class="dmt">${ik("spark",16)} <b>Demo</b><span class="hide-s"> · dati di prova, nulla viene salvato</span></span><span class="dmr">${R.map(([k,l])=>`<a class="${DEMO==k?"on":""}" href="/?demo=${k}">${l}</a>`).join("")}</span><button class="dmg" onclick="tutStart('d')">${ik("play",14)} Giro guidato</button><a class="dmx" href="/pro#lista">Voglio l’accesso</a><button class="dmq" onclick="dmExit()" aria-label="Esci dalla demo">${ik("x",16)}</button></div>`}

// classifica demo: soprannomi e punti inventati per mostrare la funzione
function dmLeague(){const S=streaks(),me0=Math.min(700,S.xpW);return{groups:[{code:"PRT7K2",name:"Portieri del venerdì",rank:[{nick:"Marti",xp:Math.max(me0+38,412),cur:23},{nick:"Demo",me:true,xp:me0,cur:S.cur},{nick:"Ale GK",xp:Math.max(me0-41,286),cur:9},{nick:"Fede",xp:Math.max(me0-97,198),cur:4},{nick:"Simo",xp:Math.max(me0-180,95),cur:0}].sort((a,b)=>b.xp-a.xp)}]}}
