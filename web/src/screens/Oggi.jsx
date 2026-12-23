// Oggi (cliente), v2: una cosa per volta. In alto il contesto del giorno, poi il punteggio (il momento della schermata),
// poi la prossima azione e le abitudini. Zeno, la mascotte, accompagna il titolo e cambia espressione col punteggio. Citazione, semaforo e serie stanno in Percorso.
import {useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {List} from "@astryxdesign/core/List";
import {Item} from "@astryxdesign/core/Item";
import {CheckboxInput} from "@astryxdesign/core/CheckboxInput";
import {Section} from "@astryxdesign/core/Section";
import {Icon} from "@astryxdesign/core/Icon";
import {Droplet, BookOpen, Moon, PersonStanding, Landmark, Utensils} from "lucide-react";
import ScoreRing from "../ui/ScoreRing.jsx";
import Zeno from "../ui/Zeno.jsx";

const HB = [["acqua", "Bere 2 litri d’acqua", Droplet], ["postura", "Postura 5 minuti", PersonStanding], ["lettura", "10 minuti di lettura", BookOpen], ["schermi", "Niente schermi 30 minuti prima di dormire", Moon], ["stoica", "Pratica stoica del giorno", Landmark]];

export default function Oggi({day}) {
  const [done, setDone] = useState({acqua: true, lettura: true});
  const n = HB.filter(h => done[h[0]]).length, score = 40 + n * 8;
  return (
    <VStack gap={6} paddingBlockEnd={10}>
      <HStack gap={3} hAlign="between" vAlign="center">
        <VStack gap={1}>
          <Text type="supporting" color="secondary">{day}</Text>
          <Heading level={1}>Giorno di riposo</Heading>
          <Text color="secondary">Cammina, dormi bene, segui i pasti</Text>
        </VStack>
        <Zeno mood={score >= 70 ? "proud" : "happy"} pose={score >= 70 ? "cheer" : "coach"} size={96} label={score >= 70 ? "Zeno festeggia l’obiettivo" : "Zeno, il tuo coach"}/>
      </HStack>

      <HStack gap={5} vAlign="center">
        <ScoreRing value={score} goal={70}/>
        <VStack gap={1}>
          <Text type="large" weight="medium">{score >= 70 ? "Obiettivo raggiunto" : `Mancano ${70 - score} punti`}</Text>
          <Text type="supporting" color="secondary">{score >= 70 ? "La serie continua domani" : "Chiudi le abitudini e segna la cena"}</Text>
        </VStack>
      </HStack>

      <Section variant="muted" padding={4}>
        <VStack gap={3}>
          <Item startContent={<Icon icon={Utensils} color="secondary"/>} label="Cena alle 20:00" description="Petto di pollo, quinoa 60 g, broccoli · circa 500 kcal"/>
          <HStack gap={2}>
            <Button variant="primary" label="L’ho mangiata"/>
            <Button variant="secondary" label="Ho mangiato altro"/>
          </HStack>
        </VStack>
      </Section>

      <VStack gap={2}>
        <HStack hAlign="between" vAlign="center"><Heading level={2}>Abitudini</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{n} su {HB.length}</Text></HStack>
        <List hasDividers density="balanced">
          {HB.map(([k, l, I]) => (
            <Item key={k} startContent={<Icon icon={I} color="secondary"/>} label={l}
              endContent={<CheckboxInput label={l} isLabelHidden value={!!done[k]} onChange={v => setDone(d => ({...d, [k]: v}))}/>}/>
          ))}
        </List>
      </VStack>
    </VStack>
  );
}
