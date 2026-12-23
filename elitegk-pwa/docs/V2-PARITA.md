# v2 — parità con l'app attuale

Codici da `docs/SPEC.md`. **Nativa** = componenti Astryx + view-model del BFF. **Ospitata** = funziona già in v2, disegnata dal motore con lo stile di oggi, da riscrivere. Nessuna funzione manca: quelle non ancora riscritte sono ospitate.

| Area | Codici | Stato in v2 |
|---|---|---|
| Accesso, registrazione, età, anteprime | X-01…X-06 | ospitata (schermata del motore) |
| Primo avvio, scelta profilo | C-01…C-08 | ospitata |
| Oggi: intestazione, Zeno, Adesso, anche oggi, punteggio, abitudini, micro-reset, concentrazione, calorie, più tardi, pensiero e lezione | C-10…C-21, C-28 | **nativa** |
| Oggi: semaforo, consensi, appuntamenti, studio, settimana diversa, team, classifica, feedback | C-17, C-22…C-26 | ospitata dentro la schermata nativa |
| Vista essenziale | C-27 | ospitata |
| Allenamento: giorni, seduta, orario, alternative, partita extra, esercizi, serie, carichi, alternative per esercizio, blocchi condizionali, post-allenamento, note | C-40…C-44, C-47 | **nativa** |
| Allenamento: settimana, RPE, protocollo; modalità esecuzione; routine | C-40, C-45, C-46, C-48 | ospitata (blocchi e finestre del motore) |
| Dieta: giorni, calorie, pasti, adesso, varianti, extra, fuori piano, peso | C-60…C-62, C-64 | **nativa** |
| Dieta: macro, integratori, nutrienti, grafico del peso; «Hai mangiato altro?», elenco cibi | C-62, C-63, C-65…C-68 | ospitata |
| Spesa | C-90, C-91 | **nativa** |
| Percorso: grado, livello, serie, record, giorni pieni | C-95 (parte), C-112 | **nativa** |
| Percorso: traguardi, classifica, obiettivi, giorno/settimana/mese/anno, peso 90 giorni, punteggio spiegato | C-95…C-100 | ospitata |
| Impostazioni, account, notifiche, team, consensi, appuntamenti | C-130…C-165 | ospitata (finestre) |
| Pannello Pro, scrivania, clienti, editor, dashboard, cartella, scheda atletica, agenda, studio | P-01…P-169 | ospitata (commutatore «Il mio percorso / Pannello Pro» nativo) |
| Demo, giro guidato, feedback | X-20…X-22 | ospitata |
| Zeno | — | **nuovo disegno ovunque** (anche nelle parti ospitate) |
| Landing Pro, accesso équipe, cabina di regia | X-40, X-41, A-* | restano pagine separate, non toccate |

Prossimi passi, in ordine: finestre più usate (sonno, peso, «Hai mangiato altro?», modalità esecuzione), poi Impostazioni, poi Pannello Pro mobile, poi scrivania, editor e cartella.
