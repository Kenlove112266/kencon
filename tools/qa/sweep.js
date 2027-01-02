// usage: node sweep.js kcNNN.html model.json out.json
const L=require('./load'),fs=require('fs'),path=require('path');
(async()=>{const [H,MF,OUT]=process.argv.slice(2);const {b,p,errs}=await L(path.resolve(H),path.resolve(MF),{width:1600,height:1000});
p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.evaluate(()=>{window.__pc=0;window.print=()=>{window.__pc++};window.__dl=[];const od=window.download;window.download=(bl,n)=>{window.__dl.push(n)};window.open=()=>null;HTMLInputElement.prototype.click=function(){};
window.__base=new Set([...document.body.children]);window.__M0=(typeof PC!=='undefined'&&PC.on&&PC.base?PC.base:JSON.stringify(M));});
const tabs=await p.evaluate(()=>Object.keys(RIB));const res=[];
for(const tab of tabs){if(process.env.TAB&&tab!==process.env.TAB)continue;await p.evaluate(t=>{TAB=t;renderRibbon()},tab);
 const n=await p.evaluate(()=>[...document.querySelectorAll('#ribbon button, #ribbon select')].length);
 for(let i=0;i<n;i++){
  const info=await p.evaluate(([t,i])=>{TAB=t;renderRibbon();const el=[...document.querySelectorAll('#ribbon button, #ribbon select')][i];if(!el)return null;return {label:(el.textContent||el.title||el.id||'').trim().replace(/\s+/g,' ').slice(0,40),k:el.dataset.k||el.dataset.c||el.dataset.cmd||el.id||'',tag:el.tagName}},[tab,i]);
  if(!info)continue;if(info.tag==='SELECT'){res.push({tab,...info,skip:'select'});continue}
  await p.evaluate(()=>{window.__M0=(typeof PC!=='undefined'&&PC.on&&PC.base?PC.base:JSON.stringify(M));window.__S0=JSON.stringify((Q=>Q.members.map(m=>[m.id,m.sec]).concat((Q.roofs||[]).map(r=>[r.id,r.secRafter,r.secOv||null])))(typeof PC!=='undefined'&&PC.on&&PC.base?JSON.parse(PC.base):M))});const e0=errs.length;const t0=Date.now();let hang=false;
  const r=await Promise.race([p.evaluate(async([t,i])=>{const el=[...document.querySelectorAll('#ribbon button')].filter((x,j)=>1)[0]&&[...document.querySelectorAll('#ribbon button, #ribbon select')][i];let ex=null;try{el.click()}catch(e){ex=e.message}
   await new Promise(r=>setTimeout(r,1200));try{if(document.getElementById('report'))await Promise.race([REP_READY,new Promise(r=>setTimeout(r,30000))])}catch(e){}try{await Promise.race([bcSteelIdle(),new Promise(r=>setTimeout(r,30000))])}catch(e){}
   const st={ex,busy:typeof KC_BUSY!=='undefined'?KC_BUSY:0,bc:document.querySelectorAll('#bcut .bcpg').length,rp:document.querySelectorAll('#report .pg').length,pend:document.querySelectorAll('image[data-st]').length,dlg:[...document.querySelectorAll('dialog')].filter(d=>d.open).map(d=>(d.querySelector('h2,h3,b,header')||d).textContent.trim().slice(0,30)),toast:[...document.querySelectorAll('.toast,#toast')].map(x=>x.textContent.trim()).filter(Boolean).slice(-1)[0]?.slice(0,90)};
   for(let t=0;t<150&&typeof dry440!=='undefined'&&dry440;t++)await new Promise(r=>setTimeout(r,200));   // v501: รอให้ลองแบบบนสำเนาจบก่อนอ่านหน้าตัด (เดิมอ่านค่าของสำเนา)
   for(let t=0;t<300&&(KC_BUSY||RUN493);t++)await new Promise(r=>setTimeout(r,200));   // v505: รอให้คำสั่งจบก่อนคืนโมเดล
   // cleanup
   document.querySelectorAll('dialog').forEach(d=>{if(d.open)try{d.close()}catch(e){}});
   for(const c of [...document.body.children])if(!window.__base.has(c)&&!/toast/.test(c.id+c.className)){try{const x=c.querySelector('#bcX,#rpX,[id$="X"],.x458,button[aria-label="ปิด"]');if(x)x.click()}catch(e){}if(document.body.contains(c))c.remove()}
   document.body.classList.remove('bcp','rep');
   const mj=(typeof PC!=='undefined'&&PC.on&&PC.base?PC.base:JSON.stringify(M));st.modelChanged=mj!==window.__M0;st.secChanged=JSON.stringify((Q=>Q.members.map(m=>[m.id,m.sec]).concat((Q.roofs||[]).map(r=>[r.id,r.secRafter,r.secOv||null])))(typeof PC!=='undefined'&&PC.on&&PC.base?JSON.parse(PC.base):M))!==window.__S0;if(st.secChanged){const o=new Map(JSON.parse(window.__S0).map(x=>[x[0],x[1]]));st.secDiff=M.members.filter(m=>o.has(m.id)&&o.get(m.id)!==m.sec).map(m=>[m.id,m.kind,o.get(m.id),m.sec]);st.nMem=[o.size,M.members.length+(M.roofs||[]).length]}if(st.modelChanged){if(typeof PC!=='undefined'&&PC.on)pcClose(true);M=JSON.parse(window.__M0);try{changed();runFEM()}catch(e){}}
   if(typeof tool!=='undefined')try{tool='select'}catch(e){}
   return st},[tab,i]),new Promise(r=>setTimeout(()=>{hang=true;r(null)},90000))]);
  const ne=errs.slice(e0).filter(e=>!/version|kenlove|net::/.test(e));res.push({tab,...info,ms:Date.now()-t0,hang,...(r||{}),errs:ne});
  console.log(tab,i,info.label,hang?'HANG':'',r&&r.ex||'',ne.join(' | ').slice(0,200));
  if(hang){await b.close();fs.writeFileSync(OUT,JSON.stringify(res,null,1));process.exit(1)}
 }}
fs.writeFileSync(OUT,JSON.stringify(res,null,1));await b.close();})();
