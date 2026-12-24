// Striscia dei 7 giorni (lun-dom) per scegliere il giorno da guardare: SegmentedControl di Astryx.
import {SegmentedControl, SegmentedControlItem} from "@astryxdesign/core/SegmentedControl";
import {setv} from "../bff/zf.js";
export default function DayStrip({days}) {
  const on = days.find((x) => x.on);
  return (
    <SegmentedControl size="lg" label="Giorno" layout="fill" value={String(on ? on.wd : "")} onChange={(v) => setv("sel", +v)}>
      {days.map((x) => <SegmentedControlItem key={x.wd} value={String(x.wd)} label={String(x.n)}/>)}
    </SegmentedControl>
  );
}
