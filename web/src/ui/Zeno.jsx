// Zeno vive nell'app: cambia espressione e posa con quello che succede (punteggio, ora, giorno di riposo).
// Toccandolo festeggia un attimo. Il disegno è un SVG fisso nostro (ui/zeno2.js).
import {useState} from "react";
import {zeno2} from "./zeno2.js";
export default function Zeno({mood = "ok", pose = "coach", size = 96, label = "Zeno"}) {
  const [cheer, setCheer] = useState(false);
  const m = cheer ? "proud" : mood, p = cheer ? "cheer" : pose;
  return (
    <button type="button" aria-label={label} onClick={() => { setCheer(true); setTimeout(() => setCheer(false), 1400); }}
      style={{appearance: "none", border: 0, background: "none", padding: 0, lineHeight: 0, cursor: "pointer", flexShrink: 0}}
      dangerouslySetInnerHTML={{__html: zeno2(m, size, p)}}/>
  );
}
