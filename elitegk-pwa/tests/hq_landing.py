"""Landing (/pro e testo statico di /) e cabina di regia (HQ) nella direzione B: aspetto, accessibilità, niente regressioni.
Uso: python tests/hq_landing.py [--shots]   (dalla cartella elitegk-pwa; per axe: npm --prefix tests i --no-save axe-core@4)
--shots salva solo le schermate in tests/out/hql_* senza controlli (utile per il confronto prima/dopo)."""
import asyncio, functools, http.server, json, os, re, subprocess, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
AXE = os.path.join(ROOT, "tests", "node_modules", "axe-core", "axe.min.js")
os.makedirs(OUT, exist_ok=True)
SHOTS = "--shots" in sys.argv
FAIL, NOTES = [], []


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-cache")
            super().end_headers()
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]


def check(ok, what):
    if SHOTS:
        return
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        FAIL.append(what)


async def page(b, w, h, scheme="dark"):
    pg = await b.new_page(viewport={"width": w, "height": h}, color_scheme=scheme)
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and "favicon" not in m.text and "/api/" not in m.text and pg.errs.append(m.text))
    return pg


async def axe(pg, name):
    if SHOTS:
        return
    if not os.path.exists(AXE):
        NOTES.append("axe-core non installato: accessibilità automatica saltata")
        return
    await pg.add_script_tag(path=AXE)
    v = await pg.evaluate("""axe.run({exclude:[['[aria-hidden=true]']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']}).then(r=>r.violations.map(v=>({id:v.id,n:v.nodes.length,t:v.nodes.slice(0,3).map(x=>x.target.join(' '))})))""")
    check(not v, "%s: accessibilità senza errori (axe) %s" % (name, json.dumps(v)[:600] if v else ""))


STYLE_JS = """(()=>{const out={loops:[],heavy:[],grad:[],caps:[]};
 for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e);if(e.closest('[aria-hidden=true]')&&s.animationIterationCount!=='infinite')continue;
  if(s.animationIterationCount==='infinite'&&s.animationName!=='none'&&e.getClientRects().length)out.loops.push((e.className||e.tagName)+':'+s.animationName);
  if(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1)&&+s.fontWeight>=700&&e.getClientRects().length)out.heavy.push((e.className||e.tagName)+':'+s.fontWeight);
  if(/(linear|radial)-gradient/.test(s.backgroundImage))out.grad.push(e.className||e.tagName);
  if(s.textTransform==='uppercase'&&e.textContent.trim().length>2&&e.getClientRects().length)out.caps.push(e.className||e.tagName)}
 for(const k in out)out[k]=[...new Set(out[k])].slice(0,8);return out})()"""


async def unslop(pg, name):
    r = await pg.evaluate(STYLE_JS)
    check(not r["loops"], "%s: niente animazioni in loop %s" % (name, r["loops"]))
    check(not r["heavy"], "%s: pesi 400-600 (niente grassetti 700-900) %s" % (name, r["heavy"]))
    check(not r["grad"], "%s: niente sfumature %s" % (name, r["grad"]))
    check(not r["caps"], "%s: niente etichette tutte maiuscole %s" % (name, r["caps"]))
    f = await pg.evaluate("getComputedStyle(document.body).fontFamily")
    check("Space Grotesk" in f, "%s: carattere Space Grotesk (%s)" % (name, f[:40]))


async def landing(b, base):
    for w, h, sc in [(390, 844, "dark"), (1280, 900, "dark"), (1280, 900, "light"), (320, 640, "dark")]:
        tag = "%d_%s" % (w, sc)
        pg = await page(b, w, h, sc)
        reqs = []
        pg.on("request", lambda r: reqs.append(r.url))
        await pg.goto(base + "/pro.html")
        await pg.wait_for_timeout(900)
        first = [u for u in reqs if "/pro-img/" in u]
        await pg.screenshot(path=os.path.join(OUT, "hql_pro_%s.png" % tag), full_page=True)
        if SHOTS:
            await pg.close()
            continue
        for r in ["pt", "nu", "both", "gym"]:
            await pg.click('[data-r="%s"]' % r)
            await pg.wait_for_timeout(200)
            check(await pg.evaluate("document.querySelectorAll('#psteps [role=tab]').length>=4"), "pro %s %s: passi della demo" % (tag, r))
        await pg.click('[data-r="nu"]')
        check(await pg.evaluate("document.querySelector('[data-w]').textContent=='pazienti'"), "pro %s: «pazienti» per il nutrizionista" % tag)
        check(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), "pro %s: niente scorrimento orizzontale" % tag)
        # immagini della demo: si scaricano solo quelle mostrate, non tutte all'avvio
        check(len(set(first)) <= 5, "pro %s: all'apertura solo le immagini della demo che servono (%d)" % (tag, len(set(first))))
        check(await pg.evaluate("!!document.querySelector('img[src*=\"/v2/mascot/\"]')"), "pro %s: la mascotte nuova" % tag)
        check(await pg.evaluate("!document.querySelector('.zn')"), "pro %s: niente vecchia lepre disegnata" % tag)
        await unslop(pg, "pro " + tag)
        # passi a schede: tastiera e pausa (WCAG 2.2.2)
        if w == 1280 and sc == "dark":
            await pg.focus("#psteps [role=tab][aria-selected=true]")
            await pg.keyboard.press("ArrowRight")
            check(await pg.evaluate("document.activeElement.getAttribute('aria-selected')=='true'&&document.activeElement.dataset.ps=='1'"), "pro: frecce sui passi della demo")
            check(await pg.evaluate("!!document.getElementById('pplay')&&!!document.getElementById('cplay')"), "pro: pulsanti per fermare lo scorrimento automatico")
            await pg.click("#pplay")
            s0 = await pg.evaluate("document.querySelector('#psteps [aria-selected=true]').dataset.ps")
            await pg.wait_for_timeout(6500)
            check(await pg.evaluate("document.querySelector('#psteps [aria-selected=true]').dataset.ps") == s0, "pro: in pausa i passi restano fermi")
            check(await pg.evaluate("!!document.getElementById('pstage').getAttribute('role')"), "pro: area della demo come pannello delle schede")
            # modulo: tutti i passi, consenso non spuntato
            check(await pg.evaluate("!document.querySelector('#wl [name=consent]').checked"), "pro: consenso non già spuntato")
        await axe(pg, "pro " + tag)
        check(not pg.errs, "pro %s: nessun errore JavaScript %s" % (tag, "; ".join(pg.errs[:3])))
        await pg.close()
    # / : testo leggibile già nell'HTML (motori di ricerca, IA, anteprime) che l'app sostituisce quando parte
    if not SHOTS:
        import urllib.request
        html = urllib.request.urlopen(base + "/").read().decode()
        body = html.split("<body", 1)[1]
        from html.parser import HTMLParser

        class Txt(HTMLParser):
            """Testo visibile dell'HTML (senza script e stili), come lo legge un motore di ricerca prima del JavaScript."""
            def __init__(self):
                super().__init__()
                self.skip, self.out = 0, []

            def handle_starttag(self, tag, a):
                self.skip += tag in ("script", "style")

            def handle_endtag(self, tag):
                self.skip -= tag in ("script", "style") and self.skip > 0

            def handle_data(self, d):
                if not self.skip:
                    self.out.append(d)
        tp = Txt()
        tp.feed(body)
        txt = " ".join(tp.out)
        check("<h1" in body, "/: titolo h1 nell'HTML")
        check(len(re.sub(r"\s+", " ", txt).strip()) > 250, "/: testo che spiega cos'è Gino Fit nell'HTML")
        check('href="/pro"' in body, "/: link alla pagina per i professionisti nell'HTML")
        pg = await page(b, 390, 844)
        await pg.goto(base + "/?demo=both")
        await pg.wait_for_timeout(2500)
        check(await pg.evaluate("!document.getElementById('seo')||!document.getElementById('seo').getClientRects().length||document.getElementById('seo').closest('[hidden]')!==null"), "/: il testo statico sparisce quando parte l'app")
        check(await pg.evaluate("document.querySelectorAll('h1').length<=1"), "/: al massimo un h1 con l'app avviata")
        check(not pg.errs, "/: nessun errore JavaScript %s" % "; ".join(pg.errs[:3]))
        await pg.close()


def hq_data():
    now = 1765700000000
    d = 864e5
    return {"pros": [{"uid": 2, "name": "Dott.ssa Prova", "roles": "nu", "created": now, "username": "prova", "cl": 3, "inv": 1, "act": now, "msg": now},
                     {"uid": 3, "name": "Coach Prova", "roles": "pt", "created": now - 9 * d, "username": "coach", "cl": 0, "inv": 0, "act": None, "msg": None}],
            "users": {"n": 10, "n30": 4}, "links": 3, "me": "admin", "kv": {},
            "wl": [{"id": 1, "role": "pt", "name": "Persona Prova", "city": "Online", "contact": "prova@example.com", "clients": "11-30", "price": "30 €", "model": "Fisso al mese", "tools": "Excel", "follow": "Check-in fisso ogni settimana", "pain": "Rincorrere i clienti su WhatsApp", "hours": "2-5 ore", "pilot": "Sì", "interview": "Sì, volentieri", "src": "linkedin", "note": "", "created": now - d},
                   {"id": 2, "role": "nu", "name": "Altra Prova", "city": "Milano", "contact": "333", "clients": "1-10", "price": "Non saprei", "model": "Non saprei", "tools": "PDF o Word", "follow": "Solo al controllo successivo", "pain": "Tempo perso a scrivere e aggiornare i piani", "hours": "Meno di 2 ore", "pilot": "Forse, voglio vederlo prima", "interview": "No, grazie", "src": "", "note": "", "created": now - 3 * d}],
            "iv": [],
            "fb": [{"id": 1, "k": "af", "mood": -1, "text": "non trovo il tasto", "page": "t", "dev": "telefono iOS", "created": now, "username": "marta", "pro": None}],
            "errs": [{"h": "x", "m": "TypeError: x is undefined", "src": "/js/app.js:10", "page": "tab:t", "ver": "web", "ua": "Mozilla/5.0", "n": 3, "first": now, "last": now}],
            "sec": [{"act": "login_fail", "at": now, "ip": "h1", "n": 2}],
            "studios": [{"id": 1, "name": "Studio Prova", "owner": "prova", "members": 3, "clients": 12, "appts": 5, "created": now}]}


async def hq(b, base):
    mk = subprocess.run(["node", "--input-type=module", "-e", "import('./lib/hq/market.js').then(m=>console.log(JSON.stringify(m.MARKET)))"], cwd=ROOT, capture_output=True, text=True).stdout or "{}"
    data = hq_data()
    for w, h, sc in [(1280, 900, "dark"), (1280, 900, "light"), (390, 844, "dark")]:
        tag = "%d_%s" % (w, sc)
        pg = await page(b, w, h, sc)

        async def route(r):
            u = r.request.url.split("/api/")[1].split("?")[0]
            body = {"me": {"user": {"username": "admin", "admin": True}}, "hq": data, "hq/market": json.loads(mk)}.get(u, {"ok": 1})
            await r.fulfill(status=200, content_type="application/json", body=json.dumps(body))
        await pg.route(re.compile(r"/api/"), route)
        await pg.goto(base + "/hq.html")
        await pg.wait_for_timeout(1200)
        keys = await pg.evaluate("SECS.map(x=>x[0])")
        for k in keys:
            await pg.evaluate("go('%s')" % k)
            await pg.wait_for_timeout(350)
            check(await pg.evaluate("document.getElementById('root').innerHTML.length>300"), "hq %s: sezione %s" % (tag, k))
            check(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), "hq %s: sezione %s senza scorrimento orizzontale" % (tag, k))
            if k in ("home", "leads", "pros", "fb", "road", "mkt", "num", "iv") or SHOTS:
                await pg.screenshot(path=os.path.join(OUT, "hql_hq_%s_%s.png" % (tag, k)), full_page=w > 400)
            if not SHOTS and w == 1280 and sc == "dark" and k in ("home", "leads", "pros", "fb", "err", "sec", "studi", "road"):
                await axe(pg, "hq %s %s" % (tag, k))
            if not SHOTS and k in ("home", "leads", "pros"):
                await unslop(pg, "hq %s %s" % (tag, k))
        if not SHOTS:
            check(await pg.evaluate("!/[\\u{1F300}-\\u{1FAFF}\\u2705\\u274C\\u2714]/u.test(document.querySelector('.app').innerText)"), "hq %s: niente emoji nell'interfaccia" % tag)
            # finestra: Esc chiude e il fuoco torna dove era
            await pg.evaluate("go('home')")
            await pg.wait_for_timeout(300)
            await pg.evaluate("goalSet()")
            await pg.wait_for_timeout(200)
            check(await pg.evaluate("!!document.querySelector('.mdc[role=dialog]')"), "hq %s: finestra come dialogo" % tag)
            await pg.keyboard.press("Escape")
            await pg.wait_for_timeout(300)
            check(await pg.evaluate("!document.querySelector('.mdl')"), "hq %s: Esc chiude la finestra" % tag)
        check(not pg.errs, "hq %s: nessun errore JavaScript %s" % (tag, "; ".join(pg.errs[:3])))
        await pg.close()
    # schermata di accesso dell'HQ
    pg = await page(b, 390, 844)
    await pg.route(re.compile(r"/api/"), lambda r: r.fulfill(status=401, content_type="application/json", body='{"e":"no"}'))
    await pg.goto(base + "/hq.html")
    await pg.wait_for_timeout(800)
    await pg.screenshot(path=os.path.join(OUT, "hql_hq_login.png"))
    check(await pg.evaluate("!!document.getElementById('lf')"), "hq: schermata di accesso")
    await axe(pg, "hq accesso")
    await pg.close()


async def main():
    base = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await landing(b, base)
        await hq(b, base)
        await b.close()
    for n in sorted(set(NOTES)):
        print("nota " + n)
    if SHOTS:
        print("Schermate in tests/out/hql_*")
        return
    print("\n" + ("Tutto ok" if not FAIL else "%d controlli falliti" % len(FAIL)))
    sys.exit(1 if FAIL else 0)

asyncio.run(main())
