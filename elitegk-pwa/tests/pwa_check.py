"""Controlli della PWA nel browser (Chromium di Playwright, server locale: 127.0.0.1 conta come contesto sicuro).

1. Installabile: nessun errore da Page.getInstallabilityErrors (lo stesso controllo di Chrome), manifest e icone validi.
2. Senza rete: si aprono / (la v2, anche con ?demo=), /v1/ e, per una pagina non salvata, la pagina offline;
   un'immagine che manca dà un segnaposto, uno script che manca dà un errore (mai la pagina dell'app al suo posto).
3. Aggiornamento: con un sw.js nuovo compare «Nuova versione disponibile»; «Aggiorna» ricarica una volta sola.
4. Installa: il pulsante compare solo quando il browser lo propone; su iPhone compare con la spiegazione.
Uso: python tests/pwa_check.py   (dalla cartella elitegk-pwa)
"""
import asyncio, functools, http.server, json, os, shutil, sys, tempfile, threading
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
fails = []

def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        fails.append(what)

def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):
            self.send_header("Cache-Control", "no-cache")
            super().end_headers()
    Q.extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json", ".js": "text/javascript", ".mjs": "text/javascript"}
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    SERVERS.append(s)
    return "http://127.0.0.1:%d" % s.server_address[1]

SERVERS = []
def offline():
    # «senza rete» vera: il server si spegne. (set_offline di Playwright, in alcune versioni, non vale per il service worker)
    s = SERVERS.pop()
    s.shutdown()
    s.server_close()

async def ready(pg):
    # service worker attivo e al comando della pagina (alla prima visita serve un caricamento in più)
    await pg.evaluate("navigator.serviceWorker.ready")
    if not await pg.evaluate("!!navigator.serviceWorker.controller"):
        await pg.reload()
        await pg.wait_for_timeout(1500)
    return await pg.evaluate("!!navigator.serviceWorker.controller")

async def skip_tour(pg):
    await pg.add_style_tag(content=".fbc{display:none!important}")
    sk = pg.get_by_role("button", name="Salta")
    if await sk.count():
        await sk.first.click()

async def main():
    tmp = tempfile.mkdtemp(prefix="zf-pwa-")
    root = os.path.join(tmp, "app")
    shutil.copytree(APP, root, ignore=shutil.ignore_patterns("tests", "node_modules", "lib", "functions", "scripts", "docs", "cron-worker"))
    base = serve(root)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # 1. installabile
        ctx = await b.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(base + "/?demo=both")
        await pg.wait_for_timeout(2500)
        check(await ready(pg), "service worker attivo e al comando")
        cdp = await ctx.new_cdp_session(pg)
        ie = (await cdp.send("Page.getInstallabilityErrors")).get("installabilityErrors", [])
        check(ie == [], "installabile secondo Chrome %s" % [e.get("errorId") for e in ie])
        man = json.load(open(os.path.join(APP, "manifest.webmanifest"), encoding="utf-8"))
        check(all(man.get(k) for k in ("id", "name", "short_name", "start_url", "scope", "display", "theme_color", "background_color", "lang")), "manifest completo")
        purp = {(i["sizes"], i["purpose"]) for i in man["icons"]}
        check({("192x192", "any"), ("512x512", "any"), ("192x192", "maskable"), ("512x512", "maskable")} <= purp, "icone 192 e 512, normali e adattabili")
        for i in man["icons"]:
            r = await pg.request.get(base + i["src"])
            check(r.ok and r.headers.get("content-type", "").startswith("image/png"), "icona " + i["src"])
        # 2. senza rete
        offline()
        await pg.goto(base + "/?demo=both")
        await pg.wait_for_timeout(2500)
        await skip_tour(pg)
        check(await pg.evaluate("!!window.ZF&&document.getElementById('root').innerHTML.length>500"), "senza rete: / apre la v2")
        await pg.goto(base + "/v1/?demo=nu")
        await pg.wait_for_timeout(2500)
        check(await pg.evaluate("document.getElementById('v').innerHTML.length>500"), "senza rete: /v1/ si apre")
        await pg.goto(base + "/pro.html")
        await pg.wait_for_timeout(800)
        check("Sei senza connessione" in await pg.evaluate("document.body.innerText"), "senza rete: pagina non salvata → pagina offline")
        ct = await pg.evaluate("new Promise(ok=>{const i=new Image();i.onload=()=>ok(i.naturalWidth);i.onerror=()=>ok('errore');i.src='/non-esiste.png'})")
        check(ct == 64, "senza rete: immagine mancante → segnaposto (%s)" % ct)
        sc = await pg.evaluate("fetch('/js/non-esiste.js').then(r=>r.headers.get('content-type')).catch(e=>'errore')")
        check(sc == "errore", "senza rete: script mancante → errore, non la pagina dell'app (%s)" % sc)
        check(not [e for e in errs if "Failed to fetch" not in e], "nessun errore JavaScript " + "; ".join(errs[:3]))
        await ctx.close()
        # 3. aggiornamento (server nuovo)
        base = serve(root)
        ctx = await b.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        nav = []
        pg.on("framenavigated", lambda f: nav.append(f.url) if f == pg.main_frame else None)
        await pg.goto(base + "/?demo=both")
        await pg.wait_for_timeout(2500)
        await ready(pg)
        await skip_tour(pg)
        swp = os.path.join(root, "sw.js")
        open(swp, "a", encoding="utf-8").write("\n// versione di prova per il test\n")
        n0 = len(nav)
        await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())")
        try:
            await pg.wait_for_selector("[data-testid=aggiorna]", timeout=10000)
            shown = True
        except Exception:
            shown = False
        check(shown, "aggiornamento: compare «Nuova versione disponibile»")
        check(len(nav) == n0, "aggiornamento: nessun ricaricamento prima di «Aggiorna»")
        if shown:
            await pg.get_by_role("button", name="Aggiorna").click()
            await pg.wait_for_timeout(4000)
            check(len(nav) - n0 == 1, "aggiornamento: «Aggiorna» ricarica una volta sola (%d)" % (len(nav) - n0))
            await pg.wait_for_timeout(1500)
            check(not await pg.locator("[data-testid=aggiorna]").count(), "aggiornamento: dopo il ricaricamento l'avviso non c'è più")
        await ctx.close()
        # 4. installa
        ctx = await b.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        await pg.goto(base + "/?demo=both")
        await pg.wait_for_timeout(2500)
        await skip_tour(pg)
        await pg.evaluate("go('j')")
        await pg.wait_for_timeout(500)
        check(not await pg.get_by_text("Installa Gino Fit").count(), "installa: niente pulsante finché il browser non lo propone")
        await pg.evaluate("(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.__asked=1;return Promise.resolve()};e.userChoice=Promise.resolve({outcome:'dismissed'});dispatchEvent(e)})()")
        await pg.wait_for_timeout(300)
        check(await pg.get_by_text("Installa Gino Fit").count() == 1, "installa: il pulsante compare quando il browser lo propone")
        await pg.get_by_text("Installa Gino Fit").click()
        await pg.wait_for_timeout(300)
        check(await pg.evaluate("window.__asked===1"), "installa: il pulsante apre la richiesta del browser")
        await ctx.close()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")
        pg = await ctx.new_page()
        await pg.goto(base + "/?demo=both")
        await pg.wait_for_timeout(2500)
        await skip_tour(pg)
        await pg.evaluate("go('j')")
        await pg.wait_for_timeout(500)
        await pg.get_by_text("Installa Gino Fit").click()
        await pg.wait_for_timeout(400)
        check("Aggiungi alla schermata Home" in await pg.evaluate("document.getElementById('shc').innerText"), "installa su iPhone: spiega Condividi → Aggiungi alla schermata Home")
        await ctx.close()
        await b.close()
    shutil.rmtree(tmp, ignore_errors=True)
    print("\n" + ("Tutto ok" if not fails else "%d controlli falliti" % len(fails)))
    sys.exit(1 if fails else 0)

asyncio.run(main())
