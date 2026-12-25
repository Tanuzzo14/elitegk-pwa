// Movimento dell'interfaccia (direzione B «Bento vivo»): GSAP è l'unico sistema per le animazioni dell'interfaccia.
// Regole: solo transform, opacity e tratti degli anelli (niente spostamenti di layout), durate brevi, nessun movimento in loop.
// Si spegne con «riduci movimento» del sistema oppure con l'interruttore «Animazioni» dell'app (Percorso), salvato in
// localStorage «zf-anim» = "off". La mascotte ha le sue animazioni (src/mascot, Web Animations API) e rispetta le stesse due cose.
import {gsap} from "gsap";

const KEY = "zf-anim";
export function animOff() { try { return localStorage.getItem(KEY) === "off"; } catch (e) { return false; } }
export function setAnim(on) {
  try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, "off"); } catch (e) { /* storage non disponibile */ }
  document.documentElement.toggleAttribute("data-anim-off", !on);
  window.dispatchEvent(new CustomEvent("zf-anim", {detail: on}));
}
export function motionOn() {
  if (animOff()) return false;
  return !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
}
if (typeof document !== "undefined") document.documentElement.toggleAttribute("data-anim-off", animOff());

// Entrata delle tessere: una volta per sessione, la prima volta che si apre la Home. Le tessere sono già al loro posto
// (niente spazio che cambia): salgono di pochi pixel e compaiono in sequenza.
let entered = false;
export function enterTiles(root) {
  if (entered || !root) return () => {};
  entered = true;
  if (!motionOn()) return () => {};
  const els = root.querySelectorAll("[data-tile]");
  const tl = gsap.from(els, {y: 10, opacity: 0, duration: 0.34, ease: "power2.out", stagger: 0.04, clearProps: "transform,opacity"});
  return () => tl.progress(1).kill();
}

// Entrata delle parti Pro ospitate (scrivania e pannello): stesse regole, una volta per sessione
let proIn = false;
export function enterPro() {
  if (proIn || !motionOn()) { proIn = true; return; }
  const els = document.querySelectorAll("#root .lg :is(.dkk, .dkc, .st, .dkkp ~ section.card, main > section.card)");
  if (!els.length) return;
  proIn = true;
  gsap.from(els, {y: 10, opacity: 0, duration: 0.34, ease: "power2.out", stagger: 0.035, clearProps: "transform,opacity"});
}

// Un valore che cambia (anelli, barra attiva): da dove si trova al valore nuovo.
export function tweenTo(target, vars) {
  if (!target) return null;
  if (!motionOn()) { gsap.set(target, vars); return null; }
  return gsap.to(target, {duration: 0.6, ease: "power3.out", overwrite: "auto", ...vars});
}
export {gsap};
