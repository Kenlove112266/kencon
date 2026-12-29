// node tools/qa/grid499.js index.html model.kencon.json ...  ตรวจพิกัดในหน้าต่างภาพประกอบจริง
const load = require('./load'), path = require('node:path'), assert = require('node:assert/strict');

async function check(html, model) {
  const { b, p, errs } = await load(path.resolve(html), path.resolve(model));
  try {
    await p.evaluate(async () => { openReport(); await REP_BUILD; await REP_READY; await bcSteelIdle(); });
    await p.locator('#rpGallery').click();
    const before = await p.evaluate(() => {
      window.illRoot = () => document.querySelector('#rpView497>div').shadowRoot.querySelector('#ill499>div')?.shadowRoot;
      window.signature499 = () => JSON.stringify([M, DES.mem, DES.slab, DES.found, bbsData(), document.querySelectorAll('#report .pg').length]);
      // เก็บกล้องที่ใช้วาดผิว 3D แล้วฉายตำแหน่งจากโมเดลโดยตรงเพื่อตรวจปลายเส้น
      const original = project458;
      project458 = (...args) => {
        const view = original(...args);
        if (args[1] === 1000 && args[2] === 880) window.isoProject = view.project;
        return view;
      };
      return signature499();
    });
    await p.locator('#illustration').click();
    const ready = () => p.waitForFunction(() => {
      const root = illRoot(), el = root?.getElementById('iso');
      return el?.querySelector('image') || (el?.textContent && !el.textContent.includes('กำลัง'));
    });
    let n = 0, axes = 0, offsets = 0, max = 0;
    for (let tab = 0; tab < 3; tab++) {
      const button = p.locator('#ill499 [data-tab="' + tab + '"]');
      if (await button.isDisabled()) continue;
      await button.click();
      const select = p.locator('#ill499 ' + (tab === 2 ? '#axis' : '#level'));
      for (const value of await select.locator('option').evaluateAll(L => L.map(x => x.value))) {
        await select.selectOption(value);
        await ready();
        const r = await p.evaluate(tab => {
          const root = illRoot(), q = sel => [...root.querySelectorAll(sel)];
          const grid = [M.grid.x, M.grid.y], plan = tab !== 2;
          const axis = +root.getElementById('axis').value, k = !plan && axis >= grid[0].length ? 1 : 0;
          const v = plan ? grid[0].at(-1) : grid[k][axis - (k ? grid[0].length : 0)];
          const cols = A.mem.filter(e => e.kind === 'C' && !e.sw && !e.swRigid && (KS.parseRC(e.sec) || KS.circD(e.sec)));
          const pos = e => {
            const off = KS.colOff(e) || [0, 0];
            return [e.a[0] + off[0], e.a[1] + off[1], Math.min(e.a[2], e.b[2])];
          };
          const near = (a, b) => Math.abs(a - b) < 1e-6;
          const d = [], iso = [], lines = q('#flat [data-grid]'), bars = q('#flat [data-col]');
          let offset = 0;
          if (plan) {
            const level = +root.getElementById('level').value;
            const z = [...new Set([...M.slabs.filter(s => s.kind !== 'none').map(s => s.z), ...A.mem.filter(e => e.kind === 'B' && !e.sw && !e.swRigid).map(e => e.a[2])])].sort((a,b) => a-b)[level];
            for (const col of cols.filter(e => e.a[2] < z && e.b[2] >= z - .001)) {
              const p = pos(col);
              if (!grid.every((a,j) => a.some(t => near(t,col.a[j])))) continue;
              const center = grid.map((a,j) => {
                const axis = i => +lines.find(g => g.dataset.grid === j + '-' + i).firstElementChild.getAttribute(j ? 'y1' : 'x1');
                const step = a.length > 1 ? (axis(a.length-1)-axis(0))/(a.at(-1)-a[0]) : 0;
                return axis(a.findIndex(t => near(t,col.a[j]))) + (p[j]-col.a[j])*step;
              });
              if (KS.colOff(col)?.some(x => x)) offset++;
              d.push(Math.min(...bars.map(r => {
                const b = r.getBBox();
                return Math.hypot(b.x+b.width/2-center[0], b.y+b.height/2-center[1]);
              })));
            }
          } else {
            for (const r of bars) {
              const b = r.getBBox(), x = b.x + b.width/2;
              const diff = Math.min(...lines.map(l => Math.abs(l.x1.baseVal.value - x)));
              if (diff < .01 || cols.every(e => !KS.colOff(e)?.some(x => x) && grid[1-k].some(t => near(e.a[1-k],t)))) d.push(diff);
            }
          }
          for (const g of q('#iso [data-axis]')) {
            const i = k ? Number(g.dataset.axis)-1 : g.dataset.axis.charCodeAt(0)-65, l = g.querySelector('line[stroke-dasharray]');
            const expected = cols.map(pos).filter(p => near(p[1-k], grid[1-k][i]) && (plan || near(p[k], v)));
            if (!expected.length) continue;
            const [x,y] = isoProject(expected.sort((a,b) => (plan ? b[0]-a[0] : 0) || a[2]-b[2])[0]);
            iso.push(Math.hypot(x-l.x1.baseVal.value, y-l.y1.baseVal.value));
          }
          return { n:d.length, axes:iso.length, offset, max:Math.max(0,...d,...iso), msg:root.getElementById('iso').textContent.slice(0,50) };
        },tab);
        assert.ok(!/ไม่สำเร็จ|NaN|undefined/.test(r.msg) && r.max < .01, JSON.stringify({ tab,value,r }));
        n += r.n; axes += r.axes; offsets += r.offset; max = Math.max(max,r.max);
      }
    }
    await p.locator('#ill499 #close').click();
    assert.ok(await p.evaluate(v => signature499() === v,before),'ข้อมูลโครงการหรือรายงานเปลี่ยน');
    assert.ok(n > 0 && axes > 0); assert.deepEqual(errs.filter(e => !/version\.json.*scheme "file"/.test(e)),[]);
    console.log(path.basename(model), { n,axes,offsets,max },'ผ่าน');
  } finally { await b.close(); }
}
(async () => { for (const model of process.argv.slice(3)) await check(process.argv[2],model); })().catch(e => { console.error(e); process.exitCode = 1; });
