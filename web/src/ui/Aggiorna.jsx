// Avviso «Nuova versione disponibile» (vedi src/pwa/pwa.js). Sta sopra la barra in basso sul telefono e in basso a
// sinistra accanto alla barra laterale da 1024 px. «Più tardi» lo chiude: la versione nuova parte alla prossima apertura.
import {useState} from "react";
import * as stylex from "@stylexjs/stylex";
import {Banner} from "@astryxdesign/core/Banner";
import {Button} from "@astryxdesign/core/Button";
import {useUpdate} from "../pwa/pwa.js";
const D = "@media (min-width: 1024px)";
const s = stylex.create({
  box: {position: "fixed", zIndex: 150, left: {default: 12, [D]: 272}, right: {default: 12, [D]: "auto"}, width: {default: "auto", [D]: 420},
    bottom: {default: "calc(84px + env(safe-area-inset-bottom))", [D]: 24}},
});
export default function Aggiorna() {
  const [w, apply] = useUpdate();
  const [hide, setHide] = useState(false);
  if (!w || hide) return null;
  return (
    <div {...stylex.props(s.box)} role="status" data-testid="aggiorna">
      <Banner status="info" elevation="med" title="Nuova versione disponibile" description="Si ricarica una volta, quello che hai segnato resta."
        isDismissable dismissLabel="Più tardi" onDismiss={() => setHide(true)}
        endContent={<Button variant="primary" label="Aggiorna" onClick={apply}/>}/>
    </div>
  );
}
