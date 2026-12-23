import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {Theme} from "@astryxdesign/core/theme";
import {themes, defaultThemeSlug} from "./astryx-themes";
import App from "./App.jsx";

// ?tema=… serve solo per confrontare i temi in anteprima
const q = new URLSearchParams(location.search).get("tema");
const theme = themes[q] || themes[defaultThemeSlug];
createRoot(document.getElementById("root")).render(
  <StrictMode><Theme theme={theme} mode={new URLSearchParams(location.search).get("modo") || "system"}><App/></Theme></StrictMode>
);
