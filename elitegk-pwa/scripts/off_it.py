"""Aggiorna lib/data/off-it.json: i prodotti più scansionati venduti in Italia, da Open Food Facts.

Fonte: esportazione Parquet ufficiale su Hugging Face (openfoodfacts/product-database),
il canale indicato da Open Food Facts per gli scarichi in blocco (non l'API).
Dati: © Open Food Facts contributors, licenza Open Database License (ODbL).

Uso:  python off_it.py <file di uscita> [quanti prodotti, default 5000] [file parquet locale facoltativo]
Esce con errore (e lascia il file vecchio) se il risultato è sospetto.
"""
import json, os, subprocess, sys

import duckdb

OUT = sys.argv[1]
N = int(sys.argv[2]) if len(sys.argv) > 2 else 5000
LOCAL = sys.argv[3] if len(sys.argv) > 3 else None
REMOTE = ["hf://datasets/openfoodfacts/product-database/food.parquet",
          "https://huggingface.co/datasets/openfoodfacts/product-database/resolve/main/food.parquet"]
MIN_ROWS = min(1000, N // 2)

SQL = """
WITH p AS (
  SELECT code,
    coalesce(list_filter(product_name, lambda x: x.lang = 'it')[1].text, list_filter(product_name, lambda x: x.lang = 'main')[1].text) AS name,
    trim(split_part(coalesce(brands, ''), ',', 1)) AS brand,
    coalesce(list_filter(nutriments, lambda x: x.name = 'energy-kcal')[1]."100g",
             list_filter(nutriments, lambda x: x.name = 'energy-kj')[1]."100g" / 4.184) AS k,
    list_filter(nutriments, lambda x: x.name = 'proteins')[1]."100g" AS pr,
    list_filter(nutriments, lambda x: x.name = 'carbohydrates')[1]."100g" AS ca,
    list_filter(nutriments, lambda x: x.name = 'fat')[1]."100g" AS fa,
    TRY_CAST(serving_quantity AS DOUBLE) AS sv,
    coalesce(unique_scans_n, 0) AS scans
  FROM read_parquet(?)
  WHERE list_contains(countries_tags, 'en:italy')
    AND coalesce(CAST(obsolete AS VARCHAR), 'false') NOT IN ('true', '1')
)
SELECT code, name, brand, round(k, 0) AS k, round(pr, 1) AS p, round(ca, 1) AS c, round(fa, 1) AS f,
       CASE WHEN sv > 0 AND sv <= 1000 THEN round(sv, 1) ELSE 0 END AS sv
FROM p
WHERE name IS NOT NULL AND length(trim(name)) >= 2 AND length(name) <= 80
  AND k BETWEEN 0 AND 950 AND pr BETWEEN 0 AND 100 AND ca BETWEEN 0 AND 100 AND fa BETWEEN 0 AND 100
  AND pr + ca + fa <= 105
  -- calorie coerenti con i macro (scarta schede compilate male)
  AND abs(k - (4 * pr + 4 * ca + 9 * fa)) <= greatest(25, 0.3 * k)
QUALIFY row_number() OVER (PARTITION BY lower(trim(name)), lower(brand) ORDER BY scans DESC, code) = 1
ORDER BY scans DESC, code
LIMIT ?
"""


def run(src):
    con = duckdb.connect()
    if "://" in src:  # lettura remota: serve l'estensione httpfs
        con.execute("INSTALL httpfs; LOAD httpfs;")
    return con.execute(SQL, [src, N]).fetchall()


rows = None
if LOCAL:
    rows = run(LOCAL)
else:
    for src in REMOTE:
        try:
            print("Leggo", src, flush=True)
            rows = run(src)
            break
        except Exception as e:  # lettura remota non riuscita: si prova la successiva
            print("Non riuscito:", e, flush=True)
    if rows is None:
        tmp = "/tmp/food.parquet"
        print("Scarico il file intero", flush=True)
        subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", tmp, REMOTE[1]], check=True)
        rows = run(tmp)

r1 = lambda v: round(float(v), 1)
data = [[c, n.strip(), b[:40], int(k), r1(p), r1(cc), r1(f), r1(sv)] for c, n, b, k, p, cc, f, sv in rows]
print("Prodotti trovati:", len(data))
if len(data) < MIN_ROWS:
    sys.exit(f"Troppo pochi prodotti ({len(data)} < {MIN_ROWS}): file non aggiornato")

os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
with open(OUT + ".tmp", "w", encoding="utf-8") as fh:
    json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
os.replace(OUT + ".tmp", OUT)
print("Scritto", OUT, os.path.getsize(OUT), "byte")
