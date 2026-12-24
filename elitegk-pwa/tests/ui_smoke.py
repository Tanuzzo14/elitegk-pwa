"""Prova delle schermate nel browser (Playwright), senza server: usa la demo dell'app.
Avvio:  python tests/ui_smoke.py   (dalla cartella elitegk-pwa; serve `pip install playwright` e `playwright install chromium`)
Fallisce se una schermata va in errore JavaScript o se manca un elemento atteso.
Le schermate finiscono in tests/out/ (nel workflow di GitHub si scaricano dagli artifact)."""
import asyncio, functools, http.server, os, re, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
os.makedirs(OUT, exist_ok=True)
FAIL = []


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Q, directory=ROOT)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]


def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        FAIL.append(what)


async def page(b, w, h):
    pg = await b.new_page(viewport={"width": w, "height": h})
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and "favicon" not in m.text and pg.errs.append(m.text))
    return pg


async def app_demo(b, base, role, w, h):
    tag = "%s_%d" % (role, w)
    pg = await page(b, w, h)
    await pg.goto(base + "/v1/?demo=" + role)
    await pg.wait_for_timeout(2500)
    check(await pg.evaluate("document.getElementById('v').innerHTML.length>500"), tag + ": pannello Pro disegnato")
    if w >= 1000:
        check(await pg.evaluate("!!document.querySelector('.dk')"), tag + ": scrivania desktop")
    check(await pg.evaluate("!!document.querySelector('#dk-ag,#agp')"), tag + ": riquadro agenda")
    await pg.screenshot(path=os.path.join(OUT, tag + "_pro.png"))
    ids = await pg.evaluate("PD.clients.map(c=>c.id)")
    check(len(ids) > 0, tag + ": clienti demo")
    cid = ids[0]
    tabs = await pg.evaluate("(()=>{const c=PD.clients.find(x=>x.id==%d);return cxTabs(c).map(t=>t[0])})()" % cid)
    await pg.evaluate("pcS(%d)" % cid)
    await pg.wait_for_timeout(700)
    for t in tabs:
        await pg.evaluate("cxTab('%s')" % t)
        await pg.wait_for_timeout(350)
        check(await pg.evaluate("!!document.querySelector('#shc .cxw')"), tag + ": scheda cliente, tab " + t)
    await pg.screenshot(path=os.path.join(OUT, tag + "_cliente.png"))
    await pg.evaluate("agEd(0,%d)" % cid)
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("!!document.getElementById('agc')"), tag + ": scheda appuntamento")
    await pg.evaluate("agClose()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("closeS()")
    await pg.evaluate("peOpen(%d)" % cid)
    await pg.wait_for_timeout(800)
    check(await pg.evaluate("!!document.querySelector('.pef')"), tag + ": editor del piano")
    await pg.evaluate("PE.dirty=0;PE=null;closeS()")
    # lato cliente con il piano di un cliente demo
    await pg.evaluate("""(()=>{const c=dmInit().clients.find(c=>c.state&&c.state.plan);if(c){st.plan=clone(c.state.plan);if(c.state.hb)st.hb=clone(c.state.hb);build()}})()""")
    for t in ["t", "w", "m", "p", "j"]:
        await pg.evaluate("go('%s')" % t)
        await pg.wait_for_timeout(350)
        check(await pg.evaluate("document.getElementById('v').innerHTML.length>200"), tag + ": vista " + t)
        left = await pg.evaluate("(()=>{EMR.lastIndex=0;const m=document.getElementById('v').innerText.match(EMR);return m?m.slice(0,5):[]})()")
        check(not left, tag + ": vista " + t + " senza emoji (icone a linee) " + " ".join(left))
    await pg.evaluate("st.set.ez=1;go('t')")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("!!document.querySelector('.card.ez')"), tag + ": vista essenziale")
    await pg.screenshot(path=os.path.join(OUT, tag + "_essenziale.png"), full_page=True)
    await pg.evaluate("st.set.ez=0;go('t')")
    # piano cambiato dal professionista: i giorni già vissuti mantengono il punteggio (planPrev → planFreeze)
    if role == "pt":
        sc = await pg.evaluate("""(()=>{const c=dmInit().clients.find(c=>c.state&&c.state.plan&&c.scope!='m');const keep=clone(st);st=clone(c.state);st.set=st.set||{};build();
          const a=streaks(),np=clone(st.plan),ex={};for(const k in np.ex||{})ex[k+'x']=np.ex[k];np.ex=ex;
          const ren=o=>{if(Array.isArray(o))o.forEach(ren);else if(o&&typeof o=='object'){if(typeof o.e=='string')o.e+='x';if(Array.isArray(o.alt))o.alt=o.alt.map(x=>x+'x');for(const k in o)if(k!='ex')ren(o[k])}};ren(np);
          st.planPrev=clone(st.plan);st.hbPrev=clone(st.hb);st.plan=np;build();planPrevFreeze();const b=streaks();const out=[a.full,b.full,!st.planPrev];st=keep;build();return out})()""")
        check(sc[0] > 0 and sc[0] == sc[1] and sc[2], tag + ": piano nuovo, punteggi dei giorni passati invariati %s" % sc)
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("!!document.querySelector('.sum')"), tag + ": vista completa di Oggi")
    await pg.evaluate("setS()")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("document.getElementById('sh').classList.contains('on')"), tag + ": impostazioni")
    await extra(pg, tag)
    check(not pg.errs, tag + ": nessun errore JavaScript " + "; ".join(pg.errs[:3]))
    await pg.close()


async def extra(pg, tag):
    """Controlli aggiunti dalle funzioni nuove (tutorial, feedback, studio…): definiti in ui_extra.py se c'è."""
    try:
        import ui_extra
    except ImportError:
        return
    await ui_extra.run(pg, tag, check, OUT)


async def login_screen(b, base, path="/v1/"):
    """Schermata di accesso (server simulato che risponde «non autenticato»): niente guida né finestre sopra.
    Si controlla sulla v1 (/v1/) e sull'app principale (/, la v2)."""
    pg = await page(b, 390, 844)
    async def route(r):
        await r.fulfill(status=401, content_type="application/json", body='{"e":"auth"}')
    await pg.route(re.compile(r"/api/"), route)
    await pg.goto(base + path)
    await pg.wait_for_timeout(2500)
    check(await pg.evaluate("document.getElementById('au').classList.contains('on')"), "login" + (" v2" if path == "/" else "") + ": schermata di accesso")
    if path == "/":
        check(await pg.evaluate("!!window.ZF&&!!document.getElementById('root')"), "/ apre la v2")
    check(await pg.evaluate("!document.getElementById('tuo')&&!TU"), "login: nessuna guida sopra l'accesso")
    # registrazione: età (18+ oppure 14-17 con mese e anno di nascita e conferma)
    await pg.evaluate("authUI('reg')")
    await pg.wait_for_timeout(200)
    check(await pg.evaluate("ageErr()") == "Dicci se hai almeno 18 anni", "registrazione: età obbligatoria")
    await pg.evaluate("AGE='m';ageDraw()")
    check(await pg.evaluate("!!document.getElementById('bmm')&&!!document.getElementById('bmy')&&!!document.getElementById('agc')"), "registrazione: 14-17 anni chiede mese, anno e conferma")
    await pg.evaluate("$('bmm').value='03';$('bmy').value=$('bmy').options[2].value;$('agc').checked=true")
    check(await pg.evaluate("ageErr()==''&&ageBody().adult===false&&/^\\d{4}-03$/.test(ageBody().bym)"), "registrazione: dati dell'età pronti per il server")
    await pg.evaluate("AGE='a';ageDraw()")
    check(await pg.evaluate("ageErr()==''&&ageBody().adult===true"), "registrazione: maggiorenne")
    pg.errs = [e for e in pg.errs if "401" not in e]
    check(not pg.errs, "login: nessun errore JavaScript " + "; ".join(pg.errs[:3]))
    await pg.close()


async def preview(b):
    """Anteprima di un ramo (dev.elitegk-pwa.pages.dev): schermata «ambiente di prova» con la demo, nessuna chiamata di accesso."""
    import mimetypes
    pg = await page(b, 390, 844)
    calls = []
    async def route(r):
        path = r.request.url.split(".pages.dev", 1)[1].split("?")[0].split("#")[0] or "/"
        if path.startswith("/api/"):
            calls.append(path)
            return await r.fulfill(status=500, body="{}")
        f = os.path.join(ROOT, (path.strip("/") or "index.html"))
        if os.path.isdir(f):
            f = os.path.join(f, "index.html")
        if not os.path.exists(f):
            return await r.fulfill(status=404, body="")
        await r.fulfill(status=200, body=open(f, "rb").read(), content_type=mimetypes.guess_type(f)[0] or "text/html")
    await pg.route(re.compile(r"https://dev\.elitegk-pwa\.pages\.dev/"), route)
    await pg.goto("https://dev.elitegk-pwa.pages.dev/")
    await pg.wait_for_timeout(1500)
    check(await pg.evaluate("document.getElementById('au').innerText.includes('Ambiente di prova')"), "anteprima: accesso disattivato, solo demo")
    check("/api/login" not in calls and "/api/me" not in calls, "anteprima: nessuna chiamata di accesso %s" % calls)
    await pg.screenshot(path=os.path.join(OUT, "anteprima.png"))
    await pg.goto("https://dev.elitegk-pwa.pages.dev/?demo=nu")
    await pg.wait_for_timeout(2500)
    check(await pg.evaluate("!document.getElementById('au').classList.contains('on')&&((document.getElementById('root')||document.getElementById('v')).innerHTML.length>500)"), "anteprima: la demo funziona")
    check(not [e for e in pg.errs if "500" not in e and "fetching the script" not in e], "anteprima: nessun errore JavaScript " + "; ".join(pg.errs[:3]))
    await pg.close()


async def landing(b, base, w, h):
    pg = await page(b, w, h)
    await pg.goto(base + "/pro.html")
    await pg.wait_for_timeout(800)
    for r in ["pt", "nu", "both", "gym"]:
        await pg.click('[data-r="%s"]' % r)
        await pg.wait_for_timeout(250)
        check(await pg.evaluate("document.querySelectorAll('#psteps .step').length>=4"), "landing %d %s: passi" % (w, r))
    await pg.click('[data-r="nu"]')
    check(await pg.evaluate("document.querySelector('[data-w]').textContent=='pazienti'"), "landing %d: pazienti per il nutrizionista" % w)
    check(await pg.evaluate("!!document.getElementById('cartella')"), "landing %d: sezione cartella" % w)
    await pg.screenshot(path=os.path.join(OUT, "landing_%d.png" % w), full_page=True)
    check(not pg.errs, "landing %d: nessun errore JavaScript %s" % (w, "; ".join(pg.errs[:3])))
    await pg.close()
    pg = await page(b, w, h)
    await pg.goto(base + "/share.html")
    await pg.wait_for_timeout(600)
    check(not pg.errs, "share %d: nessun errore JavaScript %s" % (w, "; ".join(pg.errs[:3])))
    await pg.close()
    # pagina per l'équipe: prima la password, poi la scheda e la risposta al consulto (chiamate simulate)
    import json
    pg = await page(b, w, h)
    sent = []
    async def route(r):
        u = r.request.url
        if "/api/share/ind" in u:
            sent.append(r.request.post_data)
            return await r.fulfill(status=200, content_type="application/json", body='{"ok":1}')
        if "/api/share/open" in u:
            body = json.loads(r.request.post_data)
            if body.get("pw") != "VERDE-LUPO-4821":
                return await r.fulfill(status=401, content_type="application/json", body=json.dumps({"e": "Password non corretta. Tentativi rimasti: 4."}))
            return await r.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": 1, "v": "v" * 30, "area": "ath", "secs": ["inj", "tests", "files"],
                "who": {"name": "Luca Prova", "pro": "PT Prova", "role": "fisio", "to": "Dott. Fisio", "exp": 1799999999999},
                "ath": {"inj": [{"z": "coscia_post", "side": "dx", "tp": "muscolare", "st": "rit", "d": "2026-12-01", "stop": 10}], "tests": [{"d": "2026-12-01", "k": "cmj", "v": 38.5}], "ct": [], "files": [{"id": "f1", "name": "Ecografia", "mime": "application/pdf", "size": 1000, "d": "2026-12-01"}], "ind": []}}))
        await r.fulfill(status=200, content_type="application/json", body=json.dumps({"pw": 1, "to": "Dott. Fisio", "pro": "PT Prova", "exp": 1799999999999}))
    await pg.route(re.compile(r"/api/share"), route)
    await pg.goto(base + "/share.html#t=" + "a" * 40)
    await pg.wait_for_timeout(600)
    check(await pg.evaluate("!!document.getElementById('pw')&&!document.body.innerText.includes('Coscia')"), "share %d: prima chiede la password, senza dati" % w)
    await pg.fill("#pw", "rosso-gatto-0000")
    await pg.click(".pwb button")
    await pg.wait_for_timeout(400)
    check("rimasti" in await pg.inner_text("#pwm"), "share %d: password sbagliata segnalata" % w)
    await pg.fill("#pw", "VERDE-LUPO-4821")
    await pg.click(".pwb button")
    await pg.wait_for_timeout(500)
    check(await pg.evaluate("document.body.innerText.includes('Coscia posteriore')"), "share %d: con la password si vede la scheda" % w)
    check(await pg.evaluate("document.body.innerText.includes('Gino Fit non risponde ai messaggi')&&document.body.innerText.includes('non cambia da sola')"), "share %d: avviso sulla risposta" % w)
    check(await pg.evaluate("document.querySelector('a[href*=\"share/file\"]').href.includes('&v=')"), "share %d: i documenti usano il gettone di visione" % w)
    await pg.fill("#indt", "Niente sprint per 2 settimane")
    await pg.click("#indf button")
    await pg.wait_for_timeout(400)
    check(len(sent) == 1 and "Niente sprint" in sent[0] and '"v":"vvvv' in sent[0], "share %d: risposta inviata con il gettone" % w)
    await pg.screenshot(path=os.path.join(OUT, "share_ath_%d.png" % w), full_page=True)
    pg.errs = [e for e in pg.errs if "401" not in e]  # la password sbagliata della prova
    check(not pg.errs, "share ath %d: nessun errore JavaScript %s" % (w, "; ".join(pg.errs[:3])))
    await pg.close()


async def hq(b, base):
    """Cabina di regia con dati finti (le chiamate /api sono simulate): ogni sezione si apre senza errori."""
    import json, subprocess
    mk = subprocess.run(["node", "--input-type=module", "-e", "import('./lib/hq/market.js').then(m=>console.log(JSON.stringify(m.MARKET)))"], cwd=ROOT, capture_output=True, text=True).stdout or "{}"
    now = 1765700000000
    data = {"pros": [{"uid": 2, "name": "Dott.ssa Prova", "roles": "nu", "created": now, "username": "prova", "cl": 3, "inv": 1, "act": now, "msg": now}],
            "users": {"n": 10, "n30": 4}, "links": 3, "wl": [], "kv": {}, "iv": [], "me": "admin",
            "fb": [{"id": 1, "k": "af", "mood": -1, "text": "non trovo il tasto", "page": "t", "dev": "telefono iOS", "created": now, "username": "marta", "pro": None}],
            "errs": [{"h": "x", "m": "TypeError: x is undefined", "src": "/js/app.js:10", "page": "tab:t", "ver": "web", "ua": "Mozilla/5.0", "n": 3, "first": now, "last": now}],
            "studios": [{"id": 1, "name": "Studio Prova", "owner": "prova", "members": 3, "clients": 12, "appts": 5, "created": now}]}
    pg = await page(b, 1280, 900)
    async def route(r):
        u = r.request.url.split("/api/")[1].split("?")[0]
        body = {"me": {"user": {"username": "admin", "admin": True}}, "hq": data, "hq/market": json.loads(mk)}.get(u, {})
        await r.fulfill(status=200, content_type="application/json", body=json.dumps(body))
    await pg.route(re.compile(r"/api/"), route)
    await pg.goto(base + "/hq.html")
    await pg.wait_for_timeout(1200)
    keys = await pg.evaluate("SECS.map(x=>x[0])")
    for k in keys:
        await pg.evaluate("go('%s')" % k)
        await pg.wait_for_timeout(300)
        check(await pg.evaluate("document.getElementById('root').innerHTML.length>300"), "hq: sezione " + k)
    await pg.evaluate("go('fb')")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("document.body.innerText.includes('non trovo il tasto')"), "hq: feedback visibile")
    await pg.screenshot(path=os.path.join(OUT, "hq_feedback.png"))
    check(not pg.errs, "hq: nessun errore JavaScript " + "; ".join(pg.errs[:3]))
    await pg.close()


async def v2(b, base):
    """App v2 (React 19 + Astryx su motore e BFF, build in v2/): ogni sezione si disegna senza errori, le finestre del motore si aprono."""
    for w, h in [(390, 844), (1280, 860)]:
        pg = await page(b, w, h)
        await pg.goto(base + "/v2/?demo=both")
        await pg.wait_for_timeout(1500)
        await pg.evaluate("try{tutEnd()}catch(e){}")
        sk = pg.get_by_role("button", name="Salta")
        if await sk.count():
            await sk.click()
        for t in ["x", "t", "w", "m", "n", "j", "p", "c"]:
            await pg.evaluate("go('%s')" % t)
            await pg.wait_for_timeout(400)
            check(await pg.evaluate("document.getElementById('root').innerText.length>80"), "v2 %d: sezione %s disegnata" % (w, t))
            await pg.screenshot(path=os.path.join(OUT, "v2_%d_%s.png" % (w, t)))
        await pg.evaluate("go('t')")
        await pg.wait_for_timeout(300)
        check(await pg.evaluate("!!document.querySelector('[data-mascot] img')"), "v2 %d: c'è Zeno vivo in Home" % w)
        check(await pg.evaluate("!!document.querySelector('[data-tut=sonno]')&&!!document.querySelector('[data-tut=punti]')"), "v2 %d: Home con punti, sonno e abitudini" % w)
        await pg.evaluate("ZF.act('setS')")
        await pg.wait_for_timeout(400)
        check(await pg.evaluate("document.getElementById('sh').classList.contains('on')&&getComputedStyle(document.getElementById('sh')).position=='fixed'"), "v2 %d: le impostazioni (finestra del motore) si aprono con il loro stile" % w)
        await pg.evaluate("closeS()")
        hb = await pg.evaluate("(()=>{const b=document.querySelector('#root input[type=checkbox]');if(!b)return null;const before=JSON.stringify(st.log);b.click();return before})()")
        await pg.wait_for_timeout(300)
        if hb is not None:
            check(await pg.evaluate("JSON.stringify(st.log)") != hb, "v2 %d: spuntare un'abitudine salva nello stato" % w)
        check(not pg.errs, "v2 %d: nessun errore JavaScript " % w + "; ".join(pg.errs[:3]))
        await pg.close()


async def main():
    base = serve()
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in [(390, 844), (1280, 900)]:
            for role in ["pt", "nu", "both"]:
                await app_demo(b, base, role, w, h)
            await landing(b, base, w, h)
        await hq(b, base)
        await login_screen(b, base)
        await login_screen(b, base, "/")
        await preview(b)
        await v2(b, base)
        await b.close()
    print("\n%d controlli falliti" % len(FAIL) if FAIL else "\nTutto ok")
    sys.exit(1 if FAIL else 0)


asyncio.run(main())
