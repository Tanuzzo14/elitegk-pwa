# Zeno Fit - PWA (Cloudflare Pages + D1)
Struttura: index.html, sw.js, manifest.webmanifest, icon-192/512.png, schema.sql, functions/api/[[path]].js

## Deploy senza codice in locale
1. GitHub: crea un repo, "Add file > Upload files", trascina TUTTI i file e la cartella `functions` (estrai prima lo zip). Commit.
2. Cloudflare > Workers & Pages > Create > Pages > Connect to Git > scegli il repo. Build command: vuoto. Output directory: `/`. Deploy.
3. Cloudflare > Storage & Databases > D1 > Create database `elitegk` > Console > incolla `schema.sql` > Execute.
4. Pages project > Settings > Bindings > Add > D1 database: variable `DB` = elitegk (Production e Preview).
5. Pages project > Settings > Variables and secrets: `ADMIN_USER` = gaetano (testo) e `ADMIN_PASSWORD` = la tua password (tipo Secret). Opzionale: `REGISTRATION` = closed per chiudere le registrazioni.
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
