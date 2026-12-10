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
 if(b.inj)o.inj=s(b.inj,400);if(b.clin&&typeof b.clin=="object")o.clin=CLIN(b.clin);if(b.ath&&typeof b.ath=="object")o.ath=ATH(b.ath);if(b.tn&&typeof b.tn=="object")o.tn={cond:s(b.tn.cond,800),ther:s(b.tn.ther,600),lim:s(b.tn.lim,600),goal:s(b.tn.goal,300),at:CD(b.tn.at)};return o}
// unisce le info nuove con quelle salvate, senza perdere profilo alimentare e infortuni se non arrivano
export function INFM(old,b){let o={};try{o=JSON.parse(old||"null")||{}}catch(e){}const n=INF({...o,...(b||{})});return n}
export const today0=()=>new Date(Date.now()+36e5).toISOString().slice(0,10),expd=s=>{try{const o=JSON.parse(s||"null");return!!(o&&o.end&&o.end<today0())}catch(e){return false}};
export const HB=h=>(Array.isArray(h)?h:[]).slice(0,20).map(x=>({id:String(x.id||"h"+Math.random().toString(36).slice(2,7)).slice(0,12),n:String(x.n||"Abitudine").slice(0,44),i:String(x.i||"✳️").slice(0,4),...(parseInt(x.mn)>0?{mn:Math.min(120,parseInt(x.mn))}:{})}));
export function PRF(b){b=b||{};const nt=Math.min(6,Math.max(1,parseInt(b.nt)||2)),team=[...new Set((Array.isArray(b.team)?b.team:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<7))].slice(-nt);
 const mt=[...new Set((Array.isArray(b.mt)?b.mt:Number.isInteger(b.match)&&b.match>=0?[b.match]:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<7&&!team.includes(n)))].slice(0,4);
 const HM=/^\d{1,2}:\d{2}$/,tm=o=>{const r={};if(o&&typeof o=="object")for(const k in o)if(/^[0-6]$/.test(k)&&HM.test(String(o[k])))r[k]=String(o[k]);return r},ov={};if(b.ov&&typeof b.ov=="object")for(const k in b.ov)if(/^[0-6]$/.test(k)&&/^[\w-]{1,30}$/.test(String(b.ov[k])))ov[k]=String(b.ov[k]);
 const ty=["gk","gki","sq","gara","me","rip","base"].includes(b.ty)?b.ty:"",g=b.gl&&typeof b.gl=="object"&&/^\d{4}-\d{2}-\d{2}$/.test(String(b.gl.d||""))?{n:String(b.gl.n||"Evento").replace(/[<>]/g,"").slice(0,40)||"Evento",d:String(b.gl.d)}:null;
 return{sport:!!b.sport,sp:SPK.test(String(b.sp||""))?String(b.sp):"futsal",nt,team,mt,match:mt.length?mt[0]:-1,tt:tm(b.tt),mtt:tm(b.mtt),ov,ty,gl:g}}

// misure corporee (cartella e scheda atletica): BIA, metro e plicometria (somma delle pliche in mm)
const BKF=["w","fm","ffm","mm","tbw","pa","vf","vita","fian","pl"];
const BIAS=(a,n)=>(Array.isArray(a)?a.slice(-n):[]).map(b=>{const d=CD(b&&b.d);if(!d)return null;const r={d};for(const k of BKF){const v=CN(b[k],0,400);if(v!=null)r[k]=v}const m=["bia","pli","met","bil"].includes(b.m)?b.m:null;if(m)r.m=m;return r}).filter(Boolean);
// cartella nutrizionale: solo campi noti, liste e testi limitati
const CD=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||""))?String(v):null;
const CN=(v,lo,hi)=>{const x=typeof v=="number"?v:parseFloat(String(v??"").replace(",","."));return Number.isFinite(x)&&x>=lo&&x<=hi?Math.round(x*100)/100:null};
const CK=(v,ok,d)=>ok.includes(v)?v:d;
export function CLIN(c){const t=(v,n)=>String(v||"").slice(0,n),L=(a,n)=>Array.isArray(a)?a.slice(-n):[];
 const BK=BKF;
 const o={h:CN(c.h,80,250),dx:t(c.dx,1500),next:CD(c.next),
  an:{pat:t(c.an&&c.an.pat,1500),fam:t(c.an&&c.an.fam,1500),life:t(c.an&&c.an.life,1500),obj:t(c.an&&c.an.obj,1500)},
  meds:L(c.meds,30).map(m=>({k:CK(m&&m.k,["f","i"],"f"),n:t(m&&m.n,60),dose:t(m&&m.dose,60),note:t(m&&m.note,200)})).filter(m=>m.n),
  bia:BIAS(c.bia,120),
  labs:L(c.labs,600).map(x=>{const d=CD(x&&x.d),v=CN(x&&x.v,-1e5,1e5),k=t(x&&x.k,12);if(!d||v==null||!/^[a-z0-9]+$/.test(k))return null;return{d,k,v,lo:CN(x.lo,-1e5,1e5),hi:CN(x.hi,-1e5,1e5)}}).filter(Boolean),
  team:L(c.team,20).map(m=>({r:t(m&&m.r,20),n:t(m&&m.n,80),c:t(m&&m.c,120),note:t(m&&m.note,200)})).filter(m=>m.n),
  vis:L(c.vis,200).map(v=>{const d=CD(v&&v.d);return d?{d,t:CK(v.t,["prima","ctrl","tele","bia","equipe"],"ctrl"),note:t(v.note,1500)}:null}).filter(Boolean),
  ref:L(c.ref,60).map(r=>{const d=CD(r&&r.d);return d?{d,to:t(r.to,20),why:t(r.why,400),st:CK(r.st,["i","a","f"],"i")}:null}).filter(Boolean),
  goal:{w:CN(c.goal&&c.goal.w,20,400),fm:CN(c.goal&&c.goal.fm,2,70),vita:CN(c.goal&&c.goal.vita,30,250)}};
 return o}

// scheda atletica: test datati, test personalizzati, infortuni
export function ATH(a){const t=(v,n)=>String(v||"").slice(0,n),L=(x,n)=>Array.isArray(x)?x.slice(-n):[];
 return{tests:L(a.tests,400).map(x=>{const d=CD(x&&x.d),v=CN(x&&x.v,-1e5,1e5),k=t(x&&x.k,16);if(!d||v==null||!/^[a-z0-9_]+$/.test(k))return null;return{d,k,v}}).filter(Boolean),
  ct:L(a.ct,20).map(x=>({k:t(x&&x.k,16).replace(/[^a-z0-9_]/g,""),n:t(x&&x.n,40),u:t(x&&x.u,10),hi:!!(x&&x.hi)})).filter(x=>x.k&&x.n),
  inj:L(a.inj,60).map(x=>{const d=CD(x&&x.d);if(!d)return null;return{d,z:t(x.z,20),side:CK(x.side,["sx","dx","bil","-"],"-"),tp:t(x.tp,20),stop:CN(x.stop,0,999),st:CK(x.st,["att","rit","ok"],"att"),ret:CD(x.ret),note:t(x.note,400)}}).filter(Boolean),
  note:t(a.note,1500),pn:t(a.pn,800),bia:BIAS(a.bia,120)}}
