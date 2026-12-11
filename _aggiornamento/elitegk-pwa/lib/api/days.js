// Diario giornaliero: una riga per utente e per giorno (tabella days), così nulla viene compresso o perso.
// Ogni giorno porta _t (ultima modifica sul dispositivo): vince sempre la versione più recente, anche tra più dispositivi.
const DAYK=/^\d{4}-\d{2}-\d{2}$/;
export async function dayT(env){await env.DB.prepare("CREATE TABLE IF NOT EXISTS days(uid INTEGER NOT NULL,day TEXT NOT NULL,data TEXT NOT NULL,t INTEGER NOT NULL DEFAULT 0,updated INTEGER NOT NULL,PRIMARY KEY(uid,day))").run()}
export async function putDays(env,uid,logd,keep){const now=Date.now(),q=[];
 for(const k of Object.keys(logd||{}).slice(0,1500)){if(!DAYK.test(k))continue;const v=logd[k];
  if(v===null){q.push(env.DB.prepare("DELETE FROM days WHERE uid=? AND day=?").bind(uid,k));continue}
  if(typeof v!="object"||Array.isArray(v))continue;const d=JSON.stringify(v);if(d.length>60000)continue;const t=Math.max(0,Math.min(+v._t||0,now+864e5));
  q.push(env.DB.prepare(keep?"INSERT INTO days(uid,day,data,t,updated) VALUES(?,?,?,?,?) ON CONFLICT(uid,day) DO NOTHING":"INSERT INTO days(uid,day,data,t,updated) VALUES(?,?,?,?,?) ON CONFLICT(uid,day) DO UPDATE SET data=excluded.data,t=excluded.t,updated=excluded.updated WHERE excluded.t>=days.t").bind(uid,k,d,t,now))}
 for(let i=0;i<q.length;i+=50)await env.DB.batch(q.slice(i,i+50));return q.length}
export async function getDays(env,uids,since){const out={};if(!uids.length)return out;
 for(let i=0;i<uids.length;i+=50){const u=uids.slice(i,i+50),rs=(await env.DB.prepare(`SELECT uid,day,data FROM days WHERE uid IN (${u.map(()=>"?").join(",")}) AND day>=? ORDER BY day`).bind(...u,since||"0000").all()).results||[];
  for(const r of rs){let v=null;try{v=JSON.parse(r.data)}catch(e){}if(v)(out[r.uid]=out[r.uid]||{})[r.day]=v}}return out}
// vecchio formato: il diario stava dentro lo stato. Lo sposta una volta sola nella tabella days, senza sovrascrivere giorni più recenti.
export async function migLog(env,uid,o){if(!o||!o.log||typeof o.log!="object")return o;if(Object.keys(o.log).length)await putDays(env,uid,o.log,1);delete o.log;
 await env.DB.prepare("UPDATE state SET data=? WHERE uid=?").bind(JSON.stringify(o),uid).run();return o}
export async function fullState(env,uid){await dayT(env);const row=await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(uid).first();if(!row)return null;let o={};try{o=JSON.parse(row.data)||{}}catch(e){}
 o=await migLog(env,uid,o);o.log=(await getDays(env,[uid]))[uid]||{};return o}
export const isoAgo=d=>new Date(Date.now()-d*864e5).toISOString().slice(0,10);
