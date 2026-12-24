// Punteggio del giorno come uno strumento: 60 tacche sottili (quelle raggiunte più scure), arco nel colore d'accento,
// una tacca sull'obiettivo, cifra a larghezza fissa che scorre fino al valore nuovo. Niente bagliori né movimenti in loop.
import {useEffect, useRef, useState} from "react";
import * as stylex from "@stylexjs/stylex";
const s = stylex.create({
  box: {position: "relative", width: 148, height: 148, flexShrink: 0},
  svg: {display: "block"},
  mid: {position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center"},
  n: {fontSize: 40, lineHeight: 1, fontWeight: 500, fontVariantNumeric: "tabular-nums", color: "var(--color-text-primary)", letterSpacing: "-0.02em"},
  u: {fontSize: 12, color: "var(--color-text-secondary)"},
});
const reduce = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export default function ScoreRing({value, goal = 70}) {
  const v = Math.max(0, Math.min(100, value)), r = 58, c = 2 * Math.PI * r;
  // la cifra scorre al valore nuovo (movimento che spiega un cambiamento)
  const [shown, setShown] = useState(v), from = useRef(v);
  useEffect(() => {
    if (reduce() || from.current === v) { setShown(v); from.current = v; return; }
    const a = from.current, t0 = performance.now(); let id;
    const step = (t) => { const k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3); setShown(Math.round(a + (v - a) * e)); if (k < 1) id = requestAnimationFrame(step); else from.current = v; };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [v]);
  return (
    <span {...stylex.props(s.box)} role="img" aria-label={`Punteggio di oggi ${v} su 100, obiettivo ${goal}`}>
      <svg {...stylex.props(s.svg)} width="148" height="148" viewBox="0 0 148 148" aria-hidden="true">
        {Array.from({length: 60}, (_, i) => (
          <line key={i} x1="74" y1="1" x2="74" y2={i % 5 ? 5 : 8} transform={`rotate(${i * 6} 74 74)`} strokeWidth={i % 5 ? 1 : 1.5}
            stroke={i * (100 / 60) < v ? "var(--color-text-secondary)" : "var(--color-border-emphasized)"}/>
        ))}
        <circle cx="74" cy="74" r={r} fill="none" stroke="var(--color-background-muted)" strokeWidth="8"/>
        <circle cx="74" cy="74" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 74 74)" style={{transition: reduce() ? "none" : "stroke-dasharray .5s cubic-bezier(.2,.7,.3,1)"}}/>
        <line x1="74" y1="11" x2="74" y2="23" transform={`rotate(${(goal / 100) * 360} 74 74)`} stroke="var(--color-text-primary)" strokeWidth="2" strokeLinecap="round"/>
      </svg>
      <span {...stylex.props(s.mid)}><span><span {...stylex.props(s.n)}>{shown}</span><br/><span {...stylex.props(s.u)}>su 100</span></span></span>
    </span>
  );
}
