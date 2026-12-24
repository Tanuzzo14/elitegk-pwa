"use strict";
// Contenuti fissi della cabina di regia: tracce delle interviste, ipotesi iniziali, concetti del master.
// I riferimenti ai materiali sono i file del repository MYIG-REELS (sources/polimi-gsom).

// --- materiali del master (per il ripasso)
const MAT={
 met1:"Pini, 01_Metriche di Marketing e Ricerche di Mercato",
 met3:"Pini, 03_Metriche di Marketing e Ricerche di Mercato (70 anni di metriche)",
 met4:"Pini, 04_Metriche di Marketing (digital e omnicanale)",
 ins:"Pini, 02_Insight (In search of insights)",
 mm:"Pini, 01_Marketing Management",
 pm:"Cellini, 01_Product Management",
 srv:"Cellini, Marketing dei servizi 2026",
 lean:"Ghezzi, Syllabus Digital Business Model Design (Lean Startup)",
 bp:"Garitta, Business Plan – Previsioni economico-finanziarie (dic. 2025)"
};

// --- concetti da ripassare: cosa dice il corso e dove lo usi nella cabina di regia
const CONC=[
 {id:"lean",t:"Lean Startup e validated learning",m:"lean",k:"Metodo",
  b:"Una startup non esegue un business plan: cerca un modello che funzioni. Scrivi le ipotesi, le metti alla prova con il minimo sforzo (interviste, pilota) e impari da dati veri. Strumenti: Business Model Canvas, Value Proposition Canvas, Lean Canvas, customer development.",
  u:"Sezione Ipotesi: ogni ipotesi ha un criterio, le interviste la confermano o la smentiscono."},
 {id:"ins4r",t:"Insight e regola delle 4R",m:"ins",k:"Ricerca",
  b:"Un insight è una verità nascosta che guida il comportamento. Non lo danno i clienti: lo costruisci tu interpretando i dati. È valido se ha le 4R: Reality (una verità profonda), Relevance (rilevante per il tuo settore), Resonance (tocca davvero il cliente), Reaction (porta a un’idea che batte la concorrenza).",
  u:"Sintesi di ogni intervista: scrivi l’insight e controlla le 4R."},
 {id:"emp",t:"Empathy Map",m:"ins",k:"Ricerca",
  b:"Mappa cosa la persona vede, sente, pensa e prova, dice e fa, e quali sono i suoi pain e gain. Serve a vedere il mondo dal suo punto di vista prima di proporre soluzioni.",
  u:"Ogni intervista ha la sua Empathy Map; in Interviste trovi quella di tutte le interviste insieme."},
 {id:"src",t:"Fonti per capire il cliente",m:"ins",k:"Ricerca",
  b:"Tre livelli di zoom: grandangolo (scenario e trend), medio (categoria), primo piano (prodotto). Le fonti: analisi di scenario, CRM e dati cliente, ricerche qualitative e quantitative, osservazione etnografica, ascolto dei social.",
  u:"Mercato è il grandangolo, Lead e sondaggio il medio, le interviste il primo piano."},
 {id:"dog",t:"Dogmi e inerzia cognitiva",m:"ins",k:"Ricerca",
  b:"Le organizzazioni hanno convinzioni mai verificate (“il nostro cliente è…”), che portano a errori storici, come il rifiuto dei Beatles da parte di Decca. Il corso propone di mapparle per impatto e diffusione.",
  u:"Le ipotesi sono i tuoi dogmi messi per iscritto, per poterli smentire."},
 {id:"val",t:"Valore per il cliente: V = B − C",m:"pm",k:"Strategia",
  b:"Il valore è dato dai benefici percepiti meno i sacrifici (prezzo, costi di acquisizione, costi operativi). È competitivo solo se supera quello dei concorrenti sui fattori più importanti per il cliente ed è percepito come tale. La concorrenza che conta è quella percepita.",
  u:"In Mercato, il primo concorrente è “Excel, PDF e WhatsApp”: per il professionista non costa niente, salvo il tempo."},
 {id:"b2b",t:"Marketing B2B e domanda derivata",m:"mm",k:"Strategia",
  b:"Nel B2B la domanda è derivata: l’azienda compra per servire i propri clienti. Il processo d’acquisto è più complesso e la segmentazione è più critica per la relazione.",
  u:"Il PT paga Gino Fit se i suoi clienti restano e ottengono risultati: vendi aderenza, non un’app."},
 {id:"srv",t:"Marketing dei servizi",m:"srv",k:"Strategia",
  b:"I servizi sono intangibili e il valore si misura sulla relazione (valore del cliente nel tempo, base clienti), non solo su quota e prezzo. Persone, processi ed evidenza fisica decidono soddisfazione e fedeltà.",
  u:"La conversione dei piani fatta da voi è un servizio: è la tua evidenza fisica nel pilota."},
 {id:"share",t:"Quote di mercato",m:"met1",k:"Metriche",
  b:"Quota a volume (unità vendute su totale), a valore (fatturato su totale, risente del prezzo), relativa (la tua quota su quella del concorrente più grande). Si calcola sul mercato servito, cioè quello in cui competi davvero.",
  u:"Ancora non calcolabile: non esistono quote pubbliche dei software per PT in Italia."},
 {id:"hhi",t:"Concentrazione: top 3 e Herfindahl",m:"met1",k:"Metriche",
  b:"Indice di concentrazione: somma delle quote dei primi tre. Herfindahl H: somma dei quadrati delle quote, da 0 (concorrenza perfetta) a 1 (monopolio). Valori bassi indicano un mercato frammentato.",
  u:"Dove le quote mancano usi un indizio: in Italia circa 8.000 palestre in gran parte indipendenti."},
 {id:"bdi",t:"BDI e CDI",m:"met1",k:"Metriche",
  b:"BDI: quanto la marca vende in un segmento rispetto alla media. CDI: la stessa logica applicata alla categoria. Valori sotto 1 indicano un segmento sotto la media, da esplorare.",
  u:"Quando avrai clienti paganti: confronta segmenti (studio e online, Nord e Sud, PT e nutrizionisti)."},
 {id:"trial",t:"Trial, take rate e correzione delle intenzioni",m:"met1",k:"Metriche",
  b:"Le intenzioni dichiarate vanno corrette: nell’esempio del corso conta l’80% di chi “comprerebbe sicuramente” e il 30% di chi “probabilmente comprerebbe”. Poi: × awareness × copertura distributiva = take rate; × popolazione target = clienti al primo acquisto.",
  u:"Numeri: il calcolatore usa proprio questa formula."},
 {id:"fsd",t:"Fair share draw",m:"met1",k:"Metriche",
  b:"Ipotesi: un nuovo entrante toglie clienti ai concorrenti in proporzione alle loro quote. Serve a stimare l’impatto di un lancio e a non sovrastimare le risorse da sottrarre a un solo rivale.",
  u:"Utile più avanti, quando conoscerai le quote dei concorrenti tra i tuoi lead."},
 {id:"cltv",t:"CLTV, CAC e il loro rapporto",m:"met1",k:"Metriche",
  b:"CLTV = margine × retention / (1 + tasso di sconto − retention). Costo di acquisizione = costo per contatto / take rate. Per Pini il rapporto CLTV/CAC è la metrica simbolo dell’epoca attuale (dal 2015 in poi).",
  u:"Numeri: inserisci prezzo, margine, retention e costo per contatto."},
 {id:"dig",t:"Metriche digital",m:"met4",k:"Metriche",
  b:"Sito e landing: visite, visitatori unici, bounce rate, conversion rate, pagine d’ingresso e di uscita. Social: metriche owned (i tuoi profili) ed earned (diffusione fuori dai tuoi profili). Search: CTR, CPC, posizione.",
  u:"La landing /pro è un funnel: visite → sondaggio iniziato → inviato → intervista. Misura ogni passaggio."},
 {id:"fcf",t:"Flussi di cassa e valutazione",m:"bp",k:"Finanza",
  b:"FCFF = EBIT − tasse + ammortamenti − variazione del circolante − CAPEX, attualizzato al WACC. FCFE parte dal FCFF e considera oneri finanziari, capitale e debito, attualizzato al costo dell’equity (CAPM: Ke = Rf + β × (Rm − Rf)).",
  u:"Dopo il pilota: con retention e CAC veri costruisci il piano economico-finanziario."}
];

// --- ipotesi iniziali (modificabili). La soglia è una proposta di decisione, non un dato.
const HYP0=[
 {id:"h1",t:"Il problema più sentito è l’aderenza: i clienti mollano tra un controllo e l’altro",k:"Problema",c:"Almeno metà degli intervistati lo racconta come primo problema, con un episodio concreto"},
 {id:"h2",t:"Piani e messaggi ai clienti tolgono molte ore a settimana",k:"Problema",c:"La maggioranza descrive ore precise e attività ripetitive"},
 {id:"h3",t:"Oggi il vero concorrente è Excel, PDF e WhatsApp, non un’altra app",k:"Concorrenza",c:"La maggioranza non usa software dedicato o lo ha abbandonato"},
 {id:"h4",t:"La conversione dei piani che hanno già li convince a partire",k:"Soluzione",c:"Chi vede la demo lo cita spontaneamente o lo mette come condizione"},
 {id:"h5",t:"PT e nutrizionisti vogliono seguire lo stesso cliente in squadra",k:"Soluzione",c:"Collaborano già oggi o lo desiderano, con un esempio concreto"},
 {id:"h6",t:"Paga il professionista, con un canone fisso al mese",k:"Ricavi",c:"Preferiscono il canone al prezzo per cliente o al pagamento del cliente finale"},
 {id:"h7",t:"Un prezzo tra 14 e 50 € al mese (fascia dei concorrenti) è accettabile",k:"Ricavi",c:"Spesa attuale per strumenti e reazione al prezzo coerenti con la fascia"},
 {id:"h8",t:"Il canale migliore è il passaparola tra colleghi e formatori",k:"Canali",c:"Raccontano di aver scelto strumenti su consiglio di colleghi e ti presentano qualcuno"}
];

// --- stati dei lead (pipeline)
const STAGES=[["new","Nuovo","#8FA0B6"],["todo","Da contattare","#E3A008"],["cont","Contattato","#2F6FDB"],["fix","Intervista fissata","#7C4DDB"],["done","Intervistato","#1F9D55"],["pilot","Nel pilota","#E8590C"],["paid","Pagante","#0B7A43"],["lost","Perso","#B42318"]];

// --- etichette rapide durante l'intervista
const TAGS=[["pain","😣 Dolore"],["gain","✨ Desiderio"],["quote","💬 Citazione"],["money","💶 Soldi"],["tool","🧰 Strumento"],["time","⏱ Tempo"],["strong","🚩 Impegno"],["dig","❓ Da approfondire"]];

// --- tracce di intervista. Regole: chiedi del passato e di fatti concreti, non di intenzioni future;
// la demo arriva solo alla fine. q = domanda, w = perché la fai, f = rilanci, e = quadrante Empathy Map, h = ipotesi collegate
const GUIDE={
 pt:{n:"Personal trainer",min:30,intro:"Grazie del tempo. Non ti vendo niente: sto studiando come lavorano i personal trainer per costruire uno strumento utile. Non ci sono risposte giuste. Posso prendere appunti?",
  s:[
  {t:"Chi è",q:[
   {id:"p1",q:"Raccontami come lavori oggi: in studio, in palestra, online? Quanti clienti segui in questo periodo?",w:"Segmentazione: il valore e il prezzo cambiano con il numero di clienti e il luogo di lavoro (Pini, Marketing Management).",f:["Da quanti anni?","Lavori da solo o con altri?"],e:"dice",h:[]},
   {id:"p2",q:"Che clienti segui di più? Obiettivi, età, da quanto tempo restano con te in media?",w:"Ti servono personas e una prima idea di retention, che entra nella CLTV.",f:["Chi è il cliente ideale per te?"],e:"vede",h:["h1"]}]},
  {t:"L’ultima settimana",q:[
   {id:"p3",q:"Pensa all’ultima scheda che hai preparato: raccontami passo per passo cosa hai fatto e con quali strumenti.",w:"Fatti, non opinioni: il comportamento reale è il dato da cui nasce l’insight (Pini, Insight).",f:["Quanto tempo ci hai messo?","Cosa hai copiato da schede vecchie?"],e:"dice",h:["h2","h3"]},
   {id:"p4",q:"Come l’hai consegnata al cliente? E dopo, come fai a sapere se la sta seguendo?",w:"Verifica se l’aderenza è un problema reale e come la misurano oggi.",f:["Ti è capitato di accorgertene tardi?"],e:"dice",h:["h1","h3"]},
   {id:"p5",q:"Quanti messaggi scambi con i clienti in una settimana? Quando arrivano?",w:"Misura il tempo perso in modo concreto, non con un’opinione.",f:["Di cosa parlano quei messaggi?"],e:"sente",h:["h2"]}]},
  {t:"I problemi",q:[
   {id:"p6",q:"Qual è stata la cosa più frustrante con un cliente nelle ultime due settimane?",w:"Un episodio recente è più vero di un giudizio generale: è il pain.",f:["Come è finita?","Cosa ti è costato?"],e:"pensa",h:["h1","h2"]},
   {id:"p7",q:"L’ultima volta che un cliente ha mollato: quando te ne sei accorto e cosa hai fatto?",w:"L’abbandono riduce la CLTV del professionista: se è un dolore vero, è il cuore del valore.",f:["Quanti clienti perdi in un anno, più o meno?"],e:"pensa",h:["h1"]},
   {id:"p8",q:"Hai mai provato a risolvere questa cosa? Con cosa? Perché hai continuato o smesso?",w:"Chi ha già provato soluzioni ha un problema vero; le soluzioni abbandonate sono la concorrenza percepita (Cellini).",f:["Hai pagato per quello strumento?"],e:"dice",h:["h3"]}]},
  {t:"Soldi e squadra",q:[
   {id:"p9",q:"Quanto spendi oggi in strumenti di lavoro (app, software, abbonamenti)? Chi decide l’acquisto?",w:"La spesa attuale vale più di qualsiasi “quanto pagheresti”: è un dato, non un’intenzione.",f:["Cosa hai disdetto ultimamente e perché?"],e:"dice",h:["h6","h7"]},
   {id:"p10",q:"Come ti pagano i clienti: pacchetti, mensile, a seduta? Indicativamente quanto?",w:"Ti dice quanto vale per lui un cliente che resta: il tuo prezzo deve stare dentro questo valore.",f:[],e:"dice",h:["h6","h7"]},
   {id:"p11",q:"Come gestisci l’alimentazione dei tuoi clienti? Lavori con un nutrizionista?",w:"La legge riserva le diete personalizzate a medici, biologi nutrizionisti e dietisti: verifica se il lavoro di squadra serve davvero.",f:["Come vi passate le informazioni?"],e:"dice",h:["h5"]}]},
  {t:"Chiusura",q:[
   {id:"p12",q:"Se potessi cambiare una sola cosa nel tuo lavoro da domani, quale sarebbe?",w:"Il gain: cosa desidera davvero, con le sue parole.",f:[],e:"gain",h:[]},
   {id:"p13",q:"[Demo di 2 minuti] Cosa ti colpisce? Cosa manca? Cosa non useresti?",w:"Reaction delle 4R: solo ora mostri la soluzione, dopo aver ascoltato.",f:["Ti servirebbe la conversione delle tue schede?"],e:"dice",h:["h4","h5"]},
   {id:"p14",q:"Lo proveresti con 3 tuoi clienti per un mese? A quali condizioni?",w:"Un impegno concreto (tempo, clienti, soldi) è il segnale più forte: un complimento non lo è.",f:["Quando possiamo partire?"],e:"dice",h:["h4","h6","h7"]},
   {id:"p15",q:"Chi altro mi consigli di sentire? Come scegli di solito gli strumenti di lavoro?",w:"Verifica il canale di acquisizione e allarga il campione.",f:[],e:"sente",h:["h8"]}]}
 ]},
 nu:{n:"Nutrizionista o dietista",min:30,intro:"Grazie del tempo. Non ti vendo niente: sto studiando come lavorano i nutrizionisti tra un controllo e l’altro, per costruire uno strumento utile. Non ci sono risposte giuste. Posso prendere appunti?",
  s:[
  {t:"Chi è",q:[
   {id:"n1",q:"Raccontami come lavori: studio, ambulatorio, online? Quanti pazienti segui in questo periodo e ogni quanto li rivedi?",w:"Segmentazione e frequenza dei controlli: è lo spazio in cui l’app lavora.",f:["Che figura professionale sei (biologo, dietista, medico)?"],e:"dice",h:[]},
   {id:"n2",q:"Che pazienti segui di più? Obiettivi, patologie o intolleranze frequenti?",w:"Personas e bisogni specifici (intolleranze, patologie) che il profilo alimentare dell’app deve coprire.",f:[],e:"vede",h:[]}]},
  {t:"L’ultimo paziente",q:[
   {id:"n3",q:"Pensa all’ultimo piano che hai fatto: raccontami passo per passo, con quali programmi.",w:"Fatti, non opinioni. Capisci se usano software clinici (MetaDieta, Dietosystem…) e cosa manca dopo la consegna.",f:["Quanto tempo ci hai messo?","Come l’hai consegnato?"],e:"dice",h:["h2","h3"]},
   {id:"n4",q:"Tra un controllo e l’altro, come sai se il paziente sta seguendo il piano?",w:"Verifica il problema dell’aderenza nel periodo che oggi non vedono.",f:["Diario alimentare? Foto? Messaggi?"],e:"dice",h:["h1"]},
   {id:"n5",q:"Che domande ti fanno i pazienti tra un controllo e l’altro? Come rispondi?",w:"Misura il carico di messaggi e capisci se servono sostituzioni dei pasti.",f:["Quanti messaggi a settimana?"],e:"sente",h:["h2"]}]},
  {t:"I problemi",q:[
   {id:"n6",q:"L’ultima volta che un paziente si è arreso: quando te ne sei accorto e cosa hai fatto?",w:"L’abbandono è il dolore centrale da verificare.",f:["Cosa è successo dopo?"],e:"pensa",h:["h1"]},
   {id:"n7",q:"Hai mai provato app o software per seguire i pazienti? Perché hai continuato o smesso?",w:"Concorrenza percepita e motivi di abbandono degli strumenti.",f:["Quanto costava?"],e:"dice",h:["h3"]}]},
  {t:"Soldi e squadra",q:[
   {id:"n8",q:"Quanto spendi oggi in software e strumenti? Licenza o abbonamento?",w:"La spesa attuale è un dato; il modello che conoscono influenza quello che accetteranno.",f:[],e:"dice",h:["h6","h7"]},
   {id:"n9",q:"Quanto costa una tua visita e un controllo? I pazienti pagano pacchetti?",w:"Il valore di un paziente che resta: il prezzo dell’app deve starci dentro.",f:[],e:"dice",h:["h6","h7"]},
   {id:"n10",q:"Lavori con personal trainer? Come vi coordinate sullo stesso paziente?",w:"Verifica il lavoro di squadra tra le figure, che è il punto di forza dell’app.",f:["Ti è capitato che un PT desse indicazioni alimentari ai tuoi pazienti?"],e:"dice",h:["h5"]}]},
  {t:"Chiusura",q:[
   {id:"n11",q:"Se potessi cambiare una sola cosa nel seguire i pazienti, quale sarebbe?",w:"Il gain con le sue parole.",f:[],e:"gain",h:[]},
   {id:"n12",q:"[Demo di 2 minuti] Cosa ti colpisce? Cosa manca? Il profilo alimentare ti è utile?",w:"Reaction: la soluzione si mostra solo dopo aver ascoltato.",f:[],e:"dice",h:["h4","h5"]},
   {id:"n13",q:"Lo proveresti con 3 pazienti per un mese? A quali condizioni?",w:"L’impegno concreto è il segnale forte.",f:[],e:"dice",h:["h4","h6","h7"]},
   {id:"n14",q:"Chi altro mi consigli di sentire? Come scegli gli strumenti di lavoro?",w:"Canale di acquisizione e campione più ampio.",f:[],e:"sente",h:["h8"]}]}
 ]}
};
const EMP=[["vede","👀 Vede"],["sente","👂 Sente"],["pensa","💭 Pensa e prova"],["dice","🗣️ Dice e fa"],["pain","😣 Pain"],["gain","✨ Gain"]];
const IVRULES=["Chiedi del passato, non del futuro: “l’ultima volta che…” vale più di “useresti…?”","Ascolta l’80% del tempo e non difendere la tua idea","Se senti un complimento, chiedi un fatto o un impegno","Dopo una risposta, conta fino a tre in silenzio: spesso arriva la parte vera","La demo solo alla fine, mai all’inizio"];

// --- roadmap: i prossimi step dall'analisi di mercato e dal metodo del corso.
// pre = già fatto (dalla cronologia del progetto); a = stato calcolato dai dati della cabina di regia; g = sezione; c = concetto del master
const ROAD=[
 {id:"f0",t:"Prodotto di base",goal:"Avere qualcosa di vero da far provare",steps:[
  {id:"app",t:"App cliente con piani, check-in, abitudini e promemoria",w:"Senza un prodotto funzionante le interviste restano astratte: la demo a fine intervista serve a misurare la Reaction.",pre:1,c:"ins4r"},
  {id:"pro",t:"Pannello Pro con dashboard del cliente e del team",w:"È il valore per chi paga: vedere subito chi segue il piano e chi no.",pre:1,c:"b2b"},
  {id:"sec",t:"Sicurezza degli account e dei dati",w:"I dati sulla salute sono una categoria particolare per il GDPR: la fiducia si costruisce prima del lancio.",pre:1,g:"mkt"},
  {id:"land",t:"Landing /pro con questionario e lista d’attesa",w:"Il primo canale per trovare persone da intervistare.",pre:1,g:"leads"},
  {id:"hq",t:"Cabina di regia per guidare la crescita",w:"Un solo posto per decidere con i dati, non a memoria.",pre:1},
  {id:"svfix",t:"Sondaggio: invio anche da dominio personalizzato",w:"Prima il form mostrava il grazie senza salvare le risposte su domini diversi da quello di prova.",pre:1,g:"leads"},
  {id:"ov",t:"Togliere le correzioni fisse (ov) dal profilo dell’amministratore e usare MD-1 e MD+1",w:"Ora il calendario segue la partita da solo: le correzioni manuali non servono più e possono confondere.",g:"pros"}]},
 {id:"f1",t:"Ricerca desk",goal:"Capire il mercato con le fonti, prima di parlare con le persone",steps:[
  {id:"facts",t:"Dati di domanda, offerta, professionisti, regole e trend con fonte",w:"È il grandangolo delle fonti per capire il cliente (Pini).",pre:1,g:"mkt",c:"src"},
  {id:"comp",t:"Mappa dei concorrenti e dei prezzi",w:"La concorrenza che conta è quella percepita: lo status quo è il primo rivale (Cellini).",pre:1,g:"mkt",c:"val"},
  {id:"hyps",t:"Ipotesi del modello di business scritte, con criterio di decisione",w:"Lean Startup: prima scrivi cosa deve essere vero, poi lo metti alla prova.",pre:1,g:"hyp",c:"lean"},
  {id:"guide",t:"Tracce di intervista per PT e nutrizionisti",w:"Domande sul passato e su fatti concreti, la demo solo alla fine.",pre:1,g:"iv",c:"emp"},
  {id:"weakC",t:"Verificare i dati con affidabilità C (numero di PT, biologi nutrizionisti, prezzi delle sedute)",w:"Prima di un pitch o di un business plan servono fonti primarie: FNOB per i biologi, associazioni e federazioni per i PT.",g:"mkt",c:"src"},
  {id:"tcprice",t:"Prezzi dei concorrenti dalle pagine ufficiali (Trainerize, Everfit, TrueCoach, App Palestre)",w:"Le fonti secondarie non coincidevano: ora i prezzi principali hanno affidabilità A.",pre:1,g:"mkt"}]},
 {id:"f2",t:"Scoperta: interviste",goal:"Trovare l’insight vero e decidere le ipotesi",steps:[
  {id:"contact",t:"Contattare i lead che hanno accettato la chiacchierata",w:"Sono le persone più facili da intervistare: partire da loro accelera.",a:"contact",g:"leads",c:"ins4r"},
  {id:"ivs",t:"Fare le interviste fino all’obiettivo",w:"Le ipotesi si confermano con fatti raccolti, non con opinioni.",a:"ivs",g:"iv",c:"lean"},
  {id:"synth",t:"Sintesi di ogni intervista: Empathy Map e insight con le 4R",w:"Gli insight non li danno i clienti: li costruisci interpretando quello che raccontano.",a:"synth",g:"iv",c:"emp"},
  {id:"hypdec",t:"Decidere lo stato di ogni ipotesi",w:"Un’ipotesi non decisa resta un dogma.",a:"hypdec",g:"hyp",c:"dog"},
  {id:"pers",t:"Scrivere 2-3 personas dalle interviste",w:"Dagli insight alle personas e alla customer journey: è il passo successivo del corso sugli insight.",g:"iv",c:"ins4r"},
  {id:"vpc",t:"Value Proposition Canvas e Lean Canvas aggiornati",w:"Collega pain e gain delle interviste a cosa fa Gino Fit, e mostra cosa manca.",c:"lean"}]},
 {id:"f3",t:"Validazione con i numeri",goal:"Misurare la domanda senza illudersi",steps:[
  {id:"split",t:"Separare il questionario di ricerca dalla lista d’attesa",w:"Chi si iscrive a una lista d’attesa è già interessato: il campione è distorto.",g:"leads",c:"trial"},
  {id:"fixp",t:"Domanda sul prezzo a prezzi fissi con la scala di intenzione d’acquisto",w:"Serve per applicare la correzione 80% e 30% delle intenzioni dichiarate.",g:"num",c:"trial"},
  {id:"reach",t:"Diffondere il questionario fuori dalla tua cerchia (gruppi, associazioni, formatori)",w:"Un campione più ampio riduce la distorsione e prova i canali di acquisizione.",c:"dig"},
  {id:"num1",t:"Primo calcolo di trial, take rate, CLTV e CAC",w:"Con le interviste e il questionario hai i primi numeri da correggere col pilota.",a:"num",g:"num",c:"cltv"},
  {id:"funnel",t:"Misurare il funnel della landing: visite, questionario iniziato e inviato, intervista",w:"Metriche digital del corso: ogni passaggio ha il suo tasso di conversione.",c:"dig"}]},
 {id:"f4",t:"Pilota",goal:"Dati veri di attivazione, retention e prezzo",steps:[
  {id:"pick",t:"Scegliere 5-10 professionisti per il pilota",w:"Chi ha detto sì con una data è il segnale di impegno più forte.",a:"pilot",g:"iv",c:"lean"},
  {id:"accts",t:"Creare gli account e convertire i loro piani",w:"La conversione fatta da voi è il servizio che riduce il costo di partenza.",a:"pros",g:"pros",c:"srv"},
  {id:"act",t:"Ogni professionista collega almeno 3 clienti",w:"Senza clienti attivi il professionista non vede il valore.",a:"act",g:"pros",c:"srv"},
  {id:"pay",t:"Far pagare anche una cifra simbolica",w:"Pagare è l’unico modo per validare il prezzo; per incassare valuta Stripe Connect.",g:"num",c:"cltv"},
  {id:"ret",t:"Misurare la retention a 30 e 60 giorni",w:"È il numero che decide la CLTV, e oggi non lo conosci.",g:"num",c:"cltv"}]},
 {id:"f5",t:"Piano e lancio",goal:"Un modello che sta in piedi, poi la crescita",steps:[
  {id:"bp",t:"Piano economico-finanziario con i dati del pilota",w:"FCFF e FCFE del corso di Garitta, con retention e CAC veri al posto delle stime.",c:"fcf"},
  {id:"price",t:"Decidere prezzo e modello di pagamento",w:"In base a spesa attuale, reazione nel pilota e prezzi dei concorrenti.",g:"mkt",c:"val"},
  {id:"legal",t:"Informativa privacy, consensi per i dati sulla salute e termini di servizio, rivisti da un professionista",w:"Art. 9 GDPR e regole sulle diete: meglio farli verificare prima di crescere.",g:"mkt"},
  {id:"chan",t:"Scegliere i canali di acquisizione e il loro budget",w:"Il CAC decide se il modello sta in piedi in un mercato di tanti piccoli professionisti.",c:"cltv"}]}
];
