# Legale, GDPR e accessibilità (Step 3, 24/12/2026)

**Tutti i testi legali sono bozze** da far rivedere a un professionista (avvocato o consulente privacy) prima di pubblicarli come validi.
Ogni pagina lo dice in alto. Le parti tra parentesi quadre sono da compilare (titolare, contatti, garanzie per i trasferimenti, prezzi).
Controlli automatici in `tests/legal.test.mjs`.

| Voce | Stato | Dove | Cosa c'è |
|---|---|---|---|
| Informativa sulla privacy | BOZZA | `privacy/index.html` (`/privacy/`) | Dati raccolti, finalità e basi giuridiche, destinatari (professionista, équipe, Cloudflare, servizi di IA solo per maggiorenni, servizi di notifica), conservazione presa dal codice (sessioni 30 giorni, registro 12 mesi, errori 60 giorni, contatori 40 giorni), diritti, minori, sicurezza. Ruoli: per i dati sanitari registrati dal professionista il titolare è il professionista e Gino Fit è responsabile (come già nell'accordo in `js/consent.js`). |
| Termini d'uso | BOZZA | `termini/index.html` | Servizio, «non è un dispositivo medico», account, ruolo dei professionisti, uso corretto, prezzo e **diritto di recesso** (14 giorni, artt. 52 e seguenti del Codice del consumo, per eventuali abbonamenti), disponibilità, modifiche, legge e foro. |
| Cookie | BOZZA | `cookie/index.html` | Elenco completo: un solo cookie tecnico (`__Host-sid`), chiavi della memoria del browser e cache dell'app. |
| Banner dei cookie | NON SERVE oggi | – | L'app usa solo strumenti tecnici; per questi le linee guida del Garante del 10 giugno 2021 chiedono l'informativa, non il consenso. Un banner sarebbe solo un ostacolo in più. Se si aggiungono statistiche o strumenti di terze parti: banner con «Rifiuta» evidente quanto «Accetta», nessuna casella già spuntata. Test: nessuno script di tracciamento nelle pagine. |
| Niente dark pattern | OK | `js/app.js`, test | Consenso al professionista e conferma dei minorenni non spuntati; età senza scelta già fatta; «Più tardi» sull'avviso di aggiornamento; «Installa» solo quando il browser lo propone. L'eliminazione dell'account chiede password e la parola ELIMINA perché non si può annullare, e propone prima la copia dei dati. |
| Link ai documenti | OK (aggiunto) | accesso e registrazione (`js/app.js`), pagina Pro (`pro.html`, anche vicino al modulo della lista d'attesa), v2 Percorso › **Privacy e dati** | La registrazione dice che si accettano i termini e si è letta l'informativa (nessuna casella). |
| Copia ed eliminazione dei dati | OK | `js/sheets.js` (`exp`), `js/app.js` (`delS`), v2 Percorso › Privacy e dati | Copia in un file JSON leggibile e portabile; eliminazione dell'account dall'app. |
| Consenso dei genitori sotto i 14 anni | OK (iscrizione bloccata) | `functions/api/[[path]].js` (`register`), `js/app.js` (`ageUI`) | In Italia sotto i 14 anni serve il consenso di chi ha la responsabilità genitoriale (art. 2-quinquies Codice privacy), con una verifica che l'app non ha: quindi l'iscrizione non è possibile. Tra 14 e 17 anni: solo mese e anno di nascita, niente IA esterne. |
| Testi alternativi delle immagini | OK | v2, motore | La mascotte ha un'etichetta quando è un pulsante («Zeno: toccalo») ed è nascosta ai lettori di schermo quando è decorativa; le icone della guida e dei documenti hanno testo. |
| Tastiera e focus visibile | OK | `css/app.css` (`:focus-visible`), Astryx | Ogni controllo ha il bordo di focus; si naviga con Tab. Nelle pagine legali il focus dei link è evidenziato. |

## Da fare prima di pubblicare i testi

1. Compilare titolare, contatti e (se c'è) responsabile della protezione dei dati.
2. Verificare per Google (Gemini), Groq e Mistral dove trattano i dati e con quale garanzia (adeguatezza, Data Privacy Framework, clausole standard). Per Gemini con utenti nell'UE serve comunque il piano a pagamento (vedi CLAUDE.md).
3. Far confermare le basi giuridiche, in particolare per i dati sanitari del diario usato senza professionista.
4. Prezzi, modulo di recesso e limiti di responsabilità, se e quando ci sono abbonamenti.
5. Far rivedere tutto a un professionista e togliere il riquadro «Bozza» solo dopo.
