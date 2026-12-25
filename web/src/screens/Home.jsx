// Home (direzione B «Bento vivo»): Zeno con la frase del momento, poi le tessere: anelli del giorno con i punti,
// allenamento, dieta, «Hai mangiato altro?», sonno e abitudini. Gli avvisi che chiedono una risposta (piano aggiornato,
// appuntamenti, consensi) e la mancanza di rete compaiono solo quando ci sono. Stesse azioni del motore di prima.
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {IconButton} from "@astryxdesign/core/IconButton";
import {Section} from "@astryxdesign/core/Section";
import {Icon} from "@astryxdesign/core/Icon";
import {Settings, Flame, ArrowRight} from "lucide-react";
import * as stylex from "@stylexjs/stylex";
import ZenoLive, {zenoSay} from "../ui/ZenoLive.jsx";
import Host from "../ui/Host.jsx";
import Sonno from "../ui/Sonno.jsx";
import Abitudini from "../ui/Abitudini.jsx";
import Spot from "../ui/Spot.jsx";
import Rings, {RING} from "../ui/Rings.jsx";
import Stato from "../ui/Stato.jsx";
import {Bento, Tile, Kicker} from "../ui/Bento.jsx";
import {enterTiles} from "../ui/motion.js";
import {act} from "../bff/zf.js";

function poseOf(d) {
  if (d.zeno.mood === "sleepy") return "rest";
  if (d.score >= d.goal) return "cheer";
  return d.kind.k === "rest" ? "wave" : "coach";
}
const s = stylex.create({
  row: {display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap"},
  leg: {display: "flex", flexDirection: "column", gap: 8, minWidth: 0, flex: "1 1 150px"},
  li: {display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--color-text-primary)", fontVariantNumeric: "tabular-nums"},
  dot: {width: 10, height: 10, borderRadius: "50%", flexShrink: 0},
  big: {fontSize: 30, fontWeight: 500, lineHeight: 1.05, fontVariantNumeric: "tabular-nums", color: "var(--color-text-primary)", letterSpacing: "-0.01em"},
  of: {fontSize: 14, fontWeight: 400, color: "var(--color-text-secondary)"},
  mid: {fontSize: 17, fontWeight: 500, lineHeight: 1.25, color: "var(--color-text-primary)"},
  sub: {fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.35, fontVariantNumeric: "tabular-nums"},
  go: {marginTop: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: "var(--color-text-accent)"},
  chip: {display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--color-text-secondary)", fontVariantNumeric: "tabular-nums"},
  ask: {display: "flex", alignItems: "center", gap: 8, backgroundColor: "var(--color-background-body)", borderRadius: 14, padding: "6px 6px 6px 14px",
    borderWidth: 1, borderStyle: "solid", borderColor: {default: "var(--color-border-emphasized)", ":focus-within": "var(--color-accent)"}},
  in: {flex: 1, minWidth: 0, appearance: "none", boxShadow: "none", backgroundColor: "transparent", backgroundImage: "none", border: 0, outline: "none", font: "inherit", fontSize: 16, color: "var(--color-text-primary)", paddingBlock: 8,
    "::placeholder": {color: "var(--color-text-secondary)"}},
  send: {width: 44, height: 44, flexShrink: 0, border: 0, borderRadius: 12, backgroundColor: "var(--color-accent)", color: "var(--color-on-accent)", display: "grid", placeItems: "center", cursor: "pointer",
    ":focus-visible": {outline: "2px solid var(--color-text-primary)", outlineOffset: 2}},
});

function Punti({d}) {
  // sempre tre anelli, sempre nello stesso ordine e colore: se oggi una parte non c'è (riposo, piano senza pasti)
  // l'anello resta vuoto e la voce lo dice
  const z = {done: 0, of: 0}, wo = d.wo || z, ml = d.ml || z, hb = d.hb || z;
  const items = [
    {k: "allenamento", done: wo.done, of: wo.of, c: RING[0], t: wo.of ? `${wo.done}/${wo.of}` : "oggi riposo"},
    {k: "dieta", done: ml.done, of: ml.of, c: RING[1], t: ml.of ? `${ml.done}/${ml.of} pasti` : "nessun pasto nel piano"},
    {k: "abitudini", done: hb.done, of: hb.of, c: RING[2], t: hb.of ? `${hb.done}/${hb.of}` : "nessuna"},
  ];
  const label = `Punteggio di oggi ${d.score} su 100, obiettivo ${d.goal}. ` + items.map((x) => x.of ? `${x.k} ${x.done} su ${x.of}` : `${x.k}: ${x.t}`).join(", ");
  return (
    <Spot id="punti">
      <div {...stylex.props(s.row)}>
        <Rings items={items} label={label} colors={items.map((x) => x.c)}/>
        <div {...stylex.props(s.leg)}>
          {items.map((x) => (
            <span key={x.k} {...stylex.props(s.li)}><span {...stylex.props(s.dot)} style={{backgroundColor: x.c}}/>{x.k} {x.t}</span>
          ))}
          <span {...stylex.props(s.big)}>{d.score}<span {...stylex.props(s.of)}> / 100 punti</span></span>
          <Text type="supporting" color="secondary">{d.score >= d.goal ? "Obiettivo raggiunto" : `Mancano ${d.goal - d.score} punti`}</Text>
        </div>
      </div>
      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
        <span {...stylex.props(s.chip)}><Icon icon={Flame} color="secondary" size="sm"/>{d.streak} {d.streak === 1 ? "giorno" : "giorni"} di serie, grado {d.grade}</span>
        <Button variant="ghost" label="Come si fanno i punti" onClick={() => act("go", "j")}/>
      </HStack>
    </Spot>
  );
}
function Chiedi({ds}) {
  const [t, setT] = useState("");
  const go = (e) => { e.preventDefault(); act("aiPre", ds, t.trim()); setT(""); };
  return (
    <form onSubmit={go} style={{display: "contents"}}>
      <Kicker>hai mangiato altro?</Kicker>
      <label {...stylex.props(s.ask)}>
        <input {...stylex.props(s.in)} style={{background: "transparent"}} type="text" value={t} onChange={(e) => setT(e.target.value)} maxLength={300}
          placeholder="es. un caffè e due biscotti" aria-label="Cosa hai mangiato" autoComplete="off" enterKeyHint="send"/>
        <button type="submit" aria-label="Calcola" {...stylex.props(s.send)}><Icon icon={ArrowRight}/></button>
      </label>
    </form>
  );
}

export default function Home({d}) {
  const prev = useRef(d.score), grid = useRef(null);
  useEffect(() => { if (prev.current < d.goal && d.score >= d.goal) zenoSay("cheer"); prev.current = d.score; }, [d.score, d.goal]);
  useLayoutEffect(() => enterTiles(grid.current), []);
  const wo = d.wo || {done: 0, of: 0}, ml = d.ml || {done: 0, of: 0};
  const rest = (d.kind && d.kind.k === "rest") || !wo.of;
  return (
    <VStack gap={5}>
      <HStack hAlign="between" vAlign="center">
        <Text type="supporting" color="secondary">{d.date}</Text>
        <IconButton label="Impostazioni" icon={<Icon icon={Settings}/>} variant="ghost" onClick={() => act("setS")}/>
      </HStack>

      <Spot id="zeno">
        <HStack gap={3} vAlign="center">
          <ZenoLive mood={d.zeno.mood} pose={poseOf(d)} size={110} label="Zeno: toccalo"/>
          <VStack gap={1}>
            <Heading level={2}>{d.zeno.t.replace(/[.!]+$/, "")}</Heading>
            {d.zeno.s ? <Text color="secondary">{d.zeno.s}</Text> : null}
          </VStack>
        </HStack>
      </Spot>

      {d.sync ? <Stato tipo="errore" kicker="senza rete" title="Salvo sul telefono" text={`${d.sync.n} ${d.sync.n === 1 ? "giorno da inviare" : "giorni da inviare"}: parte da solo quando torna la connessione.`}/> : null}
      {d.planUpd ? (
        <Section variant="muted" padding={4}>
          <VStack gap={3}>
            <VStack gap={1}><Text weight="medium">{d.planUpd.by} ha aggiornato il tuo piano</Text><Text type="supporting" color="secondary">{d.planUpd.name}{d.planUpd.at ? ` · ${d.planUpd.at}` : ""}</Text></VStack>
            <HStack gap={2}><Button variant="primary" label="Guarda l’allenamento" onClick={() => act("go", "w")}/><Button label="Ok" onClick={() => act("rd")}/></HStack>
          </VStack>
        </Section>
      ) : null}
      <Host html={d.host.cons}/>
      <Host html={d.host.ap}/>

      <Bento innerRef={grid}>
        <Tile span={2}><Punti d={d}/></Tile>
        <Tile onClick={() => act("go", "w")} label={rest ? "Allenamento: oggi riposo, apri" : `Allenamento: ${d.session || d.kind.n}, ${wo.done} su ${wo.of} esercizi, apri`}>
          <Kicker>allenamento</Kicker>
          <span {...stylex.props(s.mid)}>{rest ? "Oggi riposo" : d.session || d.kind.n}</span>
          {!rest ? <span {...stylex.props(s.sub)}>{wo.done} su {wo.of} esercizi</span> : null}
          <span {...stylex.props(s.go)}>{rest ? "Vedi la settimana" : wo.done ? "Continua" : "Inizia"}<Icon icon={ArrowRight} size="sm"/></span>
        </Tile>
        <Tile onClick={() => act("go", "m")} label={ml.of ? `Dieta: ${ml.done} su ${ml.of} pasti segnati, apri` : "Dieta: apri il diario"}>
          <Kicker>dieta</Kicker>
          <span {...stylex.props(s.mid)}>{ml.of ? `${ml.done} su ${ml.of} pasti` : "Il tuo diario"}</span>
          {d.kt ? <span {...stylex.props(s.sub)}>{Math.round(d.kc)} di {Math.round(d.kt)} kcal</span> : null}
          <span {...stylex.props(s.go)}>Apri<Icon icon={ArrowRight} size="sm"/></span>
        </Tile>
        <Tile span="full"><Chiedi ds={d.ds}/></Tile>
        <Tile span={2}><Spot id="sonno"><Sonno key={d.ds + (d.sleep.done ? "1" : "0")} s={d.sleep}/></Spot></Tile>
        <Tile span={2}><Abitudini habits={d.habits} hb={d.hb}/></Tile>
      </Bento>
    </VStack>
  );
}
