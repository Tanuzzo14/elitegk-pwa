// Pilota: feedback degli utenti ed errori dell'app raccolti dal campo, letti nella cabina di regia (HQ).
// fb      un feedback: chi (uid), su cosa (k: funzione), umore (-1 / 0 / 1), testo facoltativo, pagina, dispositivo
// errlog  errori JavaScript raggruppati (stesso messaggio e stessa riga = una voce con un contatore); niente dati personali
import {rl} from "./db.js";
import {J} from "./http.js";
import {cln} from "./sanitize.js";

let ready = false;
async function T(env) {
  if (ready) return;
  for (const q of [
    "CREATE TABLE IF NOT EXISTS fb(id INTEGER PRIMARY KEY AUTOINCREMENT,uid INTEGER,k TEXT,mood INTEGER,text TEXT,page TEXT,dev TEXT,created INTEGER)",
    "CREATE INDEX IF NOT EXISTS fb_created ON fb(created)",
    "CREATE TABLE IF NOT EXISTS errlog(h TEXT PRIMARY KEY,m TEXT,src TEXT,page TEXT,ver TEXT,ua TEXT,n INTEGER NOT NULL,first INTEGER,last INTEGER)",
  ]) await env.DB.prepare(q).run();
  ready = true;
}
const short = (v, n) => cln(String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n));
const KEY = v => String(v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30) || "altro";
// numeri lunghi (telefoni, codici) ed email non servono a capire un errore: si tolgono
const scrub = s => String(s || "").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "‹email›").replace(/\d{6,}/g, "‹n›");

// POST fb {k, mood, text, page, dev}   (con login)
export async function fbSave(env, body, me) {
  if (!await rl(env, "fb:" + me.id, 30, 864e5)) return J({e: "Hai già mandato tanti messaggi oggi: grazie!"}, 429);
  await T(env);
  const mood = [-1, 0, 1].includes(Number(body.mood)) ? Number(body.mood) : null, text = short(body.text, 600);
  if (mood == null && !text) return J({e: "Scegli una faccina o scrivi qualcosa"}, 400);
  await env.DB.prepare("INSERT INTO fb(uid,k,mood,text,page,dev,created) VALUES(?,?,?,?,?,?,?)")
    .bind(me.id, KEY(body.k), mood, text, short(body.page, 40), short(body.dev, 60), Date.now()).run();
  return J({ok: 1});
}

// POST err {m, src, page, ver, ua}   (senza login: gli errori possono capitare prima dell'accesso)
export async function errSave(env, body, ip) {
  if (!await rl(env, "err:" + ip, 30, 36e5)) return J({ok: 1});
  await T(env);
  const m = short(scrub(body.m), 300), src = short(scrub(body.src), 160);
  if (!m) return J({ok: 1});
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(m + "|" + src));
  const h = [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join(""), now = Date.now();
  await env.DB.prepare("INSERT INTO errlog(h,m,src,page,ver,ua,n,first,last) VALUES(?,?,?,?,?,?,1,?,?) ON CONFLICT(h) DO UPDATE SET n=n+1,last=excluded.last,page=excluded.page,ver=excluded.ver,ua=excluded.ua")
    .bind(h, m, src, short(body.page, 40), short(body.ver, 20), short(body.ua, 60), now, now).run();
  return J({ok: 1});
}

// per la cabina di regia
export async function pilotHq(env) {
  await T(env);
  const fb = (await env.DB.prepare("SELECT f.id,f.k,f.mood,f.text,f.page,f.dev,f.created,u.username,(SELECT 1 FROM pros p WHERE p.uid=f.uid) pro FROM fb f LEFT JOIN users u ON u.id=f.uid ORDER BY f.created DESC LIMIT 300").all()).results || [];
  const errs = (await env.DB.prepare("SELECT h,m,src,page,ver,ua,n,first,last FROM errlog ORDER BY last DESC LIMIT 100").all()).results || [];
  return {fb, errs};
}
export async function pilotClean(env) {
  await T(env);
  const now = Date.now();
  await env.DB.prepare("DELETE FROM errlog WHERE last<?").bind(now - 60 * 864e5).run();
  await env.DB.prepare("DELETE FROM fb WHERE created<?").bind(now - 365 * 864e5).run();
}
export async function pilotWipe(env, uid) { await T(env); await env.DB.prepare("DELETE FROM fb WHERE uid=?").bind(uid).run(); }
