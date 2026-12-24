// Password, sessioni e confronto a tempo costante
export const E=new TextEncoder(),b64=u=>btoa(String.fromCharCode(...u)),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const eq=(a,b)=>{a=E.encode(a);b=E.encode(b);let r=a.length^b.length;for(let i=0;i<a.length;i++)r|=a[i]^(b[i]||0);return r===0};
export async function pb(pw,salt){const k=await crypto.subtle.importKey("raw",E.encode(pw),"PBKDF2",false,["deriveBits"]);return b64(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:100000},k,256)))}
// Pepe segreto (opzione A dello Step 2, docs/SICUREZZA.md punto 5): la password passa prima da un HMAC-SHA256 con PW_PEPPER,
// tenuto solo nei secret di Cloudflare, poi da PBKDF2. Chi rubasse il database senza il secret non può provare a indovinarle.
// Gli hash nuovi iniziano con "p1$"; quelli vecchi (senza pepe) restano validi e si rifanno col pepe al primo accesso giusto.
async function pep(env,pw){const k=await crypto.subtle.importKey("raw",E.encode(env.PW_PEPPER),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64(new Uint8Array(await crypto.subtle.sign("HMAC",k,E.encode(pw))))}
export async function pwHash(env,pw,salt){return env&&env.PW_PEPPER?"p1$"+await pb(await pep(env,pw),salt):await pb(pw,salt)}
// controllo: {ok, up} con up=true se l'hash è senza pepe e il pepe ora c'è (da rifare)
export async function pwCheck(env,pw,row){if(!row||!row.hash)return{ok:false,up:false};const h=String(row.hash),s=ub(row.salt);
 if(h.startsWith("p1$")){if(!env||!env.PW_PEPPER)return{ok:false,up:false};return{ok:eq(await pb(await pep(env,pw),s),h.slice(3)),up:false}}
 const ok=eq(await pb(pw,s),h);return{ok,up:ok&&!!(env&&env.PW_PEPPER)}}
export const sha=async s=>b64(new Uint8Array(await crypto.subtle.digest("SHA-256",E.encode(s))));
export async function mk(env,u,pw,prof,bym){const s=crypto.getRandomValues(new Uint8Array(16));const r=await env.DB.prepare("INSERT INTO users(username,salt,hash,profile,created,bym) VALUES(?,?,?,?,?,?)").bind(u,b64(s),await pwHash(env,pw,s),JSON.stringify(prof),Date.now(),bym||null).run();return r.meta.last_row_id}
// cookie di sessione: prefisso __Host- (solo HTTPS, solo questo dominio), HttpOnly e SameSite=Strict
export const CK="__Host-sid",CK_OLD="sid",SESS_DAYS=30;
export async function sess(env,uid){const t=b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g,"x");await env.DB.prepare("INSERT INTO sessions(th,uid,exp) VALUES(?,?,?)").bind(await sha(t),uid,Date.now()+SESS_DAYS*864e5).run();return `${CK}=${t}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESS_DAYS*86400}`}
// token della sessione corrente: nuovo cookie, oppure quello vecchio "sid" delle sessioni già aperte
export function sidOf(req){const c=req.headers.get("cookie")||"",m=/(?:^|;\s*)__Host-sid=([^;]+)/.exec(c)||/(?:^|;\s*)sid=([^;]+)/.exec(c);return m?m[1]:null}
export const clearCk=()=>[`${CK}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,`${CK_OLD}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`];
export async function who(env,req){const t=sidOf(req);if(!t)return null;return await env.DB.prepare("SELECT u.id,u.username,u.profile,u.bym,s.th FROM sessions s JOIN users u ON u.id=s.uid WHERE s.th=? AND s.exp>?").bind(await sha(t),Date.now()).first()}
// politica password: almeno 8 caratteri, diversa dal nome utente, non tra le più usate
const COMMON=new Set(["password","password1","password123","12345678","123456789","1234567890","qwertyui","qwerty123","11111111","00000000","iloveyou","abcd1234","asdfghjk","juventus","forzajuve","forzanapoli","forzainter","forzamilan","ciaociao","passw0rd","amoremio","benvenuto","zenofit1","ginofit1","ginofit","elitegk1"]);
export function pwBad(u,pw){if(typeof pw!="string"||pw.length<8)return"La password deve avere almeno 8 caratteri";if(pw.length>200)return"Password troppo lunga";const l=pw.toLowerCase();
 if(u&&(l==u||l.includes(u)&&u.length>=4))return"La password non può contenere il nome utente";if(COMMON.has(l)||/^(.)\1+$/.test(pw)||/^(0123456789|123456789|12345678)/.test(pw))return"Password troppo facile: usa una frase o mescola parole e numeri";return null}
// salt fittizio: con un utente inesistente il login impiega lo stesso tempo (niente scoperta degli utenti)
export const DUMMY_SALT=new Uint8Array(16);
