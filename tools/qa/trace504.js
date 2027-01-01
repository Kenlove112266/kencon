// ไล่น้ำหนัก: หลังคา→คาน→เสา→ฐาน เทียบคิดมือ (D และ L ค่าใช้งาน)
const L=require('./load');(async()=>{const H=process.argv[2];for(const m of process.argv.slice(3)){const {b,p}=await L(H,'/home/claude/kw/um/'+m+'.json');await p.waitForTimeout(600);
const r=await p.evaluate(async()=>{await runFA();const sp=s=>{const q=KS.parseRC(s);if(q)return q[0]*q[1]/1e4*2400;const t=KS.steelProps(s);return t?t.w:NaN};
// คิดมือ
const T={};const add=(k,v)=>T[k]=(T[k]||0)+v;let L1={};const aL=(k,v)=>L1[k]=(L1[k]||0)+v;
for(const e of A.mem){const c=KS.circD(e.sec);let w=c?Math.PI*c*c/4e4*2400:sp(e.sec);if(e.sw||e.swRigid){add('ผนังลิฟต์(โปรแกรม)',0);continue}const k=KS.parseRC(e.sec)?(e.kind==='C'?'เสา':'คาน'):'เหล็กหลังคา';add(k,w*e.L)}
for(const s of M.slabs){if(['gs','none'].includes(s.kind))continue;const a=s.poly?Math.abs(s.poly.reduce((t,q,i)=>{const n=s.poly[(i+1)%s.poly.length];return t+q[0]*n[1]-n[0]*q[1]},0)/2):(s.x2-s.x1)*(s.y2-s.y1);const sw=s.kind==='pc'?null:s.t/100*2400;add('พื้น',(sw==null?KS.slabSW?KS.slabSW(s):NaN:sw)*a+(+s.sdl||0)*a);aL('พื้น',(+s.ll||0)*a)}
for(const e of A.mem)if(e.src&&e.src.wall&&e.kind==='B'){const q=KS.wallLoad?KS.wallLoad(M,e.src):null;if(q)add('ผนังก่อ',q.w*q.segs.reduce((t,s)=>t+s[1]-s[0],0))}
const aud=A.audit||{};
// จุดรองรับ: เสาล่างสุดทุกต้น
const base={},R={D:0,L:0};const zb=Math.min(...A.mem.filter(e=>e.kind==='C').map(e=>Math.min(e.a[2],e.b[2])));
const ax=(e,c)=>{const low=e.a[2]<e.b[2],el=e.els[low?0:e.els.length-1],F=A.F[el.idx][c];return F?(low?F[0]:-F[6]):0};
const cols=A.mem.filter(e=>e.kind==='C');for(const e of cols){const at=Math.min(e.a[2],e.b[2]);if(cols.some(o=>o!==e&&Math.hypot(o.a[0]-e.a[0],o.a[1]-e.a[1])<.01&&Math.abs(Math.max(o.a[2],o.b[2])-at)<.01))continue;const D=ax(e,'D'),l=ax(e,'L');R.D+=D;R.L+=l;base[(e.sw?'W ':'')+e.a[0].toFixed(1)+','+e.a[1].toFixed(1)]=[DES.mem[e.id]?.mark,Math.round(D),Math.round(l),e.sec]}
return {T,L1,R,rows:aud.rows||aud,tot:aud.totals,base,X:M.grid.x,Y:M.grid.y,nr:M.roofs.length,tr:(M.trusses||[]).map(t=>({id:t.id,roofing:t.roofing,dl:t.dl,ll:t.ll}))}});
console.log('=====',m);console.log('คิดมือ D',JSON.stringify(Object.fromEntries(Object.entries(r.T).map(([k,v])=>[k,Math.round(v)]))),'L',JSON.stringify(r.L1));console.log('โปรแกรม rows',JSON.stringify(r.rows).slice(0,900));console.log('totals',JSON.stringify(r.tot),'ΣN เสาล่าง',JSON.stringify(r.R),JSON.stringify(r.tr));
for(const k in r.base)console.log('   ',k,r.base[k].join(' '));await b.close()}})();
