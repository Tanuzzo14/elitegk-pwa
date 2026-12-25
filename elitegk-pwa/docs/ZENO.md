> **Dal 24/12/2026 la mascotte dell'app è il coniglietto arancione con le immagini fornite dall'utente** (`web/src/mascot/`, vedi CLAUDE.md). Il disegno vettoriale descritto qui resta solo come riserva se un'immagine non si carica.

# Zeno 4 · come è fatto e come si muove

Zeno è la lepre di Gino Fit. Segue la grammatica delle mascotte di Duolingo (scelta dell'utente), ma con proporzioni da atleta e con quello che fa legato al fitness invece che alla lingua. È un personaggio nostro: niente forme, colori o pose copiate da Duo.

## Da dove vengono le regole

- Duolingo costruisce i personaggi con poche forme base (rettangolo arrotondato, cerchio, triangolo arrotondato), silhouette leggibili ed esagerazione dei dettagli importanti: https://blog.duolingo.com/shape-language-duolingos-art-style/ e https://medium.com/gdg-vit/decoding-duolingo-how-technology-design-can-shape-learning-journeys-8a37f48138fc
- Il ridisegno del 2019 ha reso Duo simmetrico e più semplice da animare, con più pose e animazioni: https://www.creativebloq.com/news/duolingos-redesigned-mascot-is-a-hoot e https://www.designweek.co.uk/issues/2-6-january-2019/duolingo-owl-receives-makeover-as-app-becomes-more-gamified
- Le espressioni cambiano scambiando occhi e posa su un corpo di forme fisse; le mani restano cerchi: https://www.designrush.com/best-designs/logo/duolingo-logo
- A riposo i personaggi annuiscono, sbattono le palpebre e muovono le sopracciglia; i pezzi di animazione (occhi, bocca, corpo, riposo) si combinano: https://blog.duolingo.com/world-character-visemes e https://vn.linkedin.com/in/htn2892

## Disegno (`web/public/zeno2.js`)

- Testa grande e tonda, maschera più chiara attorno agli occhi, occhi grandi con pupilla e punto di luce, naso rosa piccolo, bocca che si apre.
- Corpo da atleta: torace più largo della vita (a V), pancia chiara con addominali appena accennati, gambe visibili, piedi lunghi da corridore, braccia sottili con zampe tonde.
- Niente contorni, niente ombre sfumate, niente fascia.
- Umori: ok happy proud sleepy worried wink think sad stern. Le espressioni vengono da palpebre (sopra e sotto), bocca e braccia.
- Pose: clip, coach (telefono col piano), cheer, wave, rest, lift (manubrio), drink (borraccia), flex.

## Movimento (`web/src/ui/ZenoLive.jsx`)

- A riposo: battito di palpebre ogni 2,5-6 s, sguardo di lato ogni tanto, orecchio che si muove, respiro lento. Segue il dito con gli occhi.
- Reazioni: salto con anticipo, allungamento e atterraggio schiacciato; braccia che sbattono e coriandoli quando arrivi all'obiettivo; saluto; due ripetizioni col manubrio quando segni un esercizio o una serie; muscoli; dispiaciuto quando serve.
- Questa è l'eccezione voluta a «niente movimenti in loop» di Unslop: vale solo per Zeno. Con «riduci movimento» resta fermo.
