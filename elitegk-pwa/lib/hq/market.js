// Dossier di mercato di Gino Fit Pro (ricerca desk). Visibile solo all'amministratore via /api/hq/market.
// Regola: ogni numero ha una fonte con link e data di consultazione. Affidabilità:
//   A = fonte primaria o istituzionale (ISTAT, chi produce il report, norme e sentenze)
//   B = fonte secondaria seria (associazioni di settore, stampa specializzata, directory software)
//   C = stima di terzi o blog: usarla solo come ordine di grandezza e verificarla
// Quando un dato non esiste lo diciamo, non lo stimiamo.
const S={
 ea:{t:"EuropeActive, comunicato stampa EHFMR 2026 (dati 2025)",u:"https://www.europeactive.eu/blog/press-corner-4/strong-growth-in-members-and-revenues-for-european-health-fitness-market-in-2025-140",d:"aprile 2026"},
 sgi:{t:"SGI Europe, sintesi EHFMR 2026 EuropeActive/Deloitte",u:"https://www.sgieurope.com/consumer/report-europes-fitness-market-breaks-records-in-2025/120714.article",d:"aprile 2026"},
 anif:{t:"ANIF, dati Osservatorio Valore Sport (TEHA Group) presentati il 19/11/2026",u:"https://anifeurowellness.it/fitness-sport-italia-dati-osservatorio-valore-sport-anif",d:"25 novembre 2026"},
 anif19:{t:"ANIF, dati EuropeActive/Deloitte presentati a FIBO 2019",u:"https://anifeurowellness.it/il-mercato-del-fitness-e-il-ruolo-dei-low-cost/",d:"2019"},
 rdn:{t:"RomaDailyNews, Fitness e franchising crescono",u:"https://www.romadailynews.it/2026/10/20/fitness-e-franchising-crescono-tra-grandi-catene-e-boutique-976468",d:"20 ottobre 2026"},
 wbox:{t:"Wbox, palestre e piscine ai massimi storici",u:"https://wbox.it/settembre-2025-palestre-e-piscine-ai-massimi-storici-con-prospettive-di-ulteriore-crescita-nel-2026/",d:"settembre 2025"},
 istat:{t:"ISTAT, La pratica sportiva in Italia – Anno 2024",u:"https://www.istat.it/wp-content/uploads/2025/06/La-pratica-sportiva-in-Italia_2024.pdf",d:"30 giugno 2025"},
 agi:{t:"AGI su dati ISTAT 2024",u:"https://www.agi.it/sport/news/2025-06-30/sport-italia-2024-pratica-sedentari-fitness-padel-32119581/",d:"30 giugno 2025"},
 piva:{t:"PartitaIVA.it, dati FIF (Federazione Italiana Fitness)",u:"https://www.partitaiva.it/?p=109348",d:"2026"},
 piva2:{t:"PartitaIVA.it, intervista Fioramonti",u:"https://www.partitaiva.it/lavorare-nello-sport/",d:"n.d."},
 diet:{t:"Quotidiano Sanità, intervista al presidente della Commissione d’albo dei Dietisti",u:"https://www.quotidianosanita.it/lavoro-e-professioni/professioni-sanitarie-le-nuove-sfide-intervista-al-presidente-dei-dietisti-marco-tonelli/",d:"data articolo da verificare"},
 cf:{t:"Centro Fiscale (CAF), guida partita IVA biologo nutrizionista 2026",u:"https://centrofiscale.com/partita-iva-biologo-nutrizionista-2026/",d:"2026"},
 crono:{t:"Cronoshare, quanto costa un personal trainer",u:"https://www.cronoshare.it/quanto-costa/costo-personal-trainer",d:"consultato nov 2026"},
 cass:{t:"Cassazione penale Sez. VI n. 20281 del 28/04/2017 (massima)",u:"https://brocardi.it/massimario/47255.html",d:"2017"},
 espr:{t:"L’Espresso, nutrizionisti fai-da-te",u:"https://lespresso.it/c/attualita/2024/1/23/personal-trainer-erboristi-estetisti-e-influencer-occhio-ai-nutrizionisti-fai-da-te/49757",d:"23 gennaio 2024"},
 fnobL:{t:"FNOB, nota su biologi nutrizionisti (Regione Lombardia)",u:"https://www.fnob.it/wp-content/uploads/2026/02/Regione-Lombardia-nutrizionista.pdf",d:"febbraio 2026"},
 gdpr:{t:"Regolamento (UE) 2016/679 (GDPR), art. 9",u:"https://eur-lex.europa.eu/eli/reg/2016/679/oj",d:"in vigore"},
 cw:{t:"Coachway, migliori app per personal trainer 2026 (sito di un concorrente)",u:"https://coachway.io/it/migliori-app-per-personal-trainer/",d:"2026"},
 cwn:{t:"Coachway, migliori software per nutrizionisti 2026 (sito di un concorrente)",u:"https://coachway.io/it/migliori-software-per-nutrizionisti/",d:"settembre 2026"},
 cwn2:{t:"Coachway, migliori app per nutrizionisti 2026 (sito di un concorrente)",u:"https://coachway.io/it/migliori-app-per-nutrizionisti/",d:"2026"},
 cwt:{t:"Coachway, prezzi Trainerize 2026 (sito di un concorrente)",u:"https://coachway.io/articles/trainerize-pricing/",d:"2026"},
 qce:{t:"QuickCoach, prezzi Everfit 2026 (sito di un concorrente)",u:"https://www.quickcoach.fit/everfit-pricing-2026.html",d:"giugno 2026"},
 qct:{t:"QuickCoach, prezzi TrueCoach 2026 (sito di QuickCoach)",u:"https://www.quickcoach.fit/truecoach-pricing-2026.html",d:"maggio 2026"},
 tcca:{t:"Capterra Canada, TrueCoach",u:"https://www.capterra.ca/software/155784/truecoach",d:"2026"},
 tcfb:{t:"FitBudd, prezzi TrueCoach (sito di un concorrente)",u:"https://www.fitbudd.com/insights/truecoach-pricing-explained-plans-costs-and-what-coaches-actually-pay?c84a98fb_page=27",d:"ottobre 2026"},
 harb:{t:"Software Advice, Harbiz",u:"https://www.softwareadvice.com/fitness/dudyfit-profile",d:"2026"},
 nutr:{t:"Capterra Italia, Nutrium",u:"https://www.capterra.it/software/173803/nutrium",d:"2026"},
 appp:{t:"Capterra Italia, App Palestre",u:"https://www.capterra.it/software/215012/app-palestre",d:"2026"},
 trzO:{t:"ABC Trainerize, pagina prezzi ufficiale",u:"https://www.trainerize.com/pricing/",d:"testo letto il 30/11/2026"},
 tcO:{t:"TrueCoach, pagina prezzi ufficiale",u:"https://truecoach.co/pricing/",d:"testo letto il 30/11/2026"},
 efO:{t:"Everfit, pagina prezzi ufficiale",u:"https://everfit.io/pricing/",d:"testo letto il 30/11/2026"},
 apO:{t:"App Palestre, pagina Prezzi ufficiale (testo fornito dall’amministratore)",u:"",d:"30/11/2026"},
 fnob13:{t:"FNOB, Svolta storica per i biologi nutrizionisti",u:"https://www.fnob.it/2026/06/13/svolta-storica-per-i-biologi-nutrizionisti-tutele-poct-e-inserimento-nel-ssn-allorizzonte/",d:"13 giugno 2026"},
 fnob13b:{t:"FNOB, Biologi nutrizionisti e novità del settore",u:"https://www.fnob.it/2025/12/05/biologi-nutrizionisti-e-novita-del-settore/",d:"5 dicembre 2025"},
 istatP:{t:"ISTAT, Fattori di rischio per la salute: peso, sedentarietà, fumo e alcol – Anno 2025",u:"https://www.istat.it/comunicato-stampa/fattori-di-rischio-per-la-salute-peso-sedentarieta-fumo-e-alcol-anno-2025/",d:"1 aprile 2026"},
 mypos:{t:"myPOS, guida all’apertura di una palestra",u:"https://www.mypos.com/it-it/blog/guida-imprese/come-aprire-una-palestra-quanto-costa-requisiti-e-consigli",d:"2026"},
 cronoN:{t:"Cronoshare, quanto costa un nutrizionista",u:"https://www.cronoshare.it/quanto-costa/nutrizionista",d:"consultato nov 2026"},
 dlgs36:{t:"D.Lgs. 28 febbraio 2021, n. 36 (Riforma dello sport), art. 41",u:"https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2021-02-28;36",d:"in vigore"},
 l145:{t:"Legge 30 dicembre 2018, n. 145, art. 1 comma 525 (pubblicità sanitaria)",u:"https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2018-12-30;145",d:"in vigore"},
 tuir:{t:"TUIR (DPR 917/1986), art. 15: detrazione del 19% per le spese sanitarie",u:"https://www.normattiva.it/uri-res/N2Ls?urn:nir:presidente.repubblica:decreto:1986-12-22;917",d:"in vigore"},
 conasm:{t:"Università di Bari, CoNaSM – Stati generali delle Scienze motorie e sportive",u:"https://www.uniba.it/it/corsi/scienze-e-tecniche-dello-sport/bacheca/notizie/conasm-stati-generali-delle-scienze-motorie-e-sportive",d:"consultato nov 2026"},
 unioncam:{t:"Unioncamere-Infocamere, imprese sportive 2014-2019",u:"https://www.unioncamere.gov.it/sites/default/files/articoli/2020-10/06092019_com_impresesportive_2014-2019.pdf",d:"6 settembre 2019"},
 tanoR:{t:"Report di ricerca interno (sintesi scritta da un’AI, da verificare fonte per fonte)",u:"",d:"30/11/2026"},
 trz:{t:"Trainerize blog, costi dei software di coaching 2026",u:"https://www.trainerize.com/blog/coaching-management-software-costs/",d:"2026"}
};
export const MARKET={
 updated:"2026-11-30",
 method:"Ricerca desk su fonti pubbliche. Ogni numero ha fonte, data e affidabilità (A primaria, B secondaria seria, C stima da verificare). Le conclusioni sono ipotesi finché le interviste non le confermano: è la logica di validated learning del corso di Ghezzi.",
 src:S,
 facts:[
  {id:"eu_rev",a:"Domanda",l:"Ricavi del fitness in Europa nel 2025",v:"39,1 mld € (+9,1%)",q:"A",s:["ea","sgi"]},
  {id:"eu_mem",a:"Domanda",l:"Iscritti ai club fitness in Europa a fine 2025",v:"75,5 mln (+5,8% da 71,4 mln)",q:"A",s:["ea"]},
  {id:"eu_club",a:"Offerta",l:"Club attivi in Europa nel 2025",v:"67.515",q:"B",s:["sgi"]},
  {id:"it_mem",a:"Domanda",l:"Iscritti ai club in Italia",v:"5,9 mln nel 2025 (5,3 mln nel 2017: +11%; Spagna +37% nello stesso periodo)",q:"B",s:["anif"]},
  {id:"it_pen",a:"Domanda",l:"Penetrazione del fitness in Italia",v:"sotto il 10% (dato non pubblicato in forma ufficiale nelle fonti trovate)",q:"C",s:["wbox"],n:"Calcolo di controllo: 5,9 mln iscritti su circa 59 mln di abitanti ≈ 10%. Il report Deloitte completo (a pagamento, 399 €) ha il dato esatto."},
  {id:"it_club",a:"Offerta",l:"Palestre in Italia",v:"circa 7.500-8.000, in gran parte indipendenti e piccole",q:"C",s:["mypos","rdn"],n:"Contando anche piscine e impianti stagionali si arriva a circa 11.300 (dato riportato nel report di ricerca, da verificare). Nel 2019 erano 7.700 club con 5,46 mln di iscritti (fonte ANIF)."},
  {id:"it_club19",a:"Offerta",l:"Club e iscritti medi per club in Italia (2019)",v:"7.700 club, 5,46 mln iscritti, ~709 per club",q:"B",s:["anif19"]},
  {id:"it_sport",a:"Domanda",l:"Italiani (3+ anni) che praticano sport",v:"37,5% (oltre 21,5 mln); in modo continuativo 28,7%",q:"A",s:["istat","agi"]},
  {id:"it_sed",a:"Domanda",l:"Chi non pratica sport: attività fisica e sedentari",v:"29,7% fa comunque attività fisica; 32,8% è sedentario nel 2024 (35% nel 2023)",q:"A",s:["istat"]},
  {id:"it_drop",a:"Comportamento",l:"Persone che hanno smesso uno sport praticato in passato",v:"25,4%",q:"A",s:["istat"],n:"È il problema che Gino Fit risolve per i clienti dei professionisti: l’aderenza."},
  {id:"it_app",a:"Comportamento",l:"Utenti che gestiscono prenotazioni e abbonamenti via app",v:"18% nel 2023 → 33% nel 2025",q:"B",s:["anif"]},
  {id:"it_trend",a:"Trend",l:"Attività in crescita più rapida",v:"forza, functional training, pilates e mind-body; attenzione a longevità, mobilità e recupero",q:"B",s:["anif"]},
  {id:"it_inact",a:"Trend",l:"Over 65 sedentari nel 2025",v:"46,8%",q:"B",s:["anif"]},
  {id:"it_sed25",a:"Domanda",l:"Sedentari in Italia nel 2025",v:"30,8% (meno 2,4 punti sul 2024)",q:"A",s:["istatP"]},
  {id:"nu_peso",a:"Domanda nutrizione",l:"Adulti in eccesso di peso nel 2025",v:"46,4%: 34,8% in sovrappeso e 11,6% con obesità (5,75 mln di persone)",q:"A",s:["istatP"],n:"È la domanda potenziale dei nutrizionisti: quasi un adulto su due."},
  {id:"nu_price",a:"Prezzi",l:"Prezzo di una visita dal nutrizionista",v:"prima visita 70-150 €, controlli 30-60 €",q:"C",s:["cronoN"],n:"Il report di ricerca cita una mediana di 100 € su 424 listini MioDottore (rilevazione Theia, novembre 2026): da verificare sulla fonte originale."},
  {id:"pt_n",a:"Professionisti",l:"Personal trainer e istruttori in Italia",v:"circa 70.000 qualificati, circa 100.000 con i non qualificati (FIF); altra stima: quasi 120.000",q:"C",s:["piva","piva2"],n:"Non esiste un albo: il numero esatto non è misurabile. Usare solo come ordine di grandezza."},
  {id:"chin_n",a:"Professionisti",l:"Laureati in Scienze motorie (chinesiologi formati)",v:"oltre 140.000 in 20 anni di corsi",q:"B",s:["conasm"],n:"Sono i formati, non gli attivi: indicano il bacino da cui escono molti PT, ma non dicono quanti lavorano oggi."},
  {id:"gym_imp",a:"Offerta",l:"Imprese registrate come gestione di palestre (2019)",v:"5.100, cresciute del 23,9% tra il 2014 e il 2019 insieme alle altre imprese sportive",q:"A",s:["unioncam"],n:"Conta le imprese iscritte alla Camera di Commercio, non le ASD e SSD: per questo è più basso delle stime di 7.500-8.000 palestre."},
  {id:"diet_n",a:"Professionisti",l:"Dietisti iscritti all’albo",v:"circa 6.000 (10 ogni 100.000 abitanti)",q:"B",s:["diet"],n:"Secondo il report di ricerca circa un terzo lavora nel SSN e due terzi nel privato: da verificare con i dati FNO TSRM e PSTRP."},
  {id:"bio_n",a:"Professionisti",l:"Biologi nutrizionisti",v:"circa 13.000 su circa 54.000 biologi iscritti all’albo",q:"A",s:["fnob13"],n:"Corregge la stima precedente (22.750-26.000, affidabilità C). Altre fonti parlano di oltre 15.000: il massimo resta da verificare."},
  {id:"pt_price",a:"Prezzi",l:"Prezzo medio di una seduta di personal training",v:"40-80 € a seduta (range 20-100 €)",q:"C",s:["crono"]},
  {id:"law_diet",a:"Regole",l:"Chi può elaborare una dieta personalizzata",v:"solo medici, biologi nutrizionisti (albo sez. A) e dietisti; chi lo fa senza titolo commette esercizio abusivo (art. 348 c.p.)",q:"A",s:["cass","espr","fnobL"],n:"Per Gino Fit è un vantaggio: l’app separa già i ruoli (il PT gestisce l’allenamento, il nutrizionista la dieta) e il PT può lavorare in team con un nutrizionista senza rischi."},
  {id:"law_chin",a:"Regole",l:"Chinesiologo",v:"figura definita dall’art. 41 del D.Lgs. 36/2021: chinesiologo di base (laurea triennale in Scienze motorie) e chinesiologo delle attività motorie preventive e adattate (laurea magistrale)",q:"A",s:["dlgs36"],n:"Non esiste un albo obbligatorio, quindi neanche un conteggio ufficiale dei chinesiologi."},
  {id:"law_tax",a:"Regole",l:"Spese per la nutrizione e per il fitness",v:"le visite di medici, biologi nutrizionisti e dietisti sono spese sanitarie detraibili al 19%; abbonamenti e personal training no",q:"A",s:["tuir"],n:"Per il cliente il percorso nutrizionale costa meno di quanto sembra: un argomento per il lavoro in squadra PT più nutrizionista, con fatture separate."},
  {id:"law_adv",a:"Regole",l:"Pubblicità sanitaria",v:"la comunicazione dei professionisti sanitari deve essere informativa, senza elementi promozionali o suggestivi",q:"A",s:["l145"],n:"Vale per i nutrizionisti: i messaggi di Gino Fit Pro rivolti a loro, e quelli che faranno ai clienti, devono rispettarla."},
  {id:"law_gdpr",a:"Regole",l:"Dati sulla salute",v:"categoria particolare di dati (art. 9 GDPR): serve consenso esplicito e protezione adeguata",q:"A",s:["gdpr"]}
 ],
 // concorrenti (ep prezzo d'ingresso a pagamento come pubblicato, ep2 secondo valore se le fonti divergono o piano principale, cur valuta, fr piano gratuito, tr allenamento, nu nutrizione: sì / no / extra = a pagamento a parte / n.d. = non trovato nelle fonti; n nome, k tipo, t target, p prezzo, m modello, it lingua, f forze, w limiti, s fonti, x nota): prezzi in valuta originale, così come pubblicati. Le fonti di altri concorrenti possono essere di parte.
 comp:[
  {n:"Excel, PDF e WhatsApp",sq:1,ep:0,cur:"€",fr:"sì",tr:"sì",nu:"sì",k:"Status quo",t:"PT e nutrizionisti",p:"0 € (costo nascosto: tempo)",m:"—",it:"sì",f:"gratis, già conosciuti, nessun cambio di abitudini",w:"niente promemoria né aderenza misurabile, file sparsi",s:[],x:"È il vero concorrente da battere (concorrenza percepita, corso di Cellini). Quanto tempo costa va misurato nelle interviste."},
  {n:"ABC Trainerize",ep:9,ep2:23,cur:"$",q:"A",fr:"1 cliente",tr:"sì",nu:"sì",k:"Internazionale",t:"PT, studi",p:"gratis 1 cliente · Grow 9 $/mese (2 clienti) · Pro da 23 $/mese (5 clienti, sale fino a 200) · Studio Plus 248 $/mese per sede (500+). Sono i prezzi mensili con fatturazione annuale; a fatturazione mensile la tabella della stessa pagina indica 10 $ (2 clienti), 79 $ (30 clienti), 275 $ (500 clienti)",m:"a scaglioni per numero di clienti, più componenti aggiuntivi",it:"da verificare",f:"piano gratuito, tracciamento di pasti e macro già nel piano Grow, pagamenti Stripe, app con il proprio marchio",w:"extra a pagamento: nutrizione avanzata 20-45 $/mese, Business 25 $, Video 10 $, Stripe 10 $, app con marchio 169 $ una tantum; FitMetrics con IA 149 $ più costo per azione",s:["trzO"]},
  {n:"Everfit",ep:19,cur:"$",q:"A",fr:"5 clienti",tr:"sì",nu:"sì",k:"Internazionale",t:"PT, coach online, team",p:"Starter gratis (5 clienti) · Pro da 19 $/mese (5 clienti, 3,8 $ a cliente) · Studio da 105 $/mese (50 clienti) · Enterprise su richiesta. Prezzi a fatturazione mensile; l’annuale fa risparmiare il 16%",m:"a scaglioni per clienti, più componenti aggiuntivi",it:"da verificare",f:"piano gratuito vero, diario alimentare, macro e piani pasti base già nel Pro, risposte con IA",w:"extra a pagamento: piani pasti e ricettari 39 $/mese, automazioni da 29 $, pagamenti 9 $, contenuti on demand 25 $",s:["efO"]},
  {n:"TrueCoach",ep:26.34,cur:"$",q:"A",fr:"no",tr:"sì",nu:"sì",k:"Internazionale",t:"PT, coach",p:"Starter 26,34 $/mese (5 clienti) · Standard 57,99 $ (20 clienti) · Pro 136,99 $ (50 clienti), con fatturazione annuale; oltre 50 clienti su richiesta. Prova gratuita di 14 giorni",m:"a scaglioni per clienti attivi",it:"da verificare",f:"app cliente curata, pagamenti automatici inclusi, garanzia di rimborso a 90 giorni sull’annuale",w:"nessun piano gratuito; la nutrizione passa dall’integrazione con MyFitnessPal",s:["tcO"],x:"Risolto il disaccordo tra le fonti secondarie: la pagina ufficiale riporta 26,34 / 57,99 / 136,99 $ al mese con fatturazione annuale."},
  {n:"Harbiz",ep:14,cur:"€",fr:"n.d.",tr:"sì",nu:"sì",k:"Europeo",t:"PT, nutrizionisti, fisioterapisti",p:"da 14 €/mese",m:"abbonamento a piani",it:"da verificare",f:"allenamento e nutrizione nella stessa app",w:"recensioni che segnalano lentezza dell’app",s:["harb"]},
  {n:"Nutrium",ep:30,cur:"€",fr:"n.d.",tr:"no",nu:"sì",k:"Internazionale",t:"Nutrizionisti, dietisti",p:"da 30 €/mese",m:"abbonamento",it:"app cliente in italiano",f:"specializzato in nutrizione",w:"niente allenamento",s:["nutr","cwn2"]},
  {n:"MetaDieta · Dietosystem · Winfood",ep:null,cur:"€",fr:"no",tr:"no",nu:"sì",k:"Italiani clinici",t:"Nutrizionisti, dietisti, medici",p:"licenza o abbonamento su preventivo",m:"licenza",it:"sì",f:"banca dati alimenti italiana, calcolo delle diete",w:"orientati al calcolo, poco al seguire il cliente tra un controllo e l’altro",s:["cwn"]},
  {n:"FitSuite",ep:50,cur:"€",fr:"n.d.",tr:"sì",nu:"sì",k:"Italiano",t:"PT, nutrizionisti",p:"da 50 €/mese (IVA esclusa)",m:"prezzo fisso",it:"sì",f:"app in italiano e in altre 5 lingue",w:"da approfondire",s:["cwn2"]},
  {n:"App Palestre",ep:29,cur:"€",q:"A",fr:"20 clienti",tr:"extra",nu:"extra",k:"Italiano",t:"Palestre, studi, PT",p:"gratis fino a 20 clienti (le fasce 21-80, 81-200 e 201+ sono a pagamento, importi non riportati nel testo) · Plus 48,60 €/mese clienti illimitati · MyApp da 90 €/mese · modulo Personal Training 29 €/mese (schede, salute, caricamento della dieta). IVA esclusa, pacchetto annuale",m:"piano per struttura più servizi aggiuntivi",it:"sì",f:"italiano, gestionale completo (abbonamenti, accessi, fatturazione elettronica, cassa), CRM e WhatsApp",w:"pensato per la struttura: schede e dieta solo con il modulo Personal Training a parte",s:["apO","appp"],x:"La dieta nel modulo Personal Training è un caricamento: chi la scrive deve comunque essere un professionista abilitato."}
 ],
 // calcolo dell'ordine di grandezza: solo da numeri con fonte, gli intervalli restano intervalli
 size:{
  pros:[{l:"Personal trainer",lo:70000,hi:120000,f:"pt_n"},{l:"Biologi nutrizionisti",lo:13000,hi:15000,f:"bio_n"},{l:"Dietisti",lo:6000,hi:6000,f:"diet_n"}],
  price:{lo:14,hi:50,why:"prezzo d’ingresso mensile dei concorrenti in euro (Harbiz da 14 €, Nutrium da 30 €, FitSuite da 50 €)"},
  note:"È un TAM teorico: tutti i professionisti per un prezzo d’ingresso, per 12 mesi. Per il SAM e il SOM servono due numeri che ancora non hai: quanti seguono clienti in modo continuativo e userebbero un’app (dalle interviste e dal sondaggio) e quale quota puoi raggiungere coi tuoi canali (è una decisione tua). Li inserisci in Numeri."
 },
 // conclusioni preliminari della sola ricerca desk
 concl:[
  {t:"La domanda cresce, ma l’Italia è in ritardo",b:"In Europa iscritti e ricavi sono ai massimi. In Italia gli iscritti crescono poco (+11% dal 2017, contro +37% in Spagna) e la penetrazione resta intorno al 10%. Ci sono margini, ma non contare su un mercato che corre da solo.",f:["eu_mem","it_mem","it_pen"]},
  {t:"Offerta frammentata: tanti piccoli clienti",b:"Circa 8.000 palestre in gran parte indipendenti e tra 70.000 e 120.000 PT senza albo. Vendi a tanti piccoli professionisti, quindi il costo di acquisizione (CAC) deciderà se il modello sta in piedi.",f:["it_club","pt_n"]},
  {t:"I concorrenti fanno pagare per cliente e aggiungono extra",b:"Le pagine prezzi ufficiali lo confermano: Trainerize, Everfit e TrueCoach salgono a scaglioni di clienti e vendono a parte nutrizione avanzata, pagamenti e automazioni; App Palestre vende a parte il modulo Personal Training. C’è spazio per un prezzo semplice, tutto incluso, con app in italiano e conversione dei piani.",f:[],c:["trzO","efO","tcO","apO"]},
  {t:"Il vantaggio più solido viene dalla legge",b:"Un PT non può dare diete personalizzate. Gino Fit separa già i ruoli e fa lavorare PT e nutrizionista sullo stesso cliente. È un messaggio forte per entrambi: lavorare in squadra, in regola.",f:["law_diet"]},
  {t:"Il valore vero è l’aderenza",b:"Un italiano su quattro ha smesso uno sport praticato in passato, e l’uso delle app per il fitness cresce (dal 18% al 33%). Il professionista non compra un’app: compra clienti che restano e ottengono risultati.",f:["it_drop","it_app"]},
  {t:"Il nutrizionista ha un mercato protetto e una domanda enorme",b:"Circa 13.000 biologi nutrizionisti e 6.000 dietisti per quasi un adulto su due in eccesso di peso. Le loro visite sono detraibili, il personal training no: un PT che lavora in squadra con un nutrizionista offre al cliente un percorso più completo e in regola.",f:["bio_n","nu_peso","law_tax"]},
  {t:"Cosa non sappiamo ancora (lo dicono le interviste)",b:"Quanto tempo perdono oggi, cosa usano, chi pagherebbe (il professionista o il cliente), quanto e con che modello. Senza questi numeri qualsiasi previsione di fatturato sarebbe inventata.",f:[]}
 ]
};
