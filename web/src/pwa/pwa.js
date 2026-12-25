// PWA lato app: aggiornamento con avviso e installazione.
// - Aggiornamento: il service worker nuovo resta in attesa (sw.js non chiama skipWaiting da solo). Qui si vede che c'è
//   (reg.waiting) e si mostra l'avviso; «Aggiorna» gli manda {t:"skip"} e, quando prende il controllo, la pagina si
//   ricarica una sola volta. Si ricarica solo se l'ha chiesto chi usa l'app in questa pagina: niente giri infiniti.
// - Installazione: il BFF tiene l'evento beforeinstallprompt (arriva solo quando il browser considera l'app
//   installabile); su iPhone e iPad non c'è, quindi si spiega «Condividi → Aggiungi alla schermata Home».
import {useEffect, useState} from "react";

export const standalone = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
export const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

let asked = false;
export function useUpdate() {
  const [w, setW] = useState(null);
  useEffect(() => {
    const sw = navigator.serviceWorker; if (!sw) return;
    let reg = null, off = false;
    const chk = () => { if (!off && reg && reg.waiting && sw.controller) setW(reg.waiting); };
    const onVis = () => { if (document.visibilityState === "visible" && reg) reg.update().catch(() => 0); };
    const onCtl = () => { if (asked) { asked = false; location.reload(); } };
    sw.ready.then((r) => {
      reg = r; chk();
      r.addEventListener("updatefound", () => { const n = r.installing; if (n) n.addEventListener("statechange", () => { if (n.state === "installed") chk(); }); });
    }).catch(() => 0);
    document.addEventListener("visibilitychange", onVis);
    sw.addEventListener("controllerchange", onCtl);
    return () => { off = true; document.removeEventListener("visibilitychange", onVis); sw.removeEventListener("controllerchange", onCtl); };
  }, []);
  const apply = () => { if (!w) return; asked = true; w.postMessage({t: "skip"}); };
  return [w, apply];
}

export function useInstall() {
  const P = window.ZFPWA || {};
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((x) => x + 1); window.addEventListener("zf-pwa", f); return () => window.removeEventListener("zf-pwa", f); }, []);
  if (standalone() || P.done) return {kind: null};
  if (P.bip) return {kind: "prompt", run: async () => { const e = P.bip; P.bip = null; try { await e.prompt(); await e.userChoice; } catch (x) { /* chiuso */ } window.dispatchEvent(new Event("zf-pwa")); }};
  if (ios()) return {kind: "ios"};
  return {kind: null};
}
