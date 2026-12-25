"""Telefono emulato (Chromium): Android (Pixel 7), iPhone (dimensioni e user agent di iPhone 13; il motore resta
Chromium, non Safari), schermo piccolo (320×568), rete lenta (3G lento simulato) e modalità aereo (server spento).
Controlla: niente scorrimento orizzontale, barra in basso raggiungibile con pulsanti da almeno 44 px, scheletro
subito visibile con la rete lenta, app che si apre senza rete dopo la prima visita.
Uso: python tests/mobile_check.py   (dalla cartella elitegk-pwa)
"""
import asyncio, functools, http.server, os, sys, threading, time
from playwright.async_api import async_playwright

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: fails.append(what)

def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):
            if "/v2/assets/" not in self.path: self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
            super().end_headers()
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, "http://127.0.0.1:%d" % s.server_address[1]

LAYOUT = """(()=>{const w=innerWidth,sw=document.documentElement.scrollWidth;const nav=document.querySelector('[data-tut=nav]');
 const b=nav?[...nav.querySelectorAll('button')].map(x=>x.getBoundingClientRect()):[];const nb=nav?nav.getBoundingClientRect():null;
 return {over:sw-w,navIn:!!nb&&nb.bottom<=innerHeight+1&&nb.left>=0&&nb.right<=w+1,minH:b.length?Math.min(...b.map(r=>r.height)):0,minW:b.length?Math.min(...b.map(r=>r.width)):0}})()"""

async def run_device(p, base, name, opts, slow=False):
    b = await p.chromium.launch()
    ctx = await b.new_context(**opts, service_workers="block" if not slow else "allow")
    pg = await ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    if slow:
        cdp = await ctx.new_cdp_session(pg)
        await cdp.send("Network.enable")
        await cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 400, "downloadThroughput": 400 * 1024 / 8, "uploadThroughput": 400 * 1024 / 8})
        t0 = time.time()
        await pg.goto(base + "/?demo=client", wait_until="commit")
        await pg.wait_for_selector("#root [aria-busy=true], [data-tut=nav]", timeout=20000)
        t_sk = time.time() - t0
        check(t_sk < 6, "%s, 3G lento: qualcosa a schermo dopo %.1f s (scheletro)" % (name, t_sk))
        await pg.wait_for_selector("[data-tut=nav]", timeout=120000)
        t_app = time.time() - t0
        print("     %s, 3G lento: app pronta dopo %.1f s" % (name, t_app))
    else:
        await pg.goto(base + "/?demo=client"); await pg.wait_for_selector("[data-tut=nav]", timeout=30000)
    await pg.wait_for_timeout(800)
    sk = pg.get_by_role("button", name="Salta")
    if await sk.count(): await sk.first.click()
    for tab in ["t", "w", "m", "n", "j"]:
        await pg.evaluate("go('%s')" % tab); await pg.wait_for_timeout(500)
        L = await pg.evaluate(LAYOUT)
        check(L["over"] <= 1, "%s, sezione %s: niente scorrimento orizzontale (%d px in più)" % (name, tab, L["over"]))
        if tab == "t":
            check(L["navIn"] and L["minH"] >= 44 and L["minW"] >= 44, "%s: barra in basso nello schermo, pulsanti %dx%d px" % (name, L["minW"], L["minH"]))
    await pg.evaluate("go('x')"); await pg.wait_for_timeout(600)
    L = await pg.evaluate(LAYOUT)
    check(L["over"] <= 1, "%s, pannello Pro: niente scorrimento orizzontale (%d px)" % (name, L["over"])) if await pg.evaluate("ZF.vm.shell().me&&ZF.vm.shell().me.pro") else None
    check(not errs, "%s: nessun errore JavaScript %s" % (name, "; ".join(errs[:2])))
    await b.close()

async def main():
    srv, base = serve(APP)
    async with async_playwright() as p:
        pixel = dict(p.devices["Pixel 7"]); iphone = dict(p.devices["iPhone 13"])
        iphone.pop("default_browser_type", None); pixel.pop("default_browser_type", None)
        await run_device(p, base, "Android (Pixel 7)", pixel)
        await run_device(p, base, "iPhone 13 (emulato in Chromium)", iphone)
        await run_device(p, base, "schermo piccolo 320×568", {"viewport": {"width": 320, "height": 568}, "is_mobile": True, "has_touch": True, "device_scale_factor": 2})
        await run_device(p, base, "Android con 3G lento", pixel, slow=True)
        # modalità aereo: prima visita con la rete, poi il server si spegne
        b = await p.chromium.launch()
        ctx = await b.new_context(**pixel)
        pg = await ctx.new_page()
        await pg.goto(base + "/?demo=client"); await pg.wait_for_timeout(2000)
        await pg.evaluate("navigator.serviceWorker.ready"); await pg.reload(); await pg.wait_for_timeout(2000)
        srv.shutdown(); srv.server_close()
        try:
            await pg.reload(timeout=20000)
        except Exception: pass
        await pg.wait_for_timeout(2500)
        check(await pg.locator("[data-tut=nav]").count() == 1, "modalità aereo: l'app si apre dalla copia salvata")
        await pg.evaluate("go('w')"); await pg.wait_for_timeout(600)
        check(await pg.evaluate("ZF.vm.shell().tab") == "w", "modalità aereo: si naviga tra le sezioni")
        await b.close()
    print("Tutto ok" if not fails else "%d controlli falliti" % len(fails))
    sys.exit(1 if fails else 0)

asyncio.run(main())
