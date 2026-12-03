/* Fungsi server Vercel: semua akses database lewat sini.
   Kunci database & password login ada di Environment Variables Vercel, bukan di kode browser. */
const crypto = require('crypto');
const env = process.env;
const SB = (env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = env.SUPABASE_SERVICE_KEY || '';
const SECRET = env.AUTH_SECRET || KEY;
const PIC_PW = env.PIC_PASSWORD || 'LeadGV26';
const PAN_USER = env.PANITIA_USER || 'Committee';
const PAN_PW = env.PANITIA_PASSWORD || 'Gatver26';
const SC = { start: env.SCAN_START || '06:00', end: env.SCAN_END || '08:00' }; // jam scan PIC (WIB)
const TTL = 24 * 3600 * 1000;

/* ---------- token & util ---------- */
const b64 = s => Buffer.from(s).toString('base64url');
const mac = s => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
const sign = o => { const p = b64(JSON.stringify(o)); return p + '.' + mac(p); };
function verify(t) {
  if (typeof t !== 'string') return null;
  const [p, m] = t.split('.');
  if (!p || !m) return null;
  const e = mac(p);
  if (m.length !== e.length || !crypto.timingSafeEqual(Buffer.from(m), Buffer.from(e))) return null;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return o.exp > Date.now() ? o : null; } catch { return null; }
}
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const err = (code, msg) => Object.assign(new Error(msg), { code });
const mm = s => { const [a, b] = s.split(':'); return a * 60 + +b; };
function isOpen() { const d = new Date(Date.now() + 7 * 3600e3), c = d.getUTCHours() * 60 + d.getUTCMinutes(); return c >= mm(SC.start) && c < mm(SC.end); }
const nikFromCode = c => String(c ?? '').split(/[,;|\t\n]/)[0].trim(); // barcode "NIK,Nama" -> NIK
const SAFE = /^[\w.\-]{1,40}$/;

/* ---------- Supabase REST ---------- */
async function sb(path, { method = 'GET', body, prefer, raw } = {}) {
  const h = { apikey: KEY, 'Content-Type': 'application/json' };
  if (KEY.startsWith('eyJ')) h.Authorization = 'Bearer ' + KEY; // kunci lama (JWT); kunci sb_secret_ cukup di header apikey
  if (prefer) h.Prefer = prefer;
  const r = await fetch(SB + '/rest/v1/' + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) { const t = await r.text(); throw new Error('Database ' + r.status + ': ' + t.slice(0, 200)); }
  if (raw) return r;
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
async function count(filter) {
  const r = await sb('people?select=bc&limit=1' + filter, { prefer: 'count=exact', raw: true });
  const m = /\/(\d+)$/.exec(r.headers.get('content-range') || '');
  return m ? +m[1] : 0;
}
const toClient = r => ({
  bc: r.bc, nama: r.nama, nik: r.nik, mk: Number(r.mk) || 0, joinDate: r.join_date || '', employmentStatus: r.employment_status || '',
  category: r.category || '', dept: r.dept || '', in: !!r.scanned, inAt: r.scanned_at, by: r.scanned_by, win: !!r.won, at: r.won_at, pid: r.prize_id
});
const toDb = (r, bc) => ({
  bc, nama: String(r.nama ?? '').slice(0, 200), nik: String(r.nik ?? bc).slice(0, 60), mk: Number(r.mk) || 0,
  join_date: String(r.joinDate ?? '').slice(0, 20), employment_status: String(r.employmentStatus ?? '').slice(0, 30),
  category: String(r.category ?? '').slice(0, 40), dept: String(r.dept ?? '').slice(0, 80),
  scanned: !!r.in, scanned_at: r.in && r.inAt ? r.inAt : null, scanned_by: null, won: false, won_at: null, prize_id: null
});

/* ---------- aksi ---------- */
async function route(b) {
  const a = b.action;
  if (a === 'login') {
    const nm = String(b.username || '').trim(), pw = String(b.password || '');
    let role = null, name = nm;
    if (nm && same(pw, PIC_PW)) role = 'pic';
    else if (nm.toLowerCase() === PAN_USER.toLowerCase() && same(pw, PAN_PW)) { role = 'panitia'; name = PAN_USER; }
    if (!role) { await sleep(400); throw err(401, 'Username atau password salah'); }
    if (role !== b.gate) throw err(403, 'Akun ini bukan akun ' + (b.gate === 'pic' ? 'PIC' : 'Panitia') + '. Gunakan gate yang sesuai.');
    return { u: name, r: role, token: sign({ u: name, r: role, exp: Date.now() + TTL }) };
  }
  const u = verify(b.token);
  if (!u) throw err(401, 'Sesi berakhir');
  const needPanitia = () => { if (u.r !== 'panitia') throw err(403, 'Hanya Panitia yang boleh melakukan ini'); };

  switch (a) {
    case 'stats':
      return { total: await count(''), scanned: await count('&scanned=eq.true') };

    case 'list': {
      needPanitia();
      const people = [];
      for (let off = 0; ; off += 1000) {
        const rows = await sb(`people?select=*&order=bc.asc&limit=1000&offset=${off}`);
        people.push(...rows.map(toClient));
        if (rows.length < 1000) break;
      }
      return { people };
    }

    case 'checkin': { // atomik: hanya berhasil jika belum pernah scan
      if (u.r === 'pic' && !isOpen()) return { status: 'closed' };
      const key = nikFromCode(b.code);
      if (!SAFE.test(key)) return { status: 'none' };
      const f = `or=(bc.eq.${key},nik.eq.${key})`;
      const got = await sb(`people?${f}&scanned=eq.false`, { method: 'PATCH', body: { scanned: true, scanned_at: new Date().toISOString(), scanned_by: u.u }, prefer: 'return=representation' });
      if (got && got.length) return { status: 'ok', person: toClient(got[0]) };
      const ex = await sb(`people?${f}&limit=1`);
      return ex && ex.length ? { status: 'dup', person: toClient(ex[0]) } : { status: 'none' };
    }

    case 'win': { // atomik: satu peserta hanya bisa menang sekali
      needPanitia();
      const bc = String(b.bc ?? ''), pid = Number(b.pid);
      if (!bc || bc.length > 60 || !Number.isFinite(pid)) throw err(400, 'Data tidak valid');
      const got = await sb(`people?bc=eq.${encodeURIComponent(bc)}&scanned=eq.true&won=eq.false`, { method: 'PATCH', body: { won: true, won_at: new Date().toISOString(), prize_id: pid }, prefer: 'return=representation' });
      if (!got || !got.length) throw err(409, 'CONFLICT');
      return { person: toClient(got[0]) };
    }

    case 'import': {
      needPanitia();
      const rows = Array.isArray(b.rows) ? b.rows : [];
      if (rows.length > 1000) throw err(400, 'Terlalu banyak baris dalam satu permintaan');
      if (b.first) await sb('people?bc=neq.__none__', { method: 'DELETE', prefer: 'return=minimal' });
      const seen = new Set(), out = [];
      for (const r of rows) { const bc = String(r.bc ?? '').trim(); if (!bc || seen.has(bc)) continue; seen.add(bc); out.push(toDb(r, bc)); }
      if (out.length) await sb('people', { method: 'POST', body: out, prefer: 'resolution=merge-duplicates,return=minimal' });
      return { inserted: out.length };
    }

    case 'reset': {
      needPanitia();
      const clearWin = { won: false, won_at: null, prize_id: null }, clearScan = { scanned: false, scanned_at: null, scanned_by: null };
      const all = 'people?bc=neq.__none__';
      if (b.kind === 'win') await sb('people?won=eq.true', { method: 'PATCH', body: clearWin, prefer: 'return=minimal' });
      else if (b.kind === 'scan') await sb('people?scanned=eq.true', { method: 'PATCH', body: clearScan, prefer: 'return=minimal' });
      else if (b.kind === 'all') await sb(all, { method: 'PATCH', body: { ...clearWin, ...clearScan }, prefer: 'return=minimal' });
      else if (b.kind === 'db') await sb(all, { method: 'DELETE', prefer: 'return=minimal' });
      else throw err(400, 'Jenis reset tidak dikenal');
      return { ok: true };
    }
  }
  throw err(400, 'Aksi tidak dikenal');
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (!SB || !KEY) return res.status(500).json({ error: 'Server belum dikonfigurasi: isi SUPABASE_URL dan SUPABASE_SERVICE_KEY di Vercel (Settings > Environment Variables), lalu Redeploy.' });
  try { res.status(200).json(await route(b)); }
  catch (e) { res.status(e.code || 500).json({ error: e.message }); }
};
