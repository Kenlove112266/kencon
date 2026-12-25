// usage: require('./load')(htmlPath, modelPath) -> {b,p,errs}
const { chromium } = require('playwright');const fs=require('fs');
module.exports=async function(html,model,vp){const b=await chromium.launch();const p=await b.newPage({viewport:vp||{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(process.env.STK?String(e.stack).slice(0,700):e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('C:'+m.text())});
await p.goto('file://'+html);await p.waitForFunction(()=>typeof tiaSend==='function',null,{timeout:60000});await p.waitForTimeout(600);await p.evaluate(()=>{const o=document.getElementById('login');if(o)o.remove();KC_USER={u:'t',n:'t',k:'',owner:false};startApp();});await p.waitForTimeout(800);
if(model)await p.evaluate(J=>{document.querySelectorAll('dialog').forEach(d=>d.open&&d.close());M=JSON.parse(J);changed();runFEM();},fs.readFileSync(model,'utf8'));
return {b,p,errs};}
