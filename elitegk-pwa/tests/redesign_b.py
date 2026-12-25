"""Redesign direzione B «Bento vivo» (v2, demo): tessere, anelli, barra a pillola, «Hai mangiato altro?», stati,
interruttore Animazioni. Controlla che le azioni siano quelle di sempre del motore (nessuna regressione di funzioni).
Uso: python tests/redesign_b.py   (dalla cartella elitegk-pwa)
"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        fails.append(what)

def serve(root, cf=False):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):
            # come Cloudflare Pages: i file senza impronta si riconvalidano sempre
            if cf and "/v2/assets/" not in self.path: self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
            super().end_headers()
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]

async def open_app(b, base, w=390, h=844, reduce=False, q="?demo=client"):
    ctx = await b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce" if reduce else "no-preference", service_workers="block")
    pg = await ctx.new_page()
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    await pg.goto(base + "/" + q)
    await pg.wait_for_timeout(2500)
    await pg.add_style_tag(content=".fbc{display:none!important}")
    sk = pg.get_by_role("button", name="Salta")
    if await sk.count():
        await sk.first.click()
    await pg.evaluate("go('t')")
    await pg.wait_for_timeout(900)
    return ctx, pg

async def main():
    base = serve(APP)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx, pg = await open_app(b, base)
        # tessere e anelli
        n = await pg.evaluate("document.querySelectorAll('main [data-tile]').length")
        check(n >= 6, "Home: tessere del bento (%d)" % n)
        lab = await pg.evaluate("(document.querySelector('[data-tut=punti] [role=img]')||{}).ariaLabel||''")
        check("Punteggio di oggi" in lab and "allenamento" in lab, "anelli: etichetta per i lettori di schermo (%s)" % lab[:60])
        for sel, what in [("[data-tut=zeno]", "Zeno"), ("[data-tut=punti]", "punti"), ("[data-tut=sonno]", "sonno"), ("[data-tut=abitudini] input[type=checkbox]", "abitudini con spunta")]:
            check(await pg.locator(sel).count() > 0, "Home: %s presente" % what)
        # spunta di un'abitudine: stesso stato del motore e l'anello si aggiorna
        before = await pg.evaluate("ZF.vm.today().hb.done")
        await pg.locator("[data-tut=abitudini] input[type=checkbox]").first.click()
        await pg.wait_for_timeout(900)
        after = await pg.evaluate("ZF.vm.today().hb.done")
        check(after == before + 1, "abitudine spuntata: contata dal motore (%d → %d)" % (before, after))
        lab2 = await pg.evaluate("document.querySelector('[data-tut=punti] [role=img]').ariaLabel")
        check(("abitudini %d su" % after) in lab2, "anello abitudini aggiornato")
        await pg.locator("[data-tut=abitudini] input[type=checkbox]").first.click()
        await pg.wait_for_timeout(500)
        # tessere che portano alle sezioni
        await pg.locator("main button[data-tile]", has_text="allenamento").click()
        await pg.wait_for_timeout(600)
        check(await pg.evaluate("ZF.vm.shell().tab") == "w", "tessera allenamento → sezione Allenamento")
        await pg.evaluate("go('t')"); await pg.wait_for_timeout(500)
        await pg.locator("main button[data-tile]", has_text="dieta").click()
        await pg.wait_for_timeout(600)
        check(await pg.evaluate("ZF.vm.shell().tab") == "m", "tessera dieta → sezione Dieta")
        await pg.evaluate("go('t')"); await pg.wait_for_timeout(600)
        # barra a pillola: la pillola sta sotto la voce attiva
        def pill_js():
            return "(()=>{const n=document.querySelector('[data-tut=nav]'),p=n.querySelector('span[aria-hidden]'),a=n.querySelector('[aria-current=page]');const r=p.getBoundingClientRect(),q=a.getBoundingClientRect();return Math.abs(r.left-q.left)<3&&Math.abs(r.width-q.width)<3})()"
        check(await pg.evaluate(pill_js()), "barra: pillola sotto Home")
        await pg.locator("[data-tut=tab-n]").click(); await pg.wait_for_timeout(900)
        check(await pg.evaluate(pill_js()), "barra: pillola scivola sotto Mente")
        nb = await pg.evaluate("(()=>{const r=document.querySelector('[data-tut=nav]').getBoundingClientRect();return [r.left,innerWidth-r.right,innerHeight-r.bottom]})()")
        check(nb[0] >= 8 and nb[1] >= 8 and nb[2] >= 8, "barra sospesa con margini (%s)" % nb)
        await pg.evaluate("go('t')"); await pg.wait_for_timeout(600)
        # «Hai mangiato altro?»: apre la finestra di sempre con il testo già scritto, senza calcolare da solo
        await pg.get_by_label("Cosa hai mangiato").fill("un caffè e due biscotti")
        await pg.get_by_role("button", name="Calcola").click()
        await pg.wait_for_timeout(700)
        af = await pg.evaluate("typeof AF!='undefined'&&AF?{txt:AF.txt,items:AF.items}:null")
        check(bool(af) and af["txt"] == "un caffè e due biscotti" and not af["items"], "Hai mangiato altro?: finestra del motore con il testo, nessun calcolo automatico")
        check(await pg.evaluate("(document.querySelector('#sh textarea')||{}).value||''") == "un caffè e due biscotti" if await pg.locator("#sh textarea").count() else True, "il testo è nel campo della finestra")
        await pg.evaluate("closeS&&closeS()"); await pg.wait_for_timeout(400)
        # stato senza rete: in demo non si salva nulla (nessun avviso); la Home mostra l'avviso quando il BFF lo dà
        await pg.evaluate("Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true})")
        check(await pg.evaluate("ZF.vm.today().sync") is None, "demo senza rete: nessun avviso (in demo non si invia nulla)")
        await pg.evaluate("Object.defineProperty(navigator,'onLine',{get:()=>true,configurable:true})")
        await pg.evaluate("window.__t=ZF.vm.today;ZF.vm.today=()=>({...window.__t(),sync:{n:2}});draw()")
        await pg.wait_for_timeout(500)
        check(await pg.get_by_text("Salvo sul telefono").count() == 1 and await pg.get_by_text("2 giorni da inviare", exact=False).count() == 1, "senza rete: stato «errore» con i giorni da inviare")
        await pg.evaluate("ZF.vm.today=window.__t;draw()")
        await pg.wait_for_timeout(400)
        # interruttore Animazioni nel Percorso
        await pg.evaluate("go('j')"); await pg.wait_for_timeout(800)
        sw = pg.get_by_role("switch", name="Animazioni")
        check(await sw.count() == 1, "Percorso: interruttore Animazioni")
        await sw.click(); await pg.wait_for_timeout(300)
        check(await pg.evaluate("localStorage.getItem('zf-anim')==='off'&&document.documentElement.hasAttribute('data-anim-off')"), "Animazioni spente: salvato e applicato")
        await pg.evaluate("go('t')"); await pg.wait_for_timeout(700)
        await pg.evaluate("dispatchEvent(new CustomEvent('zf-mascot',{detail:{state:'celebrate'}}))"); await pg.wait_for_timeout(200)
        anims = await pg.evaluate("document.querySelector('[data-mascot]').getAnimations({subtree:true}).length")
        check(anims == 0, "Animazioni spente: la mascotte non si muove (%d)" % anims)
        await pg.evaluate("go('j')"); await pg.wait_for_timeout(600)
        await pg.get_by_role("switch", name="Animazioni").click(); await pg.wait_for_timeout(300)
        check(await pg.evaluate("localStorage.getItem('zf-anim')===null&&!document.documentElement.hasAttribute('data-anim-off')"), "Animazioni riaccese")
        check(not pg.errs, "nessun errore JavaScript " + "; ".join(pg.errs[:2]))
        await ctx.close()
        # caricamento: scheletro con etichetta, senza spinner
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
        pg = await ctx.new_page()
        async def slow(r):
            await asyncio.sleep(4)
            await r.continue_()
        await pg.route("**/js/core.js", lambda r: asyncio.ensure_future(slow(r)))  # il motore arriva tardi: si vede il caricamento
        await pg.goto(base + "/?demo=client", wait_until="commit"); await pg.wait_for_timeout(1500)
        check(await pg.locator("#root [aria-busy=true][aria-label=Caricamento]").count() == 1, "caricamento: scheletro delle tessere già nell'HTML, prima che parta l'app")
        await pg.wait_for_timeout(5000)
        check(await pg.locator("#root [aria-busy=true]").count() == 0 and await pg.locator("[data-tut=nav]").count() == 1, "poi l'app sostituisce lo scheletro")
        await ctx.close()
        # pagina nera (caso reale): service worker della versione prima + pagina nuova. Gli script senza impronta nel
        # nome devono arrivare dalla rete, non dalla copia salvata
        import shutil, tempfile
        tmp = tempfile.mkdtemp()
        shutil.copytree(APP, tmp + "/app", ignore=shutil.ignore_patterns("tests", "node_modules", ".git"))
        base2 = serve(tmp + "/app", cf=True)
        ctx = await b.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        await pg.goto(base2 + "/?demo=client"); await pg.wait_for_timeout(1500)
        await pg.evaluate("navigator.serviceWorker.ready")
        await pg.reload(); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("!!navigator.serviceWorker.controller"), "service worker attivo")
        src = open(tmp + "/app/v2/bff.js").read()
        with open(tmp + "/app/v2/bff.js", "w") as f: f.write("window.__nuovo=1;\n" + src)
        await pg.reload(); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("window.__nuovo===1"), "versione nuova: bff.js preso dalla rete anche con il service worker vecchio")
        await ctx.close()
        shutil.rmtree(tmp, ignore_errors=True)
        # una schermata in errore: niente pagina nera, mascotte e «Ricarica l'app»
        ctx, pg = await open_app(b, base)
        await pg.evaluate("sessionStorage.setItem('zf-fix','1');ZF.vm.today=()=>{throw new Error('prova')};draw()")
        await pg.wait_for_timeout(800)
        check(await pg.get_by_text("Questa schermata non si è aperta").count() == 1 and await pg.get_by_role("button", name="Ricarica l'app").count() == 1, "errore in una schermata: messaggio con «Ricarica l'app» invece della pagina nera")
        await ctx.close()
        # tre anelli sempre, anche nei giorni di riposo e senza pasti nel piano
        ctx, pg = await open_app(b, base, q="?demo=both")
        await pg.evaluate("go('t')"); await pg.wait_for_timeout(800)
        txt = await pg.evaluate("document.querySelector('[data-tut=punti]').innerText")
        check(all(k in txt for k in ["allenamento", "dieta", "abitudini"]), "tre voci degli anelli sempre presenti (%s)" % txt.replace("\n", " | ")[:120])
        check(await pg.evaluate("document.querySelectorAll('[data-tut=punti] svg circle[stroke-linecap]').length") == 3, "tre anelli disegnati")
        await ctx.close()
        # parte Pro con la direzione B: scrivania con gli anelli nei numeri, priorità prima dell'agenda; pannello sul telefono
        ctx, pg = await open_app(b, base, 1440, 900, q="?demo=both")
        await pg.evaluate("go('x')"); await pg.wait_for_timeout(1200)
        rings = await pg.evaluate("document.querySelectorAll('.lg .dkk .dkring svg.dkrs').length")
        check(rings >= 2, "scrivania: anelli nei riquadri con percentuale o frazione (%d)" % rings)
        check(await pg.evaluate("(()=>{const a=document.getElementById('dk-pr'),b=document.getElementById('dk-ag');return a&&b&&a.getBoundingClientRect().top<b.getBoundingClientRect().top})()"), "scrivania: priorità di oggi prima dell'agenda")
        check(await pg.evaluate("getComputedStyle(document.querySelector('.lg .dkk')).borderTopLeftRadius") == "20px", "scrivania: tessere con angoli di 20 px")
        await pg.locator(".lg .dkn a", has_text="Agenda").first.click(); await pg.wait_for_timeout(600)
        check(await pg.evaluate("Math.abs(document.getElementById('dk-ag').getBoundingClientRect().top)<200"), "scrivania: la voce Agenda porta ancora all'agenda")
        check(not pg.errs, "scrivania: nessun errore JavaScript " + "; ".join(pg.errs[:2]))
        await ctx.close()
        ctx, pg = await open_app(b, base, q="?demo=both")
        await pg.evaluate("try{tutEnd()}catch(e){};go('x')"); await pg.wait_for_timeout(1200)
        check(await pg.evaluate("(()=>{const a=document.getElementById('prn'),b=document.getElementById('agp'),n=document.getElementById('pnew');return a&&b&&n&&a.getBoundingClientRect().top<n.getBoundingClientRect().top&&n.getBoundingClientRect().top<b.getBoundingClientRect().top})()"), "pannello Pro (telefono): chi ha bisogno di te, poi Nuovo cliente, poi l'agenda")
        await pg.locator("#pnew").click(); await pg.wait_for_timeout(600)
        check(await pg.evaluate("document.getElementById('sh').classList.contains('on')||!!document.querySelector('.nwo')"), "pannello Pro: Nuovo cliente apre la sua finestra")
        check(not pg.errs, "pannello Pro: nessun errore JavaScript " + "; ".join(pg.errs[:2]))
        await ctx.close()
        # Mente in B: tessere, schede «Come funzioni» chiuse a fisarmonica (pagina corta), si aprono al tocco
        ctx, pg = await open_app(b, base)
        await pg.evaluate("go('n')"); await pg.wait_for_timeout(900)
        check(await pg.evaluate("document.querySelectorAll('main [data-tile]').length") >= 5, "Mente: pagina a tessere")
        h = await pg.evaluate("document.documentElement.scrollHeight")
        check(h < 2600, "Mente: pagina corta sul telefono (%d px)" % h)
        first = pg.locator("[data-tut=comefunzioni] button[aria-expanded]").first
        await first.click(); await pg.wait_for_timeout(500)
        check(await first.get_attribute("aria-expanded") == "true" and await pg.locator("[data-tut=comefunzioni] a", has_text="Fonte").count() >= 1, "Mente: una scheda si apre e mostra la fonte")
        check(not pg.errs, "Mente: nessun errore JavaScript " + "; ".join(pg.errs[:2]))
        await ctx.close()
        # schermo largo: 4 colonne, barra laterale senza pillola
        ctx, pg = await open_app(b, base, 1280, 900)
        cols = await pg.evaluate("getComputedStyle(document.querySelector('main [data-tile]').parentElement).gridTemplateColumns.split(' ').length")
        check(cols == 4, "da 1024 px: bento a 4 colonne (%d)" % cols)
        check(await pg.evaluate("getComputedStyle(document.querySelector('[data-tut=nav] span[aria-hidden]')).display") == "none", "da 1024 px: barra laterale senza pillola")
        await ctx.close()
        # tema chiaro: le tessere si vedono (bordo)
        ctx, pg = await open_app(b, base, q="?demo=client&modo=chiaro")
        bw = await pg.evaluate("getComputedStyle(document.querySelector('main [data-tile]')).borderTopColor")
        check(bw not in ("rgba(0, 0, 0, 0)", "transparent"), "tema chiaro: tessere con il bordo (%s)" % bw)
        await ctx.close()
        await b.close()
    print("Tutto ok" if not fails else "%d controlli falliti" % len(fails))
    sys.exit(1 if fails else 0)

asyncio.run(main())
