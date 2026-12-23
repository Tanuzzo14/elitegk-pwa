// Anello del punteggio del giorno: il «momento» della schermata Oggi (Unslop: la ricchezza in un punto solo).
import * as stylex from "@stylexjs/stylex";
const s = stylex.create({
  box: {position: "relative", width: 132, height: 132, flexShrink: 0},
  svg: {display: "block"},
  mid: {position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center"},
  n: {fontSize: 40, lineHeight: 1, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "var(--color-text-primary)"},
  u: {fontSize: 13, color: "var(--color-text-secondary)"},
});
export default function ScoreRing({value, goal = 70}) {
  const r = 58, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value));
  const g = (goal / 100) * c;
  return (
    <span {...stylex.props(s.box)} role="img" aria-label={`Punteggio di oggi ${v} su 100, obiettivo ${goal}`}>
      <svg {...stylex.props(s.svg)} width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--color-border)" strokeWidth="10"/>
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 66 66)"/>
        <line x1="66" y1="2" x2="66" y2="14" transform={`rotate(${(goal / 100) * 360} 66 66)`} stroke="var(--color-text-primary)" strokeWidth="2"/>
      </svg>
      <span {...stylex.props(s.mid)}><span><span {...stylex.props(s.n)}>{v}</span><br/><span {...stylex.props(s.u)}>su 100</span></span></span>
    </span>
  );
}
