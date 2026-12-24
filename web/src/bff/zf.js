// Ponte verso il BFF (public/bff.js, script classico): React legge solo ZF.vm.* e chiama solo ZF.act/ZF.run.
import {useSyncExternalStore} from "react";
const Z = () => window.ZF;
const sub = (f) => (window.ZFH ? window.ZFH.sub(f) : () => {});
const snap = () => (window.ZFH ? window.ZFH.ver : 0);
// si ridisegna ogni volta che il motore chiama draw()
export function useZF() { return useSyncExternalStore(sub, snap); }
export const vm = new Proxy({}, {get: (_, k) => (...a) => { try { return Z().vm[k](...a); } catch (e) { console.error(e); return null; } }});
export const act = (n, ...a) => Z().act(n, ...a);
export const run = (code) => Z().run(code);
export const setv = (k, v) => Z().set(k, v);
