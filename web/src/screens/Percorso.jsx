// Percorso: grado e livello con Zeno, poi serie, record e giorni pieni. Calendari e grafici (giorno, settimana,
// mese, anno), traguardi, classifica e obiettivi restano disegnati dal motore per ora.
import {VStack} from "@astryxdesign/core/VStack";
import {HStack} from "@astryxdesign/core/HStack";
import {Heading} from "@astryxdesign/core/Heading";
import {Text} from "@astryxdesign/core/Text";
import {ProgressBar} from "@astryxdesign/core/ProgressBar";
import {MetadataList, MetadataListItem} from "@astryxdesign/core/MetadataList";
import ZenoLive from "../ui/ZenoLive.jsx";
import {useEffect, useState} from "react";
import {Switch} from "@astryxdesign/core/Switch";
import {animOff, setAnim} from "../ui/motion.js";
import {mascotEvent} from "../mascot";
import {List} from "@astryxdesign/core/List";
import {Item} from "@astryxdesign/core/Item";
import {Icon} from "@astryxdesign/core/Icon";
import {ShoppingCart, MessageCircle, ChevronRight, Download, ShieldCheck, Sparkles} from "lucide-react";
import {useInstall} from "../pwa/pwa.js";
import Spot from "../ui/Spot.jsx";
import {act} from "../bff/zf.js";
import Host from "../ui/Host.jsx";

export default function Percorso({d}) {
  const ins = useInstall();
  // record e livello: la mascotte festeggia la prima volta che li vede (memoria solo su questo telefono)
  useEffect(() => {
    const get = (k) => { try { return Number(localStorage.getItem(k) || 0); } catch (e) { return 0; } };
    const set = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* niente */ } };
    const t = setTimeout(() => {
      if (d.level > 1 && get("zfm-lv") && d.level > get("zfm-lv")) mascotEvent("levelUp");
      else if (d.best > 1 && get("zfm-best") && d.best > get("zfm-best")) mascotEvent("pr");
      else if (d.streak > 0 && d.streak === d.best) mascotEvent("streak");
      set("zfm-lv", d.level); set("zfm-best", d.best);
    }, 400);
    return () => clearTimeout(t);
  }, [d.level, d.best, d.streak]);
  return (
    <VStack gap={6}>
      <VStack gap={1}><Text type="supporting" color="secondary">Il tuo percorso</Text><Heading level={1}>Progressi</Heading></VStack>
      <HStack gap={4} vAlign="center">
        <ZenoLive mood={d.streak > 0 ? "happy" : "ok"} pose={d.streak >= 7 ? "cheer" : "coach"} size={104} label="Zeno"/>
        <VStack gap={2}>
          <Text type="supporting" color="secondary">Grado {d.gradeN} di {d.grades}</Text>
          <Heading level={2}>{d.grade}</Heading>
          {d.next ? <><ProgressBar label="Verso il grado successivo" isLabelHidden value={Math.round(d.next.p * 100)}/><Text type="supporting" color="secondary">{d.next.left} giorni pieni per diventare {d.next.n}</Text></> : <Text type="supporting" color="secondary">Grado massimo raggiunto</Text>}
        </VStack>
      </HStack>
      <VStack gap={2}>
        <HStack hAlign="between"><Text type="supporting" weight="medium" hasTabularNumbers>Livello {d.level}</Text><Text type="supporting" color="secondary" hasTabularNumbers>{d.xp.toLocaleString("it-IT")} XP, {d.xpW} questa settimana</Text></HStack>
        <ProgressBar label="Verso il livello successivo" isLabelHidden value={d.xp - d.lvA} max={Math.max(1, d.lvB - d.lvA)}/>
      </VStack>
      <MetadataList columns={3} orientation="vertical"><MetadataListItem label="Serie">{d.streak}</MetadataListItem><MetadataListItem label="Record">{d.best}</MetadataListItem><MetadataListItem label="Giorni pieni">{d.full}</MetadataListItem></MetadataList>
      <Text type="supporting" color="secondary">Un salva-serie a settimana: se un giorno non arrivi a {d.goal} punti, la serie non si spezza. {d.fzOk ? "Questa settimana è ancora disponibile." : "Usato questa settimana."}</Text>
      <Spot id="percorso-link">
        <List hasDividers density="spacious">
          <Item startContent={<Icon icon={ShoppingCart}/>} label="Spesa della settimana" description="Cosa serve per i pasti del piano, per reparto" endContent={<Icon icon={ChevronRight} color="secondary"/>} onClick={() => act("go", "p")}/>
          <Item startContent={<Icon icon={MessageCircle}/>} label="Messaggi" description="Scrivi al tuo professionista e leggi le risposte" endContent={<Icon icon={ChevronRight} color="secondary"/>} onClick={() => act("go", "c")}/>
          <Item startContent={<Icon icon={ShieldCheck}/>} label="Privacy e dati" description="Informativa, termini, copia o eliminazione dei tuoi dati" endContent={<Icon icon={ChevronRight} color="secondary"/>} onClick={() => act("privacyS")}/>
          <Item startContent={<Icon icon={Sparkles}/>} label="Animazioni" description="Movimenti dell'interfaccia e della mascotte" endContent={<AnimSw/>}/>
          {ins.kind ? <Item startContent={<Icon icon={Download}/>} label="Installa Gino Fit" description="Si apre come un'app, anche senza rete" endContent={<Icon icon={ChevronRight} color="secondary"/>} onClick={() => ins.kind === "prompt" ? ins.run() : act("iosInstall")}/> : null}
        </List>
      </Spot>
      <Host html={d.host}/>
    </VStack>
  );
}

// interruttore «Animazioni» (direzione B): spegne GSAP e la mascotte; «riduci movimento» del sistema le spegne comunque
function AnimSw() {
  const [on, setOn] = useState(!animOff());
  return <Switch label="Animazioni" isLabelHidden value={on} onChange={(v) => { setOn(v); setAnim(v); }}/>;
}
