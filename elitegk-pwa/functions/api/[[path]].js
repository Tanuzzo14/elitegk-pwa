// Gino Fit API - Cloudflare Pages Functions + D1 (binding: DB)
// Il codice di supporto sta in /lib/api (non raggiungibile dal browser, vedi functions/_middleware.js):
//   http.js      risposte JSON e lettura del corpo
//   sanitize.js  pulizia e validazione dei dati in ingresso
//   auth.js      password, sessioni, cookie
//   db.js        tabelle, limiti di richieste, registro delle azioni
//   push.js      notifiche push
//   links.js     collegamenti professionista-cliente
//   hq.js        cabina di regia dell'amministratore (/hq): professionisti, lead, interviste, mercato
//   ai.js, fooddb.js  "Hai mangiato altro?": IA (Workers AI + riserve) e tabelle nutrizionali
//   stats.js     contatori anonimi di porzioni e cibi non capiti
//   appt.js      agenda degli appuntamenti professionista-cliente e promemoria
//   pilot.js     feedback degli utenti ed errori dell'app dal campo (letti nell'HQ)
//   studio.js    studi con più professionisti: titolare, segreteria, agenda di tutti
//   Mappa completa: docs/GRAFO.md (generato da scripts/grafo.py) e CLAUDE.md alla radice del repo
import {J,readJson} from "../../lib/api/http.js";
import {cln,csv,SC,SUB,INF,INFM,expd,HB,PRF} from "../../lib/api/sanitize.js";
import {b64,ub,eq,pb,sha,mk,sess,who,sidOf,clearCk,pwBad,DUMMY_SALT,pwHash,pwCheck} from "../../lib/api/auth.js";
import {rl,aud,tables,code,proOf,ageOf,isMinor} from "../../lib/api/db.js";
import {PUSHH,push} from "../../lib/api/push.js";
import {forPro,mergePlan,ARN,clash,cede} from "../../lib/api/links.js";
import {league,wipeLeague} from "../../lib/api/league.js";
import {clinic,clinicEarly,consMap,crossFor,forClient,healthGate,stripHealth,wipeUser,shareInd,shareOpen,DVER} from "../../lib/api/clinic.js";
import {hq} from "../../lib/api/hq.js";
import {dayT,putDays,getDays,migLog,fullState,isoAgo} from "../../lib/api/days.js";
import {aiFood,aiMeals,foodSearch} from "../../lib/api/ai.js";
import {statsFood,statsClean} from "../../lib/api/stats.js";
import {appt,apptCron,apptWipe} from "../../lib/api/appt.js";
import {fbSave,errSave,pilotClean,pilotWipe} from "../../lib/api/pilot.js";
import {studio,studioWipe} from "../../lib/api/studio.js";
export const PREV=h=>/\.pages\.dev$/i.test(h)&&String(h).split(".").length>3;
export async function onRequest({request:req,env}){
 const url=new URL(req.url),p=url.pathname.replace(/^\/api\//,""),m=req.method;
 // CSRF: ogni richiesta che cambia qualcosa deve arrivare da questa stessa app. Oltre al cookie SameSite=Strict, il browser deve
 // dirlo con Origin (stesso host) o con Sec-Fetch-Site: same-origin; senza nessuno dei due si rifiuta (vale anche per i browser vecchi).
 // Eccezione: /api/cron, chiamato da server a server col segreto x-cron.
 if(m!="GET"&&m!="HEAD"&&p!="cron"){const o=req.headers.get("origin"),sf=req.headers.get("sec-fetch-site");let oh=null;try{oh=o?new URL(o).host:null}catch(e){oh="?"}
  if(sf=="cross-site"||sf=="same-site"||(o&&oh!==url.host)||(!o&&sf!="same-origin"))return J({e:"origin"},403)}
 // upload degli allegati e link in sola lettura per l’équipe: gestiti prima della lettura JSON
 if(p=="pro/file/up"||p=="share"||p=="share/file"){try{const r=await clinicEarly(env,req,url,p,m,req.headers.get("cf-connecting-ip")||"x");if(r)return r}catch(e){return J({e:"Errore del server"},500)}}
 if(+(req.headers.get("content-length")||0)>(p=="state"?1500000:400000))return J({e:"big"},413);
 const ip=req.headers.get("cf-connecting-ip")||"x";
 try{
  let body=m=="GET"?{}:await readJson(req,p=="state"?1500000:400000);if(body===null)return J({e:"big"},413);
  // le password restano come le ha scritte la persona (non passano dalla pulizia del testo)
  {const raw={p:body.p,n:body.n};body=cln(body)||{};for(const k in raw)if(raw[k]!==undefined)body[k]=typeof raw[k]=="string"?raw[k].slice(0,200):""}
  if(p=="cron"){if(!env.CRON_KEY||!eq(String(req.headers.get("x-cron")||""),env.CRON_KEY))return J({e:"no"},403);await tables(env);
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS rem_sent(uid INTEGER NOT NULL,id TEXT NOT NULL,at INTEGER,PRIMARY KEY(uid,id))").run();
   const now=Date.now(),rows=(await env.DB.prepare("SELECT uid,data FROM state WHERE uid IN (SELECT DISTINCT uid FROM push_subs)").all()).results||[];let n=0,due=0;
   await dayT(env);const DL=await getDays(env,rows.map(r=>r.uid),isoAgo(2));
   for(const r of rows){let o;try{o=JSON.parse(r.data)}catch(e){continue}o.log={...(o.log||{}),...(DL[r.uid]||{})};
    for(const x of(Array.isArray(o.rm)?o.rm:[])){if(!x||!(x.at<=now&&x.at>now-20*60000))continue;const g=(o.log||{})[x.ds]||{};
     if(x.k=="wo"&&(g.ws||(g.e&&Object.values(g.e).some(Boolean))))continue;if(x.k=="jd"&&g.jd)continue;if(x.k=="m"&&g.m&&g.m[x.s])continue;if(x.k=="su"&&g.su&&g.su[x.s])continue;if(x.k=="rt"&&g.rt&&g.rt[x.s])continue;
     const ins=await env.DB.prepare("INSERT OR IGNORE INTO rem_sent(uid,id,at) VALUES(?,?,?)").bind(r.uid,String(x.id),now).run();if(!ins.meta||!ins.meta.changes)continue;
     due++;n+=await push(env,r.uid,String(x.t||"Zeno 🐇").slice(0,90),String(x.b||"").slice(0,220),String(x.p||"/").startsWith("/")?x.p:"/",env.APP_HOST||url.host)}}
   n+=await apptCron(env,env.APP_HOST||url.host);await pilotClean(env);await statsClean(env);await env.DB.prepare("DELETE FROM rem_sent WHERE at<?").bind(now-3*864e5).run();await env.DB.prepare("DELETE FROM sessions WHERE exp<?").bind(now).run();try{await env.DB.prepare("DELETE FROM rl WHERE t<?").bind(now-864e5).run();await env.DB.prepare("DELETE FROM audit WHERE at<?").bind(now-365*864e5).run()}catch(e){}return J({ok:1,users:rows.length,due,sent:n})}
  const u=String(body.u||"").toLowerCase().trim(),pw=String(body.p||"");
  const adm=env.ADMIN_USER&&env.ADMIN_PASSWORD&&u===env.ADMIN_USER.toLowerCase();
  // ambiente di prova (anteprime di Cloudflare: <ramo>.<progetto>.pages.dev): niente accesso né registrazione, si usa solo la demo
  if((p=="login"||p=="register")&&PREV(url.hostname))return J({e:"Nell’ambiente di prova l’accesso è disattivato: usa la demo"},403);
  if(p=="login"&&m=="POST"){
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS login_fail(k TEXT PRIMARY KEY,n INTEGER NOT NULL,until INTEGER NOT NULL)").run();
   const ip=req.headers.get("cf-connecting-ip")||"?",keys=["u:"+u,"ip:"+ip],now=Date.now();
   for(const k of keys){const f=await env.DB.prepare("SELECT n,until FROM login_fail WHERE k=?").bind(k).first();if(f&&f.until>now)return J({e:"Troppi tentativi. Riprova tra "+Math.ceil((f.until-now)/60000)+" minuti."},429)}
   // accessi sbagliati: registro (utente e IP con l'ultimo gruppo nascosto) e, al blocco dopo 5 errori, avviso all'amministratore
   const ipm=String(ip).replace(/(\d+)$|([0-9a-f]*)$/i,"x");
   const fail=async(uid)=>{await aud(env,uid||0,"login_fail",u.slice(0,40)+" "+ipm);for(const k of keys){const lim=k[0]=="u"?5:20;const f=await env.DB.prepare("SELECT n FROM login_fail WHERE k=?").bind(k).first();const n=(f?f.n:0)+1;await env.DB.prepare("INSERT INTO login_fail(k,n,until) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET n=excluded.n,until=excluded.until").bind(k,n>=lim?0:n,n>=lim?now+15*60000:0).run();
    if(n>=lim){await aud(env,uid||0,"login_lock",(k[0]=="u"?"utente ":"ip ")+(k[0]=="u"?u.slice(0,40):ipm));try{if(env.ADMIN_USER&&await rl(env,"alert:"+k,1,36e5)){const a=await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(env.ADMIN_USER.toLowerCase()).first();if(a)await push(env,a.id,"Accessi bloccati",(k[0]=="u"?"Un account":"Un indirizzo")+" ha sbagliato la password "+lim+" volte: bloccato per 15 minuti. Dettagli nell’HQ, sezione Accessi.","/hq",env.APP_HOST||url.host)}}catch(e){}}}};
   let row=await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(u).first(),ok=false;
   if(adm){ok=eq(pw,env.ADMIN_PASSWORD);if(ok&&!row){await mk(env,u,crypto.randomUUID(),{sport:true,team:[1,4],match:0});row=await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(u).first()}}
   else if(row){const c=await pwCheck(env,pw,row);ok=c.ok;
    // hash vecchio senza pepe: si rifà col pepe adesso che la password è giusta
    if(c.up){const sl=crypto.getRandomValues(new Uint8Array(16));await env.DB.prepare("UPDATE users SET salt=?,hash=? WHERE id=?").bind(b64(sl),await pwHash(env,pw,sl),row.id).run()}}
   else await pwHash(env,pw,DUMMY_SALT);
   if(!ok){await fail(row&&row.id);return J({e:"Credenziali errate"},401)}
   await env.DB.prepare("DELETE FROM login_fail WHERE k=?").bind("u:"+u).run();
   await aud(env,row.id,"login",ip);return J({ok:1},200,{"set-cookie":await sess(env,row.id)});
  }
  if(p=="invite"&&m=="GET"){await tables(env);if(!await rl(env,"ig:"+ip,60,36e5))return J({e:"Troppe richieste"},429);const i=await env.DB.prepare("SELECT i.scope,i.used_by,i.data,p.name FROM invites i JOIN pros p ON p.uid=i.pro WHERE i.code=?").bind(String(url.searchParams.get("c")||"")).first();let d={};try{d=JSON.parse(i&&i.data||"{}")||{}}catch(e){}return i&&!i.used_by?J({ok:1,name:i.name,scope:i.scope,user:d.user||"",cname:(d.info&&d.info.name)||"",ready:!!d.plan,sub:d.sub?{n:d.sub.n,u:d.sub.u,start:d.sub.start,end:d.sub.end}:null}):J({e:"Invito non valido o già usato"},404)}
  if(p=="register"&&m=="POST"){await tables(env);if(!await rl(env,"reg:"+ip,10,36e5))return J({e:"Troppi tentativi. Riprova più tardi."},429);
   let invOk=false;if(body.inv){await tables(env);invOk=!!await env.DB.prepare("SELECT 1 FROM invites WHERE code=? AND used_by IS NULL").bind(String(body.inv)).first()}
   if(env.REGISTRATION=="closed"&&!invOk)return J({e:"Registrazioni chiuse"},403);
   // maggiorenni (adult:true) oppure 14-17 anni con mese e anno di nascita; sotto i 14 anni non ancora (serve il consenso verificato di un genitore)
   let bym=null;if(body.adult!==true){if(env.MINORS=="off")return J({e:"Gino Fit è riservata a chi ha almeno 18 anni"},400);const a=ageOf(body.bym);
    if(a==null||a>110)return J({e:"Indica mese e anno di nascita"},400);if(a<14)return J({e:"Per ora Gino Fit è per chi ha almeno 14 anni: sotto questa età serve il consenso di un genitore"},400);if(body.cons!==true)return J({e:"Serve la conferma di aver letto come usiamo i dati"},400);if(a<18)bym=String(body.bym)}
   if(!/^[a-z0-9_.-]{3,32}$/.test(u))return J({e:"Utente 3-32 caratteri (a-z, 0-9, . _ -)"},400);{const bad=pwBad(u,pw);if(bad)return J({e:bad},400)}
   if(adm||await env.DB.prepare("SELECT 1 FROM users WHERE username=?").bind(u).first())return J({e:"Utente non disponibile"},409);
   const id=await mk(env,u,pw,PRF({sport:!!body.sport,sp:"futsal",nt:2,team:[1,4],match:0}),bym);
   await aud(env,id,"register",ip);return J({ok:1},200,{"set-cookie":await sess(env,id)});
  }
  if(p=="waitlist"&&m=="POST"){if(!await rl(env,"wl:"+ip,20,36e5))return J({e:"Troppe richieste. Riprova più tardi."},429);
   if(body.website)return J({ok:1});
   const t=(k,n)=>String(body[k]||"").trim().slice(0,n);
   const w={name:t("name",80),contact:t("contact",120),role:t("role",10),city:t("city",60),clients:t("clients",20),price:t("price",20),model:t("model",30),tools:t("tools",120),note:t("note",400),follow:t("follow",60),pain:t("pain",240),hours:t("hours",20),pilot:t("pilot",40),interview:t("interview",20),src:t("src",40)};
   if(!w.name||!w.contact)return J({e:"Inserisci nome e un contatto."},400);
   if(body.consent!==true)return J({e:"Serve il consenso per ricontattarti."},400);
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS waitlist(id INTEGER PRIMARY KEY AUTOINCREMENT,created INTEGER NOT NULL,name TEXT,contact TEXT NOT NULL UNIQUE,role TEXT,city TEXT,clients TEXT,price TEXT,model TEXT,tools TEXT,note TEXT)").run();
   for(const c of ["follow","pain","hours","pilot","interview","src"]){try{await env.DB.prepare(`ALTER TABLE waitlist ADD COLUMN ${c} TEXT`).run()}catch(e){}}
   await env.DB.prepare("INSERT INTO waitlist(created,name,contact,role,city,clients,price,model,tools,note,follow,pain,hours,pilot,interview,src) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(contact) DO UPDATE SET name=excluded.name,role=excluded.role,city=excluded.city,clients=excluded.clients,price=excluded.price,model=excluded.model,tools=excluded.tools,note=excluded.note,follow=excluded.follow,pain=excluded.pain,hours=excluded.hours,pilot=excluded.pilot,interview=excluded.interview,src=COALESCE(NULLIF(waitlist.src,''),excluded.src) WHERE excluded.created-waitlist.created<3600000").bind(Date.now(),w.name,w.contact,w.role,w.city,w.clients,w.price,w.model,w.tools,w.note,w.follow,w.pain,w.hours,w.pilot,w.interview,w.src).run();
   return J({ok:1});
  }
  if(p=="err"&&m=="POST")return await errSave(env,body,ip);
  if(p=="share/open"&&m=="POST")return await shareOpen(env,body,ip);
  if(p=="share/ind"&&m=="POST")return await shareInd(env,body,ip,url.host);
  // tables() aggiunge le colonne nuove (es. users.bym) prima che who() le legga; dopo la prima volta non fa nulla
  await tables(env);const me=await who(env,req);if(!me)return J({e:"auth"},401);
  const isAdm=!!(env.ADMIN_USER&&me.username===env.ADMIN_USER.toLowerCase());
  if(p=="hq"||p.startsWith("hq/"))return await hq(env,p,m,body,me,isAdm);
  if(p=="waitlist"&&m=="GET"){if(!isAdm)return J({e:"nf"},404);let rows=[];try{rows=(await env.DB.prepare("SELECT * FROM waitlist ORDER BY created DESC").all()).results||[]}catch(e){}
   if(url.searchParams.get("csv")){const c=["data","nome","contatto","ruolo","citta","clienti","strumenti","come_segue","difficolta","ore_settimana","prezzo_mese","modello","pilota","intervista","provenienza","note"],q=v=>'"'+csv(v).replace(/"/g,'""')+'"';const lines=[c.join(";")].concat(rows.map(r=>[new Date(r.created).toISOString().slice(0,16).replace("T"," "),r.name,r.contact,r.role,r.city,r.clients,r.tools,r.follow,r.pain,r.hours,r.price,r.model,r.pilot,r.interview,r.src,r.note].map(q).join(";")));return new Response("\ufeff"+lines.join("\n"),{headers:{"content-type":"text/csv; charset=utf-8","content-disposition":"attachment; filename=lista-attesa-pro.csv","cache-control":"no-store"}})}
   return J({rows})}
  await tables(env);
  {const r=await clinic(env,p,m,body,me,url);if(r)return r}
  {const r=await league(env,p,m,body,me);if(r)return r}
  if(p=="me"){const s=await fullState(env,me.id),pr=await proOf(env,me.id);
   const pros=(await env.DB.prepare("SELECT l.pro,l.scope,l.status,l.sub,p.name,p.roles,(SELECT COUNT(*) FROM notes n WHERE n.pro=l.pro AND n.client=l.client AND n.dir='p2c' AND n.seen=0) un FROM links l JOIN pros p ON p.uid=l.pro WHERE l.client=? AND l.pro<>l.client").bind(me.id).all()).results||[];
   return J({user:{username:me.username,admin:isAdm,minor:isMinor(me.bym)?1:0,pro:pr?{name:pr.name,roles:pr.roles}:null,canPro:isAdm},profile:JSON.parse(me.profile),state:s||{},pros,push:!!env.VAPID_PRIVATE_KEY,...await forClient(env,me.id)})}
  // ---- sicurezza dell'account: cambio password, esci da tutti i dispositivi, elimina l'account
  if(p=="account/password"&&m=="POST"){if(!await rl(env,"pw:"+me.id,10,36e5))return J({e:"Troppi tentativi: riprova tra un'ora"},429);
   if(isAdm)return J({e:"La password dell’amministratore si cambia dalle impostazioni di Cloudflare (ADMIN_PASSWORD)"},403);
   const row=await env.DB.prepare("SELECT salt,hash FROM users WHERE id=?").bind(me.id).first();if(!row||!(await pwCheck(env,pw,row)).ok){await aud(env,me.id,"pw/fail","");return J({e:"La password attuale non è corretta"},401)}
   const np=String(body.n||""),bad=pwBad(me.username,np);if(bad)return J({e:bad},400);if(np===pw)return J({e:"La nuova password è uguale a quella attuale"},400);
   const sl=crypto.getRandomValues(new Uint8Array(16));await env.DB.prepare("UPDATE users SET salt=?,hash=? WHERE id=?").bind(b64(sl),await pwHash(env,np,sl),me.id).run();
   await env.DB.prepare("DELETE FROM sessions WHERE uid=? AND th<>?").bind(me.id,me.th).run();await aud(env,me.id,"pw/change","");return J({ok:1})}
  if(p=="account/logout-all"&&m=="POST"){await env.DB.prepare("DELETE FROM sessions WHERE uid=?").bind(me.id).run();await aud(env,me.id,"logout-all","");const r=J({ok:1});clearCk().forEach(c=>r.headers.append("set-cookie",c));return r}
  if(p=="account/delete"&&m=="POST"){if(!await rl(env,"del:"+me.id,5,36e5))return J({e:"Troppi tentativi"},429);if(isAdm)return J({e:"L’account amministratore non si può eliminare dall’app"},403);
   const row=await env.DB.prepare("SELECT salt,hash FROM users WHERE id=?").bind(me.id).first();if(!row||!(await pwCheck(env,pw,row)).ok)return J({e:"Password non corretta"},401);
   if(String(body.confirm||"").trim().toUpperCase()!="ELIMINA")return J({e:"Scrivi ELIMINA per confermare"},400);
   await tables(env);const id=me.id;await wipeUser(env,id);await wipeLeague(env,id);await apptWipe(env,id);await pilotWipe(env,id);await studioWipe(env,id);
   for(const q of["DELETE FROM notes WHERE client=? OR pro=?","DELETE FROM links WHERE client=? OR pro=?"])await env.DB.prepare(q).bind(id,id).run();
   for(const q of["DELETE FROM invites WHERE pro=?","DELETE FROM pros WHERE uid=?","DELETE FROM push_subs WHERE uid=?","DELETE FROM sessions WHERE uid=?","DELETE FROM state WHERE uid=?","DELETE FROM users WHERE id=?"])await env.DB.prepare(q).bind(id).run();await dayT(env);await env.DB.prepare("DELETE FROM days WHERE uid=?").bind(id).run();
   await aud(env,id,"account/delete","");const r=J({ok:1});clearCk().forEach(c=>r.headers.append("set-cookie",c));return r}
  // ---- notifiche push
  if(p=="push/key"){if(!env.VAPID_PRIVATE_KEY)return J({e:"off"},404);const k=JSON.parse(env.VAPID_PRIVATE_KEY),u8=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)),raw=new Uint8Array([4,...u8(k.x),...u8(k.y)]);return J({key:b64(raw).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")})}
  if(p=="push/sub"&&m=="POST"){const e=String(body.endpoint||""),k=body.keys||{};if(!PUSHH.test(e)||e.length>800||!k.p256dh||!k.auth||String(k.p256dh).length>200||String(k.auth).length>100)return J({e:"bad"},400);await env.DB.prepare("INSERT INTO push_subs(endpoint,uid,p256dh,auth,created) VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET uid=excluded.uid,p256dh=excluded.p256dh,auth=excluded.auth").bind(e,me.id,String(k.p256dh),String(k.auth),Date.now()).run();return J({ok:1})}
  if(p=="push/unsub"&&m=="POST"){await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=? AND uid=?").bind(String(body.endpoint||""),me.id).run();return J({ok:1})}
  if(p=="stats/food"&&m=="POST")return await statsFood(env,body,me);
  if(p=="fb"&&m=="POST")return await fbSave(env,body,me);
  if(p=="studio"||p.startsWith("studio/"))return await studio(env,p,m,body,me,url);
  if(p.startsWith("appt/")){const r=await appt(env,p,m,body,me,url.host);if(r)return r}
  if(p=="food/search"&&m=="GET"){const q=String(url.searchParams.get("q")||"").replace(/\s+/g," ").trim().slice(0,60);if(q.length<2)return J({items:[]});if(!await rl(env,"fs:"+me.id,300,864e5))return J({e:"Troppe ricerche per oggi"},429);
   return J({items:await foodSearch(env,q)})}
  // micronutrienti dei pasti del piano: li chiede l'editor quando il Pro (o chi si fa il piano da sé) salva
  if(p=="ai/meals"&&m=="POST"){if(!env.AI&&!env.GEMINI_API_KEY)return J({e:"off"},404);
   if(!await rl(env,"aim:"+me.id,30,864e5))return J({e:"Troppe stime dei pasti per oggi: riprova domani"},429);
   const ms=Array.isArray(body.meals)?body.meals.slice(0,20).map(x=>({id:cln(String(x&&x.id||"")).slice(0,24),t:cln(String(x&&x.t||"")).slice(0,400),k:+(x&&x.k)||0})):[];
   if(!ms.length)return J({e:"Nessun pasto"},400);
   const mn=isMinor(me.bym);if(mn&&!env.AI)return J({e:"off"},404);const r=await aiMeals(env,ms,{local:mn});
   if(!r)return J({e:"Stima non riuscita: il piano si salva lo stesso"},502);return J({mi:r})}
  if(p=="ai/food"&&m=="POST"){if(!env.AI&&!env.GEMINI_API_KEY)return J({e:"off"},404);
   if(!await rl(env,"ai:"+me.id,60,864e5))return J({e:"Hai usato tutte le analisi di oggi: cerca il cibo nell’elenco"},429);
   const text=String(body.text||"").replace(/\s+/g," ").trim().slice(0,300);if(text.length<2)return J({e:"Scrivi cosa hai mangiato"},400);
   // minorenni: solo Workers AI (i termini di Gemini non ammettono minori di 18 anni)
   const mn=isMinor(me.bym);if(mn&&!env.AI)return J({e:"off"},404);const it=await aiFood(env,text,{local:mn});
   // se nessun modello ha risposto, il motivo tecnico (d) torna al client per capire cosa succede
   if(it&&it.fail){if(env.TEST_LOG)console.log("ai/food",it.err);return J({e:it.quota?"quota":"Non sono riuscito a capire: prova a scriverlo in modo più semplice",...(isAdm?{d:it.err}:{})},it.quota?503:502)}
   return J({ok:1,items:it})}
  if(p=="push/test"&&m=="POST"){const n=await push(env,me.id,"Zeno 🐇","Le notifiche funzionano. Ci sentiamo quando c’è qualcosa da fare.","/",url.host);return J({ok:1,n})}
  // ---- inviti: il cliente accetta
  if(p=="invite/accept"&&m=="POST"){await aud(env,me.id,"invite/accept",body.code);const i=await env.DB.prepare("SELECT * FROM invites WHERE code=?").bind(String(body.code||"")).first();if(!i||i.used_by)return J({e:"Invito non valido o già usato"},404);if(i.pro==me.id)return J({e:"Non puoi accettare un tuo invito"},400);
   const cl=await clash(env,me.id,i.pro,i.scope);if(cl.length&&!body.replace)return J({e:"conflict",conflict:cl.map(c=>({name:c.name,areas:c.areas}))},409);if(cl.length)await cede(env,me.id,cl,i.scope,me.username,url.host);
   await env.DB.prepare("INSERT INTO links(pro,client,scope,status,created) VALUES(?,?,?,'on',?) ON CONFLICT(pro,client) DO UPDATE SET scope=excluded.scope,status='on',pause_by=NULL").bind(i.pro,me.id,i.scope,Date.now()).run();
   await env.DB.prepare("UPDATE invites SET used_by=?,used_at=? WHERE code=?").bind(me.id,Date.now(),i.code).run();
   let d=null;try{d=JSON.parse(i.data||"null")}catch(e){}
   if(d){const pr0=await proOf(env,i.pro);if(d.sub||d.info)await env.DB.prepare("UPDATE links SET sub=?,info=? WHERE pro=? AND client=?").bind(d.sub?JSON.stringify(SUB(d.sub)):null,JSON.stringify(stripHealth(INF(d.info))),i.pro,me.id).run();
    if(d.profile&&i.scope!="m")await env.DB.prepare("UPDATE users SET profile=? WHERE id=?").bind(JSON.stringify(PRF(d.profile)),me.id).run();
    if(d.plan&&typeof d.plan=="object"){const row=await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(me.id).first();let o={};try{o=JSON.parse(row?row.data:"{}")||{}}catch(e){}
     o.plan=mergePlan(o,d.plan,i.scope);o.planRev=(o.planRev||0)+1;o.planBy=pr0&&pr0.name;o.planAt=Date.now();if(Array.isArray(d.habits)&&d.habits.length){o.hb=HB(d.habits);o.planHb=o.planRev}if(!o.v)o.v=3;if(d.sub&&d.sub.start&&o.set){o.set.ps=o.set.ps||d.sub.start}
     await env.DB.prepare("INSERT INTO state(uid,data,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(me.id,JSON.stringify(o),Date.now()).run()}}
   await push(env,i.pro,"Nuovo cliente","@"+me.username+" ha accettato il tuo invito.","/?pro=1",url.host);const pr=await proOf(env,i.pro);return J({ok:1,name:pr&&pr.name})}
  // ---- messaggi tra cliente e professionista
  if(p=="notes"&&m=="GET"){const r=(await env.DB.prepare("SELECT n.*,p.name FROM notes n JOIN pros p ON p.uid=n.pro WHERE n.client=? ORDER BY n.created DESC LIMIT 60").bind(me.id).all()).results||[];await env.DB.prepare("UPDATE notes SET seen=1 WHERE client=? AND dir='p2c'").bind(me.id).run();return J({notes:r})}
  if(p=="note"&&m=="POST"){if(!await rl(env,"nt:"+me.id,60,36e5))return J({e:"Hai inviato troppi messaggi: riprova tra poco"},429);const pro=Number(body.pro),l=await env.DB.prepare("SELECT * FROM links WHERE pro=? AND client=? AND status='on'").bind(pro,me.id).first();if(!l)return J({e:"nf"},404);
   const kind=["dolore","difficolta","domanda","cibo"].includes(body.kind)?body.kind:"domanda",text=String(body.text||"").trim().slice(0,500);if(!text)return J({e:"Scrivi un messaggio"},400);
   await env.DB.prepare("INSERT INTO notes(pro,client,dir,kind,text,created) VALUES(?,?,'c2p',?,?,?)").bind(pro,me.id,kind,text,Date.now()).run();
   await push(env,pro,(kind=="dolore"?"🔴 ":kind=="difficolta"?"🟠 ":"💬 ")+"@"+me.username,text.slice(0,120),"/?pro=1",url.host);return J({ok:1})}
  if(p=="link/stop"&&m=="POST"){await aud(env,me.id,"link/stop",body.pro);await env.DB.prepare("UPDATE links SET status='off',pause_by='c' WHERE pro=? AND client=?").bind(Number(body.pro),me.id).run();return J({ok:1})}
  // ---- account professionista
  if(p=="pro/activate"&&m=="POST"){if(!await rl(env,"pa:"+me.id,10,36e5))return J({e:"Troppi tentativi"},429);await aud(env,me.id,"pro/activate","");if(!(isAdm||(env.PRO_CODE&&eq(String(body.code||""),env.PRO_CODE))))return J({e:"Codice non valido"},403);
   const roles=(Array.isArray(body.roles)?body.roles:[]).filter(r=>r=="pt"||r=="nu").join(",")||"pt",name=String(body.name||me.username).trim().slice(0,60)||me.username;
   await env.DB.prepare("INSERT INTO pros(uid,name,roles,created) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,roles=excluded.roles").bind(me.id,name,roles,Date.now()).run();return J({ok:1})}
  if(p=="pro"||p.startsWith("pro/")){const pr=await proOf(env,me.id);if(!pr)return J({e:"nf"},404);
   if(p=="pro"&&m=="GET"){const cl=(await env.DB.prepare("SELECT l.client id,l.scope,l.status,l.pause_by pb,l.sub,l.info,l.created,(SELECT group_concat(p2.name||'|'||l2.scope,';') FROM links l2 JOIN pros p2 ON p2.uid=l2.pro WHERE l2.client=l.client AND l2.pro<>l.pro AND l2.status='on') team,u.username,u.profile,u.bym,s.data,s.updated,(SELECT COUNT(*) FROM notes n WHERE n.pro=l.pro AND n.client=l.client AND n.dir='c2p' AND n.seen=0) un,(SELECT kind FROM notes n WHERE n.pro=l.pro AND n.client=l.client AND n.dir='c2p' AND n.seen=0 ORDER BY created DESC LIMIT 1) uk FROM links l JOIN users u ON u.id=l.client LEFT JOIN state s ON s.uid=l.client WHERE l.pro=? ORDER BY l.created").bind(me.id).all()).results||[];
    const inv=(await env.DB.prepare("SELECT code,scope,label,created,data FROM invites WHERE pro=? AND used_by IS NULL ORDER BY created DESC").bind(me.id).all()).results||[];
    await dayT(env);const DL=await getDays(env,cl.map(c=>c.id),isoAgo(180));
    const CS=await consMap(env,me.id),XS=await crossFor(env,me.id,cl.filter(c=>c.status=="on").map(c=>({id:c.id,scope:c.scope}))),dp=await env.DB.prepare("SELECT dpa FROM pros WHERE uid=?").bind(me.id).first();
    return J({pro:{name:pr.name,roles:pr.roles,dpa:dp&&dp.dpa?dp.dpa.split("|")[0]:null,dver:DVER},clients:cl.map(c=>({id:c.id,mn:isMinor(c.bym)?1:0,cs:CS[c.id]||{},xs:XS[c.id]||null,username:c.username,scope:c.scope,status:c.status,pb:c.pb,sub:JSON.parse(c.sub||"null"),info:JSON.parse(c.info||"null"),team:(c.team||"").split(";").filter(Boolean).map(x=>{const[n,s]=x.split("|");return{name:n,scope:s}}),since:c.created,updated:c.updated,un:c.un,uk:c.uk,profile:JSON.parse(c.profile||"{}"),state:forPro(c.data,c.scope,DL[c.id])})),invites:inv.map(i=>{let d=null;try{d=JSON.parse(i.data||"null")}catch(e){}return{code:i.code,scope:i.scope,label:i.label,created:i.created,data:d}})})}
   const IDT=b=>{if(!b||typeof b!="object")return null;const d={user:String(b.user||"").toLowerCase().replace(/[^a-z0-9_.-]/g,"").slice(0,32),info:stripHealth(INF(b.info)),sub:b.sub?SUB(b.sub):null,profile:b.profile?PRF(b.profile):null,habits:b.habits?HB(b.habits):null,plan:b.plan&&typeof b.plan=="object"&&typeof b.plan.name=="string"?b.plan:null};return JSON.stringify(d).length<160000?d:false};
   if(p=="pro/invite"&&m=="POST"){const d=IDT(body.data);if(d===false)return J({e:"Piano troppo grande"},413);if(d&&d.user&&await env.DB.prepare("SELECT 1 FROM users WHERE username=?").bind(d.user).first())d.user="";
    const c=code();await env.DB.prepare("INSERT INTO invites(code,pro,scope,label,created,data) VALUES(?,?,?,?,?,?)").bind(c,me.id,SC(body.scope),String(body.label||(d&&d.info.name)||"").trim().slice(0,40),Date.now(),d?JSON.stringify(d):null).run();return J({ok:1,code:c,user:d&&d.user})}
   if(p=="pro/invite/data"&&m=="POST"){const d=IDT(body.data);if(!d)return J({e:"Dati non validi"},400);const r=await env.DB.prepare("UPDATE invites SET data=?,label=COALESCE(NULLIF(?,''),label) WHERE code=? AND pro=? AND used_by IS NULL").bind(JSON.stringify(d),d.info.name,String(body.code||""),me.id).run();return r.meta&&r.meta.changes?J({ok:1}):J({e:"Invito non trovato"},404)}
   if(p=="pro/invite/del"&&m=="POST"){await env.DB.prepare("DELETE FROM invites WHERE code=? AND pro=? AND used_by IS NULL").bind(String(body.code||""),me.id).run();return J({ok:1})}
   if(p=="pro/grant"&&m=="POST"){if(!isAdm)return J({e:"Solo l’amministratore"},403);await aud(env,me.id,"pro/grant",body.u);const cu=await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind(String(body.u||"").toLowerCase().trim()).first();if(!cu)return J({e:"Utente non trovato"},404);
    const roles=(Array.isArray(body.roles)?body.roles:[]).filter(r=>r=="pt"||r=="nu").join(",")||"pt",name=String(body.name||cu.username).trim().slice(0,60)||cu.username;
    await env.DB.prepare("INSERT INTO pros(uid,name,roles,created) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,roles=excluded.roles").bind(cu.id,name,roles,Date.now()).run();
    await push(env,cu.id,"🧑‍🏫 Pannello Pro attivo","Apri l’app: in alto trovi il Pannello Pro per seguire i tuoi clienti.","/?pro=1",url.host);return J({ok:1})}
   if(p=="pro/self"&&m=="POST"){await env.DB.prepare("INSERT INTO links(pro,client,scope,status,created) VALUES(?,?,'wm','on',?) ON CONFLICT(pro,client) DO UPDATE SET status='on'").bind(me.id,me.id,Date.now()).run();return J({ok:1})}
   if(p=="pro/add"&&m=="POST"){if(!isAdm)return J({e:"Solo l’amministratore può collegare utenti senza invito"},403);await aud(env,me.id,"pro/add",body.u);const cu=await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind(String(body.u||"").toLowerCase().trim()).first();if(!cu)return J({e:"Utente non trovato"},404);
    const cl=await clash(env,cu.id,me.id,SC(body.scope));if(cl.length)return J({e:"Per "+[...new Set(cl.flatMap(c=>c.areas))].map(k=>ARN[k]).join(" e ")+" è già seguito da "+cl.map(c=>c.name).join(", ")+". Mandagli un invito: sceglierà lui."},409);
    await env.DB.prepare("INSERT INTO links(pro,client,scope,status,created) VALUES(?,?,?,'on',?) ON CONFLICT(pro,client) DO UPDATE SET scope=excluded.scope,status='on',pause_by=NULL").bind(me.id,cu.id,SC(body.scope),Date.now()).run();
    if(cu.id!=me.id)await push(env,cu.id,"🤝 "+pr.name,"Ora ti segue su Gino Fit: lo trovi in Impostazioni › Il tuo team.","/",url.host);return J({ok:1})}
   const cid=Number(body.client||url.searchParams.get("c")),lk=await env.DB.prepare("SELECT * FROM links WHERE pro=? AND client=?").bind(me.id,cid).first();if(!lk)return J({e:"nf"},404);
   if(p=="pro/notes"&&m=="GET"){const r=(await env.DB.prepare("SELECT * FROM notes WHERE pro=? AND client=? ORDER BY created DESC LIMIT 60").bind(me.id,cid).all()).results||[];await env.DB.prepare("UPDATE notes SET seen=1 WHERE pro=? AND client=? AND dir='c2p'").bind(me.id,cid).run();return J({notes:r})}
   if(p=="pro/msg"&&m=="POST"){if(lk.status!="on")return J({e:"Collegamento non attivo"},400);if(!await rl(env,"pm:"+me.id,200,36e5))return J({e:"Troppi messaggi: riprova tra poco"},429);const text=String(body.text||"").trim().slice(0,500);if(!text)return J({e:"Scrivi un messaggio"},400);await env.DB.prepare("INSERT INTO notes(pro,client,dir,kind,text,created) VALUES(?,?,'p2c','msg',?,?)").bind(me.id,cid,text,Date.now()).run();
    await push(env,cid,"💬 "+pr.name,text.slice(0,120),"/?msg=1",url.host);return J({ok:1})}
   if(p=="pro/plan"&&m=="POST"){await aud(env,me.id,"pro/plan",cid);if(lk.status!="on")return J({e:"Collegamento in pausa"},400);if(expd(lk.sub))return J({e:"Abbonamento scaduto: rinnovalo per modificare il piano"},403);const np=body.plan;const raw=JSON.stringify(np||null);
    if(!np||typeof np!="object"||typeof np.name!="string"||raw.length>150000)return J({e:"Piano non valido"},400);
    const row=await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(cid).first();let o={};try{o=JSON.parse(row?row.data:"{}")}catch(e){}
    const out=mergePlan(o,np,lk.scope);
    // il piano vecchio resta finché il cliente non ha fissato i punteggi dei giorni passati (planPrevFreeze nell'app)
    if(o.plan&&!o.planPrev){o.planPrev=o.plan;if(o.hb)o.hbPrev=o.hb}
    o.plan=out;o.planRev=(o.planRev||0)+1;o.planBy=pr.name;o.planAt=Date.now();if(Array.isArray(body.habits)){o.hb=body.habits.slice(0,20).map(h=>({id:String(h.id||"h"+Math.random().toString(36).slice(2,7)).slice(0,12),n:String(h.n||"Abitudine").slice(0,44),i:String(h.i||"✳️").slice(0,4)}));o.planHb=o.planRev}
    if(!o.v){o.v=3}
    await env.DB.prepare("INSERT INTO state(uid,data,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(cid,JSON.stringify(o),Date.now()).run();
    if(cid!=me.id)await push(env,cid,"📋 "+pr.name,"Ho aggiornato il tuo piano: aprilo per vedere le novità.","/",url.host);return J({ok:1,planRev:o.planRev})}
   if(p=="pro/profile"&&m=="POST"){await aud(env,me.id,"pro/profile",cid);if(lk.status!="on"||lk.scope=="m")return J({e:"Non segui l’allenamento di questo cliente"},403);await env.DB.prepare("UPDATE users SET profile=? WHERE id=?").bind(JSON.stringify(PRF(body)),cid).run();return J({ok:1})}
   if(p=="pro/sub"&&m=="POST"){await aud(env,me.id,"pro/sub",cid);const s=body.sub===null?null:SUB(body.sub);await env.DB.prepare("UPDATE links SET sub=?,info=COALESCE(?,info) WHERE pro=? AND client=?").bind(s?JSON.stringify(s):null,body.info?JSON.stringify(INFM(lk.info,stripHealth({...body.info}))):null,me.id,cid).run();
    if(s&&cid!=me.id&&body.notify)await push(env,cid,"✅ "+pr.name,"Percorso rinnovato"+(s.end?" fino al "+s.end.split("-").reverse().join("/"):"")+".","/",url.host);return J({ok:1})}
   if(p=="pro/info"&&m=="POST"){await aud(env,me.id,"pro/info",cid);if(!body.info||typeof body.info!="object")return J({e:"Dati non validi"},400);const bi={...body.info},hg=await healthGate(env,me.id,cid,lk.scope,bi);if(hg)return J({e:hg},403);const inf=INFM(lk.info,bi);if(JSON.stringify(inf).length>120000)return J({e:"Cartella troppo grande: togli qualche misura vecchia"},413);await env.DB.prepare("UPDATE links SET info=? WHERE pro=? AND client=?").bind(JSON.stringify(inf),me.id,cid).run();return J({ok:1,info:inf})}
   if(p=="pro/link"&&m=="POST"){if(body.status=="off"){await env.DB.prepare("UPDATE links SET status='off',pause_by='p' WHERE pro=? AND client=?").bind(me.id,cid).run();return J({ok:1})}
    if(lk.pause_by=="c")return J({e:"Il cliente ha interrotto il collegamento: per riprendere mandagli un nuovo invito."},403);
    const cl=await clash(env,cid,me.id,lk.scope);if(cl.length)return J({e:"Nel frattempo "+cl.map(c=>c.name).join(", ")+" segue questo cliente per "+[...new Set(cl.flatMap(c=>c.areas))].map(k=>ARN[k]).join(" e ")+"."},409);
    await env.DB.prepare("UPDATE links SET status='on',pause_by=NULL WHERE pro=? AND client=?").bind(me.id,cid).run();return J({ok:1})}
   return J({e:"nf"},404)}
  if(p=="state"&&m=="PUT"){let back=null;await dayT(env);const ex=await env.DB.prepare("SELECT data FROM state WHERE uid=?").bind(me.id).first();
   // il diario arriva a giorni (logd: solo quelli cambiati); i client vecchi mandano ancora tutto in log
   let logd=body.logd&&typeof body.logd=="object"?body.logd:null;if(body.log&&typeof body.log=="object")logd={...body.log,...(logd||{})};delete body.logd;delete body.log;
   let o0=null;if(ex){try{o0=JSON.parse(ex.data)||{}}catch(e){o0={}}o0=await migLog(env,me.id,o0)}
   const nd=logd?await putDays(env,me.id,logd):0;
   // impostazioni, abitudini, pesi, piano…: un dispositivo con dati più vecchi non sovrascrive quelli più nuovi
   if(o0&&(+o0._t||0)>(+body._t||0))return J({ok:1,days:nd,stale:1});
   // se il professionista ha aggiornato il piano dopo l'ultima lettura del cliente, il piano del server vince
   if(o0){const o=o0;if((o.planRev||0)>(body.planRev||0)){body.plan=o.plan;body.planRev=o.planRev;body.planBy=o.planBy;body.planAt=o.planAt;if(o.planHb){body.hb=o.hb;body.planHb=o.planHb}if(o.planPrev&&!body.planPrev){body.planPrev=o.planPrev;body.hbPrev=o.hbPrev}back={plan:o.plan,planRev:o.planRev,planBy:o.planBy,planAt:o.planAt,hb:o.planHb?o.hb:null}}}
   const d=JSON.stringify(body);if(d.length>900000)return J({e:"big"},413);await env.DB.prepare("INSERT INTO state(uid,data,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,updated=excluded.updated").bind(me.id,d,Date.now()).run();return J({ok:1,days:nd,...(back||{})})}
  if(p=="profile"&&m=="PUT"){const pr=PRF(body);await env.DB.prepare("UPDATE users SET profile=? WHERE id=?").bind(JSON.stringify(pr),me.id).run();return J({ok:1})}
  if(p=="logout"&&m=="POST"){const t=sidOf(req);if(t)await env.DB.prepare("DELETE FROM sessions WHERE th=?").bind(await sha(t)).run();const r=J({ok:1});clearCk().forEach(c=>r.headers.append("set-cookie",c));return r}
  return J({e:"nf"},404);
 }catch(e){if(env.TEST_LOG)console.error(e);return J({e:"server",m:"Qualcosa non ha funzionato dalla nostra parte: riprova tra poco"},500)}
}
