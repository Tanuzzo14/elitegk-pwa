"""Genera il grafo del progetto: docs/GRAFO.md (da leggere) e docs/grafo.json (da elaborare).

Uso (dalla radice del repo):  python elitegk-pwa/scripts/grafo.py
Rilancialo dopo ogni modifica: il grafo deve sempre corrispondere al codice.

Estrae, senza eseguire nulla:
- pagine HTML e script che caricano; file in cache del service worker
- per ogni file JS: funzioni e costanti globali (con riga), e da quali file sono usate
- endpoint API (/api/...): metodo, file e riga che li gestiscono, se serve il login, chi li chiama dal browser
- tabelle D1: dove sono create e quali file le leggono o scrivono
- secret e variabili d'ambiente (env.X), servizi esterni contattati, chiavi localStorage
- candidati a codice morto (funzioni definite e mai usate altrove)
"""
import json, os, re, sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # .../elitegk-pwa (l'app)
REPO = os.path.dirname(ROOT)
SKIP_DIRS = {"v2", "data", "pro-img", ".git", "node_modules", "docs"}


def rel(p):
    return os.path.relpath(p, REPO).replace(os.sep, "/")


def files(exts):
    out = []
    for d, ds, fs in os.walk(ROOT):
        ds[:] = sorted(x for x in ds if x not in SKIP_DIRS)
        for f in sorted(fs):
            if f.endswith(exts):
                out.append(os.path.join(d, f))
    return out


def read(p):
    with open(p, encoding="utf-8", errors="ignore") as fh:
        return fh.read()


def line_of(text, idx):
    return text.count("\n", 0, idx) + 1


JS = files((".js", ".mjs"))
HTML = files((".html",))
SRC = {p: read(p) for p in JS + HTML}

# ---------- simboli globali per file ----------
# dichiarazioni multiple sulla stessa riga: const A=..,B=..  (solo nomi in maiuscolo/brevi a inizio riga)
symbols = {}  # file -> [(name, line, kind)]
for p in JS:
    t = SRC[p]
    out = []
    for m in re.finditer(r"(?m)^(?:export\s+)?(async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(", t):
        out.append((m.group(2), line_of(t, m.start()), "fn"))
    for m in re.finditer(r"(?m)^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(async\s*)?(\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>", t):
        out.append((m.group(1), line_of(t, m.start()), "fn"))
    seen = {n for n, _, _ in out}
    for m in re.finditer(r"(?m)^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=", t):
        if m.group(1) not in seen:
            out.append((m.group(1), line_of(t, m.start()), "val"))
            seen.add(m.group(1))
    symbols[p] = sorted(out, key=lambda x: x[1])

# ---------- chi usa cosa ----------
word_cache = {p: set(re.findall(r"[A-Za-z_$][\w$]*", SRC[p])) for p in SRC}
count_cache = {}


def uses(name, p):
    key = (name, p)
    if key not in count_cache:
        count_cache[key] = len(re.findall(r"(?<![\w$.])" + re.escape(name) + r"(?![\w$])", SRC[p]))
    return count_cache[key]


used_by = {}
dead = []
for p, syms in symbols.items():
    for name, ln, kind in syms:
        if len(name) < 2:
            continue
        users = sorted(rel(q) for q in SRC if q != p and name in word_cache[q] and uses(name, q) > 0)
        used_by[(p, name)] = users
        if kind == "fn" and not users and uses(name, p) <= 1 and not name.startswith("on"):
            # usata solo nella sua definizione: candidata a codice morto (attenzione agli onclick nelle stringhe)
            if not any(name in SRC[q] for q in HTML):
                dead.append((rel(p), name, ln))

# ---------- endpoint API ----------
API_FILE = os.path.join(ROOT, "functions", "api", "[[path]].js")
endpoints = defaultdict(lambda: {"metodi": set(), "dove": set(), "login": None, "chiamato_da": set()})
api_src = [p for p in JS if "/lib/api/" in p.replace(os.sep, "/") or p == API_FILE]
auth_line = None
if os.path.exists(API_FILE):
    m = re.search(r"const me=await who\(", SRC[API_FILE])
    auth_line = line_of(SRC[API_FILE], m.start()) if m else None
EP_RE = re.compile(r'p\s*==\s*"([a-z0-9/_\-]+)"(?:\s*&&\s*m\s*==\s*"([A-Z]+)")?')
EP_PREFIX = re.compile(r'p\.startsWith\("([a-z0-9/_\-]+)"\)')
for p in api_src:
    t = SRC[p]
    for m in EP_RE.finditer(t):
        name, meth = m.group(1), m.group(2)
        if name in ("object", "string", "number", "function", "undefined", "boolean", "symbol", "bigint"):
            continue  # confronti con typeof, non endpoint
        ln = line_of(t, m.start())
        e = endpoints[name]
        if meth:
            e["metodi"].add(meth)
        e["dove"].add(f"{rel(p)}:{ln}")
        if p == API_FILE and auth_line:
            login = ln > auth_line
            e["login"] = login if e["login"] is None else (e["login"] or login)
        elif p != API_FILE:
            e["login"] = True if e["login"] is None else e["login"]
    for m in EP_PREFIX.finditer(t):
        e = endpoints[m.group(1) + "*"]
        e["dove"].add(f"{rel(p)}:{line_of(t, m.start())}")
CALL_RE = re.compile(r'\bapi0?\(\s*[`"\']([a-z0-9/_\-]+)')
for p in JS + HTML:
    if p in api_src:
        continue
    for m in CALL_RE.finditer(SRC[p]):
        name = m.group(1).rstrip("/")
        target = name if name in endpoints else next((k for k in endpoints if k.endswith("*") and name.startswith(k[:-1])), name)
        endpoints[target]["chiamato_da"].add(rel(p))
    for m in re.finditer(r'["\'`]/api/([a-z0-9/_\-]+)', SRC[p]):
        endpoints[m.group(1)]["chiamato_da"].add(rel(p))

# ---------- tabelle D1 ----------
tables = defaultdict(lambda: {"creata": set(), "usata_da": set()})
sql_files = [os.path.join(ROOT, "schema.sql")] if os.path.exists(os.path.join(ROOT, "schema.sql")) else []
for p in sql_files + api_src + [x for x in JS if "cron-worker" in x]:
    t = read(p) if p not in SRC else SRC[p]
    for m in re.finditer(r"CREATE TABLE(?: IF NOT EXISTS)?\s+([a-z_][a-z0-9_]*)", t, re.I):
        tables[m.group(1)]["creata"].add(f"{rel(p)}:{line_of(t, m.start())}")
for p in api_src:
    t = SRC[p]
    for m in re.finditer(r"\b(?:FROM|INTO|UPDATE|JOIN|TABLE)\s+([a-z_][a-z0-9_]*)", t):
        n = m.group(1)
        if n in tables or re.search(r"CREATE TABLE(?: IF NOT EXISTS)?\s+" + n + r"\b", " ".join(read(s) for s in sql_files)):
            tables[n]["usata_da"].add(rel(p))

# ---------- secret / env, servizi esterni, localStorage ----------
env_vars = defaultdict(set)
hosts = defaultdict(set)
lskeys = defaultdict(set)
for p in JS + HTML:
    t = SRC[p]
    for m in re.finditer(r"\benv\.([A-Z][A-Z0-9_]+|DB|AI|[a-z]\w*)\b", t):
        if m.group(1) not in ("ok",):
            env_vars[m.group(1)].add(rel(p))
    for m in re.finditer(r"https://([a-z0-9.\-]+\.[a-z]{2,})", t):
        h = m.group(1)
        if h not in ("www.w3.org",):
            hosts[h].add(rel(p))
    for m in re.finditer(r'\b(?:localStorage|sessionStorage|LST)\.(?:getItem|setItem|removeItem)\(\s*["\']([^"\']+)', t):
        lskeys[m.group(1)].add(rel(p))
for k in list(env_vars):
    if k[0].islower() and k not in ("ok",):
        del env_vars[k]

# ---------- pagine e service worker ----------
pages = {}
for p in HTML:
    pages[rel(p)] = re.findall(r'<script[^>]+src="([^"]+)"', SRC[p])
sw = SRC.get(os.path.join(ROOT, "sw.js"), "")
swv = re.search(r'const C="([^"]+)"', sw)
swf = re.search(r"F=\[([^\]]*)\]", sw)
sw_cache = re.findall(r'"([^"]+)"', swf.group(1)) if swf else []
workflows = sorted(os.listdir(os.path.join(REPO, ".github", "workflows"))) if os.path.isdir(os.path.join(REPO, ".github", "workflows")) else []

# ---------- uscita ----------
docs = os.path.join(ROOT, "docs")
os.makedirs(docs, exist_ok=True)
J = {
    "pagine": pages,
    "service_worker": {"versione_cache": swv.group(1) if swv else None, "file_in_cache": sw_cache},
    "workflow_github": workflows,
    "file": {rel(p): {"righe": SRC[p].count("\n") + 1, "byte": len(SRC[p].encode()),
                      "simboli": [{"nome": n, "riga": l, "tipo": k, "usato_da": used_by.get((p, n), [])} for n, l, k in symbols.get(p, [])]}
             for p in JS},
    "endpoint": {k: {"metodi": sorted(v["metodi"]), "dove": sorted(v["dove"]), "login": v["login"], "chiamato_da": sorted(v["chiamato_da"])}
                 for k, v in sorted(endpoints.items())},
    "tabelle_d1": {k: {"creata": sorted(v["creata"]), "usata_da": sorted(v["usata_da"])} for k, v in sorted(tables.items())},
    "env": {k: sorted(v) for k, v in sorted(env_vars.items())},
    "servizi_esterni": {k: sorted(v) for k, v in sorted(hosts.items())},
    "localStorage": {k: sorted(v) for k, v in sorted(lskeys.items())},
    "candidati_codice_morto": [{"file": f, "nome": n, "riga": l} for f, n, l in dead],
}
with open(os.path.join(docs, "grafo.json"), "w", encoding="utf-8") as fh:
    json.dump(J, fh, ensure_ascii=False, indent=1)

L = ["# Grafo del progetto (generato)", "",
     "> Generato da `elitegk-pwa/scripts/grafo.py`. Non modificare a mano: rilancia lo script dopo ogni modifica.",
     "> Panoramica, regole e flussi sono in `CLAUDE.md` alla radice del repo.", ""]
L += ["## Pagine e script caricati", ""]
for pg, sc in sorted(pages.items()):
    L.append(f"- `{pg}` → " + (", ".join(f"`{s}`" for s in sc) if sc else "(nessuno script esterno)"))
L += ["", f"Service worker: cache `{J['service_worker']['versione_cache']}` con {len(sw_cache)} file. Workflow GitHub: " + ", ".join(f"`{w}`" for w in workflows), ""]

L += ["## Endpoint API (`/api/<nome>`)", "",
      "`login`: sì = richiede sessione (dopo `who()` in `[[path]].js`). `dove` = file:riga che lo gestisce.", "",
      "| endpoint | metodi | login | dove | chiamato da |", "|---|---|---|---|---|"]
for k, v in J["endpoint"].items():
    if not v["dove"]:
        continue
    lg = "sì" if v["login"] else ("no" if v["login"] is False else "?")
    L.append(f"| `{k}` | {','.join(v['metodi']) or '-'} | {lg} | {'<br>'.join(v['dove'])} | {', '.join(v['chiamato_da']) or '-'} |")
orphan = [k for k, v in J["endpoint"].items() if not v["dove"]]
if orphan:
    L += ["", "Chiamati dal browser ma non trovati come endpoint diretti (gestiti da prefisso o modulo): " + ", ".join(f"`{x}`" for x in orphan)]

L += ["", "## Tabelle D1", "", "| tabella | creata in | usata da |", "|---|---|---|"]
for k, v in J["tabelle_d1"].items():
    L.append(f"| `{k}` | {'<br>'.join(v['creata']) or '-'} | {', '.join(v['usata_da']) or '-'} |")

L += ["", "## Secret e variabili d'ambiente (`env.X`)", "", "Valori solo nei secret di Cloudflare, mai nel repo.", ""]
for k, v in J["env"].items():
    L.append(f"- `{k}` — {', '.join(v)}")

L += ["", "## Servizi esterni contattati", ""]
for k, v in J["servizi_esterni"].items():
    L.append(f"- `{k}` — {', '.join(v)}")

L += ["", "## Chiavi localStorage", ""]
for k, v in J["localStorage"].items():
    L.append(f"- `{k}` — {', '.join(v)}")

L += ["", "## File JS: simboli globali", "",
      "Formato: `nome:riga` (← file che lo usano). Le funzioni senza freccia sono usate solo nel loro file.", ""]
for f, d in J["file"].items():
    L.append(f"### `{f}` ({d['righe']} righe, {d['byte'] // 1024} KB)")
    parts = []
    for s in d["simboli"]:
        u = s["usato_da"]
        parts.append(f"`{s['nome']}:{s['riga']}`" + (f" ← {', '.join(x.split('/')[-1] for x in u)}" if u else ""))
    L.append("; ".join(parts) if parts else "(nessun simbolo globale)")
    L.append("")

L += ["## Candidati codice morto", "",
      "Funzioni definite e mai richiamate altrove (verificare: possono essere usate dentro stringhe HTML generate, es. onclick).", ""]
for x in J["candidati_codice_morto"]:
    L.append(f"- `{x['file']}:{x['riga']}` `{x['nome']}`")
with open(os.path.join(docs, "GRAFO.md"), "w", encoding="utf-8") as fh:
    fh.write("\n".join(L) + "\n")
print("Scritti", rel(os.path.join(docs, "GRAFO.md")), "e", rel(os.path.join(docs, "grafo.json")),
      f"— {len(JS)} JS, {len(J['endpoint'])} endpoint, {len(J['tabelle_d1'])} tabelle, {len(dead)} candidati morti")
