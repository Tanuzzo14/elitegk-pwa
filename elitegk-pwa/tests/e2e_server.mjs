// Server locale «come Cloudflare» per le prove da capo a fondo nel browser: file statici + middleware vero
// (functions/_middleware.js) + router API vero (functions/api/[[path]].js) con D1 simulato (tests/d1.mjs).
// Uso: node --import ./tests/register.mjs tests/e2e_server.mjs [porta]   (dalla cartella elitegk-pwa)
// Niente segreti veri: utente admin e pepe di prova solo per questo processo.
import http from "node:http";
import {readFile} from "node:fs/promises";
import {extname, join, normalize} from "node:path";
import {makeDB} from "./d1.mjs";
const {onRequest: api} = await import("../functions/api/[[path]].js");
const {onRequest: mw} = await import("../functions/_middleware.js");
const ROOT = new URL("..", import.meta.url).pathname;
const env = {DB: makeDB(), ADMIN_USER: "admin-e2e", ADMIN_PASSWORD: "Admin-E2E-Password-1", PW_PEPPER: "pepe-di-prova-e2e"};
const TYPES = {".html": "text/html; charset=utf-8", ".js": "application/javascript", ".mjs": "application/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml"};
async function asset(path) {
  // percorso dentro la cartella dell'app, poi lettura diretta (cartella → index.html, senza estensione → .html)
  const rel = normalize(decodeURIComponent(path)).replace(/^([/\\]|\.\.[/\\])+/, "");
  const base = join(ROOT, rel);
  if (!base.startsWith(ROOT)) return new Response("non trovato", {status: 404});
  for (const f of [base, join(base, "index.html"), base + ".html"]) {
    try { const b = await readFile(f); return new Response(b, {headers: {"content-type": TYPES[extname(f)] || "application/octet-stream", "cache-control": "public, max-age=0, must-revalidate"}}); }
    catch (e) { /* il prossimo */ }
  }
  return new Response("non trovato", {status: 404});
}
const port = +process.argv[2] || 8790;
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const url = "http://localhost:" + port + req.url;
  const headers = new Headers(); for (const [k, v] of Object.entries(req.headers)) headers.set(k, Array.isArray(v) ? v.join(",") : v);
  headers.set("cf-connecting-ip", "127.0.0.1");
  const ck = headers.get("cookie"); if (ck) headers.set("cookie", ck.replace(/(^|;\s*)e2e-sid=/, "$1__Host-sid="));
  const request = new Request(url, {method: req.method, headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks)});
  const u = new URL(url);
  const next = async () => u.pathname.startsWith("/api/") ? api({request, env, params: {}}) : asset(u.pathname);
  let r;
  try { r = await mw({request, env, next, params: {}}); } catch (e) { console.error("errore", String(req.method).replace(/\W/g, ""), u.pathname.replace(/[^\w/.-]/g, "_"), e && e.message); r = new Response("errore", {status: 500}); }
  if (u.pathname.startsWith("/api/") && r.status >= 400) console.log("api", String(req.method).replace(/\W/g, ""), u.pathname.replace(/[^\w/.-]/g, "_"), r.status);
  const h = {}; r.headers.forEach((v, k) => { h[k] = v; });
  const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
  // in locale si va su http: il cookie __Host-sid (che richiede Secure) diventa «e2e-sid» senza Secure, e torna
  // __Host-sid quando il browser lo rimanda. L'originale resta leggibile in x-e2e-set-cookie per controllarne gli attributi
  if (sc.length) { h["x-e2e-set-cookie"] = sc.join(" ,, "); h["set-cookie"] = sc.map((c) => c.replace(/^__Host-sid=/, "e2e-sid=").replace(/;\s*Secure/i, "")); }
  res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, () => console.log("pronto http://localhost:" + port));
