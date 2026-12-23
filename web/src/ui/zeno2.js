// Zeno 2: la mascotte ridisegnata sul riferimento dato dall'utente (coniglio arancione, fascia blu annodata,
// pollice in su, cartellina con le spunte). SVG fisso scritto da noi: nessun testo dell'utente entra qui.
// mood: ok | happy | proud | sleepy | worried · pose: coach (pollice + cartellina) | cheer (braccia su) | rest | clip (solo cartellina)
const C = {f: "#E8792F", fd: "#B9561A", fl: "#F6A35F", c: "#FFF1DE", cs: "#EBD3B5", p: "#F4A3A0", pi: "#F7B9B4", n: "#1E3A5F", nd: "#142944", e: "#4A2412", w: "#FFFFFF"};
const ln = `stroke="${C.fd}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;

function eyes(m) {
  if (m === "proud") return `<path d="M70 112q10-11 20 0M110 112q10-11 20 0" stroke="${C.e}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (m === "sleepy") return `<path d="M70 114q10 6 20 0M110 114q10 6 20 0" stroke="${C.e}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const up = m === "worried" ? -2 : 0;
  const one = (x) => `<ellipse cx="${x}" cy="112" rx="11.5" ry="13.5" fill="${C.w}" stroke="${C.fd}" stroke-width="1.4"/>
<ellipse cx="${x + 1}" cy="${114 + up}" rx="8.4" ry="10" fill="#7A3B17"/><ellipse cx="${x + 1}" cy="${115 + up}" rx="5" ry="6.2" fill="${C.e}"/>
<circle cx="${x + 4}" cy="${109 + up}" r="3.3" fill="${C.w}"/><circle cx="${x - 2}" cy="${118 + up}" r="1.4" fill="${C.w}" opacity=".8"/>`;
  const brows = m === "worried" ? `<path d="M68 100l15 3M132 100l-15 3" stroke="${C.fd}" stroke-width="3" stroke-linecap="round"/>` : "";
  return `<g class="zb">${one(80)}${one(120)}</g>${brows}`;
}
function mouth(m) {
  if (m === "sleepy") return `<ellipse cx="100" cy="140" rx="3.5" ry="4.2" fill="${C.e}"/>`;
  if (m === "worried") return `<path d="M92 142q8-5 16 0" stroke="${C.e}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (m === "ok") return `<path d="M88 136q12 10 24 0" stroke="${C.e}" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="95.5" y="137" width="9" height="7" rx="1.5" fill="${C.w}" stroke="${C.fd}" stroke-width=".8"/>`;
  // happy, proud: bocca aperta con i dentoni e la lingua
  return `<path d="M84 134q16 24 32 0z" fill="#7A2A1A" stroke="${C.e}" stroke-width="2" stroke-linejoin="round"/>
<path d="M94.5 134.5h11v7a1.6 1.6 0 0 1-1.6 1.6h-7.8a1.6 1.6 0 0 1-1.6-1.6z" fill="${C.w}" stroke="${C.fd}" stroke-width=".8"/><path d="M100 134.5v8.6" stroke="${C.cs}" stroke-width=".8"/>
<path d="M90 145q10 7 20 0q-10-6-20 0z" fill="#F07A7A"/>`;
}
const clip = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">
<rect x="0" y="0" width="46" height="60" rx="5" fill="${C.n}" stroke="${C.nd}" stroke-width="2"/>
<rect x="5" y="8" width="36" height="47" rx="2" fill="${C.w}"/>
<rect x="15" y="-4" width="16" height="9" rx="3" fill="#9AA7B8" stroke="#5E6B7C" stroke-width="1.4"/>
${[18, 29, 40].map((yy, i) => `<rect x="9" y="${yy - 4}" width="7" height="7" rx="1.2" fill="none" stroke="#5E6B7C" stroke-width="1.3"/>${i < 2 ? `<path d="M10 ${yy - 1}l2.4 2.6 4.6-5.6" stroke="#2F9E5B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ""}<path d="M20 ${yy}h16" stroke="#B8C2CF" stroke-width="2" stroke-linecap="round"/>`).join("")}
</g>`;
const paw = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="10" fill="${C.f}" ${ln}/><path d="M${x - 5} ${y - 2}v5M${x} ${y - 3}v6M${x + 5} ${y - 2}v5" stroke="${C.fd}" stroke-width="1.4" stroke-linecap="round"/>`;
const thumb = (x, y) => `<g><ellipse cx="${x}" cy="${y}" rx="12" ry="11" fill="${C.f}" ${ln}/><path d="M${x - 9} ${y - 4}q-1-16 6-20q6-2 6 5l-2 12" fill="${C.f}" ${ln}/><path d="M${x - 7} ${y + 2}h14M${x - 7} ${y + 6}h13" stroke="${C.fd}" stroke-width="1.3" stroke-linecap="round"/></g>`;

export function zeno2(m = "ok", size = 120, pose = "coach") {
  const P = pose;
  let armL, armR, front = "";
  if (P === "cheer") {
    armL = `<path d="M70 168q-22-14-26-42" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M70 168q-22-14-26-42" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>${paw(44, 124)}`;
    armR = `<path d="M130 168q22-14 26-42" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M130 168q22-14 26-42" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>${paw(156, 124)}`;
  } else if (P === "rest") {
    armL = `<path d="M70 168q-12 14-8 34" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M70 168q-12 14-8 34" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>${paw(63, 204)}`;
    armR = `<path d="M130 168q12 14 8 34" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M130 168q12 14 8 34" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>${paw(137, 204)}`;
  } else {
    armL = P === "clip"
      ? `<path d="M70 168q-12 14-8 34" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M70 168q-12 14-8 34" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>${paw(63, 204)}`
      : `<path d="M70 168q-24-6-30-28" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M70 168q-24-6-30-28" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>${thumb(38, 140)}`;
    armR = `<path d="M130 170q16 6 22 18" stroke="${C.fd}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M130 170q16 6 22 18" stroke="${C.f}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    front = clip(132, 150, 12) + paw(154, 194);
  }
  const zz = m === "sleepy" ? `<g fill="${C.n}" font-family="Barlow,system-ui,sans-serif" font-weight="600"><text x="150" y="70" font-size="18">z</text><text x="164" y="52" font-size="13">z</text></g>` : "";
  return `<svg class="zn2" viewBox="0 0 200 244" width="${size}" height="${Math.round(size * 1.22)}" aria-hidden="true" focusable="false">
<style>.zn2 .zb{transform-origin:100px 114px;animation:zbl 6s infinite}.zn2 .ze{transform-origin:100px 80px;animation:zer 9s infinite}@keyframes zbl{0%,95%,100%{transform:scaleY(1)}97%{transform:scaleY(.12)}}@keyframes zer{0%,90%,100%{transform:rotate(0)}93%{transform:rotate(-2deg)}96%{transform:rotate(1.5deg)}}@media (prefers-reduced-motion:reduce){.zn2 .zb,.zn2 .ze{animation:none}}</style>
<g class="ze">
<path d="M78 82Q46 50 52 12q2-8 10-4q26 18 34 66z" fill="${C.f}" ${ln}/><path d="M78 74Q56 50 59 22q14 14 26 48z" fill="${C.pi}"/>
<path d="M118 78q2-50 24-72q7-5 10 3q6 40-16 76z" fill="${C.f}" ${ln}/><path d="M121 72q4-38 22-58q2 32-12 62z" fill="${C.pi}"/>
</g>
<ellipse cx="62" cy="206" rx="13" ry="12" fill="${C.c}" stroke="${C.cs}" stroke-width="2"/>
<path d="M66 162q-8 34 2 62q32 12 64 0q10-28 2-62q-34-14-68 0z" fill="${C.f}" ${ln}/>
<path d="M78 172q-6 26 2 48q20 8 40 0q8-22 2-48q-22-9-44 0z" fill="${C.c}"/>
<path d="M95 170l5 6 5-6" stroke="${C.cs}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<ellipse cx="80" cy="230" rx="19" ry="9" fill="${C.c}" ${ln}/><ellipse cx="122" cy="230" rx="19" ry="9" fill="${C.c}" ${ln}/>
${armL}${armR}
<path d="M48 112q0-48 52-50q52 2 52 50q0 42-52 46q-52-4-52-46z" fill="${C.f}" ${ln}/>
<path d="M86 64q8-10 14-2q6-8 12 2" fill="${C.f}" ${ln}/>
<path d="M66 132q2 22 34 24q32-2 34-24q-4-12-34-12q-30 0-34 12z" fill="${C.c}"/>
<path d="M50 88q50-21 100 0l-1.5 13q-48-18-97 0z" fill="${C.n}" stroke="${C.nd}" stroke-width="2" stroke-linejoin="round"/>
<path d="M52 92q-14-4-22 4q8 2 12 8M52 96q-12 8-14 20q8-4 16-8" fill="${C.n}" stroke="${C.nd}" stroke-width="2" stroke-linejoin="round"/>
<circle cx="53" cy="95" r="6" fill="${C.n}" stroke="${C.nd}" stroke-width="2"/>
${eyes(m)}
<circle cx="66" cy="132" r="8" fill="${C.p}" opacity=".55"/><circle cx="134" cy="132" r="8" fill="${C.p}" opacity=".55"/>
<path d="M95 125q5-4 10 0q-1 5-5 6q-4-1-5-6z" fill="#E98585" stroke="${C.fd}" stroke-width="1.2"/>
<path d="M100 131v3" stroke="${C.fd}" stroke-width="1.4"/>
${mouth(m)}
${front}${zz}
</svg>`;
}
