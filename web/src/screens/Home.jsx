// Home: Zeno con la frase del momento, i punti, il sonno e le abitudini. Nient'altro, salvo gli avvisi che chiedono
// una risposta (piano aggiornato, appuntamenti, consensi), che compaiono solo quando ci sono.
import {useEffect, useRef} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {IconButton} from "@astryxdesign/core/IconButton";
import {Section} from "@astryxdesign/core/Section";
import {Icon} from "@astryxdesign/core/Icon";
import {Settings, Flame} from "lucide-react";
import ScoreRing from "../ui/ScoreRing.jsx";
import ZenoLive, {zenoSay} from "../ui/ZenoLive.jsx";
import Host from "../ui/Host.jsx";
import Sonno from "../ui/Sonno.jsx";
import Abitudini from "../ui/Abitudini.jsx";
import Spot from "../ui/Spot.jsx";
import {Columns} from "../ui/Page.jsx";
import {act} from "../bff/zf.js";

function poseOf(d) {
  if (d.zeno.mood === "sleepy") return "rest";
  if (d.score >= d.goal) return "cheer";
  return d.kind.k === "rest" ? "wave" : "coach";
}

export default function Home({d}) {
  const prev = useRef(d.score);
  useEffect(() => { if (prev.current < d.goal && d.score >= d.goal) zenoSay("cheer"); prev.current = d.score; }, [d.score, d.goal]);
  return (
    <VStack gap={6}>
      <HStack hAlign="between" vAlign="center">
        <Text type="supporting" color="secondary">{d.date}</Text>
        <IconButton label="Impostazioni" icon={<Icon icon={Settings}/>} variant="ghost" onClick={() => act("setS")}/>
      </HStack>

      <Columns>
        <VStack gap={6}>
      <Spot id="zeno">
        <HStack gap={3} vAlign="center">
          <ZenoLive mood={d.zeno.mood} pose={poseOf(d)} size={122} label="Zeno: toccalo"/>
          <VStack gap={1}>
            <Heading level={2}>{d.zeno.t.replace(/[.!]+$/, "")}</Heading>
            {d.zeno.s ? <Text color="secondary">{d.zeno.s}</Text> : null}
          </VStack>
        </HStack>
      </Spot>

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

      <Spot id="punti">
        <HStack gap={5} vAlign="center">
          <ScoreRing value={d.score} goal={d.goal}/>
          <VStack gap={2}>
            <Text type="large" weight="medium">{d.score >= d.goal ? "Obiettivo raggiunto" : `Mancano ${d.goal - d.score} punti`}</Text>
            <HStack gap={2} vAlign="center"><Icon icon={Flame} color="secondary" size="sm"/><Text type="supporting" color="secondary" hasTabularNumbers>{d.streak} {d.streak === 1 ? "giorno" : "giorni"} di serie, grado {d.grade}</Text></HStack>
            <HStack gap={2}><Button variant="ghost" label="Come si fanno i punti" onClick={() => act("go", "j")}/></HStack>
          </VStack>
        </HStack>
      </Spot>

        </VStack>
        <VStack gap={6}>
      <Spot id="sonno"><Sonno key={d.ds + (d.sleep.done ? "1" : "0")} s={d.sleep}/></Spot>
      <Abitudini habits={d.habits} hb={d.hb}/>
        </VStack>
      </Columns>
    </VStack>
  );
}
