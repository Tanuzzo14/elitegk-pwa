// Statistiche anonime per migliorare le stime (raccolte ora, usate in futuro).
// Regole: solo contatori aggregati per cibo, mai chi ha mangiato cosa; solo quantità scelte o scritte dall'utente
// (mai le stime dell'IA o dell'elenco); l'utente può escludersi da Impostazioni → Dati.
// st_por   cibo + fascia di grammi → quante volte è stata scelta
// st_food  cibo → scelte totali e utenti distinti (per usare i dati solo sopra una soglia minima di utenti)
// st_seen  impronta (hash) di utente+cibo+mese per contare gli utenti distinti; si cancella dopo 40 giorni
// st_miss  testo normalizzato dei cibi non riconosciuti → quante volte
import {rl} from "./db.js";
import {J} from "./http.js";

let ready = false;
async function T(env) {
  if (ready) return;
  for (const q of [
    "CREATE TABLE IF NOT EXISTS st_por(k TEXT NOT NULL,b INTEGER NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(k,b))",
    "CREATE TABLE IF NOT EXISTS st_food(k TEXT PRIMARY KEY,n INTEGER NOT NULL,u INTEGER NOT NULL,t INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS st_seen(h TEXT PRIMARY KEY,t INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS st_miss(k TEXT PRIMARY KEY,n INTEGER NOT NULL,t INTEGER NOT NULL)",
  ]) await env.DB.prepare(q).run();
  ready = true;
}

// nome del cibo ridotto a lettere e cifre, senza accenti: "Pizza Margherita!" → "pizza margherita"
export const fkey = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
// fasce di grammi: più strette per le quantità piccole (cucchiaini), più larghe per i piatti
export function bucket(g) {
  g = Number(g) || 0;
  if (g <= 0 || g > 3000) return null;
  const step = g < 20 ? 1 : g < 50 ? 5 : g < 200 ? 10 : g < 500 ? 25 : 50;
  return Math.max(step, Math.round(g / step) * step);
}
async function hash(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 16).map(b => b.toString(16).padStart(2, "0")).join("");
}

// POST stats/food {p:[{k:nome, g:grammi}], m:[testi non capiti]}
export async function statsFood(env, body, me) {
  if (!await rl(env, "st:" + me.id, 120, 864e5)) return J({ok: 1, skip: 1});
  await T(env);
  const now = Date.now(), month = new Date(now).toISOString().slice(0, 7);
  const P = (Array.isArray(body.p) ? body.p : []).slice(0, 12), M = (Array.isArray(body.m) ? body.m : []).slice(0, 6);
  let n = 0;
  for (const x of P) {
    const k = fkey(x && x.k), b = bucket(x && x.g);
    if (k.length < 2 || !b) continue;
    await env.DB.prepare("INSERT INTO st_por(k,b,n) VALUES(?,?,1) ON CONFLICT(k,b) DO UPDATE SET n=n+1").bind(k, b).run();
    // utente distinto per questo cibo nel mese: conta una volta sola, senza salvare chi è
    const h = await hash(me.id + "|" + k + "|" + month);
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO st_seen(h,t) VALUES(?,?)").bind(h, now).run();
    const nu = ins.meta && ins.meta.changes ? 1 : 0;
    await env.DB.prepare("INSERT INTO st_food(k,n,u,t) VALUES(?,1,?,?) ON CONFLICT(k) DO UPDATE SET n=n+1,u=u+excluded.u,t=excluded.t").bind(k, nu, now).run();
    n++;
  }
  for (const s of M) {
    const k = fkey(s).slice(0, 40);
    if (k.length < 3 || /\d{5,}/.test(k)) continue; // niente testi lunghi o numeri (es. telefoni)
    await env.DB.prepare("INSERT INTO st_miss(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1,t=excluded.t").bind(k, now).run();
  }
  return J({ok: 1, n});
}

// pulizia periodica (dal cron): le impronte servono solo a contare gli utenti del mese
export async function statsClean(env) {
  try { await T(env); await env.DB.prepare("DELETE FROM st_seen WHERE t<?").bind(Date.now() - 40 * 864e5).run(); } catch (e) {}
}
