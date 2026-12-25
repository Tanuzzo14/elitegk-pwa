// Gino Fit v2 · FE. Legge lo stato dal BFF (ZF.vm) e si ridisegna quando il motore chiama draw().
// Schermate del cliente in React (Astryx); Pannello Pro, primo avvio e vista essenziale ospitati dal motore finché non vengono riscritti.
import {useEffect, useRef} from "react";
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import {VStack} from "@astryxdesign/core/VStack";
import {Scheletro} from "./ui/Stato.jsx";
import BottomTabs from "./ui/BottomTabs.jsx";
import Page, {Shell} from "./ui/Page.jsx";
import Host from "./ui/Host.jsx";
import Home from "./screens/Home.jsx";
import Mente from "./screens/Mente.jsx";
import Chat from "./screens/Chat.jsx";
import Guida from "./ui/Guida.jsx";
import Aggiorna from "./ui/Aggiorna.jsx";
import Allenamento from "./screens/Allenamento.jsx";
import Dieta from "./screens/Dieta.jsx";
import Spesa from "./screens/Spesa.jsx";
import Percorso from "./screens/Percorso.jsx";
import {useZF, vm, act} from "./bff/zf.js";
import {enterPro} from "./ui/motion.js";

function Screen({sh}) {
  if (sh.tab === "x") return sh.desk ? null : <Host page html={vm.legacy("pro")}/>;
  if (!sh.hasPlan) return <Host page html={vm.legacy("welcome")}/>;
  if (sh.tab === "t") return sh.ez ? <Host page html={vm.legacy("easy")}/> : <Home d={vm.today()}/>;
  if (sh.tab === "n") return <Mente d={vm.mind()}/>;
  if (sh.tab === "c") return <Chat/>;
  if (sh.tab === "w") return <Allenamento d={vm.work()}/>;
  if (sh.tab === "m") return <Dieta d={vm.diet()}/>;
  if (sh.tab === "p") return <Spesa d={vm.shop()}/>;
  return <Percorso d={vm.path()}/>;
}

export default function App() {
  const ver = useZF();
  const sh = vm.shell();
  const last = useRef("");
  useEffect(() => {
    if (!sh) return;
    document.documentElement.classList.toggle("zfdesk", !!sh.desk);
    if (last.current !== sh.tab && !sh.keep) window.scrollTo(0, 0);
    last.current = sh.tab;
    window.ZF.after(sh.desk ? "desk" : sh.tab);
    if (sh.desk || sh.tab === "x") requestAnimationFrame(enterPro);
  }, [ver]);
  if (!ver || !sh) return <Page><Scheletro/></Page>;
  // scrivania del Pro su schermo largo: layout del motore a tutta pagina
  if (sh.desk) return <><Host html={sh.dmBar}/><Host page html={vm.legacy("desk")}/><Aggiorna/></>;
  const legacyPage = sh.tab === "x" || !sh.hasPlan || (sh.tab === "t" && sh.ez);
  return (
    <>
      <Host html={sh.dmBar}/>
      {legacyPage ? (
        <Shell>
          {sh.me && sh.me.pro ? <Page bar><ModeSw tab={sh.tab}/></Page> : null}
          <Screen sh={sh}/>
        </Shell>
      ) : (
        <Page wide={sh.tab === "t" || sh.tab === "n"}>
          <VStack gap={5}>
            {sh.me && sh.me.pro && sh.tab === "t" ? <ModeSw tab={sh.tab}/> : null}
            <Screen sh={sh}/>
          </VStack>
        </Page>
      )}
      {sh.hasPlan || sh.tab !== "x" ? <BottomTabs value={sh.tab} onChange={(k) => act("go", k)}/> : null}
      <Aggiorna/>
      <Guida/>
    </>
  );
}
function ModeSw({tab}) {
  return (
    <SegmentedControl size="lg" label="Vista" layout="fill" value={tab === "x" ? "x" : "t"} onChange={(v) => act("go", v)}>
      <SegmentedControlItem value="t" label="Il mio percorso"/>
      <SegmentedControlItem value="x" label="Pannello Pro"/>
    </SegmentedControl>
  );
}
