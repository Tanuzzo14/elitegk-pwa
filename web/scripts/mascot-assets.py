"""Prepara le immagini della mascotte fornite dall'utente per l'app (nessun disegno nuovo: solo ritaglio, fondo trasparente, misura).

Ingresso: le immagini originali (fondo scuro #121417, alcune dentro un riquadro arrotondato con bordo bianco).
Uscita:   web/public/mascot/<stato>.webp, 512x512, fondo trasparente, figura centrata con margine.
Il fondo si toglie solo dove è collegato ai bordi dell'immagine: le pupille scure dentro gli occhi restano.

Uso: python web/scripts/mascot-assets.py <cartella con gli originali>
Mappa file → stato in SRC qui sotto. Quando arrivano le versioni già ritagliate, basta copiarle in web/public/mascot/ con gli stessi nomi.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "mascot")
# nome dell'originale (prefisso) → (stato, zona da cui prendere la figura: x0,y0,x1,y1 in frazioni dell'immagine)
SRC = {
    "7c47f414": ("idle", (0.0, 0.0, 0.34, 1.0)),       # foglio del personaggio: vista di fronte
    "23d68891": ("happiness", (0, 0, 1, 1)),           # braccia aperte, scintille
    "41343685": ("joy", (0, 0, 1, 1)),                 # salto
    "83e94983": ("flex", (0.14, 0.14, 0.86, 0.86)),    # muscoli (dentro il riquadro dell'icona)
    "5343ee34": ("exhausted", (0, 0, 1, 1)),           # sudato e stanco
    "58de3550": ("thinking", (0, 0, 1, 1)),            # mano sul mento
    "735792f8": ("despair", (0, 0, 1, 1)),             # in ginocchio che piange
    "b7d24f3a": ("anger", (0, 0, 1, 1)),               # braccia sui fianchi, sbuffi
    "68eb356b": ("sadness", (0, 0, 1, 1)),             # lacrime, orecchie basse
    "57f52662": ("portrait", (0.14, 0.14, 0.86, 0.86)),# icona: busto (serve anche per le icone dell'app)
}
BG = np.array([18, 19, 23], dtype=np.int16)

def cut(path, zone):
    im = Image.open(path).convert("RGB")
    W, H = im.size
    x0, y0, x1, y1 = [int(round(v)) for v in (zone[0] * W, zone[1] * H, zone[2] * W, zone[3] * H)]
    a = np.asarray(im.crop((x0, y0, x1, y1))).astype(np.int16)
    d = np.abs(a - BG).max(axis=2)
    near = d < 26                      # vicino al fondo scuro (anche con gli artefatti JPEG)
    white = (a.min(axis=2) > 235)      # bordo bianco dei riquadri arrotondati
    lab, _ = ndimage.label(near | white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fig = ~bg
    # tieni solo i pezzi grandi della figura (via i puntini isolati), ma i dettagli vicini restano (scintille, gocce)
    lab2, n = ndimage.label(fig)
    if n:
        sizes = ndimage.sum(fig, lab2, range(1, n + 1))
        keep = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > 60])
        fig = keep
    alpha = ndimage.gaussian_filter(fig.astype(np.float32), 0.7)
    alpha = np.clip((alpha - 0.15) / 0.7, 0, 1)
    ys, xs = np.where(fig)
    by0, by1, bx0, bx1 = ys.min(), ys.max(), xs.min(), xs.max()
    rgba = np.dstack([a.astype(np.uint8), (alpha * 255).astype(np.uint8)])[by0:by1 + 1, bx0:bx1 + 1]
    img = Image.fromarray(rgba, "RGBA")
    side = int(max(img.size) * 1.12)
    can = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    can.paste(img, ((side - img.width) // 2, side - img.height - int(side * 0.05)), img)  # appoggiata in basso, come se stesse in piedi
    return can.resize((512, 512), Image.LANCZOS)

def main(folder):
    os.makedirs(OUT, exist_ok=True)
    for pre, (state, zone) in SRC.items():
        src = [f for f in os.listdir(folder) if f.startswith(pre)]
        if not src:
            print("manca", pre, state)
            continue
        img = cut(os.path.join(folder, src[0]), zone)
        img.save(os.path.join(OUT, state + ".webp"), "WEBP", quality=88, method=6)
        print(state, "←", src[0])

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-data/uploads")
