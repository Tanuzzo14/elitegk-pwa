// Gino nelle schermate: stessa interfaccia di prima (mood, pose, size, label, breathe, onTap, zenoSay), ora disegnato da
// <BunnyMascot /> con le immagini del coniglietto fornite dall'utente (src/mascot). Le schermate non cambiano.
// mood/pose diventano lo stato di base; zenoSay(...) e gli eventi "zf-mascot" diventano azioni (useMascotController).
import {BunnyMascot, useMascotController, DEFAULT_ASSETS} from "../mascot";

// umore e posa di prima → stato della mascotte
const MOOD = {ok: "idle", happy: "happiness", proud: "celebrate", sleepy: "sleep", worried: "exhausted", wink: "happiness", think: "thinking", sad: "sadness", stern: "anger"};
const POSE = {cheer: "celebrate", flex: "flex", wave: "wave", lift: "flex"};
const baseOf = (mood, pose) => POSE[pose] || MOOD[mood] || "idle";

// evento globale, come prima: window.dispatchEvent(new CustomEvent("zeno", {detail: "hop" | "cheer" | "wave" | "nod" | "lift" | "flex" | "sad"}))
export const zenoSay = (what) => { try { window.dispatchEvent(new CustomEvent("zeno", {detail: what})); } catch (e) { /* niente */ } };

const TAP = ["poke", "wave", "flex", "nudge", "joy"];
export default function ZenoLive({mood = "ok", pose = "coach", size = 104, label = "Gino", breathe = false, onTap}) {
  const m = useMascotController({base: baseOf(mood, pose), global: true});
  // le immagini sono quadrate e il disegno di prima era più alto che largo: stesso ingombro in altezza
  const side = Math.round(size * 1.12);
  return (
    <BunnyMascot {...m.bind} assets={DEFAULT_ASSETS} crop="full" intensity="duolingo" size={side} label={label} breathe={breathe}
      onClick={() => { m.play(TAP[Math.floor(Math.random() * TAP.length)]); onTap && onTap(); }}/>
  );
}
