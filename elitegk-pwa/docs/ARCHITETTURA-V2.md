# Gino Fit v2 — architettura: backend, BFF, frontend

## In una riga

Il **backend** resta quello di oggi (Cloudflare Pages Functions + D1). In mezzo c'è un **BFF nel browser** che usa il motore dell'app attuale e dà a React solo dati pronti e azioni. Il **frontend** è React 19 + Astryx e disegna e basta.

```
┌─────────────────────────── browser (/v2/) ───────────────────────────┐
│  FE  web/src/  React + Astryx                                          │
│      screens/Oggi, Allenamento, Dieta, Spesa, Percorso                │
│      ui/Zeno (zeno2.js), ScoreRing, BottomTabs, DayStrip, Host        │
│        │  legge ZF.vm.*()            chiama ZF.act(nome, …)            │
│        ▼                                ▼                              │
│  BFF web/public/bff.js  (script classico, nessun HTML tranne «host»)   │
│      vm.shell/today/work/diet/shop/path/legacy · act · run · icon     │
│      ZFH: draw()/nav() del motore → React si ridisegna                │
│        │                                                               │
│  Motore  js/core.js … js/studio.js, js/app.js  (gli stessi file di /)  │
│      stato st, calendario, punteggio, sincronizzazione, coda offline  │
└────────┼───────────────────────────────────────────────────────────────┘
         ▼  fetch /api/*  (stessi endpoint, stessi controlli)
┌──────── backend: functions/api/[[path]].js + lib/api/* + D1 ──────────┐
└────────────────────────────────────────────────────────────────────────┘
```

## Perché il BFF sta nel browser

Gino Fit funziona offline: punteggio, calendario della settimana, pasti dell'ora e promemoria si calcolano sul telefono dallo stato `st` e si sincronizzano dopo (`flush`, giorni cambiati). Portare questa logica su un server la renderebbe dipendente dalla rete e duplicherebbe il motore. Quindi:

- **Backend** (`functions/`, `lib/api/`): identità, permessi, dati condivisi tra persone (Pro, studio, cartella, consensi), IA, notifiche, cron. Non cambia.
- **BFF** (`web/public/bff.js`): adatta il motore alle schermate. Funzioni `vm.*` che restituiscono oggetti semplici (testi, numeri, liste) e `act()` con un **elenco chiuso** di azioni del motore (niente `eval`: la CSP lo vieta). Le stringhe d'azione del motore (es. `tm('2026-12-23','p')`) si leggono con `parse()`, non si eseguono.
- **FE** (`web/src/`): componenti Astryx, nessuna logica di dominio. Si ridisegna quando il motore chiama `draw()` (`useZF`).

## Migrazione a pezzi (strangler)

Ogni schermata o finestra passa da «ospitata» (HTML del motore dentro `<Host>`, stile vecchio limitato a `.lg` da `scripts/legacy-css.mjs`) a «nativa» (componenti Astryx + view-model). Così la v2 ha **da subito tutte le funzioni** dell'app attuale e si riscrive un pezzo per volta senza perderne nessuna. Stato per codice funzione in `docs/V2-PARITA.md`.

Agganci aggiunti al motore (nessun effetto sulla v1):
- `js/app.js`: `draw()` e `nav()` passano a `ZFH` se esiste.
- `js/icons.js`: `[data-ic]` riattiva le icone a linee dentro un ramo `[data-noic]` (React esclude il suo albero, riattiva le parti ospitate).
- In v2 `zeno()` è sostituita dal disegno nuovo (`web/public/zeno2.js`, script classico caricato prima di `js/app.js`), quindi Zeno è lo stesso ovunque fin dal primo disegno, anche nelle parti ospitate; React lo anima con `ui/ZenoLive.jsx`.

## Regole

- Testo dell'utente: in React passa come testo (protetto da React); l'HTML ospitato è solo quello del motore, che usa `esc()`.
- Nuove azioni: aggiungerle all'elenco `ACT` in `bff.js`.
- Build: `npm run build` in `web/` (rigenera `legacy.css`, poi Vite) → `elitegk-pwa/v2/`, committata. `npx astryx doctor --built ../elitegk-pwa/v2` deve passare.
- Test: `tests/ui_smoke.py` apre `/v2/?demo=both`, passa per tutte le sezioni, apre una finestra del motore, spunta un'abitudine e controlla che non ci siano errori.
