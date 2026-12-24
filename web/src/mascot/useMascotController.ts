// useMascotController: comanda la mascotte dagli eventi dell'app.
//   const m = useMascotController({base: "idle", global: true});
//   <BunnyMascot {...m.bind}/>;  m.trigger("setDone");  m.play("wave");  m.setBase("busy")
// Con global=true ascolta anche gli eventi della finestra:
//   window.dispatchEvent(new CustomEvent("zf-mascot", {detail: {event: "streak"}}))   (o {state: "wave"})
//   e quelli vecchi di zenoSay ("zeno": hop, cheer, wave, nod, lift, flex, sad), così i punti di aggancio esistenti restano.
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import type {MascotEvent, MascotState} from "./types";
import {MASCOT_STATES} from "./types";

/** Evento dell'app → azioni in coda ed eventuale nuovo stato di base. */
export const EVENTS: Record<MascotEvent, {queue?: MascotState[]; base?: MascotState}> = {
  pr: {queue: ["surprise", "celebrate"]},            // record personale
  setDone: {queue: ["flex"]},                        // serie completata
  exerciseDone: {queue: ["encouraging"]},
  workoutDone: {queue: ["celebrate", "applause"]},   // ultimo esercizio della seduta
  habitDone: {queue: ["joy"]},
  goal: {queue: ["celebrate"]},                      // obiettivo di punti raggiunto
  logError: {queue: ["oops"]},                       // errore nel salvataggio o nella stima
  streak: {queue: ["streak"]},
  levelUp: {queue: ["levelUp"]},
  planGenerating: {base: "busy"},                    // piano o stima in preparazione
  planReady: {queue: ["excited"], base: "idle"},
  pause: {queue: ["yawn"], base: "sleep"},           // giorno di recupero
  resume: {queue: ["wake"], base: "idle"},
  missYou: {queue: ["missYou"]},
  tap: {queue: ["poke"]},
};
/** Eventi vecchi di zenoSay (ui/ZenoLive.jsx) → eventi nuovi. */
export const ZENO_SAY: Record<string, MascotEvent | MascotState> = {hop: "habitDone", cheer: "goal", wave: "wave", nod: "encouraging", lift: "setDone", flex: "flex", sad: "sadness"};

const isState = (s: unknown): s is MascotState => typeof s === "string" && (MASCOT_STATES as readonly string[]).includes(s);
const isEvent = (s: unknown): s is MascotEvent => typeof s === "string" && Object.prototype.hasOwnProperty.call(EVENTS, s);

export function useMascotController({base: base0 = "idle" as MascotState, global = false} = {}) {
  const [base, setBase] = useState<MascotState>(base0);
  const [queue, setQueue] = useState<MascotState[]>([]);
  const [last, setLast] = useState<MascotState | null>(null);
  const b0 = useRef(base0); b0.current = base0;
  useEffect(() => { setBase(base0); }, [base0]);
  const enqueue = useCallback((...s: MascotState[]) => { const q = s.filter(isState); if (q.length) setQueue(q); }, []); // nuovo array = nuove azioni
  const play = useCallback((s: MascotState) => enqueue(s), [enqueue]);
  const trigger = useCallback((e: MascotEvent | MascotState) => {
    if (isEvent(e)) { const r = EVENTS[e]; if (r.base) setBase(r.base === "idle" ? b0.current : r.base); /* "idle" = torna allo stato di base della schermata */ if (r.queue) enqueue(...r.queue); }
    else if (isState(e)) enqueue(e);
  }, [enqueue]);
  const onActionComplete = useCallback((s: MascotState) => setLast(s), []);
  const trig = useRef(trigger); trig.current = trigger;
  useEffect(() => {
    if (!global) return;
    const f = (ev: Event) => { const d = (ev as CustomEvent).detail || {}; if (d.event) trig.current(d.event); else if (d.state) trig.current(d.state); };
    const z = (ev: Event) => { const w = ZENO_SAY[(ev as CustomEvent).detail as string]; if (w) trig.current(w); };
    window.addEventListener("zf-mascot", f); window.addEventListener("zeno", z);
    return () => { window.removeEventListener("zf-mascot", f); window.removeEventListener("zeno", z); };
  }, [global]);
  const bind = useMemo(() => ({state: base, queue, onActionComplete}), [base, queue, onActionComplete]);
  return {state: base, queue, last, bind, play, enqueue, trigger, setBase};
}

/** Da qualunque punto dell'app (anche fuori da React): manda un evento alle mascotte che ascoltano. */
export const mascotEvent = (event: MascotEvent | MascotState) => { try { window.dispatchEvent(new CustomEvent("zf-mascot", {detail: isState(event) && !isEvent(event) ? {state: event} : {event}})); } catch (e) { /* niente */ } };
