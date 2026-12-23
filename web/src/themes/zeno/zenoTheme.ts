// Tema Astryx «Zeno»: estende Stone (neutri caldi, da quaderno dell'allenatore) con il colore del marchio e un carattere sportivo.
// - Accento: l'arancione di Zeno Fit, scurito quanto basta per 4,5:1 col bianco (#c93d00); nel tema scuro più chiaro, con testo scuro sopra.
// - Titoli in Barlow Semi Condensed, testo in Barlow (SIL OFL 1.1, file in /fonts/ dell'app).
import {defineTheme} from '@astryxdesign/core/theme';
import {stoneTheme} from '@astryxdesign/theme-stone/built';

export const zenoTheme = defineTheme({
  name: 'zeno',
  extends: stoneTheme,
  typography: {
    body: {family: 'Barlow', fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'},
    heading: {family: 'Barlow Semi Condensed', fallbacks: 'Barlow, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'},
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
  },
});
