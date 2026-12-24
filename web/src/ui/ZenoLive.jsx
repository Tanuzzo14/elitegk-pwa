// Zeno vivo: respira, sbatte le palpebre quando vuole lui, muove le orecchie e la coda, ti segue con gli occhi
// (dito o puntatore) e reagisce a quello che fai: saltella quando spunti qualcosa, festeggia quando arrivi
// all'obiettivo, saluta quando lo tocchi. Con «guida al respiro» si gonfia e sgonfia con te (5 s dentro, 5 fuori).
// Disegno unico in public/zeno2.js (lo usano anche le parti ospitate); qui solo l'animazione (Web Animations API).
// Rispetta «riduci movimento»: resta fermo e cambia solo espressione.
import {useEffect, useLayoutEffect, useRef, useState} from "react";

const reduce = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const ORIG = {"z-all": "50% 100%", "z-body": "50% 100%", "z-head": "50% 85%", "z-earL": "70% 100%", "z-earR": "30% 100%", "z-eyes": "50% 50%", "z-tail": "0% 50%", "z-armL": "100% 100%", "z-armR": "0% 100%", "z-sh": "50% 50%"};
const CONF = ["var(--color-accent, #c93d00)", "#1F3B63", "#2F9E5B", "#F2B705", "#EC7F33"];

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
    // respiro
    if (g["z-body"]) anims.push(breathe
      ? g["z-body"].animate([{transform: "scale(1,1)"}, {transform: "scale(1.07,1.05)", offset: .5}, {transform: "scale(1,1)"}], {duration: 10000, iterations: Infinity, easing: "ease-in-out"})
      : g["z-body"].animate([{transform: "scale(1,1)"}, {transform: "scale(1.018,.972)"}, {transform: "scale(1,1)"}], {duration: 3400, iterations: Infinity, easing: "ease-in-out"}));
    if (breathe && g["z-head"]) anims.push(g["z-head"].animate([{transform: "translateY(0)"}, {transform: "translateY(-5px)", offset: .5}, {transform: "translateY(0)"}], {duration: 10000, iterations: Infinity, easing: "ease-in-out"}));
    // palpebre: a caso, a volte due volte di fila
    const blink = () => { if (g["z-eyes"] && m !== "sleepy" && m !== "proud") { g["z-eyes"].animate([{transform: "scaleY(1)"}, {transform: "scaleY(.08)"}, {transform: "scaleY(1)"}], {duration: 170, easing: "ease-in-out"}); if (Math.random() < .25) later(() => g["z-eyes"] && g["z-eyes"].animate([{transform: "scaleY(1)"}, {transform: "scaleY(.08)"}, {transform: "scaleY(1)"}], {duration: 150}), 240); } later(blink, rnd(2200, 6000)); };
    later(blink, rnd(800, 2500));
    // orecchie e coda
    const twitch = () => { const k = Math.random() < .5 ? "z-earL" : "z-earR", s = k === "z-earL" ? -1 : 1; if (g[k]) g[k].animate([{transform: "rotate(0)"}, {transform: `rotate(${s * rnd(6, 11)}deg)`}, {transform: `rotate(${-s * 3}deg)`}, {transform: "rotate(0)"}], {duration: 520, easing: "ease-out"}); later(twitch, rnd(3000, 8000)); };
    later(twitch, rnd(1500, 4000));
    const wag = () => { if (g["z-tail"]) g["z-tail"].animate([{transform: "rotate(0)"}, {transform: "rotate(16deg)"}, {transform: "rotate(-8deg)"}, {transform: "rotate(10deg)"}, {transform: "rotate(0)"}], {duration: 700}); later(wag, rnd(4000, 9000)); };
    later(wag, rnd(2000, 5000));
    // si guarda intorno se nessuno lo guarda
    let lastPtr = 0;
    const look = (x, y) => { [g.pupL, g.pupR].forEach((n) => { if (n) n.style.transform = `translate(${x}px,${y}px)`; }); if (g["z-head"]) g["z-head"].style.rotate = `${x * 1.1}deg`; };
    const wander = () => { if (Date.now() - lastPtr > 2500) { const x = rnd(-3.5, 3.5), y = rnd(-2, 2.5); look(x, y); later(() => Date.now() - lastPtr > 2500 && look(0, 0), rnd(900, 1800)); } later(wander, rnd(3500, 7000)); };
    later(wander, rnd(2500, 5000));
    // ti segue con gli occhi
    let raf = 0;
    const onMove = (e) => { lastPtr = Date.now(); if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const r = el.getBoundingClientRect(); if (!r.width) return; const cx = r.left + r.width / 2, cy = r.top + r.height * .38, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260); look(dx / d * 4 * k, dy / d * 3 * k); }); };
    window.addEventListener("pointermove", onMove, {passive: true});
    window.addEventListener("pointerdown", onMove, {passive: true});
    return () => { anims.forEach((a) => a.cancel()); timers.forEach(clearTimeout); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onMove); if (raf) cancelAnimationFrame(raf); };
  }, [html, breathe]);

  // reazioni
  const hop = (h = 18, n = 1) => { const g = G.current; if (reduce() || !g["z-all"]) return; const kf = []; for (let i = 0; i < n; i++) { kf.push({transform: "translateY(0) scale(1,1)"}, {transform: "translateY(0) scale(1.06,.92)"}, {transform: `translateY(-${h}px) scale(.96,1.05)`}, {transform: "translateY(0) scale(1.05,.94)"}); } kf.push({transform: "translateY(0) scale(1,1)"}); g["z-all"].animate(kf, {duration: 520 * n, easing: "ease-in-out"}); if (g["z-sh"]) g["z-sh"].animate([{transform: "scale(1)"}, {transform: "scale(.7)"}, {transform: "scale(1)"}], {duration: 520, iterations: n}); };
  const confetti = () => { const c = conf.current; if (!c || reduce()) return; for (let i = 0; i < 18; i++) { const s = document.createElement("i"); const a = rnd(-Math.PI * .95, -Math.PI * .05), d = rnd(50, 110); Object.assign(s.style, {position: "absolute", left: "50%", top: "35%", width: "7px", height: "10px", borderRadius: "2px", background: CONF[i % CONF.length], pointerEvents: "none"}); c.appendChild(s); s.animate([{transform: "translate(-50%,0) rotate(0)", opacity: 1}, {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${rnd(-300, 300)}deg)`, opacity: 1, offset: .6}, {transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(${rnd(-400, 400)}deg)`, opacity: 0}], {duration: 1300, easing: "cubic-bezier(.2,.7,.4,1)"}).onfinish = () => s.remove(); } };
  const react = (what) => {
    if (what === "cheer") { setTmp({m: "proud", p: "cheer"}); setTimeout(() => { hop(22, 2); confetti(); }, 20); setTimeout(() => setTmp(null), 1800); }
    else if (what === "wave") { setTmp({m: "happy", p: "wave"}); setTimeout(() => { const g = G.current; if (g["z-armR"] && !reduce()) g["z-armR"].animate([{transform: "rotate(0)"}, {transform: "rotate(-18deg)"}, {transform: "rotate(10deg)"}, {transform: "rotate(-14deg)"}, {transform: "rotate(0)"}], {duration: 900}); }, 20); setTimeout(() => setTmp(null), 1500); }
    else if (what === "nod") { const g = G.current; if (g["z-head"] && !reduce()) g["z-head"].animate([{transform: "translateY(0)"}, {transform: "translateY(5px)"}, {transform: "translateY(0)"}, {transform: "translateY(4px)"}, {transform: "translateY(0)"}], {duration: 700}); }
    else { setTmp({m: "happy", p: pose}); setTimeout(() => hop(), 20); setTimeout(() => setTmp(null), 900); }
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
