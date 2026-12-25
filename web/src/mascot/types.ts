// Tipi della mascotte (coniglietto arancione di Gino Fit). Le immagini le fornisce l'utente (web/public/mascot/*.webp):
// qui solo sviluppo, nessun disegno.
export const MASCOT_STATES = [
  // fitness e base
  "idle", "celebrate", "flex", "exhausted", "thinking",
  // emozioni e reazioni
  "despair", "happiness", "joy", "anger", "sadness", "surprise", "streak", "levelUp", "oops", "missYou",
  "encouraging", "listening", "busy", "excited", "nudge", "poke", "applause", "facepalm", "cringe",
  "sleep", "yawn", "wake", "wave", "peek",
] as const;
export type MascotState = (typeof MASCOT_STATES)[number];
/** Mappa stato → URL dell'immagine. Può essere parziale: per gli stati senza immagine si usa la più vicina (states.ts). */
export type MascotAssets = Partial<Record<MascotState, string>>;
export type MascotCrop = "full" | "squircle" | "circle";
export type MascotIntensity = "subtle" | "duolingo" | "chaos";

export interface BunnyMascotProps {
  /** Immagini per stato; senza, quelle di default in assets.ts. */
  assets?: MascotAssets;
  /** Stato di base, quello a cui torna dopo ogni azione (es. idle, thinking, sleep). */
  state?: MascotState;
  /** Azioni da eseguire in ordine; ogni volta che cambia l'array (nuovo riferimento) si accodano. */
  queue?: MascotState[];
  crop?: MascotCrop;
  intensity?: MascotIntensity;
  /** Lato in pixel. */
  size?: number;
  /** Testo per chi usa un lettore di schermo; vuoto = immagine decorativa. */
  label?: string;
  /** Chiamata alla fine di ogni azione della coda. */
  onActionComplete?: (s: MascotState) => void;
  onClick?: () => void;
  /** Respiro guidato (5 s dentro, 5 s fuori), per la guida al respiro della sezione Mente. */
  breathe?: boolean;
}

/** Eventi dell'app che la mascotte sa tradurre in reazioni (useMascotController.trigger). */
export type MascotEvent =
  | "pr" | "setDone" | "exerciseDone" | "workoutDone" | "habitDone" | "goal" | "logError" | "streak" | "levelUp"
  | "planGenerating" | "planReady" | "pause" | "resume" | "missYou" | "tap";
