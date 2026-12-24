// Zeno vivo, secondo Unslop: fermo finché non succede qualcosa. Ti segue con gli occhi (dito o puntatore),
// saltella quando spunti qualcosa, festeggia quando arrivi all'obiettivo, saluta e strizza gli occhi quando lo tocchi.
// Con «guida al respiro» si gonfia e sgonfia con te (5 s dentro, 5 fuori): lì il movimento spiega il ritmo.
// Disegno unico in public/zeno2.js (lo usano anche le parti ospitate); qui solo l'animazione (Web Animations API).
// Rispetta «riduci movimento»: resta fermo e cambia solo espressione.
import {useEffect, useLayoutEffect, useRef, useState} from "react";

const reduce = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const ORIG = {"z-all": "50% 100%", "z-body": "50% 100%", "z-head": "50% 85%", "z-earL": "70% 100%", "z-earR": "30% 100%", "z-eyes": "50% 50%", "z-tail": "0% 50%", "z-armL": "100% 100%", "z-armR": "0% 100%", "z-sh": "50% 50%"};
// coriandoli: solo l'accento e i grigi della rampa (Unslop: un accento)
const CONF = ["var(--color-accent)", "var(--color-text-primary)", "var(--color-text-secondary)", "var(--color-accent)"];

// evento globale: window.dispatchEvent(new CustomEvent("zeno", {detail: "hop" | "cheer" | "wave" | "nod"}))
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
    Object.keys(ORIG).forEach((k) => { const n = el.querySelector("." + k); if (n) { n.style.transformOrigin = ORIG[k]; g[k] = n; } });
    g.pupL = el.querySelector(".z-pupL"); g.pupR = el.querySelector(".z-pupR");
    G.current = g;
    if (reduce()) return;
    const anims = [], timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    // si muove solo quando serve (Unslop: niente movimenti in loop senza motivo):
    // la guida al respiro mostra il ritmo, il resto sono reazioni a quello che fai
    if (breathe && g["z-body"]) anims.push(g["z-body"].animate([{transform: "scale(1,1)"}, {transform: "scale(1.07,1.05)", offset: .5}, {transform: "scale(1,1)"}], {duration: 10000, iterations: Infinity, easing: "ease-in-out"}));
    if (breathe && g["z-head"]) anims.push(g["z-head"].animate([{transform: "translateY(0)"}, {transform: "translateY(-5px)", offset: .5}, {transform: "translateY(0)"}], {duration: 10000, iterations: Infinity, easing: "ease-in-out"}));
    const look = (x, y) => { [g.pupL, g.pupR].forEach((n) => { if (n) n.style.transform = `translate(${x}px,${y}px)`; }); if (g["z-head"]) g["z-head"].style.rotate = `${x * 1.1}deg`; };
    // ti segue con gli occhi
    let raf = 0;
    const onMove = (e) => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const r = el.getBoundingClientRect(); if (!r.width) return; const cx = r.left + r.width / 2, cy = r.top + r.height * .38, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260); look(dx / d * 4 * k, dy / d * 3 * k); }); };
    window.addEventListener("pointermove", onMove, {passive: true});
    window.addEventListener("pointerdown", onMove, {passive: true});
    return () => { anims.forEach((a) => a.cancel()); timers.forEach(clearTimeout); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onMove); if (raf) cancelAnimationFrame(raf); };
  }, [html, breathe]);

  // reazioni
  // reazione: un piccolo salto e giù, una sola curva (Unslop: niente rimbalzi)
  const hop = (h = 10) => { const g = G.current; if (reduce() || !g["z-all"]) return; g["z-all"].animate([{transform: "translateY(0)"}, {transform: `translateY(-${h}px)`}, {transform: "translateY(0)"}], {duration: 420, easing: "cubic-bezier(.2,.7,.3,1)"}); if (g["z-sh"]) g["z-sh"].animate([{transform: "scale(1)"}, {transform: "scale(.85)"}, {transform: "scale(1)"}], {duration: 420, easing: "cubic-bezier(.2,.7,.3,1)"}); };
  const confetti = () => { const c = conf.current; if (!c || reduce()) return; for (let i = 0; i < 18; i++) { const s = document.createElement("i"); const a = rnd(-Math.PI * .95, -Math.PI * .05), d = rnd(50, 110); Object.assign(s.style, {position: "absolute", left: "50%", top: "35%", width: "7px", height: "10px", borderRadius: "2px", background: CONF[i % CONF.length], pointerEvents: "none"}); c.appendChild(s); s.animate([{transform: "translate(-50%,0) rotate(0)", opacity: 1}, {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${rnd(-300, 300)}deg)`, opacity: 1, offset: .6}, {transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(${rnd(-400, 400)}deg)`, opacity: 0}], {duration: 1300, easing: "cubic-bezier(.2,.7,.4,1)"}).onfinish = () => s.remove(); } };
  const react = (what) => {
    if (what === "cheer") { setTmp({m: "proud", p: "cheer"}); setTimeout(() => { hop(14); confetti(); }, 20); setTimeout(() => setTmp(null), 1800); }
    else if (what === "wave") { setTmp({m: "happy", p: "wave"}); setTimeout(() => { const g = G.current; if (g["z-armR"] && !reduce()) g["z-armR"].animate([{transform: "rotate(0)"}, {transform: "rotate(-18deg)"}, {transform: "rotate(10deg)"}, {transform: "rotate(-14deg)"}, {transform: "rotate(0)"}], {duration: 900, easing: "cubic-bezier(.2,.7,.3,1)"}); }, 20); setTimeout(() => setTmp(null), 1500); }
    else if (what === "nod") { const g = G.current; if (g["z-head"] && !reduce()) g["z-head"].animate([{transform: "translateY(0)"}, {transform: "translateY(5px)"}, {transform: "translateY(0)"}, {transform: "translateY(4px)"}, {transform: "translateY(0)"}], {duration: 700, easing: "cubic-bezier(.2,.7,.3,1)"}); }
    else { setTmp({m: "happy", p: pose}); setTimeout(() => { hop(); const g = G.current; if (!reduce() && g["z-earR"]) g["z-earR"].animate([{transform: "rotate(0)"}, {transform: "rotate(9deg)"}, {transform: "rotate(-3deg)"}, {transform: "rotate(0)"}], {duration: 520, easing: "cubic-bezier(.2,.7,.3,1)"}); }, 20); setTimeout(() => setTmp(null), 900); }
  };
  useEffect(() => { const f = (e) => react(e.detail); window.addEventListener("zeno", f); return () => window.removeEventListener("zeno", f); });

  return (
    <span ref={conf} style={{position: "relative", display: "inline-flex", flexShrink: 0}}>
      <button type="button" aria-label={label} ref={host}
        onClick={() => { react(Math.random() < .5 ? "wave" : "hop"); onTap && onTap(); }}
        style={{appearance: "none", border: 0, background: "none", padding: 0, lineHeight: 0, cursor: "pointer", touchAction: "manipulation"}}
        dangerouslySetInnerHTML={{__html: html}}/>
    </span>
  );
}
