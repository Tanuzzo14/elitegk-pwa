# Zeno Fit - PWA (Cloudflare Pages + D1)

> Mappa completa del progetto: `CLAUDE.md` (panoramica e regole) e `docs/GRAFO.md` (generato da `scripts/grafo.py`).
Struttura: index.html, sw.js, manifest.webmanifest, icon-192/512.png, schema.sql, functions/api/[[path]].js

## Deploy senza codice in locale
1. GitHub: crea un repo, "Add file > Upload files", trascina TUTTI i file e la cartella `functions` (estrai prima lo zip). Commit.
2. Cloudflare > Workers & Pages > Create > Pages > Connect to Git > scegli il repo. Build command: vuoto. Output directory: `/`. Deploy.
3. Cloudflare > Storage & Databases > D1 > Create database `elitegk` > Console > incolla `schema.sql` > Execute.
4. Pages project > Settings > Bindings > Add > D1 database: variable `DB` = elitegk (Production e Preview).
5. Pages project > Settings > Variables and secrets: `ADMIN_USER` = il nome utente dell’amministratore (testo, non scriverlo da nessuna parte nel repo) e `ADMIN_PASSWORD` = la tua password (tipo Secret). Opzionale: `REGISTRATION` = closed per chiudere le registrazioni.
6. Deployments > Retry deployment. Apri l'URL, accedi, poi Chrome > menu > Installa app.
La password admin non e' nel repo: per cambiarla modifica il secret e rifai il deploy.

## Struttura del codice
- `index.html`: solo la struttura della pagina; stili in `css/app.css`, logica in `js/` (caricati in quest'ordine):
  `core.js` motore (calendario, pasti, punteggio, stato) · `views.js` viste del cliente · `sheets.js` finestre e impostazioni ·
  `pro.js` Pannello Pro su telefono · `editor.js` editor del piano · `pro-tools.js` promemoria, abbonamenti, nuovo cliente ·
  `demo.js` modalità demo · `pro-desk.js` Pannello Pro su computer · `pro-client.js` dashboard del cliente · `app.js` navigazione e avvio.
- `functions/api/[[path]].js`: le rotte dell'API. Il codice di supporto sta in `lib/api/` (http, sanitize, auth, db, push, links),
  non raggiungibile dal browser grazie a `functions/_middleware.js`.

## Sicurezza
- Password con PBKDF2-SHA256 e salt casuale; login a tempo costante anche per utenti inesistenti; blocco dopo troppi tentativi.
- Sessione in cookie `__Host-sid` (HttpOnly, Secure, SameSite=Strict), salvata sul server solo come hash; le sessioni del vecchio cookie `sid` restano valide fino alla scadenza.
- Cambio password (disconnette gli altri dispositivi), "Esci da tutti i dispositivi" ed eliminazione dell'account nelle Impostazioni.
- Corpo delle richieste letto con limite reale di dimensione, controllo dell'origine sulle scritture, query sempre parametrizzate, testo degli utenti ripulito prima del salvataggio, header CSP e anti-framing.
- La password dell'amministratore resta nel secret `ADMIN_PASSWORD` di Cloudflare.

## Cabina di regia (/hq)

Pagina riservata all’amministratore per far crescere Zeno Fit Pro (`hq.html`, `js/hq.js`, `js/hq-data.js`, `css/hq.css`; API in `lib/api/hq.js`).

- **Plancia**: il prossimo passo della roadmap in evidenza, indicatori, avvisi calcolati dai dati (ognuno con il perché e il concetto del master), promemoria e diario delle decisioni.
- **Prossimi step**: roadmap in sei fasi (prodotto, ricerca desk, interviste, validazione, pilota, lancio). Alcuni step si aggiornano da soli con i dati; si possono aggiungere step propri.
- **Professionisti**: crea account con password provvisoria (mostrata una sola volta), ruoli, nuova password, disattivazione (i collegamenti con i clienti vanno in pausa, i dati restano).
- **Lead e sondaggio**: risposte della landing /pro, grafici, stati della pipeline e note.
- **Interviste**: tracce per PT e nutrizionisti, modalità dal vivo con salvataggio automatico, etichette ed evidenze sulle ipotesi; sintesi con Empathy Map e insight (4R).
- **Ipotesi**: Lean Startup, con evidenze raccolte dalle interviste.
- **Mercato**: report visivo in otto capitoli (sintesi, domanda, professionisti, concorrenti, dimensione, regole, conclusioni, fonti) con indice laterale, grafici animati e stampa in PDF. Dati in `lib/hq/market.js`: ogni numero ha fonte, data e affidabilità (A, B, C).
- **Numeri**: trial e take rate, CLTV, CAC e payback con le formule del corso. Calcola solo con i dati inseriti.
- **Ripasso**: i concetti di marketing e strategia usati nella pagina.

Tutti gli endpoint `hq/*` rispondono 404 a chi non è amministratore.

## Motion

Token comuni (`--e-in`, `--e-std`, `--d-s`, `--d-m`, `--d-l`) in `css/app.css` e `css/hq.css`, ispirati a Material Design 3; durate tra 150 e 450 ms. Le animazioni di ingresso partono solo quando si apre una vista, non nei ridisegni, e si spengono con `prefers-reduced-motion`.

## Salvataggio dei dati
- Il diario di ogni giorno è una riga a sé nella tabella `days` (creata da sola al primo uso). Lo stato generale (piano, impostazioni, pesi…) resta in `state`.
- L'app invia solo i giorni cambiati; le modifiche non salvate restano in coda (offline, app chiusa) e partono appena possibile. Tra più dispositivi vince la modifica più recente (`_t`).
- I diari salvati nel vecchio formato si spostano nella tabella `days` al primo accesso di ogni utente.

## IA per "Hai mangiato altro?" (facoltativa)
Pages project > Settings > Bindings > Add > Workers AI, variable `AI`, poi Retry deployment. Senza binding l'app riconosce i cibi sul telefono con l'elenco interno.

## Valori nutrizionali da tabelle ufficiali

«Hai mangiato altro?» e la ricerca nell'elenco dei cibi extra prendono, in quest'ordine di preferenza, i valori per 100 g da tabelle ufficiali interrogate in tempo reale (con cache di 30 giorni nella tabella D1 `fdbc`):

- CREA, [Tabelle di composizione degli alimenti](https://www.alimentinutrizione.it), Aggiornamento 2019 – Website a cura di L. Marletta e E. Camilli (CC-BY 3.0): copia locale dei valori per 100 g in `lib/data/crea.json`, cercata in italiano;
- ANSES, [tabella Ciqual](https://ciqual.anses.fr) (Licence Ouverte / Etalab), interrogata in tempo reale;
- [USDA FoodData Central](https://fdc.nal.usda.gov) (pubblico dominio, CC0), Foundation, SR Legacy e FNDDS;
- [Open Food Facts](https://world.openfoodfacts.org) per i prodotti di marca (licenza ODbL). Regole che rispettiamo: attribuzione «© Open Food Facts contributors» con link in ogni schermata che mostra quei valori; User-Agent dell'app su ogni chiamata; massimo 8 ricerche al minuto (il limite di Open Food Facts è 10 al minuto per indirizzo IP); i dati restano separati dalle altre tabelle (cache `offc` solo con dati Open Food Facts) e non vengono uniti in un nuovo database. Sul server c'è una copia dei prodotti di marca più scansionati venduti in Italia (`lib/data/off-it.json`, licenza ODbL, vedi `lib/data/off-it.LEGGIMI.md`): la rigenera ogni mese la GitHub Action `.github/workflows/off-it.yml` dall'esportazione ufficiale su Hugging Face, e si usa prima della ricerca online. Nell'elenco offline ci sono 12 prodotti di marca (`FOODB` in `js/sheets.js`) con i valori dell'etichetta presi da Open Food Facts, sempre mostrati con la stessa attribuzione.

L'IA (Workers AI) capisce il testo, lo traduce in una ricerca e sceglie la voce giusta tra quelle trovate; non inventa i valori. Se nessuna voce va bene, il cibo è mostrato come «stima».

Configurazione: chiave gratuita da https://api.data.gov/signup/ salvata come secret Cloudflare `USDA_API_KEY` (Pages → Impostazioni → Variabili e secret, Production). Senza chiave si usa `DEMO_KEY`, limitata a poche richieste l'ora.

## IA: Workers AI e riserve gratuite

"Hai mangiato altro?" usa Workers AI (binding `AI`): Gemma per capire il testo, Llama 3.1 8B per i compiti semplici. Il piano gratuito di Cloudflare dà 10.000 Neurons al giorno; superati, le chiamate falliscono fino all'azzeramento delle 00:00 UTC.

Se Workers AI non risponde, il server prova in ordine le riserve gratuite configurate come secret su Cloudflare Pages (Production). Senza chiave una riserva viene semplicemente saltata:

- `MISTRAL_API_KEY` (modello `mistral-small-latest`, cambiabile con `MISTRAL_MODEL`) — https://console.mistral.ai
- `GROQ_API_KEY` (modello `openai/gpt-oss-120b`, cambiabile con `GROQ_MODEL`; i modelli Llama sono stati spenti da Groq il 16/08/2026) — https://console.groq.com
- `GEMINI_API_KEY` (modello `gemini-2.5-flash-lite`, cambiabile con `GEMINI_MODEL`) — https://aistudio.google.com

Attenzione ai termini dei piani gratuiti: Mistral può usare le richieste per l'addestramento (si può disattivare nel pannello), Google usa i contenuti del piano gratuito Gemini per migliorare i suoi prodotti. Il testo inviato è solo la descrizione del cibo, senza dati dell'utente.

Se nessun modello risponde, l'app usa l'elenco rapido e mostra il motivo («Dettaglio tecnico»).
