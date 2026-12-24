// Barra in basso del cliente. Astryx non ha una tab bar mobile (MobileNav è un cassetto laterale, TabList mette icona e testo in riga):
// componente nostro, solo token del tema, icone Lucide attraverso Icon di Astryx.
import {useEffect} from "react";
import {Icon} from "@astryxdesign/core/Icon";
import * as stylex from "@stylexjs/stylex";
import {Home, Dumbbell, Utensils, Brain, TrendingUp} from "lucide-react";
// chiavi delle sezioni dell'app attuale (go('t') …)
// n = Mente, c = Messaggi (pagine nuove della v2); Spesa (p) e Messaggi (c) si aprono dal Percorso
const T = [["t", "Home", Home], ["w", "Allenamento", Dumbbell], ["m", "Dieta", Utensils], ["n", "Mente", Brain], ["j", "Percorso", TrendingUp]];
const OF = {p: "j", c: "j"};
const D = "@media (min-width: 1024px)";
const s = stylex.create({
  // telefono: barra in basso · da 1024 px: barra laterale con il nome del prodotto (Unslop: 240-280 px, voce attiva = gradino di superficie)
  bar: {position: "fixed", insetInline: {default: 0, [D]: "auto"}, left: {default: 0, [D]: 0}, bottom: 0, top: {default: "auto", [D]: "var(--zf-top, 0px)"}, width: {default: "auto", [D]: 248},
    display: {default: "grid", [D]: "flex"}, flexDirection: "column", gap: {default: 0, [D]: 4}, gridTemplateColumns: "repeat(5,1fr)", paddingBottom: "env(safe-area-inset-bottom,0)",
    padding: {default: null, [D]: "24px 16px"}, backgroundColor: "var(--color-background-surface)",
    borderTop: {default: "1px solid var(--color-border)", [D]: 0}, borderRight: {default: 0, [D]: "1px solid var(--color-border)"}, zIndex: 10},
  name: {display: {default: "none", [D]: "block"}, fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)", paddingInline: 12, paddingBottom: 20},
  b: {appearance: "none", border: 0, background: "none", display: {default: "grid", [D]: "flex"}, justifyItems: "center", alignItems: "center", gap: {default: 4, [D]: 12},
    paddingBlock: 8, paddingInline: {default: 0, [D]: 12}, minHeight: {default: 56, [D]: 44}, borderRadius: {default: 0, [D]: 10},
    color: "var(--color-text-secondary)", font: "inherit", fontSize: {default: 12, [D]: 15}, cursor: "pointer", transitionProperty: "color, background-color", transitionDuration: "150ms",
    ":hover": {color: "var(--color-text-primary)"},
    ":focus-visible": {outline: "2px solid var(--color-accent)", outlineOffset: -2}},
  on: {color: "var(--color-text-primary)", fontWeight: 500, backgroundColor: {default: "transparent", [D]: "var(--color-background-muted)"}},
});
// la barra della demo (.dmb, del motore) sta in alto: la barra laterale parte sotto di lei
function useDemoTop() {
  useEffect(() => {
    const R = document.documentElement.style;
    let el = null;
    const ro = new ResizeObserver(() => R.setProperty("--zf-top", (el && el.isConnected ? el.getBoundingClientRect().height : 0) + "px"));
    const find = () => {const n = document.querySelector(".dmb"); if (n !== el) {if (el) ro.unobserve(el); el = n; if (n) ro.observe(n); else R.setProperty("--zf-top", "0px")}};
    const mo = new MutationObserver(find); mo.observe(document.body, {childList: true, subtree: true}); find();
    return () => {mo.disconnect(); ro.disconnect(); R.removeProperty("--zf-top")};
  }, []);
}
export default function BottomTabs({value: v0, onChange}) {
  const value = OF[v0] || v0;
  useDemoTop();
  return (
    <nav aria-label="Sezioni" data-tut="nav" {...stylex.props(s.bar)}>
      <span {...stylex.props(s.name)}>Gino Fit</span>
      {T.map(([k, l, I]) => (
        <button key={k} type="button" data-tut={"tab-" + k} aria-current={value === k ? "page" : undefined} onClick={() => onChange(k)} {...stylex.props(s.b, value === k && s.on)}>
          <Icon icon={I} size="lg"/>{l}
        </button>
      ))}
    </nav>
  );
}
