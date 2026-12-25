// Confine d'errore dell'app v2: se una schermata va in errore non resta la pagina nera.
// - L'errore arriva alla cabina di regia come gli altri (window "error" → /api/err in js/core.js).
// - Se c'è una versione nuova dell'app in attesa (service worker), la attiva da solo una volta per sessione e ricarica:
//   è il caso tipico (pagina nuova con uno script della versione prima).
// - Altrimenti mostra la mascotte dispiaciuta con «Ricarica l'app» (ricarica senza la copia salvata degli script).
import {Component} from "react";
import Stato from "./Stato.jsx";

const KEY = "zf-fix";
async function riprova(auto) {
  try {
    if (auto) { if (sessionStorage.getItem(KEY)) return false; sessionStorage.setItem(KEY, "1"); }
    const sw = navigator.serviceWorker;
    const reg = sw && await sw.getRegistration();
    if (reg && reg.waiting) {
      sw.addEventListener("controllerchange", () => location.reload(), {once: true});
      reg.waiting.postMessage({t: "skip"});
      setTimeout(() => location.reload(), 3000);
      return true;
    }
    if (auto) return false;
    if (reg) await reg.update().catch(() => 0);
  } catch (e) { /* niente */ }
  location.reload();
  return true;
}

export default class Guasto extends Component {
  constructor(p) { super(p); this.state = {err: null}; }
  static getDerivedStateFromError(err) { return {err}; }
  componentDidCatch(err) {
    try { window.dispatchEvent(new ErrorEvent("error", {message: "v2: " + String(err && err.message || err).slice(0, 200), filename: "v2/Guasto"})); } catch (e) { /* niente */ }
    riprova(true);
  }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <main style={{maxWidth: 600, margin: "0 auto", padding: 16}}>
        <Stato tipo="errore" kicker="errore" title="Questa schermata non si è aperta"
          text="I tuoi dati sono al sicuro sul telefono. Ricarica l'app per prendere la versione aggiornata."
          action="Ricarica l'app" onAction={() => riprova(false)}/>
      </main>
    );
  }
}
