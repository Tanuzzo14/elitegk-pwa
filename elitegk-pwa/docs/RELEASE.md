# Rilascio 2.0.0: checklist e piano di rollback

Produzione: Cloudflare Pages, progetto `elitegk-pwa`, si pubblica da solo a ogni push su `main`. Database D1 condiviso tra anteprime e produzione: questa versione **non cambia lo schema** (nessuna tabella o colonna nuova rispetto a `main`).

## Prima di unire (checklist)

- [ ] PR #27 con tutti i controlli verdi: «Test (push e PR)», «CodeQL», anteprima Cloudflare.
- [ ] Prova a mano sull'anteprima (`https://prova-v2.elitegk-pwa.pages.dev/?demo=both`), sezione «Da provare a mano» qui sotto.
- [ ] **`PW_PEPPER`: non crearlo ancora.** Senza il secret l'accesso funziona come oggi. Si crea dopo qualche giorno di produzione stabile (vedi rollback: le password già aggiornate col pepe non si leggono con la versione vecchia).
- [ ] Controlla che in Cloudflare ci siano i secret di sempre (`ADMIN_USER`, `ADMIN_PASSWORD`, `CRON_KEY`, `VAPID_PRIVATE_KEY`, chiavi IA): questa versione non ne aggiunge di obbligatori.
- [ ] Facoltativo: `SITE_HOST` solo se usi già un dominio tuo (di default `elitegk-pwa.pages.dev`).
- [ ] Annota l'ultimo deploy di produzione buono in Cloudflare (Workers & Pages › elitegk-pwa › Deployments): è quello a cui tornare.

## Unione

1. Unisci la PR #27 su `main` con «Create a merge commit» (non «squash»: così il rollback con `git revert` è un solo commit).
2. Aspetta il deploy di produzione (1-3 minuti) e i controlli su `main`.
3. Controlli rapidi in produzione, dal telefono:
   - `/` mostra la schermata di accesso, `/?demo=both` la demo, `/v1/` la versione di prima, `/pro` la pagina Pro.
   - Accedi con il tuo account: Home, una spunta di un'abitudine, la scrivania Pro.
   - `https://elitegk-pwa.pages.dev/robots.txt` e `/sitemap.xml` rispondono.
4. Dopo l'unione puoi eliminare il ramo `prova-v2` da GitHub (la PR resta consultabile).

## Dopo l'unione

- Nei primi giorni guarda nell'HQ le sezioni **Errori** (errori JavaScript dal campo, anche quelli del nuovo confine d'errore con il prefisso «v2:») e **Accessi**.
- Chi aveva già l'app aperta vede «Nuova versione disponibile»: con «Aggiorna» passa alla 2.0. Se qualcuno vede una schermata d'errore, «Ricarica l'app» attiva la versione nuova.
- Dopo qualche giorno senza problemi: crea il secret `PW_PEPPER` (una stringa lunga a caso, da non cambiare mai) e fai «Retry deployment». Da quel momento le password si aggiornano al primo accesso.
- Search Console: aggiungi la proprietà e invia `sitemap.xml` (vedi `docs/SEO.md`).

## Piano di rollback

**Quando:** l'app non si apre, l'accesso non funziona, gli errori nell'HQ salgono molto, o un flusso importante (salvataggio del diario, piano del Pro, agenda) si rompe.

1. **Subito (meno di un minuto):** Cloudflare › Workers & Pages › elitegk-pwa › Deployments › l'ultimo deploy buono di produzione › «Rollback to this deployment». Il sito torna alla versione di prima senza toccare GitHub.
2. **Poi, nel codice:** `git revert -m 1 <commit di merge>` su un ramo nuovo, PR su `main`. Così il prossimo push non ripubblica per sbaglio la 2.0.
3. **Dati:** nessuna migrazione da annullare, lo schema è lo stesso. Diari, piani e messaggi scritti con la 2.0 si leggono anche con la versione di prima (stesso formato).
4. **Password (solo se `PW_PEPPER` era già attivo):** gli account che hanno fatto l'accesso con il pepe hanno la password nel formato nuovo (`p1$…`), che la versione vecchia non riconosce. Rimedi: rimetti la 2.0, oppure azzera la password di quegli account dall'HQ. Per questo il pepe si attiva solo dopo qualche giorno stabile.
5. **Service worker:** chi ha installato la 2.0 riceve la versione vecchia al primo «Aggiorna». Se l'app resta bloccata: impostazioni del sito nel browser › «Cancella dati del sito», oppure, su app installata, disinstalla e reinstalla. I dati non inviati restano sul telefono solo se non si cancellano i dati del sito: prima di cancellare, apri l'app con la rete perché invii tutto.

## Da provare a mano (non automatizzabile qui)

Vedi la risposta dello Step 6 nella chat: telefoni veri (Android con Chrome, iPhone con Safari), installazione dalla schermata Home, notifiche push, accesso con il tuo account vero e un Pro vero, IA di «Hai mangiato altro?» con le chiavi di produzione.
