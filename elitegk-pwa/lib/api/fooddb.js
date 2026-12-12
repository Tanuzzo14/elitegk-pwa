// Tabelle nutrizionali ufficiali interrogate in tempo reale, con cache in D1 (30 giorni):
// - USDA FoodData Central (pubblico dominio, CC0): https://fdc.nal.usda.gov — chiave gratuita in env.USDA_API_KEY (altrimenti DEMO_KEY, molto limitata)
// - Health Canada, Canadian Nutrient File (Open Government Licence – Canada): https://food-nutrition.canada.ca
// - CREA, Tabelle di composizione degli alimenti (CC-BY 3.0): copia locale in lib/data/crea.json
// - ANSES, tabella Ciqual (Licence Ouverte / Etalab): https://ciqual.anses.fr
// Tutti i valori restituiti sono per 100 g di parte edibile.
import CREA from "../data/crea.json";
import OFFIT from "../data/off-it.json";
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

// CREA: ricerca locale in italiano. Righe: [codice, nome, kcal, proteine, carboidrati, grassi] per 100 g di parte edibile
const itn=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const STOP=new Set(["di","del","della","dei","delle","al","alla","allo","ai","alle","con","e","in","a","da","il","la","lo","le","gli","un","una","uno","o","ed","per"]);
const stem=w=>w.length>4?w.replace(/(i|e|a|o)$/,""):w;
const CI=CREA.map(r=>({r,w:itn(r[1]).split(" ").filter(w=>!STOP.has(w)).map(stem)}));
// nomi comuni che nel CREA hanno un altro nome
const CRAL=[[/\bfiocchi di latte\b/,"fiocchi di formaggio magro"],[/\bfrutta di stagione\b/,"mele fresche con buccia"],[/\bolio evo\b|\bolio extravergine\b/,"olio di oliva extra vergine"],[/\bpetto di pollo\b/,"pollo petto"],[/\balbumi\b/,"uova di gallina albume"],[/\blegumi\b/,"fagioli borlotti in scatola scolati"],[/\bgrana\b(?! padano)/,"grana padano"]];
export function crea(q,top){q=itn(q);for(const [re,v] of CRAL)q=q.replace(re,v);const W=itn(q).split(" ").filter(w=>w&&!STOP.has(w)).map(stem);if(!W.length)return[];
 const sc=[];for(const x of CI){let m=0;for(const w of W)if(x.w.some(v=>v==w||(w.length>3&&v.startsWith(w))||(v.length>3&&w.startsWith(v))))m++;if(!m)continue;
  sc.push({x,s:m/W.length+(x.w[0]==W[0]?.25:0)-(x.w.length-m)*.04})}
 sc.sort((a,b)=>b.s-a.s);return sc.slice(0,top||4).map(({x})=>{const r=x.r;return{src:"crea",id:r[0],d:r[1],k100:r1(r[2]),p100:r1(r[3]),c100:r1(r[4]),f100:r1(r[5]),url:"https://www.alimentinutrizione.it/tabelle-nutrizionali/"+r[0]}})}

// Prodotti di marca venduti in Italia, copia locale di Open Food Facts aggiornata ogni mese (lib/data/off-it.json, licenza ODbL).
// Righe: [codice, nome, marca, kcal, proteine, carboidrati, grassi, peso porzione]. L'indice si costruisce alla prima ricerca.
let OI=null;
const tok=s=>[...new Set(itn(s).split(" ").filter(w=>w&&!STOP.has(w)).map(stem))];
const hit=(V,w)=>V.some(v=>v==w||(w.length>3&&v.startsWith(w))||(v.length>3&&w.startsWith(v)));
function offRows(brand,name,top,min){if(!OFFIT.length)return[];if(!OI)OI=OFFIT.map(r=>({r,w:tok(r[1]+" "+r[2]),b:tok(r[2])}));
 const B=tok(brand),W=[...new Set([...B,...tok(name)])];if(!W.length)return[];const R=[];
 for(const x of OI){if(B.length&&!B.some(w=>hit(x.b,w)||hit(x.w,w)))continue;let m=0;for(const w of W)if(hit(x.w,w))m++;const sc=m/W.length;if(sc>=min)R.push({x,sc:sc-(x.w.length-m)*.02})}
 R.sort((a,b)=>b.sc-a.sc);return R.slice(0,top).map(({x})=>{const r=x.r;return{src:"off",id:r[0],d:(r[1]+(r[2]?" ("+r[2]+")":"")).slice(0,90),n:r[1],b:r[2],k100:r1(r[3]),p100:r1(r[4]),c100:r1(r[5]),f100:r1(r[6]),sv:r[7]||0,url:"https://world.openfoodfacts.org/product/"+r[0]}})}
export const offLocal=(brand,name)=>offRows(brand,name,1,.67)[0]||null;
export const offSearch=(q,top)=>offRows("",q,top||3,.99);

// Ciqual: interrogata in tempo reale (francese o inglese), con cache
export async function ciqual(env,q){q=String(q||"").replace(/\s+/g," ").trim().slice(0,80);if(q.length<2)return[];await T(env);const k="cq:"+q.toLowerCase(),c=await cget(env,k,D30);if(c)return JSON.parse(c);
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),5000);let j=null;
 try{const r=await fetch("https://ciqual.anses.fr/esearch/aliments/_search",{method:"POST",headers:{...UA,"content-type":"application/json"},signal:ac.signal,body:JSON.stringify({size:4,query:{multi_match:{query:q,fields:["nomFr^2","nomEng"],operator:"or"}},_source:["code","nomFr","compos.compoTeneur","compos.constNomEng"]})});if(r.ok)j=await r.json()}catch(e){}finally{clearTimeout(tm)}
 if(!j||!j.hits)return[];
 const num=s=>{s=String(s||"").trim();if(!s||s=="-")return null;if(/trace/i.test(s))return 0;const v=parseFloat(s.replace(/^<\s*/,"").replace(",","."));return isNaN(v)?null:v};
 const pick=(C,re)=>{const x=(C||[]).find(k=>re.test(k.constNomEng));return x?num(x.compoTeneur):null};
 const out=j.hits.hits.map(h=>{const a=h._source,C=a.compos,kc=pick(C,/^Energy, Regulation EU.*kcal/);if(kc==null)return null;
  return{src:"ciqual",id:String(a.code),d:String(a.nomFr||"").slice(0,90),k100:r1(kc),p100:r1(pick(C,/^Protein \(g/)??pick(C,/^Protein, crude/)),c100:r1(pick(C,/^Carbohydrate \(g/)),f100:r1(pick(C,/^Fat \(g/)),url:"https://ciqual.anses.fr/#/aliments/"+a.code}}).filter(Boolean);
 await cput(env,k,JSON.stringify(out));return out}

// candidati da tutte le fonti: prima le tabelle europee (CREA in italiano, Ciqual in francese), poi USDA e Health Canada (inglese)
// Health Canada (cnf) resta disponibile ma non entra nei candidati: la sua ricerca scorre 5.700 voci a ogni richiesta e pesa troppo sulla CPU del Worker
export async function candidates(env,qen,qit,qfr){const [a,b]=await Promise.all([qfr?ciqual(env,qfr).catch(()=>[]):[],qen?usda(env,qen).catch(()=>[]):[]]);
 return [...(qit?crea(qit,4):[]),...a.slice(0,3),...b.slice(0,4)]}
export const SRC={crea:"CREA – Tabelle di composizione degli alimenti",ciqual:"ANSES – Tabella Ciqual",usda:"USDA FoodData Central",cnf:"Health Canada – Canadian Nutrient File",off:"Open Food Facts"};
