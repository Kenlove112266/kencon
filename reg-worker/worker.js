/****************************************************************************************
 * KenCon / KenPlan — เซิร์ฟเวอร์ลงทะเบียนเครื่อง (1 ID ใช้ได้ 1 เครื่อง) · Cloudflare Worker
 * - เส้นทาง /kencon/...  = ID ของ KenCon Structure 3D
 * - เส้นทางอื่น /...       = ID ของ KenPlan (รูปแบบเดียวกับที่ KenPlan เรียกอยู่แล้ว)
 * ต้องตั้งใน Cloudflare:  KV namespace ผูกชื่อ REG  ·  Secret ชื่อ ADMIN_KEY (รหัสผู้ดูแล ตั้งเอง)
 * ห้ามใส่ ADMIN_KEY ในไฟล์นี้หรือใน GitHub
 ****************************************************************************************/
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type,x-admin', 'access-control-max-age': '86400' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS } });
const ID_RE = /^[a-z0-9._-]{3,32}$/, MC_RE = /^[A-Za-z0-9-]{4,64}$/;
const norm = x => String(x || '').trim().toLowerCase();

async function safeEq(a, b) {   // เทียบรหัสผู้ดูแลแบบเวลาคงที่
  const e = new TextEncoder(), [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', e.encode(String(a))), crypto.subtle.digest('SHA-256', e.encode(String(b)))]);
  const u = new Uint8Array(x), v = new Uint8Array(y); let d = 0; for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i]; return d === 0;
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (!env.REG) return J({ ok: false, why: 'no_kv' }, 500);
    const url = new URL(req.url); let path = url.pathname.replace(/\/+$/, '') || '/';
    let ns = 'kp:'; if (path === '/kencon' || path.startsWith('/kencon/')) { ns = 'kc:'; path = path.slice(7) || '/'; }
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const get = async id => { const t = await env.REG.get(ns + id); return t ? JSON.parse(t) : null; };
    const put = (id, r) => env.REG.put(ns + id, JSON.stringify(r));
    const isAdmin = async () => !!env.ADMIN_KEY && await safeEq(req.headers.get('x-admin') || '', env.ADMIN_KEY);

    if (path === '/' ) return J({ ok: true, app: ns === 'kc:' ? 'kencon' : 'kenplan', note: 'registration server' });

    // ---- ลูกค้า ----
    if (path === '/activate' && req.method === 'POST') {
      const id = norm(body.id), mc = String(body.mc || '').trim();
      if (!ID_RE.test(id) || !MC_RE.test(mc)) return J({ ok: false, why: 'bad' }, 400);
      const r = await get(id); if (!r) return J({ ok: false, why: 'unknown' }, 404);
      if (r.revoked) return J({ ok: false, why: 'revoked' }, 403);
      if (r.mc && r.mc !== mc) return J({ ok: false, why: 'other' }, 409);
      if (!r.mc) { r.mc = mc; r.at = new Date().toISOString(); r.name = String(body.n || '').slice(0, 80); await put(id, r); }
      return J({ ok: true });
    }
    if (path === '/check' && req.method === 'GET') {
      const id = norm(url.searchParams.get('id')), mc = String(url.searchParams.get('mc') || '').trim();
      const r = ID_RE.test(id) ? await get(id) : null; if (!r) return J({ ok: false, why: 'unknown' });
      if (r.revoked) return J({ ok: false, why: 'revoked' });
      if (r.mc && r.mc !== mc) return J({ ok: false, why: 'other' });
      return J({ ok: true });
    }

    // ---- ผู้ดูแล (ต้องมี x-admin = ADMIN_KEY) ----
    if (['/list', '/create', '/reset', '/revoke', '/unrevoke'].includes(path)) {
      if (!await isAdmin()) return J({ ok: false, why: 'auth' }, 401);
      if (path === '/list') { const ids = []; let cur; do { const p = await env.REG.list({ prefix: ns, cursor: cur }); for (const k of p.keys) { const r = await get(k.name.slice(ns.length)); if (r) ids.push({ id: k.name.slice(ns.length), mc: r.mc || '', at: r.at || '', name: r.name || '', note: r.note || '', revoked: !!r.revoked }); } cur = p.list_complete ? null : p.cursor; } while (cur); return J({ ok: true, ids }); }
      const id = norm(body.id); if (!ID_RE.test(id)) return J({ ok: false, why: 'bad' }, 400);
      let r = await get(id);
      if (path === '/create') { if (!r) r = { created: new Date().toISOString(), note: String(body.note || '').slice(0, 120) }; await put(id, r); return J({ ok: true }); }
      if (!r) return J({ ok: false, why: 'unknown' }, 404);
      if (path === '/reset') { delete r.mc; delete r.at; delete r.name; r.moved = new Date().toISOString(); }
      if (path === '/revoke') r.revoked = new Date().toISOString();
      if (path === '/unrevoke') delete r.revoked;
      await put(id, r); return J({ ok: true });
    }
    return J({ ok: false, why: 'not_found' }, 404);
  }
};
