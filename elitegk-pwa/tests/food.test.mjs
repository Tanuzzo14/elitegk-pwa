// "Hai mangiato altro?": controlli che non dipendono dall'IA (crudo/cotto, buon senso), con l'IA simulata.
import test from "node:test";
import assert from "node:assert/strict";
import {makeEnv} from "./helpers.mjs";
import {aiFood, stPick, plaus} from "../lib/api/ai.js";
globalThis.fetch = async () => { throw new Error("rete disattivata nei test"); };
// IA finta: prima risposta = cibi estratti, seconda = scelta della voce di tabella
const fakeAI = (items, pickFn) => ({run: async (m, o) => {
  const sys = o.messages[0].content;
  if (sys.startsWith("Sei un nutrizionista italiano")) return {response: JSON.stringify({items})};
  const list = o.messages[1].content;
  return {response: JSON.stringify({pick: pickFn(list)})};
}});
const idx = (list, re) => { const m = list.split("\n").find(l => re.test(l)); return m ? +m.trim().split(")")[0] : -1; };

test("80 g di pasta a crudo: se l'IA sceglie la pasta cotta si usa la cruda", async () => {
  const env = makeEnv({AI: fakeAI([{n: "Pasta di semola", en: "pasta", fr: "pâtes", g: 80, gp: 80, q: "80 g", qd: true, mis: "piatto", st: "crudo", k100: 341, p100: 13, c100: 72, f100: 1.5}],
    list => [idx(list, /Pasta di semola, cotta/)])});
  const r = await aiFood(env, "80 g di pasta");
  assert.equal(r.length, 1);
  assert.ok(r[0].k > 250 && r[0].k < 300, "kcal " + r[0].k + " da " + r[0].d);
  assert.equal(r[0].src, "crea", "deve usare la voce CREA cruda");
  assert.doesNotMatch(r[0].d, /cott/);
});

test("pasta al pesto senza grammi: piatto pronto, mai i valori della pasta cruda", async () => {
  const env = makeEnv({AI: fakeAI([{n: "Pasta al pesto", en: "pasta with pesto", fr: "pâtes au pistou", g: 280, gp: 280, q: "1 piatto", qd: false, mis: "piatto", st: "cotto", k100: 230, p100: 6, c100: 27, f100: 11}],
    list => [idx(list, /\) \[CREA\] Pasta di semola —/)])});
  const r = await aiFood(env, "pasta al pesto");
  assert.ok(r[0].k > 450 && r[0].k < 800, "kcal " + r[0].k);
  assert.equal(r[0].chk, 0);
});

test("il vecchio errore (80 g × pasta cotta + pesto ≈ 210 kcal) viene segnalato da controllare", () => {
  assert.equal(plaus({n: "Pasta al pesto", g: 80, k100: 262, qd: false, mis: "piatto"}), 1);
  assert.equal(plaus({n: "Pasta al pesto", g: 280, k100: 230, qd: false, mis: "piatto"}), 0);
  assert.equal(plaus({n: "Pasta al pesto", g: 80, k100: 262, qd: true, mis: "piatto"}), 0, "se la quantità l'ha scritta l'utente non si discute");
});

test("stPick lascia stare i cibi dove crudo/cotto non conta", () => {
  const L = [{src: "crea", d: "Mela, fresca"}];
  assert.equal(stPick({n: "Mela", st: "crudo"}, L, 0), L[0]);
});

test("fettine di petto di pollo: se l'IA sceglie il patè o le fette biscottate resta la sua stima", async () => {
  const items = [{n: "Petto di pollo a fettine", en: "chicken breast raw", fr: "poulet blanc cru", pz: 2, gp: 100, g: 200, q: "2 fettine", qd: true, mis: "pezzi", st: "crudo", un: "fettina", k100: 110, p100: 23, c100: 0, f100: 1.5}];
  for (const re of [/Patè di pollo/, /Fette biscottate —/]) {
    const env = makeEnv({AI: fakeAI(items, list => [idx(list, re)])});
    const r = await aiFood(env, "due fettine di petto di pollo");
    assert.ok(r[0].k > 180 && r[0].k < 280, "kcal " + r[0].k + " da " + r[0].d);
  }
  const env = makeEnv({AI: fakeAI(items, list => [idx(list, /Pollo, petto, crudo/)])});
  const r = await aiFood(env, "due fettine di petto di pollo");
  assert.equal(r[0].src, "crea", "la voce giusta della tabella si usa");
  assert.equal(r[0].k, 200);
});

test("cassatelle di Agira: una voce «cassata» non sostituisce la stima dell'IA", async () => {
  const {agree} = await import("../lib/api/ai.js");
  const x = {n: "Cassatelle di Agira", en: "sicilian chocolate almond pastry", fr: "pâtisserie sicilienne", k100: 420};
  assert.equal(agree(x, {d: "Cassata siciliana", k100: 400}), false);
  assert.equal(agree(x, {d: "Cassatelle di Agira", k100: 430}), true);
  assert.equal(agree({n: "Petto di pollo", en: "chicken breast", k100: 110}, {d: "Chicken, broilers or fryers, breast, meat only, raw", k100: 120}), true);
});
