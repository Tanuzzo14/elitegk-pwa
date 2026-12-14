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
  const view = await call(env, "share?t=" + sh.d.token);
  assert.equal(view.s, 200); assert.equal(view.d.area, "ath"); assert.ok(Array.isArray(view.d.ath.inj));
  assert.equal(view.d.clin, undefined, "nessun dato della cartella nutrizionale");
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: sh.d.token, text: "Niente sprint per 2 settimane"}, ip: "5.5.5.5"})).s, 200);
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: "x".repeat(40), text: "prova"}, ip: "5.5.5.5"})).s, 404);
  const f = await call(env, "pro/files?a=ath&c=" + cli.id, {cookie: pro.cookie});
  assert.equal(f.d.ind.length, 1); assert.equal(f.d.ind[0].text, "Niente sprint per 2 settimane");
  // revoca del consenso: l'accesso si chiude
  assert.equal((await call(env, "consent", {method: "POST", body: {pro: pro.id, kind: "ath", ok: false}, cookie: cli.cookie})).s, 200);
  assert.equal((await call(env, "share?t=" + sh.d.token)).s, 404);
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
  const v = await call(env, "share?t=" + sh.d.token);
  assert.equal(v.s, 200); assert.equal(v.d.area, "clin"); assert.ok(v.d.clin);
  assert.equal((await call(env, "share/ind", {method: "POST", body: {t: sh.d.token, text: "prova indicazione"}, ip: "5.5.5.6"})).s, 404, "le indicazioni sono solo per la scheda atletica");
});
