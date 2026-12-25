// Mente (direzione B «Bento vivo»): tessere ordinate per uso nella giornata. In alto la pratica del giorno e il respiro
// con Gino, poi concentrazione e pensiero di oggi, le abitudini e «Come funzioni»: schede brevi su corpo e mente scritte
// solo da fonti ufficiali (content/corpoMente.js), chiuse a fisarmonica così la pagina resta corta. Stesse azioni di prima.
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {Icon} from "@astryxdesign/core/Icon";
import {ExternalLink} from "lucide-react";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import {Collapsible, CollapsibleGroup} from "@astryxdesign/core/Collapsible";
import * as stylex from "@stylexjs/stylex";
import ZenoLive from "../ui/ZenoLive.jsx";
import Abitudini from "../ui/Abitudini.jsx";
import Spot from "../ui/Spot.jsx";
import {Bento, Tile, Kicker} from "../ui/Bento.jsx";
import {enterTiles} from "../ui/motion.js";
import {SCHEDE} from "../content/corpoMente.js";
import {act} from "../bff/zf.js";

const s = stylex.create({
  quote: {fontSize: 19, lineHeight: 1.4, color: "var(--color-text-primary)", margin: 0},
  big: {fontSize: 22, fontWeight: 500, lineHeight: 1.2, color: "var(--color-text-primary)", fontVariantNumeric: "tabular-nums"},
});

function Respiro() {
  const [on, setOn] = useState(false), [t, setT] = useState(0);
  useEffect(() => { if (!on) return; const st = Date.now(); const id = setInterval(() => setT(Math.floor((Date.now() - st) / 1000)), 250); return () => clearInterval(id); }, [on]);
  const ph = t % 10, inh = ph < 5, n = (ph % 5) + 1, min = Math.floor(t / 60), sec = String(t % 60).padStart(2, "0");
  return (
    <Spot id="respiro">
      <VStack gap={3}>
        <Kicker>respiro</Kicker>
        <Heading level={2}>Respira con Gino</Heading>
        <HStack gap={3} vAlign="center">
          <ZenoLive mood={on ? "proud" : "ok"} pose="rest" size={92} breathe={on} label="Gino respira con te"/>
          <VStack gap={1}>
            {on ? <><span {...stylex.props(s.big)}>{inh ? "Inspira" : "Espira"} {n}</span><Text type="supporting" color="secondary" hasTabularNumbers>{min}:{sec}</Text><Text type="supporting" color="secondary">5 secondi dentro, 5 fuori, senza trattenere</Text></>
              : <Text color="secondary">Dentro dal naso contando fino a 5, fuori dalla bocca contando fino a 5. Da 3 a 5 minuti.</Text>}
          </VStack>
        </HStack>
        <HStack><Button variant={on ? "secondary" : "primary"} label={on ? "Basta così" : "Inizia"} onClick={() => { setOn(!on); setT(0); }}/></HStack>
      </VStack>
    </Spot>
  );
}

function Focus({f}) {
  return (
    <VStack gap={3}>
      <Kicker>concentrazione</Kicker>
      <HStack hAlign="between" vAlign="center" gap={2}><Heading level={2}>{f.n}</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{f.min} su {f.goal} min</Text></HStack>
      <ProgressBar label={f.n} isLabelHidden value={Math.min(f.min, f.goal)} max={f.goal}/>
      {f.running != null
        ? <HStack><Button variant="primary" label={`Termina la sessione · ${f.running} min`} onClick={() => act("foStop")}/></HStack>
        : <HStack gap={2} wrap="wrap">{f.len.map((m) => <Button key={m} label={`Avvia ${m} min`} onClick={() => act("foStart", m)}/>)}<Button variant="ghost" label="Aggiungi minuti" onClick={() => act("foAdd")}/></HStack>}
    </VStack>
  );
}

export default function Mente({d}) {
  const [f, setF] = useState("tutto"), grid = useRef(null);
  const list = SCHEDE.filter((x) => f === "tutto" || x.a === f);
  useLayoutEffect(() => enterTiles(grid.current), []);
  return (
    <VStack gap={5}>
      <VStack gap={1}><Text type="supporting" color="secondary">Testa e abitudini</Text><Heading level={1}>Mente</Heading></VStack>

      <Bento innerRef={grid}>
        <Tile span={2}>
          <Spot id="pratica">
            <VStack gap={2}>
              <Kicker>pratica del giorno · lezione {d.lesson.i + 1} di {d.lesson.of}</Kicker>
              <Heading level={2}>{d.lesson.t}</Heading>
              <Text>{d.lesson.x}</Text>
              {d.lesson.p ? <Text weight="medium">{d.lesson.p}</Text> : null}
              <HStack gap={2} wrap="wrap"><Button label="Come diventare stoico" onClick={() => act("lesS", d.lesson.i)}/><Button variant="ghost" label={d.jd ? "Rivedi l’esame serale" : "Esame serale"} onClick={() => act("jourS")}/></HStack>
            </VStack>
          </Spot>
        </Tile>

        <Tile span={2}><Respiro/></Tile>

        {d.focus ? <Tile span={2}><Focus f={d.focus}/></Tile> : null}

        <Tile span={d.focus ? 2 : "full"}>
          <VStack gap={2}>
            <Kicker>il pensiero di oggi</Kicker>
            <blockquote {...stylex.props(s.quote)}>«{d.quote.t}»</blockquote>
            <Text type="supporting" color="secondary">{d.quote.a} · {d.quote.w}</Text>
          </VStack>
        </Tile>

        <Tile span={2}><Abitudini habits={d.habits} hb={d.hb}/></Tile>

        <Tile span={2}>
          <Spot id="comefunzioni">
            <VStack gap={3}>
              <VStack gap={1}><Heading level={2}>Come funzioni</Heading><Text type="supporting" color="secondary">Corpo e mente in due righe, solo da fonti ufficiali. Tocca un titolo per leggere, la fonte per l’originale.</Text></VStack>
              <SegmentedControl size="lg" label="Argomento" layout="fill" value={f} onChange={setF}>
                <SegmentedControlItem value="tutto" label="Tutto"/><SegmentedControlItem value="corpo" label="Corpo"/><SegmentedControlItem value="mente" label="Mente"/>
              </SegmentedControl>
              <CollapsibleGroup type="single" hasDividers density="balanced">
                {list.map((x) => (
                  <Collapsible key={x.id} value={x.id} defaultIsOpen={false} trigger={<Text weight="medium">{x.t}</Text>}>
                    <VStack gap={2}>
                      <Text>{x.x}</Text>
                      <HStack><Button variant="ghost" href={x.u} target="_blank" rel="noopener noreferrer" icon={<Icon icon={ExternalLink}/>} label={`Fonte: ${x.f}`}/></HStack>
                    </VStack>
                  </Collapsible>
                ))}
              </CollapsibleGroup>
            </VStack>
          </Spot>
        </Tile>
      </Bento>
    </VStack>
  );
}
