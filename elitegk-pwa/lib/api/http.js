// Risposte JSON con gli header di sicurezza e lettura del corpo con limite di dimensione
export const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"same-origin","x-frame-options":"DENY",...h}});
// legge il JSON del corpo contando i byte davvero ricevuti: null se supera il limite
export async function readJson(req,max){const t=await req.text().catch(()=>"");if(t.length>max)return null;if(!t)return{};try{const o=JSON.parse(t);return o&&typeof o=="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}}
