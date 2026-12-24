// Dopo la build: la v2 diventa l'app principale. Copia v2/index.html in elitegk-pwa/index.html (servita su /)
// con i percorsi relativi ("./bff.js", "./legacy.css", "./zeno2.js") resi assoluti su /v2/. La v1 resta su /v1/.
import {readFileSync, writeFileSync} from "node:fs";
const src = new URL("../../elitegk-pwa/v2/index.html", import.meta.url), dst = new URL("../../elitegk-pwa/index.html", import.meta.url);
const h = readFileSync(src, "utf8").replace(/(src|href)="\.\//g, '$1="/v2/');
if (/(src|href)="\.\//.test(h)) throw new Error("percorsi relativi rimasti");
writeFileSync(dst, h);
console.log("index.html di / = v2");
