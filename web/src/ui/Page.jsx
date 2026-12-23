// Colonna di lettura comune alle schermate del cliente (Astryx non ha un contenitore a larghezza massima).
import * as stylex from "@stylexjs/stylex";
const s = stylex.create({p: {maxWidth: 600, marginInline: "auto", paddingInline: 16, paddingTop: 16, paddingBottom: 112}});
export default function Page({children}) { return <main {...stylex.props(s.p)}>{children}</main>; }
