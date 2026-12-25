// Banco di prova della mascotte, solo in sviluppo: npm run dev e poi /v2/?mascot=lab (nella build pubblicata non c'è).
// Prova ogni stato, i tre livelli di intensità, i ritagli e gli eventi dell'app.
import {useState} from "react";
import BunnyMascot from "./BunnyMascot";
import {useMascotController, EVENTS} from "./useMascotController";
import {MASCOT_STATES, type MascotCrop, type MascotEvent, type MascotIntensity} from "./types";

export default function Playground() {
  const m = useMascotController({base: "idle"});
  const [crop, setCrop] = useState<MascotCrop>("full");
  const [intensity, setIntensity] = useState<MascotIntensity>("duolingo");
  const [log, setLog] = useState<string[]>([]);
  const btn = {padding: "6px 10px", margin: 3, borderRadius: 8, border: "1px solid #444", background: "#1a1e28", color: "#eef0f5", cursor: "pointer", font: "13px system-ui"};
  return (
    <main style={{padding: 24, color: "#eef0f5", background: "#0b0d14", minHeight: "100vh", font: "14px system-ui"}}>
      <h1 style={{fontWeight: 500}}>Mascotte · banco di prova</h1>
      <div style={{display: "flex", gap: 32, alignItems: "flex-end", flexWrap: "wrap"}}>
        <BunnyMascot {...m.bind} crop={crop} intensity={intensity} size={220} label="Mascotte" onActionComplete={(s) => { m.bind.onActionComplete(s); setLog((l) => [s + " finita", ...l].slice(0, 8)); }} onClick={() => m.trigger("tap")}/>
        <div>
          <p>Base: <b>{m.state}</b> · ultima azione: {m.last || "–"}</p>
          <p>Ritaglio: {(["full", "squircle", "circle"] as MascotCrop[]).map((c) => <button key={c} style={{...btn, borderColor: c === crop ? "#ec7b38" : "#444"}} onClick={() => setCrop(c)}>{c}</button>)}</p>
          <p>Intensità: {(["subtle", "duolingo", "chaos"] as MascotIntensity[]).map((c) => <button key={c} style={{...btn, borderColor: c === intensity ? "#ec7b38" : "#444"}} onClick={() => setIntensity(c)}>{c}</button>)}</p>
          <p style={{opacity: .7}}>{log.join(" · ")}</p>
        </div>
      </div>
      <h2 style={{fontWeight: 500}}>Stati</h2>
      <div>{MASCOT_STATES.map((s) => <button key={s} style={btn} onClick={() => m.play(s)} onDoubleClick={() => m.setBase(s)} title="clic: azione · doppio clic: stato di base">{s}</button>)}</div>
      <h2 style={{fontWeight: 500}}>Eventi dell'app</h2>
      <div>{(Object.keys(EVENTS) as MascotEvent[]).map((e) => <button key={e} style={btn} onClick={() => m.trigger(e)}>{e}</button>)}</div>
      <p><button style={btn} onClick={() => m.enqueue("peek", "wave", "flex", "celebrate")}>coda: peek → wave → flex → celebrate</button></p>
    </main>
  );
}
