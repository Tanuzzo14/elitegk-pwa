// Zeno come componente: il disegno è una stringa SVG fissa generata da noi (nessun testo dell'utente dentro).
// Astryx non ha un componente per le illustrazioni del marchio, quindi qui serve un elemento nostro.
import {zeno} from "./zenoSvg.js";
export default function Zeno({mood = "ok", size = 80, pose, label = "Zeno"}) {
  return <span role="img" aria-label={label} style={{display: "inline-block", lineHeight: 0, flexShrink: 0}} dangerouslySetInnerHTML={{__html: zeno(mood, size, pose)}}/>;
}
