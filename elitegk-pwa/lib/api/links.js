// Collegamenti professionista-cliente: ambiti, filtro dei dati, unione dei piani, cambi di professionista
import {push} from "./push.js";
// dati del cliente filtrati per ambito: il professionista vede solo ciò che gli serve, mai il diario
export function forPro(data,scope){let s={};try{s=JSON.parse(data||"{}")}catch(e){}for(const d in s.log||{}){const g=s.log[d];if(!g)continue;delete g.j;if(scope=="w"){delete g.m;delete g.x}if(scope=="m"){delete g.e;delete g.ws;delete g.rp;delete g.mn}}if(scope=="m")s.lg={};delete s.sp;delete s.rm;return s}
export function mergePlan(o,np,scope){if(!(o.plan&&typeof o.plan=="object")||scope=="wm")return np;const out={...o.plan},keep=scope=="w"?["ex","sessions","week","weeks","prog","sem","tests","gk","wkt"]:["meals","ml","sw","mac","sup","shop","kcal"];keep.forEach(k=>{if(k in np)out[k]=np[k]});["name","info","goals","focus","reward","rt"].forEach(k=>{if(k in np)out[k]=np[k]});return out}
export const AR=s=>s=="wm"?["w","m"]:[s],ARN={w:"l’allenamento",m:"l’alimentazione"},sub=(s,x)=>{const r=AR(s).filter(k=>!AR(x).includes(k));return r.length==2?"wm":r[0]||null};
export async function clash(env,client,pro,scope){const L=(await env.DB.prepare("SELECT l.pro,l.scope,p.name FROM links l JOIN pros p ON p.uid=l.pro WHERE l.client=? AND l.pro<>? AND l.status='on'").bind(client,pro).all()).results||[];
 return L.filter(l=>AR(l.scope).some(k=>AR(scope).includes(k))).map(l=>({pro:l.pro,name:l.name,scope:l.scope,areas:AR(l.scope).filter(k=>AR(scope).includes(k))}))}
export async function cede(env,client,cl,scope,who,host){for(const c of cl){const ns=sub(c.scope,scope);if(ns)await env.DB.prepare("UPDATE links SET scope=? WHERE pro=? AND client=?").bind(ns,c.pro,client).run();else await env.DB.prepare("UPDATE links SET status='off',pause_by='c' WHERE pro=? AND client=?").bind(c.pro,client).run();
 await push(env,c.pro,"Cambio nel team","@"+who+" ha affidato "+c.areas.map(k=>ARN[k]).join(" e ")+" a un altro professionista.","/?pro=1",host)}}
