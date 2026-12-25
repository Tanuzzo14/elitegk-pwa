// Rigenera in sw.js l'elenco dei file da salvare sul telefono all'installazione (PRE) e la versione (V).
// V è l'impronta del contenuto di quei file: cambia da sola quando uno di loro cambia, così il service worker
// nuovo si installa e l'app mostra «Nuova versione disponibile». Niente più numeri da incrementare a mano.
// Uso: node scripts/sw_build.mjs        (lo lancia anche `npm run build` in web/)
//      node scripts/sw_build.mjs --check (esce con errore se sw.js non è aggiornato: lo usa il test)
import {readFileSync, writeFileSync, readdirSync, existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = (u) => u.endsWith("/") ? join(APP, u, "index.html") : join(APP, u);
// pagine dell'app: le loro risorse locali (src/href assoluti) entrano nell'elenco
const PAGES = ["/", "/v1/", "/offline/"];
const set = new Set([...PAGES, "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/favicon.png"]);
for (const p of PAGES) {
  // solo le risorse della pagina (script, stili, immagini), non i link ad altre pagine come /pro
  const h = readFileSync(file(p), "utf8").replace(/<a\b[^>]*>/gi, "");
  for (const m of h.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)) if (!m[1].startsWith("//")) set.add(m[1]);
}
// caratteri (li chiedono i CSS) e pezzi caricati dopo dalla v2 (import dinamici)
for (const f of readdirSync(join(APP, "fonts"))) if (f.endsWith(".woff2")) set.add("/fonts/" + f);
for (const f of readdirSync(join(APP, "v2", "assets"))) if (/\.(js|css)$/.test(f)) set.add("/v2/assets/" + f);
// immagini della mascotte (fornite dall'utente): servono anche senza rete
if (existsSync(join(APP, "v2", "mascot"))) for (const f of readdirSync(join(APP, "v2", "mascot"))) if (/\.(webp|png|svg)$/.test(f)) set.add("/v2/mascot/" + f);
const PRE = [...set].filter((u) => existsSync(file(u))).sort();
const missing = [...set].filter((u) => !existsSync(file(u)));
if (missing.length) { console.error("file citati ma assenti:", missing.join(", ")); process.exit(1); }
const hash = createHash("sha256");
for (const u of PRE) { hash.update(u + "\0"); hash.update(readFileSync(file(u))); }
const V = hash.digest("hex").slice(0, 12);
const line = `/*PRE*/const V="${V}",PRE=${JSON.stringify(PRE)};/*/PRE*/`;
const swp = join(APP, "sw.js"), sw = readFileSync(swp, "utf8");
const next = sw.replace(/\/\*PRE\*\/[\s\S]*?\/\*\/PRE\*\//, line);
if (process.argv.includes("--check")) {
  if (next !== sw) { console.error("sw.js non aggiornato: lancia node scripts/sw_build.mjs"); process.exit(1); }
  console.log("sw.js aggiornato, versione " + V + ", " + PRE.length + " file");
} else {
  writeFileSync(swp, next);
  console.log("sw.js: versione " + V + ", " + PRE.length + " file salvati all'installazione");
}
