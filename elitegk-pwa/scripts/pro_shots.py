"""Rifà le schermate della pagina Pro (pro-img/*.webp) dalla demo vera dell'app v2, con dati di prova inventati.
Uso: python scripts/pro_shots.py   (dalla cartella elitegk-pwa; serve playwright con chromium e Pillow)
Le schermate del professionista sono a 1280 px, quelle del cliente sono il telefono a 390 px (×1,5). Tema scuro, come l'app."""
import asyncio, datetime, functools, http.server, io, os, threading
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "pro-img")


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]


def save(png, name, max_h=None):
    im = Image.open(io.BytesIO(png)).convert("RGB")
    if max_h and im.height > max_h:
        im = im.crop((0, 0, im.width, max_h))
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=82, method=6)
    print("ok", name, im.size)


async def open_demo(b, base, role, w, h, scale=1):
    pg = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale, color_scheme="dark")
    await pg.add_init_script("try{localStorage.setItem('zf-anim','off')}catch(e){}")
    # lunedì sera: giorno con seduta e pasti, come li vede un cliente vero prima dell'allenamento
    await pg.clock.set_fixed_time(datetime.datetime(2026, 12, 21, 18, 22))
    await pg.goto(base + "/?demo=" + role)
    await pg.wait_for_timeout(1800)
    await pg.evaluate("try{tutEnd()}catch(e){}")
    sk = pg.get_by_role("button", name="Salta")
    if await sk.count():
        await sk.first.click()
    await pg.add_style_tag(content=".dmb{display:none!important}")
    await pg.wait_for_timeout(300)
    return pg


async def as_client(pg, cid):
    """Mostra l'app come la vede un cliente della demo (stato e piano di quel cliente), senza la scelta «Pannello Pro»."""
    await pg.evaluate("(()=>{const c=dmInit().clients.find(x=>x.id==%d);st=mig(clone(c.state),null);prof=c.profile||{sport:false,team:[],match:-1};build();draw(1)})()" % cid)
    await pg.add_style_tag(content="[aria-label=Vista],#toast,.toast,[role=status]:not(:empty){display:none!important}")
    await pg.wait_for_timeout(500)


async def tab(pg, t, wait=700):
    await pg.evaluate("go('%s')" % t)
    await pg.wait_for_timeout(wait)
    await pg.evaluate("scrollTo(0,0);document.querySelectorAll('main,#v,.lg').forEach(e=>e.scrollTop=0)")
    await pg.wait_for_timeout(200)


async def sheet(pg, name, max_h=900):
    """Finestra del motore (#sh): fotografa solo il pannello."""
    await pg.wait_for_timeout(700)
    el = pg.locator("#sh .shc, #shc").first
    if await el.count():
        await pg.evaluate("(()=>{const s=document.querySelector('#shc');if(s)s.scrollTop=0})()")
        save(await el.screenshot(), name, max_h)
    else:
        save(await pg.screenshot(), name, max_h)


async def pro(b, base):
    for role, desk in [("pt", "p_oggi"), ("nu", "p_nutri")]:
        pg = await open_demo(b, base, role, 1280, 900)
        await tab(pg, "x", 1200)
        save(await pg.screenshot(full_page=True), desk, 1100)
        if role == "pt":
            cid = await pg.evaluate("PD.clients.find(c=>c.scope!='m').id")
            await pg.evaluate("pcS(%s,'ov')" % cid)
            await sheet(pg, "p_cliente", 1180)
            await pg.evaluate("closeS()")
            await pg.evaluate("nwOpen()")
            await pg.wait_for_timeout(500)
            await sheet(pg, "p_wiz_cli", 700)
            await pg.evaluate("NW.st=2;NW.name=NW.name||'Sara M.';nwDraw()")
            await sheet(pg, "p_wiz_all", 700)
            await pg.evaluate("closeS()")
        else:
            cid = await pg.evaluate("PD.clients.find(c=>c.scope!='w').id")
            await pg.evaluate("pcS(%s,'cl')" % cid)
            await sheet(pg, "p_clinica", 1000)
            await pg.evaluate("closeS()")
            await pg.evaluate("nwOpen()")
            await pg.wait_for_timeout(500)
            await pg.evaluate("NW.st=3;NW.name=NW.name||'Marta V.';nwDraw()")
            await sheet(pg, "p_wiz_ali", 700)
            await pg.evaluate("NW.st=Math.max(...[...document.querySelectorAll('[data-nst]')].map(e=>+e.dataset.nst||0),6);nwDraw()")
            await sheet(pg, "p_invito", 700)
            await pg.evaluate("closeS()")
        await pg.close()
    pg = await open_demo(b, base, "both", 1280, 900)
    await tab(pg, "x", 1000)
    try:
        await pg.evaluate("stAg()")
        await pg.wait_for_timeout(900)
        await sheet(pg, "p_studio", 700)
    except Exception as e:
        print("studio:", e)
    await pg.close()


async def client(b, base):
    for role, shots in [("pt", [("t", "c_pt_today"), ("w", "c_pt_work"), ("j", "c_path")]), ("nu", [("t", "c_nu_today"), ("m", "c_nu_diet"), ("p", "c_nu_shop"), ("j", "c_nu_path")])]:
        pg = await open_demo(b, base, "both", 390, 844, 1.5)
        await as_client(pg, 102 if role == "pt" else 105)
        for t, name in shots:
            await tab(pg, t)
            save(await pg.screenshot(), name)
        if role == "pt":
            await tab(pg, "w")
            await pg.evaluate("fstart(iso(today()))")
            await pg.wait_for_timeout(900)
            # chiude il festeggiamento della serie, se compare, e riapre l'esercizio
            for _ in range(3):
                if not await pg.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()=='Continua'&&x.getClientRects().length);if(b){b.click();return 1}return 0})()"):
                    break
                await pg.wait_for_timeout(700)
            await pg.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/avanti/i.test(x.textContent)&&x.getClientRects().length);if(b)b.click()})()")
            await pg.wait_for_timeout(700)
            save(await pg.screenshot(), "c_pt_focus")
        await pg.close()


async def main():
    base = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await pro(b, base)
        await client(b, base)
        await b.close()

asyncio.run(main())
