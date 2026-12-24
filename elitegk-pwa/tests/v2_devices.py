"""v2 su più dispositivi: telefoni piccoli e grandi, tablet in verticale e orizzontale, desktop; chiaro e scuro.
Per ogni sezione controlla: niente scorrimento orizzontale, nessun errore JavaScript, pulsanti e caselle
di almeno 24 px di lato (minimo WCAG 2.2 AA, 2.5.8; escluso il pulsantino del selettore d'ora di Astryx, che ha il campo grande come alternativa), barra in basso che non copre l'ultimo
contenuto. Foto in tests/out/devices/. Uso: python tests/v2_devices.py
"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE); OUT = os.path.join(HERE, "out", "devices")
DEV = [("telefono piccolo", 320, 640, 2), ("telefono", 390, 844, 3), ("telefono grande", 430, 932, 3), ("tablet verticale", 768, 1024, 2),
       ("tablet orizzontale", 1024, 768, 2), ("portatile", 1280, 800, 1), ("desktop", 1920, 1080, 1)]
TABS = ["t", "w", "m", "n", "j", "p", "c", "x"]
def serve(root):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_address[1]
CHECK = """()=>{const r={ov:document.documentElement.scrollWidth-innerWidth,small:[]};
 const root=document.getElementById('root');
 root.querySelectorAll('button,[role=radio],input[type=checkbox],a[href]').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return;
  const t=e.matches('input[type=checkbox]')?e.closest('label,[role=checkbox]')||e:e;const c=t.getBoundingClientRect();if(e.matches('a')&&e.closest('p,span'))return;
  if(/^Open /.test(e.getAttribute('aria-label')||''))return;if(Math.min(c.width,c.height)<24)r.small.push((e.getAttribute('aria-label')||e.textContent||e.type||'').trim().slice(0,30)+' '+Math.round(c.width)+'x'+Math.round(c.height))});
 const nav=document.querySelector('[data-tut=nav]');if(nav&&nav.getBoundingClientRect().top>innerHeight/2){const nb=nav.getBoundingClientRect();scrollTo(0,document.documentElement.scrollHeight);const last=[...root.querySelectorAll('main *')].filter(x=>x.children.length==0&&x.getBoundingClientRect().height&&!x.closest('details:not([open])')&&getComputedStyle(x).visibility!='hidden').pop();
  if(last){const lb=last.getBoundingClientRect();r.covered=lb.bottom>nb.top+2?last.textContent.trim().slice(0,30):''}scrollTo(0,0)}
 return r}"""
async def main():
    os.makedirs(OUT, exist_ok=True); base = serve(APP); bad = []
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        for name, w, h, dpr in DEV:
            for mode in ["dark", "light"]:
                ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, has_touch=w < 1100, is_mobile=w < 700)
                pg = await ctx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(base + "/v2/?demo=both&modo=" + mode); await pg.wait_for_timeout(2200)
                sk = pg.get_by_role("button", name="Salta")
                if await sk.count(): await sk.click()
                await pg.evaluate("document.querySelectorAll('.fbc').forEach(x=>x.remove())")
                for t in TABS:
                    await pg.evaluate("go('%s')" % t); await pg.wait_for_timeout(450)
                    r = await pg.evaluate(CHECK)
                    tag = f"{name} {w}x{h} {mode} sezione {t}"
                    if r["ov"] > 1: bad.append(f"{tag}: scorre di lato di {r['ov']} px")
                    if r.get("covered"): bad.append(f"{tag}: la barra copre «{r['covered']}»")
                    if r["small"]: bad.append(f"{tag}: elementi piccoli da toccare: " + "; ".join(sorted(set(r['small']))[:6]))
                    if mode == "dark": await pg.screenshot(path=os.path.join(OUT, f"{w}x{h}_{t}.png"))
                if errs: bad.append(f"{name} {mode}: errori JavaScript: " + "; ".join(errs[:2]))
                await ctx.close()
        await b.close()
    print(f"{len(DEV)} dispositivi × 2 temi × {len(TABS)} sezioni")
    for x in bad: print("  " + x)
    if not bad: print("Nessun problema")
    sys.exit(1 if bad else 0)
asyncio.run(main())
