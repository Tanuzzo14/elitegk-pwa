"""Mascotte nel browser (v2, demo): stati, coda, immagine di riserva, «riduci movimento», parti del motore.
Uso: python tests/mascot_check.py   (dalla cartella elitegk-pwa)
"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        fails.append(what)

def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]

async def open_app(b, base, reduce=False, block=None):
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce" if reduce else "no-preference", service_workers="block")
    pg = await ctx.new_page()
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    if block:
        await pg.route("**/v2/mascot/%s.webp" % block, lambda r: r.fulfill(status=404, body=""))
    await pg.goto(base + "/?demo=both")
    await pg.wait_for_timeout(2500)
    await pg.add_style_tag(content=".fbc{display:none!important}")
    sk = pg.get_by_role("button", name="Salta")
    if await sk.count():
        await sk.first.click()
    await pg.evaluate("go('t')")
    await pg.wait_for_timeout(600)
    return ctx, pg

M = "document.querySelector('[data-mascot]')"
async def main():
    base = serve(APP)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx, pg = await open_app(b, base)
        base_state = await pg.evaluate(M + ".dataset.mascot")
        check(bool(base_state), "Home: mascotte presente (stato %s)" % base_state)
        check(await pg.evaluate(M + ".querySelector('img').naturalWidth>0"), "Home: immagine caricata")
        # azione per evento: facepalm non ha immagine sua → despair (catena), poi si torna allo stato di base
        await pg.evaluate("dispatchEvent(new CustomEvent('zf-mascot',{detail:{state:'facepalm'}}))")
        await pg.wait_for_timeout(150)
        check(await pg.evaluate(M + ".dataset.mascot") == "facepalm", "azione: stato facepalm")
        check("despair.webp" in await pg.evaluate(M + ".querySelector('img').src"), "azione senza immagine sua: usa quella più vicina (despair)")
        check(await pg.evaluate("document.getAnimations().length>0"), "azione: animazione in corso")
        check(await pg.evaluate(M + ".querySelector('[data-out] img')!=null"), "passaggio A → B: la posa vecchia resta sopra e cambia forma (tween)")
        await pg.wait_for_timeout(2200)
        check(await pg.evaluate(M + ".dataset.mascot") == base_state, "dopo l'azione torna allo stato di base")
        await pg.wait_for_timeout(800)
        check(await pg.evaluate(M + ".querySelector('[data-out]')==null"), "passaggio finito: resta una sola posa")
        # coda: tre azioni una dopo l'altra
        seen = await pg.evaluate("""new Promise(ok=>{const s=new Set();const el=document.querySelector('[data-mascot]');const o=new MutationObserver(()=>s.add(el.dataset.mascot));o.observe(el,{attributes:true});
          dispatchEvent(new CustomEvent('zf-mascot',{detail:{event:'pr'}}));setTimeout(()=>{o.disconnect();ok([...s])},3500)})""")
        check("surprise" in seen and "celebrate" in seen, "evento «pr»: surprise poi celebrate (%s)" % seen)
        # evento vecchio zenoSay
        await pg.evaluate("dispatchEvent(new CustomEvent('zeno',{detail:'hop'}))")
        await pg.wait_for_timeout(120)
        check(await pg.evaluate(M + ".dataset.mascot") == "joy", "zenoSay('hop') → joy")
        await pg.wait_for_timeout(900)
        # tocco (reazione scelta a caso: si fissa il caso sulla prima, «poke», per non dipendere dalla fortuna)
        await pg.evaluate("Math.__r=Math.random;Math.random=()=>0")
        await pg.locator("[data-mascot]").first.click()
        await pg.evaluate("Math.random=Math.__r")
        await pg.wait_for_timeout(120)
        check(await pg.evaluate(M + ".dataset.mascot") == "poke", "tocco: reagisce")
        # parti del motore: zeno() dà l'immagine
        check("<img" in await pg.evaluate("zeno('happy',80,'wave')") and "mascot/happiness.webp" in await pg.evaluate("zeno('happy',80,'wave')"), "motore: zeno() mostra l'immagine della mascotte")
        check(not pg.errs, "nessun errore JavaScript " + "; ".join(pg.errs[:2]))
        await ctx.close()
        # immagine che non si carica: si passa alla successiva della catena
        ctx, pg = await open_app(b, base, block="joy")
        await pg.evaluate("dispatchEvent(new CustomEvent('zf-mascot',{detail:{state:'joy'}}))")
        await pg.wait_for_timeout(500)
        check("happiness.webp" in await pg.evaluate(M + ".querySelector('img').src"), "immagine mancante: riserva sicura (happiness)")
        await ctx.close()
        # riduci movimento: nessuna animazione, cambia solo l'immagine
        ctx, pg = await open_app(b, base, reduce=True)
        await pg.evaluate("dispatchEvent(new CustomEvent('zf-mascot',{detail:{state:'celebrate'}}))")
        await pg.wait_for_timeout(200)
        anims = await pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('[data-mascot]')).length")
        check(anims == 0, "riduci movimento: nessuna animazione della mascotte (%d)" % anims)
        check(await pg.evaluate(M + ".dataset.mascot") == "celebrate", "riduci movimento: l'espressione cambia lo stesso")
        await ctx.close()
        await b.close()
    print("\n" + ("Tutto ok" if not fails else "%d controlli falliti" % len(fails)))
    sys.exit(1 if fails else 0)

asyncio.run(main())
