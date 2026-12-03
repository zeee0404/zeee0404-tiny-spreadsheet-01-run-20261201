import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const E=v=>v&&typeof v==='object'&&typeof v.e==='string';
const X=c=>({e:c});
const Y=x=>isFinite(x)?x:X('#NUM!');
const W=v=>E(v)?v:Math.trunc(v);
const U=v=>typeof v==='number';
const S=v=>typeof v==='string';
const L=v=>typeof v==='boolean';
const N=v=>U(v)?v:v===null?0:E(v)?v:L(v)?+v:(m=>m?m[3]?+m[1]/100:+m[1]:X('#VALUE!'))(/^([+-]?(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%)?$/.exec(v.trim()));
const T=v=>S(v)?v:v===null?'':E(v)?v:L(v)?v?'TRUE':'FALSE':''+(+v.toPrecision(15));
const B=v=>L(v)?v:E(v)?v:v===null?false:U(v)?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:X('#VALUE!');
const K=v=>U(v)?0:S(v)?1:2;
const K2=(a,x,y)=>a.length<x||a.length>y;
const z=v=>U(v)?0:S(v)?'':false;
const C=(a,b)=>{a=a??z(b);b=b??z(a);const x=K(a),y=K(b);if(x!==y)return x-y;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const G=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const P={'=':d=>!d,'<>':d=>!!d,'<':d=>d<0,'>':d=>d>0,'<=':d=>d<=0,'>=':d=>d>=0};
function ps(s){
 const ts=[...s.matchAll(TK)];
 let i=0;
 const op=v=>ts[i]?.[5]===v;
 const bn=(n,o)=>()=>{let a=n();while(o.some(op))a=['b',ts[i++][5],[a,n()]];return a;};
 const pr=()=>{
  const t=ts[i++];
  if(t[1]||t[2])return['l',t[1]?+t[1]:t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const p=t[3].replaceAll('$','').split(':'),a=G(p[0]),b=G(p[1]||p[0]);return p.length<2?['r',a[0],a[1]]:['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];}
  if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const a=[];while(!op(')'))a.push(cm()),op(',')&&i++;i++;return['f',w,a];}return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['n',w];}
  const e=cm();
  i++;
  return e;
 };
 const un=()=>{let a=op('-')||op('+')?['u',ts[i++][5],[un()]]:pr();while(op('%')){i++;a=['p',0,[a]];}return a;};
 const cm=bn(bn(bn(bn(bn(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cm();
}
function wb(w){
 const M={},F=[];
 for(const l of w.split('\n'))if(l){
  const[u,s]=l.split('\t'),c=u.charCodeAt(0)-64,d=+u.slice(1),x={c,r:d,n:u};
  if(s[0]==='='){x.a=ps(s.slice(1));F.push(x);}
  else x.v=s[0]==="'"?s.slice(1):({TRUE:true,FALSE:false})[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
  M[d*32+c]=x;
 }
 const nm=(n,o)=>{
  if(n[0]==='r'){const x=M[n[2]*32+n[1]];if(x&&x.a)o.add(x);}
  else if(n[0]==='g'){for(const g of F)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])o.add(g);}
  else if(n[2])for(const a of n[2])nm(a,o);
 };
 const D=(t,f,s)=>{const o=new Set();nm(f.a,o);for(const g of o){if(g===t)return 1;if(!s.has(g)){s.add(g);if(D(t,g,s))return 1;}}return 0;};
 const Cc=new Set();
 for(const f of F)if(D(f,f,new Set([f])))Cc.add(f);
 const g=(c,r)=>{const x=M[r*32+c];if(!x||!x.a)return x?.v??null;if(Cc.has(x))return X('#CIRC!');x.v??=e(x.a)??0;return x.v;};
 const r=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null;
 const o=q=>{const a=[];for(let y=q[2];y<=q[4];y++)for(let c=q[1];c<=q[3];c++)a.push(g(c,y));return a;};
 const n=a=>{const z=[];for(const x of a){const q=r(x);for(const v of q?o(q):[N(e(x))]){if(E(v))return v;if(U(v))z.push(v);}}return z;};
 const l=(v,a,t)=>{let f=-1;for(let k=0;k<a.length;k++){const x=a[k];if(x==null||E(x)||K(x)-K(v))continue;const d=C(x,v);if(t===0?d===0:t===1?d<=0:d>=0){if(t===0)return k;f=k;}else if(t)break;}return f;};
 const J=(a,i)=>W(N(e(a[i])));
 const s=(a,j)=>{if(K2(a,1,2))return X('#VALUE!');const t=T(e(a[0]));if(E(t))return t;const n=a.length===2?J(a,1):1;if(E(n))return n;if(n<0)return X('#VALUE!');return j?t.slice(0,n):n===0?'':t.slice(-n);};
 const p=(a,k)=>{if(K2(a,1,1))return X('#VALUE!');let n=N(e(a[0]));if(E(n))return n;n=W(n);if(n<61||n>2958465)return X('#NUM!');const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];};
 const A=(a,k)=>{const x=n(a);if(E(x))return x;let s=k<2?0:x[0]??0;for(const v of x)s=k>1?(k===2?v<s?v:s:v>s?v:s):s+v;return k<2?(k?x.length?Y(s/x.length):X('#DIV/0!'):Y(s)):s;};
 const Q=(a,m)=>{
  if(m===0?K2(a,3,4):K2(a,2,3))return X('#VALUE!');
  let v;if(m!==1){v=e(a[0]);if(E(v))return v;if(v===null)return X('#N/A');}
  const q=r(a[m===1?0:1]);if(!q)return X('#VALUE!');
  if(m===1){
   let y=J(a,1);if(E(y))return y;let c=1;
   if(a.length===3){c=J(a,2);if(E(c))return c;}
   else if(q[2]===q[4]&&q[3]>q[1]){c=y;y=1;}
   if(y<1||c<1)return X('#VALUE!');
   if(y>q[4]-q[2]+1||c>q[3]-q[1]+1)return X('#REF!');
   return g(q[1]+c-1,q[2]+y-1);
  }
  if(m===0){
   const c=J(a,2);if(E(c))return c;
   const y=a.length===4?B(e(a[3])):true;if(E(y))return y;
   if(c<1)return X('#VALUE!');if(c>q[3]-q[1]+1)return X('#REF!');
   const j=l(v,o(['g',q[1],q[2],q[1],q[4]]),y?1:0);
   return j<0?X('#N/A'):g(q[1]+c-1,q[2]+j);
  }
  let t=1;
  if(a.length===3){t=J(a,2);if(E(t))return t;t=Math.sign(t);}
  if(q[2]!==q[4]&&q[1]!==q[3])return X('#N/A');
  const k=l(v,o(q),t);
  return k<0?X('#N/A'):k+1;
 };
 const H={
  SUM:a=>A(a,0),
  AVERAGE:a=>A(a,1),
  MIN:a=>A(a,2),
  MAX:a=>A(a,3),
  COUNT:a=>{let m=0;for(const x of a){const q=r(x);for(const v of q?o(q):[e(x)])if(U(v))m++;else if(!q&&L(v)||!q&&S(v)&&!E(N(v)))m++;}return m;},
  IF:a=>{if(K2(a,2,3))return X('#VALUE!');const c=B(e(a[0]));if(E(c))return c;return c?e(a[1]):a.length===3?e(a[2]):false;},
  VLOOKUP:a=>Q(a,0),
  INDEX:a=>Q(a,1),
  MATCH:a=>Q(a,2),
  CONCAT:a=>{let s='';for(const x of a){const q=r(x);for(const v of q?o(q):[e(x)]){const t=T(v);if(E(t))return t;s+=t;}}return s;},
  LEFT:a=>s(a,1),
  RIGHT:a=>s(a,0),
  LEN:a=>{if(K2(a,1,1))return X('#VALUE!');const t=T(e(a[0]));return E(t)?t:t.length;},
  DATE:a=>{if(K2(a,3,3))return X('#VALUE!');const p=a.map(x=>W(N(e(x))));if(p.some(E))return p.find(E);if(p[0]<1900||p[0]>9999)return X('#NUM!');const m=p[0]*12+p[1]-1,y=Math.floor(m/12),d=new Date(0);d.setUTCFullYear(y,m-y*12,1);const z=d/864e5+25569+p[2]-1;return z!==z||z<61||z>2958465?X('#NUM!'):z;},
  YEAR:a=>p(a,0),
  MONTH:a=>p(a,1),
  DAY:a=>p(a,2),
 };
 function e(n){
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='r')return g(n[1],n[2]);
  if(k==='g')return X('#VALUE!');
  if(k==='n')return X('#NAME?');
  if(k==='u')return n[1]==='+'?e(n[2][0]):(x=>E(x)?x:-x||0)(N(e(n[2][0])));
  if(k==='p')return(x=>E(x)?x:x/100)(N(e(n[2][0])));
  if(k==='f')return H[n[1]]?H[n[1]](n[2]):X('#NAME?');
  const j=n[1],a=e(n[2][0]),c=e(n[2][1]);
  if(j==='&'){const s=T(a);if(E(s))return s;const t=T(c);return E(t)?t:s+t;}
  if(P[j]){if(E(a))return a;if(E(c))return c;return P[j](C(a,c));}
  const x=N(a),y=N(c);if(E(x))return x;if(E(y))return y;
  const R={'+':x+y,'-':x-y,'*':x*y};if(j in R)return Y(R[j]);
  if(j==='/')return y===0?X('#DIV/0!'):Y(x/y);
  const z=x**y;
  return x===0&&y===0||z!==z?X('#NUM!'):x===0&&y<0?X('#DIV/0!'):Y(z);
 }
 const t=v=>E(v)?v.e:L(v)?v?'TRUE':'FALSE':S(v)?JSON.stringify(v):''+v;
 return F.map(f=>f.n+'\t'+t(g(f.c,f.r))+'\n').join('');
}
for(const d of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+d,{recursive:true});fs.writeFileSync(O+'/'+d+'/values.txt',wb(fs.readFileSync(I+'/'+d+'/workbook.txt','utf8')));}
