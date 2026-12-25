# Immagini di anteprima per le condivisioni (Open Graph, 1200x630): fondo della mascotte, una posa della mascotte
# (immagini fornite dall'utente in web/public/mascot/) e il testo in Space Grotesk. Non disegna nulla di nuovo.
# Uso: python scripts/og.py  (dalla cartella elitegk-pwa; serve fonttools per leggere il carattere woff2)
import io, os
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE); MAS = os.path.join(APP, "..", "web", "public", "mascot")
f = TTFont(os.path.join(APP, "fonts", "space-grotesk-latin-wght-normal.woff2")); f.flavor = None; buf = io.BytesIO(); f.save(buf)
def font(sz, w):
    ft = ImageFont.truetype(io.BytesIO(buf.getvalue()), sz)
    try: ft.set_variation_by_axes([w])
    except Exception: pass
    return ft
BG, TX, MU, AC = (18, 20, 23), (238, 240, 245), (154, 160, 172), (236, 123, 56)
def wrap(d, txt, ft, w):
    out, line = [], ""
    for word in txt.split():
        t = (line + " " + word).strip()
        if d.textlength(t, font=ft) > w and line: out.append(line); line = word
        else: line = t
    return out + [line]
def card(name, pose, title, sub, tag):
    im = Image.new("RGB", (1200, 630), BG); d = ImageDraw.Draw(im)
    m = Image.open(os.path.join(MAS, pose)).convert("RGBA").resize((560, 560), Image.LANCZOS)
    im.paste(m, (640, 70), m)
    d.text((72, 92), "gino", font=font(64, 500), fill=TX); d.text((72 + d.textlength("gino ", font=font(64, 500)), 92), "fit", font=font(64, 500), fill=AC)
    y = 210
    for ln in wrap(d, title, font(52, 500), 580): d.text((72, y), ln, font=font(52, 500), fill=TX); y += 64
    y += 18
    for ln in wrap(d, sub, font(28, 400), 560): d.text((72, y), ln, font=font(28, 400), fill=MU); y += 38
    d.line([(72, 548), (640, 548)], fill=(42, 46, 54), width=2); d.text((72, 566), tag, font=font(24, 400), fill=MU)
    im.save(os.path.join(APP, name), optimize=False)
card("og.png", "happiness.webp", "Il tuo piano, ogni giorno.", "Allenamento, alimentazione, sonno e abitudini seguiti con il tuo personal trainer o nutrizionista.", "App web · si installa su Android e iPhone")
card("og-pro.png", "flex.webp", "Tu prescrivi. L'app lo fa seguire.", "Per personal trainer, nutrizionisti e palestre. Demo senza account, pilota in Italia.", "Gino Fit Pro · lista d'attesa")
print("ok")
