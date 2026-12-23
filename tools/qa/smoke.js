const L=require('./load');(async()=>{const H=process.argv[2];const fs=require('fs');let bad=0;
for(const f of fs.readdirSync(process.argv[3]||__dirname+'/../z').filter(x=>x.endsWith('.kencon.json'))){const {b,p,errs}=await L(H,(process.argv[3]||__dirname+'/../z')+'/'+f);
 const r=await p.evaluate(()=>{const o={};try{o.bbs=bbsData().length;}catch(e){o.e1=e.message}
  try{cmd('d:rebar');draw();o.rv=1}catch(e){o.e2=e.message}
  try{const P=bbsData();o.bc=0;for(const g of DES.groups.beam){if(bcBeam(g,P))o.bc++;}}catch(e){o.e3=e.message}
  try{o.rep=(typeof buildReport==='function')?1:0}catch(e){}
  o.ver=KC_VER;return o;});
 const E=errs.filter(e=>!/version|kenlove|net::|Fetch API/.test(e));console.log(f,JSON.stringify(r),E.slice(0,3));if(E.length||r.e1||r.e2||r.e3)bad++;await b.close();}
console.log(bad?'FAIL':'ALL OK');})();
