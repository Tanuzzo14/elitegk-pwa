# Gino Fit — specifica funzionale completa (dalla A alla Z)

> Documento di lavoro per chi riscrive o modifica l'app. Descrive **tutto quello che l'app fa oggi** (versione su `/`, file in `js/`), con il nome della funzione che lo fa, i dati che tocca e l'endpoint che chiama.
> Ogni funzione ha un codice (`C-…` cliente, `P-…` Pro, `S-…` server, `A-…` admin, `X-…` trasversale): la v2 deve coprirli **tutti** prima di prendere il posto dell'app su `/` (stato in `docs/V2-PARITA.md`).
> Complementi: `CLAUDE.md` (regole e flussi), `docs/GRAFO.md` (generato: file, righe, endpoint, tabelle).

## 0. Mappa veloce

| Area | Chi | Dove (oggi) | Codici |
|---|---|---|---|
| Accesso, registrazione, età, invito | tutti | `app.js` | X-01…X-12 |
| Primo avvio, scelta del profilo, piano | cliente | `views.js` `vWelcome`, `sheets.js` `setS` | C-01…C-08 |
| Oggi (completa ed essenziale) | cliente | `views.js` `vToday`, `vEasy`, `core.js` `nowItems` | C-10…C-39 |
| Allenamento e modalità esecuzione | cliente | `views.js` `vWork`, `sheets.js` `fs`… | C-40…C-59 |
| Dieta, pasti, «Hai mangiato altro?», elenco cibi, nutrienti | cliente | `views.js` `vDiet`, `sheets.js` | C-60…C-89 |
| Spesa | cliente | `views.js` `vShop` | C-90…C-94 |
| Percorso (progressi) | cliente | `views.js` `vPath` | C-95…C-109 |
| Gioco: punteggio, serie, livelli, traguardi, classifica | cliente | `core.js`, `game.js` | C-110…C-129 |
| Impostazioni e account | cliente | `sheets.js` `setS`, `app.js` | C-130…C-159 |
| Team, messaggi, consensi, appuntamenti lato cliente | cliente | `pro.js`, `consent.js`, `agenda.js` | C-160…C-179 |
| Pannello Pro (mobile e scrivania) | Pro | `pro.js`, `pro-desk.js` | P-01…P-29 |
| Nuovo cliente, inviti, abbonamenti | Pro | `pro-tools.js`, `pro.js` | P-30…P-44 |
| Editor del piano | Pro | `editor.js` | P-45…P-69 |
| Dashboard del cliente (5 schede) | Pro | `pro-client.js` | P-70…P-99 |
| Cartella clinica, scheda atletica, équipe, consulti | Pro | `pro-clinic.js`, `ath-defs.js` | P-100…P-139 |
| Agenda, calendario, studio | Pro | `cal.js`, `agenda.js`, `studio.js` | P-140…P-169 |
| Demo, giro guidato, feedback | tutti | `demo.js`, `pilot.js` | X-20…X-39 |
| Pagine pubbliche: landing Pro, accesso équipe | esterni | `pro.html`, `share.html` | X-40…X-49 |
| Cabina di regia | admin | `hq*.js`, `hq.html` | A-01…A-30 |
| Server, sincronizzazione, cron, push, IA | — | `functions/`, `lib/api/` | S-01…S-60 |
| PWA, temi, icone, testi | — | `sw.js`, `css/app.css`, `icons.js` | X-50…X-69 |

---

## 1. Modello dei dati del cliente (`st`, in `localStorage.zf` e sul server)

`fresh(plan)` in `core.js` crea lo stato; `mig()` lo migra (versione `v:3`).

| Campo | Contenuto |
|---|---|
| `v` | versione dello stato (3) |
| `start` | primo giorno (AAAA-MM-GG): da qui partono serie e XP |
| `plan` | piano: stringa (`"gk"`, `"base"`, `"sq"`, `"fit"`, `"rip"` = modelli `TPL`) oppure oggetto piano (vedi §2) |
| `planBy`, `planAt`, `planRev`, `planSeen` | chi ha mandato il piano, quando, revisione, se il cliente l'ha visto (banner «… ha aggiornato il tuo piano») |
| `planPrev`, `hbPrev` | piano e abitudini precedenti, lasciati dal server a `pro/plan`: servono a fissare il punteggio dei giorni passati (`planPrevFreeze`) e poi si tolgono |
| `log` | diario per giorno: `log["AAAA-MM-GG"] = g` (vedi sotto) |
| `hb` | abitudini attive `[{id,n,i (emoji),mn?}]` |
| `wt` | peso per giorno `{giorno: kg}` |
| `ms` | misure per giorno `{giorno:{vita,fianchi,…}}` |
| `ts` | test di controllo per giorno |
| `sp` | spunte della spesa per ciclo |
| `cup` | coppe / premi riscattati |
| `lg` | dati della classifica (gruppo) |
| `wkx` | settimana diversa dal solito: `{lunedì:{t:[giorni squadra],m:[giorni partita]}}` |
| `evx` | eventi del singolo giorno (es. `"match"`: partita extra) |
| `tto` | orario dell'allenamento cambiato per una data |
| `ft` | sessione di concentrazione in corso (timestamp) |
| `msk` | traguardi della serie già festeggiati |
| `xr`, `xa`, `xw` | stato delle reazioni di Zeno, avvisi, settimana |
| `wkok` | settimane confermate |
| `go` | obiettivo principale |
| `rm` | promemoria calcolati (`remCalc`) che il cron trasforma in notifiche |
| `_t`, `_u` | marca temporale per la sincronizzazione, utente proprietario |
| `set` | impostazioni (sotto) |

**`st.set`**: `tt` orario abituale di allenamento · `sd` giorno della spesa · `kt` obiettivo kcal manuale · `th` tema (auto/chiaro/scuro) · `ps` inizio del piano (settimane del ciclo) · `wf`/`wt`/`wd` orario e giorni di lavoro (micro-reset) · `av` giorni in cui può allenarsi · `dg` obiettivo di punti del giorno · `ez` vista essenziale · `sx` uomo/donna (nutrienti) · `snd` suoni · `rm` quali promemoria (pensiero, allenamento, pasti, integratori, routine, esame serale…) · `nst` esclusione dai contatori anonimi · `tut` guida vista · `fbd`/`fbw` feedback chiesto.

**Giorno `g = st.log[giorno]`**:

| Chiave | Significato |
|---|---|
| `e` | esercizi fatti `{idEsercizio:1}` |
| `s` | serie/carichi per esercizio (`sLoad`, `ss`) |
| `ws` | allenamento avviato |
| `rp`, `mn` | RPE della seduta e minuti fatti |
| `ea` | alternativa scelta per un esercizio `{base:scelto}` |
| `alt` | seduta alternativa scelta |
| `bc` | blocchi condizionali attivati |
| `m` | pasti fatti `{idPasto:1}` |
| `mv` | variante del pasto scelta (0 base, 1..n alternative, `"s0"`… swap) |
| `x` | cibi aggiunti `[[nome,kcal,macro,idPastoSostituito,sostituisce?]]`, in `x[i][2].mi` i micronutrienti |
| `h` | abitudini fatte |
| `su` | integratori presi |
| `rt` | routine a orario fatte |
| `sl` | sonno `{h ore, q qualità}` |
| `dm` | indolenzimento (DOMS 0-5) · `bad` dolore/malessere (semaforo rosso) |
| `jd`, `j` | esame serale chiuso e risposte |
| `fo` | minuti di concentrazione |
| `mr`, `mrt` | micro-reset fatti e ora dell'ultimo |
| `rw` | premio riscattato |
| `zs` | punteggio fissato col piano in vigore quel giorno |
| `d`, `n`, `rr`, `hr`, `bo`, `gain`… | campi secondari di gioco e note |

Chiavi `localStorage`: `zf` stato, `zfp` profilo, `zfsyn` sincronizzazione, `zfprd` profilo da ridisegnare, `zw` coda errori, `demo` modalità demo, `egk` vecchio stato (migrazione), `inv`/`stc`/`pal` (sessionStorage) codice invito, codice studio, attivazione Pro, `tut` guida, `zfcpv` anteprima consenso, `zfpush` notifiche, `hq_iv_draft`/`hq_rip` (cabina di regia).

## 2. Modello del piano (`p = PL()`)

Modelli pronti `TPL`: `gk` Portiere (12 settimane, semaforo), `sq` Sport di squadra, `fit` Forma e forza OMS, `rip` Ripartenza, `base` Studio e abitudini. Scelta iniziale `TYS` (6 profili: Portiere, Sport di squadra, Gara/evento, Mi alleno per me, Riparto da zero, Solo studio e abitudini).

| Campo | Contenuto |
|---|---|
| `id`, `name`, `v` | identità del piano |
| `gk` | calendario «portiere»: palestra A/B, primer e reset attorno a squadra e partite |
| `weeks` | durata del ciclo (settimana n e fase 1-4 in `pweek`) |
| `sem` | semaforo dell'allenamento (verde/giallo/rosso da sonno, DOMS, dolore) |
| `w` | pesi del punteggio `{wo,m,hb,sl,j,fo}` |
| `ex` | esercizi `{id:{n,d,no,yt,ld,rec}}` (nome, dose, note, video, carico, recupero) |
| `sessions` | sedute `{id:{n,k (gym/home/cardio/team/match/pre/reset/rest),s,at,dur,aer,md (-1/1 legata alla partita),pre,post,alts,blocks:[{h,c (condizionale),it:[{e,d,alt,ss}]}]}}` |
| `week` | settimana tipo `{0-6: idSeduta}` · `wkt` orario per giorno |
| `ml` | pasti `[{id,n,ic,at:{t}|{rel:pre/post,min},days,when,txt,k,mac:{p,c,f},dv:{giorno:{…}},alt:[…],ing:[[n,q,cat,u]]}]` (vecchio formato `meals` convertito da `mlConv`) |
| `mac` | obiettivi macro in g/kg per tipo di giornata `{c:{gym,team,match,rest,def},p,f,kg}` |
| `sw` | swap anti-craving `[{n,txt,k,mac}]` |
| `sup` | integratori `[{id,n,dose,at,days,when,no}]` |
| `rt` | routine a orario `[{id,n,at,days,steps:[{l,x,s}]}]` |
| `shop` | lista della spesa (categorie, quantità, `pk` confezioni) |
| `habits` | abitudini proposte |
| `goals` | obiettivi `[{id,n,u,dir,to}]` (peso, misure, test) |
| `tests` | test di controllo |
| `info` | schede informative (lezioni, `lesS`) |
| `focus` | concentrazione/studio `{n,ic,goal minuti,len:[durate]}` |
| `work` | micro-reset al lavoro `{n,t,every minuti}` |
| `reward` | premio settimanale |
| `prog` | progressione dei carichi |
| `ez` | vista essenziale messa dal Pro |
| `team`, `pro` | professionisti del piano |

Calendario della settimana: `build()` mette prima sport e partite (profilo `prof`: `sport`, `sp` sport tra 30 in `SPORTS`, `nt` allenamenti, `team` giorni, `mt` partite, `tt`/`mtt` orari, `ov` correzioni a mano, `gl` evento obiettivo), poi distribuisce le sedute individuali nei giorni disponibili (`st.set.av`), mai palestra il giorno prima della partita, recupero il giorno dopo; `dayOf`/`wkEv` gestiscono le settimane diverse (`st.wkx`); `glSid` gestisce l'evento obiettivo (vigilia, giorno dopo, scarico nelle 2 settimane prima, Bosquet 2007).

---

## 2bis. Cliente

### C-01…C-08 Primo avvio e piano
- **C-01 Benvenuto** (`vWelcome`): Zeno si presenta, «Cosa fai?» con i 6 profili `TYS`, oppure «Carica il tuo piano» (.json).
- **C-02 Scelta del profilo** (`tyList`, `obSet`): imposta modello e profilo, `api profile`.
- **C-03 Sport e calendario** (`spBox`, `spList`, `spDay`, `spU`): sport, numero di allenamenti, giorni di squadra e partite, orari; «Nessuna» partita.
- **C-04 Evento obiettivo** (`glBox`, `glSet`): nome e data di gara/evento; «Rimuovi l'evento».
- **C-05 Correzioni a mano del calendario** (`calFix`): spostare sedute per giorno; «Ripristina tutto automatico».
- **C-06 Giorni disponibili** (`avBox`, `avT`): almeno un giorno.
- **C-07 Importa / esporta piano** (`plImp` con `plValid`, `plExp`); conferma prima di sostituire un piano personale (`confirmS`); `plSet` attiva il piano e fissa il punteggio (`planFreeze`).
- **C-08 Modifica del piano personale** (`plEdit`: apre l'editor anche al cliente senza Pro).

### C-10…C-39 Oggi
- **C-10 Intestazione**: «Oggi» + data, striscia dei 7 giorni (`strip`, `selDate`) per guardare altri giorni.
- **C-11 Anello del punteggio** (`ring`, `dstat`): punti del giorno, obiettivo del giorno (`dgSheet`), XP.
- **C-12 Card di Zeno** (`znCard`, `znMsg`, `zReact`, `zKind`): messaggio contestuale, espressione secondo il momento; si può accarezzare (`zPet`) o nascondere (`zHide`); `cheer` quando si raggiunge l'obiettivo.
- **C-13 Serie e livello**: «🔥 N giorni di serie», «Liv. N» (`streaks`, `lvXP`, `level`).
- **C-14 Banner piano aggiornato**: «… ha aggiornato il tuo piano» con «Guarda» / «Ok».
- **C-15 «Adesso»** (`nowItems`): lista ordinata per priorità di cosa fare ora, con pulsante d'azione: dormire, sonno/check-in, pesata a digiuno, allenamento (in corso, in ritardo, tra poco, completato), pasti dell'ora («È ora di pranzo» → «Fatto ✓»), pasto passato non segnato, post-allenamento, integratori («Preso ✓»), routine («Avvia»), micro-reset al lavoro, sessione di concentrazione («Avvia N min» / «Termina la sessione»), spesa del giorno, esame serale, test, premio. Più avanti nella giornata: elenco «Più tardi» (`LTR`).
- **C-16 Oggi in sintesi**: kcal, allenamento, abitudini, sonno.
- **C-17 Semaforo** (`semBox`, `semOf`): verde/giallo/rosso con cosa cambia nella seduta.
- **C-18 Abitudini** (`th`): spunta, «Modifica abitudini ›»; abitudini con minuti contano per l'OMS (`omsW`).
- **C-19 Concentrazione**: `foStart`, `foStop`, «＋ Aggiungi minuti fatti senza timer» (`foAdd`).
- **C-20 Micro-reset** (`mrDone`, `workInfo`): ogni N minuti nei giorni e nelle ore di lavoro.
- **C-21 Premio** (`rwTake`).
- **C-22 Appuntamenti** (`apCard`): prossimo appuntamento con il Pro, «Confermo», «Chiedi di spostare», «.ics».
- **C-23 Consensi da decidere** (`consCard`).
- **C-24 Classifica della settimana** (`lgCard`).
- **C-25 Team** (`teamCard`): chi ti segue, «Chiedi il rinnovo», «Segnala o chiedi».
- **C-26 Feedback del pilota** (`fbCard`).
- **C-27 Vista essenziale** (`vEasy`, `ezOn`, `ezSet`): solo Nutrizione (prossimo pasto, «✓ Fatto», «Vedi tutti i pasti», «Ho mangiato altro»), Allenamento, Abitudini, Parametri («Registra il peso», «Registra le misure»); «Passa alla vista completa».
- **C-28 Aggiornamento automatico**: ogni minuto ridisegna Oggi; al cambio di giorno torna a oggi.

### C-40…C-59 Allenamento
- **C-40 Settimana** (`wkBox`): 7 giorni con il tipo (colori `KL`), «Settimana diversa dal solito?» (`wkAsk`, `wkCyc`), «↺ Torna alla settimana standard» (`wkReset`).
- **C-41 Seduta del giorno**: nome, descrizione, settimana del ciclo e fase, orario («🕒 … modifica» → `ttoS`), durata.
- **C-42 Partita extra** (`evX`): «🏆 … ho una partita in più» → quel giorno pre-gara e recupero.
- **C-43 Sedute alternative** (`setAlt`): il cliente sceglie quale fare.
- **C-44 Esercizi**: spunta (`te`), dose, note, video YouTube, alternativa per esercizio (`eaS`), blocchi condizionali «solo se» (`bcT`), carichi per serie (`ss`, `sLoad`), carico della volta prima (`prevLoad`), progressione (`infoBox`).
- **C-45 Modalità esecuzione** (`fstart`, `fs`, `fn`, `fb`, `fq`, `rt`, `recS`): schermo intero esercizio per esercizio, «▶ Come si esegue», timer di recupero, «Fatto · avanti», «Allenamento completato».
- **C-46 RPE e minuti** (`rpeBox`, `rpeSet`).
- **C-47 Scarico prima dell'evento** e vigilia/giorno dopo (testo automatico).
- **C-48 Routine a orario** (`rtS`, `rtD`): passaggi con timer, «Interrompi».

### C-60…C-89 Dieta e cibo
- **C-60 Pasti del giorno** (`slots`): orario (fisso o relativo all'allenamento), contenuto, kcal, macro; pasto corrente evidenziato e centrato.
- **C-61 Segna pasto** (`tm`) · **varianti e swap** (`mvS`, `mvSet`).
- **C-62 Calorie del giorno**: fatto/obiettivo (`st.set.kt` o somma del piano); **macro del giorno** (`macBox`, `macT`) in g/kg per tipo di giornata, chiede il peso se manca.
- **C-63 Integratori** (`supBox`, `tsu`).
- **C-64 Peso** (`wtS`, `wSave`, `wtChart`).
- **C-65 «Hai mangiato altro?»** (`aiS`, `afDraw`, `afRun` → `api ai/food`): testo libero → l'IA restituisce cibi, grammi, crudo/cotto, kcal, macro, micronutrienti, NOVA, glutine; «Ecco cosa ho capito» con − / + per porzione, «L'ho mangiato al posto del pasto» / «in più», «Aggiungi a oggi» (`afSave`). Se manca la quantità: «Quanto ne hai mangiato?» (`afQDraw`: misure di casa `AFMIS`, porzioni relative `AFREL`, pezzi, grammi). Se l'IA non risponde: elenco rapido `afLocal` con motivo e «Riprova». Valori «da controllare» → piccolo/normale/abbondante. Contatori anonimi `afStats` → `stats/food`.
- **C-66 Cerca nell'elenco** (`xS`, `xRes`, `xDraw`, `xOff` → `food/search`): elenco `FOOD` + marchi `FOODB` + Open Food Facts; grammi con − / +; «Inserisci a mano» (`xSave`); cibi aggiunti con × (`xDel`, `mxBox`).
- **C-67 Nutrienti e indici** (`nuS`, `nuBody`, `nuIdx`): Oggi / Ultimi 7 giorni, uomo/donna, barre rispetto ai riferimenti EFSA; carico e indice glicemico, PRAL, densità energetica, Na/K, ω6/ω3, % kcal ultra-trasformati, glutine.
- **C-68 Fonti dei dati** citate (CREA, Open Food Facts ODbL, Ciqual, USDA).

### C-90…C-94 Spesa
- **C-90 Lista per categoria** (`agg`, `ORD`) per «Tutta la settimana» o «Solo …» giorno; quantità e confezioni (`pkTxt`, `fqty`).
- **C-91 Spunta** (`tsp`), «✓ Segna tutta la spesa come fatta» (`spAll`), «Azzera le spunte di questo ciclo» (`spReset`), «💡 Per risparmiare».

### C-95…C-109 Percorso
- **C-95 Mappa di calore** del mese (`heat`) con ‹ ›, **barre** (`bars`), **statistiche** (`statGrid`): serie, migliore, giorni pieni, XP.
- **C-96 Obiettivi** (`goalsBox`, `goalCur`): peso, misure, test con «＋ Misure» (`msS`) e «🧪 Test di controllo» (`tsS`, storico).
- **C-97 Peso ultimi 90 giorni**, media mensile (`wAvg`).
- **C-98 Come è composto il punteggio**.
- **C-99 Sonno** (`sleepS`, `slSave`) ed **Esame serale** (`jourS`, `jSave`): «Chiudi la giornata».
- **C-100 Traguardi** (`msGrid`) e lezioni stoiche (`lesS`, `ckGoal`: tre pilastri, giornata dello stoico).

### C-110…C-129 Gioco
- **C-110 Punteggio** (`dstat0`): media pesata di allenamento, pasti, abitudini, sonno (7,5 h = pieno), esame serale, concentrazione. **C-111** fissato per giorno al cambio di piano (`zs`).
- **C-112 Serie** con una «protezione» a settimana (`fzOk`), **XP** e livelli numerici (`lvXP`), **gradi** (`LV`: Novizio, Discepolo, Prokoptōn, Praticante, Costante, Saggio in cammino).
- **C-113 Obiettivo giornaliero** (`dgSheet`, `dgSet`, `gOn`).
- **C-114 Traguardi** 3…1000 giorni (`MSD`, `msCheck`, `msParty`, coriandoli, `countUp`).
- **C-115 Suoni** (`snd`, `sndK`) e vibrazione (`buzz`).
- **C-116 Classifica** (`lgLoad`, `lgNew`, `lgJoin`, `lgLeave` → `league*`): gruppi con codice, punti della settimana.
- **C-117 Frasi di Zeno** (`ZMS`, `zrot`) e citazioni stoiche (`QS`).

### C-130…C-159 Impostazioni e account (`setS`)
- Il mio piano (esporta, cambia, modifica), Orari (allenamento, lavoro, giorni), Obiettivo principale, Premio, Obiettivo e suoni, Abitudini (＋, ×), Promemoria (`rmBox`), Notifiche (`ntBox`: attiva, prova, disattiva; aiuto iPhone `iosHelp`), Tema (`theme`), Vista essenziale, Uomo/donna, Contatori anonimi, Team (`teamBox`: interrompi, apri pannello Pro, «Sei un professionista?» → `proAct`), Studio (`stSet`), Consensi (`consBox`, «Chiedi una copia»), «🔑 Cambia password» (`pwS`), «Esci da tutti i dispositivi» (`outAll`), «Rivedi la guida di Zeno», «Qualcosa non è chiaro?» (`fbS`), «⬇︎ Scarica i miei dati (JSON)» (`exp`, include consensi e note), «Elimina il mio account» (`delS`, `delDo`), Esci (`out`, avvisa se ci sono modifiche non salvate).

### C-160…C-179 Rapporto con il professionista
- **C-160 Invito** (`invCheck`, `invAcc`): «Invito di …» → «Accetta e collegati»; se c'è già un Pro: «Passa al nuovo professionista» / «Resto con chi ho».
- **C-161 Messaggi** (`msgS`, `noteS`, `noteSend` → `note`, `notes`): tipo (domanda, dolore, difficoltà, cibo), testo.
- **C-162 Interrompi il collegamento** (`pStop` → `link/stop`).
- **C-163 Consensi** (`consSheet`, `consSet`): testo informativo (`infoTxt`), Acconsento / Non acconsento / Revoca; avviso se il testo è cambiato.
- **C-164 Condivisione con l'équipe** (`shareSheet`, `shareAns`): «Condividere la tua …?», «Cosa vedrà», Approva / Rifiuta.
- **C-165 Appuntamenti** (`apAll`, `apList`, `apAct`, `apIcs`): calendario o elenco, Confermo, Sposta, Annulla, aggiungi al calendario.

---

## 3. Professionista (Pro)

Ruoli: `pt` personal trainer, `nu` nutrizionista (anche entrambi). Ambito del collegamento: allenamento, alimentazione o entrambi (`scope`).

### P-01…P-29 Pannello
- **P-01 Commutatore** «Il mio percorso» / «Pannello Pro» (`modeSw`).
- **P-02 Mobile** (`vPro`): titolo «N clienti da seguire oggi», Zeno allenatore (`zCoach`), «Chi ha bisogno di te oggi» (`needs`: messaggi, dolore, inattività ≥3 giorni, aderenza <45, senza piano, recupero basso, abbonamento scaduto o in scadenza, consulto senza risposta da 7 giorni, nuovo cliente), «I tuoi clienti», «Inviti in attesa» (Piano, Link, Elimina).
- **P-03 Scrivania** (`vProDesk` su schermo largo): aderenza del team 14 giorni (`dkChart`), priorità di oggi, roster con filtri (`dkFil`), messaggi, azioni rapide.
- **P-04 Azioni**: «Nuovo cliente» (`nwOpen`), «Invito rapido (senza piano)» (`invS`), «Segui anche te stesso» (`proSelf`), «Collega un utente già registrato» (`proAddS`), «Abilita un professionista» (`proGrS`), «Passa al mio percorso».
- **P-05 Come sta il team** (`teamPulse`), **cartelle da guardare** (`clPulse`), **agenda** (`agBox`), **studio** (`stBox`), feedback settimanale (`fbWeek`).

### P-30…P-44 Clienti, inviti, abbonamenti
- **P-30 Nuovo cliente a passi** (`nwDraw`): nome e utente, ambito, Allenamento, Alimentazione, Abitudini, Obiettivi e abbonamento, Riepilogo → link d'invito (`pro/invite`).
- **P-31 Link d'invito** (`invShow`): «Rifinisci il piano prima che accetti» (`peOpenInv` → `pro/invite/data`), «Copia il link».
- **P-32 Abbonamento** (`subS`, `subSave` → `pro/sub`): importo, durata, inizio; badge e avvisi di scadenza (`subSt`, `mrr`).
- **P-33 Collegamento** pausa/riattiva (`pLink`), messaggio (`pmSend`).

### P-45…P-69 Editor del piano (`peDraw`)
Schede: Allenamento (settimana tipo `peWk`, orari, sedute `peS` con blocchi, esercizi, alternative, blocchi condizionali, ordine ↑↓), Alimentazione (`peM`: pasti `peML` con giorni, orario fisso o relativo, varianti, contenuto per giorno, macro `peMac`, swap `peSw`, integratori `peSup`, routine `peRt`, spesa `peShop`), Abitudini (`peH`, vista essenziale), «Incolla un piano scritto» (`impS`, `impParse`, anteprima `impPrev`, `impApply`), modelli (`peTpl`), Salva (`peSave` → `pro/plan`, oppure `pro/invite/data` se l'invito non è ancora accettato, `pro/profile` per il calendario sportivo).

### P-70…P-99 Dashboard del cliente (`pcS`, `cxDraw`)
Intestazione con nome, @utente, ambito, piano, collegato da, «Minorenne», «Modifica il piano», «Scrivi». Schede:
- **Panoramica** (`cxOv`): ultimi 28 giorni, questa settimana, come sta (`cxWellBox`: sonno, prontezza, DOMS), obiettivo e note, guida rapida (`cxGuide`).
- **Allenamento** (`cxTr`): mappa muscolare (`MUS`, `MR`, `musOf`), equilibrio spinta/tirata, volume (`cxVol`), carichi (`cxLoads`), sedute, test fisici, infortuni e limitazioni (`cxInj` → `pro/info`).
- **Scheda atletica** (`cxAt`): test, zone, infortuni, carico settimanale, note del preparatore, riabilitazione e documenti (vedi P-100).
- **Alimentazione** (`cxNu`): calorie 14 giorni, peso, pasti, scelte fuori piano, nutrienti e indici, profilo alimentare (`cxFpEd`).
- **Cartella** (`cxCl`): vedi sotto.
- **Messaggi e gestione** (`cxMg`): conversazione, invio, abbonamento, pausa, piano.

### P-100…P-139 Cartella clinica e scheda atletica
- **Prima dei dati sanitari** (`clGate`): accordo sul trattamento (`clDpa` → `pro/dpa`) e consenso del cliente (`clAsk` → `pro/consent/ask`, anteprima `clPreview`).
- **Contenuti**: visite e controlli (`clNext`, «Fissa in agenda»), composizione corporea (`clBia`, obiettivi), esami e parametri (`clLabs`), anamnesi (`clAnam`), farmaci e integratori (`clMeds`), diario del percorso (`clTimeline`), referti allegati (`clFilesBox`, `clUp`: PDF/JPG/PNG ≤10 MB → `pro/file/up`), relazione stampabile (`clPrint`), elimina la cartella (`clWipe`).
- **Équipe di cura** (`clTeam`, `clEdTeam`): persone esterne; **accesso in sola lettura** (`clEdShare` → `pro/share`, password mostrata una volta `shPwBox`); **consulti** (`clEdRef`, `clRefSend` con WhatsApp/Email/Condividi/Copia, `clRefAns`, sollecito dopo 7 giorni).
- **Note incrociate** PT↔nutrizionista (`tnCard`, `pnCard`, `tnFrom`, `pnFrom`).
- **Scheda atletica** (`atDefs` da `ath-defs.js`): test personalizzati (`atEdCt`), risultati (`atEdTest`), infortuni (`atEdInj`), note (`atEdNote`), documenti e accessi (`atTeamBox`), indicazioni ricevute dall'équipe (`atIndAlert`, `pro/ind/seen`).

### P-140…P-169 Agenda, calendario, studio
- **Calendario** (`calInline`/`calOpen`): giorno/settimana con le ore, colori per professionista, «Oggi», ‹ ›, «+ Nuovo»; trascinamento su spazio libero → `calQuick` («Salva e avvisa», «Altri dettagli»); trascinamento di un appuntamento → `calMove` con avviso di sovrapposizione.
- **Appuntamento** (`agEd`, `agSave`, `agDel` → `appt/save`, `appt/act`): cliente, giorno, ora, durata, luogo o videochiamata, note (mai nelle notifiche), annulla.
- **Studio** (`stSet`, `stMg`): crea, entra con codice (`stJoinAsk`, link `?studio=`), invita professionista o segreteria, permessi (titolare, segreteria), colore nel calendario, rinomina, togli, esci, chiudi; **agenda dello studio** (`stInline`, `stEd`: fissa per un collega se titolare/segreteria).

## 3bis. Novità della v2 (solo in /v2/)

- **Navigazione:** Home · Allenamento · Dieta · Mente · Percorso. Spesa e Messaggi sono pagine aperte dal Percorso (chiavi `p` e `c`), Mente ha chiave `n`.
- **Home:** Zeno vivo con la frase del momento (`znMsg`), punti e serie, sonno di stanotte (orari e qualità, stessi campi di `slSave`; check-in completo del motore nei piani col semaforo), abitudini.
- **Mente:** pratica del giorno (lezione `LS`), abitudini, respiro guidato (5 s dentro, 5 fuori, fonte NHS), concentrazione, pensiero del giorno (`QS`), «Come funzioni»: schede da OMS, EFSA, CDC, NHS con link (`web/src/content/corpoMente.js`).
- **Micronutrienti dei pasti del piano:** quando il Pro salva, l'editor chiede `ai/meals` per i pasti nuovi o cambiati (`m.mi` per l'intero pasto, `m.mit` impronta del testo); `nuDay` li conta per i pasti segnati senza variante. Vale anche su `/`.
- **Zeno 2:** `web/public/zeno2.js` (disegno unico, sostituisce `zeno()`), `web/src/ui/ZenoLive.jsx` (respiro, palpebre, orecchie, coda, sguardo che segue il dito, salti, festa con coriandoli, saluto).

## 4. Trasversale

- **X-01 Accesso** (`authUI`, `doAuth`), **X-02 registrazione** con età (`ageUI`: 18+ oppure 14-17 con mese/anno e consenso), sport sì/no, invito; **X-03** errori tradotti (`ERRT`); **X-04** conferma visiva su ogni pulsante (caricamento, «Salvato ✓», scossa in caso d'errore: `api`, `bWord`, `DONEW`); **X-05** anteprime Cloudflare: niente accesso, solo demo (`prevUI`); **X-06** parametri d'avvio `?go=t|w|m|p|j`, `?pro`, `?msg`, `?ap`, `?consent`, `?inv=`, `?studio=`, `?attiva=pro`, `?demo=`.
- **X-20 Demo** (`dmInit`, `dapi`, `dmBar`, `dmExit`, `agDapi`, `stDapi`, `atDemo`): cliente, Pro o entrambi con dati finti credibili, nessuna chiamata al server.
- **X-21 Guida di Zeno** (`tutStart`, `tutMaybe`, `tutDraw`): percorsi c (cliente), p (Pro), s (studio), d (giro guidato della demo che apre le schermate).
- **X-22 Feedback** (`fbAsk` dopo il primo uso, `fbS`, `fbWeek`) ed **errori** (`zw` → `/api/err`).
- **X-40 Landing Pro** (`pro.html`): presentazione, demo senza account, lista d'attesa (`waitlist`).
- **X-41 Accesso équipe** (`share.html`): password, 2 ore di visione, infortuni, test, misure, note, documenti, «Rispondi a …» (`share/ind`).
- **X-50 PWA**: service worker con cache (`sw.js`), installazione, notifiche push (`pushOn`, VAPID), funzionamento offline con coda.
- **X-51 Temi** chiaro/scuro/auto, **X-52 icone** Lucide al posto delle emoji (`icons.js`), **X-53** caratteri Barlow, **X-54** testi in italiano senza punti esclamativi.

## 5. Server (`functions/api/[[path]].js`, `lib/api/*`)

Tutti gli endpoint sono elencati in `docs/GRAFO.md` (93). Raggruppati:

| Gruppo | Endpoint |
|---|---|
| Accesso | `login`, `register`, `logout`, `me`, `account/password`, `account/logout-all`, `account/delete` |
| Stato | `state` (PUT con `logd` giorni cambiati), `profile` |
| Cibo | `ai/food`, `food/search`, `stats/food` |
| Relazione | `invite`, `invite/accept`, `link/stop`, `note`, `notes` |
| Pro | `pro`, `pro/activate`, `pro/add`, `pro/grant`, `pro/self`, `pro/invite`, `pro/invite/data`, `pro/invite/del`, `pro/link`, `pro/msg`, `pro/notes`, `pro/plan`, `pro/profile`, `pro/info`, `pro/sub` |
| Cartella | `consent`, `pro/consent/ask`, `pro/dpa`, `pro/health/del`, `pro/file`, `pro/file/up`, `pro/file/del`, `pro/files`, `pro/share`, `pro/share/del`, `pro/ind/seen`, `share`, `share/open`, `share/file`, `share/ind`, `share/answer` |
| Agenda e studio | `appt/list`, `appt/save`, `appt/act`, `studio`, `studio/create`, `studio/join`, `studio/leave`, `studio/invite`, `studio/inv/del`, `studio/role`, `studio/color`, `studio/name`, `studio/remove`, `studio/del`, `studio/agenda` |
| Gioco | `league`, `league/new`, `league/join`, `league/leave` |
| Notifiche | `push/key`, `push/sub`, `push/unsub`, `push/test` |
| Pilota | `fb`, `err`, `waitlist` |
| Admin | `hq`, `hq/kv`, `hq/iv`, `hq/iv/del`, `hq/market`, `hq/pro/create`, `hq/pro/set`, `hq/pro/reset`, `hq/pro/off`, `hq/wl/del` |
| Cron | `cron` (promemoria da `st.rm`, appuntamenti r1/r2, pulizie) |

Regole: controllo d'origine e dimensione, `who()` per tutto ciò che è privato, `rl()` limite per utente, `aud()` registro, `cln()` sul testo, query con `?`, nessun errore originale verso il browser. 36 tabelle D1 (elenco in GRAFO).

## 6. Cabina di regia (admin, `hq.html`)

Sezioni (`NAV`): Oggi (Plancia, Prossimi step), Persone (Professionisti: crea, ruoli, nuova password, disattiva, credenziali e messaggio di benvenuto; Studi; Lead e sondaggio), Ricerca (Interviste dal vivo con traccia, etichette e ipotesi; sintesi con Empathy Map; Ipotesi; Mercato con fonti), Pilota (Feedback, Errori dell'app), Strumenti (Numeri: unit economics; Ripasso master).

## 7. Cosa la v2 non deve cambiare

Server e API restano identici; i dati in `localStorage` e su D1 restano compatibili (la v2 legge e scrive lo stesso `st`); le regole di privacy, sicurezza e licenze valgono uguali.
