import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import {StrictMode, useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import {Theme} from "@astryxdesign/core/theme";
import {themes, defaultThemeSlug} from "./astryx-themes";
import App from "./App.jsx";
import Guasto from "./ui/Guasto.jsx";
if (window.ZFH) window.ZFH.draw(1);

// ?tema=… serve solo per confrontare i temi in anteprima
const q = new URLSearchParams(location.search).get("tema");
const theme = themes[q] || themes[defaultThemeSlug];
// v2: scuro come scelta predefinita; chiaro solo se l'utente l'ha scelto (impostazioni dell'app, tramite theme() del BFF) o con ?modo=chiaro
const qm = new URLSearchParams(location.search).get("modo");
function Root() {
  const first = qm === "light" || qm === "chiaro" ? "light" : qm === "dark" ? "dark" : document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const [mode, setMode] = useState(first);
  useEffect(() => { const f = (e) => { if (!qm) setMode(e.detail); }; window.addEventListener("zf-theme", f); try { window.theme(); } catch (e) { /* motore non pronto */ } return () => window.removeEventListener("zf-theme", f); }, []);
  useEffect(() => { const h = document.documentElement; h.dataset.theme = mode; h.style.colorScheme = mode; h.style.backgroundColor = mode === "dark" ? "#0b0d14" : "";
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = mode === "dark" ? "#0b0d14" : "#f5f7fa"; }, [mode]);
  return <Theme theme={theme} mode={mode}><Guasto><App/></Guasto></Theme>;
}
// banco di prova della mascotte: solo in sviluppo (npm run dev, poi ?mascot=lab); nella build non entra
if (import.meta.env.DEV && new URLSearchParams(location.search).get("mascot") === "lab") {
  import("./mascot/Playground").then(({default: P}) => createRoot(document.getElementById("root")).render(<StrictMode><P/></StrictMode>));
} else createRoot(document.getElementById("root")).render(<StrictMode><Root/></StrictMode>);
