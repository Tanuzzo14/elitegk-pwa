// Agenda degli appuntamenti tra professionista e cliente.
// Regole: li crea e li modifica solo il professionista collegato (links.pro = me.id, collegamento attivo);
// il cliente può confermare, chiedere di spostare o annullare. Le notifiche hanno testi generici:
// passano dai server di Google/Apple, quindi niente note né motivo della visita.
// appt  id · pro · client · at (ms UTC) · dur (minuti) · kind · place · note · st · r1/r2 (promemoria 24 h / 1 h inviati)
// byu: chi l'ha fissato, se diverso dal professionista (titolare o segreteria dello studio, vedi studio.js)
// st: set = fissato · ok = confermato dal cliente · mv = il cliente chiede di spostarlo · no = annullato dal cliente · x = annullato dal professionista
import {rl, proOf} from "./db.js";
import {J} from "./http.js";
import {cln} from "./sanitize.js";
import {push} from "./push.js";
import {canBook, studioTables} from "./studio.js";

const H = 36e5, D = 864e5;
export const KINDS = {vis: "Visita", ctl: "Controllo", all: "Allenamento", vid: "Videochiamata", alt: "Appuntamento"};
const LIVE = ["set", "ok", "mv"];

let ready = false;
async function T(env) {
  if (ready) return;
  for (const q of [
    "CREATE TABLE IF NOT EXISTS appt(id INTEGER PRIMARY KEY AUTOINCREMENT,pro INTEGER NOT NULL,client INTEGER NOT NULL,at INTEGER NOT NULL,dur INTEGER NOT NULL,kind TEXT NOT NULL,place TEXT,note TEXT,st TEXT NOT NULL,r1 INTEGER NOT NULL DEFAULT 0,r2 INTEGER NOT NULL DEFAULT 0,created INTEGER,upd INTEGER)",
    "CREATE INDEX IF NOT EXISTS appt_pro ON appt(pro,at)",
    "CREATE INDEX IF NOT EXISTS appt_cli ON appt(client,at)",
    "CREATE INDEX IF NOT EXISTS appt_at ON appt(at)",
  ]) await env.DB.prepare(q).run();
  try { await env.DB.prepare("ALTER TABLE appt ADD COLUMN byu INTEGER").run(); } catch (e) {}
  ready = true;
}

// "giovedì 18 dicembre alle 17:00" (ora italiana)
export function when(at, now = Date.now()) {
  const tz = "Europe/Rome", d = new Date(at),
    hm = d.toLocaleTimeString("it-IT", {timeZone: tz, hour: "2-digit", minute: "2-digit"}),
    day = x => new Date(x).toLocaleDateString("it-IT", {timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit"});
  if (day(at) == day(now)) return "oggi alle " + hm;
  if (day(at) == day(now + D)) return "domani alle " + hm;
  return d.toLocaleDateString("it-IT", {timeZone: tz, weekday: "long", day: "numeric", month: "long"}) + " alle " + hm;
}
const up = s => s.charAt(0).toUpperCase() + s.slice(1);

// GET appt/list → {pro:[...] (se sei un professionista), me:[...] (i tuoi appuntamenti come cliente)}
// POST appt/save {id?, client, at, dur, kind, place, note}   solo professionista
// POST appt/act {id, a}   cliente: ok | mv | no   ·   professionista: x (annulla)
export async function appt(env, p, m, body, me, host) {
  await T(env);
  const now = Date.now();
  if (p == "appt/list" && m == "GET") {
    const pr = await proOf(env, me.id);
    await studioTables(env);
    const mine = (await env.DB.prepare("SELECT a.id,a.pro,a.at,a.dur,a.kind,a.place,a.note,a.st,p.name AS pn,sm.col FROM appt a LEFT JOIN pros p ON p.uid=a.pro LEFT JOIN studio_m sm ON sm.uid=a.pro WHERE a.client=? AND a.at>? ORDER BY a.at LIMIT 60").bind(me.id, now - 30 * D).all()).results || [];
    const pa = pr ? (await env.DB.prepare("SELECT id,client,at,dur,kind,place,note,st FROM appt WHERE pro=? AND at>? AND at<? ORDER BY at LIMIT 400").bind(me.id, now - 30 * D, now + 400 * D).all()).results || [] : null;
    const mc = pr ? await env.DB.prepare("SELECT col FROM studio_m WHERE uid=?").bind(me.id).first() : null;
    return J({me: mine, pro: pa, col: mc && mc.col || null});
  }
  if (p == "appt/save" && m == "POST") {
    // di solito il professionista fissa i suoi; il titolare o la segreteria dello studio possono fissarli per un collega (body.pro)
    const P = Number(body.pro) || me.id, pr = await proOf(env, P);
    if (!pr) return J({e: P == me.id ? "Solo i professionisti possono fissare appuntamenti" : "Professionista non trovato"}, 403);
    if (P != me.id && !await canBook(env, me.id, P)) return J({e: "Non puoi gestire l’agenda di questo professionista"}, 403);
    if (!await rl(env, "ap:" + me.id, 300, D)) return J({e: "Troppe modifiche oggi: riprova domani"}, 429);
    const cid = Number(body.client), lk = await env.DB.prepare("SELECT status FROM links WHERE pro=? AND client=?").bind(P, cid).first();
    if (!lk) return J({e: "Cliente non trovato"}, 404);
    if (lk.status != "on") return J({e: "Collegamento in pausa"}, 400);
    const at = Math.round(Number(body.at)), dur = Math.round(Number(body.dur) || 60);
    if (!Number.isFinite(at) || at < now - 7 * D || at > now + 400 * D) return J({e: "Data non valida"}, 400);
    if (dur < 5 || dur > 480) return J({e: "Durata non valida"}, 400);
    const kind = Object.hasOwn(KINDS, body.kind) ? body.kind : "alt";
    const place = cln(String(body.place || "").trim().slice(0, 200)), note = cln(String(body.note || "").trim().slice(0, 300));
    const r1 = at - now <= 24 * H ? 1 : 0, r2 = at - now <= 65 * 60000 ? 1 : 0;
    let id = Number(body.id) || 0, old = null;
    // sovrapposizione con un altro appuntamento dello stesso professionista: si avvisa, si salva solo se confermato (force)
    if (!body.force) {
      const c = await env.DB.prepare("SELECT at,dur FROM appt WHERE pro=? AND id<>? AND st IN ('set','ok','mv') AND at<? AND at+dur*60000>? LIMIT 1").bind(P, id, at + dur * 60000, at).first();
      if (c) return J({e: "In quell’orario " + (P == me.id ? "hai" : "ha") + " già un appuntamento", clash: 1, at: c.at}, 409);
    }
    if (id) {
      old = await env.DB.prepare("SELECT * FROM appt WHERE id=? AND pro=?").bind(id, P).first();
      if (!old) return J({e: "Appuntamento non trovato"}, 404);
      if (old.client != cid) return J({e: "Il cliente non si può cambiare: annulla e creane uno nuovo"}, 400);
      await env.DB.prepare("UPDATE appt SET at=?,dur=?,kind=?,place=?,note=?,st='set',r1=?,r2=?,upd=?,byu=? WHERE id=? AND pro=?").bind(at, dur, kind, place, note, r1, r2, now, P == me.id ? null : me.id, id, P).run();
    } else {
      const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM appt WHERE pro=? AND at>?").bind(P, now).first();
      if (n && n.n >= 2000) return J({e: "Troppi appuntamenti futuri"}, 400);
      const r = await env.DB.prepare("INSERT INTO appt(pro,client,at,dur,kind,place,note,st,r1,r2,created,upd,byu) VALUES(?,?,?,?,?,?,?,'set',?,?,?,?,?)").bind(P, cid, at, dur, kind, place, note, r1, r2, now, now, P == me.id ? null : me.id).run();
      id = r.meta && r.meta.last_row_id;
    }
    if (P != me.id) await push(env, P, "📅 Agenda", (old ? "Spostato un tuo appuntamento a " : "Nuovo appuntamento in agenda: ") + when(at, now) + ".", "/?pro=1", host);
    if (cid != P) {
      const moved = old && old.at != at;
      await push(env, cid, "📅 " + pr.name, (old ? (moved ? "Appuntamento spostato: " : "Appuntamento aggiornato: ") : "Nuovo appuntamento: ") + when(at, now) + ". Confermalo nell’app.", "/?ap=1", host);
    }
    return J({ok: 1, id});
  }
  if (p == "appt/act" && m == "POST") {
    if (!await rl(env, "aa:" + me.id, 120, D)) return J({e: "Troppe richieste: riprova più tardi"}, 429);
    const id = Number(body.id), a = String(body.a || "");
    const x = await env.DB.prepare("SELECT * FROM appt WHERE id=?").bind(id).first();
    if (!x) return J({e: "Appuntamento non trovato"}, 404);
    const staff = x.pro != me.id && x.client != me.id && a == "x" && await canBook(env, me.id, x.pro);
    if (!x || (x.client != me.id && x.pro != me.id && !staff)) return J({e: "Appuntamento non trovato"}, 404);
    if ((x.pro == me.id || staff) && a == "x") {
      if (!LIVE.includes(x.st)) return J({ok: 1});
      await env.DB.prepare("UPDATE appt SET st='x',upd=? WHERE id=?").bind(now, id).run();
      const pr = await proOf(env, x.pro);
      if (staff) await push(env, x.pro, "📅 Agenda", "Annullato un tuo appuntamento di " + when(x.at, now) + ".", "/?pro=1", host);
      if (x.client != me.id && x.at > now) await push(env, x.client, "📅 " + (pr ? pr.name : "Il tuo professionista"), "Annullato l’appuntamento di " + when(x.at, now) + ".", "/?ap=1", host);
      return J({ok: 1});
    }
    if (x.client == me.id && ["ok", "mv", "no"].includes(a)) {
      if (!LIVE.includes(x.st)) return J({e: "Questo appuntamento è già stato annullato"}, 400);
      if (x.at < now) return J({e: "L’appuntamento è già passato"}, 400);
      await env.DB.prepare("UPDATE appt SET st=?,upd=? WHERE id=?").bind(a, now, id).run();
      if (x.pro != me.id) {
        const t = a == "ok" ? "✅ Appuntamento confermato" : a == "mv" ? "🔁 Chiede di spostare" : "❌ Appuntamento annullato";
        const b = "@" + me.username + (a == "ok" ? " ha confermato " : a == "mv" ? " chiede di spostare " : " ha annullato ") + "l’appuntamento di " + when(x.at, now) + ".";
        await push(env, x.pro, t, b, "/?pro=1", host);
      }
      return J({ok: 1});
    }
    return J({e: "Azione non valida"}, 400);
  }
  return null;
}

// Promemoria dal cron (ogni 5 minuti): il giorno prima e un'ora prima.
export async function apptCron(env, host) {
  await T(env);
  const now = Date.now();
  let n = 0;
  const name = async uid => { const p = await proOf(env, uid); return p ? p.name : "il tuo professionista"; };
  const due = async (col, from, to) => (await env.DB.prepare("SELECT * FROM appt WHERE st IN ('set','ok') AND " + col + "=0 AND at>? AND at<=? LIMIT 200").bind(from, to).all()).results || [];
  for (const x of await due("r1", now + 2 * H, now + 24 * H)) {
    const u = await env.DB.prepare("UPDATE appt SET r1=1 WHERE id=? AND r1=0").bind(x.id).run();
    if (!u.meta || !u.meta.changes) continue;
    if (x.client != x.pro) n += await push(env, x.client, "📅 Promemoria", up(when(x.at, now)) + " hai un appuntamento con " + await name(x.pro) + ".", "/?ap=1", host);
  }
  for (const x of await due("r2", now, now + 65 * 60000)) {
    const u = await env.DB.prepare("UPDATE appt SET r2=1,r1=1 WHERE id=? AND r2=0").bind(x.id).run();
    if (!u.meta || !u.meta.changes) continue;
    if (x.client != x.pro) n += await push(env, x.client, "⏰ Tra poco", "Alle " + when(x.at, now).split(" alle ")[1] + " hai un appuntamento con " + await name(x.pro) + ".", "/?ap=1", host);
    n += await push(env, x.pro, "⏰ Tra poco", "Alle " + when(x.at, now).split(" alle ")[1] + " hai un appuntamento in agenda.", "/?pro=1", host);
  }
  // pulizia: gli appuntamenti passati da più di 400 giorni non servono più
  const d = new Date(now);
  if (d.getUTCHours() == 3 && d.getUTCMinutes() < 5) await env.DB.prepare("DELETE FROM appt WHERE at<?").bind(now - 400 * D).run();
  return n;
}

export async function apptWipe(env, uid) {
  await T(env);
  await env.DB.prepare("DELETE FROM appt WHERE client=? OR pro=?").bind(uid, uid).run();
}
