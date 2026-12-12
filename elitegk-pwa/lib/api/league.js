// Classifica settimanale: gruppi con codice, adesione volontaria, si vede solo il soprannome scelto.
// I punti arrivano dallo stato salvato dall'app (st.xw = {w: lunedì, xp, cur}); valgono solo quelli della settimana corrente.
import {J} from "./http.js";
import {rl,aud} from "./db.js";

const ALPH="ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // senza lettere e cifre che si confondono (O/0, I/1, L)
// carattere casuale uniforme: scarta i byte che sbilancerebbero il modulo
const rndFrom=(A,n)=>{let s="";const lim=256-256%A.length;while(s.length<n){for(const b of crypto.getRandomValues(new Uint8Array(n*2)))if(b<lim&&s.length<n)s+=A[b%A.length]}return s};
const MAXG=10,MAXM=50,XPMAX=700;          // gruppi per persona, persone per gruppo, punti massimi in una settimana (7 × 100)
let ready=false;
async function lt(env){if(ready)return;
 for(const q of["CREATE TABLE IF NOT EXISTS lg(code TEXT PRIMARY KEY,name TEXT NOT NULL,owner INTEGER NOT NULL,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS lg_m(code TEXT NOT NULL,uid INTEGER NOT NULL,nick TEXT NOT NULL,joined INTEGER,PRIMARY KEY(code,uid))",
  "CREATE INDEX IF NOT EXISTS lg_m_uid ON lg_m(uid)"])await env.DB.prepare(q).run();ready=true}
// lunedì della settimana in corso, ora italiana
function monday(now=new Date()){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);const d=new Date(p+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)}
const nickOk=s=>{s=String(s||"").replace(/[<>"'`]/g,"").replace(/\s+/g," ").trim().slice(0,24);return s.length>=2?s:null};
const nameOk=s=>{s=String(s||"").replace(/[<>"'`]/g,"").replace(/\s+/g," ").trim().slice(0,40);return s.length>=2?s:null};
async function board(env,code,me,wk){const M=(await env.DB.prepare("SELECT m.uid,m.nick,s.data FROM lg_m m LEFT JOIN state s ON s.uid=m.uid WHERE m.code=?").bind(code).all()).results||[];
 return M.map(r=>{let xw=null;try{xw=(JSON.parse(r.data||"{}")||{}).xw}catch(e){}const cur=xw&&xw.w==wk;return{nick:r.nick,me:r.uid==me,xp:cur?Math.max(0,Math.min(XPMAX,Math.round(+xw.xp||0))):0,cur:cur?Math.max(0,Math.min(5000,Math.round(+xw.cur||0))):0}})
  .sort((a,b)=>b.xp-a.xp||b.cur-a.cur||a.nick.localeCompare(b.nick))}
export async function league(env,p,m,body,me){if(p!="league"&&!p.startsWith("league/"))return null;await lt(env);const wk=monday();
 if(p=="league"&&m=="GET"){const G=(await env.DB.prepare("SELECT g.code,g.name FROM lg_m m JOIN lg g ON g.code=m.code WHERE m.uid=? ORDER BY m.joined").bind(me.id).all()).results||[];
  const out=[];for(const g of G)out.push({code:g.code,name:g.name,rank:await board(env,g.code,me.id,wk)});return J({week:wk,groups:out})}
 if(m!="POST")return J({e:"nf"},404);
 if(p=="league/new"){const name=nameOk(body.name),nick=nickOk(body.nick);if(!name)return J({e:"Scrivi un nome per il gruppo"},400);if(!nick)return J({e:"Scegli un soprannome di almeno 2 lettere"},400);
  if(!await rl(env,"lgn:"+me.id,10,864e5))return J({e:"Troppi gruppi creati oggi"},429);
  const n=await env.DB.prepare("SELECT COUNT(*) n FROM lg_m WHERE uid=?").bind(me.id).first();if(n.n>=MAXG)return J({e:"Puoi stare al massimo in "+MAXG+" gruppi"},400);
  let code="";for(let t=0;t<8;t++){code=rndFrom(ALPH,6);if(!await env.DB.prepare("SELECT 1 FROM lg WHERE code=?").bind(code).first())break}
  await env.DB.prepare("INSERT INTO lg(code,name,owner,created) VALUES(?,?,?,?)").bind(code,name,me.id,Date.now()).run();
  await env.DB.prepare("INSERT INTO lg_m(code,uid,nick,joined) VALUES(?,?,?,?)").bind(code,me.id,nick,Date.now()).run();await aud(env,me.id,"league/new",code);return J({ok:1,code})}
 if(p=="league/join"){const code=String(body.code||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8),nick=nickOk(body.nick);if(!nick)return J({e:"Scegli un soprannome di almeno 2 lettere"},400);
  if(!await rl(env,"lgj:"+me.id,20,36e5))return J({e:"Troppi tentativi: riprova più tardi"},429);
  const g=await env.DB.prepare("SELECT code FROM lg WHERE code=?").bind(code).first();if(!g)return J({e:"Codice non valido"},404);
  const n=await env.DB.prepare("SELECT COUNT(*) n FROM lg_m WHERE uid=?").bind(me.id).first();if(n.n>=MAXG)return J({e:"Puoi stare al massimo in "+MAXG+" gruppi"},400);
  const c=await env.DB.prepare("SELECT COUNT(*) n FROM lg_m WHERE code=?").bind(code).first();if(c.n>=MAXM)return J({e:"Il gruppo è pieno"},400);
  await env.DB.prepare("INSERT INTO lg_m(code,uid,nick,joined) VALUES(?,?,?,?) ON CONFLICT(code,uid) DO UPDATE SET nick=excluded.nick").bind(code,me.id,nick,Date.now()).run();await aud(env,me.id,"league/join",code);return J({ok:1})}
 if(p=="league/leave"){const code=String(body.code||"").toUpperCase();await env.DB.prepare("DELETE FROM lg_m WHERE code=? AND uid=?").bind(code,me.id).run();
  const c=await env.DB.prepare("SELECT COUNT(*) n FROM lg_m WHERE code=?").bind(code).first();if(!c.n)await env.DB.prepare("DELETE FROM lg WHERE code=?").bind(code).run();return J({ok:1})}
 return J({e:"nf"},404)}
export async function wipeLeague(env,id){await lt(env);await env.DB.prepare("DELETE FROM lg_m WHERE uid=?").bind(id).run();await env.DB.prepare("DELETE FROM lg WHERE code NOT IN (SELECT DISTINCT code FROM lg_m)").run()}
