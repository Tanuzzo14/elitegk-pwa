// D1 simulato su node:sqlite: stessa interfaccia usata dal server (prepare/bind/run/first/all, batch)
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
export function makeDB() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  const stmt = q => {
    let a = [];
    const o = {
      bind(...x) { a = x.map(v => v === undefined ? null : typeof v == "boolean" ? +v : v); return o; },
      async run() { const r = db.prepare(q).run(...a); return {success: true, meta: {changes: r.changes, last_row_id: Number(r.lastInsertRowid)}}; },
      async first(col) { const r = db.prepare(q).get(...a) || null; return col && r ? r[col] : r; },
      async all() { return {results: db.prepare(q).all(...a)}; },
    };
    return o;
  };
  return {raw: db, prepare: stmt, async batch(list) { const out = []; for (const s of list) out.push(await s.run()); return out; }};
}
