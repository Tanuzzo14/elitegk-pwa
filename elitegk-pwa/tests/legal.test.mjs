// Step 3: documenti legali presenti, marcati come bozza, raggiungibili dall'app; niente caselle già spuntate nei consensi.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";

test("informativa, termini e cookie: presenti, in italiano, marcati come bozza da far rivedere", () => {
  for (const d of ["privacy", "termini", "cookie"]) {
    const h = readFileSync(d + "/index.html", "utf8");
    assert.match(h, /<html lang="it">/, d);
    assert.match(h, /Bozza, non ancora valida/, d);
    assert.match(h, /professionista/, d);
    assert.match(h, /noindex/, d);
    assert.match(h, /Progetto in sviluppo/, d);
  }
  const term = readFileSync("termini/index.html", "utf8");
  assert.match(term, /non si può comprare nulla/, "termini: in fase di analisi nessuno compra");
});

test("link ai documenti: accesso e registrazione, pagina Pro, sezione Privacy e dati della v2", () => {
  const app = readFileSync("js/app.js", "utf8"), pro = readFileSync("pro.html", "utf8"), bff = readFileSync("v2/bff.js", "utf8");
  for (const p of ["/privacy/", "/termini/", "/cookie/"]) { assert.ok(app.includes(p), "app " + p); assert.ok(pro.includes(p), "pro " + p); assert.ok(bff.includes(p), "v2 " + p); }
  assert.match(bff, /onclick="exp\(\)"/); assert.match(bff, /onclick="delS\(\)"/);
});

test("consensi: nessuna casella già spuntata (consenso al professionista, conferma dei minorenni)", () => {
  const app = readFileSync("js/app.js", "utf8");
  for (const id of ["cns", "agc"]) {
    const m = new RegExp('id="' + id + '"[^>]*>').exec(app);
    assert.ok(m, id); assert.doesNotMatch(m[0], /checked/, id);
  }
  assert.match(app, /let AGE="";/, "età: nessuna scelta già fatta");
});

test("nessun cookie o servizio di tracciamento di terze parti nelle pagine", () => {
  const files = ["index.html", "v1/index.html", "pro.html", "share.html", ...readdirSync("js").map((f) => "js/" + f)];
  const T = /google-analytics|googletagmanager|gtag\(|facebook\.net|fbq\(|hotjar|clarity\.ms|matomo|plausible|segment\.com|mixpanel/i;
  for (const f of files) assert.doesNotMatch(readFileSync(f, "utf8"), T, f);
});
