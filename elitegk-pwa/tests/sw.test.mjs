// Il service worker deve elencare i file giusti con la versione giusta: se un file statico cambia senza rilanciare
// scripts/sw_build.mjs, gli utenti non ricevono l'aggiornamento. Questo test lo impedisce.
import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";

test("sw.js aggiornato con l'elenco dei file e la versione", () => {
  const out = execFileSync(process.execPath, ["scripts/sw_build.mjs", "--check"], {encoding: "utf8"});
  assert.match(out, /aggiornato/);
});

test("sw.js: niente cache per /api, HQ e accesso per l'équipe; aggiornamento solo su richiesta", () => {
  const sw = readFileSync("sw.js", "utf8");
  assert.match(sw, /NET_ONLY = \/\^\\\/\(api\\\/\|hq/);
  assert.doesNotMatch(sw.replace(/\/\/.*$/gm, ""), /addEventListener\("install"[^\n]*skipWaiting/);
  assert.match(sw, /e\.data\.t === "skip"\) self\.skipWaiting\(\)/);
});
