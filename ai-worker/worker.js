/* KenCon AI proxy — Cloudflare Worker
 * ให้ "น้องเตี้ย" ในโปรแกรม KenCon Structure 3D ใช้ Claude ได้โดยลูกค้าไม่ต้องมี API key
 * key ของเจ้าของโปรแกรมเก็บเป็น Secret ใน Cloudflare เท่านั้น (ไม่อยู่ในไฟล์นี้ และไม่ส่งถึงเบราว์เซอร์)
 *
 * ต้องตั้งค่าใน Cloudflare (Settings → Variables and Secrets / Bindings):
 *   Secret  ANTHROPIC_API_KEY   key จาก console.anthropic.com
 *   KV      KV                  KV namespace สำหรับนับโควต้า
 *   (ไม่บังคับ) DAILY_PER_ID=30  DAILY_PER_IP=60  DAILY_GLOBAL=500  MODEL=claude-sonnet-5-5
 *   (ไม่บังคับ) ALLOWED_ORIGINS=https://kenlove112266.github.io
 */
const REVOKED_URL = 'https://kenlove112266.github.io/kencon/revoked.json';

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || 'https://kenlove112266.github.io').split(',').map(s => s.trim()).filter(Boolean);
    const cors = { 'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Vary': 'Origin' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method === 'GET') return json({ ok: true, app: 'KenCon AI proxy' });
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    if (!allowed.includes(origin)) return json({ error: 'เว็บนี้ไม่ได้รับอนุญาตให้ใช้ AI ของ KenCon' }, 403);
    if (!env.ANTHROPIC_API_KEY || !env.KV) return json({ error: 'เซิร์ฟเวอร์ AI ยังตั้งค่าไม่ครบ (ANTHROPIC_API_KEY / KV)' }, 500);

    let body; try { body = await req.json(); } catch (e) { return json({ error: 'ข้อมูลไม่ถูกต้อง' }, 400); }
    const u = String(body.u || '').trim().toLowerCase(), prompt = String(body.prompt || '');
    if (!/^[a-z0-9._-]{3,32}$/.test(u)) return json({ error: 'ต้องเข้าสู่ระบบ KenCon ก่อนใช้ AI' }, 401);
    if (!prompt || prompt.length > 40000) return json({ error: 'คำถามยาวเกินไป' }, 400);

    // ID ที่ถูกยกเลิก (revoked.json บนเว็บ) — แคช 10 นาที
    try {
      const cache = caches.default, ck = new Request(REVOKED_URL);
      let r = await cache.match(ck);
      if (!r) { r = await fetch(REVOKED_URL, { cf: { cacheTtl: 600 } }); if (r.ok) { r = new Response(r.body, r); r.headers.set('Cache-Control', 'max-age=600'); ctx.waitUntil(cache.put(ck, r.clone())); } }
      if (r.ok) { const j = await r.json(); if ((j.ids || []).map(x => String(x).toLowerCase()).includes(u)) return json({ error: 'ID นี้ถูกยกเลิกสิทธิ์แล้ว' }, 403); }
    } catch (e) { }

    // โควต้ารายวัน (เวลาไทย)
    const day = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), ip = req.headers.get('CF-Connecting-IP') || 'x';
    const lim = { id: +env.DAILY_PER_ID || 30, ip: +env.DAILY_PER_IP || 60, g: +env.DAILY_GLOBAL || 500 };
    const K = { id: `q:${day}:${u}`, ip: `ip:${day}:${ip}`, g: `g:${day}` };
    const [nId, nIp, nG] = await Promise.all([K.id, K.ip, K.g].map(async k => +(await env.KV.get(k)) || 0));
    if (nG >= lim.g) return json({ error: 'AI ของ KenCon ใช้ครบโควต้ารวมของวันนี้แล้ว ลองใหม่พรุ่งนี้นะครับ', left: 0 }, 429);
    if (nId >= lim.id || nIp >= lim.ip) return json({ error: `ใช้ AI ครบ ${lim.id} ครั้งของวันนี้แล้ว ลองใหม่พรุ่งนี้นะครับ`, left: 0 }, 429);

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: env.MODEL || 'claude-sonnet-5-5', max_tokens: 2000, messages: [{ role: 'user', content: prompt }] })
    });
    if (!res.ok) { let m = 'HTTP ' + res.status; try { const j = await res.json(); m += ' ' + (j.error && j.error.message || ''); } catch (e) { } return json({ error: 'AI ตอบไม่ได้ตอนนี้ (' + m + ')' }, 502); }
    const j = await res.json(), text = (j.content || []).map(c => c.text || '').join('');
    const ttl = { expirationTtl: 3 * 86400 };
    ctx.waitUntil(Promise.all([env.KV.put(K.id, String(nId + 1), ttl), env.KV.put(K.ip, String(nIp + 1), ttl), env.KV.put(K.g, String(nG + 1), ttl)]));
    return json({ text, left: Math.max(0, lim.id - nId - 1) });
  }
};
