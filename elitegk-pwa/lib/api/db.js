// Tabelle, limiti di richieste, registro delle azioni e utilità di database
import {b64} from "./auth.js";
// limite di richieste per chiave (ip o utente) in una finestra di tempo
export async function rl(env,k,max,win){const now=Date.now();await env.DB.prepare("CREATE TABLE IF NOT EXISTS rl(k TEXT PRIMARY KEY,n INTEGER,t INTEGER)").run();const r=await env.DB.prepare("SELECT n,t FROM rl WHERE k=?").bind(k).first();
 if(!r||now-r.t>win){await env.DB.prepare("INSERT INTO rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t").bind(k,now).run();return true}if(r.n>=max)return false;await env.DB.prepare("UPDATE rl SET n=n+1 WHERE k=?").bind(k).run();return true}
// registro delle azioni sensibili (chi, cosa, quando), senza dati sanitari
export async function aud(env,uid,act,tgt){try{await env.DB.prepare("CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER,uid INTEGER,act TEXT,tgt TEXT)").run();await env.DB.prepare("INSERT INTO audit(at,uid,act,tgt) VALUES(?,?,?,?)").bind(Date.now(),uid||0,String(act).slice(0,40),String(tgt??"").slice(0,80)).run()}catch(e){}}
export let ready=false;
export async function tables(env){if(ready)return;for(const q of["CREATE TABLE IF NOT EXISTS pros(uid INTEGER PRIMARY KEY,name TEXT,roles TEXT,created INTEGER)",
 "CREATE TABLE IF NOT EXISTS links(pro INTEGER NOT NULL,client INTEGER NOT NULL,scope TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'on',created INTEGER,PRIMARY KEY(pro,client))",
 "CREATE TABLE IF NOT EXISTS invites(code TEXT PRIMARY KEY,pro INTEGER NOT NULL,scope TEXT NOT NULL,label TEXT,created INTEGER,used_by INTEGER,used_at INTEGER)",
 "CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY AUTOINCREMENT,pro INTEGER NOT NULL,client INTEGER NOT NULL,dir TEXT NOT NULL,kind TEXT,text TEXT,created INTEGER,seen INTEGER DEFAULT 0)",
 "CREATE TABLE IF NOT EXISTS push_subs(endpoint TEXT PRIMARY KEY,uid INTEGER NOT NULL,p256dh TEXT,auth TEXT,created INTEGER)"])await env.DB.prepare(q).run();for(const q of["ALTER TABLE links ADD COLUMN pause_by TEXT","ALTER TABLE links ADD COLUMN sub TEXT","ALTER TABLE links ADD COLUMN info TEXT","ALTER TABLE invites ADD COLUMN data TEXT","ALTER TABLE users ADD COLUMN bym TEXT"])try{await env.DB.prepare(q).run()}catch(e){}ready=true}
export const code=()=>b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g,"").slice(0,10);
export async function proOf(env,uid){return await env.DB.prepare("SELECT * FROM pros WHERE uid=?").bind(uid).first()}

// Età dal mese e anno di nascita ("AAAA-MM"), per difetto: nel mese del compleanno si considera non ancora compiuto.
// Minorenni (14-17 anni): niente servizi di IA esterni (Gemini, Groq, Mistral), solo Workers AI. Sotto i 14 anni l'iscrizione non è ancora possibile
// (in Italia serve il consenso di un genitore, art. 2-quinquies Codice privacy, e una verifica reale che l'app per ora non ha).
export const BYM=/^(19|20)\d\d-(0[1-9]|1[0-2])$/;
export function ageOf(bym,now=new Date()){if(!BYM.test(String(bym||"")))return null;const[y,m]=String(bym).split("-").map(Number),Y=now.getUTCFullYear(),M=now.getUTCMonth()+1;return Y-y-(M<=m?1:0)}
export const isMinor=bym=>{const a=ageOf(bym);return a!=null&&a<18};
