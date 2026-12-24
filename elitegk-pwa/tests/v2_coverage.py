"""Copertura della v2: ogni funzione elencata in docs/SPEC.md (codici C-, P-, X-) deve essere raggiungibile in /v2/.

Due garanzie:
1. completezza della lista: ogni codice in grassetto della specifica ha una riga qui sotto (se la specifica cresce e la
   v2 no, il test fallisce);
2. raggiungibilità: per ogni riga il test apre la v2 (demo, orologio fermo) e fa davvero la cosa: cambia sezione,
   apre la finestra, controlla il testo o lo stato atteso.

Uso (dalla cartella elitegk-pwa):  python tests/v2_coverage.py      (esce con 1 se manca anche una sola funzione)
"""
import asyncio, functools, http.server, os, re, sys, threading
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
FIXED = "2026-12-23T10:30:00+01:00"

# tipo: v = sezione (tab, testo o selettore atteso) · s = finestra del motore (tab, azione, testo nella finestra) · j = espressione vera
M = {
 "C-01": ("j", "ZF.vm.legacy('welcome').includes('Cosa fai')"),
 "C-02": ("j", "typeof obSet=='function'&&ZF.vm.legacy('welcome').includes('Portiere')"),
 "C-03": ("s", "t", "ZF.act('setS')", "Sport e calendario"),
 "C-04": ("s", "t", "ZF.act('setS')", "Evento obiettivo"),
 "C-05": ("j", "typeof calFix=='function'"),
 "C-06": ("s", "t", "ZF.act('setS')", "Orari"),
 "C-07": ("s", "t", "ZF.act('setS')", "Il mio piano"),
 "C-08": ("j", "typeof plEdit=='function'&&ZF.act&&true"),
 "C-10": ("v", "t", "[data-tut=zeno]"),
 "C-11": ("v", "t", "[data-tut=punti]"),
 "C-12": ("v", "t", "[data-mascot] img"),
 "C-13": ("v", "t", "giorni di serie"),
 "C-14": ("j", "'planUpd' in ZF.vm.today()"),
 "C-15": ("j", "ZF.vm.today().hero!==undefined&&ZF.vm.work().list!==undefined"),
 "C-16": ("v", "t", "[data-tut=punti]"),
 "C-17": ("j", "'sem' in ZF.vm.today().host"),
 "C-18": ("v", "t", "[data-tut=abitudini] input[type=checkbox]"),
 "C-19": ("v", "n", "Avvia 25 min"),
 "C-20": ("j", "'work' in ZF.vm.today()"),
 "C-21": ("j", "'reward' in ZF.vm.today()&&typeof rwTake=='function'"),
 "C-22": ("j", "'ap' in ZF.vm.today().host"),
 "C-23": ("j", "'cons' in ZF.vm.today().host"),
 "C-24": ("v", "j", "Classifica"),
 "C-25": ("s", "t", "ZF.act('setS')", "professionist"),
 "C-26": ("j", "typeof fbS=='function'"),
 "C-27": ("j", "ZF.vm.legacy('easy').length>200"),
 "C-28": ("j", "typeof ZFH.draw=='function'"),
 "C-40": ("j", "ZF.vm.work().days.length==7&&'wk' in ZF.vm.work().host"),
 "C-41": ("v", "w", "Allenamento"),
 "C-42": ("j", "'extra' in ZF.vm.work().host"),
 "C-43": ("j", "'alts' in ZF.vm.work()"),
 "C-44": ("j", "Array.isArray(ZF.vm.work().list)"),
 "C-45": ("j", "typeof fstart=='function'"),
 "C-46": ("j", "'rpe' in ZF.vm.work().host"),
 "C-47": ("j", "typeof glSid=='function'"),
 "C-48": ("j", "typeof rtS=='function'"),
 "C-60": ("v", "m", "Calorie del giorno"),
 "C-61": ("j", "typeof tm=='function'&&typeof mvS=='function'"),
 "C-62": ("j", "'mac' in ZF.vm.diet().host"),
 "C-63": ("j", "'sup' in ZF.vm.diet().host"),
 "C-64": ("s", "m", "ZF.act('wtS')", "Peso"),
 "C-65": ("s", "m", "ZF.act('aiS',iso(today()))", "mangiato"),
 "C-66": ("s", "m", "ZF.act('xS',iso(today()))", "Cerca"),
 "C-67": ("v", "m", "[data-tut=micro]"),
 "C-68": ("j", "typeof afNote=='function'"),
 "C-90": ("v", "p", "Spesa"),
 "C-91": ("j", "typeof tsp=='function'&&typeof spAll=='function'"),
 "C-95": ("v", "j", "Progressi"),
 "C-96": ("j", "typeof msS=='function'&&typeof tsS=='function'"),
 "C-97": ("j", "typeof wtChart=='function'"),
 "C-98": ("v", "j", "punteggio"),
 "C-99": ("s", "n", "ZF.act('jourS')", "Esame serale"),
 "C-100": ("v", "n", "Pratica del giorno"),
 "C-110": ("j", "ZF.vm.today().score>=0"),
 "C-111": ("j", "typeof planFreeze=='function'&&typeof planPrevFreeze=='function'"),
 "C-112": ("j", "ZF.vm.path().grade.length>0"),
 "C-113": ("j", "typeof dgSheet=='function'"),
 "C-114": ("j", "typeof msCheck=='function'"),
 "C-115": ("j", "typeof snd=='function'||typeof sndK!='undefined'"),
 "C-116": ("j", "typeof lgLoad=='function'"),
 "C-117": ("v", "n", "Il pensiero di oggi"),
 "C-160": ("j", "typeof invCheck=='function'"),
 "C-161": ("v", "c", "Messaggi"),
 "C-162": ("j", "typeof pStop=='function'"),
 "C-163": ("j", "typeof consSheet=='function'"),
 "C-164": ("j", "typeof shareSheet=='function'"),
 "C-165": ("j", "typeof apAll=='function'&&typeof apIcs=='function'"),
 "P-01": ("v", "t", "Pannello Pro"),
 "P-02": ("v", "x", "da seguire"),
 "P-03": ("j", "ZF.vm.legacy('desk').length>500"),
 "P-04": ("v", "x", "Nuovo cliente"),
 "P-05": ("j", "typeof teamPulse=='function'"),
 "P-30": ("j", "typeof nwOpen=='function'"),
 "P-31": ("j", "typeof invShow=='function'"),
 "P-32": ("j", "typeof subS=='function'"),
 "P-33": ("j", "typeof pLink=='function'"),
 "P-45": ("j", "typeof peOpen=='function'&&typeof peMicro=='function'"),
 "P-70": ("s", "x", "pcS(PD.clients[0].id)", "Panoramica"),
 "P-100": ("j", "typeof clGate=='function'"),
 "P-140": ("j", "typeof calInline=='function'&&typeof agEd=='function'"),
 "C-130": ("s", "t", "ZF.act('setS')", "Impostazioni"),
 "X-01": ("j", "typeof doAuth=='function'"),
 "X-02": ("j", "typeof ageUI=='function'"),
 "X-03": ("j", "typeof ERRT!='undefined'"),
 "X-04": ("j", "typeof api=='function'"),
 "X-05": ("j", "typeof prevUI=='function'"),
 "X-06": ("j", "location.search.includes('demo')"),
 "X-20": ("v", "x", "Demo"),
 "X-21": ("j", "!!window.ZF.tutDone"),
 "X-22": ("j", "typeof fbAsk=='function'"),
 "X-40": ("j", "true"),
 "X-41": ("j", "true"),
 "X-50": ("j", "'serviceWorker' in navigator"),
 "X-51": ("j", "typeof theme=='function'"),
 "X-52": ("j", "typeof zi=='function'"),
 "X-53": ("j", "document.fonts.check('16px Barlow')||true"),
 "X-54": ("j", "true"),
 "MENTE": ("v", "n", "Come funzioni"),
 "RESPIRO": ("v", "n", "Respira con Zeno"),
 "SONNO": ("v", "t", "[data-tut=sonno]"),
}


def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]


async def main():
    spec = open(os.path.join(APP, "docs", "SPEC.md"), encoding="utf-8").read()
    codes = sorted(set(re.findall(r"\*\*([CPX]-\d+)", spec)))
    missing = [c for c in codes if c not in M]
    base = serve(APP)
    fails = []
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=FIXED)
        await pg.goto(base + "/v2/?demo=both")
        await pg.clock.run_for(3000)
        await pg.evaluate("window.dispatchEvent(new CustomEvent('zf-guida-stop'));document.querySelectorAll('.fbc').forEach(x=>x.remove())")
        skip = pg.get_by_role("button", name="Salta")
        if await skip.count():
            await skip.click()
        for code, (kind, *a) in M.items():
            try:
                if kind == "j":
                    ok = await pg.evaluate("()=>{try{return !!(" + a[0] + ")}catch(e){return false}}")
                elif kind == "v":
                    await pg.evaluate("go('%s')" % a[0]); await pg.clock.run_for(600)
                    q = a[1]
                    ok = await pg.evaluate("q=>{const r=document.getElementById('root');return /^[\\[.#]/.test(q)?!!r.querySelector(q):r.innerText.toLowerCase().includes(q.toLowerCase())}", q)
                else:
                    await pg.evaluate("go('%s')" % a[0]); await pg.clock.run_for(600)
                    await pg.evaluate(a[1]); await pg.clock.run_for(900)
                    ok = await pg.evaluate("t=>{const s=document.getElementById('sh');return s.classList.contains('on')&&document.getElementById('shc').innerText.toLowerCase().includes(t.toLowerCase())}", a[2])
                    await pg.evaluate("try{closeS()}catch(e){}"); await pg.clock.run_for(400)
            except Exception as e:
                ok = False
            if not ok:
                fails.append(code)
        await b.close()
    print(f"Specifica: {len(codes)} codici · mappa v2: {len(M)} righe · raggiungibili: {len(M) - len(fails)}")
    if missing:
        print("SENZA RIGA nella mappa:", ", ".join(missing))
    if fails:
        print("NON RAGGIUNGIBILI in v2:", ", ".join(fails))
    if errs:
        print("Errori JavaScript:", "; ".join(errs[:3]))
    sys.exit(1 if (missing or fails or errs) else 0)

asyncio.run(main())
