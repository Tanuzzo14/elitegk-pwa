# Grafo del progetto (generato)

> Generato da `elitegk-pwa/scripts/grafo.py`. Non modificare a mano: rilancia lo script dopo ogni modifica.
> Panoramica, regole e flussi sono in `CLAUDE.md` alla radice del repo.

## Pagine e script caricati

- `elitegk-pwa/hq.html` → `/js/hq-data.js`, `/js/hq-study.js`, `/js/hq.js`
- `elitegk-pwa/index.html` → `/js/core.js`, `/js/game.js`, `/js/views.js`, `/js/sheets.js`, `/js/pro.js`, `/js/editor.js`, `/js/pro-tools.js`, `/js/demo.js`, `/js/pro-desk.js`, `/js/pro-client.js`, `/js/pro-clinic.js`, `/js/consent.js`, `/js/agenda.js`, `/js/app.js`
- `elitegk-pwa/pro.html` → (nessuno script esterno)
- `elitegk-pwa/share.html` → (nessuno script esterno)

Service worker: cache `zf-v64` con 19 file. Workflow GitHub: `codeql.yml`, `off-it.yml`

## Endpoint API (`/api/<nome>`)

`login`: sì = richiede sessione (dopo `who()` in `[[path]].js`). `dove` = file:riga che lo gestisce.

| endpoint | metodi | login | dove | chiamato da |
|---|---|---|---|---|
| `account/delete` | POST | sì | elitegk-pwa/functions/api/[[path]].js:103 | elitegk-pwa/js/app.js |
| `account/logout-all` | POST | sì | elitegk-pwa/functions/api/[[path]].js:102 | elitegk-pwa/js/app.js |
| `account/password` | POST | sì | elitegk-pwa/functions/api/[[path]].js:96 | elitegk-pwa/js/app.js |
| `ai/food` | POST | sì | elitegk-pwa/functions/api/[[path]].js:118 | elitegk-pwa/js/sheets.js |
| `appt/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:115 | - |
| `appt/act` | POST | sì | elitegk-pwa/lib/api/appt.js:82 | elitegk-pwa/js/agenda.js |
| `appt/list` | GET | sì | elitegk-pwa/lib/api/appt.js:45 | elitegk-pwa/js/agenda.js |
| `appt/save` | POST | sì | elitegk-pwa/lib/api/appt.js:51 | elitegk-pwa/js/agenda.js |
| `consent` | GET,POST | sì | elitegk-pwa/lib/api/clinic.js:130<br>elitegk-pwa/lib/api/clinic.js:132<br>elitegk-pwa/lib/api/clinic.js:133 | elitegk-pwa/js/consent.js, elitegk-pwa/js/sheets.js |
| `cron` | - | no | elitegk-pwa/functions/api/[[path]].js:39 | elitegk-pwa/cron-worker/worker.js |
| `food/search` | GET | sì | elitegk-pwa/functions/api/[[path]].js:116 | elitegk-pwa/js/sheets.js |
| `hq` | GET | sì | elitegk-pwa/functions/api/[[path]].js:85<br>elitegk-pwa/lib/api/hq.js:27 | elitegk-pwa/js/hq.js |
| `hq/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:85 | - |
| `hq/iv` | POST | sì | elitegk-pwa/lib/api/hq.js:39 | elitegk-pwa/js/hq.js |
| `hq/iv/del` | POST | sì | elitegk-pwa/lib/api/hq.js:42 | elitegk-pwa/js/hq.js |
| `hq/kv` | POST | sì | elitegk-pwa/lib/api/hq.js:37 | elitegk-pwa/js/hq.js |
| `hq/market` | GET | sì | elitegk-pwa/lib/api/hq.js:36 | elitegk-pwa/js/hq.js |
| `hq/pro/create` | POST | sì | elitegk-pwa/lib/api/hq.js:45 | elitegk-pwa/js/hq.js |
| `hq/pro/off` | POST | sì | elitegk-pwa/lib/api/hq.js:55 | elitegk-pwa/js/hq.js |
| `hq/pro/reset` | POST | sì | elitegk-pwa/lib/api/hq.js:61 | elitegk-pwa/js/hq.js |
| `hq/pro/set` | POST | sì | elitegk-pwa/lib/api/hq.js:51 | elitegk-pwa/js/hq.js |
| `hq/wl/del` | POST | sì | elitegk-pwa/lib/api/hq.js:43 | elitegk-pwa/js/hq.js |
| `invite` | GET | no | elitegk-pwa/functions/api/[[path]].js:64 | elitegk-pwa/js/app.js, elitegk-pwa/js/pro.js |
| `invite/accept` | POST | sì | elitegk-pwa/functions/api/[[path]].js:127 | elitegk-pwa/js/pro.js |
| `league` | GET | sì | elitegk-pwa/lib/api/league.js:23 | elitegk-pwa/js/game.js |
| `league/*` | - | ? | elitegk-pwa/lib/api/league.js:22 | - |
| `league/join` | - | sì | elitegk-pwa/lib/api/league.js:32 | elitegk-pwa/js/game.js |
| `league/leave` | - | sì | elitegk-pwa/lib/api/league.js:38 | elitegk-pwa/js/game.js |
| `league/new` | - | sì | elitegk-pwa/lib/api/league.js:26 | elitegk-pwa/js/game.js |
| `link/stop` | POST | sì | elitegk-pwa/functions/api/[[path]].js:144 | elitegk-pwa/js/pro.js |
| `login` | POST | no | elitegk-pwa/functions/api/[[path]].js:51 | elitegk-pwa/js/hq.js |
| `logout` | POST | sì | elitegk-pwa/functions/api/[[path]].js:201 | elitegk-pwa/js/app.js |
| `me` | - | sì | elitegk-pwa/functions/api/[[path]].js:92 | elitegk-pwa/js/app.js, elitegk-pwa/js/hq.js, elitegk-pwa/js/pro.js |
| `note` | POST | sì | elitegk-pwa/functions/api/[[path]].js:140 | elitegk-pwa/js/consent.js, elitegk-pwa/js/pro.js |
| `notes` | GET | sì | elitegk-pwa/functions/api/[[path]].js:139 | elitegk-pwa/js/pro.js, elitegk-pwa/js/sheets.js |
| `pro` | GET | sì | elitegk-pwa/functions/api/[[path]].js:149<br>elitegk-pwa/functions/api/[[path]].js:150 | elitegk-pwa/js/pro.js |
| `pro/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:149 | - |
| `pro/activate` | POST | sì | elitegk-pwa/functions/api/[[path]].js:146 | elitegk-pwa/js/pro.js |
| `pro/add` | POST | sì | elitegk-pwa/functions/api/[[path]].js:165 | elitegk-pwa/js/pro.js |
| `pro/consent*` | - | ? | elitegk-pwa/lib/api/clinic.js:130 | - |
| `pro/consent/ask` | POST | sì | elitegk-pwa/lib/api/clinic.js:147 | elitegk-pwa/js/pro-clinic.js |
| `pro/dpa` | POST | sì | elitegk-pwa/lib/api/clinic.js:130<br>elitegk-pwa/lib/api/clinic.js:145 | elitegk-pwa/js/consent.js |
| `pro/file` | GET | sì | elitegk-pwa/lib/api/clinic.js:160 | elitegk-pwa/js/pro-clinic.js |
| `pro/file*` | - | ? | elitegk-pwa/lib/api/clinic.js:130 | - |
| `pro/file/del` | POST | sì | elitegk-pwa/lib/api/clinic.js:161 | elitegk-pwa/js/pro-clinic.js |
| `pro/file/up` | PUT | no | elitegk-pwa/functions/api/[[path]].js:32<br>elitegk-pwa/lib/api/clinic.js:93 | elitegk-pwa/js/pro-clinic.js |
| `pro/files` | GET | sì | elitegk-pwa/lib/api/clinic.js:157 | elitegk-pwa/js/pro-clinic.js |
| `pro/grant` | POST | sì | elitegk-pwa/functions/api/[[path]].js:160 | elitegk-pwa/js/pro.js |
| `pro/health/del` | POST | sì | elitegk-pwa/lib/api/clinic.js:130<br>elitegk-pwa/lib/api/clinic.js:152 | elitegk-pwa/js/pro-clinic.js |
| `pro/info` | POST | sì | elitegk-pwa/functions/api/[[path]].js:184 | elitegk-pwa/js/pro-client.js |
| `pro/invite` | POST | sì | elitegk-pwa/functions/api/[[path]].js:156 | elitegk-pwa/js/pro-tools.js, elitegk-pwa/js/pro.js |
| `pro/invite/data` | POST | sì | elitegk-pwa/functions/api/[[path]].js:158 | elitegk-pwa/js/editor.js |
| `pro/invite/del` | POST | sì | elitegk-pwa/functions/api/[[path]].js:159 | elitegk-pwa/js/pro.js |
| `pro/link` | POST | sì | elitegk-pwa/functions/api/[[path]].js:185 | elitegk-pwa/js/pro.js |
| `pro/msg` | POST | sì | elitegk-pwa/functions/api/[[path]].js:171 | elitegk-pwa/js/pro.js |
| `pro/notes` | GET | sì | elitegk-pwa/functions/api/[[path]].js:170 | elitegk-pwa/js/pro-client.js |
| `pro/plan` | POST | sì | elitegk-pwa/functions/api/[[path]].js:173 | elitegk-pwa/js/editor.js |
| `pro/profile` | POST | sì | elitegk-pwa/functions/api/[[path]].js:181 | elitegk-pwa/js/editor.js |
| `pro/self` | POST | sì | elitegk-pwa/functions/api/[[path]].js:164 | elitegk-pwa/js/pro.js |
| `pro/share` | POST | sì | elitegk-pwa/lib/api/clinic.js:162 | elitegk-pwa/js/pro-clinic.js |
| `pro/share*` | - | ? | elitegk-pwa/lib/api/clinic.js:130 | - |
| `pro/share/del` | POST | sì | elitegk-pwa/lib/api/clinic.js:170 | elitegk-pwa/js/pro-clinic.js |
| `pro/sub` | POST | sì | elitegk-pwa/functions/api/[[path]].js:182 | elitegk-pwa/js/pro-tools.js |
| `profile` | PUT | sì | elitegk-pwa/functions/api/[[path]].js:200 | elitegk-pwa/js/core.js, elitegk-pwa/js/sheets.js |
| `push/key` | - | sì | elitegk-pwa/functions/api/[[path]].js:111 | elitegk-pwa/js/pro.js |
| `push/sub` | POST | sì | elitegk-pwa/functions/api/[[path]].js:112 | elitegk-pwa/js/pro.js |
| `push/test` | POST | sì | elitegk-pwa/functions/api/[[path]].js:125 | elitegk-pwa/js/pro.js |
| `push/unsub` | POST | sì | elitegk-pwa/functions/api/[[path]].js:113 | elitegk-pwa/js/pro.js |
| `register` | POST | no | elitegk-pwa/functions/api/[[path]].js:65 | - |
| `share` | GET | no | elitegk-pwa/functions/api/[[path]].js:32<br>elitegk-pwa/lib/api/clinic.js:108 | elitegk-pwa/share.html |
| `share/answer` | POST | sì | elitegk-pwa/lib/api/clinic.js:130<br>elitegk-pwa/lib/api/clinic.js:139 | elitegk-pwa/js/consent.js |
| `share/file` | GET | no | elitegk-pwa/functions/api/[[path]].js:32<br>elitegk-pwa/lib/api/clinic.js:117 | elitegk-pwa/share.html |
| `state` | PUT | sì | elitegk-pwa/functions/api/[[path]].js:190<br>elitegk-pwa/functions/api/[[path]].js:33<br>elitegk-pwa/functions/api/[[path]].js:36 | elitegk-pwa/js/core.js |
| `stats/food` | POST | sì | elitegk-pwa/functions/api/[[path]].js:114 | elitegk-pwa/js/sheets.js |
| `waitlist` | GET,POST | sì | elitegk-pwa/functions/api/[[path]].js:73<br>elitegk-pwa/functions/api/[[path]].js:86 | elitegk-pwa/js/hq.js, elitegk-pwa/js/sheets.js, elitegk-pwa/pro.html |

## Tabelle D1

| tabella | creata in | usata da |
|---|---|---|
| `appt` | elitegk-pwa/lib/api/appt.js:20<br>elitegk-pwa/schema.sql:23 | elitegk-pwa/lib/api/appt.js |
| `audit` | elitegk-pwa/lib/api/db.js:7 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/db.js |
| `consent_log` | elitegk-pwa/lib/api/clinic.js:32 | elitegk-pwa/lib/api/clinic.js |
| `days` | elitegk-pwa/lib/api/days.js:4<br>elitegk-pwa/schema.sql:12 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/days.js |
| `fdbc` | elitegk-pwa/lib/api/fooddb.js:10<br>elitegk-pwa/schema.sql:15 | elitegk-pwa/lib/api/fooddb.js |
| `files` | elitegk-pwa/lib/api/clinic.js:34 | elitegk-pwa/lib/api/clinic.js |
| `hq_iv` | elitegk-pwa/lib/api/hq.js:11<br>elitegk-pwa/schema.sql:11 | elitegk-pwa/lib/api/hq.js |
| `hq_kv` | elitegk-pwa/lib/api/hq.js:10<br>elitegk-pwa/schema.sql:10 | elitegk-pwa/lib/api/hq.js |
| `invites` | elitegk-pwa/lib/api/db.js:11<br>elitegk-pwa/schema.sql:6 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js |
| `lg` | elitegk-pwa/lib/api/league.js:12 | elitegk-pwa/lib/api/league.js |
| `lg_m` | elitegk-pwa/lib/api/league.js:13 | elitegk-pwa/lib/api/league.js |
| `links` | elitegk-pwa/lib/api/db.js:10<br>elitegk-pwa/schema.sql:5 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/links.js |
| `login_fail` | elitegk-pwa/functions/api/[[path]].js:52 | elitegk-pwa/functions/api/[[path]].js |
| `notes` | elitegk-pwa/lib/api/db.js:12<br>elitegk-pwa/schema.sql:7 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/hq.js |
| `offc` | elitegk-pwa/lib/api/ai.js:57 | elitegk-pwa/lib/api/ai.js |
| `pros` | elitegk-pwa/lib/api/db.js:9<br>elitegk-pwa/schema.sql:4 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/links.js |
| `push_subs` | elitegk-pwa/lib/api/db.js:13<br>elitegk-pwa/schema.sql:8 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/push.js |
| `rem_sent` | elitegk-pwa/functions/api/[[path]].js:40 | elitegk-pwa/functions/api/[[path]].js |
| `rl` | elitegk-pwa/lib/api/db.js:4 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/db.js |
| `sessions` | elitegk-pwa/schema.sql:2 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/auth.js, elitegk-pwa/lib/api/hq.js |
| `share_log` | elitegk-pwa/lib/api/clinic.js:36 | elitegk-pwa/lib/api/clinic.js |
| `shares` | elitegk-pwa/lib/api/clinic.js:35 | elitegk-pwa/lib/api/clinic.js |
| `st_food` | elitegk-pwa/lib/api/stats.js:16<br>elitegk-pwa/schema.sql:19 | elitegk-pwa/lib/api/stats.js |
| `st_miss` | elitegk-pwa/lib/api/stats.js:18<br>elitegk-pwa/schema.sql:21 | elitegk-pwa/lib/api/stats.js |
| `st_por` | elitegk-pwa/lib/api/stats.js:15<br>elitegk-pwa/schema.sql:18 | elitegk-pwa/lib/api/stats.js |
| `st_seen` | elitegk-pwa/lib/api/stats.js:17<br>elitegk-pwa/schema.sql:20 | elitegk-pwa/lib/api/stats.js |
| `state` | elitegk-pwa/schema.sql:3 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/days.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/league.js |
| `users` | elitegk-pwa/schema.sql:1 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/auth.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/hq.js |
| `waitlist` | elitegk-pwa/functions/api/[[path]].js:78<br>elitegk-pwa/lib/api/hq.js:12 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/hq.js |

## Secret e variabili d'ambiente (`env.X`)

Valori solo nei secret di Cloudflare, mai nel repo.

- `ADMIN_PASSWORD` — elitegk-pwa/functions/api/[[path]].js
- `ADMIN_USER` — elitegk-pwa/functions/_middleware.js, elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/hq.js
- `AI` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/ai.js
- `APP_HOST` — elitegk-pwa/functions/api/[[path]].js
- `APP_URL` — elitegk-pwa/cron-worker/worker.js
- `CRON_KEY` — elitegk-pwa/cron-worker/worker.js, elitegk-pwa/functions/api/[[path]].js
- `DB` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/ai.js, elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/auth.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/days.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/fooddb.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/league.js, elitegk-pwa/lib/api/links.js, elitegk-pwa/lib/api/push.js, elitegk-pwa/lib/api/stats.js
- `FILES` — elitegk-pwa/lib/api/clinic.js
- `FILES_KV` — elitegk-pwa/lib/api/clinic.js
- `PRO_CODE` — elitegk-pwa/functions/api/[[path]].js
- `PUSH_CONTACT` — elitegk-pwa/lib/api/push.js
- `REGISTRATION` — elitegk-pwa/functions/api/[[path]].js
- `USDA_API_KEY` — elitegk-pwa/lib/api/fooddb.js
- `VAPID_PRIVATE_KEY` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/push.js

## Servizi esterni contattati

- `anifeurowellness.it` — elitegk-pwa/lib/hq/market.js
- `api.groq.com` — elitegk-pwa/lib/api/ai.js
- `api.mistral.ai` — elitegk-pwa/lib/api/ai.js
- `api.nal.usda.gov` — elitegk-pwa/lib/api/fooddb.js
- `brocardi.it` — elitegk-pwa/lib/hq/market.js
- `centrofiscale.com` — elitegk-pwa/lib/hq/market.js
- `ciqual.anses.fr` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `coachway.io` — elitegk-pwa/lib/hq/market.js
- `elitegk-pwa.pages.dev` — elitegk-pwa/cron-worker/worker.js, elitegk-pwa/lib/api/ai.js, elitegk-pwa/lib/api/fooddb.js
- `eur-lex.europa.eu` — elitegk-pwa/lib/hq/market.js
- `everfit.io` — elitegk-pwa/lib/hq/market.js
- `fdc.nal.usda.gov` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `fonts.googleapis.com` — elitegk-pwa/pro.html
- `food-nutrition.canada.ca` — elitegk-pwa/js/sheets.js
- `generativelanguage.googleapis.com` — elitegk-pwa/lib/api/ai.js
- `github.com` — elitegk-pwa/lib/pushforge.js
- `lespresso.it` — elitegk-pwa/lib/hq/market.js
- `meet.example.com` — elitegk-pwa/js/agenda.js
- `meet.google.com` — elitegk-pwa/js/agenda.js
- `pmc.ncbi.nlm.nih.gov` — elitegk-pwa/js/core.js
- `pubmed.ncbi.nlm.nih.gov` — elitegk-pwa/js/core.js
- `truecoach.co` — elitegk-pwa/lib/hq/market.js
- `wa.me` — elitegk-pwa/js/pro.js, elitegk-pwa/pro.html
- `wbox.it` — elitegk-pwa/lib/hq/market.js
- `world.openfoodfacts.org` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/ai.js, elitegk-pwa/lib/api/fooddb.js
- `www.agi.it` — elitegk-pwa/lib/hq/market.js
- `www.alimentinutrizione.it` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `www.capterra.ca` — elitegk-pwa/lib/hq/market.js
- `www.capterra.it` — elitegk-pwa/lib/hq/market.js
- `www.cronoshare.it` — elitegk-pwa/lib/hq/market.js
- `www.europeactive.eu` — elitegk-pwa/lib/hq/market.js
- `www.fitbudd.com` — elitegk-pwa/lib/hq/market.js
- `www.fnob.it` — elitegk-pwa/lib/hq/market.js
- `www.istat.it` — elitegk-pwa/lib/hq/market.js
- `www.mypos.com` — elitegk-pwa/lib/hq/market.js
- `www.normattiva.it` — elitegk-pwa/lib/hq/market.js
- `www.partitaiva.it` — elitegk-pwa/lib/hq/market.js
- `www.quickcoach.fit` — elitegk-pwa/lib/hq/market.js
- `www.quotidianosanita.it` — elitegk-pwa/lib/hq/market.js
- `www.romadailynews.it` — elitegk-pwa/lib/hq/market.js
- `www.sgieurope.com` — elitegk-pwa/lib/hq/market.js
- `www.softwareadvice.com` — elitegk-pwa/lib/hq/market.js
- `www.trainerize.com` — elitegk-pwa/lib/hq/market.js
- `www.uniba.it` — elitegk-pwa/lib/hq/market.js
- `www.unioncamere.gov.it` — elitegk-pwa/lib/hq/market.js
- `www.youtube.com` — elitegk-pwa/js/sheets.js

## Chiavi localStorage

- `demo` — elitegk-pwa/js/core.js, elitegk-pwa/js/demo.js
- `egk` — elitegk-pwa/js/app.js
- `hq_iv_draft` — elitegk-pwa/js/hq.js
- `hq_rip` — elitegk-pwa/js/hq.js
- `inv` — elitegk-pwa/js/app.js, elitegk-pwa/js/pro.js
- `pal` — elitegk-pwa/js/app.js
- `zf` — elitegk-pwa/js/app.js, elitegk-pwa/js/core.js
- `zfp` — elitegk-pwa/js/app.js, elitegk-pwa/js/core.js, elitegk-pwa/js/sheets.js
- `zfprd` — elitegk-pwa/js/core.js, elitegk-pwa/js/sheets.js
- `zfpush` — elitegk-pwa/js/pro.js
- `zfsyn` — elitegk-pwa/js/core.js
- `zw` — elitegk-pwa/js/core.js

## File JS: simboli globali

Formato: `nome:riga` (← file che lo usano). Le funzioni senza freccia sono usate solo nel loro file.

### `elitegk-pwa/sw.js` (11 righe, 1 KB)
`C:1`

### `elitegk-pwa/cron-worker/worker.js` (26 righe, 0 KB)
`run:16` ← core.js, pro.html

### `elitegk-pwa/functions/_middleware.js` (17 righe, 0 KB)
`HIDE:3`; `ADM:5` ← sheets.js, views.js; `NF:6`; `onRequest:7` ← [[path]].js

### `elitegk-pwa/functions/api/[[path]].js` (205 righe, 31 KB)
`onRequest:27` ← _middleware.js

### `elitegk-pwa/js/agenda.js` (82 righe, 13 KB)
`AG:6` ← app.js, pro-desk.js, pro.html; `AGK:7`; `AGS:8`; `AGLIVE:9`; `agLoad:10` ← app.js; `agNeed:11`; `agD:12`; `agDay:13`; `agWhen:14`; `agNm:15`; `agCl:16`; `agPl:17`; `agBd:18`; `apNext:21`; `apCard:22` ← views.js; `apAll:28` ← app.js; `apNo:31`; `apAct:32`; `apIcs:34`; `agBox:42` ← pro-desk.js, pro.js; `agRow:47`; `agAllP:48`; `agCx:50` ← pro-client.js; `agClose:52`; `agEd:53` ← pro-clinic.js; `agSave:67`; `agDel:71`; `agDapi:74` ← demo.js

### `elitegk-pwa/js/app.js` (50 righe, 14 KB)
`TABS:3`; `modeSw:4`; `nav:5` ← index.html, hq.js, pro-tools.js, views.js, pro.html; `draw:6` ← core.js, editor.js, game.js, hq-data.js, pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `lastDay:8`; `api0:13` ← agenda.js, core.js, sheets.js; `DONEW:16`; `OKI:17`; `LB:18` ← pro.html; `bWord:19`; `bRest:22`; `api:23` ← worker.js, _middleware.js, [[path]].js, agenda.js, consent.js, core.js, demo.js, editor.js, game.js, hq.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, ai.js, fooddb.js, market.js, pro.html, share.html, sw.js; `start:30` ← [[path]].js, core.js, demo.js, hq-study.js, hq.js, pro-desk.js, pro-tools.js, sheets.js, sanitize.js, pro.html, share.html; `boot:31` ← hq.js; `afterLogin:36`; `PAL:37` ← pro.js; `IVI:38`; `authUI:39`; `doAuth:40`; `out:41` ← [[path]].js, hq-study.js, hq.js, pro-client.js, pro-clinic.js, pro-tools.js, sheets.js, ai.js, clinic.js, days.js, fooddb.js, league.js, links.js, pro.html; `pwS:43` ← sheets.js; `pwSave:44`; `outAll:45` ← sheets.js; `delS:46` ← sheets.js; `delDo:47`

### `elitegk-pwa/js/consent.js` (57 righe, 11 KB)
`CONS:5`; `KNM:6`; `KT:7` ← pro-clinic.js; `SECN:8`; `ROLN:9`; `infoTxt:10` ← pro-clinic.js; `DPA_TXT:19` ← pro-clinic.js; `dpaOk:22` ← pro-clinic.js, clinic.js; `consSync:25` ← app.js, pro.js; `consLoad:26`; `consPend:27` ← app.js; `consCard:29` ← views.js; `consSheet:33` ← app.js; `consSet:35`; `shareSheet:38` ← app.js; `shareAns:42`; `consBox:44` ← pro.js; `copyReq:48`; `infoX:52`

### `elitegk-pwa/js/core.js` (674 righe, 104 KB)
`DEMO:3` ← app.js, demo.js, game.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js; `LST:4` ← app.js, pro.js, sheets.js; `$:7`; `KEY:9` ← [[path]].js, ai.js, appt.js, clinic.js, days.js, db.js, fooddb.js, hq.js, league.js, sanitize.js, stats.js; `cln:10` ← [[path]].js, app.js, hq.js, pro-clinic.js, pro.js, ai.js, appt.js, sanitize.js; `okCode:13` ← app.js, pro.js; `esc:14` ← agenda.js, app.js, consent.js, editor.js, game.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, pro.html; `GD:15` ← editor.js, pro-client.js, pro-desk.js, sheets.js, views.js; `MN:16` ← pro-client.js, pro-desk.js, sheets.js, views.js; `ORD:17` ← views.js; `pad:18` ← agenda.js, demo.js, editor.js, pro-clinic.js, views.js, share.html; `iso:19` ← agenda.js, app.js, consent.js, demo.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `pd:20` ← consent.js, demo.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `addD:21` ← agenda.js, demo.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, views.js; `today:22` ← agenda.js, app.js, consent.js, demo.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `mon:23` ← game.js, pro-clinic.js, sheets.js, views.js; `dd:24` ← pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `nowH:25` ← views.js; `hm:26` ← views.js, appt.js; `tH:27` ← pro-client.js; `cap:28` ← pro.js, views.js; `n1:29` ← hq-data.js, pro-client.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, views.js; `fmtK:30` ← pro-client.js, sheets.js, views.js; `clone:31` ← agenda.js, demo.js, editor.js, pro-tools.js, pro.js, sheets.js; `IC:32` ← app.js, hq.js, views.js; `X:45`; `OL:46`; `P:47`; `GK:48` ← demo.js, hq-study.js, views.js; `BASE:126` ← demo.js, editor.js, pro-tools.js; `SQ:131` ← hq.js; `FIT:151` ← pro-desk.js; `RIP:177`; `TPL:194` ← editor.js, pro-tools.js, sheets.js; `TYS:196` ← editor.js, sheets.js; `PL:197` ← demo.js, pro-client.js, pro-tools.js, pro.js, sheets.js, views.js; `hasPlan:198` ← app.js, pro-client.js, pro-tools.js, pro.js, views.js; `KL:201` ← editor.js, sheets.js, views.js; `kc:202` ← demo.js, pro-client.js, views.js, fooddb.js; `REST:203`; `SPORTS:204` ← sheets.js; `PFD:205`; `pfN:206` ← demo.js, editor.js, pro-tools.js, sheets.js, views.js; `glN:210` ← sheets.js; `spOf:211` ← sheets.js, views.js; `DAY:212` ← sheets.js, views.js; `avOf:215` ← sheets.js; `cdist:216`; `spread:217`; `VIRT:219` ← sheets.js; `build:221` ← app.js, editor.js, pro.js, sheets.js, views.js; `WDC:260`; `wkKey:261` ← views.js; `wkEv:262`; `dayOf:265`; `dayOf0:269`; `omsW:272` ← views.js; `glDay:275`; `glSid:277`; `ses:279` ← pro-client.js, pro-tools.js, sheets.js, views.js; `exOf:283` ← demo.js, game.js, pro-client.js, pro-tools.js, sheets.js, views.js; `condBlocks:285` ← views.js; `ttoS:286` ← views.js; `bcT:287` ← views.js; `eaS:288` ← views.js; `isPre:289`; `pweek:290` ← views.js; `MI:293` ← pro.html; `NOWT:294`; `sessT:297` ← pro-tools.js; `ttH:301`; `sessHM:302` ← views.js; `MLI:306`; `mlConv:307`; `mlNorm:313` ← editor.js; `hasML:314` ← pro-tools.js; `mlOn:315`; `mlTime:318`; `sesDur:319`; `mlPick:321`; `slots:326` ← demo.js, pro-client.js, pro-tools.js, sheets.js, views.js; `MACK:331` ← views.js; `macT:332` ← views.js; `macSum:334` ← views.js; `supOf:338` ← pro-tools.js, views.js; `rtOf:339` ← pro-tools.js; `hasIng:340` ← views.js; `cycDate:341`; `FD:343`; `agg:345` ← views.js; `PK:347`; `PKNO:353`; `pkOf:354`; `pkTxt:355` ← views.js; `fqty:356` ← views.js; `ZC:361` ← pro.html; `zeno:362` ← app.js, editor.js, game.js, pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, pro.html; `znMsg:395`; `znCard:402` ← views.js; `pSc:404` ← app.js; `pG:406` ← app.js; `zkOf:408`; `ZKT:409`; `ZK:410`; `zKind:411`; `zReact:412`; `zHide:423`; `zPk:424`; `zPet:427`; `cheer:436` ← pro-tools.js, sheets.js, pro.html; `ckGoal:437`; `QS:441` ← pro-tools.js, views.js; `LS:482` ← sheets.js, views.js; `BASICS:513` ← sheets.js; `fresh:519` ← app.js, demo.js; `mig:521` ← app.js, pro.js; `st:530` ← agenda.js, app.js, consent.js, demo.js, game.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, appt.js, clinic.js, league.js, sanitize.js, stats.js, pro.html; `me:531` ← _middleware.js, [[path]].js, agenda.js, app.js, consent.js, demo.js, editor.js, game.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, appt.js, clinic.js, hq.js, league.js, sanitize.js, stats.js; `G:532`; `L:533`; `sv:535` ← editor.js, game.js, hq.js, pro-client.js, pro-desk.js, pro-tools.js, sheets.js, views.js, ai.js, fooddb.js; `PLK:538`; `dj:539`; `metaJ:540` ← app.js; `LOC:541` ← app.js; `stamp:542` ← app.js; `synLoad:544` ← app.js; `synSave:545` ← app.js; `pending:546` ← app.js; `flush:547` ← app.js, sheets.js; `PRD:562` ← app.js, sheets.js; `syTxt:564` ← sheets.js; `syNow:565`; `mergeLocal:567` ← app.js; `planSync:571`; `prune:572`; `workInfo:580` ← views.js; `dstat:584` ← app.js, pro-client.js, pro-tools.js, pro.js, views.js; `zOf:599`; `inR:600` ← pro-client.js, pro.js, views.js; `GOAL:602` ← game.js, pro-client.js, pro-desk.js, pro-tools.js, views.js; `streaks:603` ← demo.js, game.js, pro-client.js, pro-tools.js, pro.js, views.js; `lvT:609`; `lvXP:610` ← views.js; `LV:611` ← hq.js, views.js; `level:612` ← views.js; `scC:613` ← pro-client.js, pro-desk.js, pro.js, views.js; `heat:614` ← views.js; `SEM:617` ← hq-study.js, pro-client.js, sheets.js; `semOf:618` ← pro-client.js, sheets.js; `semBox:619` ← sheets.js, views.js; `spKey:622` ← views.js; `spGet:623` ← views.js; `spL:624` ← views.js; `spDone:625` ← views.js; `lastOf:628` ← sheets.js; `wAvg:629` ← pro-client.js, views.js; `goalCur:630` ← views.js; `lastTest:631` ← views.js; `foMin:634` ← views.js; `nowItems:637` ← views.js

### `elitegk-pwa/js/demo.js` (126 righe, 23 KB)
`DM:3`; `dmRole:4`; `dmPlanPT:5`; `dmMeals:11`; `dmLog:15`; `dmInit:19` ← pro-clinic.js; `dapi:87` ← app.js; `dmExit:120`; `dmBar:121` ← app.js; `dmLeague:125` ← game.js

### `elitegk-pwa/js/editor.js` (184 righe, 40 KB)
`PE:3` ← hq-study.js, pro-tools.js, sheets.js; `KOPT:4`; `MFIX:5`; `CATS:6`; `rid:7` ← pro-tools.js; `blankPlan:8` ← pro-tools.js; `peOpen:9` ← pro-client.js; `peGet:12`; `peDt:13`; `peSet:14`; `pin:15`; `PED:16`; `peDraw:17` ← pro-tools.js, sheets.js; `peWk:30`; `peTyHint:32`; `peTpl:34`; `peW:35`; `peS:42`; `peAlt:53`; `peAddS:54`; `peDelS:55`; `peAddE:56`; `peMv:57`; `peDel:58`; `WHEN:60` ← hq.js; `atLbl:61`; `peMlInit:62`; `peMNav:63`; `peMlAdd:65`; `peMlDel:66`; `peMlMv:67`; `macIn:68`; `atIn:69`; `dayChips:70`; `peDays:71`; `peML:72`; `peMac:80`; `peSw:82`; `peSup:83`; `peRt:84`; `peMs:85`; `peM:87`; `IMPEX:91`; `mlIc:127`; `DAYW:128`; `impNum:129`; `impMac:130`; `impBody:131`; `impAt:132`; `impWhen:133`; `impParse:134`; `impS:158`; `impHelp:159`; `impPrev:160`; `impApply:164`; `peShop:169`; `peH:170`; `peClean:171`; `peSave:178`

### `elitegk-pwa/js/game.js` (112 righe, 14 KB)
`DGO:7` ← sheets.js; `gOn:8` ← core.js, sheets.js; `gSync:9` ← app.js, core.js; `dgSet:10`; `dgSheet:11` ← core.js, sheets.js; `flame:15` ← core.js, pro-client.js, pro-desk.js, pro-tools.js, views.js; `MSD:19`; `MSN:20`; `msNext:21`; `msCheck:23` ← core.js; `msParty:24`; `countUp:27`; `msGrid:28` ← views.js; `AC:32` ← hq-study.js; `snd:33` ← core.js, sheets.js; `CMB:61`; `sndK:62` ← core.js; `woDone:65`; `ZMS:67`; `ZN:70`; `zfill:93`; `zrot:95` ← pro-tools.js; `LGD:98`; `lgLoad:99`; `lgCard:100` ← views.js; `lgNew:107`; `lgJoin:108`; `lgLeave:109`; `xwSync:111` ← core.js

### `elitegk-pwa/js/hq-data.js` (183 righe, 23 KB)
`MAT:6` ← hq.js; `CONC:19` ← hq.js; `HYP0:71` ← hq.js; `STAGES:83` ← hq.js; `TAGS:86` ← hq.js; `GUIDE:90` ← hq.js; `EMP:137` ← hq.js; `IVRULES:138` ← hq.js; `ROAD:142` ← hq.js

### `elitegk-pwa/js/hq-study.js` (339 righe, 53 KB)
`CRS:6` ← hq.js; `LES:15` ← hq.js; `GLO:223` ← hq.js

### `elitegk-pwa/js/hq.js` (478 righe, 91 KB)
`$:3`; `esc:4` ← agenda.js, app.js, consent.js, core.js, editor.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, pro.html; `fmt:5`; `eur:6` ← pro-desk.js, pro-tools.js, pro.js, market.js; `pct:7` ← pro-client.js; `day:8` ← agenda.js, core.js, demo.js, editor.js, pro-tools.js, views.js, appt.js, days.js, league.js; `ago:9` ← pro-client.js, pro-clinic.js, pro-desk.js, pro.js; `D:10`; `api:11` ← worker.js, _middleware.js, [[path]].js, agenda.js, app.js, consent.js, core.js, demo.js, editor.js, game.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, ai.js, fooddb.js, market.js, pro.html, share.html, sw.js; `toast:12` ← index.html, agenda.js, app.js, consent.js, core.js, demo.js, editor.js, game.js, hq-study.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, views.js; `busy:13` ← app.js; `IC:16` ← app.js, core.js, views.js; `ico:17`; `NAV:18`; `SECS:19` ← clinic.js; `HELP:21`; `KVD:32`; `kv:33` ← views.js, hq.js; `kvT:34`; `kvSave:35`; `boot:38` ← app.js; `vLogin:45`; `shell:47`; `go:52` ← app.js, core.js, hq-study.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, pro.html; `route:53`; `RM:59`; `motion:60` ← game.js, pro.html; `num:62` ← editor.js, hq-data.js, fooddb.js; `helpBox:63`; `modal:66` ← index.html; `chipsH:71`; `chipsOne:72`; `chipVals:73`; `CURSEC:75`; `hdr:76`; `hb:77` ← [[path]].js, core.js, demo.js, editor.js, pro-client.js, pro-clinic.js, pro-tools.js, sheets.js, views.js, pro.html, share.html; `conc:78`; `ivDone:81`; `hypEv:82`; `leadSt:84`; `actions:85`; `dismiss:97`; `roadAuto:101`; `roadSt:111`; `roadSteps:112`; `roadAll:113`; `vRoad:114`; `roadTog:120`; `roadAdd:121`; `roadDel:122`; `vHome:125`; `goalSet:155`; `myAdd:156`; `myTog:157`; `myDel:158`; `noteAdd:159`; `vPros:162`; `rolesOf:174`; `credBox:175`; `proCreate:176`; `proSet:177`; `proEdit:178`; `proReset:179`; `proOff:180`; `count:183` ← pro.html; `vLeads:184`; `leadFilter:199`; `leadSet:200`; `leadDel:201`; `vIv:204`; `vSynth:225`; `synthSave:236`; `ivDel:239`; `ivData:240`; `draftGet:243`; `draftSet:244`; `ivNew:245`; `liveOpenId:248`; `liveOpen:249`; `lvQs:253`; `liveDraw:254`; `lvA:268`; `liveTxt:269`; `liveTag:270`; `liveHyp:271`; `liveGo:272`; `liveStep:273`; `lvKey:274`; `liveSave:275`; `liveEnd:278`; `liveClose:281`; `vHyp:284`; `hypSet:294`; `hypAdd:295`; `MK0:300`; `applyMkt:301`; `urlOk:304`; `srcPick:305`; `newSrc:307`; `Q3:309`; `factForm:310`; `factRead:318`; `factEdit:323`; `factAdd:327`; `srcAdd:330`; `factReset:331`; `F:336`; `srcs:337`; `qb:338` ← core.js, ai.js; `sc:340` ← core.js, demo.js, game.js, pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, clinic.js, fooddb.js; `donut:342`; `slope:343` ← pro-client.js; `gbar:344`; `rangeBars:345`; `pf:346` ← editor.js, pro-tools.js; `yn:347`; `priceChart:348`; `MSEC:349`; `MQ:350`; `vMkt:351`; `mGo:403`; `mObs:405`; `UEF:410`; `vNum:423`; `ueSet:428`; `numCalc:429`; `GLK:438`; `GLRE:439`; `gx:441` ← core.js; `PRI:442`; `SQ:443` ← core.js; `sDone:444`; `vStudy:445`; `stLes:454`; `stLesList:459`; `stLesHtml:460`; `stCard:464`; `stConc:471`; `stGlo:473`; `stGloHtml:474`

### `elitegk-pwa/js/pro-client.js` (247 righe, 53 KB)
`MUS:6`; `MR:8` ← pro.html; `cxN:36`; `musOf:37`; `bitc:38`; `slH0:39`; `med:40` ← hq.js; `rdOf:42`; `rdC:45` ← pro-desk.js; `cxWell:47` ← pro.js; `cxVol:52`; `cxLoads:60`; `cxFood:62`; `cxData:70`; `FPG:77`; `FPT:78`; `FPI:107`; `kwRe:108`; `cxScan:110`; `BODY_SIL:119`; `BODY_M:120`; `cxHeat:122`; `cxBody:123`; `CX:129` ← agenda.js, consent.js, demo.js, pro-clinic.js; `pcS:130` ← agenda.js, editor.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js; `cxTabs:133`; `cxDraw:134` ← consent.js, demo.js, pro-clinic.js; `cxTab:141`; `cxK:142` ← pro-clinic.js; `cxSpark:143` ← pro-clinic.js; `cxWellBox:147`; `cxOv:158`; `cxTop:172`; `cxMH:173`; `cxMS:174`; `cxMP:175`; `cxTr:181`; `cxTests:197`; `cxInj:199`; `cxSaveInfo:201` ← pro-clinic.js; `cxNu:204`; `cxGuide:223`; `cxGuideL:225`; `cxFpEd:226`; `cxMg:234`; `teamPulse:243` ← pro-desk.js, pro.js; `teamPulse0:244`

### `elitegk-pwa/js/pro-clinic.js` (288 righe, 56 KB)
`CLR:12`; `CLRn:13`; `LAB:15` ← share.html; `LABm:25`; `BIAF:26`; `BIM:27`; `VIST:28`; `GLP:29` ← hq-study.js; `clNum:30`; `clOf:31`; `clSave:32`; `clDt:33`; `clTo:34`; `labLast:36`; `clStats:38`; `dpaDone:42`; `csOf:43`; `clCan:44`; `clGate:45`; `clDpa:50`; `clAsk:51`; `clInline:53`; `clPreview:54`; `clWipe:55`; `cxCl:57` ← pro-client.js; `clTeam:76`; `clNext:80`; `clBia:88`; `clLabs:101`; `clAnam:107`; `clMeds:110`; `clTimeline:112`; `clBox:118`; `clFl:121`; `clTa:122`; `clSel:123`; `clGv:124`; `clOkD:125`; `clEdTeam:126`; `clTeamDel:129`; `clEdRef:130`; `clRefSt:132`; `clEdVis:133`; `clEdBia:135`; `clEdLab:138`; `clEdAn:141`; `clEdMed:143`; `clMedDel:145`; `clEdGoal:146`; `clDel:148`; `clPrint:151`; `clPulse:165` ← pro-client.js; `ATT:174`; `ATZ:175`; `ATP:176`; `ATS:177` ← hq-study.js; `atOf:178`; `atDefs:179`; `atSave:180`; `atLoad:182`; `cxAt:188` ← pro-client.js; `atLoadCard:199`; `n2:205` ← hq-data.js; `atTests:206`; `atInj:210`; `atEdTest:212`; `atEdCt:215`; `atEdInj:217`; `atInjDel:220`; `atEdNote:221`; `SHSEC:225`; `MED:226`; `shDef:227`; `fSize:228`; `clFilesLoad:229`; `clFilesBox:230`; `clImg:238`; `clUp:240`; `clOpen:247`; `clFDel:248`; `clShDel:249`; `clEdShare:250`; `others:262` ← hq.js; `csLine:263`; `measCtl:265`; `tnCard:267`; `tnEd:272`; `tnFrom:275`; `pnCard:278`; `pnEd:283`; `pnFrom:285`

### `elitegk-pwa/js/pro-desk.js` (50 righe, 14 KB)
`DESK:3` ← app.js; `avg:4` ← pro-client.js; `dkChart:5`; `vProDesk:14` ← app.js; `dkFil:45`; `dkGo:46`; `dkAnim:47` ← app.js; `dkW:49` ← app.js

### `elitegk-pwa/js/pro-tools.js` (128 righe, 21 KB)
`RMD:3`; `remCalc:4` ← core.js; `rmBox:22` ← pro.js; `IK:26` ← pro-client.js, pro-clinic.js; `ik:67` ← agenda.js, app.js, demo.js, editor.js, pro-client.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js; `eur:70` ← hq.js, pro-desk.js, pro.js, market.js; `dIT:71` ← app.js, consent.js, pro-client.js, pro-clinic.js, pro.js; `durT:72`; `subTxt:73` ← pro-client.js; `subSt:74` ← demo.js, pro-desk.js, pro.js; `mrr:75` ← hq.js, pro-desk.js; `subEnd:76` ← demo.js; `subBadge:77` ← pro-client.js, pro-desk.js; `subForm:78`; `subRead:82`; `subHint:84`; `subS:85` ← pro-client.js; `subSave:88`; `NW:91` ← sheets.js; `slug:92`; `nwOpen:93` ← pro-desk.js, pro.js; `nwRd:94`; `nwGo:97`; `nwScope:99`; `nwPlan:100`; `nwDraw:104` ← sheets.js; `nwMake:123`; `peOpenInv:126` ← pro-desk.js, pro.js

### `elitegk-pwa/js/pro.js` (113 righe, 23 KB)
`PROS:3` ← app.js, sheets.js, views.js; `SCN:4` ← app.js, pro-client.js, pro-desk.js, pro-tools.js, sheets.js; `SCS:5` ← app.js; `KN:6` ← editor.js, pro-client.js, pro-desk.js; `ago:7` ← hq.js, pro-client.js, pro-clinic.js, pro-desk.js; `qp:8` ← app.js; `clrQ:9` ← app.js; `withSt:12` ← demo.js, pro-client.js, sheets.js; `cStats:13`; `needs:18` ← pro-client.js; `proLoad:27` ← editor.js, pro-tools.js, views.js; `zCoach:28`; `vPro:30` ← app.js; `avt:41` ← editor.js, pro-client.js, pro-desk.js; `proSelf:42` ← pro-desk.js; `proAddS:43` ← pro-desk.js; `proAdd:46`; `proGrS:47` ← pro-desk.js; `proGr:48`; `invS:49` ← pro-desk.js; `invMk:54`; `invUrl:55`; `invShow:56` ← pro-desk.js, pro-tools.js; `cp:59`; `invDel:60` ← pro-desk.js; `pmSend:61` ← pro-client.js; `pLink:62` ← pro-client.js; `psub:65`; `pRen:66`; `teamCard:67` ← views.js; `msgS:69` ← app.js; `noteS:71`; `noteSend:76`; `invCheck:80` ← app.js; `invAcc:83`; `pStop:86`; `proAct:89`; `isIOS:93`; `isStand:94`; `u8k:95`; `pushSub:96`; `pushOn:97`; `pushOff:102`; `pushTest:103`; `pushRenew:104` ← app.js; `iosHelp:105`; `ntBox:106` ← sheets.js; `teamBox:108` ← sheets.js

### `elitegk-pwa/js/sheets.js` (302 righe, 125 KB)
`sheet:3` ← index.html, agenda.js, app.js, consent.js, core.js, editor.js, game.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, views.js; `closeS:4` ← agenda.js, app.js, consent.js, core.js, editor.js, game.js, pro-client.js, pro-tools.js, pro.js, views.js; `inf:7` ← [[path]].js, views.js, clinic.js; `sq:9` ← core.js, demo.js, hq.js, pro-tools.js, sanitize.js, market.js; `sleepS:10` ← core.js, views.js; `slH:16`; `slp:17` ← hq.js; `slSave:18`; `jourS:20` ← app.js, core.js, views.js; `jSave:22`; `FOODC:23`; `FOODB:25`; `FOOD:26`; `FB0:27`; `OFFA:28`; `FCI:30`; `fnorm:31`; `XF:32`; `xS:33` ← views.js; `fu:34` ← core.js, views.js, clinic.js; `fKc:35`; `fRow:36`; `xRes:37`; `XFF:46`; `OSRC:47`; `xOff:48`; `xOffR:51`; `xOfSel:53`; `xGr:55`; `xPv:56`; `xDraw:57`; `xAddF:68`; `xSave:72`; `AFSTOP:74`; `AFNUM:75`; `afSt:76`; `afW:77`; `AFI:78`; `afIdx:79`; `AFKEY:80`; `afMatch:81`; `AFSYN:85`; `AFU:86`; `afNorm:87`; `afSeg:88`; `afItem:97`; `AFQW:99`; `afLocal:100`; `afGr:116`; `afFromAI:117`; `AF:123`; `AFEX:124`; `aiS:125` ← views.js; `afMeal:126`; `afTot:127`; `afNote:128`; `afDraw:132`; `AFMIS:148`; `AFREL:153`; `afPl:155`; `afNU:156`; `afOpts:157`; `afPer:165`; `afQK:166`; `afWhy:168`; `afMissBox:169`; `afQDraw:170`; `afQ:178`; `afQG:179`; `afQOk:180`; `afM:184`; `afRun:185`; `afStats:191`; `afSave:193`; `mxBox:197` ← views.js; `wtS:199` ← core.js, views.js; `wSave:200`; `msS:201` ← core.js, views.js; `msSave:203`; `tsS:204` ← core.js, views.js; `tsSave:207`; `lesS:208` ← views.js; `setS:209` ← app.js, pro.js, views.js; `ADM:229` ← _middleware.js, views.js; `avBox:230`; `avT:232`; `wdT:233`; `hbAdd:234`; `dl:235` ← demo.js, hq.js, pro-client.js, views.js; `exp:237` ← [[path]].js, app.js, demo.js, pro-tools.js, auth.js, clinic.js, pushforge.js; `plExp:243`; `plEdit:245`; `tyCur:247` ← core.js; `tyList:248` ← views.js; `obSet:249`; `plSet:251`; `confirmS:252`; `plValid:253`; `plImp:254` ← views.js; `theme:257` ← hq.html, index.html, app.js; `lp:258` ← app.js, core.js, editor.js, hq.js, pro-client.js; `pv2:259`; `spCur:261`; `spU:262`; `spDay:263`; `spList:264`; `glSet:267`; `glBox:269` ← pro-tools.js; `spBox:270` ← editor.js, pro-tools.js; `calFix:280`; `pp:282` ← agenda.js, demo.js, views.js; `pm:283` ← [[path]].js, hq-data.js, hq-study.js, pro-clinic.js; `fi:286` ← game.js; `fstart:287` ← core.js, views.js; `fq:288` ← pro-client.js; `fn:289` ← hq.js, pro.js; `fb:290` ← demo.js, pro-client.js, pro-clinic.js; `rt:291` ← [[path]].js, editor.js, pro-clinic.js, pro-tools.js, links.js; `recS:292`; `fs:293` ← [[path]].js, hq.js, views.js

### `elitegk-pwa/js/views.js` (241 righe, 48 KB)
`ring:3` ← hq.js, pro-client.js; `kb:5`; `sel:6` ← agenda.js, app.js, hq.js, pro-client.js, sheets.js; `selDate:7` ← app.js; `strip:8`; `vWelcome:11` ← app.js; `vToday:17` ← app.js; `ezOn:55` ← sheets.js; `ezSet:56`; `vEasy:57`; `prevLoad:74` ← sheets.js; `nSets:75` ← demo.js, pro-client.js, sheets.js; `cupK:76`; `evX:77`; `wkOn:79`; `wkCur:80`; `wkCyc:81`; `wkReset:84`; `wkBox:85`; `wkAsk:87`; `vWork:89` ← app.js; `infoBox:110`; `vDiet:114` ← app.js; `macBox:125`; `supBox:128`; `RT:129`; `rtS:130` ← core.js; `rtD:131`; `tsu:134` ← core.js; `mvS:135`; `mvSet:140`; `wtChart:141`; `vShop:147` ← app.js; `bars:159` ← pro-client.js; `agr:165` ← agenda.js, pro.js; `statGrid:170`; `goalsBox:180`; `vPath:185` ← app.js; `rd:214` ← agenda.js, app.js, consent.js, core.js, pro-client.js, pro.js, sheets.js; `toast:215` ← index.html, agenda.js, app.js, consent.js, core.js, demo.js, editor.js, game.js, hq-study.js, hq.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js; `buzz:216` ← sheets.js; `th:217` ← [[path]].js, core.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, auth.js, share.html; `tm:218` ← core.js, hq.js, sheets.js, ai.js, fooddb.js, sanitize.js, pro.html; `te:219` ← consent.js, core.js, game.js, hq-data.js, hq-study.js, hq.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, market.js, pro.html, share.html; `ss:220` ← core.js, sheets.js; `sLoad:221` ← sheets.js; `setAlt:222`; `mrDone:223` ← core.js; `rwTake:224` ← core.js; `foStart:225` ← core.js; `foStop:226` ← core.js; `foAdd:227`; `tsp:228`; `spAll:229`; `spReset:230`; `xDel:231` ← sheets.js; `go:232` ← app.js, core.js, hq-study.js, hq.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, pro.html; `jump:233` ← core.js, game.js, pro-client.js, pro-clinic.js; `rpeMin:236`; `rpeBox:237`; `rpeSet:240`

### `elitegk-pwa/lib/pushforge.js` (3 righe, 6 KB)
(nessun simbolo globale)

### `elitegk-pwa/lib/api/ai.js` (100 righe, 15 KB)
`AIT:9`; `CFBIG:12`; `EXT:15`; `ST:20` ← hq.js; `whyErr:21`; `ext:22` ← pushforge.js; `ask:27` ← app.js, consent.js, demo.js, pro-clinic.js, clinic.js; `AIP:31`; `nm:52` ← demo.js, editor.js, pro-client.js, pro-clinic.js, pro-tools.js, sheets.js, views.js; `parse:53` ← pushforge.js; `off:56` ← [[path]].js, app.js, core.js, demo.js, hq.js, pro-client.js, pro-desk.js, pro.js, sheets.js, views.js, clinic.js, fooddb.js, hq.js, links.js, pro.html; `PICKP:65`; `aiFood:71` ← [[path]].js; `foodSearch:97` ← [[path]].js

### `elitegk-pwa/lib/api/appt.js` (138 righe, 8 KB)
`H:12`; `KINDS:13` ← clinic.js; `LIVE:14`; `ready:16` ← [[path]].js, hq.js, clinic.js, db.js, league.js, stats.js; `T:17`; `when:29` ← core.js, hq-study.js; `up:37` ← [[path]].js, agenda.js, core.js, editor.js, hq-study.js, hq.js, pro-client.js, pro-clinic.js, sheets.js, clinic.js; `appt:42` ← [[path]].js, agenda.js, demo.js; `apptCron:111` ← [[path]].js; `apptWipe:134` ← [[path]].js

### `elitegk-pwa/lib/api/auth.js` (20 righe, 3 KB)
`E:2`; `eq:3` ← [[path]].js; `pb:4` ← [[path]].js, demo.js, hq.js, hq.js; `sha:5` ← [[path]].js, clinic.js; `mk:6` ← [[path]].js, core.js, ai.js, clinic.js, hq.js; `CK:8` ← sanitize.js; `sess:9` ← [[path]].js; `sidOf:11` ← [[path]].js; `clearCk:12` ← [[path]].js; `who:13` ← _middleware.js, [[path]].js, agenda.js, hq.js, clinic.js, links.js; `COMMON:15`; `pwBad:16` ← [[path]].js, hq.js; `DUMMY_SALT:19` ← [[path]].js

### `elitegk-pwa/lib/api/clinic.js` (184 righe, 22 KB)
`CVER:12` ← consent.js; `DVER:13` ← [[path]].js, consent.js; `KINDS:17` ← appt.js; `KNAME:18`; `okScope:19`; `has:20` ← pro-clinic.js, views.js; `FMAX:21`; `ROLES:22` ← pro.html; `SECS:23` ← hq.js; `store:25` ← _middleware.js, [[path]].js, http.js; `ready:30` ← [[path]].js, hq.js, appt.js, db.js, league.js, stats.js; `ctables:31`; `lastAct:41`; `consOk:42`; `stOf:43`; `consMap:45` ← [[path]].js; `dpaOk:47` ← consent.js, pro-clinic.js; `forClient:49` ← [[path]].js; `stripHealth:56` ← [[path]].js; `healthGate:58` ← [[path]].js; `sniff:67`; `stripJpeg:71`; `stripPng:76`; `fid:80` ← hq.js; `okD:81`; `fname:82`; `FH:83`; `link:84` ← [[path]].js, hq.html, index.html, agenda.js, consent.js, demo.js, hq.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, market.js, pro.html, share.html; `delFiles:85`; `wipeUser:88` ← [[path]].js; `clinicEarly:92` ← [[path]].js; `shareOf:121`; `fileOut:124`; `clinic:129` ← [[path]].js, index.html, sw.js; `crossFor:175` ← [[path]].js

### `elitegk-pwa/lib/api/days.js` (20 righe, 2 KB)
`DAYK:3`; `dayT:4` ← [[path]].js; `putDays:5` ← [[path]].js; `getDays:11` ← [[path]].js; `migLog:15` ← [[path]].js; `fullState:17` ← [[path]].js; `isoAgo:19` ← [[path]].js

### `elitegk-pwa/lib/api/db.js` (16 righe, 2 KB)
`rl:4` ← [[path]].js, ai.js, appt.js, clinic.js, league.js, stats.js, pro.html; `aud:7` ← [[path]].js, clinic.js, hq.js, league.js, pushforge.js; `ready:8` ← [[path]].js, hq.js, appt.js, clinic.js, league.js, stats.js; `tables:9` ← [[path]].js, hq.js; `code:14` ← [[path]].js, demo.js, editor.js, game.js, pro-tools.js, pro.js, fooddb.js, league.js; `proOf:15` ← [[path]].js, appt.js

### `elitegk-pwa/lib/api/fooddb.js` (66 righe, 7 KB)
`UA:8`; `r1:9` ← sheets.js, appt.js; `T:10`; `cget:11`; `cput:12`; `getJ:13`; `norm:14`; `D30:15`; `usda:17` ← sheets.js; `itn:27`; `STOP:28`; `stem:29`; `CI:30`; `CRAL:32`; `crea:33` ← app.js, hq-study.js, pro-clinic.js, pro-tools.js, sheets.js, ai.js, appt.js, pro.html, share.html; `OI:40`; `tok:41` ← clinic.js; `hit:42` ← game.js, hq.js, pro-desk.js; `offRows:43`; `offLocal:47` ← ai.js; `offSearch:48` ← ai.js; `ciqual:51` ← sheets.js; `candidates:63` ← ai.js; `SRC:65` ← ai.js, pro.html

### `elitegk-pwa/lib/api/hq.js` (69 righe, 7 KB)
`hqReady:8`; `hqTables:9`; `KV:16` ← clinic.js; `ALPHA:18`; `rndFrom:20` ← league.js; `tmpPw:21`; `roles:22` ← [[path]].js, demo.js, hq.js, pro.js, db.js, pro.html; `uname:23`; `hq:24` ← _middleware.js, [[path]].js, hq.html, hq-data.js, hq.js, sheets.js, market.js

### `elitegk-pwa/lib/api/http.js` (5 righe, 0 KB)
`J:2`; `readJson:4` ← [[path]].js

### `elitegk-pwa/lib/api/league.js` (42 righe, 5 KB)
`ALPH:6`; `rndFrom:8` ← hq.js; `MAXG:9`; `ready:10` ← [[path]].js, hq.js, appt.js, clinic.js, db.js, stats.js; `lt:11` ← core.js, hq.js, pro-client.js, pro.html, share.html; `monday:16`; `nickOk:17`; `nameOk:18`; `board:19`; `league:22` ← [[path]].js, demo.js, game.js; `wipeLeague:41` ← [[path]].js

### `elitegk-pwa/lib/api/links.js` (11 righe, 1 KB)
`forPro:4` ← [[path]].js; `mergePlan:5` ← [[path]].js; `AR:6` ← pro.html; `clash:7` ← [[path]].js; `cede:9` ← [[path]].js

### `elitegk-pwa/lib/api/push.js` (10 righe, 1 KB)
`PUSHH:4` ← [[path]].js; `push:5` ← [[path]].js, agenda.js, core.js, demo.js, hq-study.js, pro-client.js, pro.js, appt.js, clinic.js, links.js, pushforge.js, sw.js

### `elitegk-pwa/lib/api/sanitize.js` (55 righe, 6 KB)
`KEY:6` ← [[path]].js, core.js, ai.js, appt.js, clinic.js, days.js, db.js, fooddb.js, hq.js, league.js, stats.js; `cln:7` ← [[path]].js, app.js, core.js, hq.js, pro-clinic.js, pro.js, ai.js, appt.js; `csv:11` ← [[path]].js, hq.js, sheets.js; `SC:12` ← [[path]].js; `SPK:13`; `SUB:14` ← [[path]].js; `INF:16` ← [[path]].js; `INFM:20` ← [[path]].js; `today0:21`; `HB:22` ← [[path]].js; `PRF:23` ← [[path]].js, hq.js; `BKF:30`; `BIAS:31`; `CD:33`; `CN:34`; `CK:35` ← auth.js; `CLIN:36`; `ATH:50`

### `elitegk-pwa/lib/api/stats.js` (68 righe, 3 KB)
`ready:11` ← [[path]].js, hq.js, appt.js, clinic.js, db.js, league.js; `T:12`; `fkey:24`; `bucket:27`; `hash:33` ← [[path]].js, auth.js, clinic.js, hq.js, pushforge.js; `statsFood:39` ← [[path]].js; `statsClean:65` ← [[path]].js

### `elitegk-pwa/lib/hq/market.js` (115 righe, 21 KB)
`S:7`; `MARKET:53` ← hq.js

## Candidati codice morto

Funzioni definite e mai richiamate altrove (verificare: possono essere usate dentro stringhe HTML generate, es. onclick).

