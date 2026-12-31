// node tools/qa/illustration502.js index.html model.kencon.json [โฟลเดอร์ภาพ]
// ตรวจพิกเซลในกรอบ 3D จริง รวมกรณีตัวเข้ารหัสภาพในเบราว์เซอร์เสีย
const load = require('./load'), path = require('node:path'), fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const [html, model, out] = process.argv.slice(2);
  if (out) fs.mkdirSync(out, { recursive: true });
  const { b, p, errs } = await load(path.resolve(html), path.resolve(model), { width: 1416, height: 852 });
  try {
    await p.evaluate(async () => { await openReport(); await REP_READY; await bcSteelIdle(); });
    await p.locator('#rpGallery').click();
    const before = await p.evaluate(() => {
      window.root502 = () => document.querySelector('#rpView497>div').shadowRoot.querySelector('#ill499>div').shadowRoot;
      window.sig502 = () => JSON.stringify([M, DES.mem, DES.slab, DES.found, bbsData(), document.querySelectorAll('#report .pg').length]);
      window.encode502 = kcPngData;
      window.toBlob502 = HTMLCanvasElement.prototype.toBlob;
      return sig502();
    });
    const el = s => p.locator('#ill499 ' + s);
    const ready = () => p.waitForFunction(() => {
      const r = root502();
      return !r.getElementById('save').disabled && r.querySelector('#iso svg');
    }, null, { timeout: 60000 });
    const click = async s => { await el(s).click(); await ready(); };
    const pixels = async (data, file = false) => p.evaluate(async ([src, file]) => {
      const im = new Image(); im.src = src; await im.decode();
      const w = im.naturalWidth, h = im.naturalHeight;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d', {willReadFrequently:true}); g.drawImage(im, 0, 0);
      const rgba = g.getImageData(0, 0, w, h).data;
      let n = 0;
      for (let y = file ? 270 : 0; y < (file ? 1240 : h); y++) {
        for (let x = file ? 1030 : 0; x < w; x++) {
          const i = (y*w+x)*4;
          if (rgba[i+3] && Math.max(rgba[i],rgba[i+1],rgba[i+2])-Math.min(rgba[i],rgba[i+1],rgba[i+2]) > 38) n++;
        }
      }
      return {w,h,n};
    }, ['data:image/png;base64,' + data.toString('base64'), file]);
    await p.locator('#illustration').click(); await ready();
    const first = await el('#level option').first().getAttribute('value');
    const normal = [];
    for (const mode of ['normal','broken-canvas','broken-png']) {
      await p.evaluate(mode => {
        if (mode === 'broken-canvas') HTMLCanvasElement.prototype.toBlob = function(cb) {
          cb(new Blob([Uint8Array.of(137,80,78,71)], {type:'image/png'}));
        };
        if (mode === 'broken-png') {
          HTMLCanvasElement.prototype.toBlob = window.toBlob502;
          kcPngData = async () => 'data:image/png;base64,iVBORw==';
        }
      },mode);
      for (let i=0;i<3;i++) {
        const name = mode + '-' + ['floor','beam','elevation'][i];
        await click('[data-tab="' + i + '"]');
        if (i===0) { await el('#level').selectOption(first); await ready(); await click('#mode0'); }
        const back = mode === 'broken-png';
        const surface = back ? '[data-backup] path' : 'image';
        assert.ok(await el('#iso ' + surface).count(), name);
        const ink = await pixels(await el('#iso').screenshot());
        if (!back && mode === 'normal') normal[i] = ink.n;
        assert.ok(ink.n > 800 && ink.n > .7*normal[i] && ink.n < 1.3*normal[i], JSON.stringify({name,ink,normal}));
        if (out) await p.screenshot({path:path.join(out,name+'.png')});
        await el('[data-full="iso"]').click();
        await el('#view ' + surface).first().waitFor({state:'attached'});
        await el('#plus').click();
        assert.ok((await pixels(await el('#view').screenshot())).n > 800,name+' zoom');
        await el('#exit').click();
        const download = p.waitForEvent('download', {timeout:60000});
        await el('#save').click();
        const png = fs.readFileSync(await (await download).path()), exported = await pixels(png,true);
        assert.ok(exported.w===2160 && exported.h===1530 && exported.n>5000, JSON.stringify({name,exported}));
        if (out) fs.writeFileSync(path.join(out,name+'-saved.png'),png);
        console.log(name, ink.n, exported.n);
      }
    }
    await p.evaluate(() => {
      kcPngData = window.encode502;
      const r = root502();
      for (let n=0; n<12; n++) r.querySelector('[data-tab="'+n%3+'"]').click();
      r.querySelector('[data-tab="1"]').click();
      r.querySelector('#mode1').click();
    });
    await ready();
    assert.equal(await el('#title').textContent(),'แปลนคาน');
    assert.equal(await el('#mode1').getAttribute('aria-pressed'),'true');
    await el('#close').click();
    assert.ok(await p.evaluate(b => sig502()===b, before),'ข้อมูลหรือรายงานเปลี่ยน');
    assert.deepEqual(errs.filter(e => !/version\.json.*scheme "file"/.test(e)), []);
    console.log(path.basename(model), 'ผ่าน');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
