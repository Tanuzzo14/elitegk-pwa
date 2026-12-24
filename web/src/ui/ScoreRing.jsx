// Punteggio del giorno come un reattore: tacche, anello esterno che gira piano, arco arancione del punteggio con
// un alone, cerchio interno azzurro che pulsa più forte man mano che ti avvicini all'obiettivo, tacca azzurra sull'obiettivo.
// Rispetta «riduci movimento». Componente nostro (Astryx non ha un anello), solo token e i due colori del marchio.
import * as stylex from "@stylexjs/stylex";
const spin = stylex.keyframes({from: {transform: "rotate(0deg)"}, to: {transform: "rotate(360deg)"}});
const glow = stylex.keyframes({"0%,100%": {opacity: 0.55}, "50%": {opacity: 1}});
const s = stylex.create({
  box: {position: "relative", width: 148, height: 148, flexShrink: 0},
  svg: {display: "block", overflow: "visible"},
  spin: {transformOrigin: "74px 74px", animationName: spin, animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite",
    "@media (prefers-reduced-motion: reduce)": {animationName: "none"}},
  core: {animationName: glow, animationDuration: "2.8s", animationIterationCount: "infinite", "@media (prefers-reduced-motion: reduce)": {animationName: "none"}},
  mid: {position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center"},
  n: {fontSize: 40, lineHeight: 1, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "var(--color-text-primary)", letterSpacing: "-0.02em"},
  u: {fontSize: 12, color: "var(--color-text-secondary)"},
});
const LED = "#3DE8FF";
export default function ScoreRing({value, goal = 70}) {
  const v = Math.max(0, Math.min(100, value)), r = 58, c = 2 * Math.PI * r, k = Math.min(1, v / Math.max(1, goal));
  const ticks = Array.from({length: 60}, (_, i) => i);
  return (
    <span {...stylex.props(s.box)} role="img" aria-label={`Punteggio di oggi ${v} su 100, obiettivo ${goal}`}>
      <svg {...stylex.props(s.svg)} width="148" height="148" viewBox="0 0 148 148" aria-hidden="true">
        <defs>
          <filter id="zr-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <radialGradient id="zr-core"><stop offset="0" stopColor={LED} stopOpacity=".38"/><stop offset="1" stopColor={LED} stopOpacity="0"/></radialGradient>
        </defs>
        <g opacity=".7">{ticks.map((i) => <line key={i} x1="74" y1="2" x2="74" y2={i % 5 ? 6 : 9} stroke="var(--color-text-secondary)" strokeWidth={i % 5 ? 1 : 1.6} transform={`rotate(${i * 6} 74 74)`} opacity={i * (100 / 60) <= v ? 1 : .35}/>)}</g>
        <g {...stylex.props(s.spin)}><circle cx="74" cy="74" r="67" fill="none" stroke={LED} strokeOpacity=".45" strokeWidth="1.2" strokeDasharray="2 7 24 7"/></g>
        <circle cx="74" cy="74" r={r} fill="none" stroke="var(--color-border)" strokeWidth="9"/>
        <circle cx="74" cy="74" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="9" strokeLinecap="round" filter="url(#zr-glow)"
          strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 74 74)" style={{transition: "stroke-dasharray .6s cubic-bezier(.2,.7,.3,1)"}}/>
        <line x1="74" y1="10" x2="74" y2="24" transform={`rotate(${(goal / 100) * 360} 74 74)`} stroke={LED} strokeWidth="2.4" strokeLinecap="round" filter="url(#zr-glow)"/>
        <g {...stylex.props(s.core)} style={{opacity: .4 + .6 * k}}><circle cx="74" cy="74" r="44" fill="url(#zr-core)"/><circle cx="74" cy="74" r="44" fill="none" stroke={LED} strokeOpacity=".5" strokeWidth="1"/></g>
      </svg>
      <span {...stylex.props(s.mid)}><span><span {...stylex.props(s.n)}>{v}</span><br/><span {...stylex.props(s.u)}>su 100</span></span></span>
    </span>
  );
}
