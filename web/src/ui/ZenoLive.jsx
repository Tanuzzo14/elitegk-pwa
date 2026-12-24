// Zeno vivo, con la grammatica di movimento di Duo (Duolingo): un personaggio che reagisce a quello che fai.
// - A riposo: sbatte le palpebre ogni pochi secondi, ogni tanto sposta lo sguardo o muove un orecchio, respira piano.
//   Ti segue con gli occhi (dito o puntatore).
// - Reazioni a schiacciamento e allungamento: si abbassa (anticipo), salta allungandosi, atterra schiacciato, torna.
// - Festa: braccia che sbattono come le ali di Duo, salto, coriandoli. Saluto, sì con la testa, «ripetizione» col manubrio,
//   muscoli. Ogni reazione è legata a un momento del fitness (abitudine fatta, obiettivo, allenamento, sonno).
// - Guida al respiro: si gonfia e sgonfia con te (5 s dentro, 5 fuori).
// Disegno unico in public/zeno2.js (lo usano anche le parti ospitate); qui solo l'animazione (Web Animations API).
// Rispetta «riduci movimento»: resta fermo e cambia solo espressione.
import {useEffect, useLayoutEffect, useRef, useState} from "react";

const reduce = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const ORIG = {"z-all": "50% 100%", "z-body": "50% 100%", "z-head": "50% 80%", "z-earL": "50% 100%", "z-earR": "50% 100%", "z-eyes": "50% 50%", "z-tail": "0% 50%", "z-armL": "50% 8%", "z-armR": "50% 8%", "z-sh": "50% 50%", "z-mouth": "50% 0%"};
const CONF = ["var(--color-accent)", "#FFC247", "var(--color-text-primary)", "#FFF3E3"];
const EASE = "cubic-bezier(.3,.7,.4,1)";

// evento globale: window.dispatchEvent(new CustomEvent("zeno", {detail: "hop" | "cheer" | "wave" | "nod" | "lift" | "flex" | "sad"}))
export const zenoSay = (what) => { try { window.dispatchEvent(new CustomEvent("zeno", {detail: what})); } catch (e) { /* niente */ } };

export default function ZenoLive({mood = "ok", pose = "coach", size = 104, label = "Zeno", breathe = false, onTap}) {
  const host = useRef(null), conf = useRef(null);
  const [tmp, setTmp] = useState(null); // umore/posa temporanei durante una reazione
  const m = tmp ? tmp.m : mood, p = tmp ? tmp.p : pose;
  const html = window.zeno2 ? window.zeno2(m, size, p).replace('class="zn2"', 'class="zn2 live"') : "";
  const G = useRef({});

  useLayoutEffect(() => {
    const el = host.current; if (!el) return;
    const g = {};
    Object.keys(ORIG).forEach((k) => { const n = el.querySelector("." + k); if (n) { n.style.transformBox = "fill-box"; n.style.transformOrigin = ORIG[k]; g[k] = n; } });
    g.pupL = el.querySelector(".z-pupL"); g.pupR = el.querySelector(".z-pupR");
    g.lids = [...el.querySelectorAll(".z-lidL,.z-lidR")];
    G.current = g;
    if (reduce()) return;
    const anims = [], timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    // respiro: lento e piccolo a riposo; nella guida al respiro ampio e col ritmo 5 + 5 secondi
    if (g["z-body"]) anims.push(g["z-body"].animate([{transform: "scale(1,1)"}, {transform: breathe ? "scale(1.07,1.05)" : "scale(1.012,1.018)", offset: .5}, {transform: "scale(1,1)"}], {duration: breathe ? 10000 : 3400, iterations: Infinity, easing: "ease-in-out"}));
    if (breathe && g["z-head"]) anims.push(g["z-head"].animate([{transform: "translateY(0)"}, {transform: "translateY(-5px)", offset: .5}, {transform: "translateY(0)"}], {duration: 10000, iterations: Infinity, easing: "ease-in-out"}));
    // palpebre: un battito ogni 2,5-6 s, ogni tanto due di fila
    const blink = () => { g.lids.forEach((n) => { const k = +n.dataset.k || 0; if (k >= .95) return; n.animate([{transform: `scaleY(${k})`}, {transform: "scaleY(1)", offset: .45}, {transform: "scaleY(1)", offset: .55}, {transform: `scaleY(${k})`}], {duration: 150, easing: "ease-in-out"}); }); };
    const loopBlink = () => later(() => { blink(); if (Math.random() < .25) later(blink, 220); loopBlink(); }, rnd(2500, 6000));
    if (g.lids.length && !breathe) loopBlink();
    // sguardo: ogni tanto guarda di lato e torna (se nessuno muove il dito)
    let lastMove = 0;
    const look = (x, y) => { [g.pupL, g.pupR].forEach((n) => { if (n) { n.style.transition = "transform 160ms " + EASE; n.style.transform = `translate(${x}px,${y}px)`; } }); if (g["z-head"]) { g["z-head"].style.transition = "rotate 240ms " + EASE; g["z-head"].style.rotate = `${x * 1.1}deg`; } };
    const loopDart = () => later(() => { if (Date.now() - lastMove > 3000) { const s = Math.random() < .5 ? -1 : 1; look(s * rnd(2.5, 4), rnd(-2, 1.5)); later(() => { if (Date.now() - lastMove > 3000) look(0, 0); }, rnd(700, 1400)); } loopDart(); }, rnd(4000, 9000));
    if (!breathe) loopDart();
    // orecchio che si muove ogni tanto
    const twitch = (n, d) => n && n.animate([{transform: "rotate(0)"}, {transform: `rotate(${d}deg)`, offset: .3}, {transform: `rotate(${-d / 3}deg)`, offset: .65}, {transform: "rotate(0)"}], {duration: 520, easing: EASE});
    const loopEar = () => later(() => { twitch(Math.random() < .5 ? g["z-earL"] : g["z-earR"], Math.random() < .5 ? 10 : -10); loopEar(); }, rnd(7000, 14000));
    if (!breathe) loopEar();
    let raf = 0;
    const onMove = (e) => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; lastMove = Date.now(); const r = el.getBoundingClientRect(); if (!r.width) return; const cx = r.left + r.width / 2, cy = r.top + r.height * .4, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260); look(dx / d * 4 * k, dy / d * 3 * k); }); };
    window.addEventListener("pointermove", onMove, {passive: true});
    window.addEventListener("pointerdown", onMove, {passive: true});
    return () => { anims.forEach((a) => a.cancel()); timers.forEach(clearTimeout); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onMove); if (raf) cancelAnimationFrame(raf); };
  }, [html, breathe]);

  // salto con anticipo, allungamento e atterraggio schiacciato (schiaccia e allunga, come Duo)
  const hop = (h = 14) => {
    const g = G.current; if (reduce() || !g["z-all"]) return;
    g["z-all"].animate([
      {transform: "translateY(0) scale(1,1)"},
      {transform: "translateY(0) scale(1.08,.9)", offset: .16},
      {transform: `translateY(-${h}px) scale(.94,1.08)`, offset: .42},
      {transform: `translateY(-${h * 1.05}px) scale(1,1)`, offset: .55},
      {transform: "translateY(0) scale(1.07,.92)", offset: .8},
      {transform: "translateY(0) scale(1,1)"}], {duration: 560, easing: "ease-out"});
    if (g["z-sh"]) g["z-sh"].animate([{transform: "scale(1)"}, {transform: "scale(1.06)", offset: .16}, {transform: "scale(.78)", offset: .5}, {transform: "scale(1.08)", offset: .8}, {transform: "scale(1)"}], {duration: 560});
  };
  // braccia che sbattono (le «ali»)
  const flap = (n = 3) => { const g = G.current; if (reduce()) return; [["z-armL", 1], ["z-armR", -1]].forEach(([k, s]) => { const a = g[k]; if (!a) return; const f = [{transform: "rotate(0)"}]; for (let i = 0; i < n; i++) f.push({transform: `rotate(${s * 26}deg)`}, {transform: `rotate(${-s * 8}deg)`}); f.push({transform: "rotate(0)"}); a.animate(f, {duration: 170 * n * 2, easing: "ease-in-out"}); }); };
  const confetti = () => { const c = conf.current; if (!c || reduce()) return; for (let i = 0; i < 22; i++) { const s = document.createElement("i"); const a = rnd(-Math.PI * .95, -Math.PI * .05), d = rnd(50, 120); Object.assign(s.style, {position: "absolute", left: "50%", top: "35%", width: "7px", height: "10px", borderRadius: "2px", background: CONF[i % CONF.length], pointerEvents: "none"}); c.appendChild(s); s.animate([{transform: "translate(-50%,0) rotate(0)", opacity: 1}, {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${rnd(-300, 300)}deg)`, opacity: 1, offset: .6}, {transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(${rnd(-400, 400)}deg)`, opacity: 0}], {duration: 1300, easing: "cubic-bezier(.2,.7,.4,1)"}).onfinish = () => s.remove(); } };
  const swing = (k, frames, ms) => { const g = G.current; if (g[k] && !reduce()) g[k].animate(frames.map((d) => ({transform: `rotate(${d}deg)`})), {duration: ms, easing: "ease-in-out"}); };
  const temp = (mm, pp, ms) => { setTmp({m: mm, p: pp}); setTimeout(() => setTmp(null), ms); };
  const react = (what) => {
    // obiettivo raggiunto: festa completa
    if (what === "cheer") { temp("proud", "cheer", 2000); setTimeout(() => { hop(18); flap(3); confetti(); }, 30); }
    else if (what === "wave") { temp("happy", "wave", 1500); setTimeout(() => swing("z-armR", [0, 22, -10, 20, -8, 0], 900), 30); }
    else if (what === "nod") { const g = G.current; if (g["z-head"] && !reduce()) g["z-head"].animate([{transform: "translateY(0)"}, {transform: "translateY(5px)"}, {transform: "translateY(0)"}, {transform: "translateY(4px)"}, {transform: "translateY(0)"}], {duration: 700, easing: EASE}); }
    // allenamento: due ripetizioni col manubrio
    else if (what === "lift") { temp("happy", "lift", 1700); setTimeout(() => swing("z-armR", [0, 34, 0, 34, 0], 1300), 30); }
    // muscoli
    else if (what === "flex") { temp("proud", "flex", 1500); setTimeout(() => { swing("z-armL", [0, -14, 0, -14, 0], 900); swing("z-armR", [0, 14, 0, 14, 0], 900); hop(8); }, 30); }
    // serie persa o promemoria: dispiaciuto, si abbassa un poco
    else if (what === "sad") { temp("sad", "rest", 1800); const g = G.current; if (g["z-all"] && !reduce()) g["z-all"].animate([{transform: "scale(1,1)"}, {transform: "scale(1.04,.95)", offset: .3}, {transform: "scale(1.04,.95)", offset: .8}, {transform: "scale(1,1)"}], {duration: 1600, easing: "ease-in-out"}); }
    // abitudine fatta: salto felice e orecchio
    else { temp("happy", pose, 950); setTimeout(() => { hop(); const g = G.current; if (!reduce() && g["z-earR"]) g["z-earR"].animate([{transform: "rotate(0)"}, {transform: "rotate(12deg)"}, {transform: "rotate(-4deg)"}, {transform: "rotate(0)"}], {duration: 520, easing: EASE}); }, 30); }
  };
  useEffect(() => { const f = (e) => react(e.detail); window.addEventListener("zeno", f); return () => window.removeEventListener("zeno", f); });

  const TAP = ["wave", "hop", "flex", "lift"];
  return (
    <span ref={conf} style={{position: "relative", display: "inline-flex", flexShrink: 0}}>
      <button type="button" aria-label={label} ref={host}
        onClick={() => { react(TAP[Math.floor(Math.random() * TAP.length)]); onTap && onTap(); }}
        style={{appearance: "none", border: 0, background: "none", padding: 0, lineHeight: 0, cursor: "pointer", touchAction: "manipulation"}}
        dangerouslySetInnerHTML={{__html: html}}/>
    </span>
  );
}
