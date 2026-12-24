// Messaggi con il professionista: la conversazione e, sotto, il messaggio nuovo con il tipo (domanda, dolore,
// difficoltà, cibo). Stessi endpoint dell'app attuale (notes, note) tramite ZF.chat.
import {useEffect, useState} from "react";
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Text} from "@astryxdesign/core/Text";
import {Button} from "@astryxdesign/core/Button";
import {Section} from "@astryxdesign/core/Section";
import {TextArea} from "@astryxdesign/core/TextArea";
import {Spinner} from "@astryxdesign/core/Spinner";
import {EmptyState} from "@astryxdesign/core/EmptyState";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import Back from "../ui/Back.jsx";
import ZenoLive from "../ui/ZenoLive.jsx";

export default function Chat() {
  const [d, setD] = useState(null), [txt, setTxt] = useState(""), [kind, setKind] = useState("domanda"), [pro, setPro] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const load = () => window.ZF.chat.load().then((r) => { setD(r); if (r.pros.length && !pro) setPro(String(r.pros[0].pro)); });
  useEffect(() => { load(); }, []);
  const send = async () => {
    setBusy(true); setErr("");
    const r = await window.ZF.chat.send(pro, kind, txt);
    setBusy(false);
    if (r.ok) { setTxt(""); window.ZF.toast("Inviato al tuo professionista ✓"); load(); } else setErr(r.e);
  };
  return (
    <VStack gap={6}>
      <Back title="Messaggi" sub="Il tuo team"/>
      {!d ? <Spinner label="Caricamento"/> : !d.pros.length ? (
        <HStack gap={4} vAlign="center"><ZenoLive mood="ok" pose="clip" size={96} label="Zeno"/><Text color="secondary">Quando un professionista ti segue su Gino Fit, qui potrai scrivergli e leggere le sue risposte. Il collegamento parte da un suo invito.</Text></HStack>
      ) : (
        <>
          {d.notes.length ? (
            <VStack gap={2}>
              {d.notes.map((n) => (
                <HStack key={n.id} hAlign={n.me ? "end" : "start"}>
                  <Section variant={n.me ? "muted" : "default"} padding={3} maxWidth="85%">
                    <VStack gap={1}>
                      <Text type="supporting" weight="medium">{n.me ? `Tu · ${n.kind.toLowerCase()} a ${n.name}` : n.name}</Text>
                      <Text>{n.text}</Text>
                      <Text type="supporting" color="secondary">{n.ago}</Text>
                    </VStack>
                  </Section>
                </HStack>
              ))}
            </VStack>
          ) : <EmptyState title="Ancora nessun messaggio" description="Scrivi una domanda, un dolore, una difficoltà o un dubbio sul cibo: arriva al tuo professionista." isCompact/>}
          <VStack gap={3}>
            {d.pros.length > 1 ? (
              <SegmentedControl size="lg" label="A chi" value={pro} onChange={setPro}>{d.pros.map((p) => <SegmentedControlItem key={p.pro} value={String(p.pro)} label={p.name}/>)}</SegmentedControl>
            ) : null}
            <SegmentedControl size="lg" label="Di cosa si tratta" layout="fill" value={kind} onChange={setKind}>{d.kinds.map((k) => <SegmentedControlItem key={k.k} value={k.k} label={k.l}/>)}</SegmentedControl>
            <TextArea label="Messaggio" value={txt} onChange={setTxt} rows={4} maxLength={500} placeholder="es. fastidio al ginocchio sullo squat bulgaro, oppure: posso sostituire lo yogurt?" status={err ? "error" : undefined} message={err || undefined}/>
            <HStack><Button variant="primary" label="Invia" isLoading={busy} isDisabled={!txt.trim()} onClick={send}/></HStack>
          </VStack>
        </>
      )}
    </VStack>
  );
}
