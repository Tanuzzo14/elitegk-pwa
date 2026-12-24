// Micronutrienti di quello che hai mangiato (oggi o media degli ultimi 7 giorni), con i riferimenti EFSA dell'app.
// Le stesse cifre le vede il nutrizionista nella tua scheda. Barre neutre quando una parte del giorno non ha i dati.
import {useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {List} from "@astryxdesign/core/List";
import {Item} from "@astryxdesign/core/Item";
import {Collapsible} from "@astryxdesign/core/Collapsible";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
const f1 = (n) => (Math.round(n * 10) / 10).toLocaleString("it-IT");
function Row({x, part}) {
  if (x.ty === "v") return <Item label={x.n} description={x.no || undefined} endContent={<Text hasTabularNumbers>{f1(x.v)} {x.u}</Text>}/>;
  const pc = x.pc || 0, over = x.ty === "max" && pc > 1;
  return (
    <Item label={x.n} description={<VStack gap={1}><ProgressBar label={x.n} isLabelHidden value={Math.min(100, pc * 100)} variant={over ? "warning" : part ? "neutral" : pc >= 1 ? "success" : "accent"}/><Text type="supporting" color="secondary">{x.ty === "max" ? "limite" : "obiettivo"} {f1(x.ref)} {x.u}{x.no ? ` · ${x.no}` : ""}</Text></VStack>}
      endContent={<Text hasTabularNumbers weight="medium">{f1(x.v)} {x.u}</Text>}/>
  );
}
export default function Micro({nu}) {
  const [w, setW] = useState("d");
  const D = w === "d" ? nu.day : nu.week, part = w === "d" ? nu.day.m > 0 || nu.day.pl > 0 : false, empty = w === "d" ? !nu.day.n : !nu.week.d;
  return (
    <VStack gap={3}>
      <VStack gap={1}><Heading level={2}>Micronutrienti</Heading><Text type="supporting" color="secondary">Da quello che hai scritto o cercato e dai pasti del piano che hanno la stima, calcolata dall’IA. Riferimenti EFSA per adulti.</Text></VStack>
      <HStack gap={2} wrap="wrap">
        <SegmentedControl size="lg" label="Periodo" value={w} onChange={setW}><SegmentedControlItem value="d" label="Oggi"/><SegmentedControlItem value="w" label="Ultimi 7 giorni"/></SegmentedControl>
        <SegmentedControl size="lg" label="Riferimenti" value={nu.sx} onChange={(v) => window.ZF.setSx(v)}><SegmentedControlItem value="m" label="Uomo"/><SegmentedControlItem value="f" label="Donna"/></SegmentedControl>
      </HStack>
      {empty ? <Text color="secondary">Ancora nessun dato: usa «Scrivi cosa hai mangiato» e qui compaiono vitamine, minerali e il resto.</Text> : (
        <>
          {part ? <Text type="supporting" color="secondary">Totale parziale: {nu.day.pl ? `${nu.day.pl} pasti del piano` : ""}{nu.day.pl && nu.day.m ? " e " : ""}{nu.day.m ? `${nu.day.m} voci senza dati` : ""} non sono contati.</Text> : null}
          {D.rows.map((s, i) => (
            <Collapsible key={s.sec} defaultIsOpen={i === 0} trigger={<Text weight="medium">{s.sec}</Text>}>
              <List hasDividers density="compact">{s.items.map((x) => <Row key={x.k} x={x} part={part}/>)}</List>
            </Collapsible>
          ))}
          {w === "d" && nu.idx.length ? (
            <Collapsible trigger={<Text weight="medium">Indici del giorno</Text>}>
              <List hasDividers density="compact">{nu.idx.map((x) => <Item key={x.n} label={x.n} description={x.no} endContent={<Text hasTabularNumbers>{x.v}</Text>}/>)}</List>
            </Collapsible>
          ) : null}
        </>
      )}
    </VStack>
  );
}
