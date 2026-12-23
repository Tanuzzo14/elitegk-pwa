// Percorso: grado e livello con Zeno, poi serie, record e giorni pieni. Calendari e grafici (giorno, settimana,
// mese, anno), traguardi, classifica e obiettivi restano disegnati dal motore per ora.
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {MetadataList, MetadataListItem} from "@astryxdesign/core/MetadataList";
import Zeno from "../ui/Zeno.jsx";
import Host from "../ui/Host.jsx";

export default function Percorso({d}) {
  return (
    <VStack gap={6}>
      <VStack gap={1}><Text type="supporting" color="secondary">Il tuo percorso</Text><Heading level={1}>Progressi</Heading></VStack>
      <HStack gap={4} vAlign="center">
        <Zeno mood={d.streak > 0 ? "happy" : "ok"} pose={d.streak >= 7 ? "cheer" : "coach"} size={96} label="Zeno"/>
        <VStack gap={2}>
          <Text type="supporting" color="secondary">Grado {d.gradeN} di {d.grades}</Text>
          <Heading level={2}>{d.grade}</Heading>
          {d.next ? <><ProgressBar label="Verso il grado successivo" isLabelHidden value={Math.round(d.next.p * 100)}/><Text type="supporting" color="secondary">{d.next.left} giorni pieni per diventare {d.next.n}</Text></> : <Text type="supporting" color="secondary">Grado massimo raggiunto</Text>}
        </VStack>
      </HStack>
      <VStack gap={2}>
        <Text type="supporting" color="secondary" hasTabularNumbers>Livello {d.level} · {d.xp.toLocaleString("it-IT")} XP · questa settimana {d.xpW}</Text>
        <ProgressBar label="Verso il livello successivo" isLabelHidden value={d.xp - d.lvA} max={Math.max(1, d.lvB - d.lvA)}/>
      </VStack>
      <MetadataList columns={3} orientation="vertical"><MetadataListItem label="Serie">{d.streak}</MetadataListItem><MetadataListItem label="Record">{d.best}</MetadataListItem><MetadataListItem label="Giorni pieni">{d.full}</MetadataListItem></MetadataList>
      <Text type="supporting" color="secondary">Un salva-serie a settimana: se un giorno non arrivi a {d.goal} punti, la serie non si spezza. {d.fzOk ? "Questa settimana è ancora disponibile." : "Usato questa settimana."}</Text>
      <Host html={d.host}/>
    </VStack>
  );
}
