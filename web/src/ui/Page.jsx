// Contenitore delle schermate del cliente (Astryx non ha un contenitore a larghezza massima).
// Telefono: una colonna con spazio sotto per la barra. Da 1024 px (Unslop: niente app strette al centro):
// barra laterale di 248 px e contenuto fluido, fino a 1120 px nelle schermate larghe (wide) e 760 nelle altre.
import * as stylex from "@stylexjs/stylex";
const D = "@media (min-width: 1024px)";
const s = stylex.create({
  p: {maxWidth: {default: 600, [D]: 760}, marginInline: "auto", paddingInline: {default: 16, [D]: 40}, paddingTop: {default: 16, [D]: 32}, paddingBottom: {default: 112, [D]: 48},
    marginLeft: {default: "auto", [D]: "max(248px, calc(248px + (100vw - 248px - 760px) / 2))"}},
  wide: {maxWidth: {default: 600, [D]: 1120}, marginLeft: {default: "auto", [D]: "max(248px, calc(248px + (100vw - 248px - 1120px) / 2))"}},
  bar: {paddingBottom: {default: 0, [D]: 0}},
  shell: {paddingLeft: {default: 0, [D]: 248}},
  cols: {display: "grid", gridTemplateColumns: {default: "minmax(0,1fr)", [D]: "minmax(0,1fr) minmax(0,1fr)"}, columnGap: 40, rowGap: 24, alignItems: "start"},
});
// bar: solo una riga sopra una pagina del motore (niente spazio sotto per la barra: ci pensa la pagina)
export default function Page({children, wide = false, bar = false}) { return <main {...stylex.props(s.p, wide && s.wide, bar && s.bar)}>{children}</main>; }
// due colonne da 1024 px in su, una sotto l'altra sul telefono
export function Columns({children}) { return <section {...stylex.props(s.cols)}>{children}</section>; }
// pagine ancora del motore: solo lo spazio per la barra laterale
export function Shell({children}) { return <section {...stylex.props(s.shell)}>{children}</section>; }
