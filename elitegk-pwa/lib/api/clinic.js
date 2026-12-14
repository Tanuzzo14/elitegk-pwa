// Dati sanitari: consensi, accordo di trattamento (art. 28 GDPR), allegati, accesso in lettura per l'équipe.
// Regole fisse:
//  · la cartella nutrizionale (info.clin) esiste solo sui collegamenti con l'alimentazione (scope m o wm);
//  · la scheda atletica (info.ath) solo su quelli con l'allenamento (scope w o wm);
//  · nessuna delle due si scrive senza consenso valido del cliente e senza accordo firmato dal professionista;
//  · il cliente non riceve mai i contenuti clinici: solo lo stato dei consensi e la data del prossimo controllo.
//  · allegati e accessi in sola lettura hanno un'area: "clin" (cartella nutrizionale) o "ath" (scheda atletica e riabilitazione);
//    ognuna vale solo con il proprio ambito, il proprio consenso e l'approvazione del cliente.
//  · ogni accesso ha una password generata dal server al momento (salvata solo come hash PBKDF2): senza password non si vede niente;
//    5 tentativi sbagliati = blocco di 1 ora per quell'accesso e per quell'indirizzo IP. Gli accessi creati prima della password non valgono più.
//  · dopo la password il server dà un gettone di visione (2 ore) per i documenti e per rispondere;
//  · chi ha l'accesso può rispondere al consulto (tabella share_ind, entrambe le aree): la risposta la legge solo il professionista, la scheda non cambia da sola.
import {J} from "./http.js";
import {b64,sha,who,pb,ub,eq} from "./auth.js";
import {rl,aud} from "./db.js";
import {push} from "./push.js";

export const CVER="2026-11-1";   // versione dell'informativa e del consenso mostrati al cliente
export const DVER="2026-11-1";   // versione dell'accordo di trattamento per i professionisti
// tipo di dato → area che il collegamento deve includere ("*" = qualunque)
// clin cartella nutrizionale · ath scheda atletica · tn nota per l'allenamento (nutrizionista → PT)
// pn nota per il nutrizionista (PT → nutrizionista) · meas misure corporee condivise tra i professionisti del cliente
const KINDS={clin:"m",ath:"w",tn:"m",pn:"w",meas:"*"};
const KNAME={clin:"cartella nutrizionale",ath:"scheda atletica",tn:"nota per l’allenamento",pn:"nota per il nutrizionista",meas:"condivisione delle misure"};
const okScope=(kind,scope)=>KINDS[kind]=="*"||scope=="wm"||scope==KINDS[kind];
const has=(sc,a)=>sc=="wm"||sc==a;
const FMAX=10*1024*1024,FCOUNT=80,FTOT=150*1024*1024;
const ROLES=["dietologo","endocrinologo","diabetologo","biologo","dietista","psicologo","mmg","cardiologo","gastro","chirurgo","fisio","pt","medsport","osteo","prep","altro"];
const SECS=["an","meds","bia","labs","vis","goal","files"];
const SECSA=["inj","tests","bia","note","files"];   // scheda atletica: infortuni, test, misure, note del preparatore, documenti
const AREA=a=>a=="ath"?"ath":"clin";
// archivio dei file: Workers KV (binding FILES_KV, gratuito fino a 1 GB) oppure R2 (binding FILES). Nessuno dei due → allegati spenti.
function store(env){
 if(env.FILES_KV)return{put:(k,u,ct)=>env.FILES_KV.put(k,u,{metadata:{ct}}),get:async k=>{const r=await env.FILES_KV.getWithMetadata(k,{type:"arrayBuffer"});return r&&r.value?r.value:null},del:k=>env.FILES_KV.delete(k)};
 if(env.FILES)return{put:(k,u,ct)=>env.FILES.put(k,u,{httpMetadata:{contentType:ct}}),get:async k=>{const o=await env.FILES.get(k);return o?o.body:null},del:k=>env.FILES.delete(k)};
 return null}

let ready=false;
export async function ctables(env){if(ready)return;
 for(const q of["CREATE TABLE IF NOT EXISTS consent_log(id INTEGER PRIMARY KEY AUTOINCREMENT,client INTEGER NOT NULL,pro INTEGER NOT NULL,kind TEXT NOT NULL,ver TEXT,act TEXT NOT NULL,at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS consent_cp ON consent_log(client,pro,kind)",
  "CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY,pro INTEGER NOT NULL,client INTEGER NOT NULL,name TEXT,mime TEXT,size INTEGER,d TEXT,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS shares(id TEXT PRIMARY KEY,hash TEXT UNIQUE NOT NULL,pro INTEGER NOT NULL,client INTEGER NOT NULL,role TEXT,name TEXT,secs TEXT,exp INTEGER,created INTEGER,st TEXT NOT NULL DEFAULT 'ask',revoked INTEGER,views INTEGER DEFAULT 0,last INTEGER)",
  "CREATE TABLE IF NOT EXISTS share_log(id INTEGER PRIMARY KEY AUTOINCREMENT,share TEXT NOT NULL,act TEXT,at INTEGER)",
  "CREATE TABLE IF NOT EXISTS share_ind(id INTEGER PRIMARY KEY AUTOINCREMENT,share TEXT NOT NULL,pro INTEGER NOT NULL,client INTEGER NOT NULL,text TEXT,created INTEGER,seen INTEGER DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS share_view(h TEXT PRIMARY KEY,share TEXT NOT NULL,exp INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS share_fail(k TEXT PRIMARY KEY,n INTEGER NOT NULL,t INTEGER NOT NULL)"])await env.DB.prepare(q).run();
 for(const q of["ALTER TABLE pros ADD COLUMN dpa TEXT","ALTER TABLE files ADD COLUMN area TEXT","ALTER TABLE shares ADD COLUMN area TEXT","ALTER TABLE shares ADD COLUMN pws TEXT","ALTER TABLE shares ADD COLUMN pwh TEXT"])try{await env.DB.prepare(q).run()}catch(e){}
 ready=true}

// stato attuale dei consensi: ultimo atto per (cliente, professionista, tipo)
async function lastAct(env,client,pro,kind){return await env.DB.prepare("SELECT act,ver,at FROM consent_log WHERE client=? AND pro=? AND kind=? ORDER BY id DESC LIMIT 1").bind(client,pro,kind).first()}
export async function consOk(env,client,pro,kind){const r=await lastAct(env,client,pro,kind);return!!(r&&r.act=="ok"&&r.ver==CVER)}
const stOf=r=>!r?null:r.act=="ok"?(r.ver==CVER?"ok":"old"):r.act; // ok, old (testo cambiato), ask, rev, no
// mappa client → {clin:{st,at}, ath:{st,at}} per tutti i clienti di un professionista
export async function consMap(env,pro){await ctables(env);const R=(await env.DB.prepare("SELECT c.client,c.kind,c.act,c.ver,c.at FROM consent_log c JOIN (SELECT MAX(id) id FROM consent_log WHERE pro=? GROUP BY client,kind) x ON x.id=c.id").bind(pro).all()).results||[];
 const o={};for(const r of R){(o[r.client]=o[r.client]||{})[r.kind]={st:stOf(r),at:r.at}}return o}
export async function dpaOk(env,pro){const r=await env.DB.prepare("SELECT dpa FROM pros WHERE uid=?").bind(pro).first();return!!(r&&r.dpa&&r.dpa.split("|")[0]==DVER)}
// per il cliente: consensi e richieste, data del prossimo controllo (mai il contenuto della cartella), condivisioni da approvare
export async function forClient(env,uid){await ctables(env);
 const L=(await env.DB.prepare("SELECT l.pro,l.scope,l.info,p.name FROM links l JOIN pros p ON p.uid=l.pro WHERE l.client=? AND l.status='on' AND l.pro<>l.client").bind(uid).all()).results||[];
 const out=[];for(const l of L){const c={pro:l.pro,name:l.name,k:{}};for(const kind of Object.keys(KINDS))if(okScope(kind,l.scope)){const r=await lastAct(env,uid,l.pro,kind);if(r||kind=='clin'||kind=='ath')c.k[kind]={st:stOf(r),at:r?r.at:null}}
  let inf={};try{inf=JSON.parse(l.info||"{}")||{}}catch(e){}if(okScope("clin",l.scope)&&inf.clin&&/^\d{4}-\d{2}-\d{2}$/.test(inf.clin.next||""))c.next=inf.clin.next;out.push(c)}
 const S=(await env.DB.prepare("SELECT s.id,s.pro,s.role,s.name,s.secs,s.exp,s.st,s.area,p.name pn FROM shares s JOIN pros p ON p.uid=s.pro WHERE s.client=? AND s.revoked IS NULL AND s.exp>?").bind(uid,Date.now()).all()).results||[];
 return{cons:out,cver:CVER,shares:S.map(s=>({id:s.id,pro:s.pro,pn:s.pn,role:s.role,name:s.name,secs:JSON.parse(s.secs||"[]"),exp:s.exp,st:s.st,area:AREA(s.area)}))}}
// toglie i dati clinici da info quando chi scrive non ne ha diritto
export function stripHealth(info){if(info&&typeof info=="object"){delete info.clin;delete info.ath}return info}
// controllo prima di scrivere info: restituisce un messaggio d'errore o null
export async function healthGate(env,pro,client,scope,info){if(!info||typeof info!="object")return null;
 if(info.tn!==undefined){if(!has(scope,"m"))return"La nota per l’allenamento la scrive chi segue l’alimentazione";if(!await dpaOk(env,pro))return"Prima accetta l’accordo sul trattamento dei dati";if(!await consOk(env,client,pro,"clin"))return"Serve il consenso del cliente: chiedilo dalla scheda"}
 for(const kind of["clin","ath"])if(info[kind]!==undefined){
  if(!okScope(kind,scope))return kind=="clin"?"La cartella nutrizionale si usa solo se segui l’alimentazione di questo cliente":"La scheda atletica si usa solo se segui l’allenamento di questo cliente";
  if(!await dpaOk(env,pro))return"Prima accetta l’accordo sul trattamento dei dati";
  if(!await consOk(env,client,pro,kind))return"Serve il consenso del cliente: chiedilo dalla scheda"}
 return null}

// ---------- file: tipo vero dai primi byte e rimozione dei metadati delle foto ----------
function sniff(u){if(u.length>5&&u[0]==0x25&&u[1]==0x50&&u[2]==0x44&&u[3]==0x46&&u[4]==0x2d)return"application/pdf";
 if(u.length>3&&u[0]==0xff&&u[1]==0xd8&&u[2]==0xff)return"image/jpeg";
 if(u.length>8&&u[0]==0x89&&u[1]==0x50&&u[2]==0x4e&&u[3]==0x47&&u[4]==0x0d&&u[5]==0x0a&&u[6]==0x1a&&u[7]==0x0a)return"image/png";return null}
// JPEG: toglie i segmenti APP1..APP15 (EXIF con GPS, XMP) e i commenti; tiene APP0 (JFIF) e il resto
export function stripJpeg(u){const out=[u.subarray(0,2)];let i=2;while(i+4<=u.length){if(u[i]!=0xff)return null;const mk=u[i+1];
  if(mk==0xda){out.push(u.subarray(i));break}if(mk==0xd9){out.push(u.subarray(i,i+2));break}if(mk>=0xd0&&mk<=0xd7||mk==0x01){out.push(u.subarray(i,i+2));i+=2;continue}
  const len=(u[i+2]<<8)|u[i+3];if(len<2||i+2+len>u.length)return null;const drop=(mk>=0xe1&&mk<=0xef)||mk==0xfe;if(!drop)out.push(u.subarray(i,i+2+len));i+=2+len}
 const n=out.reduce((a,b)=>a+b.length,0),r=new Uint8Array(n);let o=0;for(const b of out){r.set(b,o);o+=b.length}return r}
// PNG: toglie i blocchi di testo e i metadati EXIF
export function stripPng(u){const out=[u.subarray(0,8)];let i=8;const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);
 while(i+12<=u.length){const len=dv.getUint32(i),t=String.fromCharCode(u[i+4],u[i+5],u[i+6],u[i+7]);if(i+12+len>u.length)return null;
  if(!["tEXt","iTXt","zTXt","eXIf","tIME"].includes(t))out.push(u.subarray(i,i+12+len));i+=12+len;if(t=="IEND")break}
 const n=out.reduce((a,b)=>a+b.length,0),r=new Uint8Array(n);let o=0;for(const b of out){r.set(b,o);o+=b.length}return r}
const fid=()=>b64(crypto.getRandomValues(new Uint8Array(12))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const okD=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||""));
const fname=s=>String(s||"referto").replace(/[^\p{L}\p{N} ._()-]/gu,"").trim().slice(0,80)||"referto";
const FH={"x-content-type-options":"nosniff","cache-control":"private, no-store","content-security-policy":"sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'","referrer-policy":"no-referrer","x-robots-tag":"noindex"};
async function link(env,pro,client){return await env.DB.prepare("SELECT * FROM links WHERE pro=? AND client=?").bind(pro,client).first()}
async function delFiles(env,where,args){const F=(await env.DB.prepare("SELECT id,client FROM files WHERE "+where).bind(...args).all()).results||[];
 {const S=store(env);if(S)for(const f of F){try{await S.del("c/"+f.client+"/"+f.id)}catch(e){}}}await env.DB.prepare("DELETE FROM files WHERE "+where).bind(...args).run();return F.length}
// cancellazione dell'account: tutto ciò che riguarda questa persona, come cliente o come professionista
export async function wipeUser(env,id){await ctables(env);await delFiles(env,"client=? OR pro=?",[id,id]);
 for(const q of["DELETE FROM share_log WHERE share IN (SELECT id FROM shares WHERE client=? OR pro=?)","DELETE FROM share_view WHERE share IN (SELECT id FROM shares WHERE client=? OR pro=?)","DELETE FROM share_ind WHERE client=? OR pro=?","DELETE FROM shares WHERE client=? OR pro=?","DELETE FROM consent_log WHERE client=? OR pro=?"])await env.DB.prepare(q).bind(id,id).run()}

// ---------- richieste che non passano dalla lettura JSON (upload) o senza login (link dell'équipe) ----------
export async function clinicEarly(env,req,url,p,m,ip){
 if(p=="pro/file/up"&&m=="PUT"){const me=await who(env,req);if(!me)return J({e:"auth"},401);await ctables(env);
  if(!store(env))return J({e:"Gli allegati non sono ancora attivi su questo server"},503);
  if(!await rl(env,"fu:"+me.id,60,36e5))return J({e:"Troppi caricamenti: riprova tra poco"},429);
  const cid=Number(url.searchParams.get("c")),lk=await link(env,me.id,cid),area=AREA(url.searchParams.get("a"));if(!lk||lk.status!="on")return J({e:"nf"},404);
  const g=await healthGate(env,me.id,cid,lk.scope,{[area]:1});if(g)return J({e:g},403);
  const cl=+(req.headers.get("content-length")||0);if(cl>FMAX)return J({e:"File troppo grande: massimo 10 MB"},413);
  let u=new Uint8Array(await req.arrayBuffer());if(u.length>FMAX)return J({e:"File troppo grande: massimo 10 MB"},413);if(u.length<16)return J({e:"File vuoto"},400);
  const mime=sniff(u);if(!mime)return J({e:"Si possono caricare solo PDF, JPG o PNG"},415);
  if(mime=="image/jpeg")u=stripJpeg(u);else if(mime=="image/png")u=stripPng(u);if(!u)return J({e:"Immagine danneggiata"},400);
  const tot=await env.DB.prepare("SELECT COUNT(*) n,COALESCE(SUM(size),0) s FROM files WHERE client=? AND pro=?").bind(cid,me.id).first();
  if(tot.n>=FCOUNT||tot.s+u.length>FTOT)return J({e:"Spazio per gli allegati di questo cliente esaurito: togli qualche file vecchio"},413);
  const id=fid(),d=okD(url.searchParams.get("d"))?url.searchParams.get("d"):new Date().toISOString().slice(0,10),name=fname(url.searchParams.get("n"));
  await store(env).put("c/"+cid+"/"+id,u,mime);
  await env.DB.prepare("INSERT INTO files(id,pro,client,name,mime,size,d,created,area) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,me.id,cid,name,mime,u.length,d,Date.now(),area).run();
  await aud(env,me.id,"file/up",cid);return J({ok:1,file:{id,name,mime,size:u.length,d}})}
 if(p=="share"&&m=="GET"){await ctables(env);if(!await rl(env,"sh:"+ip,120,36e5))return J({e:"Troppe richieste"},429);
  // prima della password si dice solo chi ha mandato il link e a chi: nessun dato del cliente
  const s=await shareOf(env,url.searchParams.get("t"));if(!s)return J({e:"Link non valido, scaduto o revocato"},404);
  if(!s.pwh)return J({e:"Questo link è stato creato prima delle password e non vale più: chiedi a "+s.pn+" un link nuovo."},410);
  return J({pw:1,to:s.name,pro:s.pn,exp:s.exp},200,{"x-robots-tag":"noindex","referrer-policy":"no-referrer"})}
 if(p=="share/file"&&m=="GET"){await ctables(env);if(!await rl(env,"sh:"+ip,120,36e5))return J({e:"Troppe richieste"},429);
  const s=await shareOf(env,url.searchParams.get("t"));if(!s||!JSON.parse(s.secs||"[]").includes("files")||!await viewOk(env,s,url.searchParams.get("v")))return J({e:"nf"},404);
  return await fileOut(env,s.pro,s.client,url.searchParams.get("f"),s.id,AREA(s.area))}
 return null}
// password dell'accesso: due parole facili da dettare e quattro cifre (es. VERDE-LUPO-4821), estratte senza distorsioni
const PWW=["ROSSO","VERDE","BLU","GIALLO","NERO","BIANCO","VIOLA","ARANCIO","AZZURRO","GRIGIO","LUPO","ORSO","GATTO","CANE","VOLPE","AQUILA","DELFINO","LEONE","TIGRE","CAVALLO","MARE","SOLE","LUNA","MONTE","FIUME","BOSCO","PRATO","VENTO","NEVE","FUOCO"];
function rnd(n){const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}
export function sharePw(){let a=rnd(PWW.length),b=rnd(PWW.length);while(b==a)b=rnd(PWW.length);return PWW[a]+"-"+PWW[b]+"-"+String(rnd(10000)).padStart(4,"0")}
const pwNorm=v=>String(v||"").toUpperCase().replace(/[^A-Z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);
async function failN(env,k){const r=await env.DB.prepare("SELECT n,t FROM share_fail WHERE k=?").bind(k).first();return r&&Date.now()-r.t<36e5?r.n:0}
async function failAdd(env,k){const now=Date.now(),r=await env.DB.prepare("SELECT n,t FROM share_fail WHERE k=?").bind(k).first(),n=r&&now-r.t<36e5?r.n+1:1;await env.DB.prepare("INSERT INTO share_fail(k,n,t) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET n=excluded.n,t=excluded.t").bind(k,n,now).run();return n}
async function viewOk(env,s,v){v=String(v||"");if(!/^[A-Za-z0-9_-]{20,60}$/.test(v))return false;const r=await env.DB.prepare("SELECT exp FROM share_view WHERE h=? AND share=?").bind(await sha("view:"+v),s.id).first();return !!(r&&r.exp>Date.now())}
// POST share/open {t, pw}: con la password giusta restituisce le sezioni scelte e un gettone di visione di 2 ore
export async function shareOpen(env,body,ip){await ctables(env);
 const s=await shareOf(env,body.t);if(!s)return J({e:"Link non valido, scaduto o revocato"},404);
 if(!s.pwh)return J({e:"Questo link è stato creato prima delle password e non vale più: chiedi a "+s.pn+" un link nuovo."},410);
 const ks="s:"+s.id,ki="ip:"+ip;if(await failN(env,ks)>=5||await failN(env,ki)>=5)return J({e:"Troppi tentativi sbagliati: riprova tra un’ora."},429);
 if(!eq(await pb(pwNorm(body.pw),ub(s.pws)),s.pwh)){const n=Math.max(await failAdd(env,ks),await failAdd(env,ki));await env.DB.prepare("INSERT INTO share_log(share,act,at) VALUES(?,?,?)").bind(s.id,"pw-no",Date.now()).run();
  return J({e:n>=5?"Troppi tentativi sbagliati: riprova tra un’ora.":"Password non corretta. Tentativi rimasti: "+(5-n)+"."},n>=5?429:401)}
 await env.DB.prepare("DELETE FROM share_fail WHERE k=?").bind(ks).run();
 const v=b64(crypto.getRandomValues(new Uint8Array(24))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
 await env.DB.prepare("DELETE FROM share_view WHERE exp<?").bind(Date.now()).run();
 await env.DB.prepare("INSERT INTO share_view(h,share,exp) VALUES(?,?,?)").bind(await sha("view:"+v),s.id,Date.now()+2*36e5).run();
 await env.DB.prepare("UPDATE shares SET views=views+1,last=? WHERE id=?").bind(Date.now(),s.id).run();await env.DB.prepare("INSERT INTO share_log(share,act,at) VALUES(?,?,?)").bind(s.id,"view",Date.now()).run();
 return J({...await shareData(env,s),v},200,{"x-robots-tag":"noindex","referrer-policy":"no-referrer","cache-control":"no-store"})}
async function shareData(env,s){
  const secs=JSON.parse(s.secs||"[]"),inf=JSON.parse(s.info||"{}")||{},c=inf.clin||{},o={},area=AREA(s.area);
  if(area=="ath"){const a=inf.ath||{};if(secs.includes("inj"))o.inj=a.inj||[];if(secs.includes("tests")){o.tests=a.tests||[];o.ct=a.ct||[]}if(secs.includes("bia"))o.bia=a.bia||[];if(secs.includes("note"))o.note=a.note||"";
   if(secs.includes("files"))o.files=((await env.DB.prepare("SELECT id,name,mime,size,d FROM files WHERE pro=? AND client=? AND area='ath' ORDER BY d DESC").bind(s.pro,s.client).all()).results)||[];
   o.ind=((await env.DB.prepare("SELECT text,created FROM share_ind WHERE share=? ORDER BY created DESC LIMIT 20").bind(s.id).all()).results)||[];
   return {ok:1,area,who:{name:inf.name||s.username,pro:s.pn,role:s.role,to:s.name,exp:s.exp},secs,ath:o}}
  if(secs.includes("an")){o.h=c.h??null;o.an=c.an||{};o.dx=c.dx||""}if(secs.includes("meds"))o.meds=c.meds||[];if(secs.includes("bia"))o.bia=c.bia||[];if(secs.includes("labs"))o.labs=c.labs||[];
  if(secs.includes("vis")){o.vis=c.vis||[];o.next=c.next||null}if(secs.includes("goal"))o.goal=c.goal||{};
  if(secs.includes("an")||secs.includes("goal")){o.lim=inf.lim||"";o.fp=inf.fp?{t:inf.fp.t||[]}:null}
  if(secs.includes("files"))o.files=((await env.DB.prepare("SELECT id,name,mime,size,d FROM files WHERE pro=? AND client=? AND COALESCE(area,'clin')='clin' ORDER BY d DESC").bind(s.pro,s.client).all()).results)||[];
  const ind=((await env.DB.prepare("SELECT text,created FROM share_ind WHERE share=? ORDER BY created DESC LIMIT 20").bind(s.id).all()).results)||[];
  return {ok:1,area,who:{name:inf.name||s.username,pro:s.pn,role:s.role,to:s.name,exp:s.exp},secs,clin:o,ind}}
// POST share/ind {t, v, text}: risposta al consulto di chi ha l'accesso (entrambe le aree). La legge solo il professionista.
export async function shareInd(env,body,ip,host){await ctables(env);if(!await rl(env,"si:"+ip,20,864e5))return J({e:"Troppe risposte oggi"},429);
 const s=await shareOf(env,body.t);if(!s||!s.pwh||!await viewOk(env,s,body.v))return J({e:"Accesso scaduto: riapri il link e inserisci la password"},404);
 const text=String(body.text||"").replace(/\s+$/,"").trim().slice(0,1500);if(text.length<3)return J({e:"Scrivi la risposta"},400);
 const n=await env.DB.prepare("SELECT COUNT(*) n FROM share_ind WHERE share=? AND created>?").bind(s.id,Date.now()-864e5).first();if(n&&n.n>=10)return J({e:"Troppe risposte oggi su questo accesso"},429);
 await env.DB.prepare("INSERT INTO share_ind(share,pro,client,text,created) VALUES(?,?,?,?,?)").bind(s.id,s.pro,s.client,text,Date.now()).run();await env.DB.prepare("INSERT INTO share_log(share,act,at) VALUES(?,?,?)").bind(s.id,"ind",Date.now()).run();
 await push(env,s.pro,"🩺 "+s.name,"Ha risposto al consulto su "+(s.username?"@"+s.username:"un cliente")+". La trovi nella sua "+(AREA(s.area)=="ath"?"scheda atletica":"cartella")+".","/?pro=1",host);return J({ok:1})}
async function shareOf(env,t){t=String(t||"");if(!/^[A-Za-z0-9_-]{30,60}$/.test(t))return null;const h=await sha("share:"+t);
 const s=await env.DB.prepare("SELECT s.*,l.info,l.status,l.scope,u.username,p.name pn FROM shares s JOIN links l ON l.pro=s.pro AND l.client=s.client JOIN users u ON u.id=s.client JOIN pros p ON p.uid=s.pro WHERE s.hash=?").bind(h).first();
 const a=s?AREA(s.area):"clin";if(!s||s.revoked||s.exp<Date.now()||s.st!="ok"||s.status!="on"||!okScope(a,s.scope))return null;if(!await consOk(env,s.client,s.pro,a))return null;return s}
async function fileOut(env,pro,client,id,share,area){const S=store(env);if(!S)return J({e:"off"},503);const f=await env.DB.prepare("SELECT * FROM files WHERE id=? AND pro=? AND client=?").bind(String(id||""),pro,client).first();if(!f||(area&&AREA(f.area)!=area))return J({e:"nf"},404);
 const o=await S.get("c/"+client+"/"+f.id);if(!o)return J({e:"nf"},404);if(share)await env.DB.prepare("INSERT INTO share_log(share,act,at) VALUES(?,?,?)").bind(share,"file",Date.now()).run();
 return new Response(o,{headers:{...FH,"content-type":f.mime,"content-disposition":`inline; filename="${encodeURIComponent(f.name)}${f.mime=="application/pdf"?".pdf":f.mime=="image/png"?".png":".jpg"}"`}})}

// ---------- richieste con login (dopo la lettura del corpo JSON) ----------
export async function clinic(env,p,m,body,me,url){
 const isC=p=="consent"||p=="share/answer",isP=p.startsWith("pro/consent")||p=="pro/dpa"||p.startsWith("pro/file")||p.startsWith("pro/share")||p=="pro/health/del"||p=="pro/ind/seen";if(!isC&&!isP)return null;await ctables(env);
 // --- il cliente
 if(p=="consent"&&m=="GET")return J(await forClient(env,me.id));
 if(p=="consent"&&m=="POST"){const pro=Number(body.pro),kind=String(body.kind||""),lk=await link(env,pro,me.id);if(!lk||lk.status!="on"||!KINDS[kind]||!okScope(kind,lk.scope))return J({e:"nf"},404);
  const act=body.ok===true?"ok":body.ok===false?(((await lastAct(env,me.id,pro,kind))||{}).act=="ok"?"rev":"no"):null;if(!act)return J({e:"bad"},400);
  if(act=="ok"&&body.ver!==CVER)return J({e:"Il testo è stato aggiornato: rileggilo",ver:CVER},409);
  await env.DB.prepare("INSERT INTO consent_log(client,pro,kind,ver,act,at) VALUES(?,?,?,?,?,?)").bind(me.id,pro,kind,CVER,act,Date.now()).run();await aud(env,me.id,"consent/"+act,pro+":"+kind);
  if(act=="rev")await env.DB.prepare("UPDATE shares SET revoked=? WHERE client=? AND pro=? AND revoked IS NULL").bind(Date.now(),me.id,pro).run();
  await push(env,pro,act=="ok"?"Consenso ricevuto":"Consenso "+(act=="rev"?"revocato":"non dato"),"@"+me.username+(act=="ok"?" ha dato il consenso per: ":" non ha dato il consenso per: ")+KNAME[kind]+".","/?pro=1",url.host);return J({ok:1,st:act})}
 if(p=="share/answer"&&m=="POST"){const s=await env.DB.prepare("SELECT * FROM shares WHERE id=? AND client=? AND revoked IS NULL").bind(String(body.id||""),me.id).first();if(!s)return J({e:"nf"},404);
  const ok=body.ok===true,sa=AREA(s.area);if(ok&&!await consOk(env,me.id,s.pro,sa))return J({e:sa=="ath"?"Prima serve il consenso alla scheda atletica":"Prima serve il consenso alla cartella"},409);
  await env.DB.prepare("UPDATE shares SET st=?,revoked=? WHERE id=?").bind(ok?"ok":"no",ok?null:Date.now(),s.id).run();await aud(env,me.id,"share/"+(ok?"ok":"no"),s.id);
  await push(env,s.pro,ok?"Condivisione approvata":"Condivisione rifiutata","@"+me.username+(ok?" ha approvato":" non ha approvato")+" l’accesso per "+s.name+".","/?pro=1",url.host);return J({ok:1})}
 // --- il professionista: serve un collegamento attivo
 const pr=await env.DB.prepare("SELECT * FROM pros WHERE uid=?").bind(me.id).first();if(!pr)return J({e:"nf"},404);
 if(p=="pro/dpa"&&m=="POST"){if(body.ver!==DVER)return J({e:"Il testo è stato aggiornato: rileggilo",ver:DVER},409);await env.DB.prepare("UPDATE pros SET dpa=? WHERE uid=?").bind(DVER+"|"+Date.now(),me.id).run();await aud(env,me.id,"pro/dpa",DVER);return J({ok:1,dpa:DVER})}
 const cid=Number(body.client||url.searchParams.get("c")),lk=await link(env,me.id,cid);if(!lk)return J({e:"nf"},404);
 if(p=="pro/consent/ask"&&m=="POST"){const kind=String(body.kind||"");if(!KINDS[kind]||!okScope(kind,lk.scope)||lk.status!="on")return J({e:"bad"},400);
  if(!await dpaOk(env,me.id))return J({e:"Prima accetta l’accordo sul trattamento dei dati"},403);if(!await rl(env,"ca:"+me.id+":"+cid,6,864e5))return J({e:"Hai già chiesto più volte oggi"},429);
  const cur=await lastAct(env,cid,me.id,kind);if(cur&&cur.act=="ok"&&cur.ver==CVER)return J({ok:1,st:"ok"});
  await env.DB.prepare("INSERT INTO consent_log(client,pro,kind,ver,act,at) VALUES(?,?,?,?,?,?)").bind(cid,me.id,kind,CVER,"ask",Date.now()).run();await aud(env,me.id,"consent/ask",cid+":"+kind);
  await push(env,cid,pr.name,"Ti chiede il consenso per: "+KNAME[kind]+". Leggi e decidi nell’app.","/?consent=1",url.host);return J({ok:1,st:"ask"})}
 if(p=="pro/health/del"&&m=="POST"){const kind=String(body.kind||"");if(!KINDS[kind])return J({e:"bad"},400);let o={};try{o=JSON.parse(lk.info||"{}")||{}}catch(e){}delete o[kind];
  await env.DB.prepare("UPDATE links SET info=? WHERE pro=? AND client=?").bind(JSON.stringify(o),me.id,cid).run();let n=0;if(kind=="clin"||kind=="ath"){n=await delFiles(env,kind=="clin"?"pro=? AND client=? AND COALESCE(area,'clin')='clin'":"pro=? AND client=? AND area='ath'",[me.id,cid]);await env.DB.prepare("UPDATE shares SET revoked=? WHERE pro=? AND client=? AND revoked IS NULL AND COALESCE(area,'clin')=?").bind(Date.now(),me.id,cid,kind).run()}
  await aud(env,me.id,"health/del",cid+":"+kind);return J({ok:1,files:n,info:o})}
 // file e condivisioni: solo cartella nutrizionale, con consenso e accordo validi
 const area=AREA(body.a||url.searchParams.get("a")),gate=async()=>await healthGate(env,me.id,cid,lk.scope,{[area]:1});
 if(p=="pro/files"&&m=="GET"){if(!okScope(area,lk.scope))return J({e:"nf"},404);const F=(await env.DB.prepare("SELECT id,name,mime,size,d,created FROM files WHERE pro=? AND client=? AND COALESCE(area,'clin')=? ORDER BY d DESC,created DESC").bind(me.id,cid,area).all()).results||[];
  const S=(await env.DB.prepare("SELECT id,role,name,secs,exp,created,st,revoked,views,last,(pwh IS NOT NULL) haspw FROM shares WHERE pro=? AND client=? AND COALESCE(area,'clin')=? ORDER BY created DESC LIMIT 30").bind(me.id,cid,area).all()).results||[];
  const I=((await env.DB.prepare("SELECT i.id,i.text,i.created,i.seen,s.name,s.role FROM share_ind i JOIN shares s ON s.id=i.share WHERE i.pro=? AND i.client=? AND COALESCE(s.area,'clin')=? ORDER BY i.created DESC LIMIT 30").bind(me.id,cid,area).all()).results||[]);
  return J({on:!!store(env),files:F,shares:S.map(s=>({...s,secs:JSON.parse(s.secs||"[]")})),ind:I})}
 if(p=="pro/ind/seen"&&m=="POST"){await env.DB.prepare("UPDATE share_ind SET seen=1 WHERE pro=? AND client=? AND share IN (SELECT id FROM shares WHERE pro=? AND client=? AND COALESCE(area,'clin')=?)").bind(me.id,cid,me.id,cid,area).run();return J({ok:1})}
 if(p=="pro/file"&&m=="GET"){const f=await env.DB.prepare("SELECT area FROM files WHERE id=? AND pro=? AND client=?").bind(String(url.searchParams.get("f")||""),me.id,cid).first();if(!f||!okScope(AREA(f.area),lk.scope))return J({e:"nf"},404);return await fileOut(env,me.id,cid,url.searchParams.get("f"))}
 if(p=="pro/file/del"&&m=="POST"){const n=await delFiles(env,"id=? AND pro=? AND client=?",[String(body.f||""),me.id,cid]);await aud(env,me.id,"file/del",cid);return J({ok:1,n})}
 if(p=="pro/share"&&m=="POST"){const g=await gate();if(g)return J({e:g},403);if(lk.status!="on")return J({e:"Collegamento non attivo"},400);
  if(!await rl(env,"sc:"+me.id,30,864e5))return J({e:"Troppe condivisioni oggi"},429);
  const role=ROLES.includes(body.role)?body.role:"altro",name=String(body.name||"").trim().slice(0,80),secs=(Array.isArray(body.secs)?body.secs:[]).filter(s=>(area=="ath"?SECSA:SECS).includes(s)),days=Math.max(1,Math.min(90,Number(body.days)||30));
  if(!name)return J({e:"Scrivi il nome della persona"},400);if(!secs.length)return J({e:"Scegli almeno una sezione"},400);
  const tok=b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),id=fid();
  const pw=sharePw(),sb=crypto.getRandomValues(new Uint8Array(16)),salt=b64(sb);
  await env.DB.prepare("INSERT INTO shares(id,hash,pro,client,role,name,secs,exp,created,st,area,pws,pwh) VALUES(?,?,?,?,?,?,?,?,?,'ask',?,?,?)").bind(id,await sha("share:"+tok),me.id,cid,role,name,JSON.stringify(secs),Date.now()+days*864e5,Date.now(),area,salt,await pb(pw,sb)).run();
  await aud(env,me.id,"share/new",cid+":"+role);await push(env,cid,pr.name,"Chiede di condividere la tua "+(area=="ath"?"scheda atletica":"cartella")+" con "+name+". Approva o rifiuta nell’app.","/?consent=1",url.host);
  return J({pw,ok:1,id,token:tok})}
 if(p=="pro/share/del"&&m=="POST"){await env.DB.prepare("UPDATE shares SET revoked=? WHERE id=? AND pro=? AND client=? AND revoked IS NULL").bind(Date.now(),String(body.id||""),me.id,cid).run();await aud(env,me.id,"share/del",cid);return J({ok:1})}
 return J({e:"nf"},404)}

// ---------- dati che un professionista vede dagli altri professionisti dello stesso cliente ----------
// Solo con il consenso del cliente, dato al professionista che li ha scritti (tn, pn) o a entrambi (meas).
export async function crossFor(env,me,clients){await ctables(env);const out={};if(!clients.length)return out;
 const ids=clients.map(c=>c.id),mine=Object.fromEntries(clients.map(c=>[c.id,c.scope]));
 const R=(await env.DB.prepare(`SELECT l.client,l.pro,l.scope,l.info,p.name FROM links l JOIN pros p ON p.uid=l.pro WHERE l.status='on' AND l.pro<>? AND l.pro<>l.client AND l.client IN (${ids.map(()=>"?").join(",")})`).bind(me,...ids).all()).results||[];
 for(const r of R){let inf={};try{inf=JSON.parse(r.info||"{}")||{}}catch(e){}const my=mine[r.client],o=out[r.client]||(out[r.client]={});
  if(has(my,"w")&&has(r.scope,"m")&&inf.tn&&await consOk(env,r.client,r.pro,"tn"))o.tn={from:r.name,...inf.tn};
  if(has(my,"m")&&has(r.scope,"w")&&inf.ath&&await consOk(env,r.client,r.pro,"pn")){const a=inf.ath;o.pn={from:r.name,note:a.pn||"",inj:(a.inj||[]).filter(x=>x.st!="ok").map(x=>({d:x.d,z:x.z,side:x.side,tp:x.tp,st:x.st,ret:x.ret}))}}
  if(await consOk(env,r.client,r.pro,"meas")&&await consOk(env,r.client,me,"meas")){const rows=[...((has(r.scope,"m")&&inf.clin&&inf.clin.bia)||[]),...((has(r.scope,"w")&&inf.ath&&inf.ath.bia)||[])];
   if(rows.length)(o.meas=o.meas||[]).push({from:r.name,rows})}}
 return out}
