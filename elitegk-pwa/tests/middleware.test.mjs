import test from "node:test";
import assert from "node:assert/strict";
import {makeEnv, call, user} from "./helpers.mjs";
const {onRequest} = await import("../functions/_middleware.js");
const page = async (env, path, cookie) => {
  const h = {}; if (cookie) h.cookie = cookie;
  const r = await onRequest({request: new Request("https://app.test" + path, {headers: h}), env, next: async () => new Response("ok")});
  return r.status;
};
test("file tecnici nascosti", async () => {
  const env = makeEnv();
  for (const p of ["/lib/api/auth.js", "/scripts/grafo.py", "/docs/GRAFO.md", "/tests/api.test.mjs", "/schema.sql", "/README.md", "/cron-worker/worker.js"]) assert.equal(await page(env, p), 404, p);
  for (const p of ["/", "/js/app.js", "/pro.html", "/share.html"]) assert.equal(await page(env, p), 200, p);
});
test("cabina di regia solo per l'amministratore", async () => {
  const env = makeEnv(), a = await user(env, "curioso");
  assert.equal(await page(env, "/hq.html"), 404);
  assert.equal(await page(env, "/js/hq.js", a.cookie), 404);
  const r = await call(env, "login", {method: "POST", body: {u: env.ADMIN_USER, p: env.ADMIN_PASSWORD}, ip: "9.9.9.9"});
  assert.equal(r.s, 200, JSON.stringify(r.d));
  assert.equal(await page(env, "/hq.html", r.cookie), 200);
});
