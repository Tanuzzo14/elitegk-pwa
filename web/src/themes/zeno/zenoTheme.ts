// Tema Astryx «Zeno»: estende Stone (neutri caldi, da quaderno dell'allenatore) con il colore del marchio e un carattere sportivo.
// - Accento: l'arancione di Zeno Fit, scurito quanto basta per 4,5:1 col bianco (#c93d00); nel tema scuro più chiaro, con testo scuro sopra.
// - Scuro «HUD» (stile tuta di Tony Stark): fondo blu notte quasi nero, pannelli di vetro scuro, bordi azzurro acciaio;
//   l'azzurro luminoso (#3DE8FF) è solo per le parti «tecnologiche» (anello, guida, banda di Zeno), l'arancione resta l'unico accento delle azioni.
// - Carattere: Space Grotesk (SIL OFL 1.1, file in /fonts/ dell'app).
import {defineTheme} from '@astryxdesign/core/theme';
import {stoneTheme} from '@astryxdesign/theme-stone/built';

export const zenoTheme = defineTheme({
  name: 'zeno',
  extends: stoneTheme,
  typography: {
    // Space Grotesk per tutto (scelta dell'utente): geometrico, tecnico, con le cifre larghe giuste per i numeri dell'HUD
    body: {family: 'Space Grotesk', fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'},
    heading: {family: 'Space Grotesk', fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'},
    // numeri e codice: caratteri monospazio di sistema (niente file in più da scaricare)
    code: {family: 'ui-monospace', fallbacks: 'SFMono-Regular, Menlo, Consolas, monospace'},
  },
  tokens: {
    // titoli a 600 (Unslop: niente 700-900)
    '--text-heading-1-weight': '600', '--text-heading-2-weight': '600', '--text-heading-3-weight': '600', '--text-heading-4-weight': '600',
    '--color-accent': ['#c93d00', '#ec7b38'],
    '--color-accent-muted': ['#c93d0014', '#ec7b3824'],
    '--color-on-accent': ['#ffffff', '#1b0d04'],
    '--color-text-accent': ['#b23600', '#f08a4e'],
    '--color-icon-accent': ['#c93d00', '#ec7b38'],
    // scuro HUD
    '--color-background-body': ['#f6f2ec', '#060a13'],
    '--color-background-surface': ['#fffdfa', '#0b1322'],
    '--color-background-card': ['#fffdfa', '#0d1729'],
    '--color-background-muted': ['#efe9e1', '#111d33'],
    '--color-background-popover': ['#fffdfa', '#0d1729'],
    '--color-border': ['#e4dcd1', '#1c2d47'],
    '--color-border-emphasized': ['#cfc4b6', '#2a4466'],
    '--color-text-primary': ['#1d1a17', '#e8f1ff'],
    '--color-text-secondary': ['#6b635a', '#8aa0bf'],
  },
});
