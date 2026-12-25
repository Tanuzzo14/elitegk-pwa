// Blocca l'accesso pubblico ai file tecnici del progetto (non servono al browser)
import {who} from "../lib/api/auth.js";
const HIDE=/^\/(cron-worker|lib|scripts|docs|tests|functions|node_modules|\.wrangler|\.github)\/|^\/(schema\.sql|README\.md|wrangler\.toml|package(-lock)?\.json)$/i;
// file privati o dimenticati: nascosti (.env, .git, backup, database, log, mappe dei sorgenti); /.well-known/ resta raggiungibile
const PRIV=/(^|\/)\.(?!well-known\/)[^/]+|\.(env|bak|backup|old|orig|swp|tmp|sql|sqlite3?|db|log|map|pem|key|ini|cfg|toml|ya?ml|zip|tar|gz|7z)$|~$/i;
// cabina di regia: pagina e script si aprono solo con la sessione dell'amministratore
const ADM=/^\/(hq(\.html)?|js\/hq[\w-]*\.js)$/i;
// motori di ricerca: si indicizza solo il dominio principale (SITE_HOST, di default quello di Cloudflare Pages);
// le anteprime dei rami (es. prova-v2.elitegk-pwa.pages.dev), la v1 di riserva e la v2 sotto /v2/ sono copie: noindex
const HOST="elitegk-pwa.pages.dev";
const NOIDX=/^\/(v1|v2)(\/(index\.html)?)?$|^\/offline\//i;
const NF=()=>new Response("Not found",{status:404,headers:{"content-type":"text/plain","cache-control":"no-store"}});
export async function onRequest({request,next,env}){
  const u=new URL(request.url);
  // HTTPS sempre (Cloudflare lo fa già sui suoi domini: qui vale anche per un dominio proprio)
  if(u.protocol==="http:"&&!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)){u.protocol="https:";return Response.redirect(u.toString(),301)}
  let path=u.pathname;try{path=decodeURIComponent(path)}catch(e){return NF()}
  if(HIDE.test(path)||PRIV.test(path))return NF();
  if(ADM.test(path)){
    let me=null;try{me=await who(env,request)}catch(e){}
    if(!me||!env.ADMIN_USER||me.username!==env.ADMIN_USER.toLowerCase())return NF();
    const r=await next(),h=new Response(r.body,r);h.headers.set("cache-control","no-store");return h;
  }
  const r=await next();
  const site=(env.SITE_HOST||HOST).toLowerCase(),local=/^(localhost|127\.0\.0\.1)$/.test(u.hostname);
  if((!local&&u.hostname.toLowerCase()!==site)||NOIDX.test(path)){const h=new Response(r.body,r);h.headers.set("x-robots-tag","noindex");return h}
  return r;
}
