# Grafo del progetto (generato)

> Generato da `elitegk-pwa/scripts/grafo.py`. Non modificare a mano: rilancia lo script dopo ogni modifica.
> Panoramica, regole e flussi sono in `CLAUDE.md` alla radice del repo.

## Pagine e script caricati

- `elitegk-pwa/cookie/index.html` → (nessuno script esterno)
- `elitegk-pwa/hq.html` → `/js/hq-data.js`, `/js/hq-study.js`, `/js/hq.js`
- `elitegk-pwa/index.html` → `/v2/assets/index-D5gxq9lJ.js`, `/js/core.js`, `/js/icons.js`, `/js/game.js`, `/js/views.js`, `/js/sheets.js`, `/js/pro.js`, `/js/editor.js`, `/js/pro-tools.js`, `/js/demo.js`, `/js/pro-desk.js`, `/js/pro-client.js`, `/js/ath-defs.js`, `/js/pro-clinic.js`, `/js/consent.js`, `/js/cal.js`, `/js/agenda.js`, `/js/pilot.js`, `/js/studio.js`, `/v2/zeno2.js`, `/v2/bff.js`, `/js/app.js`
- `elitegk-pwa/offline/index.html` → (nessuno script esterno)
- `elitegk-pwa/privacy/index.html` → (nessuno script esterno)
- `elitegk-pwa/pro.html` → (nessuno script esterno)
- `elitegk-pwa/share.html` → `/js/ath-defs.js`
- `elitegk-pwa/termini/index.html` → (nessuno script esterno)
- `elitegk-pwa/v1/index.html` → `/js/core.js`, `/js/icons.js`, `/js/game.js`, `/js/views.js`, `/js/sheets.js`, `/js/pro.js`, `/js/editor.js`, `/js/pro-tools.js`, `/js/demo.js`, `/js/pro-desk.js`, `/js/pro-client.js`, `/js/ath-defs.js`, `/js/pro-clinic.js`, `/js/consent.js`, `/js/cal.js`, `/js/agenda.js`, `/js/pilot.js`, `/js/studio.js`, `/js/app.js`

Service worker: cache `None` con 0 file. Workflow GitHub: `codeql.yml`, `off-it.yml`, `test.yml`

## Endpoint API (`/api/<nome>`)

`login`: sì = richiede sessione (dopo `who()` in `[[path]].js`). `dove` = file:riga che lo gestisce.

| endpoint | metodi | login | dove | chiamato da |
|---|---|---|---|---|
| `account/delete` | POST | sì | elitegk-pwa/functions/api/[[path]].js:126 | elitegk-pwa/js/app.js |
| `account/logout-all` | POST | sì | elitegk-pwa/functions/api/[[path]].js:125 | elitegk-pwa/js/app.js |
| `account/password` | POST | sì | elitegk-pwa/functions/api/[[path]].js:119 | elitegk-pwa/js/app.js |
| `ai/food` | POST | sì | elitegk-pwa/functions/api/[[path]].js:150 | elitegk-pwa/js/sheets.js |
| `ai/meals` | POST | sì | elitegk-pwa/functions/api/[[path]].js:144 | elitegk-pwa/js/editor.js |
| `appt/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:140 | - |
| `appt/act` | POST | sì | elitegk-pwa/lib/api/appt.js:95 | elitegk-pwa/js/agenda.js, elitegk-pwa/js/studio.js |
| `appt/list` | GET | sì | elitegk-pwa/lib/api/appt.js:48 | elitegk-pwa/js/agenda.js |
| `appt/save` | POST | sì | elitegk-pwa/lib/api/appt.js:56 | elitegk-pwa/js/agenda.js, elitegk-pwa/js/studio.js |
| `consent` | GET,POST | sì | elitegk-pwa/lib/api/clinic.js:177<br>elitegk-pwa/lib/api/clinic.js:179<br>elitegk-pwa/lib/api/clinic.js:180 | elitegk-pwa/js/consent.js, elitegk-pwa/js/sheets.js |
| `cron` | - | no | elitegk-pwa/functions/api/[[path]].js:47 | elitegk-pwa/cron-worker/worker.js |
| `err` | POST | no | elitegk-pwa/functions/api/[[path]].js:102 | elitegk-pwa/js/core.js |
| `fb` | POST | sì | elitegk-pwa/functions/api/[[path]].js:138 | elitegk-pwa/js/pilot.js |
| `food/search` | GET | sì | elitegk-pwa/functions/api/[[path]].js:141 | elitegk-pwa/js/sheets.js |
| `hq` | GET | sì | elitegk-pwa/functions/api/[[path]].js:108<br>elitegk-pwa/lib/api/hq.js:29 | elitegk-pwa/js/hq.js |
| `hq/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:108 | - |
| `hq/iv` | POST | sì | elitegk-pwa/lib/api/hq.js:44 | elitegk-pwa/js/hq.js |
| `hq/iv/del` | POST | sì | elitegk-pwa/lib/api/hq.js:47 | elitegk-pwa/js/hq.js |
| `hq/kv` | POST | sì | elitegk-pwa/lib/api/hq.js:42 | elitegk-pwa/js/hq.js |
| `hq/market` | GET | sì | elitegk-pwa/lib/api/hq.js:41 | elitegk-pwa/js/hq.js |
| `hq/pro/create` | POST | sì | elitegk-pwa/lib/api/hq.js:50 | elitegk-pwa/js/hq.js |
| `hq/pro/off` | POST | sì | elitegk-pwa/lib/api/hq.js:60 | elitegk-pwa/js/hq.js |
| `hq/pro/reset` | POST | sì | elitegk-pwa/lib/api/hq.js:66 | elitegk-pwa/js/hq.js |
| `hq/pro/set` | POST | sì | elitegk-pwa/lib/api/hq.js:56 | elitegk-pwa/js/hq.js |
| `hq/wl/del` | POST | sì | elitegk-pwa/lib/api/hq.js:48 | elitegk-pwa/js/hq.js |
| `invite` | GET | no | elitegk-pwa/functions/api/[[path]].js:79 | elitegk-pwa/js/app.js, elitegk-pwa/js/pro.js |
| `invite/accept` | POST | sì | elitegk-pwa/functions/api/[[path]].js:160 | elitegk-pwa/js/pro.js |
| `league` | GET | sì | elitegk-pwa/lib/api/league.js:23 | elitegk-pwa/js/game.js |
| `league/*` | - | ? | elitegk-pwa/lib/api/league.js:22 | - |
| `league/join` | - | sì | elitegk-pwa/lib/api/league.js:32 | elitegk-pwa/js/game.js |
| `league/leave` | - | sì | elitegk-pwa/lib/api/league.js:38 | elitegk-pwa/js/game.js |
| `league/new` | - | sì | elitegk-pwa/lib/api/league.js:26 | elitegk-pwa/js/game.js |
| `link/stop` | POST | sì | elitegk-pwa/functions/api/[[path]].js:177 | elitegk-pwa/js/pro.js |
| `login` | POST | no | elitegk-pwa/functions/api/[[path]].js:60<br>elitegk-pwa/functions/api/[[path]].js:61 | elitegk-pwa/js/hq.js |
| `logout` | POST | sì | elitegk-pwa/functions/api/[[path]].js:236 | elitegk-pwa/js/app.js |
| `me` | - | sì | elitegk-pwa/functions/api/[[path]].js:115 | elitegk-pwa/js/app.js, elitegk-pwa/js/hq.js, elitegk-pwa/js/pro.js |
| `note` | POST | sì | elitegk-pwa/functions/api/[[path]].js:173 | elitegk-pwa/js/consent.js, elitegk-pwa/js/pro.js |
| `notes` | GET | sì | elitegk-pwa/functions/api/[[path]].js:172 | elitegk-pwa/js/pro.js, elitegk-pwa/js/sheets.js |
| `pro` | GET | sì | elitegk-pwa/functions/api/[[path]].js:182<br>elitegk-pwa/functions/api/[[path]].js:183 | elitegk-pwa/js/pro.js |
| `pro/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:182 | - |
| `pro/activate` | POST | sì | elitegk-pwa/functions/api/[[path]].js:179 | elitegk-pwa/js/pro.js |
| `pro/add` | POST | sì | elitegk-pwa/functions/api/[[path]].js:198 | elitegk-pwa/js/pro.js |
| `pro/consent*` | - | ? | elitegk-pwa/lib/api/clinic.js:177 | - |
| `pro/consent/ask` | POST | sì | elitegk-pwa/lib/api/clinic.js:194 | elitegk-pwa/js/pro-clinic.js |
| `pro/dpa` | POST | sì | elitegk-pwa/lib/api/clinic.js:177<br>elitegk-pwa/lib/api/clinic.js:192 | elitegk-pwa/js/consent.js |
| `pro/file` | GET | sì | elitegk-pwa/lib/api/clinic.js:209 | elitegk-pwa/js/pro-clinic.js |
| `pro/file*` | - | ? | elitegk-pwa/lib/api/clinic.js:177 | - |
| `pro/file/del` | POST | sì | elitegk-pwa/lib/api/clinic.js:210 | elitegk-pwa/js/pro-clinic.js |
| `pro/file/up` | PUT | no | elitegk-pwa/functions/api/[[path]].js:40<br>elitegk-pwa/lib/api/clinic.js:104 | elitegk-pwa/js/pro-clinic.js |
| `pro/files` | GET | sì | elitegk-pwa/lib/api/clinic.js:204 | elitegk-pwa/js/pro-clinic.js |
| `pro/grant` | POST | sì | elitegk-pwa/functions/api/[[path]].js:193 | elitegk-pwa/js/pro.js |
| `pro/health/del` | POST | sì | elitegk-pwa/lib/api/clinic.js:177<br>elitegk-pwa/lib/api/clinic.js:199 | elitegk-pwa/js/pro-clinic.js |
| `pro/ind/seen` | POST | sì | elitegk-pwa/lib/api/clinic.js:177<br>elitegk-pwa/lib/api/clinic.js:208 | elitegk-pwa/js/pro-clinic.js |
| `pro/info` | POST | sì | elitegk-pwa/functions/api/[[path]].js:219 | elitegk-pwa/js/pro-client.js |
| `pro/invite` | POST | sì | elitegk-pwa/functions/api/[[path]].js:189 | elitegk-pwa/js/pro-tools.js, elitegk-pwa/js/pro.js |
| `pro/invite/data` | POST | sì | elitegk-pwa/functions/api/[[path]].js:191 | elitegk-pwa/js/editor.js |
| `pro/invite/del` | POST | sì | elitegk-pwa/functions/api/[[path]].js:192 | elitegk-pwa/js/pro.js |
| `pro/link` | POST | sì | elitegk-pwa/functions/api/[[path]].js:220 | elitegk-pwa/js/pro.js |
| `pro/msg` | POST | sì | elitegk-pwa/functions/api/[[path]].js:204 | elitegk-pwa/js/pro.js |
| `pro/notes` | GET | sì | elitegk-pwa/functions/api/[[path]].js:203 | elitegk-pwa/js/pro-client.js |
| `pro/plan` | POST | sì | elitegk-pwa/functions/api/[[path]].js:206 | elitegk-pwa/js/editor.js |
| `pro/profile` | POST | sì | elitegk-pwa/functions/api/[[path]].js:216 | elitegk-pwa/js/editor.js |
| `pro/self` | POST | sì | elitegk-pwa/functions/api/[[path]].js:197 | elitegk-pwa/js/pro.js |
| `pro/share` | POST | sì | elitegk-pwa/lib/api/clinic.js:211 | elitegk-pwa/js/pro-clinic.js |
| `pro/share*` | - | ? | elitegk-pwa/lib/api/clinic.js:177 | - |
| `pro/share/del` | POST | sì | elitegk-pwa/lib/api/clinic.js:220 | elitegk-pwa/js/pro-clinic.js |
| `pro/sub` | POST | sì | elitegk-pwa/functions/api/[[path]].js:217 | elitegk-pwa/js/pro-tools.js |
| `profile` | PUT | sì | elitegk-pwa/functions/api/[[path]].js:235 | elitegk-pwa/js/core.js, elitegk-pwa/js/sheets.js |
| `push/key` | - | sì | elitegk-pwa/functions/api/[[path]].js:134 | elitegk-pwa/js/pro.js |
| `push/sub` | POST | sì | elitegk-pwa/functions/api/[[path]].js:135 | elitegk-pwa/js/pro.js |
| `push/test` | POST | sì | elitegk-pwa/functions/api/[[path]].js:158 | elitegk-pwa/js/pro.js |
| `push/unsub` | POST | sì | elitegk-pwa/functions/api/[[path]].js:136 | elitegk-pwa/js/pro.js |
| `register` | POST | no | elitegk-pwa/functions/api/[[path]].js:60<br>elitegk-pwa/functions/api/[[path]].js:80 | - |
| `share` | GET | no | elitegk-pwa/functions/api/[[path]].js:40<br>elitegk-pwa/lib/api/clinic.js:119 | elitegk-pwa/share.html |
| `share/answer` | POST | sì | elitegk-pwa/lib/api/clinic.js:177<br>elitegk-pwa/lib/api/clinic.js:186 | elitegk-pwa/js/consent.js |
| `share/file` | GET | no | elitegk-pwa/functions/api/[[path]].js:40<br>elitegk-pwa/lib/api/clinic.js:124 | elitegk-pwa/share.html |
| `share/ind` | POST | no | elitegk-pwa/functions/api/[[path]].js:104 | elitegk-pwa/share.html |
| `share/open` | POST | no | elitegk-pwa/functions/api/[[path]].js:103 | elitegk-pwa/share.html |
| `state` | PUT | sì | elitegk-pwa/functions/api/[[path]].js:225<br>elitegk-pwa/functions/api/[[path]].js:41<br>elitegk-pwa/functions/api/[[path]].js:44 | elitegk-pwa/js/core.js |
| `stats/food` | POST | sì | elitegk-pwa/functions/api/[[path]].js:137 | elitegk-pwa/js/sheets.js |
| `studio` | GET | sì | elitegk-pwa/functions/api/[[path]].js:139<br>elitegk-pwa/lib/api/studio.js:48 | elitegk-pwa/js/studio.js |
| `studio/*` | - | ? | elitegk-pwa/functions/api/[[path]].js:139 | - |
| `studio/agenda` | GET | sì | elitegk-pwa/lib/api/studio.js:87 | elitegk-pwa/js/studio.js |
| `studio/color` | POST | sì | elitegk-pwa/lib/api/studio.js:118 | elitegk-pwa/js/studio.js |
| `studio/create` | POST | sì | elitegk-pwa/lib/api/studio.js:55 | elitegk-pwa/js/studio.js |
| `studio/del` | POST | sì | elitegk-pwa/lib/api/studio.js:136 | elitegk-pwa/js/studio.js |
| `studio/inv/del` | POST | sì | elitegk-pwa/lib/api/studio.js:105 | elitegk-pwa/js/studio.js |
| `studio/invite` | POST | sì | elitegk-pwa/lib/api/studio.js:98 | elitegk-pwa/js/studio.js |
| `studio/join` | POST | sì | elitegk-pwa/lib/api/studio.js:67 | elitegk-pwa/js/studio.js |
| `studio/leave` | POST | sì | elitegk-pwa/lib/api/studio.js:81 | elitegk-pwa/js/studio.js |
| `studio/name` | POST | sì | elitegk-pwa/lib/api/studio.js:130 | elitegk-pwa/js/studio.js |
| `studio/remove` | POST | sì | elitegk-pwa/lib/api/studio.js:123 | elitegk-pwa/js/studio.js |
| `studio/role` | POST | sì | elitegk-pwa/lib/api/studio.js:109 | elitegk-pwa/js/studio.js |
| `waitlist` | GET,POST | sì | elitegk-pwa/functions/api/[[path]].js:109<br>elitegk-pwa/functions/api/[[path]].js:91 | elitegk-pwa/js/hq.js, elitegk-pwa/js/sheets.js, elitegk-pwa/pro.html |

## Tabelle D1

| tabella | creata in | usata da |
|---|---|---|
| `appt` | elitegk-pwa/lib/api/appt.js:22<br>elitegk-pwa/schema.sql:23 | elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/studio.js |
| `audit` | elitegk-pwa/lib/api/db.js:7 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js |
| `consent_log` | elitegk-pwa/lib/api/clinic.js:40 | elitegk-pwa/lib/api/clinic.js |
| `days` | elitegk-pwa/lib/api/days.js:4<br>elitegk-pwa/schema.sql:12 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/days.js |
| `errlog` | elitegk-pwa/lib/api/pilot.js:14 | elitegk-pwa/lib/api/pilot.js |
| `fb` | elitegk-pwa/lib/api/pilot.js:12 | elitegk-pwa/lib/api/pilot.js |
| `fdbc` | elitegk-pwa/lib/api/fooddb.js:10<br>elitegk-pwa/schema.sql:15 | elitegk-pwa/lib/api/fooddb.js |
| `files` | elitegk-pwa/lib/api/clinic.js:42 | elitegk-pwa/lib/api/clinic.js |
| `hq_iv` | elitegk-pwa/lib/api/hq.js:13<br>elitegk-pwa/schema.sql:11 | elitegk-pwa/lib/api/hq.js |
| `hq_kv` | elitegk-pwa/lib/api/hq.js:12<br>elitegk-pwa/schema.sql:10 | elitegk-pwa/lib/api/hq.js |
| `invites` | elitegk-pwa/lib/api/db.js:11<br>elitegk-pwa/schema.sql:6 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js |
| `lg` | elitegk-pwa/lib/api/league.js:12 | elitegk-pwa/lib/api/league.js |
| `lg_m` | elitegk-pwa/lib/api/league.js:13 | elitegk-pwa/lib/api/league.js |
| `links` | elitegk-pwa/lib/api/db.js:10<br>elitegk-pwa/schema.sql:5 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/links.js, elitegk-pwa/lib/api/studio.js |
| `login_fail` | elitegk-pwa/functions/api/[[path]].js:62 | elitegk-pwa/functions/api/[[path]].js |
| `notes` | elitegk-pwa/lib/api/db.js:12<br>elitegk-pwa/schema.sql:7 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/hq.js |
| `pros` | elitegk-pwa/lib/api/db.js:9<br>elitegk-pwa/schema.sql:4 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/links.js, elitegk-pwa/lib/api/pilot.js, elitegk-pwa/lib/api/studio.js |
| `push_subs` | elitegk-pwa/lib/api/db.js:13<br>elitegk-pwa/schema.sql:8 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/push.js |
| `rem_sent` | elitegk-pwa/functions/api/[[path]].js:48 | elitegk-pwa/functions/api/[[path]].js |
| `rl` | elitegk-pwa/lib/api/db.js:4 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/db.js |
| `sessions` | elitegk-pwa/schema.sql:2 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/auth.js, elitegk-pwa/lib/api/hq.js |
| `share_fail` | elitegk-pwa/lib/api/clinic.js:47 | elitegk-pwa/lib/api/clinic.js |
| `share_ind` | elitegk-pwa/lib/api/clinic.js:45 | elitegk-pwa/lib/api/clinic.js |
| `share_log` | elitegk-pwa/lib/api/clinic.js:44 | elitegk-pwa/lib/api/clinic.js |
| `share_view` | elitegk-pwa/lib/api/clinic.js:46 | elitegk-pwa/lib/api/clinic.js |
| `shares` | elitegk-pwa/lib/api/clinic.js:43 | elitegk-pwa/lib/api/clinic.js |
| `st_food` | elitegk-pwa/lib/api/stats.js:16<br>elitegk-pwa/schema.sql:19 | elitegk-pwa/lib/api/stats.js |
| `st_miss` | elitegk-pwa/lib/api/stats.js:18<br>elitegk-pwa/schema.sql:21 | elitegk-pwa/lib/api/stats.js |
| `st_por` | elitegk-pwa/lib/api/stats.js:15<br>elitegk-pwa/schema.sql:18 | elitegk-pwa/lib/api/stats.js |
| `st_seen` | elitegk-pwa/lib/api/stats.js:17<br>elitegk-pwa/schema.sql:20 | elitegk-pwa/lib/api/stats.js |
| `state` | elitegk-pwa/schema.sql:3 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/days.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/league.js |
| `studio` | elitegk-pwa/lib/api/studio.js:17 | elitegk-pwa/lib/api/studio.js |
| `studio_inv` | elitegk-pwa/lib/api/studio.js:19 | elitegk-pwa/lib/api/studio.js |
| `studio_m` | elitegk-pwa/lib/api/studio.js:18 | elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/studio.js |
| `users` | elitegk-pwa/schema.sql:1 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/auth.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/pilot.js, elitegk-pwa/lib/api/studio.js |
| `waitlist` | elitegk-pwa/functions/api/[[path]].js:97<br>elitegk-pwa/lib/api/hq.js:14 | elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/hq.js |

## Secret e variabili d'ambiente (`env.X`)

Valori solo nei secret di Cloudflare, mai nel repo.

- `ADMIN_PASSWORD` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/tests/api.test.mjs, elitegk-pwa/tests/middleware.test.mjs
- `ADMIN_USER` — elitegk-pwa/functions/_middleware.js, elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/tests/api.test.mjs, elitegk-pwa/tests/middleware.test.mjs
- `AI` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/ai.js
- `APP_HOST` — elitegk-pwa/functions/api/[[path]].js
- `APP_URL` — elitegk-pwa/cron-worker/worker.js
- `CRON_KEY` — elitegk-pwa/cron-worker/worker.js, elitegk-pwa/functions/api/[[path]].js
- `DB` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/appt.js, elitegk-pwa/lib/api/auth.js, elitegk-pwa/lib/api/clinic.js, elitegk-pwa/lib/api/days.js, elitegk-pwa/lib/api/db.js, elitegk-pwa/lib/api/fooddb.js, elitegk-pwa/lib/api/hq.js, elitegk-pwa/lib/api/league.js, elitegk-pwa/lib/api/links.js, elitegk-pwa/lib/api/pilot.js, elitegk-pwa/lib/api/push.js, elitegk-pwa/lib/api/stats.js, elitegk-pwa/lib/api/studio.js, elitegk-pwa/tests/api.test.mjs, elitegk-pwa/tests/helpers.mjs, elitegk-pwa/tests/security.test.mjs
- `FILES` — elitegk-pwa/lib/api/clinic.js
- `FILES_KV` — elitegk-pwa/lib/api/clinic.js
- `GEMINI_API_KEY` — elitegk-pwa/functions/api/[[path]].js
- `MINORS` — elitegk-pwa/functions/api/[[path]].js
- `PRO_CODE` — elitegk-pwa/functions/api/[[path]].js
- `PUSH_CONTACT` — elitegk-pwa/lib/api/push.js
- `PW_PEPPER` — elitegk-pwa/lib/api/auth.js
- `REGISTRATION` — elitegk-pwa/functions/api/[[path]].js
- `SITE_HOST` — elitegk-pwa/functions/_middleware.js
- `TEST_LOG` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/tests/helpers.mjs
- `USDA_API_KEY` — elitegk-pwa/lib/api/fooddb.js
- `VAPID_PRIVATE_KEY` — elitegk-pwa/functions/api/[[path]].js, elitegk-pwa/lib/api/push.js

## Servizi esterni contattati

- `anifeurowellness.it` — elitegk-pwa/lib/hq/market.js
- `api.groq.com` — elitegk-pwa/lib/api/ai.js
- `api.mistral.ai` — elitegk-pwa/lib/api/ai.js
- `api.nal.usda.gov` — elitegk-pwa/lib/api/fooddb.js
- `app.test` — elitegk-pwa/tests/middleware.test.mjs, elitegk-pwa/tests/security.test.mjs
- `brocardi.it` — elitegk-pwa/lib/hq/market.js
- `centrofiscale.com` — elitegk-pwa/lib/hq/market.js
- `ciqual.anses.fr` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `coachway.io` — elitegk-pwa/lib/hq/market.js
- `elitegk-pwa.pages.dev` — elitegk-pwa/cron-worker/worker.js, elitegk-pwa/index.html, elitegk-pwa/lib/api/fooddb.js, elitegk-pwa/pro.html, elitegk-pwa/tests/seo.test.mjs
- `eur-lex.europa.eu` — elitegk-pwa/lib/hq/market.js
- `everfit.io` — elitegk-pwa/lib/hq/market.js
- `evil.example` — elitegk-pwa/tests/api.test.mjs, elitegk-pwa/tests/security.test.mjs
- `fdc.nal.usda.gov` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `food-nutrition.canada.ca` — elitegk-pwa/js/sheets.js
- `generativelanguage.googleapis.com` — elitegk-pwa/lib/api/ai.js
- `ginofit.example` — elitegk-pwa/tests/seo.test.mjs
- `github.com` — elitegk-pwa/lib/pushforge.js
- `lespresso.it` — elitegk-pwa/lib/hq/market.js
- `lucide.dev` — elitegk-pwa/js/icons.js
- `meet.example.com` — elitegk-pwa/js/agenda.js
- `meet.google.com` — elitegk-pwa/js/agenda.js
- `pmc.ncbi.nlm.nih.gov` — elitegk-pwa/js/core.js
- `prova-v2.elitegk-pwa.pages.dev` — elitegk-pwa/tests/seo.test.mjs
- `pubmed.ncbi.nlm.nih.gov` — elitegk-pwa/js/core.js
- `schema.org` — elitegk-pwa/index.html, elitegk-pwa/pro.html, elitegk-pwa/tests/seo.test.mjs
- `truecoach.co` — elitegk-pwa/lib/hq/market.js
- `wa.me` — elitegk-pwa/js/pro-clinic.js, elitegk-pwa/js/pro.js, elitegk-pwa/pro.html
- `wbox.it` — elitegk-pwa/lib/hq/market.js
- `world.openfoodfacts.org` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `www.agi.it` — elitegk-pwa/lib/hq/market.js
- `www.alimentinutrizione.it` — elitegk-pwa/js/sheets.js, elitegk-pwa/lib/api/fooddb.js
- `www.capterra.ca` — elitegk-pwa/lib/hq/market.js
- `www.capterra.it` — elitegk-pwa/lib/hq/market.js
- `www.cronoshare.it` — elitegk-pwa/lib/hq/market.js
- `www.europeactive.eu` — elitegk-pwa/lib/hq/market.js
- `www.fitbudd.com` — elitegk-pwa/lib/hq/market.js
- `www.fnob.it` — elitegk-pwa/lib/hq/market.js
- `www.garanteprivacy.it` — elitegk-pwa/cookie/index.html, elitegk-pwa/privacy/index.html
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
- `stc` — elitegk-pwa/js/app.js, elitegk-pwa/js/studio.js
- `tut` — elitegk-pwa/js/pilot.js
- `zf` — elitegk-pwa/js/app.js, elitegk-pwa/js/core.js
- `zfcpv` — elitegk-pwa/js/pro-clinic.js
- `zfp` — elitegk-pwa/js/app.js, elitegk-pwa/js/core.js, elitegk-pwa/js/sheets.js
- `zfprd` — elitegk-pwa/js/core.js, elitegk-pwa/js/sheets.js
- `zfpush` — elitegk-pwa/js/pro.js
- `zfsyn` — elitegk-pwa/js/core.js
- `zw` — elitegk-pwa/js/core.js

## File JS: simboli globali

Formato: `nome:riga` (← file che lo usano). Le funzioni senza freccia sono usate solo nel loro file.

### `elitegk-pwa/sw.js` (81 righe, 7 KB)
`PC:14` ← pro.html; `FIXED_DIR:15`; `NET_ONLY:16` ← sw.test.mjs; `timeout:26` ← ai.js; `shell:28` ← hq.js; `PLACE:29`; `trim:30`

### `elitegk-pwa/cron-worker/worker.js` (26 righe, 0 KB)
`run:16` ← core.js, icons.js, sw_build.mjs, sw.js, api.test.mjs, d1.mjs, food.test.mjs

### `elitegk-pwa/functions/_middleware.js` (29 righe, 2 KB)
`HIDE:3`; `PRIV:5`; `ADM:7` ← sheets.js, views.js; `HOST:10`; `NOIDX:11`; `NF:12`; `onRequest:13` ← [[path]].js, e2e_server.mjs, helpers.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs

### `elitegk-pwa/functions/api/[[path]].js` (240 righe, 36 KB)
`PREV:31` ← api.test.mjs; `onRequest:32` ← _middleware.js, e2e_server.mjs, helpers.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs

### `elitegk-pwa/js/agenda.js` (89 righe, 14 KB)
`AG:6` ← app.js, pro-desk.js, pro.html; `AGK:7` ← cal.js, studio.js; `AGS:8`; `AGLIVE:9`; `agLoad:10` ← app.js; `agNeed:11`; `agD:12`; `agDay:13` ← cal.js; `agWhen:14`; `agNm:15`; `agCl:16`; `agPl:17`; `agBd:18`; `apNext:21`; `apCard:22` ← views.js; `apAll:29` ← app.js; `apList:31`; `apNo:34`; `apAct:35`; `apIcs:37`; `agCfg:46`; `agBox:51` ← pro-desk.js, pro.js; `agCx:55` ← pro-client.js; `agClose:57`; `agEd:58` ← pro-clinic.js; `agSave:72`; `agDel:76`; `agDapi:79` ← demo.js

### `elitegk-pwa/js/app.js` (72 righe, 18 KB)
`TABS:3`; `modeSw:4`; `nav:6` ← index.html, index.html, hq.js, pilot.js, pro-tools.js, views.js, index.html, pro.html, index.html, index.html; `draw:7` ← index.html, core.js, editor.js, game.js, hq-data.js, pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `lastDay:9`; `ERRT:15`; `errTxt:16`; `api0:17` ← agenda.js, core.js, pilot.js, pro-clinic.js, sheets.js, studio.js; `DONEW:20`; `OKI:21`; `LB:22` ← pro.html; `bWord:23`; `bRest:26`; `api:27` ← worker.js, _middleware.js, [[path]].js, agenda.js, cal.js, consent.js, core.js, demo.js, editor.js, game.js, hq.js, pilot.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, studio.js, ai.js, fooddb.js, market.js, pro.html, share.html, sw.js, api.test.mjs, e2e_server.mjs, food.test.mjs, helpers.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs, sw.test.mjs; `start:34` ← [[path]].js, core.js, demo.js, hq-study.js, hq.js, pilot.js, pro-desk.js, pro-tools.js, sheets.js, sanitize.js, pro.html, share.html, api.test.mjs; `boot:35` ← hq.js; `afterLogin:40`; `PAL:41` ← pro.js; `IVI:43`; `authUI:44`; `doAuth:45`; `out:46` ← [[path]].js, hq-study.js, hq.js, pro-client.js, pro-clinic.js, pro-tools.js, sheets.js, ai.js, clinic.js, days.js, fooddb.js, league.js, links.js, pro.html, d1.mjs, sw.test.mjs; `pwS:48` ← sheets.js; `pwSave:49`; `outAll:50` ← sheets.js; `delS:51` ← sheets.js, legal.test.mjs; `delDo:52`; `PREVIEW:55`; `prevUI:56`; `AGE:62` ← legal.test.mjs; `ageUI:63`; `ageDraw:69`; `ageErr:70`; `ageBody:71`

### `elitegk-pwa/js/ath-defs.js` (6 righe, 1 KB)
`ATT:2`; `ATZ:3` ← pro-clinic.js, share.html; `ATP:4` ← pro-clinic.js, share.html; `ATS:5` ← hq-study.js, pro-clinic.js, share.html

### `elitegk-pwa/js/cal.js` (102 righe, 14 KB)
`CALP:11` ← agenda.js, studio.js; `calCol:12` ← agenda.js, studio.js; `CALH:13`; `CALS:14` ← agenda.js, studio.js; `calReg:15`; `calInline:16` ← agenda.js, studio.js; `calOpen:17` ← agenda.js, studio.js; `calDraw:18` ← agenda.js; `calBack:20` ← agenda.js, studio.js; `calGo:21`; `calSet:22`; `calHide:23`; `calScroll:24`; `calLanes:26`; `calJ:28`; `calHTML:29`; `CALD:49`; `calSnap:50`; `calHM:51`; `calGhost:66`; `calGhostOff:67`; `calMove:68`; `calQClose:74` ← agenda.js; `calPlace:75`; `calAsk:77`; `calQuick:79`; `calQCl:92`; `calQData:93`; `calQSave:94`; `calQMore:99`

### `elitegk-pwa/js/consent.js` (58 righe, 11 KB)
`CONS:5`; `KNM:6`; `KT:7` ← pro-clinic.js; `SECN:8`; `ROLN:9`; `infoTxt:10` ← pro-clinic.js; `DPA_TXT:19` ← pro-clinic.js; `dpaOk:22` ← pro-clinic.js, clinic.js; `consSync:25` ← app.js, pro.js; `consLoad:26`; `consPend:27` ← app.js; `consCard:29` ← views.js; `consSheet:33` ← app.js; `consSet:35`; `shareSheet:38` ← app.js; `shareAns:43`; `consBox:45` ← pro.js; `copyReq:49`; `infoX:53`

### `elitegk-pwa/js/core.js` (688 righe, 107 KB)
`DEMO:8` ← app.js, demo.js, editor.js, game.js, pilot.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, studio.js; `LST:9` ← app.js, pro.js, sheets.js; `$:12`; `KEY:14` ← [[path]].js, appt.js, clinic.js, days.js, db.js, fooddb.js, hq.js, league.js, pilot.js, sanitize.js, stats.js, studio.js, security.test.mjs; `cln:15` ← [[path]].js, app.js, hq.js, pro-clinic.js, pro.js, ai.js, appt.js, pilot.js, sanitize.js, studio.js; `okCode:18` ← app.js, pro.js; `esc:19` ← agenda.js, app.js, cal.js, consent.js, editor.js, game.js, hq.js, pilot.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js, pro.html; `GD:20` ← editor.js, pro-client.js, pro-desk.js, sheets.js, views.js; `MN:21` ← cal.js, pro-client.js, pro-desk.js, sheets.js, views.js; `ORD:22` ← views.js; `pad:23` ← agenda.js, demo.js, editor.js, pilot.js, pro-clinic.js, studio.js, views.js, share.html; `iso:24` ← agenda.js, app.js, cal.js, consent.js, demo.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js; `pd:25` ← cal.js, consent.js, demo.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `addD:26` ← agenda.js, cal.js, demo.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js; `today:27` ← agenda.js, app.js, cal.js, consent.js, demo.js, game.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js; `mon:28` ← cal.js, game.js, pro-clinic.js, sheets.js, views.js; `dd:29` ← cal.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js; `nowH:30` ← views.js; `hm:31` ← views.js, appt.js; `tH:32` ← pro-client.js; `cap:33` ← icons.js, pro.js, views.js; `n1:34` ← hq-data.js, pro-client.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, views.js; `fmtK:35` ← pro-client.js, sheets.js, views.js; `clone:36` ← agenda.js, demo.js, editor.js, pro-tools.js, pro.js, sheets.js; `IC:37` ← app.js, hq.js, views.js; `X:50`; `OL:51`; `P:52`; `GK:53` ← demo.js, hq-study.js, views.js; `BASE:131` ← demo.js, editor.js, pro-tools.js; `SQ:136` ← hq.js; `FIT:156`; `RIP:182`; `TPL:199` ← editor.js, pro-tools.js, sheets.js; `TYS:201` ← editor.js, sheets.js; `PL:202` ← demo.js, pro-client.js, pro-tools.js, pro.js, sheets.js, views.js; `hasPlan:203` ← app.js, pro-client.js, pro-tools.js, pro.js, views.js; `KL:206` ← editor.js, sheets.js, views.js; `kc:207` ← demo.js, pro-client.js, sheets.js, views.js, fooddb.js; `REST:208`; `SPORTS:209` ← sheets.js; `PFD:210`; `pfN:211` ← demo.js, editor.js, pro-tools.js, sheets.js, views.js; `glN:215` ← sheets.js; `spOf:216` ← sheets.js, views.js; `DAY:217` ← sheets.js, views.js; `avOf:220` ← sheets.js; `cdist:221`; `spread:222`; `VIRT:224` ← sheets.js; `build:226` ← app.js, editor.js, pro.js, sheets.js, views.js, sw_build.mjs, sw.js; `WDC:265`; `wkKey:266` ← views.js; `wkEv:267`; `dayOf:270`; `dayOf0:274`; `omsW:277` ← views.js; `glDay:280`; `glSid:282`; `ses:284` ← pro-client.js, pro-tools.js, sheets.js, views.js; `exOf:288` ← demo.js, game.js, pro-client.js, pro-tools.js, sheets.js, views.js; `condBlocks:290` ← views.js; `ttoS:291` ← views.js; `bcT:292` ← views.js; `eaS:293` ← views.js; `isPre:294`; `pweek:295` ← views.js; `MI:298` ← pro.html, food.test.mjs; `NOWT:299`; `sessT:302` ← pro-tools.js; `ttH:306`; `sessHM:307` ← views.js; `MLI:311`; `mlConv:312`; `mlNorm:318` ← editor.js; `hasML:319` ← pro-tools.js; `mlOn:320`; `mlTime:323`; `sesDur:324`; `mlPick:326`; `slots:331` ← demo.js, pro-client.js, pro-tools.js, sheets.js, views.js; `MACK:336` ← views.js; `macT:337` ← views.js; `macSum:339` ← views.js; `supOf:343` ← pro-tools.js, views.js; `rtOf:344` ← pro-tools.js; `hasIng:345` ← views.js; `cycDate:346`; `FD:348`; `agg:350` ← views.js; `PK:352`; `PKNO:358`; `pkOf:359`; `pkTxt:360` ← views.js; `fqty:361` ← views.js; `ZC:366`; `zeno:367` ← index.html, app.js, editor.js, game.js, pilot.js, pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js; `znMsg:400`; `znCard:407` ← views.js; `pSc:409` ← app.js; `pG:411` ← app.js; `zkOf:413`; `ZKT:414`; `ZK:415`; `zKind:416`; `zReact:417`; `zHide:428`; `zPk:429`; `zPet:432`; `cheer:441` ← pro-tools.js, sheets.js; `ckGoal:442`; `QS:446` ← pro-tools.js, views.js; `LS:487` ← sheets.js, views.js; `BASICS:518` ← sheets.js; `fresh:524` ← app.js, demo.js; `mig:526` ← app.js, pro.js; `st:535` ← agenda.js, app.js, cal.js, consent.js, demo.js, game.js, hq.js, pilot.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js, ai.js, appt.js, clinic.js, league.js, sanitize.js, stats.js, studio.js, pro.html, api.test.mjs, food.test.mjs; `me:536` ← _middleware.js, [[path]].js, agenda.js, app.js, consent.js, demo.js, editor.js, game.js, hq.js, pilot.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js, appt.js, clinic.js, hq.js, league.js, pilot.js, sanitize.js, stats.js, studio.js, api.test.mjs, security.test.mjs; `G:537`; `L:538`; `sv:540` ← editor.js, game.js, hq.js, pilot.js, pro-client.js, pro-desk.js, pro-tools.js, sheets.js, views.js, fooddb.js; `PLK:543`; `dj:544`; `metaJ:545` ← app.js; `LOC:546` ← app.js; `stamp:547` ← app.js; `synLoad:549` ← app.js; `synSave:550` ← app.js; `pending:551` ← app.js; `flush:552` ← app.js, sheets.js; `PRD:567` ← app.js, sheets.js; `syTxt:569` ← sheets.js; `syNow:570`; `mergeLocal:572` ← app.js; `planSync:576`; `prune:577`; `workInfo:585` ← views.js; `zSt:590`; `dstat:591` ← app.js, pro-client.js, pro-tools.js, pro.js, views.js; `dstat0:592`; `zOf:606`; `planFreeze:609` ← sheets.js; `planPrevFreeze:613` ← [[path]].js, app.js; `inR:614` ← pro-client.js, pro.js, views.js; `GOAL:616` ← game.js, pro-client.js, pro-desk.js, pro-tools.js, views.js; `streaks:617` ← demo.js, game.js, pro-client.js, pro-tools.js, pro.js, views.js; `lvT:623`; `lvXP:624` ← views.js; `LV:625` ← hq.js, views.js; `level:626` ← views.js; `scC:627` ← pro-client.js, pro-desk.js, pro.js, views.js; `heat:628` ← views.js; `SEM:631` ← hq-study.js, pro-client.js, sheets.js; `semOf:632` ← pro-client.js, sheets.js; `semBox:633` ← sheets.js, views.js; `spKey:636` ← views.js; `spGet:637` ← views.js; `spL:638` ← views.js; `spDone:639` ← views.js; `lastOf:642` ← sheets.js; `wAvg:643` ← pro-client.js, views.js; `goalCur:644` ← views.js; `lastTest:645` ← views.js; `foMin:648` ← views.js; `nowItems:651` ← views.js

### `elitegk-pwa/js/demo.js` (129 righe, 24 KB)
`DM:3`; `dmRole:4`; `dmPlanPT:5`; `dmMeals:11`; `dmLog:15`; `dmInit:19` ← pro-clinic.js; `dapi:87` ← app.js; `dmExit:123`; `dmBar:124` ← app.js; `dmLeague:128` ← game.js

### `elitegk-pwa/js/editor.js` (188 righe, 41 KB)
`PE:3` ← hq-study.js, pro-clinic.js, pro-tools.js, sheets.js; `KOPT:4`; `MFIX:5`; `CATS:6`; `rid:7` ← pro-clinic.js, pro-tools.js; `blankPlan:8` ← pro-tools.js; `peOpen:9` ← pro-client.js; `peGet:12`; `peDt:13`; `peSet:14`; `pin:15` ← icons.js; `PED:16`; `peDraw:17` ← pro-clinic.js, pro-tools.js, sheets.js; `peWk:30`; `peTyHint:32`; `peTpl:34`; `peW:35`; `peS:42`; `peAlt:53`; `peAddS:54`; `peDelS:55`; `peAddE:56`; `peMv:57`; `peDel:58`; `WHEN:60` ← hq.js; `atLbl:61`; `peMlInit:62`; `peMNav:63`; `peMlAdd:65`; `peMlDel:66`; `peMlMv:67`; `macIn:68`; `atIn:69`; `dayChips:70`; `peDays:71`; `peML:72`; `peMac:80`; `peSw:82`; `peSup:83`; `peRt:84`; `peMs:85`; `peM:87`; `IMPEX:91`; `mlIc:127`; `DAYW:128`; `impNum:129`; `impMac:130`; `impBody:131`; `impAt:132`; `impWhen:133`; `impParse:134`; `impS:158`; `impHelp:159`; `impPrev:160`; `impApply:164`; `peShop:169`; `peH:170`; `peClean:171`; `peMicro:179`; `peSave:182`

### `elitegk-pwa/js/game.js` (112 righe, 14 KB)
`DGO:7` ← sheets.js; `gOn:8` ← core.js, sheets.js; `gSync:9` ← app.js, core.js; `dgSet:10`; `dgSheet:11` ← core.js, sheets.js; `flame:15` ← core.js, icons.js, pro-client.js, pro-desk.js, pro-tools.js, views.js; `MSD:19`; `MSN:20`; `msNext:21`; `msCheck:23` ← core.js; `msParty:24`; `countUp:27`; `msGrid:28` ← views.js; `AC:32` ← hq-study.js; `snd:33` ← core.js, sheets.js; `CMB:61`; `sndK:62` ← core.js; `woDone:65`; `ZMS:67`; `ZN:70`; `zfill:93`; `zrot:95` ← pro-tools.js; `LGD:98`; `lgLoad:99`; `lgCard:100` ← views.js; `lgNew:107`; `lgJoin:108`; `lgLeave:109`; `xwSync:111` ← core.js

### `elitegk-pwa/js/hq-data.js` (183 righe, 23 KB)
`MAT:6` ← hq.js; `CONC:19` ← hq.js; `HYP0:71` ← hq.js; `STAGES:83` ← hq.js; `TAGS:86` ← hq.js; `GUIDE:90` ← hq.js; `EMP:137` ← hq.js; `IVRULES:138` ← hq.js; `ROAD:142` ← hq.js

### `elitegk-pwa/js/hq-study.js` (339 righe, 53 KB)
`CRS:6` ← hq.js; `LES:15` ← hq.js; `GLO:223` ← hq.js

### `elitegk-pwa/js/hq.js` (493 righe, 96 KB)
`$:3`; `esc:4` ← agenda.js, app.js, cal.js, consent.js, core.js, editor.js, game.js, pilot.js, pro-client.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js, pro.html; `fmt:5`; `eur:6` ← pro-desk.js, pro-tools.js, pro.js, market.js; `pct:7` ← pro-client.js; `day:8` ← agenda.js, core.js, demo.js, editor.js, pro-tools.js, views.js, appt.js, days.js, league.js; `ago:9` ← pro-client.js, pro-clinic.js, pro-desk.js, pro.js; `D:10`; `api:11` ← worker.js, _middleware.js, [[path]].js, agenda.js, app.js, cal.js, consent.js, core.js, demo.js, editor.js, game.js, pilot.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, studio.js, ai.js, fooddb.js, market.js, pro.html, share.html, sw.js, api.test.mjs, e2e_server.mjs, food.test.mjs, helpers.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs, sw.test.mjs; `toast:12` ← index.html, agenda.js, app.js, cal.js, consent.js, core.js, demo.js, editor.js, game.js, hq-study.js, pilot.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, studio.js, views.js, index.html; `busy:13` ← index.html, app.js, icons.js; `IC:16` ← app.js, core.js, views.js; `ico:17`; `NAV:18`; `SECS:19` ← clinic.js; `HELP:21`; `KVD:32`; `kv:33` ← views.js, hq.js; `kvT:34`; `kvSave:35`; `boot:38` ← app.js; `vLogin:45`; `shell:47` ← sw.js; `go:52` ← app.js, core.js, hq-study.js, icons.js, pilot.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, pro.html; `route:53`; `RM:59`; `motion:60` ← game.js, pro.html; `num:62` ← editor.js, hq-data.js, fooddb.js; `helpBox:63`; `modal:66` ← index.html, index.html; `chipsH:71`; `chipsOne:72`; `chipVals:73`; `CURSEC:75`; `hdr:76`; `hb:77` ← [[path]].js, core.js, demo.js, editor.js, pro-client.js, pro-clinic.js, pro-tools.js, sheets.js, views.js, share.html, api.test.mjs; `conc:78`; `ivDone:81`; `hypEv:82`; `leadSt:84`; `actions:85`; `dismiss:97`; `roadAuto:101`; `roadSt:111`; `roadSteps:112`; `roadAll:113`; `vRoad:114`; `roadTog:120`; `roadAdd:121`; `roadDel:122`; `vHome:125`; `goalSet:155`; `myAdd:156`; `myTog:157`; `myDel:158`; `noteAdd:159`; `FBN:163`; `vStudi:165`; `vFb:167`; `vSec:171`; `vErr:175`; `vPros:177`; `rolesOf:189`; `credBox:190`; `proCreate:191`; `proSet:192`; `proEdit:193`; `proReset:194`; `proOff:195`; `count:198` ← index.html, pro.html; `vLeads:199`; `leadFilter:214`; `leadSet:215`; `leadDel:216`; `vIv:219`; `vSynth:240`; `synthSave:251`; `ivDel:254`; `ivData:255`; `draftGet:258`; `draftSet:259`; `ivNew:260`; `liveOpenId:263`; `liveOpen:264`; `lvQs:268`; `liveDraw:269`; `lvA:283`; `liveTxt:284`; `liveTag:285`; `liveHyp:286`; `liveGo:287`; `liveStep:288`; `lvKey:289`; `liveSave:290`; `liveEnd:293`; `liveClose:296`; `vHyp:299`; `hypSet:309`; `hypAdd:310`; `MK0:315`; `applyMkt:316`; `urlOk:319`; `srcPick:320`; `newSrc:322`; `Q3:324`; `factForm:325`; `factRead:333`; `factEdit:338`; `factAdd:342`; `srcAdd:345`; `factReset:346`; `F:351`; `srcs:352`; `qb:353` ← core.js, ai.js; `sc:355` ← app.js, core.js, demo.js, game.js, pro-client.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, views.js, clinic.js, fooddb.js, e2e_server.mjs, helpers.mjs; `donut:357`; `slope:358` ← pro-client.js; `gbar:359`; `rangeBars:360`; `pf:361` ← editor.js, pro-tools.js; `yn:362`; `priceChart:363`; `MSEC:364`; `MQ:365`; `vMkt:366`; `mGo:418`; `mObs:420`; `UEF:425`; `vNum:438`; `ueSet:443`; `numCalc:444`; `GLK:453`; `GLRE:454`; `gx:456` ← core.js; `PRI:457`; `SQ:458` ← core.js; `sDone:459`; `vStudy:460`; `stLes:469`; `stLesList:474`; `stLesHtml:475`; `stCard:479`; `stConc:486`; `stGlo:488`; `stGloHtml:489`

### `elitegk-pwa/js/icons.js` (24 righe, 48 KB)
`ZI:7`; `EMO:8`; `zi:9`; `ZDOT:10`; `EMR:11`; `ZSKIP:12`; `zNo:14`; `emoIc:15`

### `elitegk-pwa/js/pilot.js` (80 righe, 12 KB)
`FBK:8`; `fbSeen:9`; `fbAsk:10` ← agenda.js, cal.js, editor.js, sheets.js, studio.js, views.js; `fbCard:11`; `FBM:15`; `fbMood:16`; `fbSend:17`; `fbS:19` ← pro-desk.js, pro.js, sheets.js; `fbWeek:24` ← pro-desk.js, pro.js; `fbWSend:27`; `TUT:30`; `dmC:44`; `TUD:45`; `TU:57`; `tutOn:58`; `tutDemo:59`; `TUM:60`; `tutReady:62`; `tutMaybe:63` ← pro-desk.js, pro.js, studio.js, views.js; `tutSteps:66`; `tutStart:67` ← demo.js, sheets.js; `tutStep:68`; `tutEnd:69`; `tutGo:70`; `tutDraw:71`

### `elitegk-pwa/js/pro-client.js` (248 righe, 53 KB)
`MUS:6`; `MR:8` ← pro.html; `cxN:36`; `musOf:37`; `bitc:38`; `slH0:39`; `med:40` ← hq.js; `rdOf:42`; `rdC:45` ← pro-desk.js; `cxWell:47` ← pro.js; `cxVol:52`; `cxLoads:60`; `cxFood:62`; `cxData:70`; `FPG:77`; `FPT:78`; `FPI:107`; `kwRe:108`; `cxScan:110`; `BODY_SIL:119`; `BODY_M:120`; `cxHeat:122`; `cxBody:123`; `CX:129` ← agenda.js, consent.js, demo.js, pilot.js, pro-clinic.js; `pcS:130` ← agenda.js, editor.js, pilot.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js; `cxTabs:133` ← pilot.js; `cxDraw:134` ← consent.js, demo.js, pro-clinic.js; `cxTab:141` ← pilot.js; `cxK:142` ← pro-clinic.js; `cxSpark:143` ← pro-clinic.js; `cxWellBox:147`; `cxOv:158`; `cxTop:172`; `cxMH:173`; `cxMS:174`; `cxMP:175`; `cxTr:181`; `cxTests:197`; `cxInj:199`; `cxSaveInfo:201` ← pro-clinic.js; `cxNu:204`; `cxGuide:224`; `cxGuideL:226`; `cxFpEd:227`; `cxMg:235`; `teamPulse:244` ← pro-desk.js, pro.js; `teamPulse0:245`

### `elitegk-pwa/js/pro-clinic.js` (371 righe, 72 KB)
`CLR:12`; `CLRn:13` ← pro.js; `LAB:15` ← share.html; `LABm:25`; `BIAF:26`; `BIM:27`; `VIST:28`; `GLP:29` ← hq-study.js; `clNum:30`; `clOf:31`; `clSave:32`; `clDt:33`; `clTo:34`; `labLast:36`; `clStats:38`; `dpaDone:42`; `csOf:43`; `clCan:44`; `clGate:45`; `clDpa:50`; `clAsk:51`; `clInline:53`; `clPreview:54`; `clWipe:55`; `cxCl:57` ← pro-client.js; `clTeam:76`; `clNext:80`; `clBia:88`; `clLabs:101`; `clAnam:107`; `clMeds:110`; `clTimeline:112`; `clBox:118`; `clFl:121`; `clTa:122`; `clSel:123`; `clGv:124`; `clOkD:125`; `clEdTeam:126`; `clTeamDel:129`; `clEdRef:130`; `clRefDays:135`; `clRefList:136`; `clRefMsg:143`; `clRefSend:151`; `clRefUpd:160`; `clRefGo:161`; `clRefAns:169`; `clEdVis:175`; `clEdBia:177`; `clEdLab:180`; `clEdAn:183`; `clEdMed:185`; `clMedDel:187`; `clEdGoal:188`; `clDel:190`; `clPrint:193`; `clPulse:207` ← pro-client.js; `atOf:216`; `atDefs:217`; `atSave:218`; `atLoad:220`; `cxAt:226` ← pro-client.js; `ATSEC:241`; `ATR:242`; `atFlLoad:243`; `atDemo:245`; `atIndAlert:247`; `atTeamBox:248`; `atUp:256`; `atFDel:263`; `atShDel:264`; `atShareEd:265`; `peInd:275` ← editor.js; `shPwBox:279`; `atLoadCard:282`; `n2:288` ← hq-data.js; `atTests:289`; `atInj:293`; `atEdTest:295`; `atEdCt:298`; `atEdInj:300`; `atInjDel:303`; `atEdNote:304`; `SHSEC:308`; `MED:309`; `shDef:310`; `fSize:311`; `clFilesLoad:312`; `clFilesBox:313`; `clImg:321`; `clUp:323`; `clOpen:330`; `clFDel:331`; `clShDel:332`; `clEdShare:333`; `others:345` ← hq.js; `csLine:346`; `measCtl:348`; `tnCard:350`; `tnEd:355`; `tnFrom:358`; `pnCard:361`; `pnEd:366`; `pnFrom:368`

### `elitegk-pwa/js/pro-desk.js` (50 righe, 14 KB)
`DESK:3` ← app.js; `avg:4` ← pro-client.js; `dkChart:5`; `vProDesk:14` ← app.js; `dkFil:45`; `dkGo:46`; `dkAnim:47` ← app.js; `dkW:49` ← app.js

### `elitegk-pwa/js/pro-tools.js` (128 righe, 21 KB)
`RMD:3`; `remCalc:4` ← core.js; `rmBox:22` ← pro.js; `IK:26` ← icons.js, pro-client.js, pro-clinic.js; `ik:67` ← agenda.js, app.js, demo.js, editor.js, pro-client.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, studio.js; `eur:70` ← hq.js, pro-desk.js, pro.js, market.js; `dIT:71` ← app.js, consent.js, pro-client.js, pro-clinic.js, pro.js; `durT:72`; `subTxt:73` ← pro-client.js; `subSt:74` ← demo.js, pro-desk.js, pro.js; `mrr:75` ← hq.js, pro-desk.js; `subEnd:76` ← demo.js; `subBadge:77` ← pro-client.js, pro-desk.js; `subForm:78`; `subRead:82`; `subHint:84`; `subS:85` ← pro-client.js; `subSave:88`; `NW:91` ← sheets.js; `slug:92`; `nwOpen:93` ← pro-desk.js, pro.js; `nwRd:94`; `nwGo:97`; `nwScope:99`; `nwPlan:100`; `nwDraw:104` ← sheets.js; `nwMake:123`; `peOpenInv:126` ← pro-desk.js, pro.js

### `elitegk-pwa/js/pro.js` (116 righe, 24 KB)
`PROS:3` ← app.js, sheets.js, views.js; `SCN:4` ← app.js, pro-client.js, pro-desk.js, pro-tools.js, sheets.js; `SCS:5` ← app.js; `KN:6` ← editor.js, pro-client.js, pro-desk.js; `ago:7` ← hq.js, pro-client.js, pro-clinic.js, pro-desk.js; `qp:8` ← app.js; `clrQ:9` ← app.js; `withSt:12` ← demo.js, pro-client.js, sheets.js; `cStats:13`; `needs:18` ← pro-client.js; `proLoad:30` ← editor.js, pro-tools.js, views.js; `zCoach:31`; `vPro:33` ← app.js; `avt:44` ← editor.js, pro-client.js, pro-desk.js; `proSelf:45` ← pro-desk.js; `proAddS:46` ← pro-desk.js; `proAdd:49`; `proGrS:50` ← pro-desk.js; `proGr:51`; `invS:52` ← pro-desk.js; `invMk:57`; `invUrl:58`; `invShow:59` ← pro-desk.js, pro-tools.js; `cp:62`; `invDel:63` ← pro-desk.js; `pmSend:64` ← pro-client.js; `pLink:65` ← pro-client.js; `psub:68`; `pRen:69`; `teamCard:70` ← views.js; `msgS:72` ← app.js; `noteS:74`; `noteSend:79`; `invCheck:83` ← app.js; `invAcc:86`; `pStop:89`; `proAct:92`; `isIOS:96`; `isStand:97`; `u8k:98`; `pushSub:99`; `pushOn:100` ← pilot.js; `pushOff:105`; `pushTest:106`; `pushRenew:107` ← app.js; `iosHelp:108`; `ntBox:109` ← sheets.js; `teamBox:111` ← sheets.js

### `elitegk-pwa/js/sheets.js` (373 righe, 135 KB)
`sheet:3` ← index.html, agenda.js, app.js, cal.js, consent.js, core.js, editor.js, game.js, pilot.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, studio.js, views.js, index.html; `closeS:4` ← agenda.js, app.js, cal.js, consent.js, core.js, editor.js, game.js, pilot.js, pro-client.js, pro-tools.js, pro.js, studio.js, views.js; `inf:7` ← [[path]].js, views.js, clinic.js; `sq:9` ← core.js, demo.js, hq.js, pro-tools.js, sanitize.js, market.js; `sleepS:10` ← core.js, views.js; `slH:16`; `slp:17` ← hq.js; `slSave:18`; `jourS:20` ← app.js, core.js, views.js; `jSave:22`; `FOODC:23`; `FOODB:25`; `FOOD:26`; `FB0:27`; `OFFA:28`; `FCI:30`; `fnorm:31`; `XF:32`; `xS:33` ← views.js; `fu:34` ← core.js, views.js, clinic.js; `fKc:35`; `fRow:36`; `xRes:37`; `XFF:46`; `OSRC:47`; `xOff:48`; `xOffR:51`; `xOfSel:53`; `xGr:55`; `xPv:56`; `xDraw:57`; `xAddF:68`; `xSave:72`; `AFSTOP:74`; `AFNUM:75`; `afSt:76`; `afW:77`; `AFI:78`; `afIdx:79`; `AFKEY:80`; `afMatch:81`; `AFSYN:85`; `AFU:86`; `afNorm:87`; `afSeg:88`; `afItem:97`; `AFQW:99`; `afLocal:100`; `afGr:118`; `afFromAI:119`; `AF:131`; `AFEX:132`; `aiS:133` ← views.js; `afMeal:134`; `afTot:135`; `afNote:136`; `afDraw:140`; `AFMIS:156`; `AFREL:161`; `afPl:163`; `afNU:164`; `afOpts:165`; `afPer:175`; `afQK:176`; `afWhy:178`; `afMissBox:179`; `afQDraw:180`; `afQ:188`; `afQG:189`; `afQOk:190`; `afM:194`; `afRun:195`; `afStats:201`; `afSave:203`; `mxBox:207` ← views.js; `wtS:209` ← core.js, views.js; `wSave:210`; `msS:211` ← core.js, views.js; `msSave:213`; `tsS:214` ← core.js, views.js; `tsSave:217`; `lesS:218` ← views.js; `setS:219` ← app.js, pro.js, studio.js, views.js; `ADM:239` ← _middleware.js, views.js; `avBox:240`; `avT:242`; `wdT:243`; `hbAdd:244`; `dl:245` ← demo.js, hq.js, pro-client.js, views.js; `exp:247` ← [[path]].js, app.js, demo.js, pro-clinic.js, pro-tools.js, auth.js, clinic.js, studio.js, pushforge.js, legal.test.mjs; `plExp:253`; `plEdit:255`; `tyCur:257` ← core.js; `tyList:258` ← views.js; `obSet:259`; `plSet:261`; `confirmS:262`; `plValid:263`; `plImp:264` ← views.js; `theme:267` ← index.html, hq.html, index.html, app.js, index.html, index.html, pro.html, index.html, index.html; `lp:268` ← app.js, core.js, editor.js, hq.js, pro-client.js; `pv2:269`; `spCur:271`; `spU:272`; `spDay:273`; `spList:274`; `glSet:277`; `glBox:279` ← pro-tools.js; `spBox:280` ← editor.js, pro-tools.js; `calFix:290`; `pp:292` ← agenda.js, demo.js, studio.js, views.js, api.test.mjs; `pm:293` ← [[path]].js, hq-data.js, hq-study.js, pro-clinic.js; `fi:296` ← game.js; `fstart:297` ← core.js, views.js; `fq:298` ← pro-client.js; `fn:299` ← hq.js, pro.js; `fb:300` ← [[path]].js, demo.js, hq.js, pilot.js, pro-client.js, pro-clinic.js, hq.js, pilot.js, api.test.mjs, security.test.mjs; `rt:301` ← [[path]].js, editor.js, pro-clinic.js, pro-tools.js, links.js, sw.js; `recS:302`; `fs:303` ← [[path]].js, hq.js, views.js, sw_build.mjs, d1.mjs, e2e_server.mjs, legal.test.mjs, loader.mjs, security.test.mjs, seo.test.mjs, sw.test.mjs; `NUS:322`; `NUR:328`; `nuScale:329`; `nuItem:331`; `nuDay:334`; `nuWeek:341` ← pro-client.js; `nuIdx:344`; `nuFmt:353`; `nuRow:355`; `nuBody:359` ← pro-client.js; `nuHas:361`; `nuBtn:362` ← views.js; `NUV:363`; `nuS:364`; `nuSx:372`

### `elitegk-pwa/js/studio.js` (102 righe, 16 KB)
`STU:9`; `stLoad:10`; `stNeed:11` ← agenda.js; `stRole:12`; `stStaff:13` ← agenda.js; `stSet:16` ← sheets.js; `stCreate:21`; `stLeave:22`; `stJoinAsk:23` ← app.js; `stJoin:27`; `stMg:30`; `stInvite:38`; `stColor:40`; `stInvDel:41`; `stRoleSet:42`; `stRemove:43`; `stRename:44`; `stClose:45`; `stBox:48` ← views.js; `stAgLoad:54`; `stPeople:56`; `STPRE:57`; `stCfg:58`; `stAg:65`; `STAL:66`; `stInline:68` ← agenda.js; `stEd:72`; `stCl:83`; `stSave:84`; `stDel:88`; `stDapi:91` ← demo.js

### `elitegk-pwa/js/views.js` (241 righe, 48 KB)
`ring:3` ← hq.js, pro-client.js; `kb:5`; `sel:6` ← agenda.js, app.js, cal.js, hq.js, pilot.js, pro-client.js, sheets.js, studio.js, pro.html; `selDate:7` ← app.js; `strip:8`; `vWelcome:11` ← app.js; `vToday:17` ← app.js; `ezOn:55` ← sheets.js; `ezSet:56`; `vEasy:57`; `prevLoad:74` ← sheets.js; `nSets:75` ← demo.js, pro-client.js, sheets.js; `cupK:76`; `evX:77`; `wkOn:79`; `wkCur:80`; `wkCyc:81`; `wkReset:84`; `wkBox:85`; `wkAsk:87`; `vWork:89` ← app.js; `infoBox:110`; `vDiet:114` ← app.js; `macBox:125`; `supBox:128`; `RT:129`; `rtS:130` ← core.js; `rtD:131`; `tsu:134` ← core.js; `mvS:135`; `mvSet:140`; `wtChart:141`; `vShop:147` ← app.js; `bars:159` ← pro-client.js; `agr:165` ← agenda.js, pro.js, studio.js; `statGrid:170`; `goalsBox:180`; `vPath:185` ← app.js; `rd:214` ← agenda.js, app.js, consent.js, core.js, pilot.js, pro-client.js, pro.js, sheets.js, studio.js; `toast:215` ← index.html, agenda.js, app.js, cal.js, consent.js, core.js, demo.js, editor.js, game.js, hq-study.js, hq.js, pilot.js, pro-client.js, pro-clinic.js, pro-tools.js, pro.js, sheets.js, studio.js, index.html; `buzz:216` ← sheets.js; `th:217` ← index.html, [[path]].js, core.js, hq.js, pro-client.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, auth.js, index.html, share.html, index.html; `tm:218` ← core.js, hq.js, sheets.js, ai.js, fooddb.js, sanitize.js, pro.html; `te:219` ← consent.js, core.js, game.js, hq-data.js, hq-study.js, hq.js, pilot.js, pro-clinic.js, pro-desk.js, pro.js, sheets.js, market.js, index.html, pro.html, share.html, index.html; `ss:220` ← core.js, sheets.js; `sLoad:221` ← sheets.js; `setAlt:222`; `mrDone:223` ← core.js; `rwTake:224` ← core.js; `foStart:225` ← core.js; `foStop:226` ← core.js; `foAdd:227`; `tsp:228`; `spAll:229`; `spReset:230`; `xDel:231` ← sheets.js; `go:232` ← app.js, core.js, hq-study.js, hq.js, icons.js, pilot.js, pro-desk.js, pro-tools.js, pro.js, sheets.js, pro.html; `jump:233` ← ath-defs.js, core.js, game.js, pro-client.js; `rpeMin:236`; `rpeBox:237`; `rpeSet:240`

### `elitegk-pwa/lib/pushforge.js` (3 righe, 6 KB)
(nessun simbolo globale)

### `elitegk-pwa/lib/api/ai.js` (107 righe, 19 KB)
`AIT:8`; `CFBIG:11`; `EXT:16`; `GEM:20`; `ST:22` ← hq.js; `whyErr:23`; `ext:24` ← pushforge.js, pro.html, sw.js, api.test.mjs; `ask:30` ← app.js, consent.js, demo.js, pro-clinic.js, sheets.js, clinic.js; `AIP:37`; `nm:66` ← demo.js, editor.js, pro-client.js, pro-clinic.js, pro-tools.js, sheets.js, studio.js, views.js; `parse:67` ← pushforge.js; `PRIMO:70`; `plaus:71` ← food.test.mjs; `MIB:73`; `miClean:75` ← food.test.mjs; `aiFood:76` ← [[path]].js, food.test.mjs; `AIMEAL:94`; `MIX:95`; `aiMeals:96` ← [[path]].js, food.test.mjs; `foodSearch:104` ← [[path]].js

### `elitegk-pwa/lib/api/appt.js` (154 righe, 10 KB)
`H:14`; `KINDS:15` ← clinic.js; `LIVE:16`; `ready:18` ← [[path]].js, hq.js, clinic.js, db.js, league.js, pilot.js, stats.js, studio.js; `T:19`; `when:32` ← core.js, hq-study.js; `up:40` ← [[path]].js, agenda.js, core.js, editor.js, hq-study.js, hq.js, icons.js, pro-client.js, pro-clinic.js, sheets.js, auth.js, clinic.js; `appt:45` ← [[path]].js, agenda.js, demo.js, studio.js, studio.js, api.test.mjs, security.test.mjs; `apptCron:127` ← [[path]].js; `apptWipe:150` ← [[path]].js

### `elitegk-pwa/lib/api/auth.js` (29 righe, 4 KB)
`E:2`; `eq:3` ← [[path]].js, clinic.js; `pb:4` ← [[path]].js, demo.js, hq.js, clinic.js, security.test.mjs; `pep:8`; `pwHash:9` ← [[path]].js, hq.js; `pwCheck:11` ← [[path]].js; `sha:14` ← [[path]].js, clinic.js; `mk:15` ← [[path]].js, core.js, ai.js, clinic.js, hq.js, security.test.mjs; `CK:17` ← sanitize.js; `sess:18` ← [[path]].js; `sidOf:20` ← [[path]].js; `clearCk:21` ← [[path]].js; `who:22` ← _middleware.js, [[path]].js, agenda.js, hq.js, clinic.js, links.js, helpers.mjs; `COMMON:24`; `pwBad:25` ← [[path]].js, hq.js; `DUMMY_SALT:28` ← [[path]].js

### `elitegk-pwa/lib/api/clinic.js` (234 righe, 30 KB)
`CVER:18` ← consent.js, api.test.mjs; `DVER:19` ← [[path]].js, consent.js, api.test.mjs; `KINDS:23` ← appt.js; `KNAME:24`; `okScope:25`; `has:26` ← pro-clinic.js, sheets.js, views.js; `FMAX:27`; `ROLES:28` ← pro.html; `SECS:29` ← hq.js; `SECSA:30`; `AREA:31`; `store:33` ← _middleware.js, [[path]].js, http.js; `ready:38` ← [[path]].js, hq.js, appt.js, db.js, league.js, pilot.js, stats.js, studio.js; `ctables:39`; `lastAct:52`; `consOk:53`; `stOf:54`; `consMap:56` ← [[path]].js; `dpaOk:58` ← consent.js, pro-clinic.js; `forClient:60` ← [[path]].js; `stripHealth:67` ← [[path]].js; `healthGate:69` ← [[path]].js; `sniff:78`; `stripJpeg:82`; `stripPng:87`; `fid:91` ← hq.js; `okD:92`; `fname:93`; `FH:94`; `link:95` ← index.html, [[path]].js, hq.html, index.html, agenda.js, cal.js, consent.js, demo.js, hq.js, icons.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, studio.js, market.js, index.html, index.html, pro.html, sw_build.mjs, share.html, sw.js, index.html, api.test.mjs, helpers.mjs, legal.test.mjs, security.test.mjs, seo.test.mjs, index.html; `delFiles:96`; `wipeUser:99` ← [[path]].js; `clinicEarly:103` ← [[path]].js; `PWW:129`; `rnd:130`; `sharePw:131`; `pwNorm:132`; `failN:133`; `failAdd:134`; `viewOk:135`; `shareOpen:137` ← [[path]].js; `shareData:149`; `shareInd:162` ← [[path]].js; `shareOf:168`; `fileOut:171`; `clinic:176` ← [[path]].js, index.html, ath-defs.js, sw.js, api.test.mjs, index.html; `crossFor:225` ← [[path]].js

### `elitegk-pwa/lib/api/days.js` (20 righe, 2 KB)
`DAYK:3`; `dayT:4` ← [[path]].js; `putDays:5` ← [[path]].js; `getDays:11` ← [[path]].js; `migLog:15` ← [[path]].js; `fullState:17` ← [[path]].js; `isoAgo:19` ← [[path]].js

### `elitegk-pwa/lib/api/db.js` (23 righe, 3 KB)
`rl:4` ← [[path]].js, appt.js, clinic.js, league.js, pilot.js, stats.js, studio.js, pro.html; `aud:7` ← [[path]].js, clinic.js, hq.js, league.js, studio.js, pushforge.js; `ready:8` ← [[path]].js, hq.js, appt.js, clinic.js, league.js, pilot.js, stats.js, studio.js; `tables:9` ← [[path]].js, hq.js; `code:14` ← index.html, [[path]].js, demo.js, editor.js, game.js, pro-tools.js, pro.js, studio.js, fooddb.js, league.js, studio.js, api.test.mjs; `proOf:15` ← [[path]].js, appt.js, studio.js; `BYM:20`; `ageOf:21` ← [[path]].js; `isMinor:22` ← [[path]].js

### `elitegk-pwa/lib/api/fooddb.js` (65 righe, 7 KB)
`UA:8`; `r1:9` ← sheets.js, appt.js; `T:10`; `cget:11`; `cput:12`; `getJ:13`; `norm:14`; `D30:15`; `usda:17` ← sheets.js; `itn:27`; `STOP:28` ← pro.html; `stem:29`; `CI:30`; `CRAL:32`; `crea:33` ← app.js, hq-study.js, hq.js, pro-clinic.js, pro-tools.js, sheets.js, studio.js, ai.js, appt.js, studio.js, pro.html, share.html, api.test.mjs, security.test.mjs; `OI:40`; `tok:41` ← clinic.js; `hit:42` ← game.js, hq.js, pro-desk.js, sw.js; `offRows:43`; `offSearch:47` ← ai.js; `ciqual:50` ← sheets.js; `candidates:62` ← ai.js; `SRC:64` ← ai.js, pro.html

### `elitegk-pwa/lib/api/hq.js` (74 righe, 7 KB)
`hqReady:10`; `hqTables:11`; `KV:18` ← clinic.js; `ALPHA:20`; `rndFrom:22` ← league.js; `tmpPw:23`; `roles:24` ← [[path]].js, demo.js, hq.js, pro.js, studio.js, db.js, studio.js, pro.html, helpers.mjs; `uname:25`; `hq:26` ← _middleware.js, [[path]].js, hq.html, hq-data.js, hq.js, sheets.js, market.js, sw.js, api.test.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs, sw.test.mjs

### `elitegk-pwa/lib/api/http.js` (5 righe, 0 KB)
`J:2`; `readJson:4` ← [[path]].js

### `elitegk-pwa/lib/api/league.js` (42 righe, 5 KB)
`ALPH:6`; `rndFrom:8` ← hq.js; `MAXG:9`; `ready:10` ← [[path]].js, hq.js, appt.js, clinic.js, db.js, pilot.js, stats.js, studio.js; `lt:11` ← core.js, hq.js, pro-client.js, pro.html, share.html; `monday:16`; `nickOk:17`; `nameOk:18`; `board:19`; `league:22` ← [[path]].js, demo.js, game.js; `wipeLeague:41` ← [[path]].js

### `elitegk-pwa/lib/api/links.js` (11 righe, 1 KB)
`forPro:4` ← [[path]].js; `mergePlan:5` ← [[path]].js; `AR:6` ← pro.html; `clash:7` ← [[path]].js, appt.js, api.test.mjs; `cede:9` ← [[path]].js

### `elitegk-pwa/lib/api/pilot.js` (61 righe, 3 KB)
`ready:8` ← [[path]].js, hq.js, appt.js, clinic.js, db.js, league.js, stats.js, studio.js; `T:9`; `short:18` ← hq.js, pro-tools.js; `KEY:19` ← [[path]].js, core.js, appt.js, clinic.js, days.js, db.js, fooddb.js, hq.js, league.js, sanitize.js, stats.js, studio.js, security.test.mjs; `scrub:21`; `fbSave:24` ← [[path]].js; `errSave:35` ← [[path]].js; `pilotHq:48` ← hq.js; `pilotClean:54` ← [[path]].js; `pilotWipe:60` ← [[path]].js

### `elitegk-pwa/lib/api/push.js` (10 righe, 1 KB)
`PUSHH:4` ← [[path]].js; `push:5` ← [[path]].js, agenda.js, core.js, demo.js, hq-study.js, pro-client.js, pro.js, appt.js, clinic.js, links.js, pushforge.js, sw.js, security.test.mjs

### `elitegk-pwa/lib/api/sanitize.js` (55 righe, 6 KB)
`KEY:6` ← [[path]].js, core.js, appt.js, clinic.js, days.js, db.js, fooddb.js, hq.js, league.js, pilot.js, stats.js, studio.js, security.test.mjs; `cln:7` ← [[path]].js, app.js, core.js, hq.js, pro-clinic.js, pro.js, ai.js, appt.js, pilot.js, studio.js; `csv:11` ← [[path]].js, hq.js, sheets.js; `SC:12` ← [[path]].js; `SPK:13`; `SUB:14` ← [[path]].js; `INF:16` ← [[path]].js; `INFM:20` ← [[path]].js; `today0:21`; `HB:22` ← [[path]].js; `PRF:23` ← [[path]].js, hq.js; `BKF:30`; `BIAS:31`; `CD:33`; `CN:34`; `CK:35` ← auth.js; `CLIN:36`; `ATH:50`

### `elitegk-pwa/lib/api/stats.js` (68 righe, 3 KB)
`ready:11` ← [[path]].js, hq.js, appt.js, clinic.js, db.js, league.js, pilot.js, studio.js; `T:12`; `fkey:24`; `bucket:27`; `hash:33` ← [[path]].js, auth.js, clinic.js, hq.js, pushforge.js, sw_build.mjs, security.test.mjs; `statsFood:39` ← [[path]].js; `statsClean:65` ← [[path]].js

### `elitegk-pwa/lib/api/studio.js` (158 righe, 11 KB)
`ready:13` ← [[path]].js, hq.js, appt.js, clinic.js, db.js, league.js, pilot.js, stats.js; `T:14`; `studioTables:24` ← appt.js; `D:25`; `COLS:27`; `nameOf:28`; `membership:30`; `canBook:35` ← appt.js; `members:41` ← studio.js, market.js; `studio:45` ← [[path]].js, index.html, agenda.js, app.js, cal.js, core.js, demo.js, game.js, hq-data.js, hq-study.js, hq.js, pilot.js, studio.js, appt.js, hq.js, pro.html, sw.js, api.test.mjs, security.test.mjs, index.html; `studioWipe:146` ← [[path]].js; `studioHq:153` ← hq.js

### `elitegk-pwa/lib/hq/market.js` (115 righe, 21 KB)
`S:7`; `MARKET:53` ← hq.js

### `elitegk-pwa/scripts/sw_build.mjs` (42 righe, 2 KB)
`APP:11` ← pro.html; `file:12` ← index.html, _middleware.js, [[path]].js, agenda.js, consent.js, demo.js, game.js, hq-data.js, icons.js, pilot.js, pro-clinic.js, sheets.js, views.js, clinic.js, market.js, index.html, pro.html, share.html, sw.js, e2e_server.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs, sw.test.mjs; `PAGES:14`; `set:15` ← [[path]].js, agenda.js, cal.js, core.js, hq.js, icons.js, pro-clinic.js, studio.js, appt.js, hq.js, studio.js, pro.html, api.test.mjs, e2e_server.mjs, helpers.mjs; `PRE:26` ← sw.js; `missing:27` ← pushforge.js; `hash:29` ← [[path]].js, auth.js, clinic.js, hq.js, stats.js, pushforge.js, security.test.mjs; `V:31`; `line:32` ← index.html, core.js, hq.js, icons.js, pro-desk.js, pro.js, views.js, pro.html; `swp:33` ← _middleware.js; `next:34` ← _middleware.js, demo.js, hq-study.js, hq.js, pro-clinic.js, sanitize.js, e2e_server.mjs, loader.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs

### `elitegk-pwa/tests/api.test.mjs` (249 righe, 18 KB)
(nessun simbolo globale)

### `elitegk-pwa/tests/d1.mjs` (19 righe, 0 KB)
`makeDB:4` ← e2e_server.mjs, helpers.mjs

### `elitegk-pwa/tests/e2e_server.mjs` (46 righe, 3 KB)
`ROOT:11`; `env:12` ← worker.js, _middleware.js, [[path]].js, ai.js, appt.js, auth.js, clinic.js, days.js, db.js, fooddb.js, hq.js, league.js, links.js, pilot.js, push.js, stats.js, studio.js, api.test.mjs, food.test.mjs, helpers.mjs, legal.test.mjs, middleware.test.mjs, security.test.mjs, seo.test.mjs; `TYPES:13`; `asset:15` ← hq-study.js, sw.js; `port:26`

### `elitegk-pwa/tests/food.test.mjs` (97 righe, 5 KB)
`fakeAI:8`; `gem:10`; `MI:11` ← core.js, pro.html

### `elitegk-pwa/tests/helpers.mjs` (34 righe, 2 KB)
`DB:5` ← [[path]].js, e2e_server.mjs; `makeEnv:6` ← api.test.mjs, food.test.mjs, legal.test.mjs, middleware.test.mjs, security.test.mjs; `call:7` ← api.test.mjs, legal.test.mjs, middleware.test.mjs, security.test.mjs; `PW:19` ← api.test.mjs, security.test.mjs; `n:20`; `user:21` ← [[path]].js, app.js, demo.js, icons.js, pro-desk.js, pro-tools.js, pro.js, ai.js, fooddb.js, api.test.mjs, middleware.test.mjs, security.test.mjs; `makePro:28` ← api.test.mjs, security.test.mjs; `link:31` ← index.html, [[path]].js, hq.html, index.html, agenda.js, cal.js, consent.js, demo.js, hq.js, icons.js, pro-clinic.js, pro-desk.js, pro-tools.js, pro.js, studio.js, clinic.js, market.js, index.html, index.html, pro.html, sw_build.mjs, share.html, sw.js, index.html, api.test.mjs, legal.test.mjs, security.test.mjs, seo.test.mjs, index.html

### `elitegk-pwa/tests/legal.test.mjs` (48 righe, 2 KB)
(nessun simbolo globale)

### `elitegk-pwa/tests/loader.mjs` (10 righe, 0 KB)
`load:2`

### `elitegk-pwa/tests/middleware.test.mjs` (23 righe, 1 KB)
`page:5` ← app.js, core.js, pilot.js, pilot.js, security.test.mjs

### `elitegk-pwa/tests/register.mjs` (3 righe, 0 KB)
(nessun simbolo globale)

### `elitegk-pwa/tests/security.test.mjs` (118 righe, 9 KB)
`page:8` ← app.js, core.js, pilot.js, pilot.js, middleware.test.mjs

### `elitegk-pwa/tests/seo.test.mjs` (70 righe, 4 KB)
`SITE:7`; `mw:8` ← e2e_server.mjs, security.test.mjs; `head:19` ← index.html, hq.html, index.html, cal.js, hq.js, icons.js, pro-client.js, pro-clinic.js, index.html, index.html, pro.html, share.html, index.html, index.html

### `elitegk-pwa/tests/sw.test.mjs` (19 righe, 0 KB)
(nessun simbolo globale)

## Candidati codice morto

Funzioni definite e mai richiamate altrove (verificare: possono essere usate dentro stringhe HTML generate, es. onclick).

