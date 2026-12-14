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
