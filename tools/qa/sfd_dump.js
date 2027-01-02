// node sfd_dump.js index.html a.kencon.json … → a.json แล้ว python3 sfd_chk.py a … (pip install PyNiteFEA)
const L=require('./load'),fs=require('fs');(async()=>{const {b,p,errs}=await L(process.argv[2],process.argv[3]);
for(const f of process.argv.slice(3)){const n=f.replace(/.*\//,'').replace(/\..*/,'');
const r=await p.evaluate(async J=>{M=JSON.parse(J);changed();runFEM();const cs=KS.combos(M,'U'),out={cs};
out.nodes=A.nodes.map(n=>[n.x,n.y,n.z,n.fix||'']);out.pd=!!M.pdelta;out.strips=A.strips.length;
out.els=A.els.map((e,q)=>({a:e.a,b:e.b,id:e.mem.id,kind:e.mem.kind,sec:e.mem.sec,rel:e.mem.rel,t0:e.t0,t1:e.t1,off:e.mem.off||(e.mem.src&&e.mem.src.off)||null,arc:!!e.mem.arc,R:A.AX[q].R,L:A.AX[q].L,p:A.props[q]}));
out.ld={};for(const c of ['D','L','WX','WY','WU','EX','EY'])if(A.LD[c])out.ld[c]={el:A.LD[c].el,nd:A.LD[c].nd};
const br=[];for(const sl of M.slabs){if(sl.kind==='none'||sl.kind==='gs'||sl.cant)continue;const c=(sl.poly?null:[[sl.x1,sl.y1],[sl.x2,sl.y2],[sl.x2,sl.y1],[sl.x1,sl.y2]]);if(!c){out.poly=1;const ids=sl.poly.map(p=>A.B.node([p[0],p[1],sl.z])).filter(x=>x!==undefined);for(let i=1;i<ids.length;i++)br.push([ids[0],ids[i]]);if(ids.length>3)br.push([ids[1],ids[ids.length-1]]);continue}const q=c.map(p=>A.B.node([p[0],p[1],sl.z]));if(q[0]!==undefined&&q[1]!==undefined)br.push([q[0],q[1]]);if(q[2]!==undefined&&q[3]!==undefined)br.push([q[2],q[3]])}out.br=br;out.story=A.story.map(x=>({z:x.z,WX:x.WX,WY:x.WY,E:x.E}));out.fc=M.fc;
out.d=cs.map(c=>A.els.map((e,q)=>KS.elDiagram(A,q,c.f,9).map(p=>[p.x,p.P,p.Vy,p.Vz,p.T,p.Mz,p.My])));
out.R=Object.fromEntries(Object.entries(A.R).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([c,a])=>[c,Array.from(a)]))]));return JSON.stringify(out)},fs.readFileSync(f,'utf8'));fs.writeFileSync(n+'.json',r);
const o=JSON.parse(r);console.log(n,'combos',o.cs.length,'els',o.els.length,'rel',o.els.filter(e=>e.rel).length,'off',o.els.filter(e=>e.off).length,'arc',o.els.filter(e=>e.arc).length,'pd',o.pd,'poly',o.poly,'fix',[...new Set(o.nodes.map(n=>n[3]))].join(','), JSON.stringify(o.els.find(e=>e.rel)?.rel))}
await b.close()})()
