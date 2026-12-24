// Animazioni della mascotte nello stile di Duolingo, con la Web Animations API e solo transform/opacity (niente layout,
// 60 fps anche sui telefoni). I principi:
// - anticipo: prima di saltare si abbassa e si allarga;
// - schiaccia e allunga: in salita si allunga, all'atterraggio si schiaccia;
// - oltre il punto d'arrivo: arriva un po' più in là e torna (overshoot);
// - code che seguono: le oscillazioni si smorzano invece di fermarsi di colpo (follow-through);
// - micro-transizioni: ogni cambio d'immagine passa da un piccolo schiacciamento.
// L'origine delle trasformazioni è in basso al centro: la mascotte sta «in piedi» sul bordo inferiore.
import type {MascotIntensity, MascotState} from "./types";

export type Track = {frames: Keyframe[]; opts: KeyframeAnimationOptions};
const K = {subtle: 0.55, duolingo: 1, chaos: 1.6} as const;
const T = {subtle: 1.15, duolingo: 1, chaos: 0.85} as const;
const SPRING = "cubic-bezier(.34,1.56,.64,1)"; // con un piccolo superamento
const OUT = "cubic-bezier(.2,.8,.3,1)";

const tf = (y = 0, sx = 1, sy = 1, r = 0, x = 0) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})`;

/** Salto completo: anticipo → allungamento in salita → sopra il punto più alto → atterraggio schiacciato → piccolo rimbalzo. */
function hop(k: number, h: number, n = 1): Keyframe[] {
  const f: Keyframe[] = [{transform: tf(), offset: 0}];
  for (let i = 0; i < n; i++) {
    const o = i / n, s = 1 / n;
    f.push(
      {transform: tf(0, 1 + 0.1 * k, 1 - 0.12 * k), offset: o + s * 0.14, easing: "ease-out"},
      {transform: tf(-h * k, 1 - 0.07 * k, 1 + 0.1 * k), offset: o + s * 0.42, easing: "ease-in-out"},
      {transform: tf(-h * k * 1.08, 1, 1), offset: o + s * 0.52, easing: "ease-in"},
      {transform: tf(0, 1 + 0.12 * k, 1 - 0.14 * k), offset: o + s * 0.74, easing: "ease-out"},
      {transform: tf(-2 * k, 1 - 0.03 * k, 1 + 0.04 * k), offset: o + s * 0.88},
    );
  }
  f.push({transform: tf(), offset: 1});
  return f;
}
/** Oscillazione che si smorza (rotazione o spostamento laterale). */
function wobble(k: number, amp: number, n: number, axis: "r" | "x" = "r"): Keyframe[] {
  const f: Keyframe[] = [{transform: tf()}];
  for (let i = 0; i < n; i++) {
    const a = amp * k * Math.pow(0.62, i) * (i % 2 ? -1 : 1);
    f.push({transform: axis === "r" ? tf(0, 1, 1, a) : tf(0, 1, 1, 0, a)});
  }
  f.push({transform: tf()});
  return f;
}

/** Animazione di un'azione (si esegue una volta). Durata in ms già corretta per l'intensità. */
export function action(s: MascotState, i: MascotIntensity): Track {
  const k = K[i], t = T[i];
  const d = (ms: number) => Math.round(ms * t);
  switch (s) {
    case "celebrate": return {frames: hop(k, 22, 2), opts: {duration: d(1150)}};
    case "streak": return {frames: [...hop(k, 18, 1).slice(0, -1), {transform: tf(0, 1, 1, 0), offset: 0.8}, {transform: tf(-4 * k, 1.04, 1.04), offset: 0.9}, {transform: tf(), offset: 1}], opts: {duration: d(900)}};
    case "levelUp": return {frames: [{transform: tf()}, {transform: tf(0, 1.1, 0.86), offset: 0.15}, {transform: tf(-30 * k, 0.9, 1.12, i === "chaos" ? 180 : 0), offset: 0.45}, {transform: tf(-34 * k, 1, 1, i === "chaos" ? 360 : 0), offset: 0.6}, {transform: tf(0, 1.14, 0.84, i === "chaos" ? 360 : 0), offset: 0.8}, {transform: tf(0, 1, 1, i === "chaos" ? 360 : 0)}], opts: {duration: d(1100), easing: OUT}};
    case "joy": case "excited": return {frames: hop(k, s === "excited" ? 16 : 20, s === "excited" ? 3 : 1), opts: {duration: d(s === "excited" ? 1200 : 620)}};
    case "flex": case "encouraging": return {frames: [{transform: tf()}, {transform: tf(2 * k, 1.06, 0.92)}, {transform: tf(-4 * k, 0.96, 1.08)}, {transform: tf(0, 1.03, 0.97)}, {transform: tf(-4 * k, 0.96, 1.08)}, {transform: tf(0, 1.02, 0.98)}, {transform: tf()}], opts: {duration: d(950), easing: "ease-in-out"}};
    case "happiness": case "applause": case "wave": return {frames: wobble(k, s === "wave" ? 9 : 6, s === "applause" ? 6 : 4), opts: {duration: d(s === "applause" ? 1000 : 800), easing: "ease-in-out"}};
    case "surprise": case "wake": return {frames: [{transform: tf()}, {transform: tf(0, 1.06, 0.9), offset: 0.12}, {transform: tf(-10 * k, 0.9, 1.16), offset: 0.35, easing: SPRING}, {transform: tf(0, 1.04, 0.96), offset: 0.7}, {transform: tf()}], opts: {duration: d(700)}};
    case "anger": return {frames: [{transform: tf(0, 1.04, 0.96)}, ...wobble(k, 6, 7, "x").slice(1)], opts: {duration: d(700), easing: "linear"}};
    case "sadness": case "missYou": case "despair": return {frames: [{transform: tf()}, {transform: tf(4 * k, 1.04, 0.94), offset: 0.35}, {transform: tf(4 * k, 1.04, 0.94, s === "despair" ? -3 * k : 0), offset: 0.7}, {transform: tf()}], opts: {duration: d(1600), easing: "ease-in-out"}};
    case "oops": return {frames: [{transform: tf()}, {transform: tf(0, 1.06, 0.92, -8 * k)}, {transform: tf(-3 * k, 0.98, 1.03, 6 * k)}, {transform: tf(0, 1, 1, -3 * k)}, {transform: tf(0, 1, 1, 1 * k)}, {transform: tf()}], opts: {duration: d(800), easing: OUT}};
    case "cringe": return {frames: [{transform: tf()}, {transform: tf(2 * k, 0.88, 1.04), offset: 0.2}, {transform: tf(2 * k, 0.9, 1.03), offset: 0.75}, {transform: tf()}], opts: {duration: d(900), easing: "ease-in-out"}};
    case "facepalm": return {frames: [{transform: tf()}, {transform: tf(4 * k, 1.02, 0.96, 8 * k), offset: 0.25, easing: OUT}, {transform: tf(4 * k, 1.02, 0.96, 8 * k), offset: 0.75}, {transform: tf()}], opts: {duration: d(1300)}};
    case "nudge": return {frames: [{transform: tf()}, {transform: tf(0, 1, 1, 12 * k, 6 * k), offset: 0.3, easing: SPRING}, {transform: tf(0, 1, 1, -4 * k), offset: 0.6}, {transform: tf()}], opts: {duration: d(700)}};
    case "poke": return {frames: [{transform: tf()}, {transform: tf(0, 0.88, 1.1), offset: 0.15}, {transform: tf(0, 1.06, 0.95), offset: 0.4}, {transform: tf(0, 0.98, 1.02), offset: 0.7}, {transform: tf()}], opts: {duration: d(520), easing: OUT}};
    case "yawn": return {frames: [{transform: tf()}, {transform: tf(-3 * k, 0.96, 1.08), offset: 0.4, easing: "ease-in-out"}, {transform: tf(-3 * k, 0.96, 1.08), offset: 0.7}, {transform: tf(1, 1.03, 0.97), offset: 0.85}, {transform: tf()}], opts: {duration: d(1500)}};
    case "peek": return {frames: [{transform: tf(60, 1, 1), opacity: 0}, {transform: tf(8, 1, 1), opacity: 1, offset: 0.45}, {transform: tf(-6 * k, 0.96, 1.05), offset: 0.7, easing: SPRING}, {transform: tf()}], opts: {duration: d(900)}};
    default: return {frames: hop(k, 10), opts: {duration: d(560)}};
  }
}

/** Movimento lento degli stati fermi (ripetuto). Duolingo: il personaggio a riposo «respira». */
export function hold(s: MascotState, i: MascotIntensity, breathe = false): Track {
  const k = K[i];
  if (breathe) return {frames: [{transform: tf()}, {transform: tf(-3, 1.06, 1.06), offset: 0.5}, {transform: tf()}], opts: {duration: 10000, iterations: Infinity, easing: "ease-in-out"}};
  switch (s) {
    case "idle": return {frames: [{transform: tf()}, {transform: tf(0, 1.006 * 1, 1 + 0.018 * k), offset: 0.5}, {transform: tf()}], opts: {duration: 3400, iterations: Infinity, easing: "ease-in-out"}};
    case "thinking": case "listening": return {frames: [{transform: tf(0, 1, 1, -2 * k)}, {transform: tf(0, 1, 1, 3 * k), offset: 0.5}, {transform: tf(0, 1, 1, -2 * k)}], opts: {duration: 3000, iterations: Infinity, easing: "ease-in-out"}};
    case "busy": return {frames: [{transform: tf()}, {transform: tf(-3 * k, 0.98, 1.02), offset: 0.5}, {transform: tf()}], opts: {duration: 600, iterations: Infinity, easing: "ease-in-out"}};
    case "sleep": return {frames: [{transform: tf(), opacity: 0.92}, {transform: tf(0, 1.02, 1.03), opacity: 0.92, offset: 0.5}, {transform: tf(), opacity: 0.92}], opts: {duration: 4200, iterations: Infinity, easing: "ease-in-out"}};
    case "exhausted": case "sadness": case "missYou": case "despair": return {frames: [{transform: tf(2, 1.01, 0.98)}, {transform: tf(3, 1.02, 0.97), offset: 0.5}, {transform: tf(2, 1.01, 0.98)}], opts: {duration: 3800, iterations: Infinity, easing: "ease-in-out"}};
    case "anger": return {frames: [{transform: tf()}, {transform: tf(0, 1.02, 0.98), offset: 0.5}, {transform: tf()}], opts: {duration: 1400, iterations: Infinity, easing: "ease-in-out"}};
    // azioni usate come stato di base (es. «wave» in Home): restano sull'immagine e respirano come a riposo
    default: return {frames: [{transform: tf()}, {transform: tf(0, 1.006, 1 + 0.018 * k), offset: 0.5}, {transform: tf()}], opts: {duration: 3400, iterations: Infinity, easing: "ease-in-out"}};
  }
}

/** Micro-transizione al cambio d'immagine: un attimo di schiacciamento, così il cambio non è uno scatto. */
export const swap: Track = {frames: [{transform: tf(0, 1.05, 0.94)}, {transform: tf()}], opts: {duration: 160, easing: OUT}};

export const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
