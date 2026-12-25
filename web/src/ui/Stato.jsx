// Stati vuoto, errore e caricamento (direzione B): la mascotte nella posa giusta, un titolo, una riga e al massimo
// un'azione. Il caricamento è uno scheletro delle tessere (stesse misure del contenuto vero: niente salti di layout),
// con un riflesso che scorre solo se il movimento è acceso.
import * as stylex from "@stylexjs/stylex";
import {Button} from "@astryxdesign/core/Button";
import {BunnyMascot} from "../mascot";
const sh = stylex.keyframes({from: {backgroundPosition: "-240px 0"}, to: {backgroundPosition: "240px 0"}});
const s = stylex.create({
  box: {display: "flex", gap: 14, alignItems: "center", borderRadius: 20, padding: 16, backgroundColor: "var(--color-background-surface)"},
  err: {backgroundColor: "light-dark(#fff1ea, #1f1512)"},
  txt: {display: "flex", flexDirection: "column", gap: 4, minWidth: 0},
  k: {fontSize: 13, color: "var(--color-text-secondary)"},
  kerr: {color: "var(--color-text-accent)"},
  t: {fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)", lineHeight: 1.3},
  d: {fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.4},
  sk: {borderRadius: 20, backgroundColor: "var(--color-background-surface)",
    backgroundImage: "linear-gradient(90deg, transparent 0, color-mix(in srgb, var(--color-text-primary) 5%, transparent) 50%, transparent 100%)",
    backgroundSize: "480px 100%", backgroundRepeat: "no-repeat",
    animationName: sh, animationDuration: "1.4s", animationTimingFunction: "linear", animationIterationCount: "infinite",
    "@media (prefers-reduced-motion: reduce)": {animationName: "none", backgroundImage: "none"}},
  grid: {display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10},
});
const POSE = {vuoto: "thinking", errore: "sadness", ok: "happiness"};
export default function Stato({tipo = "vuoto", kicker, title, text, action, onAction}) {
  return (
    <section {...stylex.props(s.box, tipo === "errore" && s.err)} role={tipo === "errore" ? "status" : undefined}>
      <BunnyMascot state={POSE[tipo] || "idle"} size={72} crop="full" intensity="subtle" breathe={false} label=""/>
      <span {...stylex.props(s.txt)}>
        {kicker ? <span {...stylex.props(s.k, tipo === "errore" && s.kerr)}>{kicker}</span> : null}
        <span {...stylex.props(s.t)}>{title}</span>
        {text ? <span {...stylex.props(s.d)}>{text}</span> : null}
        {action ? <span><Button variant="ghost" label={action} onClick={onAction}/></span> : null}
      </span>
    </section>
  );
}
// scheletro della Home mentre il motore carica
export function Scheletro() {
  return (
    <div aria-busy="true" aria-label="Caricamento" role="status" style={{display: "flex", flexDirection: "column", gap: 10}}>
      <div {...stylex.props(s.sk)} style={{height: 172}} data-anim-skel=""/>
      <div {...stylex.props(s.grid)}><div {...stylex.props(s.sk)} style={{height: 150}}/><div {...stylex.props(s.sk)} style={{height: 150}}/></div>
      <div {...stylex.props(s.sk)} style={{height: 88}}/>
    </div>
  );
}
