var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-uQxM28/functionsWorker-0.5607601412795828.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var J = /* @__PURE__ */ __name2((o, s = 200, h2 = {}) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "same-origin", "x-frame-options": "DENY", ...h2 } }), "J");
async function readJson(req, max) {
  const t = await req.text().catch(() => "");
  if (t.length > max) return null;
  if (!t) return {};
  try {
    const o = JSON.parse(t);
    return o && typeof o == "object" && !Array.isArray(o) ? o : {};
  } catch (e) {
    return {};
  }
}
__name(readJson, "readJson");
__name2(readJson, "readJson");
var KEY = /^[^<>"'`\\\u0000-\u001f]{1,80}$/;
function cln(v2, d = 0) {
  if (d > 14) return null;
  if (typeof v2 == "string") return v2.slice(0, 4e3).replace(/[<>`\\'"]/g, (c) => ({ "<": "\u2039", ">": "\u203A", "`": "\u2019", "\\": "/", "'": "\u2019", '"': "\u201D" })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  if (typeof v2 == "number") return Number.isFinite(v2) ? v2 : 0;
  if (typeof v2 == "boolean" || v2 === null) return v2;
  if (Array.isArray(v2)) return v2.slice(0, 5e3).map((x2) => cln(x2, d + 1));
  if (typeof v2 == "object") {
    const o = {};
    let n = 0;
    for (const k of Object.keys(v2)) {
      if (!KEY.test(k) || k == "__proto__" || k == "constructor" || k == "prototype") continue;
      if (++n > 5e3) break;
      o[k] = cln(v2[k], d + 1);
    }
    return o;
  }
  return null;
}
__name(cln, "cln");
__name2(cln, "cln");
var csv = /* @__PURE__ */ __name2((v2) => {
  v2 = String(v2 ?? "");
  return /^[=+\-@\t\r]/.test(v2) ? "'" + v2 : v2;
}, "csv");
var SC = /* @__PURE__ */ __name2((v2) => ["w", "m", "wm"].includes(v2) ? v2 : "wm", "SC");
var SPK = /^[a-z0-9_]{2,30}$/;
var DT = /^\d{4}-\d{2}-\d{2}$/;
function SUB(b2) {
  if (!b2 || typeof b2 != "object") return null;
  const price = Math.max(0, Math.min(1e5, Math.round((parseFloat(String(b2.price).replace(",", ".")) || 0) * 100) / 100)), per = b2.per == "p" ? "p" : "m", n = Math.max(1, Math.min(104, parseInt(b2.n) || 1)), u2 = b2.u == "w" ? "w" : "m";
  const start = DT.test(String(b2.start)) ? String(b2.start) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  let end = DT.test(String(b2.end)) ? String(b2.end) : null;
  if (!end) {
    const d = /* @__PURE__ */ new Date(start + "T12:00:00Z");
    if (u2 == "w") d.setUTCDate(d.getUTCDate() + 7 * n);
    else d.setUTCMonth(d.getUTCMonth() + n);
    d.setUTCDate(d.getUTCDate() - 1);
    end = d.toISOString().slice(0, 10);
  }
  return { price, per, n, u: u2, start, end };
}
__name(SUB, "SUB");
__name2(SUB, "SUB");
function INF(b2) {
  b2 = b2 || {};
  const s = /* @__PURE__ */ __name2((v2, n) => String(v2 || "").slice(0, n), "s"), o = { name: s(b2.name, 60), goal: s(b2.goal, 200), lim: s(b2.lim, 300) };
  if (b2.fp && typeof b2.fp == "object") o.fp = { t: (Array.isArray(b2.fp.t) ? b2.fp.t : []).map((x2) => String(x2).replace(/[^a-z0-9_]/g, "").slice(0, 24)).filter(Boolean).slice(0, 40), req: s(b2.fp.req, 800), cl: s(b2.fp.cl, 800) };
  if (b2.inj) o.inj = s(b2.inj, 400);
  return o;
}
__name(INF, "INF");
__name2(INF, "INF");
function INFM(old, b2) {
  let o = {};
  try {
    o = JSON.parse(old || "null") || {};
  } catch (e) {
  }
  const n = INF({ ...o, ...b2 || {} });
  return n;
}
__name(INFM, "INFM");
__name2(INFM, "INFM");
var today0 = /* @__PURE__ */ __name2(() => new Date(Date.now() + 36e5).toISOString().slice(0, 10), "today0");
var expd = /* @__PURE__ */ __name2((s) => {
  try {
    const o = JSON.parse(s || "null");
    return !!(o && o.end && o.end < today0());
  } catch (e) {
    return false;
  }
}, "expd");
var HB = /* @__PURE__ */ __name2((h2) => (Array.isArray(h2) ? h2 : []).slice(0, 20).map((x2) => ({ id: String(x2.id || "h" + Math.random().toString(36).slice(2, 7)).slice(0, 12), n: String(x2.n || "Abitudine").slice(0, 44), i: String(x2.i || "\u2733\uFE0F").slice(0, 4) })), "HB");
function PRF(b2) {
  b2 = b2 || {};
  const nt = Math.min(6, Math.max(1, parseInt(b2.nt) || 2)), team = [...new Set((Array.isArray(b2.team) ? b2.team : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 7))].slice(-nt);
  const mt = [...new Set((Array.isArray(b2.mt) ? b2.mt : Number.isInteger(b2.match) && b2.match >= 0 ? [b2.match] : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 7 && !team.includes(n)))].slice(0, 4);
  const HM = /^\d{1,2}:\d{2}$/, tm = /* @__PURE__ */ __name2((o) => {
    const r = {};
    if (o && typeof o == "object") {
      for (const k in o) if (/^[0-6]$/.test(k) && HM.test(String(o[k]))) r[k] = String(o[k]);
    }
    return r;
  }, "tm"), ov = {};
  if (b2.ov && typeof b2.ov == "object") {
    for (const k in b2.ov) if (/^[0-6]$/.test(k) && /^[\w-]{1,30}$/.test(String(b2.ov[k]))) ov[k] = String(b2.ov[k]);
  }
  return { sport: !!b2.sport, sp: SPK.test(String(b2.sp || "")) ? String(b2.sp) : "futsal", nt, team, mt, match: mt.length ? mt[0] : -1, tt: tm(b2.tt), mtt: tm(b2.mtt), ov };
}
__name(PRF, "PRF");
__name2(PRF, "PRF");
var E = new TextEncoder();
var b64 = /* @__PURE__ */ __name2((u2) => btoa(String.fromCharCode(...u2)), "b64");
var ub = /* @__PURE__ */ __name2((s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), "ub");
var eq = /* @__PURE__ */ __name2((a2, b2) => {
  a2 = E.encode(a2);
  b2 = E.encode(b2);
  let r = a2.length ^ b2.length;
  for (let i = 0; i < a2.length; i++) r |= a2[i] ^ (b2[i] || 0);
  return r === 0;
}, "eq");
async function pb(pw, salt) {
  const k = await crypto.subtle.importKey("raw", E.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return b64(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 1e5 }, k, 256)));
}
__name(pb, "pb");
__name2(pb, "pb");
var sha = /* @__PURE__ */ __name2(async (s) => b64(new Uint8Array(await crypto.subtle.digest("SHA-256", E.encode(s)))), "sha");
async function mk(env, u2, pw, prof) {
  const s = crypto.getRandomValues(new Uint8Array(16));
  const r = await env.DB.prepare("INSERT INTO users(username,salt,hash,profile,created) VALUES(?,?,?,?,?)").bind(u2, b64(s), await pb(pw, s), JSON.stringify(prof), Date.now()).run();
  return r.meta.last_row_id;
}
__name(mk, "mk");
__name2(mk, "mk");
var CK = "__Host-sid";
var CK_OLD = "sid";
var SESS_DAYS = 30;
async function sess(env, uid) {
  const t = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, "x");
  await env.DB.prepare("INSERT INTO sessions(th,uid,exp) VALUES(?,?,?)").bind(await sha(t), uid, Date.now() + SESS_DAYS * 864e5).run();
  return `${CK}=${t}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESS_DAYS * 86400}`;
}
__name(sess, "sess");
__name2(sess, "sess");
function sidOf(req) {
  const c = req.headers.get("cookie") || "", m2 = /(?:^|;\s*)__Host-sid=([^;]+)/.exec(c) || /(?:^|;\s*)sid=([^;]+)/.exec(c);
  return m2 ? m2[1] : null;
}
__name(sidOf, "sidOf");
__name2(sidOf, "sidOf");
var clearCk = /* @__PURE__ */ __name2(() => [`${CK}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`, `${CK_OLD}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`], "clearCk");
async function who(env, req) {
  const t = sidOf(req);
  if (!t) return null;
  return await env.DB.prepare("SELECT u.id,u.username,u.profile,s.th FROM sessions s JOIN users u ON u.id=s.uid WHERE s.th=? AND s.exp>?").bind(await sha(t), Date.now()).first();
}
__name(who, "who");
__name2(who, "who");
var COMMON = /* @__PURE__ */ new Set(["password", "password1", "password123", "12345678", "123456789", "1234567890", "qwertyui", "qwerty123", "11111111", "00000000", "iloveyou", "abcd1234", "asdfghjk", "juventus", "forzajuve", "forzanapoli", "forzainter", "forzamilan", "ciaociao", "passw0rd", "amoremio", "benvenuto", "zenofit1", "elitegk1"]);
function pwBad(u2, pw) {
  if (typeof pw != "string" || pw.length < 8) return "La password deve avere almeno 8 caratteri";
  if (pw.length > 200) return "Password troppo lunga";
  const l2 = pw.toLowerCase();
  if (u2 && (l2 == u2 || l2.includes(u2) && u2.length >= 4)) return "La password non pu\xF2 contenere il nome utente";
  if (COMMON.has(l2) || /^(.)\1+$/.test(pw) || /^(0123456789|123456789|12345678)/.test(pw)) return "Password troppo facile: usa una frase o mescola parole e numeri";
  return null;
}
__name(pwBad, "pwBad");
__name2(pwBad, "pwBad");
var DUMMY_SALT = new Uint8Array(16);
async function rl(env, k, max, win) {
  const now = Date.now();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS rl(k TEXT PRIMARY KEY,n INTEGER,t INTEGER)").run();
  const r = await env.DB.prepare("SELECT n,t FROM rl WHERE k=?").bind(k).first();
  if (!r || now - r.t > win) {
    await env.DB.prepare("INSERT INTO rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t").bind(k, now).run();
    return true;
  }
  if (r.n >= max) return false;
  await env.DB.prepare("UPDATE rl SET n=n+1 WHERE k=?").bind(k).run();
  return true;
}
__name(rl, "rl");
__name2(rl, "rl");
async function aud(env, uid, act, tgt) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER,uid INTEGER,act TEXT,tgt TEXT)").run();
    await env.DB.prepare("INSERT INTO audit(at,uid,act,tgt) VALUES(?,?,?,?)").bind(Date.now(), uid || 0, String(act).slice(0, 40), String(tgt ?? "").slice(0, 80)).run();
  } catch (e) {
  }
}
__name(aud, "aud");
__name2(aud, "aud");
var ready = false;
async function tables(env) {
  if (ready) return;
  for (const q of [
    "CREATE TABLE IF NOT EXISTS pros(uid INTEGER PRIMARY KEY,name TEXT,roles TEXT,created INTEGER)",
    "CREATE TABLE IF NOT EXISTS links(pro INTEGER NOT NULL,client INTEGER NOT NULL,scope TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'on',created INTEGER,PRIMARY KEY(pro,client))",
    "CREATE TABLE IF NOT EXISTS invites(code TEXT PRIMARY KEY,pro INTEGER NOT NULL,scope TEXT NOT NULL,label TEXT,created INTEGER,used_by INTEGER,used_at INTEGER)",
    "CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY AUTOINCREMENT,pro INTEGER NOT NULL,client INTEGER NOT NULL,dir TEXT NOT NULL,kind TEXT,text TEXT,created INTEGER,seen INTEGER DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS push_subs(endpoint TEXT PRIMARY KEY,uid INTEGER NOT NULL,p256dh TEXT,auth TEXT,created INTEGER)"
  ]) await env.DB.prepare(q).run();
  for (const q of ["ALTER TABLE links ADD COLUMN pause_by TEXT", "ALTER TABLE links ADD COLUMN sub TEXT", "ALTER TABLE links ADD COLUMN info TEXT", "ALTER TABLE invites ADD COLUMN data TEXT"]) try {
    await env.DB.prepare(q).run();
  } catch (e) {
  }
  ready = true;
}
__name(tables, "tables");
__name2(tables, "tables");
var code = /* @__PURE__ */ __name2(() => b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g, "").slice(0, 10), "code");
async function proOf(env, uid) {
  return await env.DB.prepare("SELECT * FROM pros WHERE uid=?").bind(uid).first();
}
__name(proOf, "proOf");
__name2(proOf, "proOf");
if (!globalThis.crypto?.subtle) throw new Error("Web Crypto API not available. Ensure you are using Node.js 20+ or a modern runtime with globalThis.crypto support.");
var g = globalThis.crypto;
var a = { getRandomValues(e) {
  return g.getRandomValues(e);
}, subtle: g.subtle };
var w = /* @__PURE__ */ __name2((e) => {
  let t = "";
  for (let n of new Uint8Array(e)) t += String.fromCharCode(n);
  return t;
}, "w");
var m = /* @__PURE__ */ __name2((e) => {
  let t = e.padEnd(e.length + (4 - (e.length % 4 || 4)) % 4, "=");
  if (typeof Buffer < "u") return Buffer.from(t, "base64").toString("binary");
  if (typeof atob == "function") return atob(t);
  let n = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=", r = "", o = 0;
  for (; o < t.length; ) {
    let i = n.indexOf(t.charAt(o++)), s = n.indexOf(t.charAt(o++)), c = n.indexOf(t.charAt(o++)), d = n.indexOf(t.charAt(o++)), y = i << 2 | s >> 4, p = (s & 15) << 4 | c >> 2, f = (c & 3) << 6 | d;
    r += String.fromCharCode(y), c !== 64 && (r += String.fromCharCode(p)), d !== 64 && (r += String.fromCharCode(f));
  }
  return r;
}, "m");
var v = /* @__PURE__ */ __name2((e) => l(`${m(u(e.x))}${m(u(e.y))}`), "v");
var h = /* @__PURE__ */ __name2((e) => {
  let t = e.reduce((o, i) => o + i.byteLength, 0), n = 0, r = new Uint8Array(t);
  for (let o of e) r.set(o, n), n += o.byteLength;
  return r;
}, "h");
var l = /* @__PURE__ */ __name2((e) => {
  let t = typeof e == "string" ? e : w(e), n;
  return typeof globalThis < "u" && "btoa" in globalThis ? n = globalThis.btoa(t) : n = Buffer.from(t, "binary").toString("base64"), n.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}, "l");
var u = /* @__PURE__ */ __name2((e) => {
  if (!e) throw new Error("Invalid input");
  return e.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - e.length % 4) % 4);
}, "u");
var E2 = /* @__PURE__ */ __name2((e) => {
  let t = u(e);
  if (typeof globalThis < "u" && "atob" in globalThis) {
    let n = globalThis.atob(t), r = new Uint8Array(n.length);
    for (let o = 0; o < n.length; o++) r[o] = n.charCodeAt(o);
    return r.buffer;
  }
  return Buffer.from(t, "base64").buffer;
}, "E");
var x = /* @__PURE__ */ __name2(async (e, t) => {
  let n = await a.subtle.deriveBits({ name: "ECDH", public: e }, t, 256);
  return a.subtle.importKey("raw", n, { name: "HKDF" }, false, ["deriveBits", "deriveKey"]);
}, "x");
var P = /* @__PURE__ */ __name2(async (e) => {
  let t = E2(e.auth);
  if (t.byteLength !== 16) throw new Error(`Incorrect auth length, expected 16 bytes but got ${t.byteLength}`);
  let n, r = u(e.p256dh);
  if (typeof globalThis < "u" && "atob" in globalThis) {
    let i = globalThis.atob(r);
    n = new Uint8Array(i.length);
    for (let s = 0; s < i.length; s++) n[s] = i.charCodeAt(s);
  } else n = new Uint8Array(Buffer.from(r, "base64"));
  if (n.byteLength !== 65) throw new Error(`Invalid p256dh key: expected 65 bytes but got ${n.byteLength} bytes`);
  if (n[0] !== 4) throw new Error(`Invalid p256dh key: expected uncompressed point format (0x04 prefix) but got 0x${n[0].toString(16).padStart(2, "0")}`);
  let o = await a.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: l(n.slice(1, 33)), y: l(n.slice(33, 65)), ext: true }, { name: "ECDH", namedCurve: "P-256" }, true, []);
  return { auth: t, p256: o };
}, "P");
var U = /* @__PURE__ */ __name2(async (e, t) => {
  let n = await a.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: e, info: new TextEncoder().encode("Content-Encoding: auth\0") }, t, 256);
  return a.subtle.importKey("raw", n, "HKDF", false, ["deriveBits"]);
}, "U");
var D = /* @__PURE__ */ __name2(async (e, t) => {
  let [n, r] = await Promise.all([a.subtle.exportKey("raw", e), a.subtle.exportKey("raw", t)]);
  return h([new TextEncoder().encode("P-256\0"), new Uint8Array([0, n.byteLength]), new Uint8Array(n), new Uint8Array([0, r.byteLength]), new Uint8Array(r)]);
}, "D");
var B = /* @__PURE__ */ __name2(async (e, t, n) => {
  let r = h([new TextEncoder().encode("Content-Encoding: nonce\0"), n]);
  return a.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: t, info: r }, e, 96);
}, "B");
var H = /* @__PURE__ */ __name2(async (e, t, n) => {
  let r = h([new TextEncoder().encode("Content-Encoding: aesgcm\0"), n]), o = await a.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: t, info: r }, e, 128);
  return a.subtle.importKey("raw", o, "AES-GCM", false, ["encrypt"]);
}, "H");
var K = 4078;
var b = 2;
var I = /* @__PURE__ */ __name2((e) => {
  let t = K - b;
  if (e.byteLength > t) throw new Error(`Payload too large. Maximum size is ${t} bytes, but received ${e.byteLength} bytes`);
  let n = K - b - e.byteLength, r = Math.min(100, n), o = r > 0 ? Math.floor(Math.random() * (r + 1)) : 0, i = new ArrayBuffer(b + o);
  return new DataView(i).setUint16(0, o), h([new Uint8Array(i), e]);
}, "I");
var A = /* @__PURE__ */ __name2(async (e, t, n, r) => {
  let o = await P(r.keys), i = await x(o.p256, e.privateKey), s = await U(o.auth, i), c = await D(o.p256, e.publicKey), d = await B(s, t, c), y = await H(s, t, c), p = new TextEncoder().encode(n), f = I(p);
  return a.subtle.encrypt({ name: "AES-GCM", iv: d }, y, f);
}, "A");
var S = /* @__PURE__ */ __name2(async (e, t) => {
  let r = l(JSON.stringify({ typ: "JWT", alg: "ES256" })), o = l(JSON.stringify(t)), i = `${r}.${o}`, s = await a.subtle.importKey("jwk", e, { name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]), c = await a.subtle.sign({ name: "ECDSA", hash: { name: "SHA-256" } }, s, new TextEncoder().encode(i)).then((d) => l(d));
  return `${r}.${o}.${c}`;
}, "S");
var T = /* @__PURE__ */ __name2(async (e, t, n, r) => {
  let o = await a.subtle.exportKey("raw", r).then((y) => l(y)), i = v(e.jwk), s = await S(e.jwk, e.jwt), c = { Encryption: `salt=${l(n)}`, "Crypto-Key": `dh=${o}`, "Content-Length": t.toString(), "Content-Type": "application/octet-stream", "Content-Encoding": "aesgcm", Authorization: `vapid t=${s}, k=${i}` }, d;
  return e.ttl !== void 0 && (c.TTL = e.ttl.toString()), e.topic !== void 0 && (c.Topic = e.topic), e.urgency !== void 0 && (c.Urgency = e.urgency), typeof Headers < "u" ? d = new Headers(c) : d = c, d;
}, "T");
var L = /* @__PURE__ */ __name2((e) => {
  if (e.kty !== "EC") throw new Error(`Invalid JWK: 'kty' must be 'EC', received '${e.kty ?? "undefined"}'`);
  if (e.crv !== "P-256") throw new Error(`Invalid JWK: 'crv' must be 'P-256', received '${e.crv ?? "undefined"}'`);
  if (!e.x || typeof e.x != "string") throw new Error("Invalid JWK: missing or invalid 'x' coordinate");
  if (!e.y || typeof e.y != "string") throw new Error("Invalid JWK: missing or invalid 'y' coordinate");
  if (!e.d || typeof e.d != "string") throw new Error("Invalid JWK: missing or invalid 'd' (private key)");
}, "L");
var $ = /* @__PURE__ */ __name2((e) => {
  let t;
  try {
    t = new URL(e);
  } catch {
    throw new Error(`Invalid subscription endpoint: '${e}' is not a valid URL`);
  }
  if (t.protocol !== "https:") throw new Error(`Invalid subscription endpoint: push endpoints must use HTTPS, received '${t.protocol}'`);
}, "$");
async function C({ privateJWK: e, message: t, subscription: n }) {
  let r;
  try {
    r = typeof e == "string" ? JSON.parse(e) : e;
  } catch {
    throw new Error("Invalid privateJWK: failed to parse JSON string");
  }
  L(r), $(n.endpoint);
  let o = 1440 * 60;
  if (t.options?.ttl && t.options.ttl > o) throw new Error("TTL must be less than 24 hours");
  let i = t.options?.ttl && t.options.ttl > 0 ? t.options.ttl : o, s = { aud: new URL(n.endpoint).origin, exp: Math.floor(Date.now() / 1e3) + i, sub: t.adminContact }, c = { jwk: r, jwt: s, payload: JSON.stringify(t.payload), ttl: i, ...t.options?.urgency && { urgency: t.options.urgency }, ...t.options?.topic && { topic: t.options.topic } }, d = a.getRandomValues(new Uint8Array(16)), y = await a.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), p = await A(y, d, c.payload, n), f = await T(c, p.byteLength, d, y.publicKey);
  return { endpoint: n.endpoint, body: p, headers: f };
}
__name(C, "C");
__name2(C, "C");
var PUSHH = /^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//;
async function push(env, uid, title, body, path, host) {
  if (!env.VAPID_PRIVATE_KEY) return 0;
  let jwk;
  try {
    jwk = JSON.parse(env.VAPID_PRIVATE_KEY);
  } catch (e) {
    return 0;
  }
  const subs = (await env.DB.prepare("SELECT * FROM push_subs WHERE uid=?").bind(uid).all()).results || [];
  let n = 0;
  for (const x2 of subs) {
    try {
      const r = await C({ privateJWK: jwk, subscription: { endpoint: x2.endpoint, keys: { p256dh: x2.p256dh, auth: x2.auth } }, message: { payload: { web_push: 8030, notification: { title, body, navigate: "https://" + host + (path || "/"), lang: "it", dir: "ltr" } }, adminContact: env.PUSH_CONTACT || "https://" + host, options: { ttl: 86400, urgency: "normal" } } });
      const res = await fetch(r.endpoint, { method: "POST", headers: r.headers, body: r.body });
      if (res.status == 404 || res.status == 410) await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=?").bind(x2.endpoint).run();
      else if (res.ok) n++;
    } catch (e) {
    }
  }
  return n;
}
__name(push, "push");
__name2(push, "push");
function forPro(data, scope) {
  let s = {};
  try {
    s = JSON.parse(data || "{}");
  } catch (e) {
  }
  for (const d in s.log || {}) {
    const g2 = s.log[d];
    if (!g2) continue;
    delete g2.j;
    if (scope == "w") {
      delete g2.m;
      delete g2.x;
    }
    if (scope == "m") {
      delete g2.e;
      delete g2.ws;
    }
  }
  if (scope == "m") s.lg = {};
  delete s.sp;
  delete s.rm;
  return s;
}
__name(forPro, "forPro");
__name2(forPro, "forPro");
function mergePlan(o, np, scope) {
  if (!(o.plan && typeof o.plan == "object") || scope == "wm") return np;
  const out = { ...o.plan }, keep = scope == "w" ? ["ex", "sessions", "week", "weeks", "prog", "sem", "tests", "gk", "wkt"] : ["meals", "ml", "sw", "mac", "sup", "shop", "kcal"];
  keep.forEach((k) => {
    if (k in np) out[k] = np[k];
  });
  ["name", "info", "goals", "focus", "reward", "rt"].forEach((k) => {
    if (k in np) out[k] = np[k];
  });
  return out;
}
__name(mergePlan, "mergePlan");
__name2(mergePlan, "mergePlan");
var AR = /* @__PURE__ */ __name2((s) => s == "wm" ? ["w", "m"] : [s], "AR");
var ARN = { w: "l\u2019allenamento", m: "l\u2019alimentazione" };
var sub = /* @__PURE__ */ __name2((s, x2) => {
  const r = AR(s).filter((k) => !AR(x2).includes(k));
  return r.length == 2 ? "wm" : r[0] || null;
}, "sub");
async function clash(env, client, pro, scope) {
  const L2 = (await env.DB.prepare("SELECT l.pro,l.scope,p.name FROM links l JOIN pros p ON p.uid=l.pro WHERE l.client=? AND l.pro<>? AND l.status='on'").bind(client, pro).all()).results || [];
  return L2.filter((l2) => AR(l2.scope).some((k) => AR(scope).includes(k))).map((l2) => ({ pro: l2.pro, name: l2.name, scope: l2.scope, areas: AR(l2.scope).filter((k) => AR(scope).includes(k)) }));
}
__name(clash, "clash");
__name2(clash, "clash");
async function cede(env, client, cl, scope, who2, host) {
  for (const c of cl) {
    const ns = sub(c.scope, scope);
    if (ns) await env.DB.prepare("UPDATE links SET scope=? WHERE pro=? AND client=?").bind(ns, c.pro, client).run();
    else await env.DB.prepare("UPDATE links SET status='off',pause_by='c' WHERE pro=? AND client=?").bind(c.pro, client).run();
    await push(env, c.pro, "Cambio nel team", "@" + who2 + " ha affidato " + c.areas.map((k) => ARN[k]).join(" e ") + " a un altro professionista.", "/?pro=1", host);
  }
}
__name(cede, "cede");
__name2(cede, "cede");
async function onRequest({ request: req, env }) {
  const url = new URL(req.url), p = url.pathname.replace(/^\/api\//, ""), m2 = req.method;
  if (m2 != "GET" && req.headers.get("origin") && new URL(req.headers.get("origin")).host !== url.host) return J({ e: "origin" }, 403);
  if (m2 != "GET" && req.headers.get("sec-fetch-site") == "cross-site") return J({ e: "origin" }, 403);
  if (+(req.headers.get("content-length") || 0) > 4e5) return J({ e: "big" }, 413);
  const ip = req.headers.get("cf-connecting-ip") || "x";
  try {
    let body = m2 == "GET" ? {} : await readJson(req, 4e5);
    if (body === null) return J({ e: "big" }, 413);
    {
      const raw = { p: body.p, n: body.n };
      body = cln(body) || {};
      for (const k in raw) if (raw[k] !== void 0) body[k] = typeof raw[k] == "string" ? raw[k].slice(0, 200) : "";
    }
    if (p == "cron") {
      if (!env.CRON_KEY || !eq(String(req.headers.get("x-cron") || ""), env.CRON_KEY)) return J({ e: "no" }, 403);
      await tables(env);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS rem_sent(uid INTEGER NOT NULL,id TEXT NOT NULL,at INTEGER,PRIMARY KEY(uid,id))").run();
      const now = Date.now(), rows = (await env.DB.prepare("SELECT uid,data FROM state WHERE uid IN (SELECT DISTINCT uid FROM push_subs)").all()).results || [];
      let n = 0, due = 0;
      for (const r of rows) {
        let o;
        try {
          o = JSON.parse(r.data);
        } catch (e) {
          continue;
        }
        for (const x2 of Array.isArray(o.rm) ? o.rm : []) {
          if (!x2 || !(x2.at <= now && x2.at > now - 20 * 6e4)) continue;
          const g2 = (o.log || {})[x2.ds] || {};
          if (x2.k == "wo" && (g2.ws || g2.e && Object.values(g2.e).some(Boolean))) continue;
          if (x2.k == "jd" && g2.jd) continue;
          if (x2.k == "m" && g2.m && g2.m[x2.s]) continue;
          if (x2.k == "su" && g2.su && g2.su[x2.s]) continue;
          if (x2.k == "rt" && g2.rt && g2.rt[x2.s]) continue;
          const ins = await env.DB.prepare("INSERT OR IGNORE INTO rem_sent(uid,id,at) VALUES(?,?,?)").bind(r.uid, String(x2.id), now).run();
          if (!ins.meta || !ins.meta.changes) continue;
          due++;
          n += await push(env, r.uid, String(x2.t || "Zeno \u{1F407}").slice(0, 90), String(x2.b || "").slice(0, 220), String(x2.p || "/").startsWith("/") ? x2.p : "/", env.APP_HOST || url.host);
        }
      }
      await env.DB.prepare("DELETE FROM rem_sent WHERE at<?").bind(now - 3 * 864e5).run();
      await env.DB.prepare("DELETE FROM sessions WHERE exp<?").bind(now).run();
      try {
        await env.DB.prepare("DELETE FROM rl WHERE t<?").bind(now - 864e5).run();
        await env.DB.prepare("DELETE FROM audit WHERE at<?").bind(now - 365 * 864e5).run();
      } catch (e) {
      }
      return J({ ok: 1, users: rows.length, due, sent: n });
    }
    const u2 = String(body.u || "").toLowerCase().trim(), pw = String(body.p || "");
    const adm = env.ADMIN_USER && env.ADMIN_PASSWORD && u2 === env.ADMIN_USER.toLowerCase();
    if (p == "login" && m2 == "POST") {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS login_fail(k TEXT PRIMARY KEY,n INTEGER NOT NULL,until INTEGER NOT NULL)").run();
      const ip2 = req.headers.get("cf-connecting-ip") || "?", keys = ["u:" + u2, "ip:" + ip2], now = Date.now();
      for (const k of keys) {
        const f = await env.DB.prepare("SELECT n,until FROM login_fail WHERE k=?").bind(k).first();
        if (f && f.until > now) return J({ e: "Troppi tentativi. Riprova tra " + Math.ceil((f.until - now) / 6e4) + " minuti." }, 429);
      }
      const fail = /* @__PURE__ */ __name2(async () => {
        for (const k of keys) {
          const lim = k[0] == "u" ? 5 : 20;
          const f = await env.DB.prepare("SELECT n FROM login_fail WHERE k=?").bind(k).first();
          const n = (f ? f.n : 0) + 1;
          await env.DB.prepare("INSERT INTO login_fail(k,n,until) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET n=excluded.n,until=excluded.until").bind(k, n >= lim ? 0 : n, n >= lim ? now + 15 * 6e4 : 0).run();
        }
      }, "fail");
      let row = await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(u2).first(), ok = false;
      if (adm) {
        ok = eq(pw, env.ADMIN_PASSWORD);
        if (ok && !row) {
          await mk(env, u2, crypto.randomUUID(), { sport: true, team: [1, 4], match: 0 });
          row = await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(u2).first();
        }
      } else if (row) ok = eq(await pb(pw, ub(row.salt)), row.hash);
      else await pb(pw, DUMMY_SALT);
      if (!ok) {
        await fail();
        return J({ e: "Credenziali errate" }, 401);
      }
      await env.DB.prepare("DELETE FROM login_fail WHERE k=?").bind("u:" + u2).run();
      await aud(env, row.id, "login", ip2);
      return J({ ok: 1 }, 200, { "set-cookie": await sess(env, row.id) });
    }
    if (p == "invite" && m2 == "GET") {
      await tables(env);
      if (!await rl(env, "ig:" + ip, 60, 36e5)) return J({ e: "Troppe richieste" }, 429);
      const i = await env.DB.prepare("SELECT i.scope,i.used_by,i.data,p.name FROM invites i JOIN pros p ON p.uid=i.pro WHERE i.code=?").bind(String(url.searchParams.get("c") || "")).first();
      let d = {};
      try {
        d = JSON.parse(i && i.data || "{}") || {};
      } catch (e) {
      }
      return i && !i.used_by ? J({ ok: 1, name: i.name, scope: i.scope, user: d.user || "", cname: d.info && d.info.name || "", ready: !!d.plan, sub: d.sub ? { n: d.sub.n, u: d.sub.u, start: d.sub.start, end: d.sub.end } : null }) : J({ e: "Invito non valido o gi\xE0 usato" }, 404);
    }
    if (p == "register" && m2 == "POST") {
      await tables(env);
      if (!await rl(env, "reg:" + ip, 10, 36e5)) return J({ e: "Troppi tentativi. Riprova pi\xF9 tardi." }, 429);
      let invOk = false;
      if (body.inv) {
        await tables(env);
        invOk = !!await env.DB.prepare("SELECT 1 FROM invites WHERE code=? AND used_by IS NULL").bind(String(body.inv)).first();
      }
      if (env.REGISTRATION == "closed" && !invOk) return J({ e: "Registrazioni chiuse" }, 403);
      if (!/^[a-z0-9_.-]{3,32}$/.test(u2)) return J({ e: "Utente 3-32 caratteri (a-z, 0-9, . _ -)" }, 400);
      {
        const bad = pwBad(u2, pw);
        if (bad) return J({ e: bad }, 400);
      }
      if (adm || await env.DB.prepare("SELECT 1 FROM users WHERE username=?").bind(u2).first()) return J({ e: "Utente non disponibile" }, 409);
      const id = await mk(env, u2, pw, PRF({ sport: !!body.sport, sp: "futsal", nt: 2, team: [1, 4], match: 0 }));
      await aud(env, id, "register", ip);
      return J({ ok: 1 }, 200, { "set-cookie": await sess(env, id) });
    }
    if (p == "waitlist" && m2 == "POST") {
      if (!await rl(env, "wl:" + ip, 20, 36e5)) return J({ e: "Troppe richieste. Riprova pi\xF9 tardi." }, 429);
      if (body.website) return J({ ok: 1 });
      const t = /* @__PURE__ */ __name2((k, n) => String(body[k] || "").trim().slice(0, n), "t");
      const w2 = { name: t("name", 80), contact: t("contact", 120), role: t("role", 10), city: t("city", 60), clients: t("clients", 20), price: t("price", 20), model: t("model", 30), tools: t("tools", 120), note: t("note", 400), follow: t("follow", 60), pain: t("pain", 240), hours: t("hours", 20), pilot: t("pilot", 40), interview: t("interview", 20), src: t("src", 40) };
      if (!w2.name || !w2.contact) return J({ e: "Inserisci nome e un contatto." }, 400);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS waitlist(id INTEGER PRIMARY KEY AUTOINCREMENT,created INTEGER NOT NULL,name TEXT,contact TEXT NOT NULL UNIQUE,role TEXT,city TEXT,clients TEXT,price TEXT,model TEXT,tools TEXT,note TEXT)").run();
      for (const c of ["follow", "pain", "hours", "pilot", "interview", "src"]) {
        try {
          await env.DB.prepare(`ALTER TABLE waitlist ADD COLUMN ${c} TEXT`).run();
        } catch (e) {
        }
      }
      await env.DB.prepare("INSERT INTO waitlist(created,name,contact,role,city,clients,price,model,tools,note,follow,pain,hours,pilot,interview,src) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(contact) DO UPDATE SET name=excluded.name,role=excluded.role,city=excluded.city,clients=excluded.clients,price=excluded.price,model=excluded.model,tools=excluded.tools,note=excluded.note,follow=excluded.follow,pain=excluded.pain,hours=excluded.hours,pilot=excluded.pilot,interview=excluded.interview,src=COALESCE(NULLIF(waitlist.src,''),excluded.src)").bind(Date.now(), w2.name, w2.contact, w2.role, w2.city, w2.clients, w2.price, w2.model, w2.tools, w2.note, w2.follow, w2.pain, w2.hours, w2.pilot, w2.interview, w2.src).run();
      return J({ ok: 1 });
    }
    const me = await who(env, req);
    if (!me) return J({ e: "auth" }, 401);
    const isAdm = !!(env.ADMIN_USER && me.username === env.ADMIN_USER.toLowerCase());
    if (p == "waitlist" && m2 == "GET") {
      if (!isAdm) return J({ e: "nf" }, 404);
      let rows = [];
      try {
        rows = (await env.DB.prepare("SELECT * FROM waitlist ORDER BY created DESC").all()).results || [];
      } catch (e) {
      }
      if (url.searchParams.get("csv")) {
        const c = ["data", "nome", "contatto", "ruolo", "citta", "clienti", "strumenti", "come_segue", "difficolta", "ore_settimana", "prezzo_mese", "modello", "pilota", "intervista", "provenienza", "note"], q = /* @__PURE__ */ __name2((v2) => '"' + csv(v2).replace(/"/g, '""') + '"', "q");
        const lines = [c.join(";")].concat(rows.map((r) => [new Date(r.created).toISOString().slice(0, 16).replace("T", " "), r.name, r.contact, r.role, r.city, r.clients, r.tools, r.follow, r.pain, r.hours, r.price, r.model, r.pilot, r.interview, r.src, r.note].map(q).join(";")));
        return new Response("\uFEFF" + lines.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=lista-attesa-pro.csv", "cache-control": "no-store" } });
      }
      return J({ rows });
    }
    await tables(env);
    if (p == "me") {
      const s = await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(me.id).first(), pr = await proOf(env, me.id);
      const pros = (await env.DB.prepare("SELECT l.pro,l.scope,l.status,l.sub,p.name,p.roles,(SELECT COUNT(*) FROM notes n WHERE n.pro=l.pro AND n.client=l.client AND n.dir='p2c' AND n.seen=0) un FROM links l JOIN pros p ON p.uid=l.pro WHERE l.client=? AND l.pro<>l.client").bind(me.id).all()).results || [];
      return J({ user: { username: me.username, admin: isAdm, pro: pr ? { name: pr.name, roles: pr.roles } : null, canPro: isAdm }, profile: JSON.parse(me.profile), state: s ? JSON.parse(s.data) : {}, pros, push: !!env.VAPID_PRIVATE_KEY });
    }
    if (p == "account/password" && m2 == "POST") {
      if (!await rl(env, "pw:" + me.id, 10, 36e5)) return J({ e: "Troppi tentativi: riprova tra un'ora" }, 429);
      if (isAdm) return J({ e: "La password dell\u2019amministratore si cambia dalle impostazioni di Cloudflare (ADMIN_PASSWORD)" }, 403);
      const row = await env.DB.prepare("SELECT salt,hash FROM users WHERE id=?").bind(me.id).first();
      if (!row || !eq(await pb(pw, ub(row.salt)), row.hash)) {
        await aud(env, me.id, "pw/fail", "");
        return J({ e: "La password attuale non \xE8 corretta" }, 401);
      }
      const np = String(body.n || ""), bad = pwBad(me.username, np);
      if (bad) return J({ e: bad }, 400);
      if (np === pw) return J({ e: "La nuova password \xE8 uguale a quella attuale" }, 400);
      const sl = crypto.getRandomValues(new Uint8Array(16));
      await env.DB.prepare("UPDATE users SET salt=?,hash=? WHERE id=?").bind(b64(sl), await pb(np, sl), me.id).run();
      await env.DB.prepare("DELETE FROM sessions WHERE uid=? AND th<>?").bind(me.id, me.th).run();
      await aud(env, me.id, "pw/change", "");
      return J({ ok: 1 });
    }
    if (p == "account/logout-all" && m2 == "POST") {
      await env.DB.prepare("DELETE FROM sessions WHERE uid=?").bind(me.id).run();
      await aud(env, me.id, "logout-all", "");
      const r = J({ ok: 1 });
      clearCk().forEach((c) => r.headers.append("set-cookie", c));
      return r;
    }
    if (p == "account/delete" && m2 == "POST") {
      if (!await rl(env, "del:" + me.id, 5, 36e5)) return J({ e: "Troppi tentativi" }, 429);
      if (isAdm) return J({ e: "L\u2019account amministratore non si pu\xF2 eliminare dall\u2019app" }, 403);
      const row = await env.DB.prepare("SELECT salt,hash FROM users WHERE id=?").bind(me.id).first();
      if (!row || !eq(await pb(pw, ub(row.salt)), row.hash)) return J({ e: "Password non corretta" }, 401);
      if (String(body.confirm || "").trim().toUpperCase() != "ELIMINA") return J({ e: "Scrivi ELIMINA per confermare" }, 400);
      await tables(env);
      const id = me.id;
      for (const q of ["DELETE FROM notes WHERE client=? OR pro=?", "DELETE FROM links WHERE client=? OR pro=?"]) await env.DB.prepare(q).bind(id, id).run();
      for (const q of ["DELETE FROM invites WHERE pro=?", "DELETE FROM pros WHERE uid=?", "DELETE FROM push_subs WHERE uid=?", "DELETE FROM sessions WHERE uid=?", "DELETE FROM state WHERE uid=?", "DELETE FROM users WHERE id=?"]) await env.DB.prepare(q).bind(id).run();
      await aud(env, id, "account/delete", "");
      const r = J({ ok: 1 });
      clearCk().forEach((c) => r.headers.append("set-cookie", c));
      return r;
    }
    if (p == "push/key") {
      if (!env.VAPID_PRIVATE_KEY) return J({ e: "off" }, 404);
      const k = JSON.parse(env.VAPID_PRIVATE_KEY), u8 = /* @__PURE__ */ __name2((s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "u8"), raw = new Uint8Array([4, ...u8(k.x), ...u8(k.y)]);
      return J({ key: b64(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") });
    }
    if (p == "push/sub" && m2 == "POST") {
      const e = String(body.endpoint || ""), k = body.keys || {};
      if (!PUSHH.test(e) || e.length > 800 || !k.p256dh || !k.auth || String(k.p256dh).length > 200 || String(k.auth).length > 100) return J({ e: "bad" }, 400);
      await env.DB.prepare("INSERT INTO push_subs(endpoint,uid,p256dh,auth,created) VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET uid=excluded.uid,p256dh=excluded.p256dh,auth=excluded.auth").bind(e, me.id, String(k.p256dh), String(k.auth), Date.now()).run();
      return J({ ok: 1 });
    }
    if (p == "push/unsub" && m2 == "POST") {
      await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=? AND uid=?").bind(String(body.endpoint || ""), me.id).run();
      return J({ ok: 1 });
    }
    if (p == "push/test" && m2 == "POST") {
      const n = await push(env, me.id, "Zeno \u{1F407}", "Le notifiche funzionano. Ci sentiamo quando c\u2019\xE8 qualcosa da fare.", "/", url.host);
      return J({ ok: 1, n });
    }
    if (p == "invite/accept" && m2 == "POST") {
      await aud(env, me.id, "invite/accept", body.code);
      const i = await env.DB.prepare("SELECT * FROM invites WHERE code=?").bind(String(body.code || "")).first();
      if (!i || i.used_by) return J({ e: "Invito non valido o gi\xE0 usato" }, 404);
      if (i.pro == me.id) return J({ e: "Non puoi accettare un tuo invito" }, 400);
      const cl = await clash(env, me.id, i.pro, i.scope);
      if (cl.length && !body.replace) return J({ e: "conflict", conflict: cl.map((c) => ({ name: c.name, areas: c.areas })) }, 409);
      if (cl.length) await cede(env, me.id, cl, i.scope, me.username, url.host);
      await env.DB.prepare("INSERT INTO links(pro,client,scope,status,created) VALUES(?,?,?,'on',?) ON CONFLICT(pro,client) DO UPDATE SET scope=excluded.scope,status='on',pause_by=NULL").bind(i.pro, me.id, i.scope, Date.now()).run();
      await env.DB.prepare("UPDATE invites SET used_by=?,used_at=? WHERE code=?").bind(me.id, Date.now(), i.code).run();
      let d = null;
      try {
        d = JSON.parse(i.data || "null");
      } catch (e) {
      }
      if (d) {
        const pr0 = await proOf(env, i.pro);
        if (d.sub || d.info) await env.DB.prepare("UPDATE links SET sub=?,info=? WHERE pro=? AND client=?").bind(d.sub ? JSON.stringify(SUB(d.sub)) : null, JSON.stringify(INF(d.info)), i.pro, me.id).run();
        if (d.profile && i.scope != "m") await env.DB.prepare("UPDATE users SET profile=? WHERE id=?").bind(JSON.stringify(PRF(d.profile)), me.id).run();
        if (d.plan && typeof d.plan == "object") {
          const row = await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(me.id).first();
          let o = {};
          try {
            o = JSON.parse(row ? row.data : "{}") || {};
          } catch (e) {
          }
          o.plan = mergePlan(o, d.plan, i.scope);
          o.planRev = (o.planRev || 0) + 1;
          o.planBy = pr0 && pr0.name;
          o.planAt = Date.now();
          if (Array.isArray(d.habits) && d.habits.length) {
            o.hb = HB(d.habits);
            o.planHb = o.planRev;
          }
          if (!o.v) o.v = 3;
          if (d.sub && d.sub.start && o.set) {
            o.set.ps = o.set.ps || d.sub.start;
          }
          await env.DB.prepare("INSERT INTO state(uid,data,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(me.id, JSON.stringify(o), Date.now()).run();
        }
      }
      await push(env, i.pro, "Nuovo cliente", "@" + me.username + " ha accettato il tuo invito.", "/?pro=1", url.host);
      const pr = await proOf(env, i.pro);
      return J({ ok: 1, name: pr && pr.name });
    }
    if (p == "notes" && m2 == "GET") {
      const r = (await env.DB.prepare("SELECT n.*,p.name FROM notes n JOIN pros p ON p.uid=n.pro WHERE n.client=? ORDER BY n.created DESC LIMIT 60").bind(me.id).all()).results || [];
      await env.DB.prepare("UPDATE notes SET seen=1 WHERE client=? AND dir='p2c'").bind(me.id).run();
      return J({ notes: r });
    }
    if (p == "note" && m2 == "POST") {
      if (!await rl(env, "nt:" + me.id, 60, 36e5)) return J({ e: "Hai inviato troppi messaggi: riprova tra poco" }, 429);
      const pro = Number(body.pro), l2 = await env.DB.prepare("SELECT * FROM links WHERE pro=? AND client=? AND status='on'").bind(pro, me.id).first();
      if (!l2) return J({ e: "nf" }, 404);
      const kind = ["dolore", "difficolta", "domanda", "cibo"].includes(body.kind) ? body.kind : "domanda", text = String(body.text || "").trim().slice(0, 500);
      if (!text) return J({ e: "Scrivi un messaggio" }, 400);
      await env.DB.prepare("INSERT INTO notes(pro,client,dir,kind,text,created) VALUES(?,?,'c2p',?,?,?)").bind(pro, me.id, kind, text, Date.now()).run();
      await push(env, pro, (kind == "dolore" ? "\u{1F534} " : kind == "difficolta" ? "\u{1F7E0} " : "\u{1F4AC} ") + "@" + me.username, text.slice(0, 120), "/?pro=1", url.host);
      return J({ ok: 1 });
    }
    if (p == "link/stop" && m2 == "POST") {
      await aud(env, me.id, "link/stop", body.pro);
      await env.DB.prepare("UPDATE links SET status='off',pause_by='c' WHERE pro=? AND client=?").bind(Number(body.pro), me.id).run();
      return J({ ok: 1 });
    }
    if (p == "pro/activate" && m2 == "POST") {
      if (!await rl(env, "pa:" + me.id, 10, 36e5)) return J({ e: "Troppi tentativi" }, 429);
      await aud(env, me.id, "pro/activate", "");
      if (!(isAdm || env.PRO_CODE && eq(String(body.code || ""), env.PRO_CODE))) return J({ e: "Codice non valido" }, 403);
      const roles = (Array.isArray(body.roles) ? body.roles : []).filter((r) => r == "pt" || r == "nu").join(",") || "pt", name = String(body.name || me.username).trim().slice(0, 60) || me.username;
      await env.DB.prepare("INSERT INTO pros(uid,name,roles,created) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,roles=excluded.roles").bind(me.id, name, roles, Date.now()).run();
      return J({ ok: 1 });
    }
    if (p == "pro" || p.startsWith("pro/")) {
      const pr = await proOf(env, me.id);
      if (!pr) return J({ e: "nf" }, 404);
      if (p == "pro" && m2 == "GET") {
        const cl = (await env.DB.prepare("SELECT l.client id,l.scope,l.status,l.pause_by pb,l.sub,l.info,l.created,(SELECT group_concat(p2.name||'|'||l2.scope,';') FROM links l2 JOIN pros p2 ON p2.uid=l2.pro WHERE l2.client=l.client AND l2.pro<>l.pro AND l2.status='on') team,u.username,u.profile,s.data,s.updated,(SELECT COUNT(*) FROM notes n WHERE n.pro=l.pro AND n.client=l.client AND n.dir='c2p' AND n.seen=0) un,(SELECT kind FROM notes n WHERE n.pro=l.pro AND n.client=l.client AND n.dir='c2p' AND n.seen=0 ORDER BY created DESC LIMIT 1) uk FROM links l JOIN users u ON u.id=l.client LEFT JOIN state s ON s.uid=l.client WHERE l.pro=? ORDER BY l.created").bind(me.id).all()).results || [];
        const inv = (await env.DB.prepare("SELECT code,scope,label,created,data FROM invites WHERE pro=? AND used_by IS NULL ORDER BY created DESC").bind(me.id).all()).results || [];
        return J({ pro: { name: pr.name, roles: pr.roles }, clients: cl.map((c) => ({ id: c.id, username: c.username, scope: c.scope, status: c.status, pb: c.pb, sub: JSON.parse(c.sub || "null"), info: JSON.parse(c.info || "null"), team: (c.team || "").split(";").filter(Boolean).map((x2) => {
          const [n, s] = x2.split("|");
          return { name: n, scope: s };
        }), since: c.created, updated: c.updated, un: c.un, uk: c.uk, profile: JSON.parse(c.profile || "{}"), state: forPro(c.data, c.scope) })), invites: inv.map((i) => {
          let d = null;
          try {
            d = JSON.parse(i.data || "null");
          } catch (e) {
          }
          return { code: i.code, scope: i.scope, label: i.label, created: i.created, data: d };
        }) });
      }
      const IDT = /* @__PURE__ */ __name2((b2) => {
        if (!b2 || typeof b2 != "object") return null;
        const d = { user: String(b2.user || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 32), info: INF(b2.info), sub: b2.sub ? SUB(b2.sub) : null, profile: b2.profile ? PRF(b2.profile) : null, habits: b2.habits ? HB(b2.habits) : null, plan: b2.plan && typeof b2.plan == "object" && typeof b2.plan.name == "string" ? b2.plan : null };
        return JSON.stringify(d).length < 16e4 ? d : false;
      }, "IDT");
      if (p == "pro/invite" && m2 == "POST") {
        const d = IDT(body.data);
        if (d === false) return J({ e: "Piano troppo grande" }, 413);
        if (d && d.user && await env.DB.prepare("SELECT 1 FROM users WHERE username=?").bind(d.user).first()) d.user = "";
        const c = code();
        await env.DB.prepare("INSERT INTO invites(code,pro,scope,label,created,data) VALUES(?,?,?,?,?,?)").bind(c, me.id, SC(body.scope), String(body.label || d && d.info.name || "").trim().slice(0, 40), Date.now(), d ? JSON.stringify(d) : null).run();
        return J({ ok: 1, code: c, user: d && d.user });
      }
      if (p == "pro/invite/data" && m2 == "POST") {
        const d = IDT(body.data);
        if (!d) return J({ e: "Dati non validi" }, 400);
        const r = await env.DB.prepare("UPDATE invites SET data=?,label=COALESCE(NULLIF(?,''),label) WHERE code=? AND pro=? AND used_by IS NULL").bind(JSON.stringify(d), d.info.name, String(body.code || ""), me.id).run();
        return r.meta && r.meta.changes ? J({ ok: 1 }) : J({ e: "Invito non trovato" }, 404);
      }
      if (p == "pro/invite/del" && m2 == "POST") {
        await env.DB.prepare("DELETE FROM invites WHERE code=? AND pro=? AND used_by IS NULL").bind(String(body.code || ""), me.id).run();
        return J({ ok: 1 });
      }
      if (p == "pro/grant" && m2 == "POST") {
        if (!isAdm) return J({ e: "Solo l\u2019amministratore" }, 403);
        await aud(env, me.id, "pro/grant", body.u);
        const cu = await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind(String(body.u || "").toLowerCase().trim()).first();
        if (!cu) return J({ e: "Utente non trovato" }, 404);
        const roles = (Array.isArray(body.roles) ? body.roles : []).filter((r) => r == "pt" || r == "nu").join(",") || "pt", name = String(body.name || cu.username).trim().slice(0, 60) || cu.username;
        await env.DB.prepare("INSERT INTO pros(uid,name,roles,created) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,roles=excluded.roles").bind(cu.id, name, roles, Date.now()).run();
        await push(env, cu.id, "\u{1F9D1}\u200D\u{1F3EB} Pannello Pro attivo", "Apri l\u2019app: in alto trovi il Pannello Pro per seguire i tuoi clienti.", "/?pro=1", url.host);
        return J({ ok: 1 });
      }
      if (p == "pro/self" && m2 == "POST") {
        await env.DB.prepare("INSERT INTO links(pro,client,scope,status,created) VALUES(?,?,'wm','on',?) ON CONFLICT(pro,client) DO UPDATE SET status='on'").bind(me.id, me.id, Date.now()).run();
        return J({ ok: 1 });
      }
      if (p == "pro/add" && m2 == "POST") {
        if (!isAdm) return J({ e: "Solo l\u2019amministratore pu\xF2 collegare utenti senza invito" }, 403);
        await aud(env, me.id, "pro/add", body.u);
        const cu = await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind(String(body.u || "").toLowerCase().trim()).first();
        if (!cu) return J({ e: "Utente non trovato" }, 404);
        const cl = await clash(env, cu.id, me.id, SC(body.scope));
        if (cl.length) return J({ e: "Per " + [...new Set(cl.flatMap((c) => c.areas))].map((k) => ARN[k]).join(" e ") + " \xE8 gi\xE0 seguito da " + cl.map((c) => c.name).join(", ") + ". Mandagli un invito: sceglier\xE0 lui." }, 409);
        await env.DB.prepare("INSERT INTO links(pro,client,scope,status,created) VALUES(?,?,?,'on',?) ON CONFLICT(pro,client) DO UPDATE SET scope=excluded.scope,status='on',pause_by=NULL").bind(me.id, cu.id, SC(body.scope), Date.now()).run();
        if (cu.id != me.id) await push(env, cu.id, "\u{1F91D} " + pr.name, "Ora ti segue su Zeno Fit: lo trovi in Impostazioni \u203A Il tuo team.", "/", url.host);
        return J({ ok: 1 });
      }
      const cid = Number(body.client || url.searchParams.get("c")), lk = await env.DB.prepare("SELECT * FROM links WHERE pro=? AND client=?").bind(me.id, cid).first();
      if (!lk) return J({ e: "nf" }, 404);
      if (p == "pro/notes" && m2 == "GET") {
        const r = (await env.DB.prepare("SELECT * FROM notes WHERE pro=? AND client=? ORDER BY created DESC LIMIT 60").bind(me.id, cid).all()).results || [];
        await env.DB.prepare("UPDATE notes SET seen=1 WHERE pro=? AND client=? AND dir='c2p'").bind(me.id, cid).run();
        return J({ notes: r });
      }
      if (p == "pro/msg" && m2 == "POST") {
        if (lk.status != "on") return J({ e: "Collegamento non attivo" }, 400);
        if (!await rl(env, "pm:" + me.id, 200, 36e5)) return J({ e: "Troppi messaggi: riprova tra poco" }, 429);
        const text = String(body.text || "").trim().slice(0, 500);
        if (!text) return J({ e: "Scrivi un messaggio" }, 400);
        await env.DB.prepare("INSERT INTO notes(pro,client,dir,kind,text,created) VALUES(?,?,'p2c','msg',?,?)").bind(me.id, cid, text, Date.now()).run();
        await push(env, cid, "\u{1F4AC} " + pr.name, text.slice(0, 120), "/?msg=1", url.host);
        return J({ ok: 1 });
      }
      if (p == "pro/plan" && m2 == "POST") {
        await aud(env, me.id, "pro/plan", cid);
        if (lk.status != "on") return J({ e: "Collegamento in pausa" }, 400);
        if (expd(lk.sub)) return J({ e: "Abbonamento scaduto: rinnovalo per modificare il piano" }, 403);
        const np = body.plan;
        const raw = JSON.stringify(np || null);
        if (!np || typeof np != "object" || typeof np.name != "string" || raw.length > 15e4) return J({ e: "Piano non valido" }, 400);
        const row = await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(cid).first();
        let o = {};
        try {
          o = JSON.parse(row ? row.data : "{}");
        } catch (e) {
        }
        const out = mergePlan(o, np, lk.scope);
        o.plan = out;
        o.planRev = (o.planRev || 0) + 1;
        o.planBy = pr.name;
        o.planAt = Date.now();
        if (Array.isArray(body.habits)) {
          o.hb = body.habits.slice(0, 20).map((h2) => ({ id: String(h2.id || "h" + Math.random().toString(36).slice(2, 7)).slice(0, 12), n: String(h2.n || "Abitudine").slice(0, 44), i: String(h2.i || "\u2733\uFE0F").slice(0, 4) }));
          o.planHb = o.planRev;
        }
        if (!o.v) {
          o.v = 3;
        }
        await env.DB.prepare("INSERT INTO state(uid,data,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(cid, JSON.stringify(o), Date.now()).run();
        if (cid != me.id) await push(env, cid, "\u{1F4CB} " + pr.name, "Ho aggiornato il tuo piano: aprilo per vedere le novit\xE0.", "/", url.host);
        return J({ ok: 1, planRev: o.planRev });
      }
      if (p == "pro/profile" && m2 == "POST") {
        await aud(env, me.id, "pro/profile", cid);
        if (lk.status != "on" || lk.scope == "m") return J({ e: "Non segui l\u2019allenamento di questo cliente" }, 403);
        await env.DB.prepare("UPDATE users SET profile=? WHERE id=?").bind(JSON.stringify(PRF(body)), cid).run();
        return J({ ok: 1 });
      }
      if (p == "pro/sub" && m2 == "POST") {
        await aud(env, me.id, "pro/sub", cid);
        const s = body.sub === null ? null : SUB(body.sub);
        await env.DB.prepare("UPDATE links SET sub=?,info=COALESCE(?,info) WHERE pro=? AND client=?").bind(s ? JSON.stringify(s) : null, body.info ? JSON.stringify(INFM(lk.info, body.info)) : null, me.id, cid).run();
        if (s && cid != me.id && body.notify) await push(env, cid, "\u2705 " + pr.name, "Percorso rinnovato" + (s.end ? " fino al " + s.end.split("-").reverse().join("/") : "") + ".", "/", url.host);
        return J({ ok: 1 });
      }
      if (p == "pro/info" && m2 == "POST") {
        await aud(env, me.id, "pro/info", cid);
        if (!body.info || typeof body.info != "object") return J({ e: "Dati non validi" }, 400);
        const inf = INFM(lk.info, body.info);
        await env.DB.prepare("UPDATE links SET info=? WHERE pro=? AND client=?").bind(JSON.stringify(inf), me.id, cid).run();
        return J({ ok: 1, info: inf });
      }
      if (p == "pro/link" && m2 == "POST") {
        if (body.status == "off") {
          await env.DB.prepare("UPDATE links SET status='off',pause_by='p' WHERE pro=? AND client=?").bind(me.id, cid).run();
          return J({ ok: 1 });
        }
        if (lk.pause_by == "c") return J({ e: "Il cliente ha interrotto il collegamento: per riprendere mandagli un nuovo invito." }, 403);
        const cl = await clash(env, cid, me.id, lk.scope);
        if (cl.length) return J({ e: "Nel frattempo " + cl.map((c) => c.name).join(", ") + " segue questo cliente per " + [...new Set(cl.flatMap((c) => c.areas))].map((k) => ARN[k]).join(" e ") + "." }, 409);
        await env.DB.prepare("UPDATE links SET status='on',pause_by=NULL WHERE pro=? AND client=?").bind(me.id, cid).run();
        return J({ ok: 1 });
      }
      return J({ e: "nf" }, 404);
    }
    if (p == "state" && m2 == "PUT") {
      let back = null;
      const ex = await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(me.id).first();
      if (ex) {
        let o = {};
        try {
          o = JSON.parse(ex.data);
        } catch (e) {
        }
        if ((o.planRev || 0) > (body.planRev || 0)) {
          body.plan = o.plan;
          body.planRev = o.planRev;
          body.planBy = o.planBy;
          body.planAt = o.planAt;
          if (o.planHb) {
            body.hb = o.hb;
            body.planHb = o.planHb;
          }
          back = { plan: o.plan, planRev: o.planRev, planBy: o.planBy, planAt: o.planAt, hb: o.planHb ? o.hb : null };
        }
      }
      const d = JSON.stringify(body);
      if (d.length > 2e5) return J({ e: "big" }, 413);
      await env.DB.prepare("INSERT INTO state(uid,data,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(me.id, d, Date.now()).run();
      return J({ ok: 1, ...back || {} });
    }
    if (p == "profile" && m2 == "PUT") {
      const pr = PRF(body);
      await env.DB.prepare("UPDATE users SET profile=? WHERE id=?").bind(JSON.stringify(pr), me.id).run();
      return J({ ok: 1 });
    }
    if (p == "logout" && m2 == "POST") {
      const t = sidOf(req);
      if (t) await env.DB.prepare("DELETE FROM sessions WHERE th=?").bind(await sha(t)).run();
      const r = J({ ok: 1 });
      clearCk().forEach((c) => r.headers.append("set-cookie", c));
      return r;
    }
    return J({ e: "nf" }, 404);
  } catch (e) {
    return J({ e: "server" }, 500);
  }
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
var HIDE = /^\/(cron-worker|lib)\/|^\/(schema\.sql|README\.md|wrangler\.toml|\.git)/i;
async function onRequest2({ request, next }) {
  const u2 = new URL(request.url);
  if (HIDE.test(u2.pathname)) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain" } });
  return next();
}
__name(onRequest2, "onRequest2");
__name2(onRequest2, "onRequest");
var routes = [
  {
    routePath: "/api/:path*",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/",
    mountPath: "/",
    method: "",
    middlewares: [onRequest2],
    modules: []
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code2 = str.charCodeAt(j);
        if (
          // `0-9`
          code2 >= 48 && code2 <= 57 || // `A-Z`
          code2 >= 65 && code2 <= 90 || // `a-z`
          code2 >= 97 && code2 <= 122 || // `_`
          code2 === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x2) {
    return x2;
  } : _a;
  return function(pathname) {
    var m2 = re.exec(pathname);
    if (!m2)
      return false;
    var path = m2[0], index = m2.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m2[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m2[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m2[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m2.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x2) {
    return x2;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-C92Ig4/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../../../../tmp/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-C92Ig4/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.5607601412795828.js.map
