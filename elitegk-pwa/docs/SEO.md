# SEO e GEO (Step 4)

Stato al 25 dicembre 2026 (aggiornato con l'allineamento di landing e HQ). Pagine da indicizzare: `/` (l'app) e `/pro` (pagina per i professionisti). Privacy, termini e cookie restano `noindex` finché sono bozze.

## Fatto in questo step

| Cosa | File |
|---|---|
| `robots.txt` (API, HQ e link condivisi esclusi) e `sitemap.xml` (solo `/` e `/pro`) | `robots.txt`, `sitemap.xml` |
| Si indicizza solo il dominio principale: le anteprime dei rami, `/v1/`, `/v2/` e `/offline/` rispondono con `X-Robots-Tag: noindex`. Con un dominio proprio basta la variabile `SITE_HOST` su Cloudflare | `functions/_middleware.js` |
| Canonical, Open Graph e Twitter Card, immagini di anteprima 1200×630 dalle pose della mascotte | `web/index.html`, `pro.html`, `og.png`, `og-pro.png`, `scripts/og.py` |
| Dati strutturati: `WebApplication` per l'app, `WebPage` + `FAQPage` per la pagina Pro (le domande sono le stesse visibili nella pagina). Niente valutazioni o prezzi inventati | `web/index.html`, `pro.html` |
| Pagina Pro: title e description con le ricerche reali «app per personal trainer» e «nutrizionisti», 3 domande nuove (costo, installazione, dispositivo medico), tolta l'affermazione non verificata «server in UE» | `pro.html` |
| Caratteri serviti dal sito invece che da Google Fonts (privacy e una connessione in meno); CSP più stretta. La pagina Pro ora usa Space Grotesk come l'app (Inter rimosso) | `fonts/`, `_headers` |
| `/`: nell'HTML c'è già un `h1` e due frasi su cos'è Gino Fit con il link a `/pro` (prima l'HTML non aveva testo: tutto arrivava con JavaScript) | `web/index.html` |
| `/pro`: title con «software» (ricerca «software per nutrizionisti», 260 al mese, difficoltà 0), domanda nuova nelle FAQ e nel JSON-LD «Gino Fit Pro è un’app o un software per nutrizionisti?», schermate della demo rifatte dalla app vera | `pro.html`, `pro-img/` |
| Test | `tests/seo.test.mjs` |

## Dati usati

- **Ricerche** (OpenSEO, Italia, ricerche al mese): «nutrizionista online» 1.600, «app per palestre» 390, «software per nutrizionisti» 260, «app per personal trainer» 110, «app nutrizionista» 90, «app per nutrizionisti» 40, «software per personal trainer» 40. Difficoltà quasi zero su quelle per professionisti.
- **Chi c'è in prima pagina**: per i nutrizionisti software dedicati (Nutriverso, Sifa Dieta, Nutribook, WinFood) e confronti tipo «i 7 migliori»; per i PT app di coaching (Revoo, Evolutionfit, Trainero) e confronti; tutte con riquadro di risposte dell'IA e «Le persone hanno chiesto anche».
- **Search Console**: non ancora collegata, quindi niente dati sulle ricerche «a un passo dal ranking». Si collega dal progetto OpenSEO.
- **Prima pagina controllata il 25 dicembre 2026 (OpenSEO, Google Italia)**: Gino Fit non compare in nessuna delle prime dieci posizioni, neanche cercando il nome. Per «gino fit» escono Gynofit (un gel), un profilo Instagram @gino.fit e capi Gino Rossi: il nome da solo è affollato, serve sempre «Gino Fit Pro» o «Gino Fit app». Capterra compare in tutte le ricerche per professionisti (software per nutrizionisti, gestionale nutrizionista, app per personal trainer, app per palestre). I primi risultati sono siti con anni di storia e domini propri: con `*.pages.dev` e una pagina sola la prima pagina per «software per nutrizionisti» non è realistica a breve; sono realistiche le ricerche col nome e quelle lunghe e precise (stesso cliente seguito da PT e nutrizionista).
- **IndexNow**: chiave alla radice (`<chiave>.txt`) e `/` e `/pro` inviati a Bing e agli altri motori che lo usano (Google no). Bing alimenta anche la ricerca di ChatGPT e Copilot.
- **Ricerche controllate di nuovo (OpenSEO, Italia, dicembre 2026)**: «app scheda palestra» 590, «app per palestre» 390, «app dieta» 320, «software per nutrizionisti» 260, «app allenamento» 260, «app per personal trainer» 110, «app nutrizionista» 90. Le ricerche sulle app per l'utente finale hanno più volume ma sono dominate da app grandi: la pagina Pro resta il bersaglio principale.
- **Lighthouse (mobile simulato, file compressi come su Cloudflare)**: prima `/` prestazioni 46 (primo contenuto 5,2 s) e `/pro` 99/97/–/100; ora `/` 67 sul telefono (primo contenuto 3,6 s) e 99 sul computer, accessibilità e SEO 100; `/pro` 100 in tutte e quattro le voci, su telefono e computer.

## Piano

### P0: prima di aprire al pubblico
0. **Fatto in `seo-prima-pagina`**: `h1` di `/pro` con «app e software per personal trainer, nutrizionisti e palestre», sezione «Software per nutrizionisti e app per personal trainer, nello stesso posto», `SoftwareApplication` nel JSON-LD, chiave IndexNow.
1. **Collegare Search Console** al dominio (proprietà `elitegk-pwa.pages.dev` o il dominio definitivo) e inviare `sitemap.xml`. Senza non si sa per cosa si viene trovati.
2. **Dominio proprio** (es. `ginofit.it`): `*.pages.dev` è un sottodominio di Cloudflare e alcuni strumenti SEO non lo accettano. Poi cambiare `SITE_HOST`, canonical, `og:url`, `robots.txt` e `sitemap.xml` (cercare `elitegk-pwa.pages.dev`).
3. **Prima schermata dell'app più leggera**: oggi `/` carica 22 script uno dopo l'altro e un pacchetto React da 1,15 MB prima di mostrare qualcosa. Interventi, in ordine di rischio: caricare le schermate React solo quando servono (`React.lazy` per Allenamento, Dieta, Mente, Percorso, Pro), `defer` sugli script del motore spostando lo script della v2 dopo `app.js` (l'ordine di esecuzione resta uguale), una prima schermata statica nell'HTML mentre carica. Da fare con `ui_smoke`, `v2_parity` e `regress_v1` a ogni passo.

3b. **Profili gratuiti su Capterra e GetApp** (stesso gruppo): compaiono in prima pagina per tutte le ricerche dei professionisti, quindi sono il modo più rapido per esserci anche senza ranking proprio. Servono nome del prodotto, sito, descrizione e una persona di riferimento: si fanno dal pannello «vendor» del sito, a nome tuo.
3c. **Farsi citare dai confronti** che sono già in prima pagina (es. «Software per nutrizionisti: i 7 migliori a confronto», «Le migliori app per personal trainer nel 2026»): scrivere agli autori con il link alla demo senza account.

### P1: entro il primo mese
4. **Pagina Pro per due pubblici**: le ricerche si dividono tra «app per personal trainer» e «software per nutrizionisti». Nella pagina esiste già lo scambio clienti/pazienti (`data-w`): usare due indirizzi (`/pro/personal-trainer`, `/pro/nutrizionisti`) con title, H1 secondario e domande proprie, stesso contenuto vero, canonical ciascuno sul suo.
5. **Rispondere alle domande che Google mostra** («Che app usano i nutrizionisti?», «Qual è la migliore piattaforma per personal trainer?», «Come fare il personal trainer online?») con risposte brevi e verificabili nelle FAQ, solo su ciò che l'app fa davvero.
6. ~~Contrasto dei colori sulla pagina Pro~~ e ~~accessibilità della Home v2~~: fatti (axe senza errori, Lighthouse accessibilità 100).
7. **Search Console**: collegarla a OpenSEO per trovare le ricerche «a un passo dal ranking» (posizioni 8-20) e lavorare su quelle pagina per pagina.

### P2: quando c'è traffico
8. **Visibilità nelle risposte delle IA** (ChatGPT, AI Overviews): con OpenSEO o Rampify, controllare ogni mese se Gino Fit compare per «app per personal trainer» e «software per nutrizionisti»; prima serve il dominio proprio e qualche citazione esterna (profili su Capterra e simili, che compaiono in prima pagina).
9. **Pagine informative già pronte nell'app**: i contenuti «Come funzioni» (`web/src/content/corpoMente.js`, solo fonti ufficiali con link) potrebbero diventare pagine pubbliche citabili. Solo se si vuole un pubblico di utenti finali, non di professionisti.
10. **`llms.txt`**: proposta non ancora uno standard; utile solo dopo il dominio proprio.
