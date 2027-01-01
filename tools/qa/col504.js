// เบอร์เสาในภาพประกอบ: ชื่อครบทุกต้น สีไม่ซ้ำ กดเบอร์แล้วเน้นถูก + ถ่ายรูป
const L=require('./load'),fs=require('fs');(async()=>{const [,,H,F,O]=process.argv;const {b,p,errs}=await L(H,F,{width:1918,height:1000});await p.waitForTimeout(700);
await p.evaluate(async()=>{await runFA();await openReport();await REP_READY;await bcSteelIdle();download=async(bl)=>{const r=new FileReader();await new Promise(k=>{r.onload=k;r.readAsDataURL(bl)});window.__png=r.result}});
await p.locator('#rpGallery').click();await p.locator('#illustration').click();
const idle=()=>p.waitForFunction(()=>{const r=document.querySelector('#rpView497>div').shadowRoot.querySelector('#ill499>div').shadowRoot;window.IR=r;return !!r.querySelector('#iso svg')||/ไม่มี|ไม่สำเร็จ/.test(r.querySelector('#iso').textContent)},null,{timeout:60000}).then(()=>p.waitForTimeout(150));
await idle();let bad=0;
for(const t of [0,1]){const tb=p.locator('#ill499 [data-tab="'+t+'"]');if(await tb.isDisabled())continue;await tb.click();await idle();const ls=await p.evaluate(()=>[...IR.querySelector('#level').options].map(o=>o.value));
for(const l of ls){await p.locator('#ill499 #level').selectOption(l);await idle();const r=await p.evaluate(()=>{const z=+IR.querySelector('#level').selectedOptions[0].text.split('·').pop().match(/-?[\d.]+/)[0];const want=A.mem.filter(e=>e.kind==='C'&&!e.sw&&Math.min(e.a[2],e.b[2])<z-.01&&Math.max(e.a[2],e.b[2])>=z-.01).map(e=>DES.mem[e.id].mark).sort();const got=[...IR.querySelectorAll('#flat g[data-col504]')].map(q=>q.dataset.col504).sort();const ks=[...IR.querySelectorAll('#key [data-key^="C:"]')];const cs=ks.map(k=>k.firstChild.style.background);return {want:want.length,ok:want.join()===got.join(),keys:ks.length,uniq:new Set(cs).size===cs.length,miss:[...new Set(want)].filter(m=>!ks.some(k=>k.dataset.key==='C:'+m))}});if(!r.ok||!r.uniq||r.miss.length)bad++;console.log(t,l,JSON.stringify(r))}
if(O)await p.screenshot({path:O+'_tab'+t+'.png'});
const k=p.locator('#ill499 #key [data-key^="C:"]').last();if(await k.count()){await k.click();await idle();if(O)await p.screenshot({path:O+'_one'+t+'.png'});await k.click();await idle()}}
await p.evaluate(()=>window.__png='');await p.locator('#ill499 #save').click();await p.waitForFunction(()=>__png);if(O)fs.writeFileSync(O+'_save.png',Buffer.from((await p.evaluate(()=>__png)).split(',')[1],'base64'));
await p.locator('#ill499 [data-tab="2"]').click();await idle();if(O)await p.screenshot({path:O+'_tab2.png'});
console.log(F.split('/').pop(),bad?'ไม่ผ่าน '+bad:'ผ่าน',errs.filter(e=>!/version/.test(e)));await b.close()})();
