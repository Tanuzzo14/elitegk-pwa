// Service worker di Gino Fit.
// - PRE: i file per aprire l'app senza rete (pagine /, /v1/, /offline/, motore, v2, caratteri, icone). Elenco e versione V
//   li scrive scripts/sw_build.mjs (lanciato da `npm run build`): non modificarli a mano.
// - Cache separate: "zf-pre-V" (installazione), "zf-rt-asset" (pezzi della v2 con l'impronta nel nome, non cambiano mai),
//   "zf-rt-img" (immagini e caratteri, al massimo 80 voci).
// - Strategie: pagine → prima la rete (al massimo 4 s), poi la copia salvata, poi la pagina offline; file salvati con
//   l'impronta nel nome, caratteri e immagini → dalla cache; gli altri file salvati (script e stili del motore) → prima
//   la rete, la copia solo senza rete; immagini e caratteri → cache subito e aggiornamento in sottofondo (stale-while-revalidate).
// - /api/ non passa mai di qui: i dati (anche sanitari) non finiscono nella cache del browser; l'app ha già la sua coda
//   per quando manca la rete. HQ e accesso per l'équipe: solo rete.
// - Aggiornamento: il service worker nuovo aspetta. L'app mostra «Nuova versione disponibile» e, se tocchi «Aggiorna»,
//   manda {t:"skip"}: solo allora si attiva e la pagina si ricarica una volta (vedi web/src/ui/Aggiorna.jsx).
/*PRE*/const V="6712509120f0",PRE=["/","/apple-touch-icon.png","/css/app.css","/favicon.png","/fonts/barlow-latin-400-normal.woff2","/fonts/barlow-latin-500-normal.woff2","/fonts/barlow-latin-600-normal.woff2","/fonts/barlow-semi-condensed-latin-500-normal.woff2","/fonts/barlow-semi-condensed-latin-600-normal.woff2","/fonts/space-grotesk-latin-ext-wght-normal.woff2","/fonts/space-grotesk-latin-wght-normal.woff2","/icon-192.png","/icon-512.png","/js/agenda.js","/js/app.js","/js/ath-defs.js","/js/cal.js","/js/consent.js","/js/core.js","/js/demo.js","/js/editor.js","/js/game.js","/js/icons.js","/js/pilot.js","/js/pro-client.js","/js/pro-clinic.js","/js/pro-desk.js","/js/pro-tools.js","/js/pro.js","/js/sheets.js","/js/studio.js","/js/views.js","/manifest.webmanifest","/offline/","/v1/","/v2/assets/ProgressBarMarkTooltip-CfEnpzAE.js","/v2/assets/SwipeActionsLayer-DvaTxIbV.js","/v2/assets/Tooltip-CAet1ego.js","/v2/assets/cutText-Dew5at9e.js","/v2/assets/index-C4yoFuNv.css","/v2/assets/index-D5gxq9lJ.js","/v2/bff.js","/v2/legacy.css","/v2/mascot/anger.webp","/v2/mascot/despair.webp","/v2/mascot/exhausted.webp","/v2/mascot/flex.webp","/v2/mascot/happiness.webp","/v2/mascot/idle.webp","/v2/mascot/joy.webp","/v2/mascot/portrait.webp","/v2/mascot/sadness.webp","/v2/mascot/thinking.webp","/v2/zeno2.js"];/*/PRE*/
const PC = "zf-pre-" + V, RA = "zf-rt-asset", RI = "zf-rt-img", OFF = "/offline/";
const FIXED_DIR = /^\/(?:v2\/assets|fonts|v2\/mascot)\//, FIXED_EXT = /\.(?:png|webp|svg|woff2)$/;
const NET_ONLY = /^\/(api\/|hq(\.html)?$|share(\.html)?$|cron-worker\/)/;

self.addEventListener("install", (e) => { e.waitUntil(caches.open(PC).then((c) => c.addAll(PRE))); });
self.addEventListener("activate", (e) => {
  // via le cache delle versioni vecchie (anche "zf-vNN" di prima); i pezzi della v2 si riprendono dalla nuova PRE
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== PC && x !== RI).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
// solo le pagine di questa app possono chiedere l'attivazione della versione nuova
self.addEventListener("message", (e) => { if (e.origin !== location.origin) return; if (e.data && e.data.t === "skip") self.skipWaiting(); });

const timeout = (p, ms) => new Promise((ok, ko) => { const t = setTimeout(() => ko(new Error("lento")), ms); p.then((r) => { clearTimeout(t); ok(r); }, (x) => { clearTimeout(t); ko(x); }); });
// quale pagina salvata può sostituire quella chiesta: / (anche /v2/ e i link con ?invite= ?studio= ?demo=) o /v1/
const shell = (path) => path.startsWith("/v1") ? "/v1/" : (path === "/" || path === "/index.html" || path.startsWith("/v2")) ? "/" : null;
const PLACE = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#1a1e28"/></svg>';
async function trim(name, max) { const c = await caches.open(name), k = await c.keys(); for (let i = 0; i < k.length - max; i++) await c.delete(k[i]); }

self.addEventListener("fetch", (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin || NET_ONLY.test(u.pathname)) {
    if (req.mode === "navigate" && u.origin === location.origin && !u.pathname.startsWith("/api/")) e.respondWith(fetch(req).catch(() => caches.match(OFF, {cacheName: PC})));
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(timeout(fetch(req), 4000).catch(async () => {
      const s = shell(u.pathname);
      return (s && await caches.match(s, {cacheName: PC})) || await caches.match(u.pathname, {cacheName: PC}) || caches.match(OFF, {cacheName: PC});
    }));
    return;
  }
  // file con l'impronta nel nome (pezzi della v2), caratteri e immagini non cambiano mai: dalla cache.
  // Gli altri file salvati (motore js/*.js, bff.js, css, manifest) hanno sempre lo stesso nome ma cambiano a ogni
  // versione: prima la rete, la copia salvata solo se la rete manca. Così una pagina nuova non riceve mai uno script
  // vecchio (era la causa della pagina nera: React nuovo con il bff.js della versione prima).
  if (PRE.includes(u.pathname)) {
    if (FIXED_DIR.test(u.pathname) || FIXED_EXT.test(u.pathname)) { e.respondWith(caches.match(u.pathname, {cacheName: PC}).then((r) => r || fetch(req))); return; }
    e.respondWith(fetch(req, {cache: "no-cache"}).catch(() => caches.match(u.pathname, {cacheName: PC}).then((r) => r || Response.error())));
    return;
  }
  if (u.pathname.startsWith("/v2/assets/")) {
    e.respondWith(caches.match(req, {cacheName: RA}).then((r) => r || fetch(req).then((n) => { if (n.ok) { const c = n.clone(); caches.open(RA).then((x) => x.put(req, c)); } return n; })));
    return;
  }
  if (req.destination === "image" || req.destination === "font") {
    e.respondWith(caches.open(RI).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((n) => { if (n.ok) { c.put(req, n.clone()); trim(RI, 80); } return n; });
      if (hit) { e.waitUntil(net.catch(() => 0)); return hit; }
      return net.catch(() => req.destination === "image" ? new Response(PLACE, {headers: {"content-type": "image/svg+xml"}}) : Response.error());
    }));
    return;
  }
  // il resto: rete, e se manca la copia già vista (mai la pagina dell'app al posto di uno script o di un dato)
  e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || Response.error())));
});

// notifiche: formato dichiarativo (Safari 18.4+ lo mostra da solo, gli altri browser passano di qui)
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = {notification: {title: "Gino Fit", body: e.data ? e.data.text() : ""}}; }
  const n = d.notification || d, url = n.navigate || n.url || "/";
  e.waitUntil(self.registration.showNotification(n.title || "Gino Fit", {body: n.body || "", icon: "/icon-192.png", badge: "/icon-192.png", tag: n.tag, data: {url}, lang: "it"}));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then((cs) => { for (const c of cs) { if ("focus" in c) { c.navigate && c.navigate(url); return c.focus(); } } return self.clients.openWindow(url); }));
});
