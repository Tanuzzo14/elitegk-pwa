// Notifiche push (Web Push con chiavi VAPID)
import {buildPushHTTPRequest} from "../pushforge.js";
// le notifiche push si inviano solo ai server ufficiali dei browser (niente indirizzi arbitrari)
export const PUSHH=/^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//;
export async function push(env,uid,title,body,path,host){if(!env.VAPID_PRIVATE_KEY)return 0;let jwk;try{jwk=JSON.parse(env.VAPID_PRIVATE_KEY)}catch(e){return 0}
 const subs=(await env.DB.prepare("SELECT * FROM push_subs WHERE uid=?").bind(uid).all()).results||[];let n=0;
 for(const x of subs){try{const r=await buildPushHTTPRequest({privateJWK:jwk,subscription:{endpoint:x.endpoint,keys:{p256dh:x.p256dh,auth:x.auth}},message:{payload:{web_push:8030,notification:{title,body,navigate:"https://"+host+(path||"/"),lang:"it",dir:"ltr"}},adminContact:env.PUSH_CONTACT||"https://"+host,options:{ttl:86400,urgency:"normal"}}});
  const res=await fetch(r.endpoint,{method:"POST",headers:r.headers,body:r.body});if(res.status==404||res.status==410)await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=?").bind(x.endpoint).run();else if(res.ok)n++}catch(e){}}
 return n}
