// Mente: la pratica del giorno, le abitudini, un minuto di respiro con Zeno e «Come funzioni»,
// schede brevi su corpo e mente scritte solo da fonti ufficiali (content/corpoMente.js).
import {useEffect, useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {Section} from "@astryxdesign/core/Section";
import {Icon} from "@astryxdesign/core/Icon";
import {ExternalLink} from "lucide-react";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import ZenoLive from "../ui/ZenoLive.jsx";
import Abitudini from "../ui/Abitudini.jsx";
import Spot from "../ui/Spot.jsx";
import {SCHEDE} from "../content/corpoMente.js";
import {act} from "../bff/zf.js";

function Respiro() {
  const [on, setOn] = useState(false), [t, setT] = useState(0);
  useEffect(() => { if (!on) return; const s = Date.now(); const id = setInterval(() => setT(Math.floor((Date.now() - s) / 1000)), 250); return () => clearInterval(id); }, [on]);
  const ph = t % 10, inh = ph < 5, n = (ph % 5) + 1, min = Math.floor(t / 60), sec = String(t % 60).padStart(2, "0");
  return (
    <Spot id="respiro">
      <VStack gap={3}>
        <Heading level={2}>Respira con Zeno</Heading>
        <HStack gap={4} vAlign="center">
          <ZenoLive mood={on ? "proud" : "ok"} pose="rest" size={104} breathe={on} label="Zeno respira con te"/>
          <VStack gap={1}>
            {on ? <><Text type="large" weight="medium" hasTabularNumbers>{inh ? "Inspira" : "Espira"} {n}</Text><Text type="supporting" color="secondary" hasTabularNumbers>{min}:{sec}</Text><Text type="supporting" color="secondary">5 secondi dentro, 5 fuori, senza trattenere</Text></>
              : <Text color="secondary">Dentro dal naso contando fino a 5, fuori dalla bocca contando fino a 5. Da 3 a 5 minuti.</Text>}
          </VStack>
        </HStack>
        <HStack><Button variant={on ? "secondary" : "primary"} label={on ? "Basta così" : "Inizia"} onClick={() => { setOn(!on); setT(0); }}/></HStack>
      </VStack>
    </Spot>
  );
}

export default function Mente({d}) {
  const [f, setF] = useState("tutto");
  const list = SCHEDE.filter((s) => f === "tutto" || s.a === f);
  return (
    <VStack gap={7}>
      <VStack gap={1}><Text type="supporting" color="secondary">Testa e abitudini</Text><Heading level={1}>Mente</Heading></VStack>

      <Spot id="pratica">
        <Section variant="muted" padding={4}>
          <VStack gap={2}>
            <Text type="supporting" color="secondary">Pratica del giorno · lezione {d.lesson.i + 1} di {d.lesson.of}</Text>
            <Heading level={2}>{d.lesson.t}</Heading>
            <Text>{d.lesson.x}</Text>
            {d.lesson.p ? <Text weight="medium">{d.lesson.p}</Text> : null}
            <HStack gap={2} wrap="wrap"><Button label="Come diventare stoico" onClick={() => act("lesS", d.lesson.i)}/><Button variant="ghost" label={d.jd ? "Rivedi l’esame serale" : "Esame serale"} onClick={() => act("jourS")}/></HStack>
          </VStack>
        </Section>
      </Spot>

      <Abitudini habits={d.habits} hb={d.hb}/>
      <Respiro/>

      {d.focus ? (
        <VStack gap={2}>
          <HStack hAlign="between" vAlign="center"><Heading level={2}>{d.focus.n}</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{d.focus.min} su {d.focus.goal} min</Text></HStack>
          <ProgressBar label={d.focus.n} isLabelHidden value={Math.min(d.focus.min, d.focus.goal)} max={d.focus.goal}/>
          {d.focus.running != null
            ? <HStack><Button variant="primary" label={`Termina la sessione · ${d.focus.running} min`} onClick={() => act("foStop")}/></HStack>
            : <HStack gap={2} wrap="wrap">{d.focus.len.map((m) => <Button key={m} label={`Avvia ${m} min`} onClick={() => act("foStart", m)}/>)}<Button variant="ghost" label="Aggiungi minuti" onClick={() => act("foAdd")}/></HStack>}
        </VStack>
      ) : null}

      <VStack gap={1}><Text type="supporting" color="secondary">Il pensiero di oggi</Text><Text type="large">«{d.quote.t}»</Text><Text type="supporting" color="secondary">{d.quote.a} · {d.quote.w}</Text></VStack>

      <Spot id="comefunzioni">
        <VStack gap={3}>
          <VStack gap={1}><Heading level={2}>Come funzioni</Heading><Text type="supporting" color="secondary">Corpo e mente in due righe, solo da fonti ufficiali. Tocca la fonte per leggere l’originale.</Text></VStack>
          <SegmentedControl size="lg" label="Argomento" value={f} onChange={setF}>
            <SegmentedControlItem value="tutto" label="Tutto"/><SegmentedControlItem value="corpo" label="Corpo"/><SegmentedControlItem value="mente" label="Mente"/>
          </SegmentedControl>
          {list.map((s) => (
            <Section key={s.id} padding={4}>
              <VStack gap={2}>
                <Heading level={3}>{s.t}</Heading>
                <Text>{s.x}</Text>
                <HStack><Button variant="ghost" href={s.u} target="_blank" rel="noopener noreferrer" icon={<Icon icon={ExternalLink}/>} label={`Fonte: ${s.f}`}/></HStack>
              </VStack>
            </Section>
          ))}
        </VStack>
      </Spot>
    </VStack>
  );
}
