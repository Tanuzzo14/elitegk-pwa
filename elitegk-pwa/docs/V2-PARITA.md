# v2 — parità con l'app attuale

Codici da `docs/SPEC.md`. **Nativa** = componenti Astryx + view-model del BFF. **Ospitata** = funziona già in v2, disegnata dal motore con lo stile di oggi, da riscrivere. Nessuna funzione manca: quelle non ancora riscritte sono ospitate.

| Area | Codici | Stato in v2 |
|---|---|---|
| Accesso, registrazione, età, anteprime | X-01…X-06 | ospitata (schermata del motore) |
| Primo avvio, scelta profilo | C-01…C-08 | ospitata |
| Home: Zeno vivo con la frase del momento, punti e serie, sonno (orari e qualità), abitudini; avvisi (piano aggiornato, appuntamenti, consensi) solo se ci sono | C-10…C-14, C-16, C-18, C-99 (sonno), C-110…C-113 | **nativa** |
| «Adesso», micro-reset, premio (dati nel view-model, prossimi pasti e seduta nelle loro sezioni) | C-15, C-20, C-21 | nel BFF; schermata da decidere |
| Mente: pratica del giorno, abitudini, respiro guidato con Zeno, concentrazione, pensiero del giorno, «Come funzioni» (schede da fonti ufficiali) | C-19, C-100, C-117, nuove | **nativa** |
| Messaggi con il professionista | C-161 | **nativa** (dal Percorso) |
| Guida di Zeno per il cliente e giro della demo | X-21 | **nativa** (quelle del Pro e dello studio restano del motore) |
| Oggi: semaforo, consensi, appuntamenti, studio, settimana diversa, team, classifica, feedback | C-17, C-22…C-26 | ospitata dentro la schermata nativa |
| Vista essenziale | C-27 | ospitata |
| Allenamento: giorni, seduta, orario, alternative, partita extra, esercizi, serie, carichi, alternative per esercizio, blocchi condizionali, post-allenamento, note | C-40…C-44, C-47 | **nativa** |
| Allenamento: settimana, RPE, protocollo; modalità esecuzione; routine | C-40, C-45, C-46, C-48 | ospitata (blocchi e finestre del motore) |
| Dieta: giorni, calorie, pasti, adesso, varianti, extra, fuori piano, peso | C-60…C-62, C-64 | **nativa** |
| Dieta: micronutrienti e indici (oggi, 7 giorni, uomo/donna) | C-67 | **nativa** |
| Dieta: macro, integratori, grafico del peso; «Hai mangiato altro?», elenco cibi | C-62, C-63, C-65, C-66, C-68 | ospitata |
| Spesa (pagina aperta dal Percorso) | C-90, C-91 | **nativa** |
| Percorso: grado, livello, serie, record, giorni pieni | C-95 (parte), C-112 | **nativa** |
| Percorso: traguardi, classifica, obiettivi, giorno/settimana/mese/anno, peso 90 giorni, punteggio spiegato | C-95…C-100 | ospitata |
| Impostazioni, account, notifiche, team, consensi, appuntamenti | C-130…C-165 | ospitata (finestre) |
| Pannello Pro, scrivania, clienti, editor, dashboard, cartella, scheda atletica, agenda, studio | P-01…P-169 | ospitata (commutatore «Il mio percorso / Pannello Pro» nativo) |
| Demo, giro guidato, feedback | X-20…X-22 | ospitata |
| Zeno | — | **nuovo disegno ovunque** (anche nelle parti ospitate) |
| Landing Pro, accesso équipe, cabina di regia | X-40, X-41, A-* | restano pagine separate, non toccate |

Prossimi passi, in ordine: finestre più usate (sonno, peso, «Hai mangiato altro?», modalità esecuzione), poi Impostazioni, poi Pannello Pro mobile, poi scrivania, editor e cartella.

## Come si verifica (automatico, anche in CI a ogni push)

- `tests/v2_coverage.py`: ogni codice in grassetto di `SPEC.md` ha una riga; per ognuna la v2 fa davvero la cosa (sezione, finestra, testo atteso) o, per le funzioni ospitate, controlla che il motore le abbia caricate. Se la specifica cresce senza la v2, fallisce.
- `tests/v2_parity.py`: stesse azioni in v1 e v2 (abitudine, sonno, concentrazione, cambio piano, esercizio), stato `st` confrontato campo per campo dopo ogni passaggio.
- `tests/regress_v1.py`: la v1 (su `/v1/`) confrontata al pixel con `main` su 52 schermate (3 ruoli, telefono e desktop, chiaro e scuro, finestre principali, dashboard ed editor del Pro). Un pixel diverso fa fallire, salvo i cambi dichiarati in `tests/regress_allow.json`.
- `tests/ui_smoke.py`: tutte le sezioni della v2 senza errori, Zeno vivo, Home con punti, sonno e abitudini.

## App principale

Dal 24/12/2026 la v2 è l'app principale su `/` (copia di `v2/index.html` fatta da `web/scripts/root-index.mjs`); la v1 resta su `/v1/` come riserva. Inviti (`?invite=`), studio (`?studio=`) e demo (`?demo=`) funzionano su `/` perché li gestisce lo stesso motore.
