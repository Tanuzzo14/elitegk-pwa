"""Regressioni dell'app su / : confronto pixel per pixel con un riferimento git (di solito origin/main).

Per ogni schermata (3 ruoli della demo, cliente e Pro, telefono e desktop, chiaro e scuro, le finestre principali)
apre la stessa pagina due volte, una dal riferimento e una dal codice attuale, con orologio fermo, numeri casuali
fissi e animazioni spente, e confronta le due immagini. Ogni pixel diverso è un fallimento, salvo le schermate
elencate in tests/regress_allow.json con il motivo (cambi voluti, da approvare nella PR).

Uso (dalla cartella elitegk-pwa):  python tests/regress_v1.py [riferimento]
Esce con 1 se c'è anche un solo pixel diverso non dichiarato. Le differenze finiscono in tests/out/regress/.
"""
import asyncio, functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
from playwright.async_api import async_playwright
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
REPO = os.path.dirname(APP)
OUT = os.path.join(HERE, "out", "regress")
REF = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
FIXED = "2026-12-23T10:30:00+01:00"  # mercoledì mattina: pasti, allenamento e promemoria tutti presenti

# rende la pagina deterministica: stessi numeri casuali, nessuna animazione, nessun cursore lampeggiante
INIT = """
(()=>{let s=42;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
const st=document.createElement('style');st.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
document.addEventListener('DOMContentLoaded',()=>document.head.appendChild(st));})();
"""

def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]

# (nome, ruolo demo, larghezza, tema, comandi JS dopo il caricamento)
SCREENS = []
for role in ["pt", "nu", "both"]:
    for w in [390, 1280]:
        SCREENS.append((f"{role}_{w}_pro", role, w, "light", "go('x')"))
        for t in ["t", "w", "m", "p", "j"]:
            SCREENS.append((f"{role}_{w}_{t}", role, w, "light", f"go('{t}')"))
for t in ["t", "w", "m", "x"]:
    SCREENS.append((f"both_390_{t}_dark", "both", 390, "dark", f"go('{t}')"))
SHEETS = {"impostazioni": "setS()", "sonno": "sleepS()", "mangiato": "aiS(iso(today()))", "cerca": "xS(iso(today()))", "peso": "wtS()",
          "esame": "jourS()", "nutrienti": "nuS(iso(today()))", "messaggi": "msgS()", "essenziale": "st.set.ez=1;go('t')"}
for k, js in SHEETS.items():
    SCREENS.append((f"both_390_sheet_{k}", "both", 390, "light", "go('t');" + js))
# Pro: dashboard di un cliente (prima scheda e alimentazione) e editor del piano
SCREENS.append(("nu_1280_cliente", "nu", 1280, "light", "go('x');setTimeout(()=>{try{pcS(PD.clients[0].id)}catch(e){}},300)"))
SCREENS.append(("nu_1280_cliente_alim", "nu", 1280, "light", "go('x');setTimeout(()=>{try{pcS(PD.clients[0].id);setTimeout(()=>{try{cxTab('nu')}catch(e){}},300)}catch(e){}},300)"))
SCREENS.append(("pt_1280_editor", "pt", 1280, "light", "go('x');setTimeout(()=>{try{peOpen(PD.clients[0].id)}catch(e){}},300)"))


async def shot(b, base, name, role, w, theme, js, folder):
    ctx = await b.new_context(viewport={"width": w, "height": 900}, color_scheme=theme, reduced_motion="reduce", device_scale_factor=1)
    pg = await ctx.new_page()
    await pg.clock.install(time=FIXED)
    await pg.add_init_script(INIT)
    await pg.goto(f"{base}/?demo={role}")
    # il cursore che lampeggia nei campi va col tempo vero: si nasconde, così due foto uguali restano uguali
    await pg.add_style_tag(content="*{caret-color:transparent!important}")
    await pg.clock.run_for(3000)
    await pg.evaluate("try{tutEnd()}catch(e){};document.querySelectorAll('.fbc').forEach(x=>x.remove())")
    await pg.evaluate(js)
    await pg.clock.run_for(2500)
    await pg.evaluate("try{tutEnd()}catch(e){};document.querySelectorAll('.fbc,#toast').forEach(x=>x.remove())")
    # stessa posizione per tutti: niente campo attivo, finestra e pagina in cima, un attimo per i risultati asincroni della demo
    await pg.evaluate("document.activeElement&&document.activeElement.blur();const c=document.getElementById('shc');if(c)c.scrollTop=0;const s=document.getElementById('sh');if(s)s.scrollTop=0")
    await pg.clock.run_for(1500)
    # caratteri caricati e immagini decodificate prima della foto (in CI la rete locale è più lenta)
    await pg.evaluate("document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode&&i.complete?i.decode().catch(()=>0):0)))")
    # le transizioni CSS (apertura delle finestre) vanno col tempo vero, non con l'orologio finto: si aspetta che finiscano
    await pg.evaluate("Promise.race([Promise.all(document.getAnimations().filter(a=>{const t=a.effect&&a.effect.getComputedTiming();return t&&isFinite(t.endTime)}).map(a=>a.finished.catch(()=>0))),new Promise(r=>setTimeout(r,3000))])")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.activeElement&&document.activeElement.blur()")
    await pg.wait_for_timeout(100)
    p = os.path.join(folder, name + ".png")
    await pg.screenshot(path=p, full_page=True)
    # testo visibile accanto alla foto: se due foto differiscono, il log mostra anche cosa cambia nel testo
    open(p[:-4] + ".txt", "w", encoding="utf-8").write(await pg.evaluate("(document.getElementById('sh')&&document.getElementById('sh').classList.contains('on')?document.getElementById('sh'):document.body).innerText"))
    await ctx.close()
    return p


async def main():
    os.makedirs(OUT, exist_ok=True)
    allow = {}
    af = os.path.join(HERE, "regress_allow.json")
    if os.path.exists(af):
        allow = json.load(open(af, encoding="utf-8"))
    tmp = tempfile.mkdtemp(prefix="zf-ref-")
    subprocess.run(["git", "-C", REPO, "worktree", "add", "--detach", tmp, REF], check=True, capture_output=True)
    try:
        # la v1 è su / fino a quando la v2 non diventa l'app principale, poi su /v1/
        v1p = lambda root: "/v1" if os.path.exists(os.path.join(root, "v1", "index.html")) else ""
        rr = os.path.join(tmp, "elitegk-pwa")
        ref_base, cur_base = serve(rr) + v1p(rr), serve(APP) + v1p(APP)
        A, B = os.path.join(OUT, "ref"), os.path.join(OUT, "cur")
        for d in (A, B):
            shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        bad, ok, allowed = [], 0, []
        async with async_playwright() as pw:
            b = await pw.chromium.launch()
            only = os.environ.get("ONLY")
            for sc in SCREENS:
                if only and only not in sc[0]:
                    continue
                # se due foto differiscono si rifà la coppia: conta solo una differenza che si ripete (niente falsi allarmi da arrotondamenti)
                for tent in range(5):
                    pa = await shot(b, ref_base, *sc, A)
                    pb = await shot(b, cur_base, *sc, B)
                    ia, ib = Image.open(pa).convert("RGB"), Image.open(pb).convert("RGB")
                    if ia.size != ib.size:
                        diff = f"misure diverse {ia.size} → {ib.size}"
                    else:
                        bb = ImageChops.difference(ia, ib).getbbox()
                        diff = None if bb is None else f"pixel diversi nel riquadro {bb}"
                    if diff is None:
                        break
                name = sc[0]
                if diff is None:
                    ok += 1
                elif name in allow:
                    allowed.append((name, diff, allow[name]))
                else:
                    bad.append((name, diff))
                    try:
                        import difflib
                        ta, tb = open(pa[:-4] + ".txt", encoding="utf-8").read().splitlines(), open(pb[:-4] + ".txt", encoding="utf-8").read().splitlines()
                        d = list(difflib.unified_diff(ta, tb, "rif", "attuale", n=1, lineterm=""))[:30]
                        print("  testo di " + name + (":\n    " + "\n    ".join(d) if d else ": uguale"))
                    except Exception as e:
                        print("  testo non confrontato:", e)
                    if ia.size == ib.size:
                        ImageChops.difference(ia, ib).point(lambda v: 255 if v else 0).save(os.path.join(OUT, name + "_diff.png"))
            await b.close()
    finally:
        subprocess.run(["git", "-C", REPO, "worktree", "remove", "--force", tmp], capture_output=True)
    print(f"Riferimento {REF}: {ok + len(allowed) + len(bad)} schermate confrontate, {ok} identiche al pixel")
    for n, d, why in allowed:
        print(f"  dichiarata  {n}: {d} · {why}")
    for n, d in bad:
        print(f"  DIVERSA     {n}: {d}")
    sys.exit(1 if bad else 0)

asyncio.run(main())
