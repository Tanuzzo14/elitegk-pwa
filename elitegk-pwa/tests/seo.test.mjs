// Step 4 SEO e GEO: robots e sitemap, canonical, anteprime per le condivisioni, dati strutturati coerenti con la pagina,
// noindex per anteprime dei rami e copie (v1, /v2/), nessun carattere caricato da Google.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, existsSync, readdirSync} from "node:fs";
const {onRequest} = await import("../functions/_middleware.js");
const SITE = "https://elitegk-pwa.pages.dev";
const mw = (url, env = {}) => onRequest({request: new Request(url), env, next: async () => new Response("ok")});

test("robots.txt e sitemap.xml: sitemap dichiarata, API e pagine riservate escluse, solo pagine indicizzabili", () => {
  const r = readFileSync("robots.txt", "utf8"), s = readFileSync("sitemap.xml", "utf8");
  assert.match(r, new RegExp("Sitemap: " + SITE + "/sitemap.xml"));
  for (const p of ["/api/", "/hq", "/share"]) assert.ok(r.includes("Disallow: " + p), p);
  assert.ok(!/Disallow: \/v1\//.test(r), "la v1 non va bloccata: deve poter leggere il suo noindex");
  const locs = [...s.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, [SITE + "/", SITE + "/pro"]);
});

function head(f) { return readFileSync(f, "utf8").split("</head>")[0]; }
for (const [f, url, img] of [["index.html", SITE + "/", "og.png"], ["pro.html", SITE + "/pro", "og-pro.png"]]) {
  test(f + ": title, description, canonical, Open Graph, Twitter e JSON-LD valido", () => {
    const h = head(f);
    assert.match(h, /<html lang="it">/);
    assert.match(h, /<title>[^<]{20,70}<\/title>/);
    const d = /<meta name="description" content="([^"]+)">/.exec(h); assert.ok(d && d[1].length >= 70 && d[1].length <= 170, "description");
    assert.ok(h.includes(`<link rel="canonical" href="${url}">`), "canonical");
    for (const p of ["og:title", "og:description", "og:url", "og:image", "og:image:alt", "og:locale"]) assert.ok(h.includes(`property="${p}"`), p);
    assert.ok(h.includes(`content="${SITE}/${img}"`)); assert.ok(existsSync(img), img);
    assert.match(h, /name="twitter:card" content="summary_large_image"/);
    const ld = /<script type="application\/ld\+json">([^<]+)<\/script>/.exec(h); assert.ok(ld, "JSON-LD");
    const j = JSON.parse(ld[1]); assert.equal(j["@context"], "https://schema.org");
    assert.doesNotMatch(ld[1], /aggregateRating|"offers"/, "niente valutazioni o prezzi inventati");
  });
}

test("FAQ della pagina Pro: ogni domanda del JSON-LD è anche visibile nella pagina", () => {
  const t = readFileSync("pro.html", "utf8");
  const j = JSON.parse(/<script type="application\/ld\+json">([^<]+)<\/script>/.exec(t)[1]);
  const faq = j["@graph"].find((x) => x["@type"] === "FAQPage");
  assert.ok(faq.mainEntity.length >= 3);
  // testo visibile: si tolgono i tag finché non ne resta nessuno
  let body = t.split("</head>")[1];
  for (let prev = ""; prev !== body;) { prev = body; body = body.replace(/<[^>]*>/g, ""); }
  for (const q of faq.mainEntity) { assert.ok(body.includes(q.name), q.name); assert.ok(body.includes(q.acceptedAnswer.text.slice(0, 30)), q.name); }
  assert.doesNotMatch(t, /server in UE/, "affermazione non verificata tolta");
});

test("noindex: anteprime dei rami, v1 e /v2/; il dominio principale si indicizza", async () => {
  assert.equal((await mw(SITE + "/")).headers.get("x-robots-tag"), null);
  assert.equal((await mw(SITE + "/pro")).headers.get("x-robots-tag"), null);
  assert.equal((await mw("https://prova-v2.elitegk-pwa.pages.dev/")).headers.get("x-robots-tag"), "noindex");
  assert.equal((await mw(SITE + "/v1/")).headers.get("x-robots-tag"), "noindex");
  assert.equal((await mw(SITE + "/v2/")).headers.get("x-robots-tag"), "noindex");
  assert.equal((await mw(SITE + "/v2/assets/x.js")).headers.get("x-robots-tag"), null);
  assert.equal((await mw("https://ginofit.example/", {SITE_HOST: "ginofit.example"})).headers.get("x-robots-tag"), null, "dominio proprio con SITE_HOST");
  assert.match(readFileSync("v1/index.html", "utf8"), /<meta name="robots" content="noindex">/);
});

test("nessun carattere da Google Fonts (privacy e velocità): Space Grotesk servito dal sito, anche sulla pagina Pro", () => {
  for (const f of ["pro.html", "index.html", "_headers"]) { const hosts = new Set([...readFileSync(f, "utf8").matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((m) => m[1].toLowerCase())); for (const g of ["fonts.googleapis.com", "fonts.gstatic.com"]) assert.ok(!hosts.has(g), f + ": " + g); }
  assert.ok(existsSync("fonts/space-grotesk-latin-wght-normal.woff2") && existsSync("fonts/OFL-SpaceGrotesk.txt"));
  assert.match(readFileSync("pro.html", "utf8"), /url\(\/fonts\/space-grotesk-latin-wght-normal\.woff2\)/);
});

test("IndexNow: file della chiave alla radice, con dentro solo la chiave (Bing e gli altri motori ripassano prima)", () => {
  const f = readdirSync(".").filter((n) => /^[0-9a-f]{32}\.txt$/.test(n));
  assert.equal(f.length, 1);
  assert.equal(readFileSync(f[0], "utf8"), f[0].replace(".txt", ""));
});
