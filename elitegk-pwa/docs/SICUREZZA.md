# Sicurezza · 27 controlli (Step 2, 24/12/2026)

Stato di ogni controllo, file coinvolti e cosa è stato fatto. I controlli automatici stanno in `tests/security.test.mjs`
(test di penetrazione di base, girano a ogni push), `tests/middleware.test.mjs`, nel passo gitleaks e in `npm audit`
del flusso `.github/workflows/test.yml`, e in CodeQL (`codeql.yml`).

| # | Controllo | Stato | File | Cosa c'è / cosa è stato fatto |
|---|---|---|---|---|
| 1 | Login verificato sul server | OK | `functions/api/[[path]].js` (`who()` prima di ogni endpoint riservato), `lib/api/auth.js` | La sessione è un gettone casuale di 32 byte; nel database c'è solo la sua impronta SHA-256. Test: 24 endpoint senza login rispondono 401. |
| 2 | Nessuna chiave API nel codice del browser | OK | `lib/api/ai.js`, `lib/api/push.js` | Le chiavi (Gemini, Groq, Mistral, USDA, VAPID) si leggono solo da `env` sul server. Test: nessuna chiave nei file serviti al browser. |
| 3 | Ognuno vede solo i suoi dati | OK | router, `lib/api/links.js`, `clinic.js`, `appt.js`, `studio.js` | Ogni accesso di un professionista passa da `links.pro=me.id`; i dati sanitari anche dal consenso (`healthGate`). Test: un Pro non legge né modifica i clienti di un altro, un cliente non entra nel pannello Pro né nell'HQ. |
| 4 | HTTPS forzato | OK (rafforzato) | `functions/_middleware.js`, `_headers` | HSTS, `upgrade-insecure-requests`, cookie `__Host-` (solo HTTPS). **Aggiunto:** rimando 301 a https anche su un dominio proprio. |
| 5 | Password con Argon2id | OK con pepe (opzione A scelta il 24/12/2026) | `lib/api/auth.js` (`pwHash`, `pwCheck`) | PBKDF2-SHA256, sale casuale, 100.000 iterazioni (il massimo sui Worker), più un **pepe segreto**: la password passa prima da un HMAC-SHA256 con `PW_PEPPER`, che sta solo nei secret di Cloudflare. Gli hash nuovi iniziano con `p1$`; quelli vecchi restano validi e si rifanno col pepe al primo accesso giusto. **Da fare: creare il secret `PW_PEPPER`** (una stringa casuale lunga, mai più cambiata: cambiarla rende invalide tutte le password col pepe) e poi «Retry deployment». Senza il secret tutto funziona come prima. Argon2id resta l'obiettivo col piano a pagamento dei Worker. Test. |
| 6 | Validazione dei form sul server | OK | `lib/api/sanitize.js` (`cln`, `PRF`, `SUB`, `HB`…), router | Ogni ingresso passa da `cln()` (niente HTML, apici, caratteri di controllo, chiavi pericolose come `__proto__`) e da validatori per campo; limiti di dimensione sul corpo (400 KB, 1,5 MB per lo stato). |
| 7 | Testi degli utenti mai come HTML | OK | `js/core.js` (`esc`), `lib/api/sanitize.js` (`cln`) | Doppia difesa: il server trasforma `< > " ' \`` in caratteri innocui, il client usa `esc()` per ogni testo. Test: un messaggio con `<script>` e `<img onerror>` non viene salvato come HTML. |
| 8 | Registro dei login sbagliati e avviso dopo 5 | OK (aggiunto) | router (`login`), `lib/api/hq.js`, `js/hq.js` | C'era già il blocco: 5 errori per utente o 20 per indirizzo = 15 minuti. **Aggiunto:** ogni errore e ogni blocco va nel registro (`audit`), con l'IP senza l'ultima parte; al blocco arriva una notifica all'amministratore (al massimo una all'ora per account); nuova sezione **Accessi** nell'HQ. |
| 9 | Admin solo per l'amministratore | OK | `functions/_middleware.js` (`ADM`), `lib/api/hq.js` | Pagina e script dell'HQ si servono solo alla sessione admin (altrimenti 404, così non si sa nemmeno che esistono); ogni endpoint `hq/*` controlla `isAdm`. Test. |
| 10 | Query parametrizzate | OK | tutto `lib/api/` | Solo `prepare(...).bind(...)`; CodeQL a ogni push. Test: `' OR '1'='1` e `'; DROP TABLE` non passano e la tabella resta intatta. |
| 11 | Segreti fuori dal codice | OK | Cloudflare → Settings → Variables and Secrets | Solo secret di Cloudflare; nessun file `.env` nel repository. |
| 12 | Limiti di richieste | OK | `lib/api/db.js` (`rl`) e router | Limiti su accesso, registrazione, inviti, password, IA (60 al giorno per i cibi, 30 per i pasti del piano), ricerche, messaggi, caricamenti, link per l'équipe, feedback, errori. |
| 13 | CORS solo sul proprio dominio | OK | router | Nessuna intestazione `Access-Control-Allow-*`: il browser blocca le letture da altri siti. Le scritture da altri siti sono rifiutate (vedi 16). |
| 14 | Intestazioni di sicurezza | OK | `_headers`, `lib/api/http.js` | CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, COOP, CORP. Limite noto: la CSP permette gli script scritti nella pagina perché il motore ha circa 345 `onclick=` (si toglierà riscrivendo le parti ospitate). Test. |
| 15 | Cookie di sessione Secure, HttpOnly, SameSite | OK | `lib/api/auth.js:8` | `__Host-sid; Path=/; HttpOnly; Secure; SameSite=Strict`, 30 giorni, «esci da tutti i dispositivi». |
| 16 | Protezione CSRF | OK (rafforzato) | router (inizio) | SameSite=Strict, più il controllo della provenienza. **Aggiunto:** una richiesta che cambia dati senza `Origin` né `Sec-Fetch-Site: same-origin` ora è rifiutata. Prima passava se il browser non mandava nessuna delle due. È la difesa con le intestazioni di provenienza indicata da OWASP al posto del gettone; `/api/cron` resta fuori perché usa il suo segreto. Test. |
| 17 | Link di reset della password | NON APPLICABILE | – | Non esiste un reset via email (l'app non chiede l'email). La password si cambia da dentro con quella vecchia; per un professionista la reimposta l'amministratore dall'HQ, con una password nuova mostrata una volta. |
| 18 | Caricamenti: tipo, dimensione, contenuto | OK | `lib/api/clinic.js` (`pro/file/up`) | Solo PDF, JPG e PNG riconosciuti dai primi byte, non dal nome; massimo 10 MB; quota per cliente; dati EXIF tolti dalle foto; serviti con `sandbox` e `nosniff`. |
| 19 | Prezzi e pagamenti confermati sul server | NON APPLICABILE | – | L'app non incassa. La scadenza dell'abbonamento cliente-professionista la imposta il Pro e la controlla il server (`expd`). |
| 20 | Debug spento in produzione | OK (sistemato) | router | Al browser arrivano solo messaggi fissi; mappe dei sorgenti spente (`vite.config.js`). **Sistemato:** il dettaglio degli errori dei servizi di IA si scriveva nei log anche in produzione; ora solo con `TEST_LOG`. |
| 21 | Dipendenze vulnerabili aggiornate | OK (sistemato) | `web/package.json` | `npm audit` trovava 4 vulnerabilità alte in `domutils`, che serve solo agli strumenti di build: `htmlparser2` forzato alla 12 (`overrides`), ora 0. Il server non ha dipendenze da npm. Controllo `npm audit` a ogni push. |
| 22 | Pacchetti inutilizzati rimossi | OK (sistemato) | `web/package.json` | Tolti 4 temi di Astryx mai usati (butter, chocolate, matcha, neutral). |
| 23 | File privati bloccati | OK (rafforzato) | `functions/_middleware.js` | Già nascosti: `lib/ scripts/ docs/ tests/ cron-worker/ schema.sql README.md`. **Aggiunto:** `functions/`, file che iniziano col punto (`.env`, `.git`…, tranne `.well-known`), backup e archivi (`.bak .old .sql .sqlite .db .log .map .zip`…), `package.json`, `wrangler.toml`, anche scritti con codici `%2e`. Test. |
| 24 | Chiavi nella cronologia Git | OK | intera cronologia (145 commit al 24/12/2026) | Scansione dei commit con gli schemi di Google/Gemini, Groq, OpenAI e Mistral, GitHub, Slack, AWS, chiavi private PEM e JWK, assegnazioni di segreti: nessun risultato. **Aggiunto:** gitleaks su tutta la cronologia a ogni push. |
| 25 | Chiave compromessa: revocarla | NON APPLICABILE oggi | – | Nessuna chiave esposta. Procedura qui sotto. |
| 26 | Review di sicurezza completa | OK | questo documento | Rivisti router, middleware, autenticazione, upload, link per l'équipe, HQ, service worker, CSP. CodeQL ha segnalato nel service worker nuovo un messaggio accettato senza controllo dell'origine: **sistemato** (solo le pagine dell'app possono chiedere l'aggiornamento). Restano aperti il 5 (Argon2id) e la CSP con gli script nella pagina (14). |
| 27 | Test di penetrazione di base | OK (aggiunto) | `tests/security.test.mjs` | 8 test: accesso senza login, dati di altri, CSRF, blocco dopo 5 errori e registro, SQL injection, HTML nei testi, file privati e HTTPS, intestazioni e segreti nel codice del browser. Priorità più sotto. |

## Se una chiave viene esposta

1. **Revocala subito dal servizio che l'ha emessa** (Google AI Studio per Gemini, console di Groq o di Mistral, Cloudflare per i token, una coppia VAPID nuova per le notifiche). Cancellare il commit non basta: chi l'ha vista può averla copiata.
2. Crea la chiave nuova e mettila solo nei secret di Cloudflare (Settings → Variables and Secrets), poi «Retry deployment».
3. Per `ADMIN_PASSWORD` e `CRON_KEY`: cambiali su Cloudflare e nel Worker del cron; poi, dall'HQ, «esci da tutti i dispositivi».
4. Controlla nei registri del servizio se la chiave è stata usata da altri nel frattempo.
5. Solo dopo, se serve, togli la chiave dalla cronologia Git (riscrivere la storia richiede un push forzato: va deciso a parte).

## Priorità di quello che resta

- **P1 · Password (5):** creare il secret `PW_PEPPER`; Argon2id quando passi al piano a pagamento dei Worker.
- **P2 · CSP senza script nella pagina (14):** va di pari passo con la riscrittura in React delle parti ospitate (pannello Pro, editor, cartella), quando i circa 345 `onclick=` del motore spariscono.
- **P3 · Prove sul sito vero:** questi test girano sul codice con un database simulato; una prova con uno scanner (ad esempio OWASP ZAP) sull'anteprima pubblicata va fatta da una rete che può raggiungerla.
