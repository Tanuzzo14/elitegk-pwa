// Test del server: router vero, database simulato. Avvio: node --import ./tests/register.mjs --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import {makeEnv, call, user, makePro, link, PW} from "./helpers.mjs";

test("registrazione, sessione e me", async () => {
  const env = makeEnv(), a = await user(env, "marta");
  const r = await call(env, "me", {cookie: a.cookie});
  assert.equal(r.s, 200); assert.equal(r.d.user.username, "marta");
  assert.equal((await call(env, "me")).s, 401);
});

test("origine diversa rifiutata", async () => {
  const env = makeEnv(), a = await user(env);
  const r = await call(env, "account/logout-all", {method: "POST", body: {}, cookie: a.cookie, headers: {origin: "https://evil.example"}});
  assert.equal(r.s, 403);
});

test("salvataggio dei giorni e lettura", async () => {
  const env = makeEnv(), a = await user(env);
  const st = {v: 1, _t: Date.now(), set: {}, hb: [], log: {}};
  const put = await call(env, "state", {method: "PUT", body: {...st, logd: {"2026-12-14": {_t: Date.now(), h: {acqua: 1}}}}, cookie: a.cookie});
  assert.equal(put.s, 200, JSON.stringify(put.d));
  const me = await call(env, "me", {cookie: a.cookie});
  assert.ok(me.d.state.log["2026-12-14"].h.acqua);
});

test("agenda: permessi e stati", async () => {
  const env = makeEnv(), pro = await user(env, "pro1"), cli = await user(env, "cli1"), alt = await user(env, "altro");
  makePro(env, pro); link(env, pro, cli);
  const at = Date.now() + 48 * 36e5;
  assert.equal((await call(env, "appt/save", {method: "POST", body: {client: cli.id, at}, cookie: cli.cookie})).s, 403);
  assert.equal((await call(env, "appt/save", {method: "POST", body: {client: alt.id, at}, cookie: pro.cookie})).s, 404);
  const s = await call(env, "appt/save", {method: "POST", body: {client: cli.id, at, kind: "vis", place: "Studio"}, cookie: pro.cookie});
  assert.equal(s.s, 200);
  const l = await call(env, "appt/list", {cookie: cli.cookie});
  assert.equal(l.d.me.length, 1); assert.equal(l.d.me[0].pn, "Pro pro1");
  assert.equal((await call(env, "appt/act", {method: "POST", body: {id: s.d.id, a: "ok"}, cookie: alt.cookie})).s, 404);
  assert.equal((await call(env, "appt/act", {method: "POST", body: {id: s.d.id, a: "ok"}, cookie: cli.cookie})).s, 200);
  assert.equal((await call(env, "appt/act", {method: "POST", body: {id: s.d.id, a: "x"}, cookie: pro.cookie})).s, 200);
  assert.equal((await call(env, "appt/act", {method: "POST", body: {id: s.d.id, a: "ok"}, cookie: cli.cookie})).s, 400);
});

test("cron: chiave obbligatoria", async () => {
  const env = makeEnv({CRON_KEY: "k-test"});
  assert.equal((await call(env, "cron", {method: "POST", body: {}})).s, 403);
  assert.equal((await call(env, "cron", {method: "POST", body: {}, headers: {"x-cron": "k-test"}})).s, 200);
});

test("eliminazione account cancella anche gli appuntamenti", async () => {
  const env = makeEnv(), pro = await user(env, "pro2"), cli = await user(env, "cli2");
  makePro(env, pro); link(env, pro, cli);
  await call(env, "appt/save", {method: "POST", body: {client: cli.id, at: Date.now() + 864e5 * 3}, cookie: pro.cookie});
  const r = await call(env, "account/delete", {method: "POST", body: {p: PW, confirm: "ELIMINA"}, cookie: cli.cookie});
  assert.equal(r.s, 200, JSON.stringify(r.d));
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) n FROM appt WHERE client=?").get(cli.id).n, 0);
});

test("feedback ed errori arrivano all'HQ, solo l'admin li legge", async () => {
  const env = makeEnv(), a = await user(env, "pilota1");
  assert.equal((await call(env, "fb", {method: "POST", body: {k: "af", mood: -1, text: "non trovo il tasto"}, cookie: a.cookie})).s, 200);
  assert.equal((await call(env, "fb", {method: "POST", body: {k: "af"}, cookie: a.cookie})).s, 400);
  assert.equal((await call(env, "fb", {method: "POST", body: {k: "af", mood: 1}})).s, 401);
  for (let i = 0; i < 3; i++) await call(env, "err", {method: "POST", body: {m: "TypeError: x is undefined (mario.rossi@example.com 3331234567)", src: "/js/app.js:10"}, ip: "7.7.7.7"});
  const adm = await call(env, "login", {method: "POST", body: {u: env.ADMIN_USER, p: env.ADMIN_PASSWORD}, ip: "9.9.9.8"});
  const h = await call(env, "hq", {cookie: adm.cookie});
  assert.equal(h.s, 200);
  assert.ok(h.d.fb.some(f => f.text == "non trovo il tasto" && f.username == "pilota1"));
  const e = h.d.errs.find(x => x.src == "/js/app.js:10");
  assert.equal(e.n, 3);
  assert.doesNotMatch(e.m, /example\.com|3331234567/);
  assert.equal((await call(env, "hq", {cookie: a.cookie})).s, 404);
});

test("scheda atletica: accesso per il fisioterapista, indicazioni, niente cartella nutrizionale", async () => {
  const env = makeEnv(), pro = await user(env, "ptath"), cli = await user(env, "cliath");
  makePro(env, pro, "PT Prova", "pt"); link(env, pro, cli, "w");
  const share = b => call(env, "pro/share", {method: "POST", body: {client: cli.id, role: "fisio", name: "Dott. Fisio", days: 30, ...b}, cookie: pro.cookie});
  assert.equal((await share({a: "ath", secs: ["inj", "files"]})).s, 403, "senza accordo e consenso");
  const {DVER, CVER} = await import("../lib/api/clinic.js");
  assert.equal((await call(env, "pro/dpa", {method: "POST", body: {ver: DVER}, cookie: pro.cookie})).s, 200);
  assert.equal((await call(env, "consent", {method: "POST", body: {pro: pro.id, kind: "ath", ok: true, ver: CVER}, cookie: cli.cookie})).s, 200);
  assert.notEqual((await share({a: "clin", secs: ["an"]})).s, 200, "il PT non apre la cartella nutrizionale");
  const sh = await share({a: "ath", secs: ["inj", "files", "an"]});
  assert.equal(sh.s, 200, JSON.stringify(sh.d));
  assert.equal((await call(env, "share?t=" + sh.d.token)).s, 404, "prima dell'approvazione del cliente non funziona");
  const cons = await call(env, "consent", {cookie: cli.cookie});
  const mine = cons.d.shares.find(s => s.id == sh.d.id);
  assert.equal(mine.area, "ath"); assert.deepEqual(mine.secs, ["inj", "files"]);
  assert.equal((await call(env, "share/answer", {method: "POST", body: {id: sh.d.id, ok: true}, cookie: cli.cookie})).s, 200);
  const pre = await call(env, "share?t=" + sh.d.token);
  assert.equal(pre.s, 200); assert.equal(pre.d.pw, 1); assert.equal(pre.d.ath, undefined, "prima della password nessun dato");
  assert.match(sh.d.pw, /^[A-Z]+-[A-Z]+-\d{4}$/);
  const view = await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: sh.d.pw.toLowerCase()}, ip: "5.5.5.5"});
  assert.equal(view.s, 200); assert.equal(view.d.area, "ath"); assert.ok(Array.isArray(view.d.ath.inj)); assert.ok(view.d.v);
  assert.equal(view.d.clin, undefined, "nessun dato della cartella nutrizionale");
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: sh.d.token, text: "senza gettone"}, ip: "5.5.5.5"})).s, 404, "rispondere richiede la password");
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: sh.d.token, v: view.d.v, text: "Niente sprint per 2 settimane"}, ip: "5.5.5.5"})).s, 200);
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: "x".repeat(40), v: view.d.v, text: "prova"}, ip: "5.5.5.5"})).s, 404);
  const f = await call(env, "pro/files?a=ath&c=" + cli.id, {cookie: pro.cookie});
  assert.equal(f.d.ind.length, 1); assert.equal(f.d.ind[0].text, "Niente sprint per 2 settimane");
  // revoca del consenso: l'accesso si chiude
  assert.equal((await call(env, "consent", {method: "POST", body: {pro: pro.id, kind: "ath", ok: false}, cookie: cli.cookie})).s, 200);
  assert.equal((await call(env, "share?t=" + sh.d.token)).s, 404);
  assert.equal((await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: sh.d.pw}, ip: "5.5.5.9"})).s, 404);
});

test("cartella nutrizionale: accesso in sola lettura come prima", async () => {
  const env = makeEnv(), pro = await user(env, "nuclin"), cli = await user(env, "cliclin");
  makePro(env, pro, "Nutri Prova", "nu"); link(env, pro, cli, "m");
  const {DVER, CVER} = await import("../lib/api/clinic.js");
  await call(env, "pro/dpa", {method: "POST", body: {ver: DVER}, cookie: pro.cookie});
  await call(env, "consent", {method: "POST", body: {pro: pro.id, kind: "clin", ok: true, ver: CVER}, cookie: cli.cookie});
  const sh = await call(env, "pro/share", {method: "POST", body: {client: cli.id, role: "mmg", name: "Medico", secs: ["an", "labs"], days: 30}, cookie: pro.cookie});
  assert.equal(sh.s, 200, JSON.stringify(sh.d));
  await call(env, "share/answer", {method: "POST", body: {id: sh.d.id, ok: true}, cookie: cli.cookie});
  // password sbagliata: 5 tentativi, poi blocco di un'ora (anche con quella giusta)
  for (let i = 1; i <= 4; i++) {
    const r = await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: "SBAGLIATA-0000"}, ip: "5.5.5.6"});
    assert.equal(r.s, 401); assert.match(r.d.e, new RegExp("rimasti: " + (5 - i)));
  }
  assert.equal((await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: "SBAGLIATA-0000"}, ip: "5.5.5.6"})).s, 429);
  assert.equal((await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: sh.d.pw}, ip: "5.5.5.7"})).s, 429, "bloccato per quell'accesso anche da un altro indirizzo");
  env.DB.raw.prepare("DELETE FROM share_fail").run();
  const v = await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: sh.d.pw}, ip: "5.5.5.8"});
  assert.equal(v.s, 200); assert.equal(v.d.area, "clin"); assert.ok(v.d.clin);
  // risposta al consulto anche dalla cartella nutrizionale
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: sh.d.token, v: v.d.v, text: "Ridurrei la terapia dopo il prossimo controllo"}, ip: "5.5.5.8"})).s, 200);
  const f = await call(env, "pro/files?c=" + cli.id, {cookie: pro.cookie});
  assert.equal(f.d.ind.length, 1); assert.equal(f.d.shares[0].haspw, 1);
  // link creato prima delle password: non vale più
  env.DB.raw.prepare("UPDATE shares SET pwh=NULL WHERE id=?").run(sh.d.id);
  assert.equal((await call(env, "share?t=" + sh.d.token)).s, 410);
  assert.equal((await call(env, "share/open", {method: "POST", body: {t: sh.d.token, pw: sh.d.pw}, ip: "5.5.5.8"})).s, 410);
});

test("studio: titolare, segreteria, professionisti e agenda di tutti", async () => {
  const env = makeEnv(), tit = await user(env, "titolare1"), pt = await user(env, "collega1"), seg = await user(env, "segreteria1"), est = await user(env, "esterno1");
  const c1 = await user(env, "clistudio1"), c2 = await user(env, "clistudio2");
  makePro(env, tit, "Titolare Prova", "nu"); makePro(env, pt, "Marco PT", "pt"); makePro(env, est, "Esterno", "pt");
  link(env, tit, c1, "m"); link(env, pt, c2, "w");
  const post = (u, path, body) => call(env, path, {method: "POST", body, cookie: u.cookie});
  assert.equal((await post(seg, "studio/create", {name: "Studio X"})).s, 403, "senza pannello Pro non si crea");
  assert.equal((await post(tit, "studio/create", {name: "Studio Prova"})).s, 200);
  assert.equal((await post(tit, "studio/create", {name: "Altro"})).s, 409);
  const ip = await post(tit, "studio/invite", {role: "pro"}), id = await post(tit, "studio/invite", {role: "desk"});
  assert.equal((await post(pt, "studio/invite", {role: "pro"})).s, 404, "chi non è nello studio non invita");
  assert.equal((await post(seg, "studio/join", {code: ip.d.code})).s, 403, "l'invito da professionista richiede il pannello Pro");
  assert.equal((await post(pt, "studio/join", {code: ip.d.code})).s, 200);
  assert.equal((await post(est, "studio/join", {code: ip.d.code})).s, 404, "un invito vale una volta");
  assert.equal((await post(seg, "studio/join", {code: id.d.code})).s, 200);
  // il professionista semplice non vede l'agenda di tutti
  assert.equal((await call(env, "studio/agenda", {cookie: pt.cookie})).s, 403);
  // la segreteria fissa per il collega, solo per i suoi clienti
  const at = Date.now() + 72 * 36e5;
  assert.equal((await post(seg, "appt/save", {pro: pt.id, client: c2.id, at})).s, 200);
  assert.equal((await post(seg, "appt/save", {pro: pt.id, client: c1.id, at})).s, 404, "c1 non è cliente di Marco");
  assert.equal((await post(est, "appt/save", {pro: pt.id, client: c2.id, at: at + 864e5})).s, 403, "fuori dallo studio no");
  const clash = await post(tit, "appt/save", {pro: pt.id, client: c2.id, at: at + 30 * 60000});
  assert.equal(clash.s, 409); assert.equal(clash.d.clash, 1);
  assert.equal((await post(tit, "appt/save", {pro: pt.id, client: c2.id, at: at + 30 * 60000, force: 1})).s, 200);
  const ag = await call(env, "studio/agenda", {cookie: seg.cookie});
  assert.equal(ag.s, 200);
  assert.equal(ag.d.appts.filter(a => a.pro == pt.id).length, 2);
  assert.ok(ag.d.clients.some(c => c.id == c2.id && c.pro == pt.id));
  assert.ok(!JSON.stringify(ag.d).includes("plan"), "nessun piano o diario nell'agenda dello studio");
  // annulla per il collega
  const a1 = ag.d.appts.find(a => a.pro == pt.id);
  assert.equal((await post(seg, "appt/act", {id: a1.id, a: "x"})).s, 200);
  assert.equal((await post(est, "appt/act", {id: a1.id, a: "x"})).s, 404);
  // ruoli e uscita
  assert.equal((await post(tit, "studio/role", {uid: tit.id, adm: 0})).s, 400, "il fondatore resta titolare");
  assert.equal((await post(tit, "studio/role", {uid: pt.id, adm: 1, desk: 0})).s, 200);
  assert.equal((await call(env, "studio/agenda", {cookie: pt.cookie})).s, 200);
  assert.equal((await post(tit, "studio/leave", {})).s, 400);
  assert.equal((await post(seg, "studio/leave", {})).s, 200);
  assert.equal((await call(env, "studio/agenda", {cookie: seg.cookie})).s, 404);
  const g = await call(env, "studio", {cookie: tit.cookie});
  assert.equal(g.d.members.length, 2); assert.equal(g.d.me.owner, true);
  const adm = await call(env, "login", {method: "POST", body: {u: env.ADMIN_USER, p: env.ADMIN_PASSWORD}, ip: "9.9.9.7"});
  const h = await call(env, "hq", {cookie: adm.cookie});
  assert.ok(h.d.studios.some(s => s.name == "Studio Prova" && s.members == 2));
  assert.equal((await post(tit, "studio/del", {})).s, 200);
  assert.equal((await call(env, "studio", {cookie: pt.cookie})).d.studio, null);
});

test("ambiente di prova: niente accesso né registrazione", async () => {
  const {PREV} = await import("../functions/api/[[path]].js");
  assert.equal(PREV("dev.elitegk-pwa.pages.dev"), true);
  assert.equal(PREV("d50e2f0b.elitegk-pwa.pages.dev"), true);
  assert.equal(PREV("elitegk-pwa.pages.dev"), false, "il sito vero resta aperto");
  assert.equal(PREV("zenofit.it"), false);
  const env = makeEnv();
  assert.equal((await call(env, "register", {method: "POST", body: {u: "provaprev", p: PW}, host: "dev.elitegk-pwa.pages.dev"})).s, 403);
  assert.equal((await call(env, "login", {method: "POST", body: {u: env.ADMIN_USER, p: env.ADMIN_PASSWORD}, host: "dev.elitegk-pwa.pages.dev"})).s, 403);
  assert.equal((await call(env, "login", {method: "POST", body: {u: env.ADMIN_USER, p: env.ADMIN_PASSWORD}, host: "elitegk-pwa.pages.dev", ip: "9.9.9.1"})).s, 200);
});

test("registrazione: maggiorenni, 14-17 anni con mese e anno di nascita, sotto i 14 no", async () => {
  const env = makeEnv(), Y = new Date().getUTCFullYear(), bym = y => (Y - y) + "-01";
  const r = (u, body, ip) => call(env, "register", {method: "POST", body: {u, p: PW, ...body}, ip});
  assert.equal((await r("adulto1", {adult: true}, "10.9.9.1")).s, 200);
  assert.match((await r("senzaeta", {}, "10.9.9.2")).d.e, /mese e anno/);
  assert.match((await r("piccolo1", {adult: false, bym: bym(12), cons: true}, "10.9.9.3")).d.e, /14 anni/);
  assert.match((await r("ragazzo0", {adult: false, bym: bym(16)}, "10.9.9.4")).d.e, /conferma/);
  const ok = await r("ragazzo1", {adult: false, bym: bym(16), cons: true}, "10.9.9.5");
  assert.equal(ok.s, 200);
  const me = await call(env, "me", {cookie: ok.cookie});
  assert.equal(me.d.user.minor, 1);
  const ad = await call(env, "me", {cookie: (await r("adulto2", {adult: true}, "10.9.9.6")).cookie});
  assert.equal(ad.d.user.minor, 0);
  assert.equal((await call(makeEnv({MINORS: "off"}), "register", {method: "POST", body: {u: "ragazzo2", p: PW, adult: false, bym: bym(16), cons: true}, ip: "10.9.9.7"})).s, 400);
});

test("minorenni: «Hai mangiato altro?» non usa Gemini né Groq, solo Workers AI", async () => {
  const Y = new Date().getUTCFullYear();
  let ext = 0, wk = 0;
  const old = globalThis.fetch;
  globalThis.fetch = async () => { ext++; return {ok: true, status: 200, json: async () => ({choices: [{message: {content: "{}"}}]})}; };
  try {
    const env = makeEnv({GEMINI_API_KEY: "a", GROQ_API_KEY: "b", AI: {run: async () => { wk++; return {response: JSON.stringify({items: [{n: "Mela", g: 150, q: "1 mela", qd: true, mis: "pezzi", k100: 52, p100: .3, c100: 14, f100: .2}]})}; }}});
    const r = await call(env, "register", {method: "POST", body: {u: "ragazza1", p: PW, adult: false, bym: (Y - 15) + "-01", cons: true}, ip: "10.9.8.1"});
    const a = await call(env, "ai/food", {method: "POST", body: {text: "una mela"}, cookie: r.cookie});
    assert.equal(a.s, 200);
    assert.equal(ext, 0, "nessuna chiamata a servizi esterni");
    assert.ok(wk > 0);
    assert.equal(a.d.items[0].by, "workers");
  } finally { globalThis.fetch = old; }
});

test("piano cambiato dal professionista: il piano vecchio resta in planPrev finché il cliente non fissa i punteggi", async () => {
  const env = makeEnv(), pro = await user(env), cli = await user(env);
  makePro(env, pro); link(env, pro, cli, "wm");
  const st = {v: 3, start: "2026-01-01", plan: {name: "Vecchio", ex: {a: {n: "Squat"}}}, planRev: 0, _t: 1};
  await call(env, "state", {method: "PUT", body: {...st, logd: {}}, cookie: cli.cookie});
  const pp = await call(env, "pro/plan", {method: "POST", body: {client: cli.id, plan: {name: "Nuovo", ex: {b: {n: "Affondi"}}}}, cookie: pro.cookie});
  assert.equal(pp.s, 200);
  const me = await call(env, "me", {cookie: cli.cookie});
  assert.equal(me.d.state.plan.name, "Nuovo");
  assert.equal(me.d.state.planPrev.name, "Vecchio");
  // un secondo cambio non sovrascrive il piano da usare per i giorni passati
  await call(env, "pro/plan", {method: "POST", body: {client: cli.id, plan: {name: "Terzo", ex: {}}}, cookie: pro.cookie});
  assert.equal((await call(env, "me", {cookie: cli.cookie})).d.state.planPrev.name, "Vecchio");
  // il cliente ha fissato i punteggi: salva senza planPrev e il server lo toglie
  const s2 = {...me.d.state, planRev: 2, _t: Date.now()}; delete s2.planPrev; delete s2.hbPrev; delete s2.log;
  await call(env, "state", {method: "PUT", body: {...s2, logd: {}}, cookie: cli.cookie});
  assert.equal((await call(env, "me", {cookie: cli.cookie})).d.state.planPrev, undefined);
});
