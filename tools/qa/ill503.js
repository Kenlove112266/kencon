// node ill3.js <html> <model> <outprefix> [idx,idx|all]
const L=require('./load');const [,,H,F,O,WH]=process.argv;(async()=>{const {b,p,errs}=await L(H,F,{width:1900,height:1000});await p.waitForTimeout(800);
if(process.env.BREAK)await p.evaluate(()=>{HTMLCanvasElement.prototype.getContext;window.CompressionStream=undefined;window.Worker=undefined;window.kcPngData=async()=>'data:image/png;base64,AAAA';kcPngData=window.kcPngData;HTMLImageElement.prototype.decode=()=>Promise.resolve();});
await p.evaluate(async()=>{window.__LT=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__LT.push(Math.round(e.duration))}).observe({entryTypes:['longtask']});await runFA();await openReport();await REP_READY;await bcSteelIdle()});
await p.locator('#rpGallery').click();await p.locator('#illustration').click();
const st=await p.evaluate(()=>{window.R=()=>document.querySelector('#rpView497>div').shadowRoot.querySelector('#ill499>div').shadowRoot;
window.idle=async()=>{const t=performance.now();for(;;){await new Promise(r=>setTimeout(r,20));const x=R().querySelector('#iso').textContent;if(!/กำลังวาด/.test(x)&&(R().querySelector('#iso svg')||x))return Math.round(performance.now()-t);if(performance.now()-t>60000)throw Error('ค้าง '+x)}};
window.go=async([t,v,m])=>{const r=R();r.querySelector('[data-tab="'+t+'"]').click();const s=r.getElementById(t===2?'axis':'level');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));r.getElementById('mode'+m).click();__LT.length=0;return idle()};
const r=R(),o=[];for(let t=0;t<3;t++){const b=r.querySelector('[data-tab="'+t+'"]');if(b.disabled)continue;b.click();const s=r.getElementById(t===2?'axis':'level');for(const q of s.options)for(const m of [0,1])o.push([t,q.value,m,q.textContent])}return o});
let mx=0;for(const [i,q] of st.entries()){if(WH!=='all'&&!WH.split(',').includes(''+i))continue;
const r=await p.evaluate(async q=>{const ms=await go(q);const s=R().querySelector('#iso svg'),d=R().querySelector('#iso [data-surface]');return {ms,lt:Math.max(0,...__LT),n:d?d.childElementCount:0,kb:d?Math.round(d.innerHTML.length/1024):0,bad:d&&/NaN|undefined|Infinity/.test(d.innerHTML),img:s?s.querySelectorAll('image').length:-1,t:s?'':R().querySelector('#iso').textContent}},q);mx=Math.max(mx,r.lt);
console.log(i,q.join('|'),JSON.stringify(r));if(O!=='-')await p.locator('#iso').screenshot({path:O+'_'+i+'.png'});}
console.log(F.split('/').pop(),'views',st.length,'maxLT',mx,'errs',errs.filter(e=>!/version.json/.test(e)));await b.close()})();
