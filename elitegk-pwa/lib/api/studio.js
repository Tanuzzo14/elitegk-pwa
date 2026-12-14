// Studio: più professionisti che lavorano insieme (palestra, studio associato).
// Regole:
//  · ognuno resta un professionista con i SUOI clienti: lo studio non dà accesso a piani, diari o cartelle dei colleghi;
//  · permessi che si sommano: titolare (adm) gestisce lo studio e l'agenda di tutti; segreteria (desk) gestisce l'agenda di tutti;
//    chi ha uno dei due vede di ogni collega solo nome dei clienti attivi e appuntamenti, il minimo per fissarli;
//  · si entra solo con un invito (codice, 14 giorni) e si può uscire quando si vuole; il fondatore resta titolare.
// studio(id, name, owner, created) · studio_m(studio, uid, adm, desk, created) · studio_inv(code, studio, role, created, exp, used_by)
import {rl, aud, proOf} from "./db.js";
import {J} from "./http.js";
import {cln} from "./sanitize.js";
import {b64} from "./auth.js";

let ready = false;
async function T(env) {
  if (ready) return;
  for (const q of [
    "CREATE TABLE IF NOT EXISTS studio(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,owner INTEGER NOT NULL,created INTEGER)",
    "CREATE TABLE IF NOT EXISTS studio_m(studio INTEGER NOT NULL,uid INTEGER NOT NULL UNIQUE,adm INTEGER NOT NULL DEFAULT 0,desk INTEGER NOT NULL DEFAULT 0,created INTEGER,PRIMARY KEY(studio,uid))",
    "CREATE TABLE IF NOT EXISTS studio_inv(code TEXT PRIMARY KEY,studio INTEGER NOT NULL,role TEXT NOT NULL,created INTEGER,exp INTEGER,used_by INTEGER)",
  ]) await env.DB.prepare(q).run();
  try { await env.DB.prepare("ALTER TABLE studio_m ADD COLUMN col TEXT").run(); } catch (e) {}
  ready = true;
}
export const studioTables = T;
const D = 864e5;
// colori del calendario che il titolare assegna a ogni professionista (contrasto leggibile con testo bianco)
export const COLS = ["#2F6FDB", "#E8590C", "#1F9D55", "#6C63D9", "#D64545", "#0E9F8E", "#B45309", "#C2185B"];
const nameOf = s => cln(String(s || "").replace(/\s+/g, " ").trim().slice(0, 60));

export async function membership(env, uid) {
  await T(env);
  return await env.DB.prepare("SELECT m.studio,m.adm,m.desk,s.name,s.owner FROM studio_m m JOIN studio s ON s.id=m.studio WHERE m.uid=?").bind(uid).first();
}
// può gestire l'agenda di `pro`? sì se è sé stesso, oppure se è titolare o segreteria dello stesso studio di `pro`
export async function canBook(env, me, pro) {
  if (me == pro) return true;
  const a = await membership(env, me), b = await membership(env, pro);
  return !!(a && b && a.studio == b.studio && (a.adm || a.desk));
}

async function members(env, sid) {
  return (await env.DB.prepare("SELECT m.uid,m.adm,m.desk,m.col,m.created,u.username,p.name,p.roles,(SELECT COUNT(*) FROM links l WHERE l.pro=m.uid AND l.status='on' AND l.client<>m.uid) cl FROM studio_m m JOIN users u ON u.id=m.uid LEFT JOIN pros p ON p.uid=m.uid WHERE m.studio=? ORDER BY m.adm DESC,p.name").bind(sid).all()).results || [];
}

export async function studio(env, p, m, body, me, url) {
  await T(env);
  const now = Date.now(), my = await membership(env, me.id);
  if (p == "studio" && m == "GET") {
    if (!my) return J({studio: null});
    const M = await members(env, my.studio);
    const inv = my.adm ? ((await env.DB.prepare("SELECT code,role,created,exp FROM studio_inv WHERE studio=? AND used_by IS NULL AND exp>? ORDER BY created DESC").bind(my.studio, now).all()).results || []) : [];
    return J({studio: {id: my.studio, name: my.name, owner: my.owner}, me: {adm: !!my.adm, desk: !!my.desk, owner: my.owner == me.id},
      members: M.map(x => ({uid: x.uid, username: x.username, name: x.name || x.username, pro: !!x.roles, roles: x.roles || "", adm: !!x.adm, desk: !!x.desk, cl: x.cl, col: x.col || null})), invites: inv});
  }
  if (p == "studio/create" && m == "POST") {
    if (my) return J({e: "Fai già parte di uno studio"}, 409);
    if (!await proOf(env, me.id)) return J({e: "Lo studio lo crea un professionista con il pannello Pro attivo"}, 403);
    if (!await rl(env, "stc:" + me.id, 5, D)) return J({e: "Troppi tentativi oggi"}, 429);
    const name = nameOf(body.name);
    if (name.length < 2) return J({e: "Scrivi il nome dello studio"}, 400);
    const r = await env.DB.prepare("INSERT INTO studio(name,owner,created) VALUES(?,?,?)").bind(name, me.id, now).run();
    const sid = r.meta.last_row_id;
    await env.DB.prepare("INSERT INTO studio_m(studio,uid,adm,desk,created) VALUES(?,?,1,0,?)").bind(sid, me.id, now).run();
    await aud(env, me.id, "studio/create", String(sid));
    return J({ok: 1, id: sid});
  }
  if (p == "studio/join" && m == "POST") {
    if (!await rl(env, "stj:" + me.id, 10, 36e5)) return J({e: "Troppi tentativi: riprova tra un’ora"}, 429);
    const code = String(body.code || "").trim();
    const iv = /^[A-Za-z0-9]{8,16}$/.test(code) ? await env.DB.prepare("SELECT i.*,s.name FROM studio_inv i JOIN studio s ON s.id=i.studio WHERE i.code=?").bind(code).first() : null;
    if (!iv || iv.used_by || iv.exp < now) return J({e: "Invito non valido o scaduto: chiedine uno nuovo al titolare"}, 404);
    if (body.peek) return J({ok: 1, name: iv.name, role: iv.role});
    if (my) return J({e: my.studio == iv.studio ? "Fai già parte di questo studio" : "Fai già parte di un altro studio: prima esci da quello"}, 409);
    if (iv.role == "pro" && !await proOf(env, me.id)) return J({e: "Questo invito è per un professionista: serve il pannello Pro attivo sul tuo account"}, 403);
    await env.DB.prepare("UPDATE studio_inv SET used_by=? WHERE code=? AND used_by IS NULL").bind(me.id, code).run();
    await env.DB.prepare("INSERT INTO studio_m(studio,uid,adm,desk,created) VALUES(?,?,0,?,?)").bind(iv.studio, me.id, iv.role == "desk" ? 1 : 0, now).run();
    await aud(env, me.id, "studio/join", String(iv.studio));
    return J({ok: 1, name: iv.name});
  }
  if (!my) return J({e: "Non fai parte di uno studio"}, 404);
  if (p == "studio/leave" && m == "POST") {
    if (my.owner == me.id) return J({e: "Sei il titolare che ha creato lo studio: per chiuderlo usa «Chiudi lo studio»"}, 400);
    await env.DB.prepare("DELETE FROM studio_m WHERE uid=?").bind(me.id).run();
    await aud(env, me.id, "studio/leave", String(my.studio));
    return J({ok: 1});
  }
  if (p == "studio/agenda" && m == "GET") {
    if (!my.adm && !my.desk) return J({e: "Solo il titolare e la segreteria vedono l’agenda di tutti"}, 403);
    const M = await members(env, my.studio), pros = M.filter(x => x.roles);
    const ids = pros.map(x => x.uid), q = ids.map(() => "?").join(",");
    if (!ids.length) return J({members: [], clients: [], appts: []});
    const C = (await env.DB.prepare(`SELECT l.pro,l.client id,l.info,u.username FROM links l JOIN users u ON u.id=l.client WHERE l.status='on' AND l.pro IN (${q})`).bind(...ids).all()).results || [];
    const A = (await env.DB.prepare(`SELECT id,pro,client,at,dur,kind,place,note,st,byu FROM appt WHERE pro IN (${q}) AND at>? AND at<? ORDER BY at LIMIT 1500`).bind(...ids, now - 2 * D, now + 120 * D).all()).results || [];
    return J({members: pros.map(x => ({uid: x.uid, name: x.name || x.username, roles: x.roles, col: x.col || null})),
      clients: C.map(c => { let n = ""; try { n = (JSON.parse(c.info || "{}") || {}).name || ""; } catch (e) {} return {pro: c.pro, id: c.id, name: cln(String(n || c.username).slice(0, 60))}; }), appts: A});
  }
  if (!my.adm) return J({e: "Solo il titolare può farlo"}, 403);
  if (p == "studio/invite" && m == "POST") {
    if (!await rl(env, "sti:" + me.id, 40, D)) return J({e: "Troppi inviti oggi"}, 429);
    const role = body.role == "desk" ? "desk" : "pro";
    const code = b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[^A-Za-z0-9]/g, "").slice(0, 10);
    await env.DB.prepare("INSERT INTO studio_inv(code,studio,role,created,exp) VALUES(?,?,?,?,?)").bind(code, my.studio, role, now, now + 14 * D).run();
    return J({ok: 1, code, role});
  }
  if (p == "studio/inv/del" && m == "POST") {
    await env.DB.prepare("DELETE FROM studio_inv WHERE code=? AND studio=?").bind(String(body.code || ""), my.studio).run();
    return J({ok: 1});
  }
  if (p == "studio/role" && m == "POST") {
    const uid = Number(body.uid), x = await env.DB.prepare("SELECT * FROM studio_m WHERE uid=? AND studio=?").bind(uid, my.studio).first();
    if (!x) return J({e: "Non fa parte dello studio"}, 404);
    const adm = body.adm ? 1 : 0, desk = body.desk ? 1 : 0;
    if (uid == my.owner && !adm) return J({e: "Il fondatore dello studio resta titolare"}, 400);
    await env.DB.prepare("UPDATE studio_m SET adm=?,desk=? WHERE uid=? AND studio=?").bind(adm, desk, uid, my.studio).run();
    await aud(env, me.id, "studio/role", uid + ":" + adm + desk);
    return J({ok: 1});
  }
  if (p == "studio/color" && m == "POST") {
    const uid = Number(body.uid), col = COLS.includes(body.col) ? body.col : null;
    const r = await env.DB.prepare("UPDATE studio_m SET col=? WHERE uid=? AND studio=?").bind(col, uid, my.studio).run();
    return r.meta && r.meta.changes ? J({ok: 1}) : J({e: "Non fa parte dello studio"}, 404);
  }
  if (p == "studio/remove" && m == "POST") {
    const uid = Number(body.uid);
    if (uid == my.owner) return J({e: "Il fondatore non si può togliere"}, 400);
    await env.DB.prepare("DELETE FROM studio_m WHERE uid=? AND studio=?").bind(uid, my.studio).run();
    await aud(env, me.id, "studio/remove", String(uid));
    return J({ok: 1});
  }
  if (p == "studio/name" && m == "POST") {
    const name = nameOf(body.name);
    if (name.length < 2) return J({e: "Scrivi il nome dello studio"}, 400);
    await env.DB.prepare("UPDATE studio SET name=? WHERE id=?").bind(name, my.studio).run();
    return J({ok: 1});
  }
  if (p == "studio/del" && m == "POST") {
    if (my.owner != me.id) return J({e: "Solo il fondatore può chiudere lo studio"}, 403);
    for (const q of ["DELETE FROM studio_inv WHERE studio=?", "DELETE FROM studio_m WHERE studio=?", "DELETE FROM studio WHERE id=?"]) await env.DB.prepare(q).bind(my.studio).run();
    await aud(env, me.id, "studio/del", String(my.studio));
    return J({ok: 1});
  }
  return J({e: "nf"}, 404);
}

// eliminazione dell'account: esce dallo studio; se l'aveva fondato, lo studio si chiude (i colleghi tengono clienti e dati)
export async function studioWipe(env, uid) {
  await T(env);
  const s = await env.DB.prepare("SELECT id FROM studio WHERE owner=?").bind(uid).first();
  if (s) for (const q of ["DELETE FROM studio_inv WHERE studio=?", "DELETE FROM studio_m WHERE studio=?", "DELETE FROM studio WHERE id=?"]) await env.DB.prepare(q).bind(s.id).run();
  await env.DB.prepare("DELETE FROM studio_m WHERE uid=?").bind(uid).run();
}
// per la cabina di regia: solo numeri, mai dati dei clienti
export async function studioHq(env) {
  await T(env);
  const now = Date.now();
  return (await env.DB.prepare("SELECT s.id,s.name,s.created,u.username owner,(SELECT COUNT(*) FROM studio_m m WHERE m.studio=s.id) members,(SELECT COUNT(*) FROM links l JOIN studio_m m ON m.uid=l.pro WHERE m.studio=s.id AND l.status='on' AND l.client<>l.pro) clients,(SELECT COUNT(*) FROM appt a JOIN studio_m m ON m.uid=a.pro WHERE m.studio=s.id AND a.at>? AND a.at<? AND a.st IN ('set','ok','mv')) appts FROM studio s JOIN users u ON u.id=s.owner ORDER BY s.created DESC").bind(now - 30 * D, now + 30 * D).all()).results || [];
}
