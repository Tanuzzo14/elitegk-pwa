// Sonno di stanotte: orari e qualità in una riga, salvati con gli stessi campi di sempre (ZF.sleep → st.log[oggi].sl).
// Nei piani con il semaforo c'è anche il check-in completo (indolenzimento, dolore) del motore.
import {useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {TimeInput} from "@astryxdesign/core/TimeInput";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import {act} from "../bff/zf.js";
import {zenoSay} from "./ZenoLive.jsx";
const Q = ["pessima", "scarsa", "così così", "buona", "ottima"];
const QL = ["1", "2", "3", "4", "5"];
const n1 = (n) => (Math.round(n * 10) / 10).toLocaleString("it-IT");
const hrs = (b, w) => { const [a, c] = b.split(":").map(Number), [d, e] = w.split(":").map(Number); let m = d * 60 + e - (a * 60 + c); if (m <= 0) m += 1440; return Math.round(m / 6) / 10; };
export default function Sonno({s}) {
  const [edit, setEdit] = useState(!s.done);
  const [b, setB] = useState(s.b), [w, setW] = useState(s.w), [q, setQ] = useState(s.q ? String(s.q) : "");
  const h = /^\d\d:\d\d/.test(b) && /^\d\d:\d\d/.test(w) ? hrs(b.slice(0, 5), w.slice(0, 5)) : 0;
  if (!edit) return (
    <VStack gap={2}>
      <HStack hAlign="between" vAlign="center"><Heading level={2}>Sonno</Heading><Button size="sm" variant="ghost" label="Modifica" onClick={() => setEdit(true)}/></HStack>
      <Text type="large" weight="medium" hasTabularNumbers>{n1(s.h)} ore{s.q ? ` · ${Q[s.q - 1]}` : ""}</Text>
      <Text type="supporting" color="secondary">{s.h >= 7 ? "Sopra le 7 ore consigliate per gli adulti." : "Sotto le 7 ore consigliate per gli adulti: stasera prova ad andare a letto un po’ prima."}</Text>
      {s.sem ? <HStack><Button size="sm" label="Check-in completo del mattino" onClick={() => act("sleepS")}/></HStack> : null}
    </VStack>);
  return (
    <VStack gap={3}>
      <Heading level={2}>Com’è andata stanotte</Heading>
      <HStack gap={3} wrap="wrap">
        <TimeInput label="A letto alle" hourFormat="24h" placeholder="hh:mm" value={b} onChange={(v) => v && setB(v.slice(0, 5))} width={140}/>
        <TimeInput label="Sveglia alle" hourFormat="24h" placeholder="hh:mm" value={w} onChange={(v) => v && setW(v.slice(0, 5))} width={140}/>
      </HStack>
      {h ? <Text type="supporting" color="secondary" hasTabularNumbers>{n1(h)} ore di sonno</Text> : null}
      <VStack gap={1}>
        <SegmentedControl label="Qualità del sonno, da 1 pessima a 5 ottima" layout="fill" value={q} onChange={setQ}>
          {QL.map((x, i) => <SegmentedControlItem key={i} value={String(i + 1)} label={x}/>)}
        </SegmentedControl>
        <Text type="supporting" color="secondary">{q ? `Qualità: ${Q[+q - 1]}` : "1 pessima · 5 ottima"}</Text>
      </VStack>
      <HStack gap={2} wrap="wrap">
        <Button variant="primary" label="Salva il sonno" isDisabled={!h} onClick={() => { window.ZF.sleep(b.slice(0, 5), w.slice(0, 5), +q || 0); setEdit(false); zenoSay(h >= 7 ? "wave" : "nod"); }}/>
        {s.sem ? <Button label="Check-in completo" onClick={() => act("sleepS")}/> : null}
        {s.done ? <Button variant="ghost" label="Annulla" onClick={() => setEdit(false)}/> : null}
      </HStack>
    </VStack>);
}
