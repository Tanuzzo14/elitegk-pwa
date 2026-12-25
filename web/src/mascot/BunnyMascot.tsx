// <BunnyMascot />: la mascotte di Gino Fit (coniglietto arancione). Mostra l'immagine dello stato e la anima.
// - assets: mappa stato → immagine; se un'immagine manca o non si carica si passa alla più vicina (states.ts), poi
//   all'immagine di riposo, poi al disegno vettoriale di riserva (window.zeno2 di public/zeno2.js).
// - state: stato di base; queue: azioni in coda, eseguite una alla volta (macchina a stati: base → azione → base).
// - Passaggio da una posa all'altra fatto in codice (tween.ts): le due pose si sovrappongono e cambiano forma insieme,
//   con anticipo, allungamento e assestamento; le immagini sono solo le pose chiave.
// - Animazioni con Web Animations API, solo transform e opacity; tutto si ferma e si pulisce quando il componente sparisce.
// - «Riduci movimento»: nessuna animazione, cambia solo l'immagine (un'azione resta visibile per poco meno di un secondo).
import {useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties} from "react";
import type {BunnyMascotProps, MascotState} from "./types";
import {CHAIN, FX} from "./states";
import {action, hold, reduced, K, T} from "./motion";
import {measure, shapeNow, tween} from "./tween";
import {DEFAULT_ASSETS, MASCOT_BG} from "./assets";

declare global { interface Window { zeno2?: (m: string, size: number, pose: string) => string } }

const preloaded = new Set<string>();
const CONF = ["var(--color-accent, #ec7b38)", "#FFC247", "#FFF3E3", "#FFA9A3"];

export default function BunnyMascot({assets, state = "idle", queue, crop = "full", intensity = "duolingo", size = 120, label = "", onActionComplete, onClick, breathe = false}: BunnyMascotProps) {
  const map = useMemo(() => ({...DEFAULT_ASSETS, ...(assets || {})}), [assets]);
  const [cur, setCur] = useState<MascotState>(state);
  const [running, setRunning] = useState(false);
  const [bad, setBad] = useState<Set<string>>(() => new Set());
  const body = useRef<HTMLDivElement>(null), fx = useRef<HTMLDivElement>(null);
  const layIn = useRef<HTMLDivElement>(null), layOut = useRef<HTMLDivElement>(null);
  const [prev, setPrev] = useState<string | null>(null); // posa che sta uscendo durante il passaggio
  const lastSrc = useRef<string | null>(null), amp = useRef(1), tw = useRef<Animation[]>([]);
  const pending = useRef<MascotState[]>([]), alive = useRef(true), anims = useRef<Animation[]>([]), timers = useRef<number[]>([]);
  const baseRef = useRef(state), doneRef = useRef(onActionComplete);
  baseRef.current = state; doneRef.current = onActionComplete;

  // immagine da mostrare: la prima della catena che esiste e non ha dato errore
  const src = useMemo(() => { for (const s of CHAIN[cur] || ["idle"]) { const u = map[s]; if (u && !bad.has(u)) return u; } const u = map.idle; return u && !bad.has(u) ? u : null; }, [cur, map, bad]);
  useEffect(() => { for (const u of Object.values(map)) if (u && !preloaded.has(u)) { preloaded.add(u); const i = new Image(); i.decoding = "async"; i.src = u; measure(u); } }, [map]);

  // passaggio A → B: quando cambia l'immagine, la vecchia resta sopra e le due cambiano forma insieme (tween.ts)
  const tweenMs = Math.round(300 * T[intensity]);
  useLayoutEffect(() => {
    const was = lastSrc.current; lastSrc.current = src;
    if (!was || !src || was === src || reduced()) return;
    tw.current.forEach((a) => a.cancel()); tw.current = [];
    setPrev(was);
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!prev || !src) return;
    const t = tween(shapeNow(prev), shapeNow(src), {size, k: K[intensity], ms: tweenMs, body: amp.current});
    amp.current = 1;
    const o = layOut.current?.animate?.(t.out, t.opts), i = layIn.current?.animate?.(t.in, t.opts);
    tw.current = [o, i].filter(Boolean) as Animation[];
    let gone = false;
    if (i) i.finished.then(() => { if (!gone && alive.current) { setPrev(null); tw.current.forEach((a) => a.cancel()); tw.current = []; } }).catch(() => 0); else setPrev(null);
    return () => { gone = true; };
  }, [prev, src]); // eslint-disable-line react-hooks/exhaustive-deps

  const later = (ms: number) => new Promise<void>((ok) => { timers.current.push(window.setTimeout(ok, ms)); });
  const stopAll = () => { anims.current.forEach((a) => { try { a.cancel(); } catch (e) { /* già finita */ } }); anims.current = []; };
  const play = (el: HTMLElement | null, t: {frames: Keyframe[]; opts: KeyframeAnimationOptions}) => { if (!el || !el.animate) return null; const a = el.animate(t.frames, t.opts); anims.current.push(a); return a; };

  const burst = (kind: string | undefined) => {
    const c = fx.current; if (!c || !kind || reduced()) return;
    if (kind === "confetti") for (let i = 0; i < 22; i++) {
      const s = document.createElement("i"), a = -Math.PI * (0.05 + Math.random() * 0.9), dd = size * (0.45 + Math.random() * 0.6);
      Object.assign(s.style, {position: "absolute", left: "50%", top: "40%", width: "7px", height: "10px", borderRadius: "2px", background: CONF[i % CONF.length]});
      c.appendChild(s);
      const an = s.animate([{transform: "translate(-50%,0) rotate(0)", opacity: 1}, {transform: `translate(${Math.cos(a) * dd}px,${Math.sin(a) * dd}px) rotate(${Math.random() * 600 - 300}deg)`, opacity: 1, offset: 0.6}, {transform: `translate(${Math.cos(a) * dd * 1.1}px,${Math.sin(a) * dd + size * 0.5}px) rotate(${Math.random() * 800 - 400}deg)`, opacity: 0}], {duration: 1300, easing: "cubic-bezier(.2,.7,.4,1)"});
      an.onfinish = () => s.remove(); anims.current.push(an);
    }
    if (kind === "drops") for (let i = 0; i < 2; i++) {
      const s = document.createElement("i");
      Object.assign(s.style, {position: "absolute", left: i ? "70%" : "26%", top: "22%", width: "8px", height: "11px", borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#9CC8F0"});
      c.appendChild(s);
      const an = s.animate([{transform: "translateY(0)", opacity: 0}, {opacity: 1, offset: 0.2}, {transform: `translateY(${size * 0.25}px)`, opacity: 0}], {duration: 900, delay: i * 120, easing: "ease-in"});
      an.onfinish = () => s.remove(); anims.current.push(an);
    }
  };

  // esecuzione della coda: una azione alla volta, poi di nuovo lo stato di base
  const runQueue = async () => {
    if (!alive.current) return;
    setRunning(true);
    while (alive.current && pending.current.length) {
      const s = pending.current.shift() as MascotState;
      stopAll(); amp.current = 0.5; setCur(s); // il salto dell'azione c'è già: passaggio con meno movimento del corpo
      await later(16); // l'immagine nuova è nel DOM
      if (!alive.current) return;
      if (reduced()) await later(900);
      else {
        await later(Math.round(tweenMs * 0.4)); // l'azione parte quando la forma è già a metà strada
        if (!alive.current) return;
        burst(FX[s]);
        const a = play(body.current, action(s, intensity));
        if (a) await a.finished.catch(() => 0); else await later(700);
      }
      if (alive.current && doneRef.current) doneRef.current(s);
    }
    if (!alive.current) return;
    setCur(baseRef.current); setRunning(false);
  };
  useEffect(() => { if (queue && queue.length) { pending.current.push(...queue); if (!running) runQueue(); } }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!running) setCur(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  // movimento lento dello stato fermo (respiro, testa che pensa, sonno…)
  useLayoutEffect(() => {
    if (running || reduced()) return;
    const a = play(body.current, hold(cur, intensity, breathe));
    return () => { if (a) a.cancel(); };
  }, [cur, running, intensity, breathe]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { alive.current = false; stopAll(); tw.current.forEach((a) => a.cancel()); timers.current.forEach(clearTimeout); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const box: CSSProperties = {position: "relative", width: size, height: size, flexShrink: 0, display: "inline-block", lineHeight: 0,
    ...(crop === "full" ? {} : {background: MASCOT_BG, borderRadius: crop === "circle" ? "50%" : "28%", overflow: "hidden"})};
  const inner: CSSProperties = {position: "absolute", inset: crop === "full" ? 0 : "6% 6% 0 6%", transformOrigin: "50% 100%", willChange: "transform"};
  const layer: CSSProperties = {position: "absolute", inset: 0, transformOrigin: "50% 100%", willChange: "transform, opacity"};
  const imgS: CSSProperties = {width: "100%", height: "100%", objectFit: "contain", userSelect: "none", pointerEvents: "none"};
  const fallbackSvg = !src && typeof window !== "undefined" && window.zeno2 ? window.zeno2("ok", Math.round(size * 0.8), "clip") : "";
  const content = (
    <>
      <div ref={body} style={inner} data-state={cur}>
        <div ref={layIn} style={layer}>
          {src ? <img src={src} alt="" width={size} height={size} draggable={false} decoding="async" onError={() => setBad((b) => new Set(b).add(src))} style={imgS}/>
            : <span aria-hidden="true" style={{display: "flex", width: "100%", height: "100%", alignItems: "flex-end", justifyContent: "center"}} dangerouslySetInnerHTML={{__html: fallbackSvg}}/>}
        </div>
        {prev && prev !== src ? <div ref={layOut} style={layer} data-out=""><img src={prev} alt="" width={size} height={size} draggable={false} style={imgS}/></div> : null}
      </div>
      <div ref={fx} aria-hidden="true" style={{position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible"}}>
        {cur === "sleep" && !reduced() ? <Zz size={size}/> : null}
      </div>
    </>
  );
  const common = {"data-mascot": cur, style: box};
  return onClick
    ? <button type="button" aria-label={label || "Mascotte"} onClick={onClick} {...common} style={{...box, appearance: "none", border: 0, padding: 0, cursor: "pointer", touchAction: "manipulation"}}>{content}</button>
    : <div role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} {...common}>{content}</div>;
}

function Zz({size}: {size: number}) {
  const r = useRef<HTMLSpanElement>(null);
  useEffect(() => { const el = r.current; if (!el || !el.animate) return; const a = el.animate([{transform: "translate(0,0)", opacity: 0}, {opacity: 1, offset: 0.3}, {transform: `translate(${size * 0.12}px,-${size * 0.2}px)`, opacity: 0}], {duration: 2600, iterations: Infinity, easing: "ease-out"}); return () => a.cancel(); }, [size]);
  return <span ref={r} style={{position: "absolute", right: "14%", top: "8%", font: `500 ${Math.round(size * 0.16)}px var(--font-family-body, sans-serif)`, color: "var(--color-text-muted, #7a8296)", lineHeight: 1}}>z</span>;
}
