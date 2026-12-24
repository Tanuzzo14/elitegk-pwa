// Copia css/app.css dell'app attuale con ogni regola limitata a .lg (le parti ospitate nella v2).
// Così lo stile vecchio non tocca i componenti Astryx e viceversa. Uscita: public/legacy.css (copiata nella build).
import postcss from "postcss";
import {readFileSync, writeFileSync} from "node:fs";
const src = readFileSync(new URL("../../elitegk-pwa/css/app.css", import.meta.url), "utf8");
const P = ".lg";
function scope(sel) {
  sel = sel.trim();
  // tema: :root[data-theme=…] resta su <html>, le variabili vanno su .lg
  let m = /^(:root(?:\[[^\]]*\]|:not\([^)]*\))*)\s*(.*)$/.exec(sel);
  if (m) {
    let rest = m[2];
    if (/^body\.desk\b/.test(rest)) return `${m[1]}.zfdesk ${P}${rest.replace(/^body\.desk/, "")}`;
    rest = rest.replace(/^(html|body)\b/, "");
    return rest ? `${m[1]} ${P} ${rest.trim()}`.replace(/\s+/g, " ").replace(` ${P} :`, ` ${P}:`) : `${m[1]} ${P}`;
  }
  if (/^body\.desk\b/.test(sel)) return `.zfdesk ${P}${sel.replace(/^body\.desk/, "")}`;
  if (/^body\.lock\b/.test(sel)) return sel; // si applica proprio a <body>
  if (/^(html|body)\b/.test(sel)) return P + sel.replace(/^(html|body)/, "");
  return `${P} ${sel}`;
}
const root = postcss.parse(src);
root.walkRules(r => {
  const p = r.parent;
  if (p && p.type === "atrule" && /keyframes/i.test(p.name)) return;
  r.selectors = r.selectors.flatMap((x) => {
    const s = scope(x), m = /^(\s*)(\.(?:fbc|tuo|calq|zht)\b.*)$/.exec(x.trim());
    // elementi che il motore aggiunge direttamente a <body>: il BFF dà loro la classe lg (vedi public/bff.js)
    return m ? [s, P + m[2]] : [s];
  });
});
root.walkAtRules("font-face", a => a.remove()); // i caratteri li carica già il tema Zeno
writeFileSync(new URL("../public/legacy.css", import.meta.url), "/* generato da scripts/legacy-css.mjs: non modificare */\n" + root.toString() + "\n/* parti ospitate dentro React: niente sfondo né margini da pagina intera */\n.lg.zh,.lg.zo{padding:0;background:transparent;min-height:0}\n.lg:where(.zx){padding:0;background:none}\n/* v2: anche le parti ospitate in Space Grotesk */\n.lg{font-family:\"Space Grotesk\",-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,sans-serif;--fh:\"Space Grotesk\",-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,sans-serif}\n.lg.zh>section:first-child,.lg.zh>.card:first-child{margin-top:0}\n/* v2: barra della demo a tutta larghezza senza sbordare, pulsanti grandi abbastanza per il dito, pagine ospitate sopra la barra in basso */\n.lg.zh>.dmb{margin:0}\n.lg .dmb button{min-height:36px;min-width:36px}\n.lg.zh>main{padding-bottom:112px}\n/* elenco clienti della scrivania: scorre dentro la sua scheda invece di allargare la pagina (su / il difetto c'è ancora) */\n.lg #nav[hidden],.lg #v[hidden]{display:none!important}\n.lg .dkt2{display:block;max-width:100%;overflow-x:auto}\n/* v2: stessa rampa «Ink» del tema Astryx anche nelle parti ospitate */\n:root[data-theme=\"dark\"] .lg{--bg:#0b0d14;--card:#11141c;--c2:#1a1e28;--tx:#eef0f5;--mu:#a3a9b8;--bd:rgba(238,240,245,.08);--trk:#1a1e28}\n:root[data-theme=\"light\"] .lg{--bg:#f5f7fa;--card:#fff;--c2:#eceff4;--tx:#111827;--mu:#4b5565;--bd:rgba(17,24,39,.08);--trk:#eceff4}\n");
console.log("legacy.css pronto");
