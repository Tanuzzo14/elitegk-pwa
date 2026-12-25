// Passaggio da una posa all'altra (A → B) fatto in codice: le immagini sono solo le pose chiave, i fotogrammi in mezzo
// li calcola questo file. Nessuna immagine nuova, solo transform e opacity (Web Animations API, 60 fps).
//
// Come funziona:
// 1. measure(): per ogni immagine si misura la sagoma (riquadro e centro dei pixel pieni) su una copia piccola 64x64.
//    Si fa nel browser, quindi vale anche per le immagini che l'utente sostituisce con lo stesso nome.
// 2. morph: le due pose stanno una sopra l'altra. A si deforma verso la sagoma di B e B parte dalla sagoma di A, con
//    la stessa trasformazione di fondo: in ogni istante le due sagome coincidono, così il cambio non si vede come
//    uno scatto ma come un corpo che cambia forma.
// 3. movimento del corpo, con i principi dell'animazione: anticipo (si raccoglie), allungamento quando cambia posa
//    (lo «sbaffo» che nasconde il punto di scambio), atterraggio schiacciato e piccolo assestamento oltre il punto.
// 4. dissolvenza senza trasparenza: B diventa piena sotto A prima che A sparisca, così il fondo non si vede mai
//    attraverso il personaggio (niente immagine doppia sbiadita).
// 5. arco: se il centro della sagoma si sposta, il corpo si inclina un poco nella direzione del movimento.

export type Shape = {l: number; r: number; t: number; b: number; cx: number};
const FULL: Shape = {l: 0.2, r: 0.8, t: 0.06, b: 0.95, cx: 0.5};
const shapes = new Map<string, Shape | Promise<Shape>>();

/** Sagoma dell'immagine in frazioni del riquadro (0-1). In cache; se la misura non riesce, una sagoma neutra. */
export function measure(url: string): Promise<Shape> {
  const c = shapes.get(url);
  if (c) return Promise.resolve(c);
  const p = new Promise<Shape>((ok) => {
    if (typeof document === "undefined") return ok(FULL);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        const N = 64, cv = document.createElement("canvas");
        cv.width = cv.height = N;
        const g = cv.getContext("2d", {willReadFrequently: true});
        if (!g) return ok(FULL);
        // stessa resa di object-fit: contain
        const s = Math.min(N / img.naturalWidth, N / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
        g.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
        const d = g.getImageData(0, 0, N, N).data;
        let l = N, r = -1, t = N, b = -1, sx = 0, n = 0;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 60) {
          if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; sx += x; n++;
        }
        const sh = n < 20 ? FULL : {l: l / N, r: (r + 1) / N, t: t / N, b: (b + 1) / N, cx: (sx / n + 0.5) / N};
        shapes.set(url, sh); ok(sh);
      } catch (e) { shapes.set(url, FULL); ok(FULL); } // immagine di un'altra origine: niente misura
    };
    img.onerror = () => { shapes.set(url, FULL); ok(FULL); };
    img.src = url;
  });
  shapes.set(url, p);
  return p;
}
/** Sagoma già misurata (senza attendere), o null. */
export const shapeNow = (url: string | null): Shape | null => { const s = url ? shapes.get(url) : null; return s && !(s instanceof Promise) ? s : null; };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Interpola una curva a tappe [tempo, valore] con passaggi morbidi tra le tappe. */
function curve(pts: [number, number][], t: number): number {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) {
    const [t0, v0] = pts[i - 1], [t1, v1] = pts[i];
    return lerp(v0, v1, smooth(0, 1, (t - t0) / (t1 - t0)));
  }
  return pts[pts.length - 1][1];
}

export type TweenOpts = {
  /** lato in pixel del riquadro */
  size: number;
  /** forza dei movimenti: 0.55 sobrio, 1 normale, 1.6 esagerato */
  k: number;
  /** durata di base in ms (già corretta per l'intensità) */
  ms: number;
  /** 0-1: quanto si muove il corpo; più basso quando subito dopo parte un'azione che ha già il suo salto */
  body: number;
};
export type Tween = {out: Keyframe[]; in: Keyframe[]; opts: KeyframeAnimationOptions};

/** Fotogrammi del passaggio da A a B (strato uscente e strato entrante). Origine delle trasformazioni: in basso al centro. */
export function tween(A: Shape | null, B: Shape | null, o: TweenOpts): Tween {
  const a = A || FULL, b = B || FULL, k = o.k * o.body;
  const wA = a.r - a.l, wB = b.r - b.l, hA = a.b - a.t, hB = b.b - b.t;
  // quanto deve cambiare A per avere la sagoma di B (limitato: oltre si deformerebbe troppo il disegno)
  const sx = clamp(wB / wA, 0.72, 1.38), sy = clamp(hB / hA, 0.8, 1.25);
  const dx = clamp(b.cx - a.cx, -0.15, 0.15) * o.size;
  const dy = clamp(b.b - a.b, -0.1, 0.1) * o.size; // piedi a un'altra altezza (es. seduto)
  // pose molto diverse: un po' più di tempo e un allungamento più deciso
  const far = clamp(Math.abs(Math.log(sx)) + Math.abs(Math.log(sy)) + Math.abs(dx) / o.size * 3, 0, 0.6);
  const ms = Math.round(o.ms * (1 + far * 0.5));
  // movimento del corpo comune ai due strati: [tempo, valore]
  const SX: [number, number][] = [[0, 1], [0.22, 1 + 0.08 * k], [0.5, 1 - (0.05 + far * 0.06) * k], [0.76, 1 + 0.07 * k], [0.9, 1 - 0.015 * k], [1, 1]];
  const SY: [number, number][] = [[0, 1], [0.22, 1 - 0.1 * k], [0.5, 1 + (0.07 + far * 0.08) * k], [0.76, 1 - 0.08 * k], [0.9, 1 + 0.02 * k], [1, 1]];
  const UP: [number, number][] = [[0, 0], [0.22, 0], [0.5, -o.size * (0.03 + far * 0.03) * k], [0.76, 0], [0.9, -o.size * 0.006 * k], [1, 0]];
  const tilt = dx / o.size * 40; // gradi, nella direzione in cui si sposta il centro
  const RO: [number, number][] = [[0, 0], [0.22, -tilt * 0.4 * k], [0.5, tilt * k], [0.8, -tilt * 0.25 * k], [1, 0]];
  const out: Keyframe[] = [], inn: Keyframe[] = [];
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const t = i / N, m = smooth(0.14, 0.8, t); // m: quanto della forma è già quella di B
    const bx = curve(SX, t), by = curve(SY, t), up = curve(UP, t), ro = curve(RO, t);
    // A: da sé stessa verso la sagoma di B; B: dalla sagoma di A verso sé stessa. Stessa sagoma in ogni istante.
    const ax = lerp(1, sx, m), ay = lerp(1, sy, m), bxs = lerp(1 / sx, 1, m), bys = lerp(1 / sy, 1, m);
    const mx = dx * m, my = dy * m;
    const T = (x: number, y: number, s1: number, s2: number) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${ro.toFixed(2)}deg) scale(${(s1 * bx).toFixed(4)}, ${(s2 * by).toFixed(4)})`;
    out.push({offset: t, transform: T(mx, up + my, ax, ay), opacity: 1 - smooth(0.47, 0.58, t)});
    inn.push({offset: t, transform: T(mx - dx, up + my - dy, bxs, bys), opacity: smooth(0.36, 0.48, t)});
  }
  return {out, in: inn, opts: {duration: ms, easing: "linear", fill: "both"}};
}
