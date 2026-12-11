// Tabelle nutrizionali ufficiali interrogate in tempo reale, con cache in D1 (30 giorni):
// - USDA FoodData Central (pubblico dominio, CC0): https://fdc.nal.usda.gov — chiave gratuita in env.USDA_API_KEY (altrimenti DEMO_KEY, molto limitata)
// - Health Canada, Canadian Nutrient File (Open Government Licence – Canada): https://food-nutrition.canada.ca
// Tutti i valori restituiti sono per 100 g di parte edibile.
const UA={"user-agent":"ZenoFit/1.0 (https://elitegk-pwa.pages.dev)",accept:"application/json"};
const r1=v=>Math.round((+v||0)*10)/10;
async function T(env){await env.DB.prepare("CREATE TABLE IF NOT EXISTS fdbc(k TEXT PRIMARY KEY,data TEXT,t INTEGER)").run()}
async function cget(env,k,ttl){const r=await env.DB.prepare("SELECT data,t FROM fdbc WHERE k=?").bind(k).first();return r&&Date.now()-r.t<ttl?r.data:null}
async function cput(env,k,v){await env.DB.prepare("INSERT INTO fdbc(k,data,t) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET data=excluded.data,t=excluded.t").bind(k,v,Date.now()).run()}
async function getJ(url,ms){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms||5000);try{const r=await fetch(url,{headers:UA,signal:ac.signal});if(!r.ok)return null;return await r.json()}catch(e){return null}finally{clearTimeout(tm)}}
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim().slice(0,90);
const D30=30*864e5;

export async function usda(env,q){q=norm(q);if(q.length<2)return[];await T(env);const k="usda:"+q,c=await cget(env,k,D30);if(c)return JSON.parse(c);
 const key=env.USDA_API_KEY||"DEMO_KEY";
 const j=await getJ("https://api.nal.usda.gov/fdc/v1/foods/search?api_key="+encodeURIComponent(key)+"&query="+encodeURIComponent(q)+"&dataType=Foundation&dataType=SR%20Legacy&dataType=Survey%20%28FNDDS%29&pageSize=6",6000);
 if(!j||!Array.isArray(j.foods))return[];
 const out=j.foods.map(f=>{const N={};for(const n of f.foodNutrients||[])N[n.nutrientId]=n.value;const kc=N[1008]??N[2047]??N[2048];
  return kc==null?null:{src:"usda",id:String(f.fdcId),d:String(f.description||"").slice(0,90),k100:r1(kc),p100:r1(N[1003]),c100:r1(N[1005]),f100:r1(N[1004]),url:"https://fdc.nal.usda.gov/food-details/"+f.fdcId+"/nutrients"}}).filter(Boolean);
 await cput(env,k,JSON.stringify(out));return out}

// elenco alimenti CNF (circa 5.700 voci) salvato una volta in D1 come testo "codice\tdescrizione"
async function cnfList(env){let s=await cget(env,"cnf:list",D30);if(s)return s;
 const j=await getJ("https://food-nutrition.canada.ca/api/canadian-nutrient-file/food/?lang=en&type=json",9000);if(!Array.isArray(j))return "";
 s=j.map(x=>x.food_code+"\t"+String(x.food_description||"").replace(/[\t\n]/g," ")).join("\n");await cput(env,"cnf:list",s);return s}
async function cnfFood(env,code,desc){const k="cnf:"+code,c=await cget(env,k,D30);if(c)return JSON.parse(c);
 const j=await getJ("https://food-nutrition.canada.ca/api/canadian-nutrient-file/nutrientamount/?id="+code+"&lang=en&type=json",6000);if(!Array.isArray(j))return null;
 const N={};for(const n of j)N[n.nutrient_name_id]=n.nutrient_value;if(N[208]==null)return null;
 const o={src:"cnf",id:String(code),d:String(desc).slice(0,90),k100:r1(N[208]),p100:r1(N[203]),c100:r1(N[205]),f100:r1(N[204]),url:"https://aliments-nutrition.canada.ca/cnf-fce/newSearch"};
 await cput(env,k,JSON.stringify(o));return o}
export async function cnf(env,q,top){q=norm(q);const W=q.split(" ").filter(w=>w.length>1);if(!W.length)return[];await T(env);const L=await cnfList(env);if(!L)return[];
 const sc=[];for(const line of L.split("\n")){const i=line.indexOf("\t"),d=line.slice(i+1),dl=" "+norm(d)+" ";let m=0;for(const w of W)if(dl.includes(" "+w))m++;if(!m)continue;
  const first=norm(d.split(",")[0]);sc.push({code:line.slice(0,i),d,s:m/W.length+(W.includes(first.split(" ")[0])?.3:0)-d.length/800})}
 sc.sort((a,b)=>b.s-a.s);const out=[];for(const x of sc.slice(0,top||2)){const o=await cnfFood(env,x.code,x.d);if(o)out.push(o)}return out}

// candidati da tutte le fonti per una ricerca in inglese
export async function candidates(env,qen){const [a,b]=await Promise.all([usda(env,qen).catch(()=>[]),cnf(env,qen,2).catch(()=>[])]);return [...a.slice(0,5),...b]}
export const SRC={usda:"USDA FoodData Central",cnf:"Health Canada – Canadian Nutrient File",off:"Open Food Facts"};
