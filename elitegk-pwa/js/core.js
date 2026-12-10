/* Zeno Fit · Motore dell'app: utilità, calendario, pasti, integratori, Zeno, stoicismo, stato, punteggio */
/* demo: ?demo=pt|nu|both → nessuna chiamata al server, nessun dato salvato su questo dispositivo */
const DEMO=(()=>{try{const q=new URLSearchParams(location.search).get("demo");if(/^(pt|nu|both)$/.test(q||"")){sessionStorage.setItem("demo",q);return q}const v=sessionStorage.getItem("demo");return /^(pt|nu|both)$/.test(v||"")?v:null}catch(e){return null}})();
const LST=DEMO?(()=>{const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]},clear:()=>{for(const k in m)delete m[k]}}})():localStorage;
"use strict";
/* ---------- utility ---------- */
const $=i=>document.getElementById(i);
/* sicurezza: i dati che arrivano da altri utenti vengono ripuliti anche qui */
const KEY=/^[^<>"'`\\\u0000-\u001f]{1,80}$/;
function cln(v,d=0){if(d>14)return null;if(typeof v=="string")return v.slice(0,4000).replace(/[<>`\\'"]/g,c=>({"<":"‹",">":"›","`":"’","\\":"/","'":"’",'"':"”"}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
 if(typeof v=="number")return Number.isFinite(v)?v:0;if(typeof v=="boolean"||v===null)return v;if(Array.isArray(v))return v.slice(0,5000).map(x=>cln(x,d+1));
 if(typeof v=="object"){const o={};let n=0;for(const k of Object.keys(v)){if(!KEY.test(k)||k=="__proto__"||k=="constructor"||k=="prototype")continue;if(++n>5000)break;o[k]=cln(v[k],d+1)}return o}return null}
const okCode=c=>/^[A-Za-z0-9]{6,20}$/.test(String(c||""));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const GD=["Dom","Lun","Mar","Mer","Gio","Ven","Sab"],GN=["Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"];
const MN=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],MS=["G","F","M","A","M","G","L","A","S","O","N","D"];
const ORD=[1,2,3,4,5,6,0];
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const today=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const mon=d=>addD(d,-((d.getDay()+6)%7));
const dd=(a,b)=>Math.round((b-a)/864e5);
const nowH=()=>{const n=new Date();return n.getHours()+n.getMinutes()/60};
const hm=x=>{let h=Math.floor(x),m=Math.round((x-h)*60);if(m==60){h++;m=0}return pad(h%24)+":"+pad(m)};
const tH=s=>{const[h,m]=String(s||"0:0").split(":").map(Number);return(h||0)+(m||0)/60};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):"";
const n1=v=>(Math.round(v*10)/10).toString().replace(".",",");
const fmtK=v=>Math.round(v).toLocaleString("it-IT");
const clone=o=>JSON.parse(JSON.stringify(o));
const IC={
home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
gym:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/></svg>',
food:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5a2 2 0 0 0 4 0V3M17 21V3c-2 0-3.5 2.5-3.5 6s1.5 4 3.5 4"/></svg>',
cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/></svg>',
path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'};

/* =====================================================================
   PIANI. Ogni utente ha il suo piano (st.plan). "gk" e "base" sono
   modelli inclusi nell'app; un piano personalizzato è un oggetto JSON
   con la stessa struttura, importabile dalle Impostazioni.
   ===================================================================== */
const X=(n,d,no,yt,ld,rec)=>({n,d,no,yt,ld:ld?1:0,rec:rec||""});
const OL="Olio EVO 15 g; Frutta di stagione 150 g";
const P="Dispensa",V="Frutta e verdura",LT="Latticini e uova",C="Carne e pesce",q=(n,g,c,u="g")=>[n,g,c,u];
const GK={v:1,id:"elite-gk-v6",name:"Protocollo Elite GK v6",gk:1,weeks:12,sem:1,
w:{wo:30,m:25,hb:20,sl:15,j:10,fo:0},
ex:{
f1:X("Attivazione","3’","Corsetta leggera + skip, passi laterali, rotazioni d’anca.","fifa 11+ warm up"),
f2:X("Plank frontale + laterale","2×30” / 2×20” per lato","Corpo in linea, glutei attivi, respira.","plank laterale tecnica"),
f3:X("Equilibrio monopodalico","2×30” per gamba","Appoggio su una gamba con passaggi di palla o perturbazioni. Ginocchio morbido, bacino fermo.","single leg balance exercise"),
f4:X("Squat monopodalico + salti laterali","2×6 per gamba / 2×6 per lato","Squat controllato; salti laterali (skater) con atterraggio morbido, ginocchio sopra il piede.","skater jump tecnica"),
f5:X("Uscita con la squadra","2-3’","Piccoli scatti progressivi e cambi di direzione.","fifa 11+ part 3 running"),
g1:X("Riscaldamento pre-gara","15’","Corsa leggera, mobilità, plank, salti laterali, riflessi.","futsal goalkeeper warm up"),
a0:X("Riscaldamento","8’","Mobilità anche 90/90 e toracica (open book) 4’; pull-apart con elastico 2×15; ponte glutei 2×12; serie di avvicinamento.","90 90 hip mobility open book"),
a1:X("Box Jump (o salto CMJ)","3×3","A muscoli freschi, massima intenzione, atterraggio silenzioso, box moderato. Stop se l’altezza cala.","box jump tecnica atterraggio",0,"90”"),
a2:X("Trap Bar Deadlift (alt. Goblet Squat pesante)","3×5","RIR 3, ultima serie RIR 2. Salita veloce, discesa 2”. Meno affaticante dello squat profondo, ottimo per la potenza d’anca.","trap bar deadlift tecnica",1,"2’30”"),
a3:X("Trazioni (zavorrate o assistite)","3×5-6","RIR 2, scapole attive, discesa 3”. Priorità dorsale e presa.","trazioni tecnica scapole",1),
a4:X("Face Pull al cavo","3×15","Rotazione esterna, fermo 2” a fine corsa. Deltoide posteriore e cuffia: correzione della cifosi.","face pull tecnica",1,"90”"),
a5:X("Rematore petto-appoggiato","3×8-10","Fermo 2” in contrazione, scapole indietro e in basso.","chest supported row tecnica",1),
a6:X("Copenhagen Plank","3×20” per lato","Adduttori: fondamentali per tuffi e scivolate del portiere.","copenhagen plank tutorial",0,"90”"),
a7:X("Nordic Hamstring","2×4 (prime 2 sett.: 1×4)","Prevenzione femorali. Progressione lenta per evitare DOMS prima del giovedì.","nordic hamstring tutorial",0,"90”"),
a8:X("Pallof Press","3×10 per lato","Stabilità anti-rotazionale del core nei tuffi.","pallof press tecnica",1,"45”"),
a9:X("Curl EZ (1×30)","1×30","Finisher bicipiti: peso circa 60% di quello delle 12 rip., RIR 2-3.","curl bilanciere EZ tecnica",1),
b0:X("Riscaldamento","6’","Pull-apart 2×15, rotazioni esterne con elastico 2×12, serie di avvicinamento.","band external rotation warm up"),
b1:X("Panca piana (bilanciere o manubri)","3×6-8","RIR 2, spinta stabile. Tieni i tuoi 80 kg solidi.","panca piana tecnica",1),
b2:X("Rematore al cavo basso, presa neutra","3×10","Fermo 2”. Mantiene il rapporto 2:1 trazione/spinta.","seated cable row tecnica",1,"2’"),
b3:X("Military Press manubri seduto","3×8-10","Core serrato, RIR 2.","military press manubri seduto",1),
b4:X("Band Pull-Apart o Face Pull","3×15","Scapole basse, collo lungo.","band pull apart tecnica",0,"90”"),
b5:X("Panca inclinata manubri","2×10-12","Petto alto e spalle, fermo 1” in basso.","incline dumbbell press tecnica",1,"90”"),
b6:X("Alzate laterali (1×30)","1×30","Niente slanci, fermo 1” in alto. Peso ~60% di quello delle 12 rip.","alzate laterali tecnica",1),
b7:X("Pushdown corda (1×30)","1×30","Fermo 2” in estensione.","pushdown corda tecnica",1),
b8:X("Hammer Curl","2×10-12","Avambracci e presa per i rilanci.","hammer curl tecnica",1,"60”"),
b9:X("Dead Bug","2×8 per lato","Zona lombare incollata a terra.","dead bug tutorial",0,"45”"),
b10:X("Stretching finale","3’","Pettorale alla porta, flessori d’anca, estensione toracica su foam roller.","stretching pettorale porta"),
bh1:X("Piegamenti con elastico sulla schiena","3×max (RIR 2)","Elastico 30-50 kg.","band push up"),
bh2:X("Rematore con elastico","3×12","Seduto o in piedi, fermo 2” a fine corsa.","band row"),
bh3:X("Military press con elastico","3×10","Elastico 20-30 kg.","band overhead press"),
bh4:X("Face pull con elastico","3×15","Elastico 10-20 kg, rotazione esterna.","band face pull"),
bh5:X("Alzate laterali, curl e pushdown con elastico","1×30 ciascuno","Carico leggero, tecnica 1×30: le ultime 3-4 rip. devono rallentare.","band lateral raise curl pushdown"),
bh6:X("Pallof press con elastico","2×10 per lato","Elastico 30 kg.","pallof press elastico"),
v1:X("Postura","2 giri","Pull-apart elastico 15; face pull elastico 15; rotazione esterna 12 per lato; chin tuck contro il muro 10×5”; wall angel 8.","chin tuck wall angel"),
v3:X("Mobilità","4’","90/90 anche 8 per lato; squat profondo mantenuto 1’; estensione toracica su foam roller 1’; adduttori in rana 1’.","90 90 hip mobility"),
v4:X("Core","2×10 / 2×8","Pallof con elastico 2×10 per lato; dead bug 2×8 per lato.","pallof press dead bug"),
v5:X("Reattività da portiere","5’","Palla al muro con rimbalzo irregolare, lanci e riprese a una mano, footwork a scaletta immaginaria.","goalkeeper reaction drills futsal"),
s1:X("Mobilità dinamica","5’","90/90, open book, oscillazioni gambe, squat con braccia in alto.","dynamic warm up mobility"),
s2:X("Potenza","3×3 / 2×3","CMJ 3×3 alla massima altezza, recupero completo; salti laterali (skater) 2×3 per lato. Se sei in palestra: trap bar jump leggero 3×3 al massimo della velocità. Pochi salti, tutti esplosivi.","countermovement jump tecnica"),
s3:X("Reattività da portiere","6’","Tuffi bassi tecnici 2×3 per lato a intensità media; prese a una mano su lanci ravvicinati 2×20”; palla al muro con rimbalzo irregolare 2×20”. Qualità, non fatica.","goalkeeper reaction drills"),
s4:X("Accelerazioni","4×10 m + 2×20 m","4 partenze da 10 m (anche laterali, come nelle uscite) e 2 allunghi da 20 m quasi al massimo. Recupero completo, 60-90” tra una e l’altra: devi finire ogni ripetizione veloce come la prima.","acceleration sprint drills football")},
sessions:{
team:{n:"Squadra",k:"team",s:"FIFA 11+ ridotto prima del campo (10’), poi allenamento di squadra.",pre:1,post:1,blocks:[{h:"FIFA 11+ ridotto · prima della squadra",it:[{e:"f1"},{e:"f2"},{e:"f3"},{e:"f4"},{e:"f5"}]}],note:"Arrivi fresco: nessuna palestra oggi. Nordic e Copenhagen sono già in Palestra A."},
match:{n:"Partita",k:"match",s:"Arrivi super performante. Dopo: latte al cioccolato.",post:1,blocks:[{h:"Pre-gara",it:[{e:"g1"}]}],note:"Se la partita è nel primo pomeriggio, puoi scambiare pranzo e cena: la carne rossa è più lenta da digerire."},
A:{n:"Palestra A",k:"A",s:"Potenza, forza, dorsali, prevenzione · 60’ · RIR 2-3",pre:1,post:1,alts:["U"],blocks:[{h:"Riscaldamento",it:[{e:"a0"}]},{h:"Lavoro",it:[{e:"a1"},{e:"a2"},{e:"a3",ss:"3A"},{e:"a4",ss:"3B"},{e:"a5",ss:"4A"},{e:"a6",ss:"4B"},{e:"a7"},{e:"a8"},{e:"a9"}]}],note:"Le lettere uguali (3A/3B) sono superset: esegui A, poi B, poi riposa. Se puoi venire solo di mercoledì: Trap Bar 2 serie RIR 3, niente Nordic, Box Jump 2×3."},
U:{n:"Seduta unica",k:"A",s:"Un solo giorno di palestra (martedì preferibile) · 60’",pre:1,post:1,blocks:[{h:"Riscaldamento",it:[{e:"a0"}]},{h:"Lavoro",it:[{e:"a1",d:"3×3"},{e:"a2",d:"3×5 (RIR 3)"},{e:"b1",d:"3×6-8",ss:"3A"},{e:"a3",d:"3×5-6",ss:"3B"},{e:"b3",d:"2×8-10",ss:"4A"},{e:"a4",d:"3×15",ss:"4B"},{e:"a6",d:"2×20” per lato",ss:"5"},{e:"a7",d:"2×4",ss:"5"},{e:"b6",d:"1×30",ss:"6"},{e:"a9",d:"1×30",ss:"6"},{e:"a8",d:"2×10 per lato"}]}],note:"Il resto del lavoro di spinta e trazione lo recuperi con B-Home il mercoledì."},
B:{n:"Palestra B",k:"B",s:"Upper: spinta, spalle, braccia, core · 55’ · gambe a riposo",pre:1,post:1,alts:["BH"],blocks:[{h:"Riscaldamento",it:[{e:"b0"}]},{h:"Lavoro",it:[{e:"b1",ss:"1A"},{e:"b2",ss:"1B"},{e:"b3",ss:"2A"},{e:"b4",ss:"2B"},{e:"b5"},{e:"b6"},{e:"b7"},{e:"b8"},{e:"b9"}]},{h:"Defaticamento",it:[{e:"b10"}]}],note:"Solo parte alta: gambe a riposo per giovedì."},
BH:{n:"B-Home",k:"B",s:"Con gli elastici a casa, se non vai in palestra · 30’",blocks:[{h:"Circuito elastici",it:[{e:"bh1"},{e:"bh2"},{e:"bh3"},{e:"bh4"},{e:"bh5"},{e:"bh6"}]}]},
R:{n:"Reset a casa",k:"reset",s:"Reset posturale, mobilità, reattività da portiere · 20’ · RPE max 5",blocks:[{h:"Postura",it:[{e:"v1"}]},{h:"Mobilità",it:[{e:"v3"}]},{h:"Core",it:[{e:"v4"}]},{h:"Reattività",it:[{e:"v5"}]}],note:"Recupero attivo: zero fatica residua."},
P:{n:"Primer pre-gara",k:"pre",s:"20’ · RPE max 6 · meglio 24-30 ore prima della partita: finisci elastico, non stanco",blocks:[{h:"Mobilità",it:[{e:"s1"}]},{h:"Potenza",it:[{e:"s2"}]},{h:"Velocità",it:[{e:"s4"}]},{h:"Reattività da portiere",it:[{e:"s3"}]}],note:"Il giorno prima della partita, se non c’è squadra. Pochi salti e scatti, tutti al massimo della velocità e con recupero completo: le revisioni sul priming indicano un beneficio su salto e sprint tra 6 e 48 ore dopo, con la finestra migliore il giorno prima (24-33 ore). L’effetto è individuale: l’obiettivo è sentirsi pronto, non allenarsi."}},
week:{0:"match",1:"team",2:"A",3:"B",4:"team",5:"R",6:"P"},
meals:{fix:{c:["Yogurt Greco 2% bianco 170 g + Fiocchi d’avena 40 g + Frutti rossi 50 g (o marmellata s/z 30 g) + Noci/Mandorle 10 g",355],s:["Frutto di stagione 150 g + 15 g Noci o Mandorle",160],pw:["60 g Pane integrale/segale + 60 g Fesa/Bresaola + 1 bicchiere di succo di amarena concentrato",280],n:["100 g Yogurt Greco o Fiocchi di latte",85],l:["300-400 ml di latte al cioccolato parzialmente scremato (o alternativa vegetale proteica al cacao)",245]},
day:{1:[["Pasta o Riso 100 g; Legumi 140 g; Verdura qb; "+OL,760],["Pane 80 g; Carne bianca 250 g; Verdura qb; "+OL,740]],2:[["Pasta o Riso 100 g; Pesce 200 g; Verdura qb; "+OL,830],["Pane 80 g; Uova 2 + 1 albume; Verdura 200 g; "+OL,620]],3:[["Pasta o Riso 100 g; Ricotta 150 g; Verdura 200 g; "+OL,830],["Pane 50 g; Carne bianca 250 g; Verdura 200 g; "+OL,660]],4:[["Pasta o Riso 100 g; Parmigiano 40 g; Verdura 200 g; "+OL,770],["Patate 200 g; Pesce 250 g; Verdura qb; "+OL,700]],5:[["Pasta o Riso 80 g; Legumi 140 g; Verdura qb; "+OL,690],["Pane 80 g; Mozzarella 150 g; Verdura 200 g; "+OL,840]],6:[["Pane 60 g; Pesce 250 g (es. salmone); Verdura qb; "+OL,760],["CENA LIBERA: buon senso, evita cibi industriali o troppo pesanti (entro ~800 kcal)",800]],0:[["Primo a scelta 80 g; Carne rossa 200 g; Verdura qb; "+OL,820],["Pane 60 g; Formaggio spalmabile light 80 g; Verdura 200 g; "+OL,530]]}},
shop:{fix:[q("Yogurt Greco 2%",270,LT),q("Fiocchi d’avena",40,P),q("Frutti rossi surgelati",50,V),q("Noci/Mandorle",25,P),q("Frutta di stagione",150,V)],pre:[q("Pane integrale/segale",60,P),q("Fesa/Bresaola",60,C),q("Succo di amarena concentrato",1,P,"bicchiere")],post:[q("Latte al cioccolato",350,LT,"ml")],
day:{1:[q("Pasta/Riso",100,P),q("Legumi (cotti o in barattolo)",140,P),q("Verdura di stagione",300,V),q("Carne bianca",250,C),q("Pane",80,P),q("Olio EVO",30,P),q("Frutta di stagione",300,V)],2:[q("Pasta/Riso",100,P),q("Pesce (azzurro/merluzzo)",200,C),q("Verdura di stagione",350,V),q("Pane",80,P),q("Uova",3,LT,"pz"),q("Olio EVO",30,P),q("Frutta di stagione",300,V)],3:[q("Pasta/Riso",100,P),q("Ricotta",150,LT),q("Verdura di stagione",400,V),q("Pane",50,P),q("Carne bianca",250,C),q("Olio EVO",30,P),q("Frutta di stagione",300,V)],4:[q("Pasta/Riso",100,P),q("Parmigiano",40,LT),q("Verdura di stagione",350,V),q("Patate",200,V),q("Pesce (azzurro/merluzzo)",250,C),q("Olio EVO",30,P),q("Frutta di stagione",300,V)],5:[q("Pasta/Riso",80,P),q("Legumi (cotti o in barattolo)",140,P),q("Verdura di stagione",350,V),q("Pane",80,P),q("Mozzarella",150,LT),q("Olio EVO",30,P),q("Frutta di stagione",300,V)],6:[q("Pane",60,P),q("Pesce (azzurro/merluzzo)",250,C),q("Verdura di stagione",150,V),q("Olio EVO",15,P),q("Frutta di stagione",150,V)],0:[q("Pasta/Riso",80,P),q("Carne rossa",200,C),q("Verdura di stagione",350,V),q("Pane",60,P),q("Formaggio spalmabile light",80,LT),q("Olio EVO",30,P),q("Frutta di stagione",300,V)]},
tips:"Frutta e verdura di stagione in cassetta o sacchetto; frutti rossi sempre surgelati; legumi secchi; pesce azzurro (sgombro, alici) o merluzzo al posto del salmone; yogurt e formaggi in formato famiglia o al discount."},
kcal:`<p>La scheda stima circa 2.200-2.700 kcal al giorno (più alte nei giorni con spuntino pre e latte post) e circa 150-165 g di proteine. Parti con la dieta così com’è per 2 settimane e correggi in base alla <b>media del peso dei 7 giorni</b>.</p>
<table class="tbl"><tr><th>Trend</th><th>Azione</th></tr><tr><td>−0,3/−0,5 kg a settimana, forza e salto stabili</td><td>Nessuna modifica</td></tr><tr><td>Meno di −0,2 kg a settimana per 2 settimane e vita invariata</td><td>Dial −150</td></tr><tr><td>Più di −0,7 kg a settimana, forza/CMJ in calo, sonno o umore peggiori</td><td>Dial +150</td></tr></table>
<table class="tbl" style="margin-top:14px"><tr><th>Dial</th><th>Cosa cambia</th><th>kcal</th></tr><tr><td><b>−150</b></td><td>Olio 15 → 10 g a pranzo e cena; pane a cena −20 g</td><td>≈ −145</td></tr><tr><td><b>−300</b></td><td>Come −150 + pasta/riso a pranzo −20 g + noci dello spuntino 15 → 5 g</td><td>≈ −275</td></tr><tr><td><b>+150</b></td><td>Pasta/riso a pranzo +20 g; pane a cena +20 g; noci colazione +5 g</td><td>≈ +155</td></tr><tr><td><b>+300</b></td><td>Come +150 + olio +5 g a pranzo e cena</td><td>≈ +245</td></tr></table>
<ul style="margin:12px 0 0;padding-left:18px;font-size:14px"><li>Non toccare: spuntino pre-allenamento, latte post, fonti proteiche dei pasti principali, verdure.</li><li>Taglia prima nei giorni di riposo (venerdì, sabato) e da olio e pane serale, non dai pasti attorno agli allenamenti.</li><li>Cena libera del sabato: tienila entro circa 800 kcal.</li><li>Creatina monoidrato (facoltativa): 3 g al giorno.</li></ul>`,
work:{n:"Micro-reset da scrivania",every:90,t:"Chin tuck 5×5”; pull-apart con elastico 10; pettorale alla porta 30” per lato; 5 estensioni toraciche sulla sedia.",tips:"Bordo superiore del monitor ad altezza occhi, tastiera vicina, gomiti a 90°. Alzati e cammina ogni ora."},
goals:[{id:"peso",n:"Peso",u:"kg",s:93,t:[89,90.5],dir:-1},{id:"vita",n:"Vita (ombelico)",u:"cm",s:100,t:[94,95],dir:-1,every:14},{id:"fianchi",n:"Fianchi",u:"cm",s:109,t:[105,107],dir:-1},{id:"spalle",n:"Spalle",u:"cm",s:115,t:[116,117],dir:1},{id:"petto",n:"Petto",u:"cm",s:101,t:[101,102],dir:0},{id:"bsx",n:"Bicipite sinistro",u:"cm",s:36.5,t:[37,37.5],dir:1},{id:"bdx",n:"Bicipite destro",u:"cm",s:37,t:[37.5,38],dir:1},{id:"coscia",n:"Coscia",u:"cm",s:63,t:[63,63],dir:0},{id:"polp",n:"Polpaccio",u:"cm",s:41,t:[41,41],dir:0}],
tests:{every:28,list:[{id:"cmj",n:"Salto CMJ",u:"cm",h:"con un’app tipo My Jump Lab"},{id:"tb5",n:"5RM Trap Bar (stima)",u:"kg"},{id:"traz",n:"Trazioni massime pulite",u:"rip"},{id:"occ",n:"Distanza occipite-muro",u:"cm",h:"in piedi: l’obiettivo è ridurla"}],note:"Fai anche le foto frontale, laterale e posteriore."},
prog:[["1","Carichi di avvicinamento, RIR 3. Nordic 1×4.","Impara la tecnica, registra i carichi."],["2","RIR 3 → 2 sulle ultime serie. Nordic 1×4.","Aumenta il carico solo se la velocità resta alta."],["3","RIR 2. Nordic 2×4.","Settimana più impegnativa."],["4","Scarico: −40% serie, RIR 4.","Riparti dalla 5ª settimana con carichi +2,5/5%."]],
info:[{h:"Regole per arrivare fresco",l:["Gambe pesanti solo il martedì. Mercoledì zero gambe. Nessun esercizio nuovo con forte eccentrica nelle 72 h prima della gara.","Velocità prima del carico: nelle alzate di forza e potenza fermati quando la velocità cala sensibilmente (circa 15-20%), non quando «fa male».","Semaforo del giorno: Verde = scheda piena. Giallo (sonno sotto 6 h o DOMS 4/10 o più) = una serie in meno per esercizio e RIR +1. Rosso = solo mobilità e camminata.","Settimane con coppa + campionato: volume −30/−40% (togli l’ultima serie di ogni esercizio), mantieni l’intensità.","Scarico ogni 4ª settimana: −40% serie, RIR 4, stesso calendario.","Sonno 7,5-9 h: è il tuo miglior integratore.","Se un dolore articolare dura più di 48 h (spalla, ginocchio, adduttori): fermati su quell’esercizio e fallo vedere a un fisioterapista."]},
{h:"Tecnica «1 serie da 30»",l:["Solo su isolamenti a basso costo neurale (curl, pushdown, alzate laterali). Mai su Trap Bar, trazioni, panca o salti.","Non dimezzare alla lettera: se con 12 rip. usi 20 kg, per 30 rip. serve circa il 60-65% (12-13 kg). Le ultime 3-4 rip. devono rallentare (RIR 2-3).","Una serie da 30 non equivale a 3 serie da 12: è un compromesso per stare nei 60’. Se hai tempo, 2×20 è meglio."]},
{h:"Postura da programmatore",l:["Micro-reset ogni 90’ seduto (2’): chin tuck 5×5”; pull-apart con elastico 10; pettorale alla porta 30” per lato; 5 estensioni toraciche sulla sedia.","Postazione: bordo del monitor ad altezza occhi, tastiera vicina, gomiti a 90°; alzati e cammina ogni ora.","Quotidiano (5’): chin tuck contro il muro 2×10 con tenuta 5”; dead bug o respirazione diaframmatica 2’.","Test: distanza occipite-muro ogni 4 settimane; l’obiettivo è ridurla."]},
{h:"Controllo",l:["Ogni mattina: peso a digiuno dopo il bagno; conta la media settimanale.","Ogni 2 settimane: vita all’ombelico, stesso punto, a fine espirazione.","Ogni 4 settimane: CMJ, stima 5RM Trap Bar, trazioni massime pulite, distanza occipite-muro, foto.","Obiettivo: forza e salto stabili o in crescita mentre peso e vita scendono. Se forza e salto calano, aumenta le kcal prima di toccare il volume."]},
{h:"Realismo",l:["Il miglior portiere si costruisce soprattutto in campo: tecnica, lettura, reattività. La palestra dà potenza, robustezza e prevenzione degli infortuni.","Vincoli: max 2 sedute in palestra (la seconda facoltativa), 60 minuti al massimo, elastici 10-50 kg a casa, dieta invariata (cambiano solo le kcal, se servono).","Questo protocollo non sostituisce il parere di un medico o di un fisioterapista."]}],
habits:[{id:"h1",n:"Bere 2 litri d’acqua",i:"💧"},{id:"hp",n:"Postura 5’: chin tuck al muro + dead bug",i:"🧍"},{id:"h2",n:"10 minuti di lettura",i:"📖"},{id:"h4",n:"Niente schermi 30’ prima di dormire",i:"🌙"},{id:"h5",n:"Pratica stoica del giorno",i:"🏛️"}],
focus:null,reward:null};
/* Piano base: per chi non ha ancora caricato il proprio piano (es. obiettivo studio). */
const BASE={v:1,id:"base",name:"Piano base: studio e abitudini",gk:0,weeks:0,sem:0,
w:{wo:20,m:15,hb:20,sl:15,j:10,fo:35},ex:{},sessions:{},week:{},meals:null,shop:null,kcal:"",work:null,goals:[{id:"peso",n:"Peso",u:"kg",dir:0}],tests:null,prog:null,info:[],
habits:[{id:"h1",n:"Bere 2 litri d’acqua",i:"💧"},{id:"h3",n:"Camminata o movimento 20’",i:"🚶"},{id:"h2",n:"10 minuti di lettura",i:"📖"},{id:"h4",n:"Niente schermi 30’ prima di dormire",i:"🌙"},{id:"h5",n:"Pratica stoica del giorno",i:"🏛️"}],
focus:{n:"Studio",ic:"📚",goal:180,len:[25,50]},reward:{n:"Cioccolatino",ic:"🍫",min:70}};
/* Sport di squadra (non portiere): stesso calendario di GK, senza esercizi e numeri da portiere. */
const SQ=(()=>{const p=clone(GK),E=p.ex,S=p.sessions;Object.assign(p,{id:"sport-sq-v1",name:"Sport di squadra: palestra attorno ad allenamenti e partite",meals:null,shop:null,kcal:"",work:null,
 goals:[{id:"peso",n:"Peso",u:"kg",dir:0},{id:"vita",n:"Vita (ombelico)",u:"cm",dir:0,every:14}],
 habits:[{id:"h1",n:"Bere 2 litri d’acqua",i:"💧"},{id:"h2",n:"10 minuti di lettura",i:"📖"},{id:"h4",n:"Niente schermi 30’ prima di dormire",i:"🌙"},{id:"h5",n:"Pratica stoica del giorno",i:"🏛️"}]});
 E.g1=X("Riscaldamento pre-gara","15’","Corsa leggera, mobilità, plank, salti laterali, scatti brevi.","pre match warm up team sport");
 E.a6=X("Copenhagen Plank","3×20” per lato","Adduttori: fondamentali nei cambi di direzione e nei contrasti.","copenhagen plank tutorial",0,"90”");
 E.a7=X("Nordic Hamstring","2×4 (prime 2 sett.: 1×4)","Prevenzione femorali. Progressione lenta per evitare indolenzimenti prima della partita.","nordic hamstring tutorial",0,"90”");
 E.b1=X("Panca piana (bilanciere o manubri)","3×6-8","RIR 2, spinta stabile e controllata.","panca piana tecnica",1);
 E.b8=X("Hammer Curl","2×10-12","Avambracci e presa.","hammer curl tecnica",1,"60”");
 E.v5=X("Reattività","5’","Palla al muro con rimbalzo irregolare, partenze su segnale, footwork a scaletta immaginaria.","reaction drills team sport");
 E.s3=X("Reattività","6’","Partenze su segnale 2×3, cambi di direzione 5 m 2×3 per lato, palla al muro con rimbalzo irregolare 2×20”. Qualità, non fatica.","reaction agility drills");
 S.team.note="Arrivi fresco: nessuna palestra oggi. Nordic e Copenhagen sono già in Palestra A.";
 S.A.note="Le lettere uguali (3A/3B) sono superset: esegui A, poi B, poi riposa. Settimana piena di impegni: Trap Bar 2 serie RIR 3, niente Nordic, Box Jump 2×3.";
 S.U.s="Un solo giorno di palestra · 60’";S.U.note="Il resto del lavoro di spinta e trazione lo recuperi con B-Home in un altro giorno libero.";
 S.B.note="Solo parte alta: gambe a riposo per l’allenamento successivo.";
 S.R.s="Reset posturale, mobilità, reattività · 20’ · RPE max 5";
 S.P.blocks=S.P.blocks.map(b=>b.h=="Reattività da portiere"?{...b,h:"Reattività"}:b);
 p.info=p.info.filter(x=>x.h!="Postura da programmatore").map(x=>x.h=="Realismo"?{h:"Realismo",l:["Il miglior atleta si costruisce soprattutto in campo: tecnica, lettura, condizione. La palestra dà potenza, robustezza e prevenzione degli infortuni.","Max 2 sedute in palestra (la seconda facoltativa), 60 minuti al massimo.","Questo protocollo non sostituisce il parere di un medico o di un fisioterapista."]}:x.h=="Regole per arrivare fresco"?{...x,l:x.l.map(s=>s.replace("Gambe pesanti solo il martedì. Mercoledì zero gambe. ","Gambe pesanti lontano dalla partita, mai il giorno prima. ").replace(" (spalla, ginocchio, adduttori)",""))}:x.h=="Controllo"?{...x,l:x.l.map(s=>s.replace(", distanza occipite-muro",""))}:x);
 p.tests={...p.tests,list:p.tests.list.filter(t=>t.id!="occ")};return p})();
/* Forma e forza: linee guida OMS 2020 per gli adulti (150-300' di attività aerobica moderata a settimana + forza almeno 2 giorni).
   Fonte: https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/ */
const FIT={v:1,id:"fit-oms-v1",name:"Forma e forza (linee guida OMS)",gk:0,weeks:0,sem:0,oms:1,
w:{wo:35,m:20,hb:20,sl:15,j:10,fo:0},
ex:{
fa0:X("Riscaldamento","5’","Camminata veloce o bici 2’, cerchi con le braccia, rotazioni d’anca, 1 serie leggera del primo esercizio.","full body warm up"),
fa1:X("Goblet squat","3×8-12","Manubrio al petto, scendi controllato, talloni a terra. Fermati 2-3 ripetizioni prima del cedimento.","goblet squat tecnica",1,"90”"),
fa2:X("Piegamenti","3×6-12","Sulle ginocchia o con le mani su un rialzo se servono. Corpo in linea.","piegamenti tecnica principianti",0,"90”"),
fa3:X("Rematore con manubrio","3×10 per lato","Mano e ginocchio sulla panca, tira il gomito verso il fianco.","rematore manubrio tecnica",1,"60”"),
fa4:X("Stacco rumeno con manubri","3×8-10","Schiena neutra, spingi il bacino indietro, senti i femorali.","stacco rumeno manubri tecnica",1,"90”"),
fa5:X("Plank","3×20-40”","Glutei attivi, respira.","plank tecnica",0,"45”"),
fb1:X("Affondi indietro","3×8 per gamba","Passo lungo, ginocchio sopra il piede. A corpo libero o con manubri.","affondi indietro tecnica",1,"90”"),
fb2:X("Lento con manubri","3×8-10","Seduto o in piedi, core serrato.","lento manubri tecnica",1,"90”"),
fb3:X("Lat machine (a casa: rematore con elastico)","3×8-12","Scapole in basso, tira verso il petto.","lat machine tecnica",1,"90”"),
fb4:X("Ponte glutei o hip thrust","3×10-12","Fermo 1” in alto.","hip thrust tecnica",1,"60”"),
fb5:X("Plank laterale","2×20-30” per lato","Fianchi alti, corpo in linea.","plank laterale tecnica",0,"45”"),
fc1:X("Cardio moderato","30-40’","Camminata veloce, bici, ellittica, nuoto o corsa leggera. Intensità: riesci a parlare ma non a cantare.","talk test exercise intensity"),
fc2:X("Allungamento","5’","Polpacci, flessori d’anca, pettorali, schiena.","stretching dopo camminata")},
sessions:{
F1:{n:"Forza 1",k:"gym",dur:45,s:"Tutto il corpo · 45’ · fermati 2-3 ripetizioni prima del cedimento",pre:1,post:1,blocks:[{h:"Riscaldamento",it:[{e:"fa0"}]},{h:"Lavoro",it:[{e:"fa1"},{e:"fa2"},{e:"fa3"},{e:"fa4"},{e:"fa5"}]}],note:"Aumenta il carico quando fai tutte le ripetizioni con 2-3 ancora in canna."},
F2:{n:"Forza 2",k:"gym",dur:45,s:"Tutto il corpo · 45’ · fermati 2-3 ripetizioni prima del cedimento",pre:1,post:1,blocks:[{h:"Riscaldamento",it:[{e:"fa0"}]},{h:"Lavoro",it:[{e:"fb1"},{e:"fb2"},{e:"fb3"},{e:"fb4"},{e:"fb5"}]}],note:"Le linee guida OMS chiedono esercizi di forza per i grandi gruppi muscolari almeno 2 giorni a settimana."},
C1:{n:"Cardio",k:"cardio",dur:35,aer:1,s:"30-40’ a intensità moderata: riesci a parlare ma non a cantare",blocks:[{h:"Cardio",it:[{e:"fc1"}]},{h:"Fine",it:[{e:"fc2"}]}],note:"Conta per i minuti di attività aerobica della settimana."}},
week:{1:"F1",2:"C1",4:"F2",5:"C1"},
meals:null,shop:null,kcal:"",work:null,goals:[{id:"peso",n:"Peso",u:"kg",dir:0},{id:"vita",n:"Vita (ombelico)",u:"cm",dir:0,every:14}],tests:null,prog:null,
info:[{h:"Quanto muoversi",l:["OMS 2020, adulti: 150-300 minuti a settimana di attività aerobica moderata (o 75-150 intensa) e forza per i grandi gruppi muscolari almeno 2 giorni a settimana.","Moderata vuol dire che riesci a parlare ma non a cantare (talk test dei CDC).","La camminata a passo svelto conta: per questo è anche tra le abitudini."]},{h:"Progressione",l:["Prime 2 settimane: 2 serie per esercizio, impara la tecnica.","Poi 3 serie. Quando completi tutte le ripetizioni con margine, aumenta di poco il carico.","Se un dolore articolare dura più di 48 ore, fermati su quell’esercizio e chiedi a un professionista."]}],
habits:[{id:"h1",n:"Bere 2 litri d’acqua",i:"💧"},{id:"hw",n:"Camminata a passo svelto 20’",i:"🚶",mn:20},{id:"h2",n:"10 minuti di lettura",i:"📖"},{id:"h4",n:"Niente schermi 30’ prima di dormire",i:"🌙"}],
focus:null,reward:null};
/* Ripartenza: sedute brevi per chi è fermo da tempo. Anche pochi minuti contano (OMS 2020: ogni attività è meglio di nessuna). */
const RIP={v:1,id:"rip-v1",name:"Ripartenza: pochi minuti, tutti i giorni che puoi",gk:0,weeks:0,sem:0,oms:1,
w:{wo:35,m:20,hb:25,sl:15,j:5,fo:0},
ex:{
ra1:X("Alzarsi dalla sedia","2×8","Braccia incrociate al petto, alzati e siediti piano. Se serve, aiutati con le mani.","sit to stand exercise"),
ra2:X("Piegamenti al muro","2×8","Mani al muro all’altezza delle spalle, corpo in linea.","wall push up"),
ra3:X("Ponte glutei","2×10","Sdraiato, piedi a terra, solleva il bacino e fermati 1”.","glute bridge principianti"),
ra4:X("Marcia sul posto","2’","Ginocchia alte quanto ti viene comodo, braccia che accompagnano.","marching in place exercise"),
ra5:X("Respirazione e mobilità","2’","5 respiri lenti, cerchi con le spalle, rotazioni del busto da seduto.","gentle mobility routine"),
rw1:X("Camminata","10-20’","Passo che ti permette di parlare. Parti da 10’ e aggiungi 5’ a settimana se ti senti bene.","brisk walking tips")},
sessions:{
M1:{n:"Muoversi 10’",k:"home",dur:12,s:"10-12’ a casa · 1 giro (dalla 3ª settimana 2 giri)",blocks:[{h:"Circuito",it:[{e:"ra5"},{e:"ra1"},{e:"ra2"},{e:"ra3"},{e:"ra4"}]}],note:"Deve restare facile: alla fine devi sentirti meglio di prima."},
W1:{n:"Camminata",k:"cardio",dur:15,aer:1,s:"10-20’ a passo comodo ma deciso",blocks:[{h:"Camminata",it:[{e:"rw1"}]}],note:"Conta per i minuti di attività della settimana."}},
week:{1:"M1",2:"W1",4:"M1",6:"W1"},
meals:null,shop:null,kcal:"",work:null,goals:[{id:"peso",n:"Peso",u:"kg",dir:0}],tests:null,prog:null,
info:[{h:"Come funziona",l:["Sedute da 10-15 minuti. Anche poco movimento è meglio di nessuno: lo dicono le linee guida OMS 2020.","Ogni 2 settimane, se va tutto bene, aggiungi un giro al circuito o 5’ alla camminata.","Dopo 6-8 settimane puoi passare al piano «Forma e forza» dalle Impostazioni.","Se hai una condizione medica o dubbi, parlane prima con il tuo medico."]}],
habits:[{id:"h1",n:"Bere 2 litri d’acqua",i:"💧"},{id:"hw",n:"Camminata 10’",i:"🚶",mn:10},{id:"h3",n:"Alzarsi e muoversi ogni ora",i:"🧍"},{id:"h4",n:"Niente schermi 30’ prima di dormire",i:"🌙"}],
focus:null,reward:null};
/* Portiere ipertrofia: 5 sedute da 30’ divise (spinta, tirata, gambe+core), in palestra o a casa senza attrezzi.
   Ogni gruppo: 1 esercizio di isolamento + 2 multiarticolari condivisi con un altro gruppo della stessa seduta.
   Volume: ~12 serie dure a settimana per gruppo di parte alta (12-20 indicate per l’ipertrofia: https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877/).
   Superset per stare nei 30’ (tempo circa dimezzato a parità di volume: https://pubmed.ncbi.nlm.nih.gov/34125411/).
   Cedimento solo sulla parte alta; gambe a 2 ripetizioni dal cedimento (vantaggio del cedimento minimo: https://pubmed.ncbi.nlm.nih.gov/36334240/). */
const GK5=(()=>{const p=clone(GK),XL=(lt,...a)=>({...X(...a),lt});const U="2×6-10 · cedimento sull’ultima serie",I="2×10-15 · cedimento sull’ultima serie",LG="2×8-10 · fermati 2 ripetizioni prima del cedimento";
 Object.assign(p,{id:"gk-ipertrofia-v1",name:"Portiere: ipertrofia 5×30’ (casa o palestra)",gk:0,weeks:0,sem:0,prog:null,work:null,split:["G","S1","T1","S2","T2"]});
 Object.assign(p.ex,{
 wu:X("Riscaldamento","4’","Corsa sul posto 1’, cerchi con le braccia, rotazioni d’anca e di spalle, 1 serie leggera del primo esercizio.","upper body warm up"),
 cd:X("Defaticamento","3’","Allunga pettorali, dorsali, flessori d’anca e polpacci, 20-30” ciascuno. Respira lento.","post workout stretching"),
 qS:XL("qM","Portiere · spaccata","6’","Mobilità adduttori 1’, poi 3×4 spaccate laterali controllate per lato dalla posizione d’attesa, rialzo veloce.","futsal goalkeeper split save drill"),
 qT:XL("qM","Portiere · tuffo","6’","3×3 tuffi bassi tecnici per lato su superficie morbida (a casa: materasso o tappeto), rialzo e passo di recupero.","goalkeeper low dive technique"),
 qC:XL("qM","Portiere · croce","6’","3×4 chiusure a croce per lato: passo, apertura, braccio e gamba a coprire, rialzo in posizione.","futsal goalkeeper cross block"),
 qR:X("Portiere · reattività","6’","Palla al muro con rimbalzo irregolare 3×30”, partenze su segnale 3×3. A casa: pallina da tennis al muro.","goalkeeper reaction drills"),
 qM:X("Portiere · solo mani","6’","Prese veloci a muro 3×30”, una mano e due mani. Gambe ferme.","goalkeeper hand speed drill"),
 // spinta · palestra
 p1:X("Panca inclinata manubri","2×6-10","Petto e spalle. Scapole addotte, gomiti a 45°.","panca inclinata manubri tecnica",1,"90”"),
 p2:X("Dip alle parallele (o assistiti)","2×6-10","Petto e tricipiti. Busto leggermente in avanti.","dip parallele tecnica",1,"90”"),
 p3:X("Lento manubri seduto","2×6-10","Spalle e tricipiti. Core serrato.","lento manubri seduto tecnica",1,"90”"),
 p4:X("Croci ai cavi","2×10-15","Isolamento petto.","croci ai cavi tecnica",1,"60”"),
 p5:X("Alzate laterali","2×10-15","Isolamento spalle. Lente in discesa.","alzate laterali tecnica",1,"60”"),
 p6:X("Estensioni tricipiti al cavo","2×10-15","Isolamento tricipiti.","pushdown tricipiti tecnica",1,"60”"),
 p7:X("Panca piana manubri","2×6-10","Petto e tricipiti.","panca piana manubri tecnica",1,"90”"),
 p8:X("Spinte inclinate alla macchina","2×6-10","Petto e spalle.","chest press inclinata",1,"90”"),
 p9:X("Arnold press","2×6-10","Spalle e tricipiti.","arnold press tecnica",1,"90”"),
 pA:X("Croci ai cavi bassi","2×10-15","Isolamento petto alto.","low cable fly",1,"60”"),
 pB:X("Alzate laterali al cavo","2×10-15","Isolamento spalle.","cable lateral raise",1,"60”"),
 pC:X("French press manubrio","2×10-15","Isolamento tricipiti.","french press manubrio",1,"60”"),
 // spinta · casa
 h1:X("Piegamenti con piedi su una sedia","2×max","Petto alto e spalle. Corpo in linea.","decline push up"),
 h2:X("Dip tra due sedie","2×max","Petto e tricipiti. Sedie stabili, contro il muro.","chair dips"),
 h3:X("Pike push-up","2×max","Spalle e tricipiti. Bacino alto, testa verso il pavimento.","pike push up"),
 h4:X("Croci a terra con due bottiglie","2×12-20","Isolamento petto. Bottiglie da 1,5 L, discesa lenta.","floor fly water bottles"),
 h5:X("Alzate laterali con bottiglie o zaino","2×12-20","Isolamento spalle.","lateral raise water bottles"),
 h6:X("Estensioni tricipiti con una bottiglia","2×12-20","Isolamento tricipiti, da dietro la testa.","overhead triceps extension bottle"),
 h7:X("Piegamenti lenti (3” in discesa)","2×max","Petto e tricipiti.","slow tempo push up"),
 h8:X("Piegamenti presa stretta","2×max","Petto e tricipiti, gomiti vicini.","diamond push up"),
 h9:X("Pike push-up con piedi su sedia","2×max","Spalle e tricipiti.","elevated pike push up"),
 // tirata · palestra
 t1:X("Lat machine presa supina","2×6-10","Dorso e bicipiti.","lat machine presa supina",1,"90”"),
 t2:X("Rematore manubrio","2×6-10 per lato","Dorso e bicipiti.","rematore manubrio tecnica",1,"90”"),
 t3:X("Pullover al cavo","2×10-15","Isolamento dorso, braccia quasi tese.","cable pullover",1,"60”"),
 t4:X("Curl manubri","2×10-15","Isolamento bicipiti.","curl manubri tecnica",1,"60”"),
 t5:X("Rematore al cavo basso presa supina","2×6-10","Dorso e bicipiti.","seated cable row underhand",1,"90”"),
 t6:X("Trazioni presa supina (o assistite)","2×max","Dorso e bicipiti.","chin up tecnica",1,"90”"),
 t7:X("Lat pulldown a braccia tese","2×10-15","Isolamento dorso.","straight arm pulldown",1,"60”"),
 t8:X("Curl a martello","2×10-15","Bicipiti e avambracci: utile per la presa.","hammer curl tecnica",1,"60”"),
 // tirata · casa
 k1:X("Rematore inverso sotto un tavolo, presa supina","2×max","Dorso e bicipiti. Solo con un tavolo robusto e stabile.","inverted row under table"),
 k2:X("Rematore con la cassa d’acqua","2×10-15","Dorso e bicipiti. Cassa da 6 bottiglie, schiena neutra.","bent over row household items"),
 k3:X("Pullover a terra con la cassa o lo zaino","2×12-20","Isolamento dorso.","floor pullover"),
 k4:X("Curl con lo zaino","2×12-20","Isolamento bicipiti. Zaino con bottiglie.","backpack bicep curl"),
 k5:X("Rematore a un braccio con lo zaino","2×10-15 per lato","Dorso e bicipiti.","backpack one arm row"),
 k6:X("Rematore con asciugamano alla porta","2×max","Dorso e bicipiti. Porta chiusa, lato cardini, asciugamano robusto.","door towel row"),
 k7:X("Y-T-W a terra","2×8 per lettera","Isolamento dorso alto.","prone ytw"),
 k8:X("Curl a martello con bottiglie","2×12-20","Bicipiti e avambracci.","hammer curl water bottles"),
 // gambe + core
 l1:XL("l1l","Goblet squat","2×8-10","Gambe e core. Fermati 2 ripetizioni prima del cedimento.","goblet squat tecnica",1,"90”"),
 l2:XL("l2l","Stacco rumeno manubri","2×8-10","Femorali, glutei e core. Schiena neutra.","stacco rumeno manubri",1,"90”"),
 l3:XL("l3l","Leg curl","2×10-12","Isolamento femorali.","leg curl tecnica",1,"60”"),
 l4:X("Dead bug","2×8 per lato","Isolamento core, zona lombare a terra.","dead bug exercise",0,"45”"),
 c1:XL("l1l","Squat con la cassa d’acqua al petto","2×10-15","Gambe e core. Fermati 2 ripetizioni prima del cedimento.","goblet squat household"),
 c2:XL("l2l","Stacco rumeno con la cassa","2×10-15","Femorali, glutei e core.","romanian deadlift household"),
 c3:XL("l3l","Leg curl con asciugamano a terra","2×8-12","Isolamento femorali: talloni sull’asciugamano, bacino alto, scivola avanti e indietro.","slider leg curl towel"),
 l1l:X("Squat isometrico al muro","2×30”","Versione leggera: gambe stanche oggi.","wall sit"),
 l2l:X("Ponte glutei","2×12","Versione leggera: gambe stanche oggi.","glute bridge"),
 l3l:X("Mobilità anche e polpacci","3’","Versione leggera: gambe stanche oggi.","hip mobility routine")});
 const ses=(n,s,grp,q,pairs,x)=>({n,k:"gym",dur:30,grp,s,...(x||{}),blocks:[{h:"Riscaldamento",it:[{e:"wu"}]},{h:"Portiere",it:[{e:q}]},{h:"Forza · superset",it:pairs.flatMap((pr,i)=>pr.map((e,j)=>({e,ss:(i+1)+"ABC"[j]})))},{h:"Defaticamento",it:[{e:"cd"}]}]});
 const H=(o,n)=>({...o,n:o.n+" · casa",k:"home"});
 Object.assign(p.sessions,{
 S1:ses("Spinta 1","30’ · petto, spalle, tricipiti","push","qS",[["p1","p6"],["p2","p5"],["p3","p4"]],{alts:["S1c"],note:"Ogni gruppo: 1 isolamento + 2 esercizi condivisi. Superset: fai A, poi B, poi riposa."}),
 T1:ses("Tirata 1","30’ · dorso, bicipiti","pull","qT",[["t1","t4"],["t2","t3"]],{alts:["T1c"]}),
 S2:ses("Spinta 2","30’ · petto, spalle, tricipiti","push","qC",[["p7","pB"],["p8","pC"],["p9","pA"]],{alts:["S2c"]}),
 T2:ses("Tirata 2","30’ · dorso, bicipiti, presa","pull","qR",[["t5","t8"],["t6","t7"]],{alts:["T2c"]}),
 G:ses("Gambe + core","30’ · sempre 2 ripetizioni prima del cedimento","legs","qM",[["l1","l4"],["l2","l3"]],{alts:["Gc"],note:"Le gambe lavorano già in campo: qui niente cedimento. Se sono stanche, tocca «Gambe stanche» e passi alla versione leggera."})});
 const sc=(id,q,pairs)=>({...H(p.sessions[id]),blocks:[{h:"Riscaldamento",it:[{e:"wu"}]},{h:"Portiere",it:[{e:q}]},{h:"Forza · superset",it:pairs.flatMap((pr,i)=>pr.map((e,j)=>({e,ss:(i+1)+"ABC"[j]})))},{h:"Defaticamento",it:[{e:"cd"}]}],alts:undefined});
 Object.assign(p.sessions,{S1c:sc("S1","qS",[["h1","h6"],["h2","h5"],["h3","h4"]]),T1c:sc("T1","qT",[["k1","k4"],["k2","k3"]]),S2c:sc("S2","qC",[["h7","h5"],["h8","h6"],["h9","h4"]]),T2c:sc("T2","qR",[["k5","k8"],["k6","k7"]]),Gc:sc("G","qM",[["c1","l4"],["c2","c3"]])});
 ["A","U","B","BH"].forEach(k=>delete p.sessions[k]);p.week={};
 p.info=[{h:"Come funziona",l:["5 sedute da 30’: Spinta 1 e 2, Tirata 1 e 2, Gambe + core. Ognuna in versione palestra o casa (scegli dalla seduta).","Ogni gruppo muscolare fa 3 esercizi: 1 di isolamento e 2 condivisi con un altro gruppo. Petto, spalle, tricipiti, dorso e bicipiti lavorano 2 volte a settimana.","Superset: esercizio A, poi B, poi riposo 60-90”. Così stai nei 30’.","Parte alta: cedimento sull’ultima serie. Gambe: sempre 2 ripetizioni prima, perché lavorano già in campo.","L’app sposta le sedute da sola attorno a squadra e partita. Se una settimana cambia, segnalo in Allenamento → «Questa settimana»."]},{h:"Quando le sedute si spostano",l:["Gambe: solo in un giorno libero, mai accanto alla partita, il più lontano possibile.","Parte alta: giorni liberi, altrimenti insieme al recupero dopo la partita o all’allenamento di squadra.","Mai lo stesso gruppo due giorni di fila. Il giorno prima della partita c’è il primer."]}];
 // alimentazione: piano della nutrizionista, alimenti per categoria, opzioni da dispensa per chi è fuori sede
 const OL2="Olio EVO 15 g; Frutta di stagione 150 g";
 p.meals={fix:{c:["Yogurt greco 2% 170 g (o yogurt intero bianco 250 g, o kefir 200 g) + Fiocchi d’avena 40 g (o 4 fette biscottate integrali, pane integrale 50 g, cereali integrali 40 g, 6 biscotti secchi) + Marmellata s/z 30 g (o frutta 200 g, spremuta 150 ml) + Frutta a guscio o crema 100% 10 g · Alternative: pancake (2 albumi, 2 cucchiai farina d’avena, lievito, 10 g crema 100%, 50 g frutti rossi) oppure salata (80 g pane di segale + 80 g ricotta o 1 uovo o 60 g affettato magro + frutto 150 g)",0],
  s:["A scelta: yogurt intero s/z o yogurt greco · frutto 150 g + 10 g frutta a guscio · frutta a guscio 20 g · cioccolato fondente 70% 20 g · olive verdi dissalate. Una volta a settimana: barretta ai cereali o crackers integrali",0],
  pw:["60 g pane + 60 g affettato magro (bresaola o fesa) oppure 40 g formaggio spalmabile",0]},
 day:{1:[["Riso basmati 80 g; Legumi 140 g (anche in scatola, sciacquati); Insalata qb; "+OL2,0],["Pane 80 g; Carne bianca 250 g; Verdura qb; "+OL2,0]],
  2:[["Pasta o riso 100 g; Pesce magro o crostacei 200 g (anche in scatola: tonno al naturale o sgombro, sgocciolati); Rucola qb; "+OL2,0],["Pane 80 g; Uova 2 + 1 albume; Spinaci 200 g; "+OL2,0]],
  3:[["Pasta, riso o pane 100 g; Latticino fresco 150 g (es. ricotta); Spinaci 200 g; "+OL2,0],["Pane 50 g; Carne bianca 250 g (es. hamburger di tacchino); Scarola 200 g; "+OL2,0]],
  4:[["Pasta o riso 60 g; Parmigiano 40 g; Broccoletti 200 g; "+OL2,0],["Patate 200 g; Pesce magro 250 g; Rucola qb; "+OL2,0]],
  5:[["Pasta o riso 80 g; Legumi 140 g (anche in scatola, sciacquati); Insalata mista qb; "+OL2,0],["Pane 80 g; Latticino fresco 150 g (es. mozzarella); Broccoli 200 g; "+OL2,0]],
  6:[["Pane 60 g; Pesce grasso 250 g (salmone, sgombro, sardine; anche in scatola); Insalata mista qb; "+OL2,0],["Cena libera",0]],
  0:[["Primo a scelta 80 g; Secondo a scelta 200 g; Insalata mista qb; "+OL2,0],["Pane 60 g; Verdure 200 g; Formaggio spalmabile light 80 g; "+OL2,0]]}};
 // calorie: pasti uguali al piano GK → stesso valore; pasti cambiati ricalcolati da tabelle INRAN/CREA (kcal/100 g: pasta 353, riso basmati ~359, noci 689, pane tipo 0 275, bresaola 151)
 const GD=GK.meals.day;Object.keys(p.meals.day).forEach(d=>p.meals.day[d].forEach((m,i)=>{m[1]=GD[d][i][1]}));p.meals.day[1][0][1]=694;p.meals.day[4][0][1]=629;
 p.meals.fix.c[1]=355;p.meals.fix.s[1]=126;p.meals.fix.pw[1]=256;
 p.shop=clone(GK.shop);p.shop.fix=[q("Yogurt greco 2%",170,LT),q("Fiocchi d’avena",40,P),q("Marmellata senza zuccheri",30,P),q("Frutta a guscio",10,P),q("Frutta di stagione",150,V)];p.shop.pre=[q("Pane",60,P),q("Bresaola o fesa di tacchino",60,C)];p.shop.post=[];
 p.shop.day[1][0]=q("Riso basmati",80,P);p.shop.day[4][0]=q("Pasta/Riso",60,P);p.shop.day[0][1]=q("Secondo a scelta",200,C);p.shop.day[6][1]=q("Pesce grasso (anche in scatola)",250,C);
 p.shop.tips="Fuori sede: da dispensa legumi in scatola o in vetro (sciacquali), tonno al naturale, sgombro e sardine, latte UHT, riso, pasta, avena, frutta a guscio. Scatolette in un posto fresco e asciutto, mai ammaccate sulla piega. Pesce in scatola: già cotto e sgocciolato, quindi i grammi non valgono come quelli a crudo: guarda le proteine in etichetta.";
 p.kcal="<p>È il piano della tua nutrizionista con gli alimenti per categoria (carne bianca, pesce magro, pesce grasso, legumi, latticino fresco) e le opzioni da dispensa. Quantità a crudo e al netto degli scarti. Calorie stimate da tabelle INRAN/CREA; per «secondo a scelta» e «cena libera» sono una stima con carne rossa e un pasto medio. Il piano era valido fino al 1 agosto 2026: fallo ricontrollare, soprattutto ora che l’obiettivo è l’ipertrofia.</p>";
 p.habits=[{id:"h1",n:"Bere 1,5-2 litri d’acqua",i:"💧"},{id:"h2",n:"10 minuti di lettura",i:"📖"},{id:"h4",n:"Niente schermi 30’ prima di dormire",i:"🌙"},{id:"h5",n:"Pratica stoica del giorno",i:"🏛️"}];
 return p})();
const TPL={gk:GK,base:BASE,sq:SQ,fit:FIT,rip:RIP,gk5:GK5};
/* profilo scelto all'inizio: cosa fai → modello di partenza */
const TYS=[["gk","🧤","Portiere","Calcio o futsal: palestra, primer e recupero attorno a squadra e partite","gk",1],["gki","🧤","Portiere: ipertrofia","5 sedute da 30’ divise, casa o palestra, che si spostano attorno a squadra e partite","gk5",1],["sq","⚽","Sport di squadra","Allenamenti e partite fisse: la palestra si organizza attorno","sq",1],["gara","🏁","Mi preparo per una gara o un evento","Corsa, ciclismo, una camminata in montagna: scarico nelle 2 settimane prima","fit",0],["me","💪","Mi alleno per me","Forma, forza, salute: forza 2 giorni e cardio, come dice l’OMS","fit",0],["rip","🌱","Riparto da zero","Fermo da tempo: sedute da 10 minuti per ricominciare","rip",0],["base","📚","Solo studio e abitudini","Nessuna seduta fissa","base",0]];
const PL=()=>{const p=st.plan;return typeof p=="string"?(TPL[p]||BASE):(p||BASE)};
const hasPlan=()=>!!st.plan;

/* ---------- calendario della settimana ---------- */
const KL={team:["Squadra","#2F6FDB"],match:["Partita","#E8590C"],A:["Palestra A","#7C4DDB"],B:["Palestra B","#7C4DDB"],pre:["Primer","#0E9F8E"],reset:["Reset","#0E9F8E"],rest:["Riposo","#8A96A8"],cardio:["Cardio","#D9822B"],gym:["Allenamento","#7C4DDB"],home:["Casa","#0E9F8E"],sport:["Sport","#2F6FDB"]};
const kc=k=>KL[k]||KL.gym;
const REST={n:"Riposo",k:"rest",s:"Giornata di recupero: cammina, dormi, segui i pasti.",blocks:[]};
const SPORTS=[["futsal","Futsal","⚽","s"],["calcio","Calcio","⚽","s"],["calcio7","Calcio a 7","⚽","s"],["calcio8","Calcio a 8","⚽","s"],["beach_soccer","Beach soccer","⚽","s"],["pallavolo","Pallavolo","🏐","s"],["beach_volley","Beach volley","🏐","s"],["basket","Basket","🏀","s"],["basket3x3","Basket 3x3","🏀","s"],["pallamano","Pallamano","🤾","s"],["pallanuoto","Pallanuoto","🤽","s"],["rugby","Rugby","🏉","s"],["rugby7","Rugby a 7","🏉","s"],["football_americano","Football americano","🏈","s"],["flag_football","Flag football","🏈","s"],["hockey_ghiaccio","Hockey su ghiaccio","🏒","s"],["hockey_prato","Hockey su prato","🏑","s"],["hockey_pista","Hockey su pista","🏒","s"],["hockey_inline","Hockey in-line","🏒","s"],["floorball","Floorball","🏑","s"],["baseball","Baseball","⚾","s"],["softball","Softball","🥎","s"],["cricket","Cricket","🏏","s"],["lacrosse","Lacrosse","🥍","s"],["ultimate","Ultimate frisbee","🥏","s"],["sitting_volley","Sitting volley","🏐","s"],["korfball","Korfball","🏀","s"],["netball","Netball","🏀","s"],["sepak_takraw","Sepak takraw","🏐","s"],["calcio_tavolo","Calcio balilla","⚽","s"],["padel","Padel","🎾","i"],["tennis","Tennis","🎾","i"],["tennistavolo","Tennistavolo","🏓","i"],["badminton","Badminton","🏸","i"],["squash","Squash","🎾","i"],["pickleball","Pickleball","🏓","i"],["beach_tennis","Beach tennis","🎾","i"],["atletica","Atletica leggera","🏃","i"],["corsa","Corsa su strada","🏃","i"],["trail","Trail running","🏃","i"],["maratona","Maratona","🏃","i"],["marcia","Marcia","🚶","i"],["nuoto","Nuoto","🏊","i"],["nuoto_acque_libere","Nuoto in acque libere","🏊","i"],["nuoto_artistico","Nuoto artistico","🏊","i"],["tuffi","Tuffi","🤿","i"],["triathlon","Triathlon","🏊","i"],["duathlon","Duathlon","🚴","i"],["ciclismo","Ciclismo su strada","🚴","i"],["mtb","Mountain bike","🚵","i"],["bmx","BMX","🚲","i"],["ciclismo_pista","Ciclismo su pista","🚴","i"],["canottaggio","Canottaggio","🚣","i"],["canoa","Canoa e kayak","🛶","i"],["sup","Stand up paddle","🏄","i"],["surf","Surf","🏄","i"],["windsurf","Windsurf","🏄","i"],["kitesurf","Kitesurf","🪁","i"],["vela","Vela","⛵","i"],["sci","Sci alpino","⛷️","i"],["sci_fondo","Sci di fondo","⛷️","i"],["sci_alpinismo","Sci alpinismo","⛷️","i"],["snowboard","Snowboard","🏂","i"],["biathlon","Biathlon","⛷️","i"],["pattinaggio_artistico","Pattinaggio artistico","⛸️","i"],["pattinaggio_velocita","Pattinaggio di velocità","⛸️","i"],["pattinaggio_rotelle","Pattinaggio a rotelle","🛼","i"],["skateboard","Skateboard","🛹","i"],["curling","Curling","🥌","s"],["bob","Bob","🛷","s"],["slittino","Slittino","🛷","i"],["arrampicata","Arrampicata sportiva","🧗","i"],["boulder","Boulder","🧗","i"],["alpinismo","Alpinismo","🏔️","i"],["escursionismo","Escursionismo","🥾","i"],["orienteering","Orienteering","🧭","i"],["ginnastica_artistica","Ginnastica artistica","🤸","i"],["ginnastica_ritmica","Ginnastica ritmica","🤸","i"],["trampolino","Trampolino elastico","🤸","i"],["parkour","Parkour","🤸","i"],["danza","Danza sportiva","💃","i"],["cheerleading","Cheerleading","📣","s"],["pesistica","Sollevamento pesi","🏋️","i"],["powerlifting","Powerlifting","🏋️","i"],["bodybuilding","Bodybuilding","💪","i"],["crossfit","CrossFit e functional","🏋️","i"],["calisthenics","Calisthenics","🤸","i"],["hyrox","Hyrox","🏋️","i"],["boxe","Pugilato","🥊","i"],["kickboxing","Kickboxing","🥊","i"],["muay_thai","Muay thai","🥊","i"],["mma","MMA","🥋","i"],["judo","Judo","🥋","i"],["karate","Karate","🥋","i"],["taekwondo","Taekwondo","🥋","i"],["jujitsu","Brazilian jiu-jitsu","🥋","i"],["lotta","Lotta","🤼","i"],["scherma","Scherma","🤺","i"],["kendo","Kendo","🥋","i"],["aikido","Aikido","🥋","i"],["kung_fu","Kung fu","🥋","i"],["krav_maga","Krav maga","🥋","i"],["golf","Golf","⛳","i"],["padel_racchettoni","Racchettoni","🎾","i"],["tiro_arco","Tiro con l’arco","🏹","i"],["tiro_volo","Tiro a volo","🎯","i"],["tiro_segno","Tiro a segno","🎯","i"],["freccette","Freccette","🎯","i"],["biliardo","Biliardo","🎱","i"],["bocce","Bocce","🎳","i"],["bowling","Bowling","🎳","i"],["equitazione","Equitazione","🏇","i"],["pentathlon","Pentathlon moderno","🤺","i"],["motociclismo","Motociclismo","🏍️","i"],["motocross","Motocross","🏍️","i"],["automobilismo","Automobilismo e kart","🏎️","i"],["paracadutismo","Paracadutismo","🪂","i"],["apnea","Apnea","🤿","i"],["subacquea","Pesca subacquea","🤿","i"],["yoga","Yoga","🧘","i"],["pilates","Pilates","🧘","i"],["scacchi","Scacchi","♟️","i"],["esports","eSport","🎮","s"],["padbol","Padbol","⚽","i"],["teqball","Teqball","⚽","i"],["footgolf","Footgolf","⚽","i"],["dodgeball","Dodgeball","🤾","s"],["altro","Altro sport","🏅","s"]];
const PFD={sport:true,sp:"futsal",nt:2,team:[1,4],match:0};
function pfN(p){p=p||PFD;const team=(Array.isArray(p.team)?p.team:[]).map(Number).filter(d=>d>=0&&d<7);const nt=Math.min(6,Math.max(1,parseInt(p.nt)||Math.max(2,team.length)));
 const T=team.slice(-nt),mt=[...new Set((Array.isArray(p.mt)?p.mt:Number.isInteger(p.match)&&p.match>=0?[p.match]:[]).map(Number).filter(d=>d>=0&&d<7&&!T.includes(d)))].slice(0,4);
 const ob=o=>o&&typeof o=="object"&&!Array.isArray(o)?{...o}:{};return{sport:!!p.sport,sp:SPORTS.some(x=>x[0]==p.sp)?p.sp:"futsal",nt,team:T,mt,match:mt.length?mt[0]:-1,tt:ob(p.tt),mtt:ob(p.mtt),ov:ob(p.ov),ty:TYS.some(x=>x[0]==p.ty)?p.ty:"",gl:glN(p.gl)}}
// evento obiettivo (gara, camminata, esame…): nome e data; vale per tutti i profili
const glN=g=>g&&typeof g=="object"&&/^\d{4}-\d{2}-\d{2}$/.test(String(g.d||""))?{n:String(g.n||"Evento").replace(/[<>]/g,"").slice(0,40)||"Evento",d:String(g.d)}:null;
const spOf=k=>{const x=SPORTS.find(y=>y[0]==k)||SPORTS[0];return{k:x[0],n:x[1],e:x[2],t:x[3]}};
let DAY={},prof=null;
/* calendario: sport (squadra, partite) prima di tutto; le sedute individuali si organizzano attorno,
   solo nei giorni in cui la persona può allenarsi (st.set.av) e mai il giorno prima di una partita se sono di palestra */
const avOf=()=>{const a=st.set&&Array.isArray(st.set.av)?st.set.av.filter(d=>d>=0&&d<7):[];return a.length?a:[0,1,2,3,4,5,6]};
const cdist=(a,b)=>{const x=Math.abs(a-b)%7;return Math.min(x,7-x)};
function spread(n,free,taken,avoid){const ch=[];for(let k=0;k<n;k++){let best=-1,bs=-1;const M=[1,2,3,4,5,6,0];for(const d of M){if(!free.includes(d)||ch.includes(d)||avoid(d,k))continue;const ref=[...ch,...taken],sc=ref.length?Math.min(...ref.map(x=>cdist(x,d))):7;if(sc>bs){bs=sc;best=d}}
  if(best<0)for(const d of M){if(free.includes(d)&&!ch.includes(d)){best=d;break}}if(best<0)break;ch.push(best)}return ch}
const VIRT={team:{n:"Sport",k:"team",s:"Allenamento con la squadra.",blocks:[]},match:{n:"Partita",k:"match",s:"Giorno di gara: segui i pasti del piano.",blocks:[]},
 gpre:{n:"Vigilia",k:"pre",s:"Riposo o 15-20’ leggeri con 3-4 allunghi brevi: arrivi fresco, non stanco.",blocks:[]},grec:{n:"Dopo l’evento",k:"reset",s:"Camminata o mobilità 15-20’, niente carichi. Mangia e dormi bene.",blocks:[]}};
function build(){const p=PL();mlNorm(p);DAY={};const pr0=pfN(prof),T=pr0.sport?pr0.team:[],MS=pr0.sport?pr0.mt:[],SP=spOf(pr0.sp),AV=avOf(),ev=new Set([...T,...MS]),preM=d=>MS.includes((d+1)%7);
 KL.team[0]=SP.n;KL.match[0]=SP.t=="s"?"Partita":"Gara";
 if(p.gk){const free=[0,1,2,3,4,5,6].filter(d=>!ev.has(d)&&AV.includes(d)),P=new Set();
  for(const m of[...MS].sort()){const d=(m+6)%7;if(free.includes(d)&&P.size<2&&free.length-P.size>2)P.add(d)}
  let c=free.filter(d=>!P.has(d));const R0=MS.map(m=>(m+1)%7).find(d=>c.includes(d)&&c.length>=3);if(R0!=null)c=c.filter(d=>d!=R0);
  const G2=spread(Math.min(2,c.length),c,[...ev],d=>preM(d)),a=G2[0]??-1,b=G2[1]??-1;let rs=R0??c.find(d=>d!=a&&d!=b);if(rs==null)rs=-1;
  for(let d=0;d<7;d++)DAY[d]=T.includes(d)?"team":MS.includes(d)?"match":d==a?"A":d==b?"B":P.has(d)?"P":d==rs?"R":"rest"}
 else{const base={};for(let d=0;d<7;d++)base[d]=(p.week&&p.week[d])||"rest";const S=p.sessions||{},kd=id=>(S[id]&&S[id].k)||(VIRT[id]&&VIRT[id].k)||"",
   isT=id=>kd(id)=="team",isM=id=>kd(id)=="match",isEv=id=>isT(id)||isM(id),isGym=id=>["gym","A","B"].includes(kd(id)),M1=[1,2,3,4,5,6,0];
  // giorni di sport: quelli impostati dalla persona (se pratica uno sport), altrimenti quelli del piano
  const TD=pr0.sport?T:M1.filter(d=>isT(base[d])),MD=pr0.sport?MS:M1.filter(d=>isM(base[d])),EV=new Set([...TD,...MD]),pre=d=>MD.includes((d+1)%7);
  const firstOf=f=>M1.map(d=>base[d]).find(f),teamFor=d=>isT(base[d])?base[d]:firstOf(isT)||"team",matchFor=d=>isM(base[d])?base[d]:firstOf(isM)||"match";
  // sedute legate alla partita (md: -1 = giorno prima, 1 = giorno dopo): seguono la partita, non il giorno fisso
  const isRel=id=>!!(S[id]&&[-1,1].includes(+S[id].md)),REL=[...new Set(M1.map(d=>base[d]).filter(isRel))];
  const ind=M1.filter(d=>base[d]!="rest"&&!isEv(base[d])&&!isRel(base[d])).map(d=>({d,id:base[d]}));
  // i giorni legati alla partita (MD-1, MD+1) si prenotano prima: la palestra si sposta, il recupero no
  const RD=new Set();if(MD.length)REL.forEach(id=>MD.forEach(m=>{const d=(m+(+S[id].md)+7)%7;if(!EV.has(d))RD.add(d)}));
  // palestra: almeno un giorno libero tra lei e squadra o partita (né il giorno prima né quello dopo)
  const near=d=>EV.has((d+1)%7)||EV.has((d+6)%7),farOK=[0,1,2,3,4,5,6].some(d=>!EV.has(d)&&!RD.has(d)&&AV.includes(d)&&!near(d));
  const fits=ind.every(x=>!EV.has(x.d)&&!RD.has(x.d)&&AV.includes(x.d)&&!(isGym(x.id)&&(pre(x.d)||(farOK&&near(x.d)))));
  for(let d=0;d<7;d++)DAY[d]="rest";
  if(fits)ind.forEach(x=>DAY[x.d]=x.id);
  else{const order=ind.map(x=>x.id),free=[0,1,2,3,4,5,6].filter(d=>!EV.has(d)&&!RD.has(d)&&AV.includes(d)),wk=x=>(x+6)%7;
   // 1) palestra: mai il giorno prima della partita, distanziate tra loro e dallo sport
   const gy=order.filter(isGym),li=order.filter(id=>!isGym(id)),okG0=free.filter(d=>!pre(d)),okF=okG0.filter(d=>!near(d)),okG=okF.length>=gy.length?okF:okG0;
   const gd=spread(Math.min(gy.length,okG.length),okG,[...EV],()=>false).sort((x,y)=>wk(x)-wk(y));gd.forEach((d,i)=>DAY[d]=gy[i]);
   let left=free.filter(d=>!gd.includes(d));const gx=gy.slice(gd.length);
   // 2) recupero attivo il giorno dopo la partita, poi le sedute leggere
   const ri=li.findIndex(id=>kd(id)=="reset"),rd=MD.map(m=>(m+1)%7).find(d=>left.includes(d));if(ri>=0&&rd!=null){DAY[rd]=li[ri];left=left.filter(d=>d!=rd);li.splice(ri,1)}
   const rest=[...li,...gx],ld=spread(Math.min(rest.length,left.length),left,[...EV,...gd],()=>false).sort((x,y)=>wk(x)-wk(y));ld.forEach((d,i)=>DAY[d]=rest[i]);
   DAY._skip=rest.length-ld.length}
  TD.forEach(d=>DAY[d]=teamFor(d));MD.forEach(d=>DAY[d]=matchFor(d));
  if(REL.length)REL.forEach(id=>{const off=+S[id].md,days=MD.length?MD.map(m=>(m+off+7)%7):M1.filter(d=>base[d]==id);days.forEach(d=>{if(!EV.has(d)&&DAY[d]=="rest")DAY[d]=id})})}
 // le correzioni a mano non sostituiscono mai partite e allenamenti di squadra
 const evk=id=>{const x=(p.sessions&&p.sessions[id])||VIRT[id];return!!(x&&(x.k=="team"||x.k=="match"))};
 const OV=(prof&&prof.ov)||{};for(const d in OV){const v=OV[d];if(evk(DAY[+d]))continue;if(v&&(v=="rest"||(p.sessions&&p.sessions[v])))DAY[+d]=v}
 SPC={};WDC={};if(p.split){const W=spWeek(mon(today()));W.forEach((a,i)=>{DAY[(i+1)%7]=spId(a)});DAY._skip=W.skip}}
/* ---------- settimana variabile: squadra e partita possono cambiare di settimana in settimana ----------
   st.wkx["AAAA-MM-GG" del lunedì]={t:[giorni squadra],m:[giorni partita]}; senza voce valgono i giorni del profilo */
let SPC={},WDC={};
const wkKey=d=>iso(mon(d));
function wkEv(d){const pr=pfN(prof),w=st.wkx&&st.wkx[wkKey(d)],T=w?w.t||[]:pr.sport?pr.team:[],M=w?w.m||[]:pr.sport?pr.mt:[],wd=d.getDay();
 if(st.evx&&st.evx[iso(d)]=="match")return"match";return M.includes(wd)?"match":T.includes(wd)?"team":""}
/* giorni della settimana per i piani a giornata fissa: con una settimana diversa dal solito ricalcola con quei giorni */
function dayOf(d){const p=PL();if(p.split)return DAY[d.getDay()];const id=dayOf0(d),wx=st.wkx||{};
 // il calcolo per settimana è circolare: ai bordi (domenica/lunedì) si corregge guardando i giorni veri
 if(!(wx[wkKey(d)]||wx[wkKey(addD(d,-7))]||wx[wkKey(addD(d,7))]))return id;const S=p.sessions||{},kk=x=>((S[x]||VIRT[x]||{}).k),nx=wkEv(addD(d,1)),pv=wkEv(addD(d,-1)),me=wkEv(d);
 if(me)return id;if(kk(id)=="pre"&&nx!="match")return"rest";if(nx=="match"&&S.P&&kk(id)!="pre")return"P";if(pv=="match"&&S.R&&kk(id)!="reset")return"R";return id}
function dayOf0(d){const k=wkKey(d),w=st.wkx&&st.wkx[k];if(!w)return DAY[d.getDay()];if(!WDC[k]){const p0=prof,D0=DAY,c0=SPC;prof={...pfN(prof),sport:true,team:w.t||[],mt:w.m||[],match:(w.m||[])[0]??-1};try{build();WDC[k]={...DAY}}finally{prof=p0;DAY=D0;SPC=c0}}return WDC[k][d.getDay()]}
/* piani divisi (p.split = sedute in ordine di priorità, ognuna con grp "legs"|"push"|"pull"):
   si posizionano per data, guardando anche la domenica prima e il lunedì dopo.
   Gambe: solo giorni liberi, mai accanto alla partita, il più lontano possibile. Parte alta: giorni liberi, poi accanto al recupero o alla squadra.
   Stesso gruppo mai in due giorni di fila. Una sola seduta divisa al giorno. */
function spWeek(m0){const k=iso(m0);if(SPC[k])return SPC[k];const p=PL(),S=p.sessions||{},AV=avOf(),L=(p.split||[]).filter(id=>S[id]);
 const EA={};for(let i=-7;i<=14;i++)EA[i]=wkEv(addD(m0,i));const D=[0,1,2,3,4,5,6].map(i=>addD(m0,i)),E=i=>EA[i],kind=D.map((d,i)=>{const e=E(i);if(e=="match")return"match";if(E(i+1)=="match"&&e!="team")return"pre";if(e=="team")return"team";if(E(i-1)=="match")return"post";return AV.includes(d.getDay())?"free":"off"});
 const dist=i=>{let b=9;for(let j=-6;j<=7;j++)if(E(i+j)=="match")b=Math.min(b,Math.abs(j));return b};
 const cost=(id,i)=>{const g=S[id].grp,k=kind[i];if(g=="legs"){if(k!="free"||E(i-1)=="match"||E(i+1)=="match")return null;return(E(i-1)=="team"?3:0)+(E(i+1)=="team"?3:0)+Math.max(0,5-dist(i))}
  return k=="free"?0:k=="post"?1:k=="team"?2:null};
 const C=L.map(id=>[0,1,2,3,4,5,6].map(i=>cost(id,i))),skipC=L.map((id,n)=>S[id].grp=="legs"?40:30-n*4);let best=null;const pick=[],used=new Set();
 (function go(n,c){if(best&&c>=best.c)return;if(n==L.length){best={c,p:[...pick]};return}
  for(let i=0;i<7;i++){if(used.has(i))continue;const x=C[n][i];if(x==null)continue;let y=x;for(let j=0;j<n;j++){const q=pick[j];if(q>=0&&S[L[j]].grp==S[L[n]].grp&&Math.abs(q-i)<=1)y+=8}
   used.add(i);pick.push(i);go(n+1,c+y);pick.pop();used.delete(i)}
  pick.push(-1);go(n+1,c+skipC[n]);pick.pop()})(0,0);
 const W=kind.map(k=>({k,s:null}));(best?best.p:[]).forEach((i,n)=>{if(i>=0)W[i].s=L[n]});W.skip=(best?best.p:[]).filter(i=>i<0).length;return SPC[k]=W}
const spId=a=>a.k=="match"?"match":a.k=="pre"?(PL().sessions.P?"P":"rest"):a.s&&a.k=="free"?a.s:a.k=="team"?"team":a.k=="post"?(PL().sessions.R?"R":"rest"):"rest";
const spAt=d=>spWeek(mon(d))[(d.getDay()+6)%7];
/* minuti di attività della settimana (lun-oggi) e giorni di forza, per i piani basati sulle linee guida OMS */
function omsW(){const t=today(),m=mon(t),r={a:0,f:0};for(let d=new Date(m);d<=t;d=addD(d,1)){const ds=iso(d),g=st.log[ds]||{},S=ses(d,ds),ex=exOf(d,ds),dn=ex.some(e=>g.e&&g.e[e.id])||!!g.rp;
 if(dn&&S.k&&S.k!="rest"){const mn=+g.mn||+S.dur||30;if(S.aer||["cardio","team","match"].includes(S.k))r.a+=mn;else if(["gym","A","B","home"].includes(S.k))r.f++}
 (st.hb||[]).forEach(h=>{if(h.mn>0&&g.h&&g.h[h.id])r.a+=+h.mn})}return r}
function glDay(ds){const g=pfN(prof).gl;if(!g)return null;const n=dd(pd(ds),pd(g.d));return n>=-1&&n<=14?{g,n}:null}
/* giorno rispetto all'evento: 0 = evento, 1 = vigilia, -1 = giorno dopo, 2-14 = scarico (volume −40/60%, stessa intensità e frequenza: Bosquet 2007, https://pubmed.ncbi.nlm.nih.gov/17762369/) */
function glSid(p,ds,cur){const x=glDay(ds);if(!x)return null;const S=p.sessions||{},ck=id=>((S[id]||VIRT[id]||{}).k);if(ck(cur)=="team"||ck(cur)=="match")return null;
 if(x.n==0)return"match";if(x.n==1)return S.P?"P":"gpre";if(x.n==-1)return S.R?"R":"grec";return null}
function ses(d,ds){const p=PL(),x1=st.evx&&st.evx[ds||iso(d)],a0=p.split?spAt(d):null,d0=a0?spId(a0):dayOf(d),gs=glSid(p,ds||iso(d),d0),sid=x1&&((p.sessions&&p.sessions[x1])||VIRT[x1])?x1:gs||d0,base=(p.sessions&&p.sessions[sid])||VIRT[sid]||REST,g=G(ds||iso(d));
 // piano diviso: la seduta di parte alta può stare nello stesso giorno della squadra o del recupero dopo la partita
 if(a0&&a0.s&&!x1&&!gs&&(a0.k=="team"||a0.k=="post")){const B0=p.sessions[a0.s],al=B0.alts&&g.alt&&p.sessions[g.alt]?g.alt:a0.s,U=p.sessions[al],Rr=a0.k=="post"&&p.sessions.R?p.sessions.R:null,SP=spOf(pfN(prof).sp);
  return{...U,id:al,base:a0.s,baseS:B0,with:a0.k,n:(a0.k=="team"?SP.e+" "+SP.n+" + ":"Recupero + ")+U.n,s:(a0.k=="team"?"Seduta da fare prima o dopo l’allenamento di squadra · ":"Prima il recupero, poi la seduta · ")+(U.s||""),blocks:Rr?[...(Rr.blocks||[]),...(U.blocks||[])]:U.blocks}}
 if(base.alts&&g.alt&&p.sessions[g.alt])return{...p.sessions[g.alt],id:g.alt,base:sid,baseS:base};
 const o={...base,id:sid,base:sid,baseS:base},gx=glDay(ds||iso(d));if(gx&&gx.n>=2&&["gym","A","B","cardio","home"].includes(o.k))o.s="Scarico per «"+gx.g.n+"»: metà delle serie e dei minuti, stessa intensità · "+(o.s||"");if(sid=="team"||sid=="match"){const SP=spOf(pfN(prof).sp);if(sid=="team"&&(!base.n||base.n=="Squadra"))o.n=SP.e+" "+SP.n;if(sid=="match"&&(!base.n||base.n=="Partita"))o.n=SP.t=="s"?"Partita":"Gara"}if(gx&&gx.n==0&&sid=="match"&&!x1){o.n="🏁 "+gx.g.n;o.s="Il tuo giorno: riscaldati bene, parti con calma, goditela."}return o}
function exOf(d,ds,all){ds=ds||iso(d);const s=ses(d,ds),E=PL().ex||{},g=G(ds),r=[];(s.blocks||[]).forEach((b,bi)=>{const bk=s.id+":"+bi;if(b.c&&!all&&!(g.bc&&g.bc[bk]))return;(b.it||[]).forEach(it=>{
 const al=(it.alt||[]).filter(x=>E[x]),c0=g.ea&&g.ea[it.e]&&al.includes(g.ea[it.e])?g.ea[it.e]:it.e,ch=g.gs&&E[c0]&&E[c0].lt&&E[E[c0].lt]?E[c0].lt:c0,e=E[ch];if(e)r.push({id:ch,base:it.e,alts:al.length?[it.e,...al].map(x=>({id:x,n:E[x].n})):null,n:e.n,d:(ch==it.e?it.d:null)||e.d,no:e.no,yt:e.yt,ld:e.ld,rec:e.rec,ss:it.ss||"",h:b.h,bk:b.c?bk:null})})});return r}
function condBlocks(d,ds){const s=ses(d,ds);return(s.blocks||[]).map((b,bi)=>({b,bk:s.id+":"+bi})).filter(x=>x.b.c)}
function ttoS(ds){const d=pd(ds);sheet(`<h2>Orario di ${GN[d.getDay()].toLowerCase()}</h2><p class="sm mu">Cambia solo per questa data. I pasti legati all’allenamento si spostano con lui.</p><label class="fl"><span>Inizio</span><input type="time" id="tto" value="${sessHM(d,ds)}"></label><button class="btn" onclick="st.tto=st.tto||{};st.tto['${ds}']=$('tto').value;sv();closeS();rd();toast('Orario aggiornato ✓')">Salva</button>${st.tto&&st.tto[ds]?`<button class="btn g" onclick="delete st.tto['${ds}'];sv();closeS();rd()">Torna all’orario del piano</button>`:""}<button class="btn g" onclick="closeS()">Annulla</button>`)}
function bcT(ds,bk){const g=L(ds);g.bc=g.bc||{};g.bc[bk]=g.bc[bk]?0:1;if(!g.bc[bk])delete g.bc[bk];sv();rd()}
function eaS(ds,base,id){const g=L(ds);g.ea=g.ea||{};const old=g.ea[base]||base;if(id==base)delete g.ea[base];else g.ea[base]=id;if(g.e&&g.e[old]&&old!=id){delete g.e[old];g.e[id]=1}if(g.s&&g.s[old]!=null&&old!=id){g.s[id]=g.s[old];delete g.s[old]}sv();rd()}
const isPre=wd=>{const s=(PL().sessions||{})[DAY[wd]];return!!(s&&s.pre)},isPost=wd=>{const s=(PL().sessions||{})[DAY[wd]];return!!(s&&s.post)};
function pweek(){const p=PL();if(!p.weeks)return null;const n=Math.floor(dd(pd(st.set.ps),today())/7)+1;return{n:Math.max(1,n),c:((Math.max(1,n)-1)%4)+1,of:p.weeks}}

/* ---------- alimentazione ---------- */
const MI={c:"☕",s:"🍎",p:"🍝",pw:"🥪",l:"🥛",cn:"🍽️",n:"🥣"};
const NOWT={c:"È ora di colazione",s:"È ora dello spuntino",p:"È ora di pranzo",pw:"È ora del pre-allenamento",cn:"È ora di cena",n:"Spuntino pre-nanna"};
/* ---------- orari: ogni seduta ha il suo, e i pasti lo seguono ---------- */
// ordine: orario scelto per quella data › orario del giorno (sport/partita o settimana) › orario della seduta › orario abituale
function sessT(d,ds){ds=ds||iso(d);const wd=d.getDay(),p=PL(),pr=pfN(prof),o=st.tto&&st.tto[ds];if(o)return tH(o);
 const sid=dayOf(d),x1=st.evx&&st.evx[ds];
 if(p.gk){if((x1=="match"||sid=="match")&&pr.mtt&&pr.mtt[wd])return tH(pr.mtt[wd]);if(sid=="team"&&pr.tt&&pr.tt[wd])return tH(pr.tt[wd])}
 if(p.wkt&&p.wkt[wd])return tH(p.wkt[wd]);const s=ses(d,ds);if(s&&s.at)return tH(s.at);return tH(st.set.tt||"18:30")}
const ttH=()=>sessT(today(),iso(today()));
const sessHM=(d,ds)=>hm(sessT(d,ds));

/* ---------- pasti: elenco libero (nome, orario, giorni, contenuto per giorno, varianti, macro) ---------- */
// p.ml=[{id,n,ic,at:{t:"07:30"}|{rel:"pre"|"post",min},days:[0-6],when:""|"pre"|"post"|"wo"|"rest",txt,k,mac:{p,c,f},dv:{wd:{txt,k,mac,t}},alt:[{n,txt,k,mac,dv}],ing:[[n,q,cat,u]]}]
const MLI={c:"☕",s:"🍎",p:"🍝",pw:"🥪",l:"🥛",cn:"🍽️",n:"🥣"};
function mlConv(M){const F=M.fix||{},D=M.day||{},ml=[],f=(id,n,at,x,ex)=>{if(x&&String(x[0]||"").trim())ml.push({id,n,ic:MLI[id],at,txt:x[0],k:+x[1]||0,...ex})};
 f("c","Colazione",{t:"07:30"},F.c);f("s","Spuntino",{t:"10:30"},F.s);
 const dv=i=>{const o={};for(const d in D){const x=D[d]&&D[d][i];if(x&&String(x[0]||"").trim())o[d]={txt:x[0],k:+x[1]||0}}return o};
 const pd0=dv(0),cd0=dv(1);if(Object.keys(pd0).length)ml.push({id:"p",n:"Pranzo",ic:MLI.p,at:{t:"13:00"},txt:"",k:0,dv:pd0});
 f("pw","Pre-allenamento",{rel:"pre",min:90},F.pw,{when:"pre"});f("l","Post-allenamento",{rel:"post",min:0},F.l,{when:"post"});
 if(Object.keys(cd0).length)ml.push({id:"cn",n:"Cena",ic:MLI.cn,at:{t:"20:00"},txt:"",k:0,dv:cd0});f("n","Pre-nanna",{t:"22:30"},F.n);return ml}
function mlNorm(p){if(!p||typeof p!="object")return;if(p.meals&&!Array.isArray(p.ml))p.ml=mlConv(p.meals);if(Array.isArray(p.ml)&&!p.meals)p.meals={fix:{},day:{}}}
const hasML=p=>!!(p&&Array.isArray(p.ml)&&p.ml.length);
function mlOn(m,d,ds,S){const wd=d.getDay();if(Array.isArray(m.days)&&m.days.length&&!m.days.includes(wd))return false;const dv=m.dv&&m.dv[wd];
 if(m.at&&m.at.rel&&!m.when&&!(S.k&&S.k!="rest"))return false; if(m.when=="pre"&&!S.pre)return false;if(m.when=="post"&&!S.post)return false;if(m.when=="wo"&&!(S.k&&S.k!="rest"))return false;if(m.when=="rest"&&S.k&&S.k!="rest")return false;
 return !!(String((dv&&dv.txt)||m.txt||"").trim()||(m.alt&&m.alt.length))}
function mlTime(m,d,ds){const wd=d.getDay(),dv=m.dv&&m.dv[wd];if(dv&&dv.t)return tH(dv.t);const a=m.at||{};if(a.rel){const t=sessT(d,ds);return a.rel=="pre"?t-(+a.min||0)/60:t+((sesDur(d,ds)+(+a.min||0))/60)}return tH(a.t||"12:00")}
function sesDur(d,ds){const s=ses(d,ds);return +s.dur||(s.k=="match"?100:s.k=="team"?90:60)}
// variante scelta: g.mv[id] = 0 (base) | 1..n (alternative) | "s0".. (swap)
function mlPick(m,d,ds){const wd=d.getDay(),g=G(ds),v=g.mv&&g.mv[m.id],dv=(m.dv&&m.dv[wd])||{};
 const base={n:"",txt:dv.txt||m.txt||"",k:+(dv.k??m.k)||0,mac:dv.mac||m.mac||null,ing:dv.ing||m.ing||null};
 if(typeof v=="string"&&v[0]=="s"){const w=(PL().sw||[])[+v.slice(1)];if(w)return{n:"Swap: "+w.n,txt:w.txt||w.n,k:+w.k||0,mac:w.mac||null,ing:null,sw:1,vi:v}}
 if(+v>0&&m.alt&&m.alt[+v-1]){const a=m.alt[+v-1],ad=(a.dv&&a.dv[wd])||{};return{n:a.n||"Variante "+(+v+1),txt:ad.txt||a.txt||"",k:+(ad.k??a.k)||0,mac:ad.mac||a.mac||null,ing:ad.ing||a.ing||null,vi:+v}}
 return{...base,vi:0}}
function slots(d,ds){ds=ds||iso(d);const p=PL();if(!hasML(p))return[];const S=ses(d,ds),r=[];
 p.ml.forEach(m=>{if(!mlOn(m,d,ds,S))return;const t=mlTime(m,d,ds),c=mlPick(m,d,ds),nx=1.25;
  r.push({id:m.id,n:m.n||"Pasto",ic:m.ic||"🍽️",h:[t,t+nx],at:t,t:c.txt,k:c.k,mac:c.mac,vn:c.n,vi:c.vi,sw:c.sw,ing:c.ing,nalt:(m.alt||[]).length,post:(m.at&&m.at.rel=="post")?1:0,rel:m.at&&m.at.rel})});
 r.sort((a,b)=>a.h[0]-b.h[0]);for(let i=0;i<r.length-1;i++)r[i].h[1]=Math.max(r[i].h[0]+.5,Math.min(r[i].h[1],r[i+1].h[0]));return r}
// macro: obiettivi in g/kg per tipo di giornata (p.mac={c:{gym:5,team:6,match:7,rest:3,def:4},p:2,f:1})
const MACK={gym:"Palestra",home:"Casa",cardio:"Cardio",team:"Allenamento sport",match:"Partita / gara",pre:"Attivazione",reset:"Recupero attivo",rest:"Riposo"};
function macT(ds){const p=PL();if(!p.mac)return null;const S=ses(pd(ds),ds),k=S.k||"rest",wk=Object.keys(st.wt||{}).sort().pop(),kg=wk?+st.wt[wk]:(+p.mac.kg||0);if(!kg)return{nokg:1};
 const gk=x=>typeof x=="object"&&x?(x[k]??x.def??0):+x||0;return{kg,k,c:Math.round(gk(p.mac.c)*kg),p:Math.round(gk(p.mac.p)*kg),f:Math.round(gk(p.mac.f)*kg),gc:gk(p.mac.c)}}
function macSum(L){return L.reduce((a,s)=>{const m=s.mac||{};a.p+=+m.p||0;a.c+=+m.c||0;a.f+=+m.f||0;return a},{p:0,c:0,f:0})}

/* ---------- integratori e routine a orario ---------- */
// p.sup=[{id,n,dose,at:{t}|{rel,min},days,when,no}]  p.rt=[{id,n,at:"18:00",days,steps:[{l,x,s}]}]
function supOf(d,ds){const p=PL(),S=ses(d,ds);return(p.sup||[]).filter(x=>mlOn({...x,txt:x.n},d,ds,S)).map(x=>({...x,h:mlTime(x,d,ds)})).sort((a,b)=>a.h-b.h)}
function rtOf(d,ds){const p=PL(),wd=d.getDay();return(p.rt||[]).filter(r=>!(Array.isArray(r.days)&&r.days.length&&!r.days.includes(wd))).map(r=>({...r,h:tH(r.at||"18:00")})).sort((a,b)=>a.h-b.h)}
const hasIng=p=>(p.ml||[]).some(m=>m.ing||(m.alt||[]).some(a=>a.ing)||Object.values(m.dv||{}).some(v=>v&&v.ing));
const cycDate=wd=>{const k=pd(spKey());return addD(k,(wd-k.getDay()+7)%7)};
// spesa: liste fisse del piano + ingredienti della variante scelta per quel giorno del ciclo
function FD(wd){const S=PL().shop;let r=[];if(S){r=[...(S.fix||[])];if(isPre(wd))r=r.concat(S.pre||[]);if(isPost(wd))r=r.concat(S.post||[]);r=r.concat((S.day&&S.day[wd])||[])}
 if(hasIng(PL())){const d=cycDate(wd),ds=iso(d);slots(d,ds).forEach(x=>{if(Array.isArray(x.ing))r=r.concat(x.ing.filter(i=>i&&i[0]))})}return r}
function agg(ds){const m={};ds.forEach(d=>FD(d).forEach(([n,g,c,u])=>{(m[n]=m[n]||[n,0,c,u||"g"])[1]+=g}));return Object.values(m)}
/* confezioni tipiche da supermercato (stima): [regex, peso/volume, singolare, plurale]. Nel piano si può forzare con un 5° elemento {pk,pn:[sing,plur]} */
const PK=[[/latte al cioccolato|latte cioccolato/i,500,"bottiglia","bottiglie"],[/^latte/i,1000,"brick","brick"],[/yogurt|skyr/i,500,"vasetto","vasetti"],[/avena/i,500,"confezione","confezioni"],
 [/frutti rossi|mirtill|lamponi/i,300,"busta","buste"],[/noci|mandorl|nocciol|anacardi|frutta secca|semi/i,200,"busta","buste"],[/riso/i,1000,"pacco","pacchi"],[/pasta|farro|orzo|cous/i,500,"pacco","pacchi"],
 [/legumi|ceci|fagioli|lenticchie|piselli/i,240,"barattolo","barattoli"],[/tonno/i,80,"scatoletta","scatolette"],[/bresaola|fesa|prosciutto|affettato/i,100,"vaschetta","vaschette"],
 [/carne|pollo|tacchino|manzo|vitello|maiale|macinato/i,400,"vaschetta","vaschette"],[/pesce|salmone|merluzzo|orata|branzino|platessa/i,300,"confezione","confezioni"],
 [/mozzarella/i,125,"pezzo","pezzi"],[/ricotta|fiocchi di latte|cottage/i,250,"vaschetta","vaschette"],[/parmigiano|grana|formaggio/i,200,"pezzo","pezzi"],
 [/cioccolat/i,100,"tavoletta","tavolette"],[/gallette|crackers|fette biscottate/i,250,"confezione","confezioni"],[/uova/i,6,"confezione da 6","confezioni da 6","pz"]];
const PKNO=/olio|sale|spezie|aceto|miele|verdura|frutta di stagione|frutta fresca|insalata|patate|pane|zucchine|pomodor|banan|mele|arance|limon/i;
function pkOf(x){if(x[4]&&x[4].pk)return[null,x[4].pk,...(x[4].pn||["confezione","confezioni"])];if(PKNO.test(x[0]))return null;const u=x[3]||"g",k=u=="g"||u=="ml"?"m":u=="pz"?"pz":null;if(!k)return null;return PK.find(r=>r[0].test(x[0])&&(r[4]=="pz")==(k=="pz"))||null}
function pkTxt(x){const k=pkOf(x);if(!k||!(x[1]>0))return"";const n=Math.ceil(x[1]/k[1]-.05);const u=(x[3]||"g")=="pz"?"":(x[3]=="ml"?" ml":" g");return `≈ ${n} ${n==1?k[2]:k[3]}${u?` da ${k[1]>=1000&&u==" ml"?n1(k[1]/1000)+" L":k[1]+u}`:""}`}
const fqty=(g,u)=>u=="g"?(g>=1000?n1(g/1000)+" kg":g+" g"):u=="ml"?(g>=1000?n1(g/1000)+" L":g+" ml"):g+" "+u;

/* ---------- mascotte: Zeno, la lepre stoica (fascia arancione, sempre in movimento) ---------- */
/* ---------- Zeno, la lepre: l'anima dell'app ----------
   zeno(umore,dimensione,posa) · umori: ok happy proud worried sleepy wink · pose: rest wave cheer think coach run */
const ZC={f:"#F07B2A",fd:"#D35E14",fl:"#FFA25E",c:"#FFF3E2",cs:"#F1D9BC",p:"#FFC2A8",n:"#13294B",e:"#13294B"};
function zeno(m="ok",sz=72,pose){const Z=ZC,P=pose||({proud:"cheer",worried:"think"}[m])||"rest";let eyes,mouth,extra="",front="",brow="";
 const pup=(x,y)=>`<g class="zp"><ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.4" fill="${Z.e}"/><circle cx="${x+1.8}" cy="${y-2.2}" r="1.9" fill="#fff"/><circle cx="${x-1.6}" cy="${y+2}" r=".8" fill="#fff" opacity=".7"/></g>`;
 const eyeW=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="8.6" ry="9.6" fill="#fff"/>`;
 if(m=="happy"||m=="proud"){eyes=`<path d="M41 52q8-9.5 16 0M63 52q8-9.5 16 0" stroke="${Z.e}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;mouth=`<path d="M52 67q8 10 16 0z" fill="${Z.e}"/><path d="M57 67.2h6v3.6a1.3 1.3 0 0 1-1.3 1.3h-3.4a1.3 1.3 0 0 1-1.3-1.3z" fill="#fff"/><path d="M55 70.5q5 3.5 10 0" stroke="#FF8A8A" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}
 else if(m=="sleepy"){eyes=`<path d="M41.5 53.5q7.5 4.5 15 0M63.5 53.5q7.5 4.5 15 0" stroke="${Z.e}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;mouth=`<ellipse cx="60" cy="69" rx="2.6" ry="3.2" fill="${Z.e}"/>`;extra=`<g class="zz" fill="#6C63D9" font-weight="900" font-family="system-ui,sans-serif"><text x="88" y="34" font-size="13">z</text><text x="97" y="23" font-size="10">z</text><text x="104" y="14" font-size="7">z</text></g>`}
 else if(m=="wink"){eyes=eyeW(49,52.5)+pup(49.5,53)+`<path d="M63 52q8-7 16 0" stroke="${Z.e}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;mouth=`<path d="M53 66q7 7 14 0" stroke="${Z.e}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M57.5 66.6h5v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1z" fill="#fff"/>`}
 else{const w=m=="worried",dy=w?1.5:0;eyes=eyeW(49,52.5)+eyeW(71,52.5)+pup(49.5,53+dy)+pup(71.5,53+dy);
  mouth=w?`<path d="M53.5 69.5q2.2-2.2 4.3 0t4.3 0 4.3 0" stroke="${Z.e}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:`<path d="M60 64.6v3M60 67.6q-3.2 3.6-6.2.8M60 67.6q3.2 3.6 6.2.8" stroke="${Z.e}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if(w){brow=`<path d="M41 43.6l10.5-2.8M79 43.6l-10.5-2.8" stroke="${Z.e}" stroke-width="3" stroke-linecap="round"/>`;extra=`<path d="M86 44q4.5 7.5 0 10.8q-4.5-3.3 0-10.8z" fill="#7CC4F2" stroke="#4FA3DA" stroke-width=".8"/>`}}
 if(m=="proud"){front=`<path d="M53 78l7 8 7-8" stroke="${Z.n}" stroke-width="3.6" fill="none" stroke-linejoin="round"/><circle cx="60" cy="91" r="7" fill="#F5B82E" stroke="#C98A0B" stroke-width="1.6"/><path d="M60 87.3l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" fill="#FFF3C4"/>`;
  extra+=`<g fill="#F5B82E"><path d="M14 30l2.2 5.4 5.4 2.2-5.4 2.2-2.2 5.4-2.2-5.4-5.4-2.2 5.4-2.2z"/><path d="M104 62l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"/><path d="M98 18l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z"/></g>`}
 const arm=(cls,x,y,r,len=17)=>`<g class="za ${cls}" style="transform-origin:${x}px ${y}px"><rect x="${x-5.5}" y="${y-2}" width="11" height="${len}" rx="5.5" fill="${Z.f}" stroke="${Z.fd}" stroke-width="1.2" transform="rotate(${r} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="0" /></g>`;
 const paw=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="5.6" ry="5" fill="${Z.c}" stroke="${Z.cs}" stroke-width="1"/>`;
 let arms="";
 if(P=="wave")arms=arm("zal",34,86,18)+`<g class="za zar zwv" style="transform-origin:86px 84px"><rect x="80.5" y="62" width="11" height="22" rx="5.5" fill="${Z.f}" stroke="${Z.fd}" stroke-width="1.2" transform="rotate(28 86 84)"/>${paw(97,64)}</g>`;
 else if(P=="cheer")arms=`<g class="za zal zch" style="transform-origin:36px 84px"><rect x="30.5" y="62" width="11" height="22" rx="5.5" fill="${Z.f}" stroke="${Z.fd}" stroke-width="1.2" transform="rotate(-30 36 84)"/>${paw(24,64)}</g><g class="za zar zch" style="transform-origin:84px 84px"><rect x="78.5" y="62" width="11" height="22" rx="5.5" fill="${Z.f}" stroke="${Z.fd}" stroke-width="1.2" transform="rotate(30 84 84)"/>${paw(96,64)}</g>`;
 else if(P=="think")arms=arm("zal",34,86,18)+`<g class="za zar"><path d="M86 86q-4-10-16-12" stroke="${Z.f}" stroke-width="10.5" fill="none" stroke-linecap="round"/>${paw(69,74)}</g>`;
 else if(P=="coach")arms=`<g class="za zal"><path d="M34 86q-2 9 6 14" stroke="${Z.f}" stroke-width="10.5" fill="none" stroke-linecap="round"/></g><g class="zcb"><rect x="30" y="88" width="24" height="26" rx="3.5" fill="${Z.n}"/><rect x="33" y="93" width="18" height="18" rx="1.6" fill="#fff"/><rect x="37" y="86" width="10" height="5" rx="1.6" fill="#9AA7BD"/><path d="M35.5 97h11M35.5 101h13M35.5 105h8" stroke="#9AA7BD" stroke-width="1.6" stroke-linecap="round"/><path d="M36 108l2 2 4-4" stroke="#1F9D55" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>${paw(41,101)}`+arm("zar",86,86,-18)+``;
 else if(P=="run")arms=arm("zal zrn",36,84,55)+arm("zar zrn2",84,84,-55);
 else arms=arm("zal",34,86,18)+arm("zar",86,86,-18);
 const earL=`<g class="zw zl"><ellipse cx="44" cy="22" rx="10" ry="23" fill="${Z.f}" transform="rotate(-13 44 44)"/><ellipse cx="44" cy="24" rx="5.4" ry="17" fill="${Z.p}" transform="rotate(-13 44 44)"/></g>`;
 const earR=`<g class="zw zr"><ellipse cx="76" cy="22" rx="10" ry="23" fill="${Z.f}" transform="rotate(13 76 44)"/><ellipse cx="76" cy="24" rx="5.4" ry="17" fill="${Z.p}" transform="rotate(13 76 44)"/><path d="M79 2.5q9.5-1 12.5 8.5q-6-2.6-11.4 1.4z" fill="${Z.fd}"/></g>`;
 return `<svg class="zn ${m} p-${P}" width="${sz}" height="${sz}" viewBox="0 0 120 120" role="img" aria-label="Zeno, la lepre di Zeno Fit"><defs><radialGradient id="zgB" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${Z.fl}"/><stop offset=".55" stop-color="${Z.f}"/><stop offset="1" stop-color="${Z.fd}"/></radialGradient></defs>`+
 `<ellipse class="zsh" cx="60" cy="117" rx="30" ry="3" fill="#0B1F3A" opacity=".12"/>`+earL+earR+
 `<g class="zbd"><ellipse cx="60" cy="90" rx="31" ry="25" fill="url(#zgB)"/><circle cx="60" cy="53" r="30" fill="url(#zgB)"/><ellipse cx="60" cy="94" rx="19.5" ry="17" fill="${Z.c}"/>`+
 `<path d="M32.5 37q27.5-14 55 0l-1.4 6.4q-26.1-12-52.2 0z" fill="${Z.n}"/><path d="M34.2 40.4q25.8-11.6 51.6 0" stroke="#fff" stroke-width="1.5" fill="none" opacity=".9"/><g class="ztl"><path d="M86 37.6l11.5-4.8-2.3 6.8 5.6 3.8-11-.6z" fill="${Z.n}"/></g>`+
 `<ellipse cx="60" cy="65" rx="15.5" ry="10.5" fill="${Z.c}"/><circle cx="38.5" cy="64" r="4.6" fill="${Z.p}" opacity=".75"/><circle cx="81.5" cy="64" r="4.6" fill="${Z.p}" opacity=".75"/>`+
 `<path d="M56.6 59.2h6.8q1.3 0 .6 1.1l-2.9 3.2q-1.1 1.1-2.2 0l-2.9-3.2q-.7-1.1.6-1.1z" fill="${Z.e}"/>`+
 `<path d="M46 66l-12-2.4M46 68.6l-12 1.6M74 66l12-2.4M74 68.6l12 1.6" stroke="${Z.fd}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>`+
 `<g class="ze">${eyes}</g>${brow}${mouth}</g>`+
 `<g class="zf"><ellipse cx="43" cy="113" rx="13.5" ry="6" fill="${Z.c}" stroke="${Z.cs}" stroke-width="1"/><ellipse cx="77" cy="113" rx="13.5" ry="6" fill="${Z.c}" stroke="${Z.cs}" stroke-width="1"/><path d="M37 111v3M41.5 110.5v3.5M72.5 110.5v3.5M77 111v3" stroke="${Z.cs}" stroke-width="1.2" stroke-linecap="round"/></g>`+
 arms+front+extra+`</svg>`}

function znMsg(){const ds=iso(today()),sc=dstat(ds).sc||0,S=streaks(),hr=new Date().getHours(),miss=Math.max(0,GOAL-sc),ser=S.cur?`Serie: ${S.cur} ${S.cur==1?"giorno":"giorni"}.`:"";
 if(sc>=GOAL)return{m:"proud",t:"Obiettivo del giorno centrato!",s:`${ser} Domani si riparte da qui.`.trim()};
 if(hr>=23||hr<5)return{m:"sleepy",t:"È ora di riposare",s:"Dormire bene vale punti anche domani."};
 if(hr>=20&&S.cur>0)return{m:"worried",t:`La serie di ${S.cur} ${S.cur==1?"giorno":"giorni"} è a rischio`,s:`Ti mancano ${miss} punti: chiudi le abitudini e l’esame serale.${S.fzOk?" Se non ce la fai, questa settimana hai un salva-serie.":""}`};
 if(sc>=40)return{m:"happy",t:`Ci sei quasi: mancano ${miss} punti`,s:ser||"Ogni cosa fatta conta."};
 if(hr<11)return{m:"ok",t:"Buongiorno! Obiettivo di oggi: 70 punti",s:S.cur?`${ser} Non spezzarla proprio oggi.`:"Inizia dalla prima cosa della schermata Adesso."};
 return{m:"ok",t:`Oggi sei a ${sc} punti su ${GOAL}`,s:ser||"Un passo alla volta: la prossima cosa è qui sopra."}}
function znCard(){const z=znMsg(),sc=dstat(iso(today())).sc||0,S=streaks(),L2=lvXP(S.xp);
 return `<section class="card zc"><div class="row" style="gap:12px;align-items:center">${zeno(z.m,76,(()=>{try{if(!sessionStorage.getItem("zw")){sessionStorage.setItem("zw","1");return"wave"}}catch(e){}return undefined})()).replace('class="zn','class="zn'+(!sc&&new Date().getHours()>=12?" zA-sway":""))}<div class="f1"><div class="ey">Zeno · livello ${L2.n} · ${S.xp.toLocaleString("it-IT")} XP</div><h3>${esc(z.t)}</h3><p class="sm mu" style="margin:2px 0 0">${esc(z.s)}</p></div></div><div class="gb"><i style="width:${Math.min(100,100*sc/GOAL)}%"></i></div><div class="xs mu" style="display:flex;justify-content:space-between;margin-top:6px"><button class="lk xs" style="padding:0" onclick="dgSheet()">Obiettivo del giorno: ${Math.min(sc,GOAL)}/${GOAL} ✎</button><span>${S.fzOk?"🧊 Salva-serie disponibile":"🧊 Salva-serie usato questa settimana"}</span></div></section>`}
let pSc=null;
/* reazioni di Zeno: cambiano in base a cosa hai fatto e a quanti punti hai */
let pG=null,zT=null;const zpick=a=>a[Math.floor(Math.random()*a.length)];
// frasi sull'allenamento che cambiano con il profilo «cosa fai?»
const zkOf=k=>{if(k!="e")return ZK[k]||ZK._;const t=typeof tyCur=="function"?tyCur():"";return[...ZK.e,...(ZKT[t]||ZKT.gk)]};
const ZKT={gk:["Un esercizio in meno, un portiere in più.","Pali coperti, gambe pronte."],sq:["Un esercizio in meno alla partita.","La squadra ringrazia."],gara:["Un passo più vicino al traguardo.","Il giorno dell’evento si prepara così."],me:["Più forte di ieri, un esercizio alla volta.","Lo fai per te: vale doppio."],rip:["Ogni minuto conta, davvero.","Ripartire è la parte più difficile: la stai facendo."]};
const ZK={e:["Ripetizione dopo ripetizione.","Così si costruisce."],m:["Pasto segnato, energia in cassa.","Mangiare bene è allenarsi seduti.","Benzina buona."],x:["Annotato. Onestà prima di tutto.","Segnato: i conti tornano."],h:["Piccola abitudine, grande carattere.","Abitudine fatta. Seneca approva.","Un mattone alla volta."],jd:["Giornata esaminata. Ora dormi sereno.","Chi si esamina ogni sera migliora ogni giorno."],fo:["Minuti di studio in banca.","Testa sui libri, piedi per terra."],mr:["In piedi! Il corpo ringrazia.","Pausa attiva fatta."],w:["Peso registrato. Solo dati, niente drammi."],_:["Fatto. Avanti così.","Segnato!"]};
function zKind(o,n){o=o||{};n=n||{};for(const k of["jd","e","m","x","h","fo","mr","w"])if(JSON.stringify(o[k]||null)!==JSON.stringify(n[k]||null))return k;return"_"}
function zReact(sc,d,k){const r=$("zr");if(!r)return;let a,m,t;
 if(d<0){a="shake";m="worried";t="Tolto. Nessun problema, si sistema."}
 else if(sc>=GOAL){a="dance";m="proud";t=zpick(["Oltre l’obiettivo: punti extra!","Già a "+GOAL+" e non ti fermi.","Così si fa la differenza."])}
 else if(sc>=50){a="flip";m="happy";t=`${zpick(zkOf(k))} Mancano ${GOAL-sc} punti!`}
 else if(sc>=25){a="flap";m="happy";t=zpick(zkOf(k))}
 else{a="hop";m="ok";t=zpick(zkOf(k))}
 const sp=sc>=50&&d>0?Array.from({length:sc>=GOAL?10:6},(_,i)=>{const an=i/(sc>=GOAL?10:6)*6.28;return`<i class="zs" style="left:36px;bottom:40px;--dx:${Math.round(Math.cos(an)*60)}px;--dy:${Math.round(Math.sin(an)*50-30)}px;animation-delay:${i*.03}s">${sc>=GOAL?["⭐","✨","🔥"][i%3]:"✨"}</i>`}).join(""):"";
 r.innerHTML=`${zeno(m,72).replace('class="zn','class="zn zA-'+a)}<div class="zb" onclick="zHide()"><b>${esc(t)}</b><span class="xs mu">${sc}/${GOAL} punti oggi</span><div class="zg"><i style="width:${Math.min(100,100*Math.max(0,sc-d)/GOAL)}%"></i></div></div>${d?`<span class="zp">${d>0?"+":""}${d}</span>`:""}${sp}`;
 r.classList.add("on");setTimeout(()=>{const i=r.querySelector(".zg i");if(i)i.style.width=Math.min(100,100*sc/GOAL)+"%"},60);
 sndK(k,d);try{navigator.vibrate&&navigator.vibrate(d<0?15:sc>=50?[15,30,15]:12)}catch(e){}
 clearTimeout(zT);zT=setTimeout(zHide,sc>=50?3200:2400)}
function zHide(){const r=$("zr");if(r)r.classList.remove("on")}
let zPk=0;function zPoke(el){const L=["Eccomi! Orecchie dritte, si parte.","Dicotomia del controllo: pensa a ciò che dipende da te.","Un passo alla volta, ma ogni giorno.","Non serve essere la lepre della favola: basta non fermarsi.","Respira. Poi fai la prossima cosa.","Non devi essere perfetto, devi essere costante.","Tienimi premuto: mi piacciono le coccole."];
 const svg=el.closest?el.closest("svg")||el:el;svg.classList.remove("zA-wig","zA-hop");void svg.getBoundingClientRect();svg.classList.add(zPk%2?"zA-hop":"zA-wig");
 const h=svg.parentNode.querySelector("h3");if(h){h.dataset.o=h.dataset.o||h.textContent;h.textContent=L[zPk%L.length];clearTimeout(svg._t);svg._t=setTimeout(()=>{h.textContent=h.dataset.o},3800)}zPk++;snd("boop");try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
function zPet(svg){svg.classList.add("zpet");const r=svg.getBoundingClientRect();for(let i=0;i<6;i++){const e=document.createElement("i");e.className="zht";e.textContent=["❤️","🧡","✨"][i%3];e.style.left=(r.left+r.width/2-10+(Math.random()*30-15))+"px";e.style.top=(r.top+r.height*.3)+"px";e.style.setProperty("--hx",(Math.random()*80-40)+"px");e.style.animationDelay=i*.08+"s";document.body.appendChild(e);setTimeout(()=>e.remove(),1700)}
 setTimeout(()=>svg.classList.remove("zpet"),1600);snd("pet");try{navigator.vibrate&&navigator.vibrate([10,40,10])}catch(e){}}
/* tocco breve = reazione, pressione lunga = coccole; gli occhi seguono il dito o il mouse */
(()=>{let pt=null,lp=null;document.addEventListener("pointerdown",e=>{const z=e.target.closest&&e.target.closest("svg.zn");if(!z||!z.closest(".zc,.zint"))return;pt=z;lp=setTimeout(()=>{zPet(z);pt=null},550)});
 document.addEventListener("pointerup",e=>{clearTimeout(lp);if(pt){const z=pt;pt=null;zPoke(z)}});document.addEventListener("pointercancel",()=>{clearTimeout(lp);pt=null});
 let raf=0,px=0,py=0;const look=()=>{raf=0;document.querySelectorAll("svg.zn").forEach(z=>{const r=z.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;const cx=r.left+r.width/2,cy=r.top+r.height*.42,dx=px-cx,dy=py-cy,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/260)*2.4;z.querySelectorAll(".zp").forEach(p=>p.style.transform=`translate(${(dx/d*k).toFixed(2)}px,${(dy/d*k).toFixed(2)}px)`)})};
 addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(look)},{passive:true});
 setInterval(()=>{const L=[...document.querySelectorAll(".zc svg.zn,.zint svg.zn")];if(!L.length||document.hidden)return;const z=L[0];if(Math.random()<.5){px=Math.random()*innerWidth;py=Math.random()*innerHeight;look()}else{z.classList.remove("zA-flap");void z.getBoundingClientRect();z.classList.add("zA-flap");setTimeout(()=>z.classList.remove("zA-flap"),1600)}},7000)})();

function cheer(){const S=streaks(),c=$("cel");c.innerHTML=`<div class="cb">${zeno("proud",120)}<h2>Obiettivo del giorno!</h2><p>${flame(S.cur,20)} Serie a ${S.cur} ${S.cur==1?"giorno":"giorni"} · ${S.xp.toLocaleString("it-IT")} XP</p><button class="btn" onclick="$('cel').classList.remove('on')">Continua</button></div>`+Array.from({length:28},(_,i)=>`<i class="cf" style="left:${(i*37)%100}%;animation-delay:${(i%7)*.08}s;background:${["#E8590C","#E3A008","#1F9D55","#2F6FDB","#6C63D9"][i%5]}"></i>`).join("");c.classList.add("on");snd("goal");try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}}
function ckGoal(){if(!hasPlan())return;const ds=iso(today()),sc=dstat(ds).sc||0,nG=JSON.parse(JSON.stringify(st.log[ds]||{}));
 if(pSc!=null){const d=sc-pSc;if(pSc<GOAL&&sc>=GOAL){zHide();setTimeout(()=>{if(!msCheck())cheer()},250)}else if(d)zReact(sc,d,zKind(pG,nG))}pSc=sc;pG=nG}

/* ---------- stoicismo ---------- */
const QS=[
["Alcune cose dipendono da noi, altre no.","Epitteto","Manuale, 1"],
["Non sono i fatti a turbare gli uomini, ma i giudizi che danno sui fatti.","Epitteto","Manuale, 5"],
["Non pretendere che le cose vadano come vuoi tu: vogli che vadano come vanno, e vivrai sereno.","Epitteto","Manuale, 8"],
["Fino a quando rimanderai di pretendere da te il meglio?","Epitteto","Manuale, 51"],
["Se vuoi progredire, accetta di sembrare sciocco riguardo alle cose esterne.","Epitteto","Manuale, 13"],
["Stabilisci fin d’ora un carattere e un modello, e mantienilo sia da solo sia con gli altri.","Epitteto","Manuale, 33"],
["Ogni abitudine si rafforza con le azioni corrispondenti: si diventa camminatori camminando.","Epitteto","Diatribe, II 18"],
["Nessuna cosa grande nasce all’improvviso: nemmeno il grappolo d’uva o il fico.","Epitteto","Diatribe, I 15"],
["Di’ prima a te stesso chi vuoi essere; poi fa’ ciò che devi fare.","Epitteto","Diatribe, III 23"],
["È impossibile imparare ciò che si crede già di sapere.","Epitteto","Diatribe, II 17"],
["All’alba, quando fai fatica ad alzarti, ricorda: mi alzo per fare il lavoro di un essere umano.","Marco Aurelio","Meditazioni, V 1"],
["L’ostacolo all’azione fa avanzare l’azione. Ciò che sbarra la strada diventa la strada.","Marco Aurelio","Meditazioni, V 20"],
["La miglior vendetta è non diventare come chi ti ha fatto il torto.","Marco Aurelio","Meditazioni, VI 6"],
["Guarda dentro di te: dentro c’è la fonte del bene, e zampilla sempre, se continui a scavare.","Marco Aurelio","Meditazioni, VII 59"],
["Se soffri per qualcosa di esterno, non è la cosa a turbarti ma il tuo giudizio su di essa; e cancellarlo dipende da te.","Marco Aurelio","Meditazioni, VIII 47"],
["Basta discutere di come debba essere un uomo buono. Siilo.","Marco Aurelio","Meditazioni, X 16"],
["Non vivere come se avessi davanti diecimila anni. Finché vivi, finché puoi, diventa buono.","Marco Aurelio","Meditazioni, IV 17"],
["Compi ogni azione come se fosse l’ultima della tua vita.","Marco Aurelio","Meditazioni, II 5"],
["Occupati di poche cose, se vuoi stare in pace.","Marco Aurelio","Meditazioni, IV 24"],
["Non lasciarti turbare dal futuro: lo affronterai, se dovrai, con la stessa ragione che usi per il presente.","Marco Aurelio","Meditazioni, VII 8"],
["Sii come il promontorio contro cui si infrangono di continuo le onde: resta saldo.","Marco Aurelio","Meditazioni, IV 49"],
["Ognuno ama se stesso più di tutti, ma dà più peso all’opinione altrui che alla propria.","Marco Aurelio","Meditazioni, XII 4"],
["Le cose non toccano l’anima: il turbamento nasce solo dall’opinione interiore.","Marco Aurelio","Meditazioni, IV 3"],
["Al mattino di’ a te stesso: incontrerò l’ingrato, l’arrogante, l’invidioso. Nessuno di loro può farmi danno.","Marco Aurelio","Meditazioni, II 1"],
["Non è che abbiamo poco tempo: è che ne perdiamo molto.","Seneca","La brevità della vita, 1"],
["Soffriamo più spesso nell’immaginazione che nella realtà.","Seneca","Lettere a Lucilio, 13"],
["Nessun vento è favorevole per chi non sa in quale porto vuole andare.","Seneca","Lettere a Lucilio, 71"],
["Se vivi secondo natura non sarai mai povero; se secondo l’opinione, mai ricco.","Seneca","Lettere a Lucilio, 16"],
["Ho cominciato a essere amico di me stesso.","Seneca","Lettere a Lucilio, 6"],
["Chi è dappertutto non è da nessuna parte.","Seneca","Lettere a Lucilio, 2"],
["Il più grande rimedio all’ira è il rinvio.","Seneca","L’ira, II 29"],
["Devi cambiare animo, non cielo.","Seneca","Lettere a Lucilio, 28"],
["Il fuoco mette alla prova l’oro, le avversità gli uomini forti.","Seneca","La provvidenza, 5"],
["Mentre si rimanda, la vita passa.","Seneca","Lettere a Lucilio, 1"],
["Rivendica te stesso a te stesso, e il tempo che finora ti veniva tolto raccoglilo e custodiscilo.","Seneca","Lettere a Lucilio, 1"],
["Riserva alcuni giorni in cui accontentarti di pochissimo, e chiediti: è questo che temevo?","Seneca","Lettere a Lucilio, 18"],
["Frequenta chi può renderti migliore; accogli chi tu puoi rendere migliore.","Seneca","Lettere a Lucilio, 7"],
["Ogni sera esamino tutta la mia giornata e ripercorro ciò che ho fatto e detto.","Seneca","L’ira, III 36"],
["Il benessere si raggiunge a piccoli passi, ma non è affatto una piccola cosa.","Zenone di Cizio","da Diogene Laerzio, VII 26"],
["Abbiamo due orecchie e una bocca, per ascoltare di più e parlare di meno.","Zenone di Cizio","da Diogene Laerzio, VII 23"]];
const LS=[
{t:"La dicotomia del controllo",i:"Il cuore dello stoicismo: separa ciò che dipende da te (giudizi, scelte, azioni, impegno) da ciò che non dipende da te (risultato, meteo, arbitro, opinioni altrui). La serenità nasce dal mettere tutta l’energia nella prima colonna.",p:"Davanti a ogni fastidio di oggi chiediti: dipende da me? Se no, lascialo andare; se sì, agisci."},
{t:"Giudizi, non fatti",i:"Un evento è neutro finché non ci aggiungi un’etichetta. «Ho perso» è un fatto; «è una tragedia» è un giudizio. Lo stoico allena lo spazio tra ciò che accade e ciò che pensa.",p:"Scrivi un fatto che ti ha infastidito, poi riscrivilo togliendo ogni aggettivo."},
{t:"Le quattro virtù",i:"Saggezza (vedere le cose come sono), coraggio (fare ciò che è giusto anche quando costa), giustizia (agire bene verso gli altri), temperanza (misura in tutto). Per gli stoici sono l’unico vero bene.",p:"Scegli una delle quattro e cerca un’occasione concreta per praticarla prima di sera."},
{t:"Premeditatio malorum",i:"Immaginare in anticipo ciò che può andare storto toglie all’imprevisto il suo potere di sorprenderti. Non è pessimismo: è preparazione.",p:"Prima di un impegno importante, immagina 2 ostacoli possibili e come risponderai."},
{t:"L’esame serale",i:"Seneca ogni sera ripercorreva la giornata: cosa ho fatto bene? dove ho sbagliato? cosa posso migliorare? Senza processi, con lo sguardo di un buon allenatore.",p:"Stasera completa l’esame serale nell’app. Sii onesto e gentile con te stesso."},
{t:"Memento mori",i:"Ricordare che il tempo è limitato non è cupo: rende preziosa ogni giornata e toglie peso alle cose futili.",p:"Fai una cosa importante che stai rimandando. Oggi, non «quando avrò tempo»."},
{t:"Amor fati",i:"Non solo accettare ciò che accade, ma amarlo come materiale per crescere. Un infortunio, una sconfitta, un imprevisto: tutto può diventare allenamento del carattere.",p:"Pensa a una difficoltà recente e trova un modo in cui ti sta rendendo più forte."},
{t:"La visione dall’alto",i:"Marco Aurelio immaginava di guardare la Terra dall’alto: città, folle, dispute minuscole. Allargare lo sguardo ridimensiona ansie e orgoglio.",p:"Quando qualcosa ti agita, chiudi gli occhi per 30 secondi e guarda la scena dall’alto."},
{t:"Il disagio volontario",i:"Seneca consigliava di vivere ogni tanto con pochissimo, per scoprire che ciò che temiamo è sopportabile. Chi si allena al disagio non ne è schiavo.",p:"Scegli un piccolo disagio: doccia fredda finale, niente caffè, scale invece dell’ascensore."},
{t:"La clausola di riserva",i:"Lo stoico agisce con tutto l’impegno ma aggiunge: «se nulla lo impedisce». Ti tieni l’intenzione, lasci andare la pretesa sul risultato.",p:"Davanti ai piani di oggi aggiungi mentalmente: «se nulla lo impedisce»."},
{t:"L’ostacolo è la via",i:"Ciò che blocca l’azione diventa occasione per un’altra virtù: se non posso vincere, posso essere paziente; se non posso allenarmi, posso recuperare bene.",p:"Prendi l’ostacolo più fastidioso di oggi e chiediti quale virtù ti permette di allenare."},
{t:"Il tempo è l’unica cosa nostra",i:"Per Seneca tutto ci è prestato tranne il tempo, eppure è ciò che regaliamo più facilmente a chiunque. Custodirlo è un atto di rispetto verso se stessi.",p:"Individua un ladro di tempo (app, notifiche, abitudine) e limitalo oggi."},
{t:"Rispondere, non reagire",i:"L’ira è una follia breve. Il rimedio più grande è il rinvio: lascia passare l’onda prima di parlare o agire.",p:"Se ti senti irritato, conta fino a 10 e rispondi solo dopo un respiro lungo."},
{t:"I cerchi di Ierocle",i:"Immagina cerchi concentrici: tu, famiglia, amici, concittadini, umanità. Lo stoico prova ad avvicinare i cerchi esterni al centro: tratta gli estranei come vicini.",p:"Fai un gesto gentile per qualcuno fuori dalla tua cerchia stretta."},
{t:"Il modello interiore",i:"Gli stoici si chiedevano: come agirebbe qui Catone, o Socrate? Avere un modello rende le scelte più chiare e alza l’asticella.",p:"Scegli il tuo modello e consultalo in una decisione di oggi."},
{t:"Temperanza a tavola",i:"Il cibo è uno dei primi terreni per allenare la misura. Musonio Rufo: mangia per nutrirti, non per il piacere della gola. La dieta diventa pratica di carattere.",p:"Rispetta le porzioni del piano oggi e mangia un pasto senza schermi, con attenzione."},
{t:"Il corpo come strumento",i:"Musonio insegnava che la fatica fisica tempra anche l’anima: sopportare freddo, caldo e sforzo allena coraggio e costanza. L’allenamento è filosofia praticata.",p:"Nell’ultimo sforzo di oggi, mantieni la qualità anche quando costa."},
{t:"Il presente basta",i:"Il passato non c’è più, il futuro non c’è ancora: puoi agire solo ora. Concentrati sul compito che hai davanti, fatto bene.",p:"Scegli un compito e fallo con attenzione totale, senza saltare ad altro."},
{t:"Gli indifferenti",i:"Salute, denaro, fama sono «indifferenti preferibili»: è bene averli, ma non sono il bene. Il valore di una persona sta nel carattere, non nei possessi.",p:"Nota quando misuri il tuo valore con qualcosa di esterno e correggi il pensiero."},
{t:"Le opinioni altrui",i:"Marco Aurelio si stupiva di quanto ci importi più il giudizio degli altri che il nostro. Le opinioni altrui non dipendono da te: la tua condotta sì.",p:"Oggi fai una scelta giusta senza cercare approvazione o like."},
{t:"La disciplina dell’assenso",i:"Epitteto: non dare subito il tuo assenso alle impressioni. «Aspetta, impressione: fammi vedere chi sei.» È il muscolo che separa reazione e scelta.",p:"Alla prima impressione forte di oggi, fermati e chiediti se è vera, completa, utile."},
{t:"La disciplina del desiderio",i:"Desiderare solo ciò che dipende da te ed evitare solo ciò che è davvero male (i vizi). Così niente può frustrarti davvero.",p:"Trasforma un desiderio esterno («voglio vincere») in uno interno («voglio dare tutto»)."},
{t:"La disciplina dell’azione",i:"Agire per il bene comune, con giustizia e con la riserva. L’azione stoica non è passiva: è impegno totale, senza attaccamento al risultato.",p:"Fai una cosa utile per chi ti sta intorno senza che te la chiedano."},
{t:"Si diventa ciò che si ripete",i:"Per Epitteto il carattere è fatto di abitudini: ogni azione rafforza una tendenza. Le spunte quotidiane in questa app sono voti per la persona che vuoi diventare.",p:"Completa tutte le abitudini di oggi: ogni spunta è un voto."},
{t:"Scrivere per se stessi",i:"Le Meditazioni erano appunti che Marco Aurelio scriveva a se stesso, non per un pubblico. Scrivere chiarisce il pensiero e fissa i principi.",p:"Nell’esame serale scrivi un principio che vuoi ricordare domani."},
{t:"Tutto è in prestito",i:"Epitteto: non dire mai «l’ho perso», ma «l’ho restituito». Persone, cose, forma fisica: goderne senza possederle rende grati e liberi.",p:"Elenca tre cose che hai «in prestito» oggi e per cui sei grato."},
{t:"Il mattino stoico",i:"Marco Aurelio preparava la giornata già all’alba: incontrerò difficoltà e persone difficili, ma niente può costringermi ad agire male. Ci si prepara prima, non durante.",p:"Domattina, prima del telefono, dedica 1 minuto a preparare la tua giornata."},
{t:"Piccoli passi",i:"Zenone: il benessere si raggiunge a piccoli passi, ma non è una piccola cosa. La costanza batte l’intensità: meglio 1% ogni giorno che 100% una volta.",p:"Scegli il passo più piccolo possibile verso un obiettivo e fallo subito."},
{t:"Il prokoptōn",i:"Gli stoici chiamavano prokoptōn «chi progredisce»: non il saggio perfetto, ma chi cade, si rialza e migliora. Sbagliare fa parte del percorso.",p:"Ripensa a un errore recente: cosa ti ha insegnato? Annotalo stasera."},
{t:"Rivedere il percorso",i:"Ogni tanto lo stoico si ferma a guardare la strada fatta: quali principi sono diventati abitudine? Quali restano teoria? Poi si riparte dal primo.",p:"Apri la sezione Percorso e guarda il mese: quale abitudine vuoi consolidare ora?"}];
const BASICS=`<p>Lo stoicismo è una filosofia pratica nata ad Atene con Zenone (circa 300 a.C.) e vissuta a Roma da Seneca, Epitteto e Marco Aurelio. Non è un insieme di idee da sapere, ma un <b>allenamento quotidiano del carattere</b>, come la palestra lo è per il corpo.</p>
<h4>I tre pilastri</h4><p><b>1. Controllo.</b> Separa ciò che dipende da te (giudizi, scelte, azioni) da ciò che non dipende da te. Investi solo nella prima parte.<br><b>2. Virtù.</b> L’unico vero bene è agire con saggezza, coraggio, giustizia e temperanza. Tutto il resto è secondario.<br><b>3. Natura.</b> Accetta il corso degli eventi (amor fati) e vivi da membro di una comunità più grande.</p>
<h4>La giornata dello stoico</h4><p><b>Mattino</b>: preparati alla giornata e leggi la lezione.<br><b>Durante il giorno</b>: fermati sulle impressioni prima di reagire; pratica l’esercizio del giorno.<br><b>Sera</b>: esame serale, cioè tre domande, due minuti, nessun processo.</p>
<h4>Come usare questo percorso</h4><p>Ogni giorno trovi una lezione nuova (ciclo di 30 lezioni) con una pratica concreta. Spunta «Pratica stoica del giorno» quando l’hai fatta e chiudi la giornata con l’esame serale. Il punteggio del Percorso tiene conto anche di questo.</p>`;

/* ---------- stato ---------- */
function fresh(plan){const t=today(),p=plan==null?null:plan;const hb=clone((typeof p=="string"?TPL[p]:p||BASE).habits||BASE.habits);
 return{v:3,start:iso(t),plan:p,log:{},lg:{},wt:{},ms:{},ts:{},sp:{},cup:{},hb,ft:null,set:{tt:"18:30",sd:6,kt:0,th:"auto",ps:iso(mon(t)),wf:"09:00",wt:"18:00",wd:[1,2,3,4,5]}}}
function mig(s,defPlan){if(!s||typeof s!="object")return fresh(defPlan);
 if(s.v==2||s.v==3){const f=fresh(s.plan!==undefined?s.plan:defPlan);for(const k in f)if(s[k]===undefined)s[k]=f[k];s.set={...f.set,...s.set};
  if(s.v==2){s.v=3;s.hb.forEach(h=>{if(h.id=="h3"&&/Mobilità o stretching/.test(h.n)){h.id="hp";h.n="Postura 5’: chin tuck al muro + dead bug";h.i="🧍"}})}
  return s}
 const n=fresh(defPlan);
 if(s.l)for(const k in s.l){const v=parseFloat(String(s.l[k]).replace(",","."));const id=k.split("|").pop();if(v>0)(n.lg[id]=n.lg[id]||{})["0000-00-00"]=v}
 return n}
// chiavi di salvataggio: "zf…" (Zeno Fit). Le vecchie "egk…" (Elite GK) si spostano una volta sola, senza perdere dati.
(()=>{try{for(const[o,n]of[["egk","zf"],["egkp","zfp"],["egkpush","zfpush"]]){const v=LST.getItem(o);if(v!=null){if(LST.getItem(n)==null)LST.setItem(n,v);LST.removeItem(o)}}}catch(e){}})();
let st=mig((()=>{try{return JSON.parse(LST.getItem("zf"))}catch(e){return null}})(),"gk");
let me=null;try{prof=JSON.parse(LST.getItem("zfp"))}catch(e){}
const G=ds=>st.log[ds]||{};
const L=ds=>st.log[ds]||(st.log[ds]={});
let pt;
function sv(){prune();gSync();ckGoal();xwSync();try{st.rm=remCalc()}catch(e){}try{LST.setItem("zf",JSON.stringify(st))}catch(e){}clearTimeout(pt);if(me)pt=setTimeout(()=>api("state","PUT",st).then(planSync),700)}
function planSync(r){if(!r||!r.ok||r.d.plan===undefined)return;r.d=cln(r.d)||{};st.plan=r.d.plan;st.planRev=r.d.planRev;st.planBy=r.d.planBy;st.planAt=r.d.planAt;if(r.d.hb)st.hb=r.d.hb;build();try{LST.setItem("zf",JSON.stringify(st))}catch(e){}draw(1);toast("Il tuo piano è stato aggiornato ✓")}
function prune(){const t=today();const run=(keep,jk)=>{const a=iso(addD(t,-keep)),b=iso(addD(t,-jk));
  for(const d in st.log){const o=st.log[d];if(d<a&&!o.z){const z=zOf(d),j=o.j;st.log[d]=j?{z,j}:{z}}if(st.log[d].j&&d<b)delete st.log[d].j}};
 run(45,120);
 for(const id in st.lg){const ks=Object.keys(st.lg[id]).sort();ks.slice(0,Math.max(0,ks.length-40)).forEach(k=>delete st.lg[id][k])}
 const s3=iso(addD(t,-21));for(const k in st.sp)if(k<s3)delete st.sp[k];
 if(JSON.stringify(st).length>180000)run(20,45)}

/* ---------- lavoro: micro-reset posturali ---------- */
function workInfo(ds){const W=PL().work;if(!W)return null;const d=pd(ds);if(!(st.set.wd||[]).includes(d.getDay()))return null;
 const a=tH(st.set.wf),b=tH(st.set.wt);if(b<=a)return null;const n=Math.max(1,Math.floor((b-a)*60/W.every));const g=G(ds);return{W,a,b,n,done:Math.min(n,g.mr||0)}}

/* ---------- punteggio ---------- */
function dstat(ds){const o=st.log[ds];
 if(o&&o.z){const z=o.z;return{sc:z[0],kc:z[1],kt:z[2],sl:z[3],wo:z[4],hb:z[5],j:z[6],mp:z[7]??0,fo:z[8]??-1}}
 const p=PL(),Wt=p.w||GK.w,d=pd(ds),g=o||{},ex=exOf(d,ds),sl=slots(d,ds);
 const wo=ex.length?Math.round(100*ex.filter(e=>g.e&&g.e[e.id]).length/ex.length):-1;
 const mm=sl.filter(s=>g.m&&g.m[s.id]);
 const kc=mm.reduce((a,s)=>a+s.k,0)+(g.x||[]).reduce((a,x)=>a+(+x[1]||0),0);
 const kt=st.set.kt>0?+st.set.kt:sl.reduce((a,s)=>a+s.k,0);
 const mp=sl.length?mm.length/sl.length:-1;
 const wi=workInfo(ds);const nh=st.hb.length+(wi?1:0);
 const hb=nh?Math.round(100*(st.hb.filter(h=>g.h&&g.h[h.id]).length+(wi?wi.done/wi.n:0))/nh):-1;
 const slh=g.sl?+g.sl.h||0:0;
 const fo=p.focus?Math.min(100,Math.round(100*(g.fo||0)/(p.focus.goal||60))):-1;
 let W=0,S=0;const ad=(w,v)=>{if(w>0){W+=w;S+=w*v}};
 if(wo>=0)ad(Wt.wo,wo/100);if(mp>=0)ad(Wt.m,mp);if(hb>=0)ad(Wt.hb,hb/100);ad(Wt.sl,slh?Math.min(1,slh/7.5):0);ad(Wt.j,g.jd?1:0);if(fo>=0)ad(Wt.fo,fo/100);
 return{sc:W?Math.round(100*S/W):0,kc,kt,sl:slh,wo,hb,mp:mp<0?-1:Math.round(mp*100),j:g.jd?1:0,fo}}
const zOf=ds=>{const s=dstat(ds);return[s.sc,s.kc,s.kt,s.sl,s.wo,s.hb,s.j,s.mp,s.fo]};
const inR=ds=>ds>=st.start&&ds<=iso(today());
/* serie con un «salva-serie» per settimana, punti esperienza (XP = punti del giorno) e livelli */
let GOAL=70; // obiettivo di oggi; lo storico delle scelte è in st.set.dg (vedi game.js)
function streaks(){let run=0,best=0,full=0,xp=0,xpW=0;const t=today(),ts=iso(t),wk=iso(mon(t)),fz={};let d=pd(st.start),last=null;
 while(d<=t){const ds=iso(d),sc=dstat(ds).sc||0;xp+=sc;if(iso(mon(d))==wk)xpW+=sc;
  if(sc>=gOn(ds)){run++;full++;best=Math.max(best,run)}
  else if(ds!=ts){const k=iso(mon(d));if(run>0&&!fz[k]){fz[k]=ds;last=ds}else run=0}
  d=addD(d,1)}
 return{cur:run,best,full,xp,xpW,fzOk:!fz[wk],fzLast:last,fzWeek:fz[wk]||null}}
const lvT=n=>50*n*(n-1);
function lvXP(xp){let n=1;while(lvT(n+1)<=xp)n++;return{n,a:lvT(n),b:lvT(n+1)}}
const LV=[[0,"Novizio","🌱"],[7,"Discepolo","📜"],[30,"Prokoptōn","🏛️"],[90,"Praticante","⚔️"],[180,"Costante","🛡️"],[365,"Saggio in cammino","🦉"]];
function level(full){let i=0;LV.forEach((l,k)=>{if(full>=l[0])i=k});return{i,l:LV[i],nx:LV[i+1]}}
const scC=s=>s>=70?"var(--ok)":s>=40?"var(--am)":"var(--ac)";
const heat=s=>s==null?"var(--trk)":s<=0?"rgba(232,89,12,.18)":`rgba(var(--okr),${s>=85?1:s>=70?.75:s>=50?.48:.24})`;

/* ---------- semaforo del giorno ---------- */
const SEM={g:["🟢","Verde","scheda piena."],y:["🟡","Giallo","una serie in meno per esercizio e RIR +1."],r:["🔴","Rosso","solo mobilità e camminata."]};
function semOf(ds){if(!PL().sem)return null;const g=G(ds);if(!g.sl)return null;if(g.bad)return"r";if((+g.sl.h||0)<6||(+g.dm||0)>=4)return"y";return"g"}
const semBox=ds=>{const s=semOf(ds);if(!s)return"";const x=SEM[s];return `<div class="sem ${s}"><span>${x[0]}</span><span><b>Semaforo ${x[1]}:</b> ${x[2]}</span></div>`};

/* ---------- spesa: ciclo settimanale ---------- */
const spKey=()=>{const t=today();return iso(addD(t,-((t.getDay()-st.set.sd+7)%7)))};
const spGet=()=>st.sp[spKey()]||{i:{},d:0};
const spL=()=>st.sp[spKey()]||(st.sp[spKey()]={i:{},d:0});
function spDone(){const s=spGet();if(s.d)return true;const it=agg(ORD);return it.length>0&&it.every(x=>s.i[x[0]])}

/* ---------- misure ---------- */
function lastOf(obj,key){const ks=Object.keys(obj).filter(k=>obj[k]&&obj[k][key]!=null).sort();const k=ks.pop();return k?{d:k,v:obj[k][key]}:null}
function wAvg(endDs){const e=pd(endDs),vs=[];for(let i=0;i<7;i++){const k=iso(addD(e,-i));if(st.wt[k])vs.push(+st.wt[k])}return vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:null}
function goalCur(gl){if(gl.id=="peso"){const lw=Object.keys(st.wt).sort().pop();return lw?{d:lw,v:wAvg(lw)}:null}return lastOf(st.ms,gl.id)}
const lastTest=()=>{const ks=Object.keys(st.ts).sort();return ks.pop()||null};

/* ---------- studio / obiettivo primario ---------- */
const foMin=()=>st.ft?Math.floor((Date.now()-st.ft.t)/60000):0;

/* ---------- "Adesso": cosa ti tocca fare ---------- */
function nowItems(){const p=PL(),t=today(),ds=iso(t),wd=t.getDay(),g=G(ds),h=nowH(),I=[],LTR=[],tt=ttH(),S=ses(t,ds),ex=exOf(t,ds),sl=slots(t,ds),mm=g.m||{};
 const night=h>=23||h<5,sm=semOf(ds);
 if(st.ft){const m=foMin();I.push({p:99,ic:p.focus?p.focus.ic:"📚",t:`${p.focus?p.focus.n:"Sessione"} in corso · ${m} min`,s:"Concentrazione piena: telefono lontano.",a:"foStop()",b:"Termina la sessione",tone:"hot"})}
 if(night)I.push({p:100,ic:"🌙",t:"È ora di dormire",s:"Il recupero è allenamento: spegni gli schermi e vai a letto.",tone:"night"});
 else if(h>=22.5)I.push({p:70,ic:"🛏️",t:"Tra poco a letto",s:"Luci basse, niente telefono: prepara la notte.",tone:"night"});
 if(!g.sl&&h>=5&&h<22.5)I.push({p:h<11?84:h<16?55:42,ic:p.sem?"🚦":"😴",t:p.sem?"Check-in del mattino":"Com’è andato il sonno?",s:p.sem?"Sonno e indolenzimento: decidono il semaforo dell’allenamento.":"Registralo in 5 secondi.",a:"sleepS()",b:p.sem?"Fai il check-in":"Registra il sonno"});
 if(p.weeks&&!st.wt[ds]&&h>=5&&h<11)I.push({p:52,ic:"⚖️",t:"Pesata a digiuno",s:"Dopo il bagno. Conta la media della settimana, non il singolo giorno.",a:"wtS()",b:"Registra il peso"});
 if(ex.length){const n=ex.length,dn=ex.filter(e=>g.e&&g.e[e.id]).length,started=g.ws||dn>0,T=S.n,sx=sm?` ${SEM[sm][0]} ${SEM[sm][1]}: ${SEM[sm][2]}`:"";
  if(dn<n){if(started)I.push({p:96,ic:"⚡",t:`${T} in corso · ${dn}/${n}`,s:"Riprendi da dove eri rimasto."+sx,a:"fstart()",b:"Riprendi l’allenamento",tone:"hot"});
   else if(!night&&h>=tt)I.push({p:91,ic:"⏰",t:`${T}: si partiva alle ${hm(tt)}`,s:S.s+sx,a:"fstart()",b:"Inizia ora",tone:"hot"});
   else if(h>=tt-.75)I.push({p:89,ic:"🔥",t:`${T} alle ${hm(tt)}`,s:"Tra poco si parte: preparati."+sx,a:"fstart()",b:"Inizia adesso"});
   else LTR.push({at:tt,ic:"🏋️",t:T,s:S.s})}
  else I.push({p:30,ic:"✅",t:`${T} completato`,s:"Lavoro fatto. Ora recupera bene.",tone:"ok"})}
 sl.forEach(s=>{const dn=mm[s.id];
  if(s.post){if(ex.length&&ex.every(e=>g.e&&g.e[e.id])&&!dn)I.push({p:87,ic:s.ic,t:s.n,s:s.t,k:s.k,a:`tm('${ds}','${s.id}')`,b:"Fatto ✓"});return}
  if(dn)return;
  if(h>=s.h[0]&&h<s.h[1])I.push({p:s.rel=="pre"?90:86,ic:s.ic,t:NOWT[s.id]||("È ora: "+s.n.toLowerCase()),s:s.t,k:s.k,a:`tm('${ds}','${s.id}')`,b:"Fatto ✓"});
  else if(h<s.h[0])LTR.push({at:s.h[0],ic:s.ic,t:s.n,s:s.t});
  else if(h-s.h[1]<2.5&&!night)I.push({p:45,ic:s.ic,t:`${s.n}: l’hai fatto?`,s:"Se sì, segnalo per tenere il conto delle calorie.",a:`tm('${ds}','${s.id}')`,b:"Segna come fatto"})});
 supOf(t,ds).forEach(x=>{if(g.su&&g.su[x.id])return;if(h>=x.h&&h<x.h+1.5)I.push({p:70,ic:"💊",t:`${x.n}${x.dose?" · "+x.dose:""}`,s:x.no||"Integratore del piano",a:`tsu('${ds}','${x.id}')`,b:"Preso ✓"});else if(h<x.h)LTR.push({at:x.h,ic:"💊",t:x.n,s:x.dose||""})});
 rtOf(t,ds).forEach(r=>{if(g.rt&&g.rt[r.id])return;if(h>=r.h&&h<r.h+2&&!night)I.push({p:84,ic:"⏱️",t:r.n,s:(r.steps||[]).length+" passaggi"+(r.no?" · "+r.no:""),a:`rtS('${ds}','${r.id}')`,b:"Avvia"});else if(h<r.h)LTR.push({at:r.h,ic:"⏱️",t:r.n,s:(r.steps||[]).length+" passaggi"})});
 const wi=workInfo(ds);
 if(wi&&!night&&h>=wi.a&&h<wi.b&&wi.done<wi.n){const last=g.mrt?new Date(g.mrt):null,lastH=last&&iso(last)==ds?last.getHours()+last.getMinutes()/60:wi.a,due=lastH+wi.W.every/60;
  if(h>=due)I.push({p:78,ic:"🧍",t:`${wi.W.n} · ${wi.done+1}/${wi.n}`,s:wi.W.t,a:"mrDone()",b:"Fatto (2’) ✓"});else LTR.push({at:due,ic:"🧍",t:wi.W.n,s:wi.W.t})}
 if(p.focus&&!st.ft&&!night&&h>=8&&h<21.5){const m=g.fo||0,gl=p.focus.goal;if(m<gl)I.push({p:h<20?64:48,ic:p.focus.ic,t:`${p.focus.n}: ${m} di ${gl} minuti`,s:`Una sessione da ${p.focus.len[0]} minuti ti avvicina all’obiettivo.`,a:`foStart()`,b:`Avvia ${p.focus.len[0]} min`})}
 if(PL().shop&&!spDone()&&!night){const it=agg(ORD),sp=spGet(),c=it.filter(x=>sp.i[x[0]]).length,dsd=(wd-st.set.sd+7)%7;
  I.push({p:dsd==0?80:dsd<=2?62:40,ic:"🛒",t:dsd==0?"Oggi è il giorno della spesa":"Spesa settimanale da fare",s:`${it.length} articoli · ${c} già presi`,a:"go('p')",b:"Apri la lista"})}
 if(h>=20.5&&!night&&!g.jd)I.push({p:74,ic:"🏛️",t:"Esame serale",s:"Tre domande, due minuti: così si chiude la giornata da stoico.",a:"jourS()",b:"Inizia l’esame"});
 else if(h<20.5&&!g.jd)LTR.push({at:21,ic:"🏛️",t:"Esame serale",s:"Tre domande di Seneca"});
 const ho=st.hb.filter(x=>!(g.h&&g.h[x.id]));if(h>=18&&!night&&ho.length)I.push({p:50,ic:"✳️",t:`${ho.length} abitudin${ho.length==1?"e":"i"} ancora apert${ho.length==1?"a":"e"}`,s:ho.map(x=>x.n).join(" · "),a:"jump('hab')",b:"Vedi"});
 const vg=(p.goals||[]).find(x=>x.every);if(vg&&!night&&h>=6&&h<12){const l=lastOf(st.ms,vg.id);if(!l||dd(pd(l.d),t)>=vg.every)I.push({p:36,ic:"📏",t:`Misura: ${vg.n.toLowerCase()}`,s:"Stesso punto, a fine espirazione. Una volta ogni 2 settimane.",a:"msS()",b:"Registra la misura"})}
 if(p.tests&&!night&&h>=7&&h<21){const lt=lastTest();if(dd(pd(lt||st.set.ps),t)>=p.tests.every)I.push({p:34,ic:"🧪",t:"Test di controllo (ogni 4 settimane)",s:p.tests.list.map(x=>x.n).join(" · "),a:"tsS()",b:"Registra i test"})}
 const rw=p.reward;if(rw&&!g.rw){const sc=dstat(ds).sc;if(sc>=rw.min)I.push({p:76,ic:rw.ic,t:`Premio sbloccato: ${rw.n}`,s:`Hai raggiunto ${sc} punti oggi. Te lo sei guadagnato.`,a:`rwTake()`,b:"Riscattato ✓",tone:"ok"})}
 if(!night&&h<23)LTR.push({at:23,ic:"🌙",t:"A letto",s:"Obiettivo 7,5 ore di sonno"});
 I.sort((a,b)=>b.p-a.p);LTR.sort((a,b)=>a.at-b.at);
 const hero=I[0]||{ic:"🧭",t:"Tutto in ordine",s:LTR[0]?`Prossimo: ${LTR[0].t} alle ${hm(LTR[0].at)}`:"Giornata chiusa. Riposa.",tone:"ok"};
 return{hero,also:I.slice(1,4),later:LTR}}
