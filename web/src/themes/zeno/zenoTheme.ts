// Tema Astryx «Zeno»: estende Stone (neutri caldi, da quaderno dell'allenatore) con il colore del marchio e un carattere sportivo.
// - Accento: l'arancione di Gino Fit, scurito quanto basta per 4,5:1 col bianco (#c93d00); nel tema scuro più chiaro, con testo scuro sopra.
// - Rampa neutra «Ink» (Unslop): strumenti dell'allenatore, notte prima della partita. Un solo accento, l'arancione del marchio.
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
    '--text-heading-1-weight': '500', '--text-heading-2-weight': '500', '--text-heading-3-weight': '500', '--text-heading-4-weight': '500',
    '--color-accent': ['#c93d00', '#ec7b38'],
    '--color-accent-muted': ['#c93d0014', '#ec7b3824'],
    '--color-on-accent': ['#ffffff', '#1b0d04'],
    '--color-text-accent': ['#b23600', '#f08a4e'],
    '--color-icon-accent': ['#c93d00', '#ec7b38'],
    // rampa «Ink» di Unslop (grigi appena freddi, da strumento): stessa rampa in chiaro e scuro, profondità da gradini di superficie e linee sottili
    '--color-background-body': ['#f5f7fa', '#0b0d14'],
    '--color-background-surface': ['#ffffff', '#11141c'],
    '--color-background-card': ['#ffffff', '#11141c'],
    '--color-background-muted': ['#eceff4', '#1a1e28'],
    '--color-background-popover': ['#ffffff', '#1a1e28'],
    '--color-border': ['#11182714', '#eef0f514'],
    '--color-border-emphasized': ['#11182729', '#eef0f529'],
    // Unslop: niente azzurri. Gli avvisi «info» (es. Nuova versione disponibile) usano un gradino di superficie e il testo principale
    '--color-info': ['#4b5565', '#a3a9b8'],
    '--color-info-muted': ['#eceff4', '#1a1e28'],
    '--color-on-info-muted': ['#111827', '#eef0f5'],
    '--color-background-blue': ['#eceff4', '#1a1e28'],
    '--color-text-blue': ['#111827', '#eef0f5'],
    '--color-text-primary': ['#111827', '#eef0f5'],
    '--color-text-secondary': ['#4b5565', '#a3a9b8'],
    '--color-text-muted': ['#6b7487', '#7a8296'],
  },
});
