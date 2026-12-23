// Zeno Fit v2 (React 19 + Astryx). Sorgente in web/, build servita da Cloudflare Pages in elitegk-pwa/v2/.
// Astryx: CSS precompilato (nessun plugin per i suoi componenti); il compilatore StyleX serve solo al nostro codice e ai template.
import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import stylex from "@stylexjs/unplugin";
export default defineConfig({
  base: "/v2/",
  plugins: [stylex.vite({include: [/web\/src\//]}), react()],
  build: {outDir: "../elitegk-pwa/v2", emptyOutDir: true, sourcemap: false, chunkSizeWarningLimit: 1200},
  server: {proxy: {"/api": "http://127.0.0.1:8788"}}
});
