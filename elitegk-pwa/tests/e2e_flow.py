"""Prove da capo a fondo (decorazioni aria-hidden e riquadri colorati degli appuntamenti esclusi da axe: il colore è quello scelto per il professionista)
 con il server vero (tests/e2e_server.mjs: middleware + router API + D1 simulato):
registrazione, accesso, sessione, password sbagliata, cookie, file riservati, lista d'attesa, nessuna chiamata
a siti esterni, accessibilità automatica (axe-core) sulle schermate principali.
Uso: python tests/e2e_flow.py   (dalla cartella elitegk-pwa; prima: npm --prefix tests i --no-save axe-core@4)
"""
import asyncio, os, random, subprocess, sys, time, urllib.request
from playwright.async_api import async_playwright

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AXE = os.path.join(APP, "tests", "node_modules", "axe-core", "axe.min.js")
fails, notes = [], []
def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: fails.append(what)

def start():
    port = random.randint(20000, 40000)
    p = subprocess.Popen(["node", "--no-warnings", "--import", "./tests/register.mjs", "tests/e2e_server.mjs", str(port)], cwd=APP, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    for _ in range(50):
        try: urllib.request.urlopen("http://localhost:%d/" % port, timeout=1); break
        except Exception: time.sleep(0.2)
    return p, "http://localhost:%d" % port

async def axe(pg, name):
    if not os.path.exists(AXE):
        notes.append("axe-core non installato: accessibilità automatica saltata"); return []
    await pg.add_script_tag(path=AXE)
    r = await pg.evaluate("""axe.run({exclude:[['[aria-hidden=true]'],['.calg [data-id]']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes.slice(0,2).map(x=>x.target.join(' '))})))""")
    bad = [v for v in r if v["impact"] in ("serious", "critical")]
    check(not bad, "accessibilità %s: nessun problema grave o critico %s" % (name, ["%s×%d %s" % (v["id"], v["n"], v["t"]) for v in bad][:4]))
    minor = [v for v in r if v not in bad]
    if minor: notes.append("accessibilità %s, problemi minori: %s" % (name, ", ".join("%s×%d" % (v["id"], v["n"]) for v in minor)))
    return r

async def main():
    srv, base = start()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            ctx = await b.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
            pg = await ctx.new_page()
            errs, ext = [], set()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("request", lambda r: (not r.url.startswith(base) and not r.url.startswith("data:") and not r.url.startswith("blob:")) and ext.add(r.url.split("/")[2]))
            # file riservati nascosti dal middleware
            for path in ["/lib/api/auth.js", "/schema.sql", "/tests/e2e_flow.py", "/docs/GRAFO.md", "/.github/workflows/test.yml", "/hq.html"]:
                r = await pg.request.get(base + path)
                check(r.status in (403, 404), "riservato %s → %d" % (path, r.status))
            # accesso: schermata con i link legali
            await pg.goto(base + "/"); await pg.wait_for_timeout(2500)
            check(await pg.locator("#au.on").count() == 1, "senza sessione: schermata di accesso")
            check(await pg.locator("#au a[href='/privacy/']").count() >= 1, "accesso: link all'informativa")
            await axe(pg, "accesso")
            # registrazione
            await pg.get_by_role("button", name="Crea un account").click(); await pg.wait_for_timeout(400)
            await pg.locator("#u").fill("prova-e2e"); await pg.locator("#p").fill("Verde-Mare-Tramonto-48")
            await pg.get_by_text("18 anni o più").click()
            check(await pg.locator("#au input[type=checkbox]:checked").count() == 0, "registrazione: nessuna casella già spuntata")
            await pg.wait_for_timeout(300)
            reg_hdr = []
            pg.on("response", lambda r: r.url.endswith("/api/register") and reg_hdr.append(r.headers.get("x-e2e-set-cookie", "")))
            await pg.get_by_role("button", name="Registrati").click()
            try: await pg.wait_for_selector("#au.on", state="detached", timeout=15000)
            except Exception: pass
            await pg.wait_for_timeout(1000)
            ok_reg = await pg.locator("#au.on").count() == 0
            check(ok_reg, "registrazione: entra nell'app" + ("" if ok_reg else " (messaggio: %s)" % (await pg.locator("#er").inner_text() if await pg.locator("#er").count() else "?")))
            raw = (reg_hdr[0] if reg_hdr else "")
            check(raw.startswith("__Host-sid=") and all(x in raw.lower() for x in ("httponly", "secure", "path=/")) and ("samesite=lax" in raw.lower() or "samesite=strict" in raw.lower()), "cookie di sessione __Host-sid: HttpOnly, Secure, Path=/, SameSite (%s)" % raw.split(";", 1)[-1][:80])
            ck = {c["name"]: c for c in await ctx.cookies()}
            check(set(ck) <= {"e2e-sid"}, "solo il cookie tecnico di sessione (%s)" % list(ck))
            await pg.reload(); await pg.wait_for_timeout(2500)
            check(await pg.locator("#au.on").count() == 0, "dopo il ricaricamento: sessione ancora valida")
            await axe(pg, "primo avvio")
            # password sbagliata e accesso
            await ctx.clear_cookies(); await pg.evaluate("localStorage.clear()")
            await pg.goto(base + "/"); await pg.wait_for_timeout(2500)
            await pg.locator("#u").fill("prova-e2e"); await pg.locator("#p").fill("sbagliata-sbagliata")
            await pg.get_by_role("button", name="Entra").click(); await pg.wait_for_timeout(1500)
            er = await pg.locator("#er").inner_text()
            check(bool(er) and "Error" not in er and "SQL" not in er, "password sbagliata: messaggio chiaro, nessun errore tecnico (%s)" % er[:60])
            await pg.locator("#p").fill("Verde-Mare-Tramonto-48")
            await pg.get_by_role("button", name="Entra").click()
            try: await pg.wait_for_selector("#au.on", state="detached", timeout=15000)
            except Exception: pass
            check(await pg.locator("#au.on").count() == 0, "accesso con la password giusta")
            check(not errs, "app: nessun errore JavaScript " + "; ".join(errs[:2]))
            # lista d'attesa (pagina Pro): il modulo arriva in fondo, l'API risponde dallo stesso sito
            pg2 = await ctx.new_page()
            await pg2.goto(base + "/pro"); await pg2.wait_for_timeout(1500)
            await axe(pg2, "pagina Pro")
            r = await pg2.evaluate("""fetch('/api/waitlist',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({role:'pt',name:'Prova',contact:'prova@example.com',consent:true})}).then(r=>r.status)""")
            check(r == 200, "lista d'attesa: invio accettato (%s)" % r)
            r = await pg2.evaluate("""fetch('/api/waitlist',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({role:'pt',name:'Prova',contact:'x',consent:false})}).then(r=>r.status)""")
            check(r >= 400, "lista d'attesa: senza consenso o contatto valido rifiutata (%s)" % r)
            for path, name in [("/privacy/", "informativa"), ("/cookie/", "cookie"), ("/termini/", "termini")]:
                await pg2.goto(base + path); await pg2.wait_for_timeout(500)
                await axe(pg2, name)
            # demo: Home cliente e scrivania Pro
            pg3 = await ctx.new_page()
            await pg3.goto(base + "/?demo=client"); await pg3.wait_for_timeout(2500)
            sk = pg3.get_by_role("button", name="Salta")
            if await sk.count(): await sk.first.click()
            await pg3.add_style_tag(content=".fbc{display:none!important}"); await pg3.wait_for_timeout(600)
            await axe(pg3, "Home (demo)")
            await pg3.evaluate("go('n')"); await pg3.wait_for_timeout(800)
            await axe(pg3, "Mente (demo)")
            await pg3.set_viewport_size({"width": 1440, "height": 900})
            await pg3.goto(base + "/?demo=both"); await pg3.wait_for_timeout(2500)
            await pg3.evaluate("try{tutEnd()}catch(e){};go('x')"); await pg3.wait_for_timeout(800)
            await axe(pg3, "scrivania Pro (demo)")
            check(not ext, "nessuna chiamata a siti esterni (%s)" % sorted(ext))
            await b.close()
    finally:
        srv.terminate()
        if fails:
            try: print("server:", srv.stdout.read().decode()[-1500:])
            except Exception: pass
    for n in notes: print("nota " + n)
    print("Tutto ok" if not fails else "%d controlli falliti" % len(fails))
    sys.exit(1 if fails else 0)

asyncio.run(main())
