// Anelli del giorno (direzione B): allenamento, dieta e abitudini uno dentro l'altro, nei colori della mascotte
// (arancione, pesca, crema; più scuri nel tema chiaro per il contrasto). Disegno nostro: tacca sul punto di partenza,
// nessun bagliore. Ogni anello ha accanto etichetta e numeri (il colore non è l'unica informazione).
// Si chiude con GSAP quando segni qualcosa; con «riduci movimento» o Animazioni spente va subito al valore.
import {useLayoutEffect, useRef} from "react";
import * as stylex from "@stylexjs/stylex";
import {tweenTo, motionOn, gsap} from "./motion.js";

export const RING = [
  "light-dark(#c93d00, #ec7b38)",
  "light-dark(#c2642a, #f4b48a)",
  "light-dark(#94694a, #efe3d3)",
];
const s = stylex.create({
  box: {position: "relative", flexShrink: 0, display: "block"},
  svg: {display: "block"},
});
let drawn = false; // il primo disegno della sessione parte da vuoto
export default function Rings({items, size = 140, label, colors = RING}) {
  const n = items.length, sw = size >= 140 ? 12 : 10, gap = 3;
  const refs = useRef([]), prev = useRef(null);
  const geo = items.map((x, i) => {
    const r = size / 2 - sw / 2 - i * (sw + gap), c = 2 * Math.PI * r;
    const p = x.of > 0 ? Math.max(0, Math.min(1, x.done / x.of)) : 0;
    return {r, c, p};
  });
  useLayoutEffect(() => {
    const first = !drawn && motionOn(); drawn = true;
    geo.forEach((g, i) => {
      const el = refs.current[i]; if (!el) return;
      const to = g.c * (1 - g.p);
      if (prev.current == null && first) gsap.set(el, {attr: {"stroke-dashoffset": g.c}});
      if (prev.current == null && !first) { gsap.set(el, {attr: {"stroke-dashoffset": to}}); return; }
      tweenTo(el, {attr: {"stroke-dashoffset": to}, delay: prev.current == null ? 0.1 + i * 0.06 : 0});
    });
    prev.current = geo.map((g) => g.p);
  }, [geo.map((g) => g.p.toFixed(3)).join(","), size]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span {...stylex.props(s.box)} style={{width: size, height: size}} role="img" aria-label={label}>
      <svg {...stylex.props(s.svg)} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        {geo.map((g, i) => (
          <g key={i} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={g.r} fill="none" strokeWidth={sw} style={{stroke: `color-mix(in srgb, ${colors[i]} 16%, transparent)`}}/>
            <circle ref={(el) => (refs.current[i] = el)} cx={size / 2} cy={size / 2} r={g.r} fill="none" strokeWidth={sw} strokeLinecap="round"
              strokeDasharray={g.c} strokeDashoffset={g.c * (1 - g.p)} style={{stroke: colors[i], opacity: g.p > 0 ? 1 : 0}}/>
          </g>
        ))}
        {n === 0 ? <circle cx={size / 2} cy={size / 2} r={size / 2 - sw} fill="none" strokeWidth={sw} style={{stroke: "var(--color-background-muted)"}}/> : null}
      </svg>
    </span>
  );
}
