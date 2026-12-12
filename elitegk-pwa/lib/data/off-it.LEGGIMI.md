# off-it.json

Prodotti di marca venduti in Italia, i più scansionati, con valori nutrizionali per 100 g.
Righe: `[codice a barre, nome, marca, kcal, proteine, carboidrati, grassi, peso della porzione in g (0 se assente)]`.

Fonte: [Open Food Facts](https://world.openfoodfacts.org), esportazione Parquet ufficiale su Hugging Face (`openfoodfacts/product-database`).
© Open Food Facts contributors. Questo file è un estratto del database Open Food Facts ed è distribuito con la stessa licenza:
[Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/); i singoli contenuti con la
[Database Contents License (DbCL) 1.0](https://opendatacommons.org/licenses/dbcl/1-0/).

Viene rigenerato ogni mese da `.github/workflows/off-it.yml` con `scripts/off_it.py`. Non modificarlo a mano.
