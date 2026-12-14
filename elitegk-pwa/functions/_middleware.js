// Blocca l'accesso pubblico ai file tecnici del progetto (non servono al browser)
import {who} from "../lib/api/auth.js";
const HIDE=/^\/(cron-worker|lib|scripts|docs|tests|\.wrangler|\.github)\/|^\/(schema\.sql|README\.md|wrangler\.toml|\.git)/i;
// cabina di regia: pagina e script si aprono solo con la sessione dell'amministratore
const ADM=/^\/(hq(\.html)?|js\/hq[\w-]*\.js)$/i;
const NF=()=>new Response("Not found",{status:404,headers:{"content-type":"text/plain","cache-control":"no-store"}});
export async function onRequest({request,next,env}){
  const u=new URL(request.url);
  if(HIDE.test(u.pathname))return NF();
  if(ADM.test(u.pathname)){
    let me=null;try{me=await who(env,request)}catch(e){}
    if(!me||!env.ADMIN_USER||me.username!==env.ADMIN_USER.toLowerCase())return NF();
    const r=await next(),h=new Response(r.body,r);h.headers.set("cache-control","no-store");return h;
  }
  return next();
}
