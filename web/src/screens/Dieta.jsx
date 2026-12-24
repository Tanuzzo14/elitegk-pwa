// Dieta: calorie del giorno, poi i pasti in ordine d'orario con il pasto di adesso in evidenza.
// Ogni pasto: segna fatto, varianti e swap, «ho mangiato altro». Macro, integratori, nutrienti e peso sotto.
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {IconButton} from "@astryxdesign/core/IconButton";
import {Section} from "@astryxdesign/core/Section";
import {List} from "@astryxdesign/core/List";
import {Item} from "@astryxdesign/core/Item";
import {CheckboxInput} from "@astryxdesign/core/CheckboxInput";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {Badge} from "@astryxdesign/core/Badge";
import {Icon} from "@astryxdesign/core/Icon";
import {X, PencilLine, Search, Scale} from "lucide-react";
import ZenoLive from "../ui/ZenoLive.jsx";
import Micro from "../ui/Micro.jsx";
import Spot from "../ui/Spot.jsx";
import {vm} from "../bff/zf.js";
import Host from "../ui/Host.jsx";
import PlanIcon from "../ui/PlanIcon.jsx";
import DayStrip from "../ui/DayStrip.jsx";
import {act} from "../bff/zf.js";
const fmt = (n) => Math.round(n || 0).toLocaleString("it-IT");
const n1 = (n) => (Math.round(n * 10) / 10).toLocaleString("it-IT");

function Extra({ds, x}) {
  return <Item label={x.n} description={`${fmt(x.k)} kcal${x.r ? " · al posto del pasto" : ""}`} endContent={<IconButton size="sm" variant="ghost" label={`Togli ${x.n}`} icon={<Icon icon={X}/>} onClick={() => act("xDel", ds, x.i)}/>}/>;
}

export default function Dieta({d}) {
  const over = d.kt && d.kc / d.kt > 1.1;
  return (
    <VStack gap={6}>
      <VStack gap={1}><Text type="supporting" color="secondary">{d.eyebrow}</Text><Heading level={1}>Alimentazione</Heading></VStack>
      <DayStrip days={d.days}/>

      <VStack gap={2}>
        <HStack hAlign="between" vAlign="center"><Heading level={2}>Calorie del giorno</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{fmt(d.kc)}{d.hasMeals ? ` su ${fmt(d.kt)}` : ""} kcal</Text></HStack>
        {d.hasMeals ? <ProgressBar label="Calorie del giorno" isLabelHidden value={Math.min(d.kc, d.kt || 1)} max={d.kt || 1} variant={over ? "warning" : "accent"}/> : null}
        <HStack gap={2} wrap="wrap">
          <Spot id="scrivi"><Button variant="primary" icon={<Icon icon={PencilLine}/>} label="Scrivi cosa hai mangiato" onClick={() => act("aiS", d.ds)}/></Spot>
          <Button icon={<Icon icon={Search}/>} label="Cerca nell’elenco" onClick={() => act("xS", d.ds)}/>
        </HStack>
      </VStack>

      {!d.hasMeals ? (
        <HStack gap={4} vAlign="center"><ZenoLive mood="ok" pose="clip" size={100} label="Zeno"/><Text color="secondary">Nel tuo piano non c’è ancora un piano alimentare. Puoi comunque annotare cosa mangi e le calorie.</Text></HStack>
      ) : null}

      <Host html={d.host.mac}/>

      {d.meals.length ? (
        <List hasDividers density="spacious">
          {d.meals.map((m) => (
            <Item key={m.id} isSelected={m.now} startContent={<PlanIcon svg={m.ic}/>}
              label={<HStack gap={2} vAlign="center" wrap="wrap"><Text weight="medium">{m.n}</Text><Text type="supporting" color="secondary" hasTabularNumbers>{m.at}{m.rel === "pre" ? " · prima dell’allenamento" : m.rel === "post" ? " · dopo l’allenamento" : ""}</Text>{m.now ? <Badge variant="orange" label="Adesso"/> : null}</HStack>}
              description={
                <VStack gap={2}>
                  {m.vn ? <Text type="supporting" weight="medium">{m.vn}</Text> : null}
                  <Text color={m.repl ? "secondary" : "primary"} hasStrikethrough={m.repl}>{m.t}</Text>
                  <Text type="supporting" color="secondary" hasTabularNumbers>circa {m.k} kcal{m.mac ? ` · P ${m.mac.p || 0} · C ${m.mac.c || 0} · G ${m.mac.f || 0}` : ""}</Text>
                  {m.extra.map((x) => <Extra key={x.i} ds={d.ds} x={x}/>)}
                  <HStack gap={2} wrap="wrap">
                    {m.canSwap ? <Button size="sm" label={m.nalt ? "Varianti" : "Sostituisci"} onClick={() => act("mvS", d.ds, m.id)}/> : null}
                    <Button size="sm" variant="ghost" label="Ho mangiato altro" onClick={() => act("aiS", d.ds, m.id)}/>
                  </HStack>
                </VStack>
              }
              endContent={<CheckboxInput label={`Fatto: ${m.n}`} isLabelHidden value={m.on} onChange={() => act("tm", d.ds, m.id)}/>}/>
          ))}
        </List>
      ) : null}

      {d.extras.length ? (
        <VStack gap={2}><Heading level={3}>Fuori piano</Heading><List hasDividers density="compact">{d.extras.map((x) => <Extra key={x.i} ds={d.ds} x={x}/>)}</List></VStack>
      ) : null}

      <Host html={d.host.sup}/>
      <Spot id="micro"><Micro nu={vm.nu()}/></Spot>

      <VStack gap={2}>
        <HStack hAlign="between" vAlign="center"><Heading level={2}>Peso</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{d.weight ? `${n1(d.weight.kg)} kg${d.weight.avg != null ? ` · media 7 giorni ${n1(d.weight.avg)}` : ""}` : "nessun dato"}</Text></HStack>
        <Host html={d.host.wt}/>
        <HStack><Button icon={<Icon icon={Scale}/>} label="Registra il peso" onClick={() => act("wtS")}/></HStack>
      </VStack>
      <Host html={d.host.kcal}/>
    </VStack>
  );
}
