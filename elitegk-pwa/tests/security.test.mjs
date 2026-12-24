// Test di penetrazione di base (Step 2 sicurezza, vedi docs/SICUREZZA.md): accesso senza login, dati di altri utenti,
// CSRF, blocco dopo 5 password sbagliate, SQL injection, testo trasformato in HTML, file privati, HTTPS, intestazioni.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeEnv, call, user, makePro, link, PW} from "./helpers.mjs";
const {onRequest: mw} = await import("../functions/_middleware.js");
const page = async (env, path, {cookie, proto = "https:"} = {}) => {
  const h = {}; if (cookie) h.cookie = cookie;
  const r = await mw({request: new Request(proto + "//app.test" + path, {headers: h}), env, next: async () => new Response("ok")});
  return r;
};

test("senza login: ogni endpoint riservato risponde 401", async () => {
  const env = makeEnv();
  const G = ["me", "notes", "pro", "pro/notes?c=1", "appt/list", "studio", "hq", "food/search?q=pane", "push/key", "waitlist"];
  const P = [["state", "PUT"], ["profile", "PUT"], ["note", "POST"], ["account/password", "POST"], ["account/delete", "POST"], ["account/logout-all", "POST"],
    ["push/sub", "POST"], ["ai/food", "POST"], ["ai/meals", "POST"], ["invite/accept", "POST"], ["pro/plan", "POST"], ["pro/activate", "POST"], ["appt/save", "POST"], ["fb", "POST"]];
  for (const p of G) assert.equal((await call(env, p)).s, 401, p);
  for (const [p, m] of P) assert.equal((await call(env, p, {method: m, body: {}})).s, 401, p);
});

test("isolamento: un professionista non vede né modifica clienti non suoi, un utente non entra nell'HQ", async () => {
  const env = makeEnv(), pa = await user(env, "proa"), pb = await user(env, "prob"), ca = await user(env, "clia"), cb = await user(env, "clib");
  makePro(env, pa); makePro(env, pb); link(env, pa, ca); link(env, pb, cb);
  assert.equal((await call(env, "pro/notes?c=" + cb.id, {cookie: pa.cookie})).s, 404);
  assert.equal((await call(env, "pro/plan", {method: "POST", body: {client: cb.id, plan: {}}, cookie: pa.cookie})).s, 404);
  assert.equal((await call(env, "pro/msg", {method: "POST", body: {client: cb.id, text: "ciao"}, cookie: pa.cookie})).s, 404);
  const mine = await call(env, "pro", {cookie: pa.cookie});
  assert.equal(mine.s, 200);
  assert.ok(!JSON.stringify(mine.d).includes("clib"), "il pannello del pro A non contiene i clienti del pro B");
  // un cliente non diventa professionista da solo e non entra nell'HQ né nella lista d'attesa
  assert.equal((await call(env, "pro", {cookie: ca.cookie})).s, 404);
  assert.equal((await call(env, "hq", {cookie: ca.cookie})).s, 404);
  assert.equal((await call(env, "waitlist", {cookie: ca.cookie})).s, 404);
  assert.equal((await call(env, "pro/grant", {method: "POST", body: {u: "clib"}, cookie: pa.cookie})).s, 403);
  assert.equal((await page(env, "/hq.html", {cookie: pa.cookie})).status, 404);
});

test("CSRF: le richieste che cambiano dati devono arrivare dalla stessa app", async () => {
  const env = makeEnv(), a = await user(env);
  const post = (headers) => call(env, "account/logout-all", {method: "POST", body: {}, cookie: a.cookie, headers});
  assert.equal((await post({origin: "https://evil.example", "sec-fetch-site": "cross-site"})).s, 403, "altro sito");
  assert.equal((await post({origin: "", "sec-fetch-site": "same-site"})).s, 403, "sottodominio");
  assert.equal((await post({origin: "", "sec-fetch-site": ""})).s, 403, "nessuna intestazione di provenienza");
  assert.equal((await post({origin: "null", "sec-fetch-site": ""})).s, 403, "origine nulla");
  assert.equal((await post({"sec-fetch-site": ""})).s, 200, "stessa origine con solo Origin");
});

test("5 password sbagliate: blocco, registro e niente scoperta degli utenti", async () => {
  const env = makeEnv(), a = await user(env, "bersaglio");
  for (let i = 0; i < 5; i++) assert.equal((await call(env, "login", {method: "POST", body: {u: "bersaglio", p: "sbagliata" + i}, ip: "7.7.7." + i})).s, 401);
  const blocked = await call(env, "login", {method: "POST", body: {u: "bersaglio", p: PW}, ip: "7.7.8.1"});
  assert.equal(blocked.s, 429, "anche con la password giusta si aspetta");
  const rows = env.DB.raw.prepare("SELECT act,tgt FROM audit WHERE act IN ('login_fail','login_lock') AND tgt LIKE 'bersaglio%' OR tgt LIKE 'utente bersaglio%'").all();
  assert.ok(rows.filter(r => r.act == "login_fail").length >= 5, "password sbagliate nel registro");
  assert.ok(rows.some(r => r.act == "login_lock"), "blocco nel registro");
  assert.ok(rows.every(r => !/7\.7\.7\.\d$/.test(r.tgt)), "IP con l'ultima parte nascosta");
  // utente inesistente: stessa risposta di una password sbagliata
  const ghost = await call(env, "login", {method: "POST", body: {u: "nessuno-qui", p: "qualcosa1"}, ip: "8.8.8.8"});
  assert.equal(ghost.s, 401); assert.equal(ghost.d.e, "Credenziali errate");
});

test("SQL injection e testo come HTML", async () => {
  const env = makeEnv(), pro = await user(env, "prox"), cli = await user(env, "clix");
  makePro(env, pro); link(env, pro, cli);
  assert.equal((await call(env, "login", {method: "POST", body: {u: "' OR '1'='1", p: "' OR '1'='1"}, ip: "6.6.6.6"})).s, 401);
  assert.equal((await call(env, "register", {method: "POST", body: {u: "x'; DROP TABLE users;--", p: PW, adult: true}, ip: "6.6.6.7"})).s, 400);
  assert.ok(env.DB.raw.prepare("SELECT COUNT(*) n FROM users").get().n > 0, "tabella utenti intatta");
  const s = await call(env, "note", {method: "POST", body: {pro: pro.id, text: "<img src=x onerror=alert(1)><script>alert(2)</script>"}, cookie: cli.cookie});
  assert.equal(s.s, 200, JSON.stringify(s.d));
  const n = await call(env, "pro/notes?c=" + cli.id, {cookie: pro.cookie});
  const txt = JSON.stringify(n.d);
  assert.ok(!txt.includes("<script") && !txt.includes("<img"), "niente tag HTML salvati");
});

test("file privati nascosti, HTTPS forzato", async () => {
  const env = makeEnv();
  for (const p of ["/.env", "/.env.local", "/.git/config", "/.github/workflows/test.yml", "/backup.sql", "/db.sqlite", "/app.js.map", "/functions/api/[[path]].js",
    "/lib/data/crea.json", "/package.json", "/wrangler.toml", "/schema.sql", "/README.md", "/%2eenv", "/js/app.js~", "/old.bak"]) assert.equal((await page(env, p)).status, 404, p);
  for (const p of ["/", "/js/app.js", "/manifest.webmanifest", "/sw.js", "/v2/bff.js", "/.well-known/security.txt"]) assert.equal((await page(env, p)).status, 200, p);
  const r = await page(env, "/pro.html", {proto: "http:"});
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://app.test/pro.html");
});

test("intestazioni di sicurezza e cookie di sessione", async () => {
  const h = readFileSync("_headers", "utf8");
  for (const k of ["Content-Security-Policy", "Strict-Transport-Security", "X-Content-Type-Options: nosniff", "X-Frame-Options: DENY", "Referrer-Policy", "Permissions-Policy", "frame-ancestors 'none'", "object-src 'none'"]) assert.ok(h.includes(k), k);
  const env = makeEnv(), r = await call(env, "register", {method: "POST", body: {u: "biscotto", p: PW, adult: true}, ip: "5.5.5.5"});
  assert.equal(r.s, 200);
  const raw = env.DB.raw.prepare("SELECT hash,salt FROM users WHERE username='biscotto'").get();
  assert.ok(raw.hash && raw.hash !== PW && !raw.hash.includes(PW), "password mai in chiaro");
});

test("nessun segreto nel codice che va al browser", async () => {
  const {readdirSync} = await import("node:fs");
  const files = ["index.html", "v1/index.html", "pro.html", "share.html", "sw.js", ...readdirSync("js").map((f) => "js/" + f), ...readdirSync("v2/assets").map((f) => "v2/assets/" + f), "v2/bff.js"];
  const KEY = /AIza[0-9A-Za-z_-]{35}|gsk_[A-Za-z0-9]{40,}|\bsk-[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|"d"\s*:\s*"[A-Za-z0-9_-]{40,}"/;
  for (const f of files) assert.ok(!KEY.test(readFileSync(f, "utf8")), f);
});

test("password col pepe segreto: hash nuovi con p1$, vecchi aggiornati al primo accesso", async () => {
  const {mk, pb, b64} = await import("../lib/api/auth.js");
  const env = makeEnv({PW_PEPPER: "pepe-di-prova-solo-test"});
  // utente creato prima del pepe: hash senza prefisso
  const salt = crypto.getRandomValues(new Uint8Array(16));
  env.DB.raw.prepare("INSERT INTO users(username,salt,hash,profile,created) VALUES(?,?,?,?,?)").run("vecchio", b64(salt), await pb(PW, salt), "{}", Date.now());
  const r = await call(env, "login", {method: "POST", body: {u: "vecchio", p: PW}, ip: "4.4.4.1"});
  assert.equal(r.s, 200, JSON.stringify(r.d));
  assert.ok(env.DB.raw.prepare("SELECT hash FROM users WHERE username='vecchio'").get().hash.startsWith("p1$"), "rifatto col pepe");
  assert.equal((await call(env, "login", {method: "POST", body: {u: "vecchio", p: PW}, ip: "4.4.4.2"})).s, 200, "accede ancora");
  // utente nuovo: hash col pepe; senza il pepe giusto non si entra
  await call(env, "register", {method: "POST", body: {u: "nuovo", p: PW, adult: true}, ip: "4.4.4.3"});
  assert.ok(env.DB.raw.prepare("SELECT hash FROM users WHERE username='nuovo'").get().hash.startsWith("p1$"));
  assert.equal((await call(makeEnv({PW_PEPPER: "altro-pepe"}), "login", {method: "POST", body: {u: "nuovo", p: PW}, ip: "4.4.4.4"})).s, 401);
  assert.equal((await call(env, "login", {method: "POST", body: {u: "nuovo", p: PW}, ip: "4.4.4.5"})).s, 200);
});
