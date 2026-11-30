// Pulizia e validazione di tutto ciò che arriva dagli utenti
// ---- Sicurezza
// SQL: tutte le query usano parametri (bind), mai testo dell'utente concatenato.
// cln: pulisce ricorsivamente ciò che arriva dagli utenti prima di salvarlo: niente HTML, apici o codice
// può finire nelle schermate di un altro utente (cliente → professionista e viceversa).
export const KEY=/^[^<>"'`\\\u0000-\u001f]{1,80}$/;
export function cln(v,d=0){if(d>14)return null;if(typeof v=="string")return v.slice(0,4000).replace(/[<>`\\'"]/g,c=>({"<":"‹",">":"›","`":"’","\\":"/","'":"’",'"':"”"}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
 if(typeof v=="number")return Number.isFinite(v)?v:0;if(typeof v=="boolean"||v===null)return v;if(Array.isArray(v))return v.slice(0,5000).map(x=>cln(x,d+1));
 if(typeof v=="object"){const o={};let n=0;for(const k of Object.keys(v)){if(!KEY.test(k)||k=="__proto__"||k=="constructor"||k=="prototype")continue;if(++n>5000)break;o[k]=cln(v[k],d+1)}return o}return null}

export const csv=v=>{v=String(v??"");return /^[=+\-@\t\r]/.test(v)?"'"+v:v};
export const SC=v=>["w","m","wm"].includes(v)?v:"wm";
export const SPK=/^[a-z0-9_]{2,30}$/,DT=/^\d{4}-\d{2}-\d{2}$/;
export function SUB(b){if(!b||typeof b!="object")return null;const price=Math.max(0,Math.min(100000,Math.round((parseFloat(String(b.price).replace(",","."))||0)*100)/100)),per=b.per=="p"?"p":"m",n=Math.max(1,Math.min(104,parseInt(b.n)||1)),u=b.u=="w"?"w":"m";
 const start=DT.test(String(b.start))?String(b.start):new Date().toISOString().slice(0,10);let end=DT.test(String(b.end))?String(b.end):null;if(!end){const d=new Date(start+"T12:00:00Z");if(u=="w")d.setUTCDate(d.getUTCDate()+7*n);else d.setUTCMonth(d.getUTCMonth()+n);d.setUTCDate(d.getUTCDate()-1);end=d.toISOString().slice(0,10)}return{price,per,n,u,start,end}}
export function INF(b){b=b||{};const s=(v,n)=>String(v||"").slice(0,n),o={name:s(b.name,60),goal:s(b.goal,200),lim:s(b.lim,300)};
 if(b.fp&&typeof b.fp=="object")o.fp={t:(Array.isArray(b.fp.t)?b.fp.t:[]).map(x=>String(x).replace(/[^a-z0-9_]/g,"").slice(0,24)).filter(Boolean).slice(0,40),req:s(b.fp.req,800),cl:s(b.fp.cl,800)};
 if(b.inj)o.inj=s(b.inj,400);return o}
// unisce le info nuove con quelle salvate, senza perdere profilo alimentare e infortuni se non arrivano
export function INFM(old,b){let o={};try{o=JSON.parse(old||"null")||{}}catch(e){}const n=INF({...o,...(b||{})});return n}
export const today0=()=>new Date(Date.now()+36e5).toISOString().slice(0,10),expd=s=>{try{const o=JSON.parse(s||"null");return!!(o&&o.end&&o.end<today0())}catch(e){return false}};
export const HB=h=>(Array.isArray(h)?h:[]).slice(0,20).map(x=>({id:String(x.id||"h"+Math.random().toString(36).slice(2,7)).slice(0,12),n:String(x.n||"Abitudine").slice(0,44),i:String(x.i||"✳️").slice(0,4)}));
export function PRF(b){b=b||{};const nt=Math.min(6,Math.max(1,parseInt(b.nt)||2)),team=[...new Set((Array.isArray(b.team)?b.team:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<7))].slice(-nt);
 const mt=[...new Set((Array.isArray(b.mt)?b.mt:Number.isInteger(b.match)&&b.match>=0?[b.match]:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<7&&!team.includes(n)))].slice(0,4);
 const HM=/^\d{1,2}:\d{2}$/,tm=o=>{const r={};if(o&&typeof o=="object")for(const k in o)if(/^[0-6]$/.test(k)&&HM.test(String(o[k])))r[k]=String(o[k]);return r},ov={};if(b.ov&&typeof b.ov=="object")for(const k in b.ov)if(/^[0-6]$/.test(k)&&/^[\w-]{1,30}$/.test(String(b.ov[k])))ov[k]=String(b.ov[k]);
 return{sport:!!b.sport,sp:SPK.test(String(b.sp||""))?String(b.sp):"futsal",nt,team,mt,match:mt.length?mt[0]:-1,tt:tm(b.tt),mtt:tm(b.mtt),ov}}
