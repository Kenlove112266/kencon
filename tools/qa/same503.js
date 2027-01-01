// แบบก่อสร้างทุกแผ่น + ภาพ snapCanvas เทียบ 2 เวอร์ชัน
const L=require('./load'),c=require('crypto');const h=s=>c.createHash('md5').update(s).digest('hex').slice(0,10);
(async()=>{const [a,b,...ms]=process.argv.slice(2);for(const m of ms){const R=[];for(const f of [a,b]){const {b:br,p,errs}=await L(f,m);
const r=await p.evaluate(async()=>{for(let i=0;i<200&&!(A&&DES);i++)await new Promise(r=>setTimeout(r,100));
cmd('cdraw');const t0=Date.now();await new Promise(r=>setTimeout(r,1500));let n=-1,k=0;while(Date.now()-t0<150000&&k<8){const q=CDW.S?CDW.S.length:0,e=[...document.querySelectorAll('#cdwg .cdpg')].filter(x=>x.firstElementChild).length;if(q&&q===n&&e===q)k++;else k=0;n=q;await new Promise(r=>setTimeout(r,400));}
const S=[...document.querySelectorAll('#cdwg .cdpg')].map(e=>e.innerHTML.replace(/v5\d\d/g,'vX'));
const I=[];for(const o of [{view:'3d',solid:true},{view:'3d'},{view:'3d',solid:true,show:'M3'},{view:'3d',show:'dispR'}]){try{const c=snapCanvas(o,700,450);I.push((c.toDataURL?c:c.canvas).toDataURL());}catch(e){I.push('ERR '+e.message);}}
return {S,I};});R.push(r);console.log(m,f.slice(-11),'แผ่น',r.S.length,'err',errs.length,errs[0]||'',r.I.map(x=>x.slice(0,3)=='ERR'?x:x.length).join());await br.close();}
const d=R[0].S.map((x,i)=>x===R[1].S[i]?0:i+1).filter(Boolean),e=R[0].I.map((x,i)=>x===R[1].I[i]?0:i+1).filter(Boolean);
console.log(m,R[0].S.length===R[1].S.length&&!d.length&&!e.length?'SAME':'DIFF',d.join(),e.join());if(d.length){const x=R[0].S[d[0]-1],y=R[1].S[d[0]-1];let i=0;while(x[i]===y[i])i++;console.log(x.slice(i-60,i+120),'\n---\n',y.slice(i-60,i+120));}}})();
