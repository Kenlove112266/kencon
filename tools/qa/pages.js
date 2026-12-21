// node pages.js kcN.html model.json out.json
const L=require('./load'),fs=require('fs'),path=require('path');
(async()=>{const [H,MF,OUT]=process.argv.slice(2);const {b,p,errs}=await L(path.resolve(H),path.resolve(MF),{width:1600,height:1000});
p.on('dialog',d=>d.dismiss().catch(()=>{}));await p.evaluate(()=>{window.print=()=>{}});
const R={barcut:{},report:{}};
const chk=`(async(sel,pgSel)=>{const t0=performance.now();for(let i=0;i<600;i++){if(document.querySelector(sel+' '+pgSel))break;await new Promise(r=>setTimeout(r,50))}
 try{if(sel==='#report')await Promise.race([REP_READY,new Promise(r=>setTimeout(r,60000))])}catch(e){}await Promise.race([bcSteelIdle(),new Promise(r=>setTimeout(r,60000))]);const ms=Math.round(performance.now()-t0);
 const pgs=[...document.querySelectorAll(sel+' '+pgSel)];const bad=[];const hrefs=new Map();
 pgs.forEach((pg,i)=>{const R=pg.getBoundingClientRect();const no=(pg.querySelector('.rp b,.sheetno b,.tb-no b')||{}).textContent||String(i+1);const issue=[];
  const pend=pg.querySelectorAll('image[data-st]').length;if(pend)issue.push('ภาพค้าง '+pend);
  pg.querySelectorAll('image[href^="data:"]').forEach(im=>hrefs.set(im.getAttribute('href'),no));
  let ov=0;for(const el of pg.querySelectorAll('*')){if(el.closest('svg')&&el.tagName.toLowerCase()!=='svg')continue;if(el.tagName.toLowerCase()==='svg'&&el.parentElement&&el.parentElement.closest('svg'))continue;const q=el.getBoundingClientRect();if(!q.width||!q.height)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')continue;ov=Math.max(ov,q.bottom-R.bottom,q.right-R.right,R.left-q.left,R.top-q.top)}if(ov>2)issue.push('ล้นกรอบ '+Math.round(ov)+'px');
  const tx=pg.innerText;const m=tx.match(/undefined|NaN|\\[object|Infinity/);if(m)issue.push('ข้อความผิด: '+m[0]+' …'+tx.slice(Math.max(0,m.index-30),m.index+20).replace(/\\s+/g,' '));
  pg.querySelectorAll('canvas').forEach(cv=>{try{const g=cv.getContext('2d');const d=g.getImageData(0,0,cv.width,cv.height).data;let s=0;for(let k=0;k<d.length;k+=4000)s+=(d[k]!==248||d[k+1]!==250);if(!s)issue.push('ภาพ canvas ว่าง')}catch(e){}});
  if(issue.length)bad.push([no,issue]);});
 const dec=await Promise.all([...hrefs.keys()].map(h=>new Promise(res=>{const x=new Image();x.onload=()=>res(1);x.onerror=()=>res(0);x.src=h})));const keys=[...hrefs.keys()];dec.forEach((ok,i)=>{if(!ok)bad.push([hrefs.get(keys[i]),['ภาพเหล็กเสีย']])});
 const prog=(document.querySelector('#report .rbar small')||{}).textContent||'';
 return {ms,pages:pgs.length,imgs:keys.length,bad,prog}})`;
for(const f of ['','found','col','beam','slab','stair','lift']){const e0=errs.length;
 await p.evaluate(f=>{document.getElementById('bcut')?.remove();openBarCut(f)},f);await p.waitForTimeout(300);
 const r=await p.evaluate(`${chk}('#bcut','.bcpg:not(.bccut)')`);r.errs=errs.slice(e0).filter(e=>!/version|kenlove|net::/.test(e));r.open=await p.evaluate(()=>!!document.getElementById('bcut'));R.barcut[f||'ทั้งหมด']=r;console.log('barcut',f||'all',r.ms,r.pages,r.imgs,JSON.stringify(r.bad).slice(0,300),r.errs.join('|').slice(0,200));}
await p.evaluate(()=>{document.getElementById('bcut')?.remove();document.body.classList.remove('bcp')});
const reps=[['full',()=>{REP_EQ=false;openReport()}],['repeq',()=>{REP_EQ=true;openReport()}],['soil',()=>{cmd.go=1;cmd('soilrep');cmd.go=0}]];
for(const [nm,fn] of reps){const e0=errs.length;await p.evaluate(`(${fn.toString()})()`);await p.waitForTimeout(300);const r=await p.evaluate(`${chk}('#report','.pg')`);r.errs=errs.slice(e0).filter(e=>!/version|kenlove|net::/.test(e));R.report[nm]=r;console.log('report',nm,r.ms,r.pages,r.imgs,r.prog,JSON.stringify(r.bad).slice(0,300),r.errs.join('|').slice(0,200));await p.evaluate(()=>{document.getElementById('report')?.remove();document.body.classList.remove('rep')});}
// per-item reports
const keys=await p.evaluate(()=>{dlgRepPick();const k=[...document.querySelectorAll('#dlg [data-rk]')].map(b=>b.dataset.rk).filter(k=>k!=='ALL');document.getElementById('dlg').close();return k});
for(const k of keys){const e0=errs.length;await p.evaluate(k=>{REPPICK=new Set([k]);dlgRepPick();const d=document.getElementById('dlg');[...d.querySelectorAll('footer button')].find(b=>/รายการคำนวณ/.test(b.textContent)).click()},k);await p.waitForTimeout(400);
 const r=await p.evaluate(`${chk}('#report','.pg')`);r.errs=errs.slice(e0).filter(e=>!/version|kenlove|net::/.test(e));R.report[k]=r;console.log('item',k,r.ms,r.pages,r.imgs,JSON.stringify(r.bad).slice(0,250),r.errs.join('|').slice(0,200));await p.evaluate(()=>{document.querySelectorAll('dialog').forEach(d=>d.open&&d.close());document.getElementById('report')?.remove();document.body.classList.remove('rep')});}
fs.writeFileSync(OUT,JSON.stringify(R,null,1));await b.close();})();
