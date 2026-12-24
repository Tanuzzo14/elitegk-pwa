// Barra in basso del cliente. Astryx non ha una tab bar mobile (MobileNav è un cassetto laterale, TabList mette icona e testo in riga):
// componente nostro, solo token del tema, icone Lucide attraverso Icon di Astryx.
import {Icon} from "@astryxdesign/core/Icon";
import * as stylex from "@stylexjs/stylex";
import {Home, Dumbbell, Utensils, Brain, TrendingUp} from "lucide-react";
// chiavi delle sezioni dell'app attuale (go('t') …)
// n = Mente, c = Messaggi (pagine nuove della v2); Spesa (p) e Messaggi (c) si aprono dal Percorso
const T = [["t", "Home", Home], ["w", "Allenamento", Dumbbell], ["m", "Dieta", Utensils], ["n", "Mente", Brain], ["j", "Percorso", TrendingUp]];
const OF = {p: "j", c: "j"};
const s = stylex.create({
  bar: {position: "fixed", insetInline: 0, bottom: 0, display: "grid", gridTemplateColumns: "repeat(5,1fr)", paddingBottom: "env(safe-area-inset-bottom,0)",
    backgroundColor: "var(--color-background-surface)", borderTop: "1px solid var(--color-border)", zIndex: 10},
  b: {appearance: "none", border: 0, background: "none", display: "grid", justifyItems: "center", gap: 4, paddingBlock: 8, minHeight: 56,
    color: "var(--color-text-secondary)", font: "inherit", fontSize: 12, cursor: "pointer", transitionProperty: "color", transitionDuration: "150ms",
    ":focus-visible": {outline: "2px solid var(--color-accent)", outlineOffset: -2}},
  on: {color: "var(--color-text-primary)", fontWeight: 500},
  dot: {width: 4, height: 4, borderRadius: 2, backgroundColor: "var(--color-accent)"},
});
export default function BottomTabs({value: v0, onChange}) {
  const value = OF[v0] || v0;
  return (
    <nav aria-label="Sezioni" data-tut="nav" {...stylex.props(s.bar)}>
      {T.map(([k, l, I]) => (
        <button key={k} type="button" data-tut={"tab-" + k} aria-current={value === k ? "page" : undefined} onClick={() => onChange(k)} {...stylex.props(s.b, value === k && s.on)}>
          <Icon icon={I} size="lg"/>{l}
        </button>
      ))}
    </nav>
  );
}
