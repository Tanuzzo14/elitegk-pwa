// Guida di Zeno (v2): illumina una parte dello schermo alla volta, il resto si scurisce, Zeno spiega in una frase.
// Parte da sola al primo accesso (tutMaybe del motore → evento zf-guida), si rivede da Impostazioni.
import {useEffect, useLayoutEffect, useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import ZenoLive from "./ZenoLive.jsx";
import {act} from "../bff/zf.js";

const STEPS = [
  {tab: "t", s: "zeno", t: "Ciao, sono Zeno. Ti accompagno ogni giorno: toccami quando vuoi, ti rispondo con un saluto.", m: "happy", p: "wave"},
  {tab: "t", s: "punti", t: "Ogni cosa che fai vale punti. Raggiungi l’obiettivo del giorno e la serie cresce."},
  {tab: "t", s: "sonno", t: "La mattina segna come hai dormito: bastano due orari e la qualità."},
  {tab: "t", s: "abitudini", t: "Spunta le abitudini quando le fai. Io festeggio con te.", m: "proud", p: "cheer"},
  {tab: "w", s: "tab-w", t: "In Allenamento trovi la seduta di oggi e la fai un esercizio alla volta."},
  {tab: "m", s: "scrivi", t: "In Dieta scrivi a parole cosa hai mangiato: calorie e micronutrienti li stima l’IA."},
  {tab: "n", s: "respiro", t: "Mente: abitudini, pratica del giorno, respiro guidato e come funzionano corpo e mente, solo da fonti ufficiali."},
  {tab: "j", s: "percorso-link", t: "Nel Percorso ci sono i progressi, la spesa della settimana e i messaggi con il tuo professionista.", m: "proud", p: "coach"},
];

export default function Guida() {
  const [k, setK] = useState(null), [i, setI] = useState(0), [r, setR] = useState(null);
  useEffect(() => { const f = (e) => { setK(e.detail || "c"); setI(0); }; window.addEventListener("zf-guida", f); return () => window.removeEventListener("zf-guida", f); }, []);
  const S = k ? STEPS[i] : null;
  // durante la guida il riquadro dei feedback del motore resta nascosto
  useEffect(() => { if (!k) return; const h = [...document.querySelectorAll(".fbc")]; h.forEach((e) => { e.style.visibility = "hidden"; }); return () => h.forEach((e) => { e.style.visibility = ""; }); }, [k, i]);
  // va sulla sezione giusta, porta in vista il punto e lo misura (anche quando si scorre o si gira il telefono)
  useLayoutEffect(() => {
    if (!S) return;
    act("go", S.tab);
    let alive = true, tries = 0;
    const measure = () => { const el = document.querySelector(`[data-tut="${S.s}"]`); if (!el) { if (tries++ < 20 && alive) setTimeout(measure, 100); return; } const b = el.getBoundingClientRect(); setR({x: b.left, y: b.top, w: b.width, h: b.height}); };
    const t0 = setTimeout(() => { const el = document.querySelector(`[data-tut="${S.s}"]`); if (el && !String(S.s).startsWith("tab-")) el.scrollIntoView({block: "center", behavior: "instant"}); setTimeout(measure, 60); }, 120);
    const on = () => measure();
    window.addEventListener("resize", on); window.addEventListener("scroll", on, {passive: true});
    return () => { alive = false; clearTimeout(t0); window.removeEventListener("resize", on); window.removeEventListener("scroll", on); };
  }, [k, i]);
  if (!S) return null;
  const end = () => { window.ZF.tutDone(k); setK(null); setR(null); act("go", "t"); window.ZF.toast(k === "d" ? "Buon giro: prova pure tutto da solo" : "Buon lavoro. La guida la ritrovi in Impostazioni"); };
  const vh = window.innerHeight, pad = 8, below = r ? r.y + r.h / 2 < vh / 2 : true;
  return (
    <section role="dialog" aria-modal="true" aria-label="Guida di Zeno" style={{position: "fixed", inset: 0, zIndex: 200}}>
      {/* velo scuro con un buco sul punto illuminato (maschera SVG: niente velo bianco sopra la pagina) */}
      <svg width="100%" height="100%" aria-hidden="true" style={{position: "fixed", inset: 0}}>
        <defs><mask id="zf-guida-m"><rect width="100%" height="100%" fill="white"/>{r ? <rect x={r.x - pad} y={r.y - pad} width={r.w + pad * 2} height={r.h + pad * 2} rx="16" fill="black"/> : null}</mask></defs>
        <rect width="100%" height="100%" fill="rgba(3,8,18,.72)" mask="url(#zf-guida-m)"/>
        {r ? <rect x={r.x - pad} y={r.y - pad} width={r.w + pad * 2} height={r.h + pad * 2} rx="16" fill="none" stroke="#3DE8FF" strokeWidth="2.5" style={{filter: "drop-shadow(0 0 6px rgba(61,232,255,.9))"}}/> : null}
      </svg>
      <section style={{position: "fixed", left: 12, right: 12, maxWidth: 460, marginInline: "auto", [below ? "bottom" : "top"]: below ? 84 : 16, background: "var(--color-background-surface)", color: "var(--color-text-primary)", borderRadius: 20, padding: 16, border: "1px solid rgba(61,232,255,.45)", boxShadow: "0 0 24px rgba(61,232,255,.18)"}}>
        <HStack gap={3} vAlign="center">
          <ZenoLive key={i} mood={S.m || "ok"} pose={S.p || "coach"} size={70} label="Zeno"/>
          <VStack gap={3}>
            <Text>{S.t}</Text>
            <HStack gap={2} vAlign="center">
              <Text type="supporting" color="secondary" hasTabularNumbers>{i + 1} di {STEPS.length}</Text>
              {i > 0 ? <Button size="sm" variant="ghost" label="Indietro" onClick={() => setI(i - 1)}/> : <Button size="sm" variant="ghost" label="Salta" onClick={end}/>}
              <Button size="sm" variant="primary" label={i === STEPS.length - 1 ? "Fine" : "Avanti"} onClick={() => (i === STEPS.length - 1 ? end() : setI(i + 1))}/>
            </HStack>
          </VStack>
        </HStack>
      </section>
    </section>
  );
}
