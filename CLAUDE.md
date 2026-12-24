# Zeno Fit — guida per chi lavora sul codice

PWA di fitness e alimentazione con una parte "Pro" per personal trainer e nutrizionisti.
Hosting: **Cloudflare Pages** (file statici) + **Pages Functions** (= Worker: tutto ciò che sta in `functions/` e `lib/api/` gira sul server) + **D1** (SQLite).
L'app vive nella cartella `elitegk-pwa/`. Repo **pubblico**: niente segreti, nomi di persone, dati di clienti o dell'amministratore.

**Prima di toccare il codice leggi `elitegk-pwa/docs/GRAFO.md`**: elenca file, funzioni con riga e chi le usa, endpoint, tabelle D1, secret, servizi esterni, chiavi localStorage. È generato: dopo ogni modifica rilancia `python elitegk-pwa/scripts/grafo.py` e committa anche `docs/`.

## Mappa in breve

| Dove | Cosa |
|---|---|
| `index.html` + `js/*.js` + `css/app.css` | App (cliente e Pro). Script globali caricati in ordine: `core` → `icons` → `views` → `sheets` → `pro` → `editor` → `pro-tools` → `demo` → `pro-desk` → `pro-client` → `ath-defs` → `pro-clinic` → `consent` → `cal` → `agenda` → `pilot` → `studio` → `game` → `app` |
| `js/core.js` | Motore: utilità (`$`, `esc`, `cln`), calendario, pasti, punteggio, stato `st`, sincronizzazione (`sv`, `stamp`, `flush`, `mergeLocal`), `api`/`api0` |
| `js/views.js` | Viste cliente: Oggi (o `vEasy`, vista essenziale), Allenamento, Dieta, Spesa, Percorso |
| `js/sheets.js` | Finestre: impostazioni (`setS`), elenco cibi `FOOD` (+ `FOODB` marchi), "Hai mangiato altro?" (`aiS`, `afRun`, `afLocal`, `afFromAI`, domanda quantità `afQDraw`, `afSave`, contatori `afStats`), ricerca cibi (`xS`, `xOff`) |
| `js/editor.js` | Editor del piano (Pro): `PE`, `peDraw`, `peGet`/`peSet` |
| `js/cal.js` | Calendario stile Teams/Google, direttamente nel pannello Pro (`calInline`) o in finestra (`calOpen`), stato per chiave in `CALS` (pro, st, cli): settimana o giorno con le ore, colori per professionista (`CALP`, `calCol`), colonne per professionista nella vista giorno dello studio; trascini su uno spazio libero → finestrella `calQuick` (Salva o «Altri dettagli»); trascini un appuntamento → `calMove` (avviso se si sovrappone) |
| `js/agenda.js` | Agenda: card cliente `apCard`/`apAll`, file `.ics` (`apIcs`), riquadro Pro `agBox` con il calendario (`agCfg`; per titolare e segreteria quello dello studio, `stInline`), scheda `agEd`, blocco nella scheda cliente `agCx`, dati demo `agDapi` |
| `js/pilot.js` | Pilota: feedback (`fbAsk` dopo il primo uso, `fbS`, `fbWeek` per i Pro), guida di Zeno (`tutStart`/`tutMaybe`: c cliente, p Pro, s studio, d giro guidato della demo `TUD` che apre davvero le schermate; pulsante «Giro guidato» nella barra della demo) |
| `js/studio.js` | Studio: Impostazioni (`stSet`), riquadro (`stBox`), agenda di tutti (`stAg`, `stEd`), gestione (`stMg`), invito `?studio=CODICE` (`stJoinAsk`), demo `stDapi` |
| `js/ath-defs.js` | Voci della scheda atletica (test, zone, tipi, stati), usate da `pro-clinic.js` e `share.html` |
| `js/pro*.js`, `consent.js` | Pannello Pro, scrivania desktop, dashboard cliente, cartella clinica, consensi |
| `js/hq*.js`, `hq.html`, `css/hq.css`, `lib/hq/` | Cabina di regia dell'admin. Il middleware la serve **solo** alla sessione admin |
| `pro.html`, `share.html` | Landing Pro con lista d'attesa; vista in sola lettura per l'équipe (link condiviso) |
| `sw.js` | Service worker: `const C="zf-vNN"` va **incrementato a ogni modifica di file statici** |
| `functions/_middleware.js` | Nasconde `lib/ scripts/ docs/ cron-worker/ .github/ schema.sql README.md`; HQ solo admin |
| `functions/api/[[path]].js` | Router API: controlli origine e dimensione, endpoint pubblici (login, register, invite, waitlist, share, cron) poi `who()` → endpoint con login |
| `lib/api/` | `http` (J, readJson) · `sanitize` (cln, csv) · `auth` (PBKDF2, sessioni, cookie) · `db` (tabelle, `rl` rate limit, `aud`) · `days` (diario per giorno) · `links` (Pro↔cliente) · `clinic` (file, condivisioni, consensi) · `league` · `push` · `hq` · `ai` · `fooddb` · `stats` · `appt` (agenda) · `pilot` (feedback ed errori) · `studio` |
| `lib/data/` | `crea.json` (CREA, CC-BY 3.0) e `off-it.json` (Open Food Facts Italia, ODbL, rigenerato ogni mese) |
| `scripts/` | `off_it.py` (elenco OFF), `grafo.py` (questo grafo) |
| `.github/workflows/` | `test.yml` (test a ogni push e PR), `off-it.yml` (mensile, commit del bot), `codeql.yml` (sicurezza a ogni push) |
| `tests/` | `*.test.mjs` server col router vero e D1 simulato (`node --import ./tests/register.mjs --test tests/*.test.mjs`); `ui_smoke.py` + `ui_extra.py` schermate nel browser sulla demo e banco di prova dei cibi (`food_bench.json`); nascosta dal middleware |
| `cron-worker/` | Worker separato che chiama `/api/cron` con `x-cron: CRON_KEY` |

## Zeno Fit v2 (React + Astryx sopra il motore attuale, in corso)

- **Documenti:** `elitegk-pwa/docs/SPEC.md` (tutte le funzioni dalla A alla Z, con codici), `docs/ARCHITETTURA-V2.md` (backend, BFF, frontend), `docs/V2-PARITA.md` (cosa è già nativo e cosa è ospitato). Leggerli prima di toccare la v2.
- **Dove:** sorgente in `web/` alla radice (non pubblicata), build in `elitegk-pwa/v2/` (pubblicata su `/v2/`, **committata**: dopo ogni modifica a `web/` lancia `npm run build` in `web/`). L'app attuale resta su `/`; server e API non cambiano.
- **Strati:** backend = `functions/` + `lib/api/` (invariato) · BFF = `web/public/bff.js`, script classico caricato dopo il motore (`js/core.js` … `js/studio.js`) e prima di `js/app.js`: `ZF.vm.*` dati pronti, `ZF.act()` elenco chiuso di azioni del motore, `ZFH` riceve `draw()`/`nav()` · FE = `web/src/` (React 19, Vite, Astryx) che legge solo `ZF.vm` e chiama solo `ZF.act`/`ZF.run`.
- **Parti ospitate:** ciò che non è ancora riscritto è HTML del motore dentro `<Host>` con lo stile di `css/app.css` limitato a `.lg` (`web/scripts/legacy-css.mjs` → `public/legacy.css`). Finestre (`#sh`), accesso, avvisi e guida restano del motore.
- **Agganci nel motore** (senza effetto su `/`): `draw`/`nav` in `app.js` passano a `ZFH` se c'è; `icons.js` rispetta `[data-noic]`/`[data-ic]`.
- **Navigazione v2:** Home (t) · Allenamento (w) · Dieta (m) · Mente (n) · Percorso (j); Spesa (p) e Messaggi (c) si aprono dal Percorso. Guida del cliente e della demo in `web/src/ui/Guida.jsx` (il BFF intercetta `tutStart('c'|'d')`).
- **Zeno 2:** disegno unico in `web/public/zeno2.js` (script classico prima di `app.js`: sostituisce `zeno()` anche nelle parti ospitate); animazione in `web/src/ui/ZenoLive.jsx` (Web Animations API, rispetta «riduci movimento»), reazioni con `zenoSay('hop'|'cheer'|'wave'|'nod')`.
- **Contenuti «Come funzioni»:** `web/src/content/corpoMente.js`, solo fonti ufficiali con link; ogni numero deve stare nella fonte.
- **Non regressione:** `tests/v2_coverage.py` (ogni codice di SPEC raggiungibile in v2), `tests/v2_parity.py` (stesse azioni = stesso `st`), `tests/regress_v1.py [rif]` (app su `/` identica al pixel al riferimento, cambi voluti in `tests/regress_allow.json`). Tutti in CI.
- **Stack:** Astryx con il tema locale **Zeno** (`web/src/themes/zeno/zenoTheme.ts`: estende Stone, accento #c93d00 / #ec7b38 al buio, Barlow, monospazio di sistema) → `npx astryx theme build …` e `npx astryx theme add zeno`; icone Lucide attraverso `Icon`; StyleX solo per i componenti che Astryx non ha (`BottomTabs`, `ScoreRing`, `Page`). `npx astryx doctor --built ../elitegk-pwa/v2` prima di consegnare.
- **Guide di design installate:** `.claude/skills/hallmark` (MIT) e `.claude/skills/unslop` (CC BY 4.0, credito a Damir Sokolovsky).

## Flussi principali

- **Salvataggio**: stato locale in `localStorage` (`zf`, `zfp`, `zfsyn`, `zfprd`); `stamp()` segna `_t` per giorno, `flush()` invia solo i giorni cambiati (`state` PUT con `logd`), coda offline con nuovi tentativi; server: tabella `days` con upsert `WHERE excluded.t>=days.t`; più dispositivi uniti con il `_t` più recente.
- **Micronutrienti dei pasti del piano** (`ai/meals`, 30/giorno, `aiMeals` in `ai.js`): l'editor (`peMicro`) li chiede al salvataggio solo per i pasti nuovi o cambiati, salva `m.mi` (intero pasto) e `m.mit`; `nuDay` conta i pasti segnati che li hanno (non le varianti). Minorenni solo Workers AI.
- **"Hai mangiato altro?"** (`ai/food`, 60/giorno per utente): **solo IA, niente tabelle** (le tabelle restano per la ricerca manuale nell'elenco, `foodSearch`).
  1. Una chiamata: l'IA estrae cibi, grammi, `qd` (quantità detta dall'utente), `mis` (tipo di misura), `st` crudo/cotto, valori per 100 g e micronutrienti `mi` (`MIB`, `miClean`). Ordine in `ask()`: **Gemini** (`GEMINI_API_KEY`, modello `GEMINI_MODEL` o `gemini-3.1-flash-lite`) → **Groq** (`GROQ_API_KEY`) → Workers AI Gemma → Llama 8B → Mistral. Per ogni cibo anche `nova` (1-4) e `glu` (glutine). `by` dice chi ha risposto. Con clienti nell'UE i termini di Gemini permettono solo il piano a pagamento: attivare la fatturazione prima di aprire a utenti veri.
  2. Marchi: valori dell'etichetta secondo l'IA (regola nel prompt).
  3. (vuoto: le tabelle CREA/Ciqual/USDA non entrano più in questo flusso)
  4. Valori sempre per 100 g × grammi; kcal ricalcolate dai macro se incoerenti.
  5. Client: se mancano quantità → schermata "Quanto ne hai mangiato?" (misure di casa `AFMIS`, porzioni relative `AFREL`, pezzi, grammi); se l'IA non risponde → elenco rapido `afLocal` con avviso e motivo (dettaglio tecnico solo all'admin, solo testi fissi).
- **Nutrienti e indici** (`sheets.js`: `NUS`/`NUR`, `nuItem`, `nuDay`, `nuWeek`, `nuIdx`, `nuBody`, `nuS`, `nuBtn`; scheda cliente del Pro in `cxNu`): nutrienti dei cibi aggiunti salvati in `g.x[i][2].mi` (anche acqua, fosforo, colesterolo, trans, omega-3/6, caffeina, alcol, lattosio, leucina, purine; `cg`/`ci` carico glicemico, `g`, `kc`, `nv` NOVA, `gl` glutine); indici calcolati: carico e indice glicemico medio, PRAL (Remer e Manz), densità energetica, sodio/potassio, omega-6/omega-3, % kcal ultra-trasformati. Riferimenti adulti: EFSA 2017, sodio 2019, acqua 2010, caffeina 2015; alcol ISS/CREA (unità 12 g, 2 uomo, 1 donna); zuccheri e saturi Reg. UE 1169/2011; uomo/donna in `st.set.sx`. Esclusi apposta (dati non affidabili da una stima): indice insulinico e di sazietà, polifenoli, antinutrienti, istamina, FODMAP, additivi e contaminanti. I pasti del piano non hanno ancora i micronutrienti: totale parziale → barre neutre.
- **Età** (`ageUI`/`ageErr`/`ageBody` in `app.js`; `ageOf`, `isMinor` in `db.js`; colonna `users.bym` «AAAA-MM» solo per i minorenni): registrazione con `adult:true` oppure 14-17 anni con `bym` e `cons:true`; sotto i 14 anni no (in Italia serve il consenso di un genitore, art. 2-quinquies Codice privacy, con una verifica reale che l'app non ha ancora). Minorenni: `ai/food` solo Workers AI (`local`), niente Gemini/Groq/Mistral; il Pro vede «Minorenne» (`mn`). Variabile `MINORS=off` su Cloudflare per tornare ai soli maggiorenni.
- **Punteggio e piano nuovo** (`planFreeze`, `planPrevFreeze`, `dstat`/`dstat0` in `core.js`): il punteggio dei giorni passati si ricalcola col piano attuale, quindi prima di cambiare piano si fissa in `log[giorno].zs` (si tiene il più alto). Il server, a `pro/plan`, lascia il piano vecchio in `planPrev`/`hbPrev` finché l'app non lo usa e lo toglie.
- **Contatori anonimi** (`stats/food`): solo quantità scritte o scelte dall'utente e cibi non capiti; tabelle `st_por`, `st_food` (utenti distinti via hash mensile in `st_seen`, cancellato dopo 40 giorni), `st_miss`; esclusione con `st.set.nst`. **Da usare solo sopra una soglia minima di utenti distinti.**
- **Agenda** (`appt/list`, `appt/save`, `appt/act`; tabella `appt`): crea e modifica solo il Pro collegato (`links.pro=me.id`, collegamento attivo); il cliente conferma, chiede di spostare o annulla. Push subito a ogni cambio; promemoria dal cron il giorno prima (`r1`) e un'ora prima (`r2`). Testi delle notifiche generici (giorno, ora, nome del Pro): mai note o motivo della visita. Il cliente può scaricare il `.ics`.
- **Crudo/cotto** (`ai.js`): ogni cibo ha `st` (crudo/cotto); `stPick` scarta o sostituisce la voce di tabella nello stato sbagliato; i piatti composti senza grammi sono «piatto pronto»; `plaus` segna «da controllare» ciò che è fuori dal plausibile → il client chiede la porzione (piccolo/normale/abbondante con le kcal).
- **Agenda dello studio**: `appt/save` accetta `pro` diverso da sé solo se `canBook` (titolare o segreteria dello stesso studio); `byu` = chi l'ha fissato; sovrapposizione → 409 `clash`, si salva con `force`.
- **Studio** (`studio`, `studio_m` con `col` = colore nel calendario scelto dal titolare, `studio_inv`): permessi che si sommano (adm titolare, desk segreteria); chi gestisce l'agenda vede dei colleghi solo nomi dei clienti attivi e appuntamenti, mai piani o cartelle. Il fondatore resta titolare; chiudere lo studio non tocca clienti e dati.
- **Cartella per area** (`clinic.js`): file e accessi in sola lettura hanno `area` clin (nutrizionale) o ath (scheda atletica e riabilitazione), ognuna col suo ambito e consenso.
- **Accesso per l'équipe** (`share.html`): password generata dal server alla creazione (`sharePw`, due parole + 4 cifre, solo hash PBKDF2 in `shares.pws/pwh`), mostrata una volta al Pro (`shPwBox`); `GET share` dice solo chi e a chi, i dati arrivano con `POST share/open {t,pw}` insieme a un gettone di visione di 2 ore (`share_view`) che serve per i documenti e per rispondere; 5 errori = blocco di 1 ora per accesso e per IP (`share_fail`); gli accessi senza password (creati prima) rispondono 410. Chi ha l'accesso risponde al consulto (`share/ind`, tabella `share_ind`, entrambe le aree): la legge solo il Pro, Zeno Fit non risponde, la scheda non cambia da sola.
- **Consulti** (`pro-clinic.js`, `clin.ref`): stati i da inviare · a inviato (`sd`, `n` invii) · f chiuso (`ans`); `clRefSend` messaggio già pronto (motivo + dati scelti) con WhatsApp, email, Condividi o Copia; `clRefAns` registra la risposta (anche quella arrivata dal link) e può mandarla al PT come nota per l'allenamento (`tn.con`); dopo 7 giorni senza risposta compare tra le priorità con «Sollecita» (`needs` in `pro.js`).
- **Pilota**: feedback in `fb`, errori JS dal campo in `errlog` (`/api/err`, senza login, raggruppati, email e numeri lunghi tolti); si leggono nell'HQ (sezioni Feedback, Errori, Studi).
- **Vista essenziale**: `ezOn()` = `st.set.ez` del cliente, altrimenti `plan.ez` messo dal Pro nell'editor (scheda Abitudini; `mergePlan` lo conserva). Oggi mostra solo Nutrizione, Allenamento, Abitudini, Parametri.
- **Pro**: inviti con codice, collegamenti (`links`) con ambito (allenamento/alimentazione), il server verifica sempre `links.pro=me.id`.
- **Design (tema 2026 «quaderno dell'allenatore»)**: tutto l'aspetto passa dai token in cima a `css/app.css` (stessi nomi di prima: `--bg --card --c2 --tx --mu --bd --trk --ac --nv --ok --r`, più `--rc` raggio dei controlli e `--fh` carattere dei titoli), chiaro e scuro. Regole (Unslop, Hallmark): una sola rampa di neutri caldi, tre ruoli di testo, **un solo accento** `--ac` (contrasto ≥ 4,5:1 col bianco: niente arancioni scritti a mano), bordi sottili al posto delle ombre, niente sfumature/riflessi/ombre colorate, niente maiuscole spaziate né corsivi, niente rimbalzi né ingrandimenti al passaggio del mouse. Caratteri: Barlow e Barlow Semi Condensed in `fonts/` (SIL OFL 1.1, licenza in `fonts/OFL-Barlow.txt`), in cache nel service worker; numeri a larghezza fissa. **Icone**: `js/icons.js` (Lucide, ISC) sostituisce a schermo le emoji note con icone a linee (`EMO`, `zi`, `emoIc` con un MutationObserver; 🟢🟡🟠🔴 → pallino colorato); le emoji restano nei dati, nelle notifiche e nei messaggi. Emoji nuove nell'interfaccia: aggiungerle a `EMO` (il test «senza emoji» di `ui_smoke.py` lo segnala). Testi: niente saluti né punti esclamativi, etichette in minuscolo.

## Regole (non negoziabili)

- **Segreti** solo nei secret di Cloudflare (`ADMIN_USER`, `ADMIN_PASSWORD`, `CRON_KEY`, `VAPID_PRIVATE_KEY`, `USDA_API_KEY`, `MISTRAL_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`, …). Mai nel codice, nei commit o in chat.
- **Privacy**: nessun dato di clienti o pazienti nel repo o in chat; i dati sanitari si caricano solo dentro la piattaforma. L'amministratore non deve comparire pubblicamente (niente nome utente nel codice, commit con email noreply).
- **Sicurezza**: testo utente sempre con `esc()` nell'HTML e `cln()` sul server; query D1 sempre con `?`; ogni endpoint nuovo con login (dopo `who()`), controllo di proprietà e `rl()`; nessun testo d'errore originale verso il browser; nuove pagine riservate → aggiungerle al middleware.
- **Licenze dati**: CREA con citazione «Tabelle di composizione degli alimenti, Aggiornamento 2019 – Website a cura di L. Marletta e E. Camilli»; Open Food Facts con «© Open Food Facts contributors, ODbL» e dati tenuti separati; Ciqual e USDA citati. Vietati: NEVO, API CoFID (non commerciali), scraping di Google.
- **IA**: risparmiare Neurons (10.000/giorno gratis su Workers AI): niente modelli grandi per compiti semplici, niente funzioni di ricalcolo di massa.
- **Niente metriche inventate** nei testi dell'app o nei materiali.
- Testi dell'interfaccia in italiano, tono semplice.

## Come si lavora

- Prima di modificare: `git pull --rebase` (il bot di `off-it.yml` fa commit ogni mese). Si lavora sul ramo `dev` (Cloudflare pubblica un'anteprima); su `main` si arriva con una pull request quando i test sono verdi e l'utente approva.
- Dopo una modifica: `node --check` sui JS, `node --import ./tests/register.mjs --test tests/*.test.mjs` e `python tests/ui_smoke.py` (dalla cartella `elitegk-pwa`; aggiungi i controlli delle funzioni nuove in `tests/`), incrementa `sw.js`, rilancia `scripts/grafo.py`, controlla CodeQL dopo il push (GitHub → Security → Code scanning).
- Pubblicazione: push su `main` → Cloudflare Pages ripubblica da solo. I secret nuovi valgono dal deploy successivo ("Retry deployment").
