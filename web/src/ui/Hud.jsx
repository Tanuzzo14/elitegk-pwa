// Elementi «HUD» (stile armatura di Tony Stark): sfondo con griglia e bagliore, cornice con angoli luminosi.
// Solo decorazione: niente testo, niente interazione, nascosti alle tecnologie assistive.
import * as stylex from "@stylexjs/stylex";
const LED = "61,232,255";
const scan = stylex.keyframes({from: {transform: "translateY(-30vh)"}, to: {transform: "translateY(130vh)"}});
const s = stylex.create({
  bg: {position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none",
    backgroundImage: `radial-gradient(ellipse 90% 50% at 50% -8%, rgba(${LED},.13), transparent 62%), linear-gradient(rgba(${LED},.04) 1px, transparent 1px), linear-gradient(90deg, rgba(${LED},.04) 1px, transparent 1px)`,
    backgroundSize: "100% 100%, 100% 32px, 32px 100%"},
  line: {position: "fixed", insetInline: 0, top: 0, height: 120, zIndex: -1, pointerEvents: "none",
    backgroundImage: `linear-gradient(transparent, rgba(${LED},.05), transparent)`,
    animationName: scan, animationDuration: "9s", animationTimingFunction: "linear", animationIterationCount: "infinite",
    "@media (prefers-reduced-motion: reduce)": {display: "none"}},
  frame: {position: "relative", borderRadius: 18, padding: 14, backgroundColor: `rgba(${LED},.05)`, border: `1px solid rgba(${LED},.22)`, flexGrow: 1, minWidth: 0},
  c: {position: "absolute", width: 14, height: 14, borderColor: `rgb(${LED})`, borderStyle: "solid", filter: `drop-shadow(0 0 3px rgba(${LED},.8))`},
  tl: {top: -1, left: -1, borderWidth: "2px 0 0 2px", borderTopLeftRadius: 18},
  tr: {top: -1, right: -1, borderWidth: "2px 2px 0 0", borderTopRightRadius: 18},
  bl: {bottom: -1, left: -1, borderWidth: "0 0 2px 2px", borderBottomLeftRadius: 18},
  br: {bottom: -1, right: -1, borderWidth: "0 2px 2px 0", borderBottomRightRadius: 18},
});
export function HudBg() { return <><i aria-hidden="true" {...stylex.props(s.bg)}/><i aria-hidden="true" {...stylex.props(s.line)}/></>; }
export function HudFrame({children}) {
  return (
    <section {...stylex.props(s.frame)}>
      <i aria-hidden="true" {...stylex.props(s.c, s.tl)}/><i aria-hidden="true" {...stylex.props(s.c, s.tr)}/>
      <i aria-hidden="true" {...stylex.props(s.c, s.bl)}/><i aria-hidden="true" {...stylex.props(s.c, s.br)}/>
      {children}
    </section>
  );
}
