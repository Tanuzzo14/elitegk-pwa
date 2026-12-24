// Per ogni stato: quali immagini provare, in ordine (la prima che c'è vince), se è uno stato «fermo» (resta finché non
// cambia) o un'azione (dura il tempo dell'animazione e poi si torna allo stato di base), e quale animazione usare.
import type {MascotState} from "./types";

export const CHAIN: Record<MascotState, MascotState[]> = {
  idle: ["idle"],
  celebrate: ["celebrate", "joy", "happiness", "idle"],
  flex: ["flex", "encouraging", "idle"],
  exhausted: ["exhausted", "sadness", "idle"],
  thinking: ["thinking", "idle"],
  despair: ["despair", "sadness", "idle"],
  happiness: ["happiness", "joy", "idle"],
  joy: ["joy", "happiness", "idle"],
  anger: ["anger", "idle"],
  sadness: ["sadness", "despair", "idle"],
  surprise: ["surprise", "happiness", "idle"],
  streak: ["streak", "joy", "celebrate", "happiness", "idle"],
  levelUp: ["levelUp", "joy", "celebrate", "happiness", "idle"],
  oops: ["oops", "exhausted", "idle"],
  missYou: ["missYou", "sadness", "idle"],
  encouraging: ["encouraging", "flex", "happiness", "idle"],
  listening: ["listening", "thinking", "idle"],
  busy: ["busy", "thinking", "idle"],
  excited: ["excited", "joy", "happiness", "idle"],
  nudge: ["nudge", "idle"],
  poke: ["poke", "surprise", "idle"],
  applause: ["applause", "happiness", "idle"],
  facepalm: ["facepalm", "despair", "exhausted", "idle"],
  cringe: ["cringe", "exhausted", "idle"],
  sleep: ["sleep", "idle"],
  yawn: ["yawn", "exhausted", "idle"],
  wake: ["wake", "surprise", "happiness", "idle"],
  wave: ["wave", "happiness", "idle"],
  peek: ["peek", "idle"],
};

/** Stati che restano (con un movimento lento) finché qualcuno non li cambia. Gli altri sono azioni. */
export const PERSISTENT = new Set<MascotState>(["idle", "thinking", "listening", "busy", "sleep", "exhausted", "sadness", "missYou", "anger", "despair"]);

/** Effetto in sovrimpressione per stato. */
export const FX: Partial<Record<MascotState, "confetti" | "zz" | "drops">> = {
  celebrate: "confetti", streak: "confetti", levelUp: "confetti", applause: "confetti", excited: "confetti",
  sleep: "zz", yawn: "zz", oops: "drops", cringe: "drops",
};
