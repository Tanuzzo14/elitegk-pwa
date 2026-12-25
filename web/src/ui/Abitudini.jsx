// Abitudini del giorno con spunta: Gino saltella a ogni spunta.
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {List, ListItem} from "@astryxdesign/core/List";
import {CheckboxInput} from "@astryxdesign/core/CheckboxInput";
import PlanIcon from "./PlanIcon.jsx";
import Spot from "./Spot.jsx";
import {act} from "../bff/zf.js";
import {zenoSay} from "./ZenoLive.jsx";
export default function Abitudini({habits, hb, title = "Abitudini"}) {
  return (
    <Spot id="abitudini"><VStack gap={2}>
      <HStack hAlign="between" vAlign="center"><Heading level={2}>{title}</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{hb.done} su {hb.of}</Text></HStack>
      <List hasDividers density="balanced">
        {habits.map((x) => (
          <ListItem key={x.id} startContent={<PlanIcon svg={x.ic}/>} label={x.n}
            endContent={<CheckboxInput label={x.n} isLabelHidden value={x.on} onChange={() => { act("th", x.id); if (!x.on) zenoSay("hop"); }}/>}/>
        ))}
      </List>
      <HStack><Button variant="ghost" label="Modifica abitudini" onClick={() => act("setS", "hb")}/></HStack>
    </VStack></Spot>
  );
}
