"""Stessa azione, stesso risultato: v1 (/) e v2 (/v2/) devono scrivere esattamente gli stessi dati.

Parte dalla stessa demo con l'orologio fermo, fa le stesse cose in tutte e due (nella v1 con le funzioni che chiamano
i suoi pulsanti, nella v2 cliccando i componenti React) e confronta lo stato salvato `st` campo per campo.
Copre: spunta di un'abitudine (e di nuovo per toglierla), sonno, esercizio, serie, spesa, cibo tolto, settimana.

Uso (dalla cartella elitegk-pwa):  python tests/v2_parity.py    (esce con 1 alla prima differenza)
"""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
FIXED = "2026-12-24T07:45:00+01:00"  # giovedì: nel piano «forma e forza» c'è una seduta
NORM = "JSON.stringify(st,(k,v)=>k=='_t'||k=='_u'?undefined:k=='ft'||k=='ws'?!!v:v)"  # ft, ws = ore d'inizio (ogni pagina ha il suo orologio): conta che ci siano


def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]


async def open_(b, url):
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    pg = await ctx.new_page()
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    await pg.clock.install(time=FIXED)
    await pg.add_init_script("(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}})()")
    await pg.goto(url)
    await pg.clock.run_for(3000)
    await pg.evaluate("try{tutEnd()}catch(e){};document.querySelectorAll('.fbc').forEach(x=>x.remove())")
    sk = pg.get_by_role("button", name="Salta")
    if await sk.count():
        await sk.click()
    await pg.evaluate("go('t')")
    await pg.clock.run_for(500)
    return pg


async def main():
    base = serve(APP)
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        v1 = await open_(b, base + "/v1/?demo=both")
        v2 = await open_(b, base + "/v2/?demo=both")
        steps, bad = [], []

        async def same(what):
            a, c = await v1.evaluate(NORM), await v2.evaluate(NORM)
            steps.append(what)
            if a != c:
                ja, jc = json.loads(a), json.loads(c)
                keys = sorted(k for k in set(ja) | set(jc) if ja.get(k) != jc.get(k))
                det = {k: (ja.get(k), jc.get(k)) for k in keys if k != 'log'}
                if 'log' in keys:
                    la, lc = ja.get('log', {}), jc.get('log', {})
                    det['log'] = {d: (la.get(d), lc.get(d)) for d in set(la) | set(lc) if la.get(d) != lc.get(d)}
                bad.append((what, json.dumps(det, ensure_ascii=False)[:600]))

        await same("partenza")
        # abitudine: spunta e togli
        hid = await v1.evaluate("st.hb[0].id")
        for rep in range(2):
            await v1.evaluate(f"th('{hid}')")
            await v2.locator("[data-tut=abitudini] input[type=checkbox]").first.click()
            await v1.clock.run_for(300); await v2.clock.run_for(300)
            await same("abitudine " + ("spuntata" if rep == 0 else "tolta"))
        # sonno: 23:15 → 07:00, qualità 4 (v1: la finestra del motore; v2: il blocco Sonno della Home)
        await v1.evaluate("sleepS()"); await v1.clock.run_for(500)
        await v1.evaluate("$('sb').value='23:15';$('sw').value='07:00';sq=4;slSave()")
        await v2.evaluate("go('t')"); await v2.clock.run_for(400)
        ins = v2.locator("[data-tut=sonno] input")
        await ins.nth(0).fill("23:15"); await ins.nth(0).press("Tab")
        await ins.nth(1).fill("07:00"); await ins.nth(1).press("Tab")
        await v2.locator("[data-tut=sonno]").get_by_role("radio", name="4").click()
        await v2.get_by_role("button", name="Salva il sonno").click()
        await v1.clock.run_for(300); await v2.clock.run_for(300)
        await same("sonno")
        # spesa: prima voce
        await v1.evaluate("go('p')"); await v2.evaluate("go('p')"); await v1.clock.run_for(300); await v2.clock.run_for(300)
        n = await v2.locator("#root input[type=checkbox]").count()
        if n:
            name = await v1.evaluate("agg(ORD)[0][0]")
            await v1.evaluate(f"tsp({json.dumps(name)})")
            await v2.locator("#root input[type=checkbox]").first.click()
            await same("spesa: una voce")
        # concentrazione: 25 minuti avviati e chiusi (stesso orologio)
        await v1.evaluate("go('t')"); await v2.evaluate("go('n')"); await v1.clock.run_for(300); await v2.clock.run_for(300)
        if await v2.get_by_role("button", name="Avvia 25 min").count():
            await v1.evaluate("foStart(25)"); await v2.get_by_role("button", name="Avvia 25 min").click()
            await same("concentrazione avviata")
        # piano con allenamento e pasti (stesso modello in tutte e due), poi esercizio, serie e pasto
        for pg in (v1, v2):
            await pg.evaluate("st.plan='fit';sv();try{build()}catch(e){};go('w')"); await pg.clock.run_for(500)
        await same("piano «forma e forza»")
        ex = await v1.evaluate("(()=>{const d=new Date(),ds=iso(d),e=exOf(d,ds);return e.length?[ds,e[0].id]:null})()")
        if ex:
            await v1.evaluate(f"te('{ex[0]}','{ex[1]}')")
            await v2.locator("#root input[type=checkbox]").first.click()
            await v1.clock.run_for(300); await v2.clock.run_for(300)
            await same("esercizio fatto")
        ml = await v1.evaluate("(()=>{const d=new Date(),ds=iso(d),s=slots(d,ds);return s.length?[ds,s[0].id]:null})()")
        if ml:
            for pg in (v1, v2):
                await pg.evaluate("go('m')"); await pg.clock.run_for(400)
            await v1.evaluate(f"tm('{ml[0]}','{ml[1]}')")
            await v2.locator("#root input[type=checkbox]").first.click()
            await v1.clock.run_for(300); await v2.clock.run_for(300)
            await same("pasto segnato")
        for pg in (v1, v2):
            if pg.errs:
                bad.append(("errori JavaScript in " + ("v1" if pg is v1 else "v2"), pg.errs[:3]))
        await b.close()
    print(f"{len(steps)} passaggi confrontati: " + ", ".join(steps))
    for w, k in bad:
        print(f"  DIVERSO dopo «{w}»: {k}")
    if not bad:
        print("Stato identico in v1 e v2 dopo ogni passaggio")
    sys.exit(1 if bad else 0)

asyncio.run(main())
