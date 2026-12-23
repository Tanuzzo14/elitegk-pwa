// Spesa: avanzamento della settimana in alto, poi la lista per reparto con spunta.
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {List} from "@astryxdesign/core/List";
import {Item} from "@astryxdesign/core/Item";
import {CheckboxInput} from "@astryxdesign/core/CheckboxInput";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import Zeno from "../ui/Zeno.jsx";
import DayStrip from "../ui/DayStrip.jsx";
import {act, setv} from "../bff/zf.js";

export default function Spesa({d}) {
  if (d.empty) return (
    <VStack gap={6}><Heading level={1}>Spesa</Heading>
      <HStack gap={4} vAlign="center"><Zeno mood="ok" pose="clip" size={100} label="Zeno"/><Text color="secondary">La lista della spesa si genera dal piano alimentare. Quando il tuo piano ne avrà uno, comparirà qui con le quantità della settimana.</Text></HStack>
    </VStack>);
  return (
    <VStack gap={6}>
      <VStack gap={1}><Text type="supporting" color="secondary">Ciclo dal {d.from}</Text><Heading level={1}>Spesa</Heading></VStack>
      <VStack gap={2}>
        <Text weight="medium">{d.done ? "Spesa della settimana fatta" : `Giorno della spesa: ${d.day}`}</Text>
        <ProgressBar label="Spesa" value={d.c} max={d.of || 1} hasValueLabel formatValueLabel={(v, m) => `${v} su ${m}`} variant={d.done ? "success" : "accent"}/>
        {!d.done ? <HStack><Button variant="primary" label="Segna tutta la spesa come fatta" onClick={() => act("spAll")}/></HStack> : null}
      </VStack>
      <SegmentedControl label="Cosa mostrare" value={d.mode} onChange={(v) => setv("sm", v)}>
        <SegmentedControlItem value="w" label="Tutta la settimana"/>
        <SegmentedControlItem value="d" label={`Solo ${d.sel}`}/>
      </SegmentedControl>
      {d.mode === "d" ? <DayStrip days={d.days}/> : null}
      {d.cats.map((c) => (
        <VStack key={c.cat} gap={2}>
          <Heading level={3}>{c.cat}</Heading>
          <List hasDividers density="compact">
            {c.items.map((x) => (
              <Item key={x.n} label={x.n} description={x.pk || undefined}
                startContent={<CheckboxInput label={x.n} isLabelHidden value={x.on} onChange={() => act("tsp", x.n)}/>}
                endContent={<Text type="supporting" color="secondary" hasTabularNumbers>{x.q}</Text>}/>
            ))}
          </List>
        </VStack>
      ))}
      {d.tips ? <VStack gap={1}><Heading level={3}>Per risparmiare</Heading><Text color="secondary">{d.tips}</Text></VStack> : null}
      <HStack><Button variant="ghost" label="Azzera le spunte di questo ciclo" onClick={() => act("spReset")}/></HStack>
    </VStack>
  );
}
