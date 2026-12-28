/* insight engine: forward/backward pass in whole working days (P6 retained logic) */
(function(root){
const DAY=864e5,di=s=>Math.round(Date.parse(s.slice(0,10)+'T00:00:00Z')/DAY),ds=n=>new Date(n*DAY).toISOString().slice(0,10);
function cal(c){const w=new Set(c.workdays),h=new Set(c.holidays.map(di)),iso=n=>{const d=new Date(n*DAY).getUTCDay();return d||7},m={};
 const wk=n=>m[n]===undefined?(m[n]=w.has(iso(n))&&!h.has(n)):m[n];
 return{wk,fwd:t=>{while(!wk(t))t++;return t},back:t=>{while(!wk(t-1))t--;return t},           // t = day boundary: start of day t = end of day t-1
  add(t,d){if(d<=0)return t;t=this.fwd(t);while(d>0){if(wk(t))d--;t++}return t},
  sub(t,d){if(d<=0)return t;t=this.back(t);while(d>0){t--;if(wk(t))d--}return t},
  diff(a,b){let n=0;const s=a<b?1:-1;for(let x=Math.min(a,b);x<Math.max(a,b);x++)if(wk(x))n++;return n*s}}}
/* P: {dd, cals:{id:{workdays,holidays}}, acts:[{id,cal,st:'N|A|C',rem,as,af,type}], links:[{s,p,t,lag}]}, ch:{id:{rem,notBefore}} */
function run(P,ch={}){const C={};for(const k in P.cals)C[k]=cal(P.cals[k]);const A={},pr={},su={};P.acts.forEach(a=>{A[a.id]=a;pr[a.id]=[];su[a.id]=[]});P.links.forEach(l=>{if(A[l.s]&&A[l.p]){pr[l.s].push(l);su[l.p].push(l)}});
 const dd=di(P.dd)+1,R={},deg={},q=[];P.acts.forEach(a=>{deg[a.id]=pr[a.id].length;if(!deg[a.id])q.push(a.id)});const ord=[];while(q.length){const x=q.shift();ord.push(x);su[x].forEach(l=>{if(--deg[l.s]===0)q.push(l.s)})}
 for(const id of ord){const a=A[id],c=C[a.cal],k=ch[id]||{};const cp=a.st==='C',rem=cp?0:k.rem!=null?k.rem:a.rem;let t=dd,ff=0,ffd=null,drv=null;for(const l of pr[id]){const p=R[l.p],pa=A[l.p],pc=C[pa.cal];if(!p||pa.type==='LOE')continue;let v;
   if(l.t==='FS'){v=l.lag>=0?pc.add(p.ef,l.lag):pc.sub(p.ef,-l.lag);if(v>t){t=v;drv=l.p}}else if(l.t==='SS'){v=pc.add(p.es,l.lag);if(a.st!=='A'&&v>t){t=v;drv=l.p}}else if(l.t==='FF'){v=pc.add(p.ef,l.lag);if(v>ff){ff=v;ffd=l.p}}}
  if(cp){R[id]={es:di(a.as),ef:Math.max(t,ff),fin:di(a.af)+1,done:1};continue}
  if(k.notBefore){const nb=di(k.notBefore);if(nb>t){t=nb;drv='*'}}
  let es=rem>0?c.fwd(t):t,ef=c.add(es,rem);if(ff>ef){ef=ff;drv=ffd;}R[id]={es:a.st==='A'?di(a.as):es,rs:es,ef,drv}}
 const fin=Math.max(...P.acts.filter(a=>a.type!=='LOE'&&R[a.id]).map(a=>R[a.id].ef)),end=P.must?di(P.must)+1:fin;
 for(const id of ord.slice().reverse()){const a=A[id],r=R[id],c=C[a.cal];if(a.type==='LOE')continue;const rem=r.done?0:(ch[id]||{}).rem??a.rem;let lf=end;for(const l of su[id]){const s=R[l.s],sa=A[l.s];if(!s||sa.type==='LOE'||s.lf==null)continue;let v;if(l.t==='FS')v=c.sub(s.ls,Math.max(0,l.lag));else if(l.t==='FF')v=c.sub(s.lf,l.lag);else{v=c.add(c.sub(s.ls,l.lag),rem)}if(v<lf)lf=v}
  r.lf=lf;r.ls=c.sub(lf,rem);r.tf=c.diff(r.ef,lf)}
 return{R,end:fin,ord,loop:P.acts.length-ord.length}}
root.CPM={run,di,ds,cal}})(typeof window!=='undefined'?window:globalThis);
