import {useState} from "react";
import {AppShell} from "@astryxdesign/core/AppShell";
import BottomTabs from "./ui/BottomTabs.jsx";
import Oggi from "./screens/Oggi.jsx";

const GN = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"], MN = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const d = new Date(), day = `${GN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}`;

export default function App() {
  const [tab, setTab] = useState("oggi");
  return (
    <AppShell height="auto" contentPadding={4} mobileNav={false}>
      <Oggi day={day}/>
      <BottomTabs value={tab} onChange={setTab}/>
    </AppShell>
  );
}
