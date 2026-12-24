// "Hai mangiato altro?": solo IA (Gemini, poi Workers AI), niente tabelle. Controlli che non dipendono dal modello, con l'IA simulata.
import test from "node:test";
import assert from "node:assert/strict";
import {makeEnv} from "./helpers.mjs";
import {aiFood, plaus, miClean} from "../lib/api/ai.js";
globalThis.fetch = async () => { throw new Error("rete disattivata nei test"); };
// Workers AI finto: restituisce sempre i cibi estratti
const fakeAI = items => ({run: async () => ({response: JSON.stringify({items})})});
// Gemini finto (formato chat completions)
const gem = (items, calls) => async (u) => { calls && calls.push(String(u)); return {ok: true, status: 200, json: async () => ({choices: [{message: {content: JSON.stringify({items})}}]})}; };
const MI = {fib: 0, zuc: 0, sat: 0.4, sal: 0.15, ca: 6, fe: 0.4, mg: 28, k: 370, zn: 0.7, va: 9, vc: 0, vd: 0.1, ve: 0.2, b12: 0.3, fol: 4, o3: 20};

test("con la chiave Gemini risponde Gemini per primo, con i micronutrienti, senza tabelle", async () => {
  const items = [{n: "Petto di pollo", en: "chicken breast raw", g: 200, gp: 100, pz: 2, q: "2 fettine", qd: true, mis: "pezzi", st: "crudo", un: "fettina", k100: 110, p100: 23, c100: 0, f100: 1.5, mi: {...MI, xx: 5}}];
  const calls = [], old = globalThis.fetch;
  globalThis.fetch = gem(items, calls);
  try {
    let wk = 0;
    const env = makeEnv({GEMINI_API_KEY: "test", AI: {run: async () => { wk++; return {response: "{}"}; }}});
    const r = await aiFood(env, "due fettine di petto di pollo");
    assert.equal(wk, 0, "Workers AI non serve se Gemini risponde");
    assert.equal(calls.length, 1, "una sola chiamata, nessuna ricerca nelle tabelle");
    assert.equal(new URL(calls[0]).hostname, "generativelanguage.googleapis.com");
    assert.equal(r[0].by, "gemini");
    assert.equal(r[0].src, "ai");
    assert.equal(r[0].k, 220);
    assert.equal(r[0].mi.k, 370);
    assert.equal(r[0].mi.xx, undefined, "chiavi sconosciute scartate");
  } finally { globalThis.fetch = old; }
});

test("se Gemini non risponde si passa a Workers AI, sempre senza tabelle", async () => {
  const old = globalThis.fetch;
  globalThis.fetch = async () => ({ok: false, status: 429, json: async () => ({})});
  try {
    const items = [{n: "Cassatelle di Agira", en: "sicilian pastry", g: 120, gp: 40, pz: 3, q: "3 cassatelle", qd: true, mis: "pezzi", k100: 420, p100: 7, c100: 55, f100: 19}];
    const env = makeEnv({GEMINI_API_KEY: "test", AI: fakeAI(items)});
    const r = await aiFood(env, "tre cassatelle di agira");
    assert.equal(r[0].by, "workers");
    assert.equal(r[0].n, "Cassatelle di Agira", "il nome resta quello dato dall'IA, nessuna voce di tabella");
    assert.equal(r[0].src, "ai");
    assert.equal(r[0].mi, null, "senza micronutrienti dal modello restano vuoti");
  } finally { globalThis.fetch = old; }
});

test("pasta al pesto senza grammi: valori del piatto pronto dell'IA, non segnati da controllare", async () => {
  const env = makeEnv({AI: fakeAI([{n: "Pasta al pesto", g: 280, gp: 280, q: "1 piatto", qd: false, mis: "piatto", st: "cotto", k100: 230, p100: 6, c100: 27, f100: 11}])});
  const r = await aiFood(env, "pasta al pesto");
  assert.ok(r[0].k > 450 && r[0].k < 800, "kcal " + r[0].k);
  assert.equal(r[0].chk, 0);
});

test("il vecchio errore (80 g × pasta cotta + pesto ≈ 210 kcal) viene segnalato da controllare", () => {
  assert.equal(plaus({n: "Pasta al pesto", g: 80, k100: 262, qd: false, mis: "piatto"}), 1);
  assert.equal(plaus({n: "Pasta al pesto", g: 280, k100: 230, qd: false, mis: "piatto"}), 0);
  assert.equal(plaus({n: "Pasta al pesto", g: 80, k100: 262, qd: true, mis: "piatto"}), 0, "se la quantità l'ha scritta l'utente non si discute");
});

test("micronutrienti: limiti, valori negativi e risposte incomplete", () => {
  assert.equal(miClean({...MI, vc: 99999}).vc, 2000);
  assert.equal(miClean({...MI, fe: -3}).fe, undefined);
  assert.equal(miClean({fib: 1, ca: 2}), null, "troppo pochi valori: meglio niente che metà");
});

test("ordine dei modelli: Gemini, poi Groq, poi Workers AI", async () => {
  const items = [{n: "Caffè espresso", g: 30, q: "1 tazzina", qd: true, mis: "liquido", k100: 2, p100: 0.1, c100: 0, f100: 0.2, mi: {...MI, caf: 210, ig: 0}, nova: 1, glu: false}];
  const calls = [], old = globalThis.fetch;
  globalThis.fetch = async (u) => { const h = new URL(String(u)).hostname; calls.push(h);
    if (h == "generativelanguage.googleapis.com") return {ok: false, status: 429, json: async () => ({})};
    return {ok: true, status: 200, json: async () => ({choices: [{message: {content: JSON.stringify({items})}}]})}; };
  try {
    let wk = 0;
    const env = makeEnv({GEMINI_API_KEY: "a", GROQ_API_KEY: "b", AI: {run: async () => { wk++; return {response: "{}"}; }}});
    const r = await aiFood(env, "un caffè");
    assert.deepEqual(calls, ["generativelanguage.googleapis.com", "api.groq.com"]);
    assert.equal(wk, 0, "Workers AI solo se anche Groq non risponde");
    assert.equal(r[0].by, "groq");
    assert.equal(r[0].mi.caf, 210);
    assert.equal(r[0].nova, 1);
    assert.equal(r[0].glu, false);
  } finally { globalThis.fetch = old; }
});

test("pasti del piano: micronutrienti dell'intero pasto, solo per gli id chiesti, limiti applicati", async () => {
  const {aiMeals} = await import("../lib/api/ai.js");
  const meals = [{id: "pr", g: 450, mi: {...MI, vc: 99999, fib: 9}, nova: 1}, {id: "intruso", g: 100, mi: MI}];
  const env = makeEnv({AI: {run: async () => ({response: JSON.stringify({meals})})}});
  const r = await aiMeals(env, [{id: "pr", t: "Pranzo: pollo 150 g, riso 80 g, zucchine", k: 600}]);
  assert.deepEqual(Object.keys(r), ["pr"], "gli id non chiesti si scartano");
  assert.equal(r.pr.fib, 9);
  assert.equal(r.pr.vc, 2000, "limite della vitamina C");
  assert.equal(r.pr.g, 450);
  assert.equal(r.pr.nv, 1);
  const none = await aiMeals(makeEnv({AI: {run: async () => ({response: "non json"})}}), [{id: "pr", t: "Pranzo", k: 500}]);
  assert.equal(none, null, "se l'IA non risponde il piano si salva senza stima");
});
