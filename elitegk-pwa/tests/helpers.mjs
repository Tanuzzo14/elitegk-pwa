// Chiamate al router API come farebbe il browser, con cookie di sessione
import {makeDB} from "./d1.mjs";
const {onRequest} = await import("../functions/api/[[path]].js");
// un solo database per processo: il server tiene in memoria quali tabelle ha già creato (come in produzione)
const DB = makeDB();
export function makeEnv(extra = {}) { return {DB, ADMIN_USER: "admin-test", ADMIN_PASSWORD: "Admin-Test-Password-1", TEST_LOG: process.env.TEST_LOG, ...extra}; }
export async function call(env, path, {method = "GET", body, cookie, ip = "1.2.3.4", headers = {}, host = "app.test"} = {}) {
  // come un browser sulla stessa app: Origin e Sec-Fetch-Site (il server rifiuta le richieste che cambiano dati senza)
  const h = {"cf-connecting-ip": ip, ...(method !== "GET" ? {origin: "https://" + host, "sec-fetch-site": "same-origin"} : {}), ...headers};
  if (body !== undefined) h["content-type"] = "application/json";
  if (cookie) h.cookie = cookie;
  const req = new Request("https://" + host + "/api/" + path, {method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined});
  const r = await onRequest({request: req, env, params: {}});
  let d = {};
  try { d = await r.clone().json(); } catch (e) {}
  const sc = r.headers.get("set-cookie");
  return {s: r.status, d, cookie: sc ? sc.split(",").map(x => x.split(";")[0]).filter(x => x.includes("sid")).join("; ") : null};
}
export const PW = "Verde-Mare-Tramonto-48";
let n = 0;
export async function user(env, name, ip) {
  const u = name || "utente" + (++n);
  const r = await call(env, "register", {method: "POST", body: {u, p: PW, adult: true}, ip: ip || "10.0.0." + (++n)});
  if (r.s != 200) throw new Error("register " + u + " " + r.s + " " + JSON.stringify(r.d));
  const id = env.DB.raw.prepare("SELECT id FROM users WHERE username=?").get(u).id;
  return {u, id, cookie: r.cookie};
}
export function makePro(env, who, name = "Pro " + who.u, roles = "nu") {
  env.DB.raw.prepare("INSERT OR REPLACE INTO pros(uid,name,roles,created) VALUES(?,?,?,?)").run(who.id, name, roles, Date.now());
}
export function link(env, pro, cli, scope = "wm", status = "on") {
  env.DB.raw.prepare("INSERT OR REPLACE INTO links(pro,client,scope,status,created) VALUES(?,?,?,?,?)").run(pro.id, cli.id, scope, status, Date.now());
}
