// Cabina di regia dell'amministratore (pagina /hq): crescita della startup.
// Tutti gli endpoint hq/* rispondono solo all'amministratore; per chiunque altro sono "non trovato".
import {pilotHq} from "./pilot.js";
import {studioHq} from "./studio.js";
import {J} from "./http.js";
import {mk,pwBad,b64,pwHash} from "./auth.js";
import {aud,tables} from "./db.js";
import {PRF} from "./sanitize.js";
import {MARKET} from "../hq/market.js";
let hqReady=false;
async function hqTables(env){if(hqReady)return;await tables(env);for(const q of[
 "CREATE TABLE IF NOT EXISTS hq_kv(k TEXT PRIMARY KEY,v TEXT,updated INTEGER)",
 "CREATE TABLE IF NOT EXISTS hq_iv(id INTEGER PRIMARY KEY AUTOINCREMENT,created INTEGER,updated INTEGER,data TEXT)",
 "CREATE TABLE IF NOT EXISTS waitlist(id INTEGER PRIMARY KEY AUTOINCREMENT,created INTEGER NOT NULL,name TEXT,contact TEXT NOT NULL UNIQUE,role TEXT,city TEXT,clients TEXT,price TEXT,model TEXT,tools TEXT,note TEXT)"])await env.DB.prepare(q).run();
 for(const c of["follow","pain","hours","pilot","interview","src"])try{await env.DB.prepare(`ALTER TABLE waitlist ADD COLUMN ${c} TEXT`).run()}catch(e){}
 hqReady=true}
// documenti salvabili dalla pagina (chiave → limite in byte)
const KV={hyp:60000,ue:8000,leads:60000,todo:30000,notes:60000,goal:2000,road:30000,mkt:120000};
// password provvisoria leggibile (niente caratteri ambigui), mostrata una sola volta
const ALPHA="abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
// carattere casuale uniforme: scarta i byte che sbilancerebbero il modulo
const rndFrom=(A,n)=>{let s="";const lim=256-256%A.length;while(s.length<n){for(const b of crypto.getRandomValues(new Uint8Array(n*2)))if(b<lim&&s.length<n)s+=A[b%A.length]}return s};
const tmpPw=()=>{const s=rndFrom(ALPHA,14);return s.slice(0,4)+"-"+s.slice(4,9)+"-"+s.slice(9)};
const roles=b=>(Array.isArray(b.roles)?b.roles:[]).filter(r=>r=="pt"||r=="nu").join(",")||"pt";
const uname=v=>String(v||"").toLowerCase().trim();
export async function hq(env,p,m,body,me,isAdm){
 if(!isAdm)return J({e:"nf"},404);
 await hqTables(env);
 if(p=="hq"&&m=="GET"){
  const all=async q=>((await env.DB.prepare(q).all()).results)||[];
  const pros=await all("SELECT p.uid,p.name,p.roles,p.created,u.username,(SELECT COUNT(*) FROM links l WHERE l.pro=p.uid AND l.status='on' AND l.client<>p.uid) cl,(SELECT COUNT(*) FROM invites i WHERE i.pro=p.uid AND i.used_by IS NULL) inv,(SELECT MAX(s.updated) FROM links l JOIN state s ON s.uid=l.client WHERE l.pro=p.uid AND l.status='on') act,(SELECT MAX(n.created) FROM notes n WHERE n.pro=p.uid AND n.dir='p2c') msg FROM pros p JOIN users u ON u.id=p.uid ORDER BY p.created DESC");
  const users=await all("SELECT COUNT(*) n,SUM(CASE WHEN created>"+(Date.now()-30*864e5)+" THEN 1 ELSE 0 END) n30 FROM users");
  const links=await all("SELECT COUNT(*) n FROM links WHERE status='on' AND pro<>client");
  const wl=await all("SELECT * FROM waitlist ORDER BY created DESC");
  const kv={};for(const r of await all("SELECT k,v,updated FROM hq_kv")){try{kv[r.k]={v:JSON.parse(r.v),u:r.updated}}catch(e){}}
  const iv=(await all("SELECT id,created,updated,data FROM hq_iv ORDER BY created DESC")).map(r=>{let d={};try{d=JSON.parse(r.data)}catch(e){}return{id:r.id,created:r.created,updated:r.updated,...d}});
  const pl=await pilotHq(env);
  // accessi: password sbagliate e blocchi degli ultimi 30 giorni (registro audit, IP con l'ultimo gruppo nascosto)
  let sec=[];try{sec=await all("SELECT at,act,tgt FROM audit WHERE act IN ('login_fail','login_lock') AND at>"+(Date.now()-30*864e5)+" ORDER BY at DESC LIMIT 200")}catch(e){}
  return J({sec,pros,users:users[0]||{n:0,n30:0},links:(links[0]||{}).n||0,wl,kv,iv,me:me.username,fb:pl.fb,errs:pl.errs,studios:await studioHq(env)})}
 if(p=="hq/market"&&m=="GET")return J(MARKET);
 if(p=="hq/kv"&&m=="POST"){const k=String(body.k||"");if(!KV[k])return J({e:"Chiave non valida"},400);const v=JSON.stringify(body.v??null);if(v.length>KV[k])return J({e:"Troppi dati"},413);
  await env.DB.prepare("INSERT INTO hq_kv(k,v,updated) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v,updated=excluded.updated").bind(k,v,Date.now()).run();return J({ok:1})}
 if(p=="hq/iv"&&m=="POST"){const d=body.data&&typeof body.data=="object"?body.data:null;if(!d)return J({e:"Dati mancanti"},400);const s=JSON.stringify(d);if(s.length>120000)return J({e:"Intervista troppo lunga"},413);const now=Date.now(),id=Number(body.id)||0;
  if(id){const r=await env.DB.prepare("UPDATE hq_iv SET data=?,updated=? WHERE id=?").bind(s,now,id).run();return r.meta&&r.meta.changes?J({ok:1,id}):J({e:"Intervista non trovata"},404)}
  const r=await env.DB.prepare("INSERT INTO hq_iv(created,updated,data) VALUES(?,?,?)").bind(now,now,s).run();return J({ok:1,id:r.meta.last_row_id})}
 if(p=="hq/iv/del"&&m=="POST"){await env.DB.prepare("DELETE FROM hq_iv WHERE id=?").bind(Number(body.id)||0).run();return J({ok:1})}
 if(p=="hq/wl/del"&&m=="POST"){await aud(env,me.id,"hq/wl/del",body.id);await env.DB.prepare("DELETE FROM waitlist WHERE id=?").bind(Number(body.id)||0).run();return J({ok:1})}
 // account dei professionisti
 if(p=="hq/pro/create"&&m=="POST"){const u=uname(body.u);if(!/^[a-z0-9_.-]{3,32}$/.test(u))return J({e:"Nome utente 3-32 caratteri (a-z, 0-9, . _ -)"},400);
  if(env.ADMIN_USER&&u===env.ADMIN_USER.toLowerCase()||await env.DB.prepare("SELECT 1 FROM users WHERE username=?").bind(u).first())return J({e:"Nome utente già usato"},409);
  let pw=tmpPw();while(pwBad(u,pw))pw=tmpPw();
  const id=await mk(env,u,pw,PRF({sport:false}));const name=String(body.name||u).trim().slice(0,60)||u;
  await env.DB.prepare("INSERT INTO pros(uid,name,roles,created) VALUES(?,?,?,?)").bind(id,name,roles(body),Date.now()).run();
  await aud(env,me.id,"hq/pro/create",u);return J({ok:1,u,pw})}
 if(p=="hq/pro/set"&&m=="POST"){const cu=await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind(uname(body.u)).first();if(!cu)return J({e:"Utente non trovato"},404);
  const name=String(body.name||cu.username).trim().slice(0,60)||cu.username;
  await env.DB.prepare("INSERT INTO pros(uid,name,roles,created) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,roles=excluded.roles").bind(cu.id,name,roles(body),Date.now()).run();
  await aud(env,me.id,"hq/pro/set",cu.username);return J({ok:1})}
 if(p=="hq/pro/off"&&m=="POST"){const cu=await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind(uname(body.u)).first();if(!cu)return J({e:"Utente non trovato"},404);if(cu.id==me.id)return J({e:"Non puoi disattivare il tuo pannello da qui"},400);
  // il professionista perde il pannello: i collegamenti si mettono in pausa (i clienti non perdono i dati), gli inviti aperti si cancellano
  await env.DB.prepare("UPDATE links SET status='off',pause_by='p' WHERE pro=? AND status='on'").bind(cu.id).run();
  await env.DB.prepare("DELETE FROM invites WHERE pro=? AND used_by IS NULL").bind(cu.id).run();
  await env.DB.prepare("DELETE FROM pros WHERE uid=?").bind(cu.id).run();
  await aud(env,me.id,"hq/pro/off",cu.username);return J({ok:1})}
 if(p=="hq/pro/reset"&&m=="POST"){const cu=await env.DB.prepare("SELECT u.id,u.username FROM users u JOIN pros p ON p.uid=u.id WHERE u.username=?").bind(uname(body.u)).first();if(!cu)return J({e:"Professionista non trovato"},404);if(cu.id==me.id)return J({e:"No"},400);
  let pw=tmpPw();while(pwBad(cu.username,pw))pw=tmpPw();
  const s=crypto.getRandomValues(new Uint8Array(16));
  await env.DB.prepare("UPDATE users SET salt=?,hash=? WHERE id=?").bind(b64(s),await pwHash(env,pw,s),cu.id).run();
  await env.DB.prepare("DELETE FROM sessions WHERE uid=?").bind(cu.id).run();
  await aud(env,me.id,"hq/pro/reset",cu.username);return J({ok:1,u:cu.username,pw})}
 return J({e:"nf"},404);
}
