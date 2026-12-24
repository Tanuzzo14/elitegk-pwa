import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import {StrictMode, useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import {Theme} from "@astryxdesign/core/theme";
import {themes, defaultThemeSlug} from "./astryx-themes";
import App from "./App.jsx";
if (window.ZFH) window.ZFH.draw(1);

// ?tema=… serve solo per confrontare i temi in anteprima
const q = new URLSearchParams(location.search).get("tema");
const theme = themes[q] || themes[defaultThemeSlug];
// v2: scuro «HUD» come scelta predefinita; chiaro solo se l'utente l'ha scelto (impostazioni dell'app, tramite theme() del BFF) o con ?modo=chiaro
const qm = new URLSearchParams(location.search).get("modo");
function Root() {
  const first = qm === "light" || qm === "chiaro" ? "light" : qm === "dark" ? "dark" : document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const [mode, setMode] = useState(first);
  useEffect(() => { const f = (e) => { if (!qm) setMode(e.detail); }; window.addEventListener("zf-theme", f); try { window.theme(); } catch (e) { /* motore non pronto */ } return () => window.removeEventListener("zf-theme", f); }, []);
  useEffect(() => { const h = document.documentElement; h.dataset.theme = mode; h.style.colorScheme = mode; h.style.backgroundColor = mode === "dark" ? "#060a13" : ""; }, [mode]);
  return <Theme theme={theme} mode={mode}><App/></Theme>;
}
createRoot(document.getElementById("root")).render(<StrictMode><Root/></StrictMode>);
