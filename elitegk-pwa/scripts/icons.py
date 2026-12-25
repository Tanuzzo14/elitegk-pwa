"""Icone dell'app con la mascotte fornita dall'utente (busto: web/public/mascot/portrait.webp, ritagliato da web/scripts/mascot-assets.py).

Rifà: icon-192.png, icon-512.png (purpose "any": quadrato con angoli arrotondati e trasparenti),
maskable-192.png, maskable-512.png (purpose "maskable": sfondo pieno, Zeno dentro il cerchio sicuro dell'80%),
apple-touch-icon.png (180, sfondo pieno: iOS arrotonda da solo), favicon.png (32).
Uso: python scripts/icons.py   (dalla cartella elitegk-pwa; serve playwright con chromium e node)
"""
import asyncio, json, os, subprocess
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ZENO = os.path.join(APP, "..", "web", "public", "zeno2.js")
BG = "#121417"  # fondo della mascotte (scelto dall'utente)

# testa, orecchie e spalle (il busto esce dal bordo in basso dell'icona): il riquadro del disegno da cui si ritaglia (coordinate del viewBox di zeno2)
CROP = "34 -26 132 168"
import base64
PORTRAIT = os.path.join(APP, "..", "web", "public", "mascot", "portrait.webp")
svg = '<img src="data:image/webp;base64,%s" width="200" height="254" style="display:block;width:100%%;height:100%%;object-fit:contain;object-position:50%% 100%%">' % base64.b64encode(open(PORTRAIT, "rb").read()).decode()

def page(size, scale, radius, bg=True):
    s = int(size * scale)
    return f"""<html><body style="margin:0;background:transparent">
<div style="width:{size}px;height:{size}px;border-radius:{radius}%;background:{BG if bg else 'transparent'};display:flex;align-items:flex-end;justify-content:center;overflow:hidden">
<div style="width:{s}px;height:{s}px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:-{int(s*0.065)}px">{svg.replace('width="200"', f'width="{s}"').replace(f'height="254"', f'height="{s}"')}</div></div></body></html>"""

OUT = [  # file, lato, quanto spazio occupa Zeno, raggio angoli (%), sfondo
    ("icon-512.png", 512, .84, 22, True), ("icon-192.png", 192, .84, 22, True),
    ("maskable-512.png", 512, .70, 0, True), ("maskable-192.png", 192, .70, 0, True),
    ("apple-touch-icon.png", 180, .82, 0, True), ("favicon.png", 32, 1.0, 22, True),
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, size, scale, radius, bg in OUT:
            pg = await b.new_page(viewport={"width": size, "height": size}, device_scale_factor=1)
            await pg.set_content(page(size, scale, radius, bg))
            await pg.screenshot(path=os.path.join(APP, name), omit_background=True, clip={"x": 0, "y": 0, "width": size, "height": size})
            await pg.close()
            print(name, size)
        await b.close()

asyncio.run(main())
