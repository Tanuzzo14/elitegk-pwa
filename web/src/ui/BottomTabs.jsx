// Barra in basso del cliente (direzione B: pillola sospesa sul telefono, voce attiva piena nell'accento, che scivola
// con GSAP quando cambi sezione; da 1024 px resta la barra laterale). Astryx non ha una tab bar mobile (MobileNav è un cassetto laterale, TabList mette icona e testo in riga):
// componente nostro, solo token del tema, icone Lucide attraverso Icon di Astryx.
import {useEffect, useLayoutEffect, useRef} from "react";
import {tweenTo, gsap} from "./motion.js";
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
  bar: {position: "fixed", left: {default: 12, [D]: 0}, right: {default: 12, [D]: "auto"}, bottom: {default: "calc(12px + env(safe-area-inset-bottom, 0px))", [D]: 0},
    top: {default: "auto", [D]: "var(--zf-top, 0px)"}, width: {default: "auto", [D]: 248},
    display: {default: "grid", [D]: "flex"}, flexDirection: "column", gap: {default: 0, [D]: 4}, gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    padding: {default: 6, [D]: "24px 16px"}, boxSizing: "border-box", borderRadius: {default: 22, [D]: 0},
    backgroundColor: {default: "var(--color-background-popover)", [D]: "var(--color-background-surface)"},
    borderTop: {default: "1px solid var(--color-border-emphasized)", [D]: 0}, borderBottom: {default: "1px solid var(--color-border-emphasized)", [D]: 0},
    borderLeft: {default: "1px solid var(--color-border-emphasized)", [D]: 0}, borderRight: {default: "1px solid var(--color-border-emphasized)", [D]: "1px solid var(--color-border)"}, zIndex: 10},
  // voce attiva sul telefono: un riquadro pieno nell'accento che scivola sotto le icone
  pill: {display: {default: "block", [D]: "none"}, position: "absolute", top: 6, left: 0, height: "calc(100% - 12px)", borderRadius: 16,
    backgroundColor: "var(--color-accent)", pointerEvents: "none", zIndex: 0},
  name: {display: {default: "none", [D]: "block"}, fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)", paddingInline: 12, paddingBottom: 20},
  b: {appearance: "none", border: 0, background: "none", position: "relative", zIndex: 1, display: {default: "grid", [D]: "flex"}, justifyItems: "center", alignItems: "center", gap: {default: 4, [D]: 12},
    paddingBlock: {default: 6, [D]: 8}, paddingInline: {default: 0, [D]: 12}, minHeight: {default: 52, [D]: 44}, borderRadius: {default: 16, [D]: 10},
    color: "var(--color-text-secondary)", font: "inherit", fontSize: {default: 11, [D]: 15}, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", cursor: "pointer", transitionProperty: "color, background-color", transitionDuration: "150ms",
    ":hover": {color: "var(--color-text-primary)"},
    ":focus-visible": {outline: "2px solid var(--color-accent)", outlineOffset: -2}},
  on: {color: {default: "var(--color-on-accent)", [D]: "var(--color-text-primary)"}, fontWeight: 500, backgroundColor: {default: "transparent", [D]: "var(--color-background-muted)"},
    ":hover": {color: {default: "var(--color-on-accent)", [D]: "var(--color-text-primary)"}}},
});
// la barra della demo (.dmb, del motore) sta in alto: la barra laterale parte sotto di lei
function useDemoTop() {
  useEffect(() => {
    const R = document.documentElement.style;
    let el = null;
    let raf = 0; // al fotogramma dopo: niente «ResizeObserver loop»
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => R.setProperty("--zf-top", (el && el.isConnected ? el.getBoundingClientRect().height : 0) + "px")); });
    const find = () => {const n = document.querySelector(".dmb"); if (n !== el) {if (el) ro.unobserve(el); el = n; if (n) ro.observe(n); else R.setProperty("--zf-top", "0px")}};
    const mo = new MutationObserver(find); mo.observe(document.body, {childList: true, subtree: true}); find();
    return () => {mo.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); R.removeProperty("--zf-top")};
  }, []);
}
// la pillola va sotto la voce attiva: la prima volta subito, poi scivola (GSAP; ferma con «riduci movimento» o Animazioni spente)
function usePill(nav, pill, value) {
  const placed = useRef(false);
  useLayoutEffect(() => {
    const place = (anim) => {
      const n = nav.current, p = pill.current; if (!n || !p) return;
      const b = n.querySelector('[aria-current="page"]');
      if (!b) { gsap.set(p, {opacity: 0}); return; }
      const v = {x: b.offsetLeft, width: b.offsetWidth, opacity: 1};
      if (anim) tweenTo(p, {...v, duration: 0.42}); else gsap.set(p, v);
    };
    place(placed.current); placed.current = true;
    // al ridimensionamento si riposiziona al fotogramma dopo (niente «ResizeObserver loop»)
    let raf = 0, w0 = nav.current ? nav.current.offsetWidth : 0;
    const ro = new ResizeObserver(() => { const w = nav.current ? nav.current.offsetWidth : 0; if (w === w0) return; w0 = w; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => place(false)); });
    if (nav.current) ro.observe(nav.current);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
}
export default function BottomTabs({value: v0, onChange}) {
  const value = OF[v0] || v0;
  const nav = useRef(null), pill = useRef(null);
  useDemoTop();
  usePill(nav, pill, value);
  return (
    <nav ref={nav} aria-label="Sezioni" data-tut="nav" {...stylex.props(s.bar)}>
      <span ref={pill} aria-hidden="true" {...stylex.props(s.pill)}/>
      <span {...stylex.props(s.name)}>Gino Fit</span>
      {T.map(([k, l, I]) => (
        <button key={k} type="button" data-tut={"tab-" + k} aria-current={value === k ? "page" : undefined} onClick={() => onChange(k)} {...stylex.props(s.b, value === k && s.on)}>
          <Icon icon={I} size="lg"/>{l}
        </button>
      ))}
    </nav>
  );
}
