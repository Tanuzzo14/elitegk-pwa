// Griglia a tessere (direzione B «Bento vivo»). Astryx non ha una griglia a tessere: componente nostro, solo token del tema.
// Telefono: 2 colonne · da 1024 px: 4 colonne. Tessera = gradino di superficie, angoli di 20 px, niente ombre né bordi
// colorati (Unslop). Tile con span="full" occupa tutta la riga, span={2} metà riga da 1024 px e tutta sul telefono.
import * as stylex from "@stylexjs/stylex";
const D = "@media (min-width: 1024px)";
const s = stylex.create({
  grid: {display: "grid", gridTemplateColumns: {default: "repeat(2, minmax(0, 1fr))", [D]: "repeat(4, minmax(0, 1fr))"}, gap: {default: 10, [D]: 16}, alignItems: "stretch"},
  tile: {backgroundColor: "var(--color-background-surface)", borderRadius: 20, borderWidth: 1, borderStyle: "solid", borderColor: "light-dark(var(--color-border), transparent)", padding: {default: 16, [D]: 20}, minWidth: 0, boxSizing: "border-box", position: "relative", overflow: "hidden",
    display: "flex", flexDirection: "column", gap: 10},
  full: {gridColumn: "1 / -1"},
  half: {gridColumn: {default: "1 / -1", [D]: "span 2"}},
  one: {gridColumn: "span 1"},
  // tessera che porta a una sezione: tutta cliccabile, con il fuoco da tastiera visibile
  link: {appearance: "none", border: 0, textAlign: "start", font: "inherit", color: "inherit", cursor: "pointer",
    transitionProperty: "background-color", transitionDuration: "150ms",
    ":hover": {backgroundColor: "var(--color-background-muted)"},
    ":focus-visible": {outline: "2px solid var(--color-accent)", outlineOffset: 2}},
  k: {fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.3},
});
export function Bento({children, innerRef}) { return <div ref={innerRef} {...stylex.props(s.grid)}>{children}</div>; }
export function Tile({children, span = 1, onClick, label, tut}) {
  const sp = span === "full" ? s.full : span === 2 ? s.half : s.one;
  if (onClick) return <button type="button" data-tile="" data-tut={tut} aria-label={label} onClick={onClick} {...stylex.props(s.tile, sp, s.link)}>{children}</button>;
  return <section data-tile="" data-tut={tut} {...stylex.props(s.tile, sp)}>{children}</section>;
}
// etichetta piccola in cima alla tessera (minuscola, niente maiuscole spaziate)
export function Kicker({children}) { return <span {...stylex.props(s.k)}>{children}</span>; }
