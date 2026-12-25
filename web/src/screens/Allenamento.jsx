// Allenamento: la seduta del giorno in alto con un solo pulsante grande (modalità un esercizio alla volta),
// poi gli esercizi con spunta, serie e carico. Settimana, RPE e blocchi rari restano sotto.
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
import {ToggleButton} from "@astryxdesign/core/ToggleButton";
import {NumberInput} from "@astryxdesign/core/NumberInput";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {Badge} from "@astryxdesign/core/Badge";
import {Icon} from "@astryxdesign/core/Icon";
import {Info, Settings} from "lucide-react";
import ZenoLive from "../ui/ZenoLive.jsx";
import {mascotEvent} from "../mascot";
import Host from "../ui/Host.jsx";
import DayStrip from "../ui/DayStrip.jsx";
import {act} from "../bff/zf.js";

export default function Allenamento({d}) {
  const n = d.list.length;
  return (
    <VStack gap={6}>
      <HStack gap={3} hAlign="between" vAlign="start">
        <VStack gap={1}><Text type="supporting" color="secondary">{d.eyebrow}</Text><Heading level={1}>Allenamento</Heading></VStack>
        <IconButton label="Il mio piano" icon={<Icon icon={Settings}/>} variant="ghost" onClick={() => act("setS", "pl")}/>
      </HStack>
      <DayStrip days={d.days}/>
      {d.prog ? <Section variant="muted" padding={3}><Text type="supporting"><Text weight="medium" as="span">Questa settimana:</Text> {d.prog.t} · {d.prog.n}</Text></Section> : null}

      <VStack gap={3}>
        <HStack gap={2} vAlign="center"><Badge label={d.kind.n || "Seduta"}/>{d.time ? <Button variant="ghost" label={`${d.time}${d.timeChanged ? " · cambiato" : ""}`} onClick={() => act("ttoS", d.ds)}/> : null}</HStack>
        <HStack gap={4} vAlign="center">
          {n ? <ZenoLive mood={d.done === n ? "proud" : "happy"} pose={d.done === n ? "flex" : "lift"} size={84} label="Zeno: toccalo"/> : null}
          <VStack gap={1}><Heading level={2}>{d.day} · {d.name}</Heading>{d.desc ? <Text color="secondary">{d.desc}</Text> : null}</VStack>
        </HStack>
        {d.alts ? <HStack gap={2} wrap="wrap">{d.alts.map((a) => <ToggleButton key={a.id} label={a.n} isPressed={a.on} onPressedChange={() => act("setAlt", d.ds, a.id)}/>)}</HStack> : null}
        {n ? <ProgressBar label="Esercizi fatti" value={d.done} max={n} hasValueLabel formatValueLabel={(v, m) => `${v} su ${m}`}/> : null}
        {n && d.past ? <Button variant="primary" size="lg" label={d.done === n ? "Completato · rivedi" : d.done || d.started ? "Riprendi un esercizio alla volta" : "Inizia · un esercizio alla volta"} onClick={() => act("fstart", d.ds)}/> : null}
        {n && !d.past ? <Text type="supporting" color="secondary">In programma alle {d.time}.</Text> : null}
        {d.host.extra ? <HStack><Button variant="ghost" label={d.host.extra.on ? `Togli la ${d.host.extra.w} extra` : d.host.extra.can ? `Ho una ${d.host.extra.w} in più` : ""} onClick={() => act("evX", d.ds, d.host.extra.on ? 0 : 1)}/></HStack> : null}
      </VStack>

      <Host html={d.host.sem}/>
      <Host html={d.host.rpe}/>

      {d.host.cb.map((b) => (
        <Item key={b.bk} label={b.h} description={b.c} endContent={<ToggleButton label={b.on ? "Oggi sì" : "Oggi serve?"} isPressed={b.on} onPressedChange={() => act("bcT", d.ds, b.bk)}/>}/>
      ))}

      {!n ? (
        <HStack gap={4} vAlign="center"><ZenoLive mood="sleepy" pose="rest" size={110} label="Zeno riposa"/><Text color="secondary">{d.desc || "Giorno di recupero."}</Text></HStack>
      ) : (
        <VStack gap={2}>
          {d.list.map((e) => (
            <VStack key={e.id} gap={2}>
              {e.h ? <Text type="supporting" color="secondary" weight="medium">{e.h}</Text> : null}
              <Item label={(e.ss ? e.ss + " · " : "") + e.n} description={[e.d, e.rec ? "recupero " + e.rec : "", e.no].filter(Boolean).join(" · ")}
                startContent={<CheckboxInput label={`Fatto: ${e.n}`} isLabelHidden value={e.on} onChange={() => { act("te", d.ds, e.id); if (!e.on) mascotEvent(d.done + 1 === n ? "workoutDone" : "exerciseDone"); }}/>}
                endContent={<IconButton label="Come si esegue" variant="ghost" icon={<Icon icon={Info}/>} onClick={() => act("inf", e.id)}/>}/>
              {e.alts ? <HStack gap={2} wrap="wrap">{e.alts.map((a) => <ToggleButton key={a.id} label={a.n} isPressed={a.id === e.id} onPressedChange={() => act("eaS", d.ds, e.base, a.id)}/>)}</HStack> : null}
              {e.sets.length || e.ld ? (
                <HStack gap={2} vAlign="center" wrap="wrap">
                  {e.sets.map((on, i) => <ToggleButton key={i} label={`Serie ${i + 1}`} isPressed={on} onPressedChange={() => { act("ss", d.ds, e.id, i, e.sets.length); if (!on) mascotEvent("setDone"); }}/>)}
                  {e.ld ? <NumberInput label={`Carico ${e.n} in kg`} isLabelHidden width={120} step={0.5} placeholder={e.prev != null ? `ultimo ${e.prev}` : "kg"} value={e.cur ?? null} onChange={(v) => act("sLoad", d.ds, e.id, v == null ? "" : String(v))}/> : null}
                </HStack>
              ) : null}
            </VStack>
          ))}
          {d.post ? <Item label={d.post.n} description={`${d.post.t} · circa ${d.post.k} kcal`} startContent={<CheckboxInput label={d.post.n} isLabelHidden value={d.post.on} onChange={() => act("tm", d.ds, d.post.id)}/>}/> : null}
        </VStack>
      )}
      {d.note ? <Section variant="muted" padding={3}><Text>{d.note}</Text></Section> : null}
      <Host html={d.host.wk}/>
      <Host html={d.host.info}/>
    </VStack>
  );
}
