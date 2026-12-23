// Oggi (cliente). Una cosa per volta: Zeno ti dice dove sei, poi «Adesso» (la prossima azione), il punteggio,
// le abitudini e le calorie. Il resto (pensiero, lezione, blocchi del team) sta più in basso o chiuso.
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {IconButton} from "@astryxdesign/core/IconButton";
import {List} from "@astryxdesign/core/List";
import {Item} from "@astryxdesign/core/Item";
import {CheckboxInput} from "@astryxdesign/core/CheckboxInput";
import {Section} from "@astryxdesign/core/Section";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {Collapsible} from "@astryxdesign/core/Collapsible";
import {Icon} from "@astryxdesign/core/Icon";
import {Settings, Flame, Plus} from "lucide-react";
import ScoreRing from "../ui/ScoreRing.jsx";
import Zeno from "../ui/Zeno.jsx";
import Host from "../ui/Host.jsx";
import PlanIcon from "../ui/PlanIcon.jsx";
import {act, run} from "../bff/zf.js";

const fmt = (n) => Math.round(n || 0).toLocaleString("it-IT");
function poseOf(d) {
  if (d.zeno.mood === "sleepy") return "rest";
  if (d.score >= d.goal) return "cheer";
  if (d.kind.k === "rest") return "clip";
  return "coach";
}

export default function Oggi({d}) {
  const h = d.hero;
  return (
    <VStack gap={6}>
      <HStack gap={3} hAlign="between" vAlign="start">
        <VStack gap={1}>
          <Text type="supporting" color="secondary">{d.date}{d.week ? ` · settimana ${d.week.n} di ${d.week.of}` : ""}</Text>
          <Heading level={1}>{d.kind.k === "rest" ? "Giorno di riposo" : d.session}</Heading>
        </VStack>
        <IconButton label="Impostazioni" icon={<Icon icon={Settings}/>} variant="ghost" onClick={() => act("setS")}/>
      </HStack>

      {/* Zeno: la frase cambia con punteggio, ora e serie (stessa logica dell'app attuale) */}
      <HStack gap={3} vAlign="center">
        <Zeno mood={d.zeno.mood} pose={poseOf(d)} size={92} label="Zeno: toccalo"/>
        <Section variant="muted" padding={3}>
          <VStack gap={1}>
            <Text weight="medium">{d.zeno.t}</Text>
            {d.zeno.s ? <Text type="supporting" color="secondary">{d.zeno.s}</Text> : null}
          </VStack>
        </Section>
      </HStack>

      {d.planUpd ? (
        <Section variant="muted" padding={4}>
          <VStack gap={3}>
            <VStack gap={1}><Text weight="medium">{d.planUpd.by} ha aggiornato il tuo piano</Text><Text type="supporting" color="secondary">{d.planUpd.name}{d.planUpd.at ? ` · ${d.planUpd.at}` : ""}</Text></VStack>
            <HStack gap={2}><Button variant="primary" label="Guarda" onClick={() => { window.ZF.act("go", "w"); }}/><Button label="Ok" onClick={() => act("rd")}/></HStack>
          </VStack>
        </Section>
      ) : null}

      {h ? (
        <Section padding={4} variant={h.tone === "hot" ? "default" : "muted"}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary">Adesso · {d.now}</Text>
            <HStack gap={3} vAlign="start">
              <PlanIcon svg={h.ic}/>
              <VStack gap={1}>
                <Heading level={2}>{h.t}</Heading>
                {h.s ? <Text color="secondary">{h.s}</Text> : null}
                {h.k ? <Text type="supporting" color="secondary" hasTabularNumbers>circa {h.k} kcal</Text> : null}
              </VStack>
            </HStack>
            {h.b ? <Button variant="primary" size="lg" label={h.b.replace(/\s*✓$/, "")} onClick={() => run(h.a)}/> : null}
          </VStack>
        </Section>
      ) : null}

      {d.also.length ? (
        <List hasDividers density="compact">
          {d.also.map((x, i) => (
            <Item key={i} label={x.t} description={x.s} onClick={x.a ? () => run(x.a) : undefined}
              endContent={x.b ? <Text type="supporting" color="secondary">{x.b.replace(/\s*✓$/, "")}</Text> : null}/>
          ))}
        </List>
      ) : null}

      <HStack gap={5} vAlign="center">
        <ScoreRing value={d.score} goal={d.goal}/>
        <VStack gap={2}>
          <Text type="large" weight="medium">{d.score >= d.goal ? "Obiettivo raggiunto" : `Mancano ${d.goal - d.score} punti`}</Text>
          <HStack gap={2} vAlign="center"><Icon icon={Flame} color="secondary" size="sm"/><Text type="supporting" color="secondary" hasTabularNumbers>{d.streak} {d.streak === 1 ? "giorno" : "giorni"} di serie · livello {d.level} · {d.grade}</Text></HStack>
          <HStack gap={2}><Button size="sm" variant="ghost" label="Progressi" onClick={() => act("go", "j")}/><Button size="sm" variant="ghost" label="Obiettivo" onClick={() => act("dgSheet")}/></HStack>
        </VStack>
      </HStack>

      <Host html={d.host.sem}/>
      <Host html={d.host.cons}/>
      <Host html={d.host.ap}/>

      <VStack gap={2}>
        <HStack hAlign="between" vAlign="center"><Heading level={2}>Abitudini</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{d.hb.done} su {d.hb.of}</Text></HStack>
        <List hasDividers density="balanced">
          {d.habits.map((x) => (
            <Item key={x.id} startContent={<PlanIcon svg={x.ic}/>} label={x.n}
              endContent={<CheckboxInput label={x.n} isLabelHidden value={x.on} onChange={() => act("th", x.id)}/>}/>
          ))}
          {d.work ? (
            <Item label={`${d.work.n} · ${d.work.done} su ${d.work.of}`} description={`ogni ${d.work.every} minuti dalle ${d.work.from} alle ${d.work.to}`}
              endContent={<Button size="sm" label={d.work.done >= d.work.of ? "Fatti" : "Fatto uno"} isDisabled={d.work.done >= d.work.of} onClick={() => act("mrDone")}/>}/>
          ) : null}
        </List>
        <HStack><Button size="sm" variant="ghost" label="Modifica abitudini" onClick={() => act("setS", "hb")}/></HStack>
      </VStack>

      {d.focus ? (
        <VStack gap={2}>
          <HStack hAlign="between" vAlign="center"><Heading level={2}>{d.focus.n}</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{d.focus.min} su {d.focus.goal} min</Text></HStack>
          <ProgressBar label={d.focus.n} isLabelHidden value={Math.min(d.focus.min, d.focus.goal)} max={d.focus.goal}/>
          {d.focus.running != null
            ? <Button variant="primary" label={`Termina la sessione · ${d.focus.running} min`} onClick={() => act("foStop")}/>
            : <HStack gap={2} wrap="wrap">{d.focus.len.map((m) => <Button key={m} label={`Avvia ${m} min`} onClick={() => act("foStart", m)}/>)}<Button variant="ghost" label="Aggiungi minuti" onClick={() => act("foAdd")}/></HStack>}
        </VStack>
      ) : null}

      {d.hasMeals ? (
        <VStack gap={2}>
          <HStack hAlign="between" vAlign="center"><Heading level={2}>Calorie</Heading><Text type="supporting" color="secondary" hasTabularNumbers>{fmt(d.kc)} su {fmt(d.kt)} kcal</Text></HStack>
          <ProgressBar label="Calorie del giorno" isLabelHidden value={Math.min(d.kc, d.kt || 1)} max={d.kt || 1} variant={d.kt && d.kc / d.kt > 1.1 ? "warning" : "accent"}/>
          <HStack gap={2}><Button icon={<Icon icon={Plus}/>} label="Hai mangiato altro?" onClick={() => act("aiS", d.ds)}/><Button variant="ghost" label="Vai ai pasti" onClick={() => act("go", "m")}/></HStack>
        </VStack>
      ) : null}

      {d.later.length ? (
        <VStack gap={2}>
          <Heading level={2}>Più tardi</Heading>
          <List hasDividers density="compact">
            {d.later.map((x, i) => <Item key={i} startContent={<Text type="supporting" color="secondary" hasTabularNumbers>{x.at}</Text>} label={x.t} description={x.s}/>)}
          </List>
        </VStack>
      ) : null}

      <Host html={d.host.wk}/>
      <Host html={d.host.st}/>
      <Host html={d.host.team}/>
      <Host html={d.host.lg}/>
      <Host html={d.host.fb}/>

      <Collapsible defaultIsOpen={false} trigger={<Text weight="medium">Il pensiero e la lezione di oggi</Text>}>
        <VStack gap={3} paddingBlockStart={2}>
          <VStack gap={1}><Text>«{d.quote.t}»</Text><Text type="supporting" color="secondary">{d.quote.a} · {d.quote.w}</Text></VStack>
          <VStack gap={1}><Text type="supporting" color="secondary">Lezione {d.lesson.i + 1} di {d.lesson.of}</Text><Text weight="medium">{d.lesson.t}</Text><Text color="secondary">{d.lesson.x}</Text></VStack>
          <HStack gap={2}><Button label="Come diventare stoico" onClick={() => act("lesS", d.lesson.i)}/><Button label={d.jd ? "Rivedi l’esame" : "Esame serale"} onClick={() => act("jourS")}/></HStack>
        </VStack>
      </Collapsible>
    </VStack>
  );
}
