# Changelog di Gino Fit

Formato: le novità per chi usa l'app prima, poi quelle tecniche. Date in ora italiana.

## 2.0.0 · in preparazione (PR #27, ramo `prova-v2` → `main`)

### Per chi usa l'app
- **Nuovo design come app principale.** `/` apre la v2 (React + Astryx); la versione di prima resta su `/v1/` come riserva.
- **Home a riquadri (direzione B «Bento vivo»).**
  - Tre anelli del giorno (allenamento, dieta, abitudini) nei colori della mascotte, con punti, serie e grado.
  - Riquadri che portano ad Allenamento e Dieta.
  - Riquadro «Hai mangiato altro?», che apre la finestra di sempre con il testo già scritto.
  - Sonno e abitudini come prima.
- **Mente riordinata a riquadri:** pratica del giorno e respiro in alto, poi concentrazione, pensiero di oggi e abitudini; le schede «Come funzioni» sono chiuse e si aprono al tocco (pagina lunga meno della metà sul telefono).
- **Barra in basso a pillola** sul telefono, con la voce attiva piena nell'arancione del marchio.
- **Mascotte nuova** (coniglietto arancione, immagini fornite dal titolare): reagisce alle azioni (serie, esercizio, allenamento, errori, livello) e passa da una posa all'altra in modo fluido.
- **Parte Pro con lo stesso stile.**
  - Scrivania: anelli nei numeri, priorità e aderenza prima dell'agenda.
  - Pannello sul telefono: «Chi ha bisogno di te» e «Nuovo cliente» subito dopo i numeri.
- **Stati chiari.**
  - Sagoma dei riquadri mentre l'app carica.
  - Avviso con la mascotte quando manchi di rete e ci sono giorni da inviare.
  - Messaggio con «Ricarica l'app» se una schermata non si apre, invece della pagina nera.
- **Animazioni** sobrie, spegnibili da Percorso › Animazioni; si spengono da sole con «riduci movimento».
- **App installabile.**
  - Pulsante «Installa» quando il browser lo propone, spiegazione per iPhone.
  - Funziona senza rete dopo la prima visita.
  - Avviso «Nuova versione disponibile» con «Aggiorna».
- **Privacy e dati** in Percorso: informativa, termini, cookie, copia dei dati, eliminazione dell'account, «Scrivici».
- **Pagine legali in bozza** (`/privacy/`, `/termini/`, `/cookie/`): progetto in sviluppo, in fase di analisi, nessuna vendita.
- **Pagina Pro:** title e descrizione più chiari, 3 domande nuove nelle FAQ, carattere servito dal sito.

### Sicurezza e privacy
- **Scritture solo dall'app:** le richieste che cambiano dati devono arrivare dalla stessa app (controllo CSRF su `Origin` / `Sec-Fetch-Site`).
- **Accessi sbagliati:** vengono registrati, con avviso all'amministratore e una sezione «Accessi» nell'HQ.
- **Password con pepe segreto** (`PW_PEPPER`), aggiornate al primo accesso. Non attivo finché il secret non c'è: vedi `docs/RELEASE.md`.
- **File riservati e HTTPS:** il middleware nasconde anche file nascosti, copie, mappe e archivi, e porta tutto su HTTPS.
- **Controlli automatici:** gitleaks (segreti nella storia), `npm audit` e CodeQL a ogni push.
- **Lista d'attesa:** il server accetta l'iscrizione solo con il consenso esplicito.
- **Niente richieste a Google:** nessun carattere da Google Fonts; l'app non chiama siti esterni (verificato nel test da capo a fondo).

### SEO
- `robots.txt` e `sitemap.xml` (solo `/` e `/pro`).
- Le anteprime dei rami, `/v1/` e `/v2/` non vanno nei motori di ricerca (`noindex`).
- Canonical, Open Graph, Twitter Card, JSON-LD; immagini di anteprima per le condivisioni.

### Correzioni
- **Pagina nera dopo un aggiornamento:** il service worker della versione prima dava uno script vecchio a una pagina nuova. Ora gli script senza impronta nel nome vengono sempre dalla rete.
- **Riquadro fantasma:** compariva sopra ogni schermata «Com'è andata con questa funzione?» (veniva creato a ogni ricalcolo della Home). Tolto.
- **Pagina Pro:** la nota sulla privacy sotto il modulo della lista d'attesa era quasi invisibile (testo chiaro su bianco).
- **Contrasto:** testi sull'arancione al buio e rossi sul fondo scuro, nelle parti ospitate e nella pagina Pro.
- **Accessibilità:** elenchi con voci vere (`ListItem`) e nomi dei riquadri uguali al testo visibile.
- **Ordine del pannello Pro:** la barra laterale della scrivania porta ancora alle sezioni giuste dopo il riordino.

### Test aggiunti
- `tests/redesign_b.py`
- `tests/e2e_flow.py`, con server locale vero: registrazione, accesso, sessione, cookie, lista d'attesa, file riservati, axe.
- `tests/mobile_check.py`: Android, iPhone emulato, 320 px, 3G lento, modalità aereo.
- `tests/pwa_check.py`, `tests/mascot_check.py`, `tests/seo.test.mjs`, `tests/legal.test.mjs`, `tests/security.test.mjs`.
- Tutti girano in CI insieme a quelli di prima: parità v1/v2, copertura della specifica, v1 identica al pixel.
