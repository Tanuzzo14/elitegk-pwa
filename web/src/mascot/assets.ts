// Immagini di default della mascotte: file forniti dall'utente in web/public/mascot/ (ritagliati da
// web/scripts/mascot-assets.py, fondo trasparente, 512x512). Per aggiungere uno stato con la sua immagine basta
// mettere <stato>.webp nella cartella e aggiungerlo qui; gli stati senza immagine usano la più vicina (states.ts).
import type {MascotAssets} from "./types";

const B = (import.meta.env.BASE_URL || "/v2/") + "mascot/";
export const DEFAULT_ASSETS: MascotAssets = {
  idle: B + "idle.webp",
  happiness: B + "happiness.webp",
  joy: B + "joy.webp",
  flex: B + "flex.webp",
  exhausted: B + "exhausted.webp",
  thinking: B + "thinking.webp",
  despair: B + "despair.webp",
  anger: B + "anger.webp",
  sadness: B + "sadness.webp",
};
/** Busto per icone e riquadri piccoli. */
export const PORTRAIT = B + "portrait.webp";
/** Fondo della mascotte nei ritagli squircle e circle. */
export const MASCOT_BG = "#121417";
