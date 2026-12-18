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

/* ---------- Saklar akses web (diatur Panitia di menu Hasil & Data) ----------
   mode 'auto'  : gate PIC mengikuti jam scan (bawaan)
   mode 'open'  : gate PIC dibuka, jam scan diabaikan
   mode 'closed': web ditutup untuk PIC (login, scan, dan riwayat ditolak). Panitia selalu bisa masuk.
   Disimpan di tabel public.settings (lihat supabase.sql). Jika tabel belum dibuat, mode tetap 'auto'. */
const CLOSED_MSG = 'Web sedang ditutup oleh panitia.';
let ACC = { mode: 'auto', msg: '', ready: true, t: 0 };
async function access(force) {
  if (!force && Date.now() - ACC.t < 4000) return ACC;
  try {
    const r = await sb('settings?key=eq.access&select=value&limit=1');
    const v = r && r[0] && r[0].value ? JSON.parse(r[0].value) : {};
    ACC = { mode: ['auto', 'open', 'closed', 'locked'].includes(v.mode) ? v.mode : 'auto', msg: String(v.msg || '').slice(0, 200), ready: true, t: Date.now() };
  } catch { ACC = { ...ACC, ready: false, t: Date.now() }; }
  return ACC;
}
const picOpen = async () => { const a = await access(); return a.mode === 'open' ? true : (a.mode === 'closed' || a.mode === 'locked') ? false : isOpen(); };
const LOCKED_MSG = 'Web terkunci.';
const UNL = { n: 0, until: 0 }; // pembatas percobaan salah kode buka kunci
const closedErr = () => Object.assign(err(403, ACC.msg || (ACC.mode === 'locked' ? LOCKED_MSG : CLOSED_MSG)), { closed: true, locked: ACC.mode === 'locked' || undefined });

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
  if (a === 'access') { // publik: dipakai halaman login dan halaman PIC untuk mengetahui web dibuka atau ditutup
    const x = await access();
    return { mode: x.mode, open: await picOpen(), msg: x.msg, ready: x.ready, start: SC.start, end: SC.end };
  }
  if (a === 'unlock') { // publik: dipanggil dari klik 5x logo Z di halaman depan. Kode UNLOCK_CODE WAJIB benar
    const x = await access(true);
    if (x.mode !== 'locked') return { ok: true, mode: x.mode, open: await picOpen(), msg: x.msg, ready: x.ready, start: SC.start, end: SC.end };
    const uc = String(env.UNLOCK_CODE || '');
    if (!uc) throw err(500, 'Kode buka kunci belum diatur di server (environment variable UNLOCK_CODE).'); // wajib: tanpa kode, tidak ada yang bisa membuka
    if (Date.now() < UNL.until) throw err(429, 'Terlalu banyak percobaan. Tunggu 1 menit.');
    if (!b.code) return { need: true };
    if (!same(b.code, uc)) { if (++UNL.n >= 5) { UNL.n = 0; UNL.until = Date.now() + 60000; } await new Promise(r => setTimeout(r, 800)); return { need: true, error: 'Kode salah' }; }
    UNL.n = 0;
    try { await sb('settings?on_conflict=key', { method: 'POST', body: { key: 'access', value: JSON.stringify({ mode: 'auto', msg: '' }) }, prefer: 'resolution=merge-duplicates,return=minimal' }); }
    catch { throw err(500, 'Tabel settings belum ada di Supabase. Jalankan supabase.sql terbaru.'); }
    const y = await access(true);
    return { ok: true, mode: y.mode, open: await picOpen(), msg: y.msg, ready: true, start: SC.start, end: SC.end };
  }
  if (a === 'login') {
    if ((await access()).mode === 'locked') throw closedErr(); // terkunci: PIC maupun Panitia tidak bisa login
    const nm = String(b.username || '').trim(), pw = String(b.password || '');
    let role = null, name = nm.replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 30);
    const dev = String(b.dev || '').replace(/[^a-z0-9]/gi, '').slice(0, 12) || crypto.randomBytes(4).toString('hex'); // id perangkat
    if (nm && name && same(pw, PIC_PW)) role = 'pic';
    else if (nm.toLowerCase() === PAN_USER.toLowerCase() && same(pw, PAN_PW)) { role = 'panitia'; name = PAN_USER; }
    if (!role) { await sleep(400); throw err(401, 'Username atau password salah'); }
    if (role !== b.gate) throw err(403, 'Akun ini bukan akun ' + (b.gate === 'pic' ? 'PIC' : 'Panitia') + '. Gunakan gate yang sesuai.');
    if (role === 'pic' && (await access()).mode === 'closed') throw closedErr();
    return { u: name, r: role, d: dev, token: sign({ u: name, r: role, d: dev, exp: Date.now() + TTL }) };
  }
  const u = verify(b.token);
  if (!u) throw err(401, 'Sesi berakhir');
  const needPanitia = () => { if (u.r !== 'panitia') throw err(403, 'Hanya Panitia yang boleh melakukan ini'); };
  const by = u.u + '#' + (u.r === 'panitia' ? 'P' : '') + (u.d || 'x'); // 'P' = scan oleh Panitia (untuk rekap Excel) // pemindai = nama + id perangkat (PIC hanya melihat hasil scan miliknya)
  const enc = encodeURIComponent;
  // PIC hanya menerima data minimum; siapa pemindainya hanya untuk Panitia
  const view = r => { const c = toClient(r); if (u.r === 'panitia') return c; return { bc: c.bc, nama: c.nama, nik: c.nik, mk: c.mk, in: c.in, inAt: c.inAt }; };

  { const m = (await access()).mode; if (m === 'locked' || (u.r === 'pic' && m === 'closed')) throw closedErr(); } // web ditutup: sesi PIC yang masih aktif ikut ditolak

  switch (a) {
    case 'stats':
      needPanitia();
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

    case 'lookup': { // cek data saja (TIDAK menyimpan): PIC memastikan barcode benar sebelum menekan Kirim
      if (u.r === 'pic' && !(await picOpen())) return { status: 'closed' };
      const key = nikFromCode(b.code);
      if (!SAFE.test(key)) return { status: 'none' };
      const ex = await sb(`people?or=(bc.eq.${key},nik.eq.${key})&limit=1`);
      if (!ex || !ex.length) return { status: 'none' };
      return ex[0].scanned ? { status: 'dup', person: view(ex[0]), mine: ex[0].scanned_by === by } : { status: 'ready', person: view(ex[0]) };
    }

    case 'checkin': { // atomik: hanya berhasil jika belum pernah scan (aman walau 2 perangkat menekan Kirim bersamaan)
      if (u.r === 'pic' && !(await picOpen())) return { status: 'closed' };
      const key = nikFromCode(b.code);
      if (!SAFE.test(key)) return { status: 'none' };
      const f = `or=(bc.eq.${key},nik.eq.${key})`;
      const got = await sb(`people?${f}&scanned=eq.false`, { method: 'PATCH', body: { scanned: true, scanned_at: new Date().toISOString(), scanned_by: by }, prefer: 'return=representation' });
      if (got && got.length) return { status: 'ok', person: view(got[0]) };
      const ex = await sb(`people?${f}&limit=1`);
      return ex && ex.length ? { status: 'dup', person: view(ex[0]), mine: ex[0].scanned_by === by } : { status: 'none' };
    }

    case 'find': { // Panitia: cari peserta menurut NAMA (scan manual saat barcode hilang / rusak)
      needPanitia();
      const qq = String(b.q || '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').trim().slice(0, 40), toks = qq.split(/\s+/).filter(Boolean).slice(0, 4);
      if (qq.length < 2 || !toks.length) return { list: [] };
      const rows = await sb(`people?select=*&${toks.map(t => 'nama=ilike.*' + enc(t) + '*').join('&')}&order=nama.asc&limit=16`);
      return { list: (rows || []).map(toClient) };
    }

    case 'mine': { // hasil scan milik perangkat/login ini saja
      const [rows, n] = await Promise.all([sb(`people?select=*&scanned_by=eq.${enc(by)}&order=scanned_at.desc&limit=50`), count('&scanned_by=eq.' + enc(by))]);
      return { count: n, list: (rows || []).map(view) };
    }

    case 'searchscan': { // PIC dan Panitia: cari peserta yang SUDAH scan (nama/NIK), siapa pun pemindainya
      const q = String(b.q ?? '').replace(/[^\p{L}\p{N} .\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (q.length < 2) return { list: [] };
      const pat = '*' + q.replace(/ /g, '*') + '*';
      const off = Math.min(5000, Math.max(0, parseInt(b.offset, 10) || 0));
      const rows = (await sb(`people?select=*&scanned=eq.true&or=(nama.ilike.${enc(pat)},nik.ilike.${enc(pat)})&order=scanned_at.desc&limit=51&offset=${off}`)) || [];
      return { more: rows.length > 50, list: rows.slice(0, 50).map(r => ({ nama: r.nama, nik: r.nik, inAt: r.scanned_at, by: String(r.scanned_by || '').split('#')[0] })) };
    }

    case 'scans': { // Panitia: semua hasil scan dari semua perangkat
      needPanitia();
      const [rows, total, scanned] = await Promise.all([sb('people?select=*&scanned=eq.true&order=scanned_at.desc&limit=60'), count(''), count('&scanned=eq.true')]);
      return { total, scanned, list: (rows || []).map(toClient) };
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
      const add = b.mode === 'add'; // mode tambah: tidak menghapus apa pun, hanya menambah orang yang BELUM ada (status scan/pemenang yang lama aman)
      if (b.first && !add) await sb('people?bc=neq.__none__', { method: 'DELETE', prefer: 'return=minimal' });
      const seen = new Set(); let out = [];
      for (const r of rows) { const bc = String(r.bc ?? '').trim(); if (!bc || seen.has(bc) || (add && !SAFE.test(bc))) continue; seen.add(bc); out.push(toDb(r, bc)); }
      if (add && out.length) {
        const have = new Set((await sb(`people?select=bc&bc=in.(${out.map(o => o.bc).join(',')})`)).map(x => x.bc));
        out = out.filter(o => !have.has(o.bc));
      }
      if (out.length) await sb('people', { method: 'POST', body: out, prefer: (add ? 'resolution=ignore-duplicates' : 'resolution=merge-duplicates') + ',return=minimal' });
      return { inserted: out.length };
    }

    case 'getprizes': { // Panitia: daftar hadiah bersama (sama di semua laptop)
      needPanitia();
      let v = null;
      try { const r = await sb('settings?key=eq.prizes&select=value&limit=1'); v = r && r[0] ? JSON.parse(r[0].value) : null; }
      catch { throw err(500, 'Tabel settings belum ada di Supabase. Jalankan bagian settings di supabase.sql.'); }
      if (!v || !Array.isArray(v.prizes)) return { prizes: null };
      if (b.since && String(b.since) === String(v.ts)) return { same: true, ts: v.ts };
      return { prizes: v.prizes, ts: v.ts };
    }

    case 'setprizes': { // Panitia: simpan daftar hadiah (menggantikan yang lama)
      needPanitia();
      if (!Array.isArray(b.prizes) || b.prizes.length < 1 || b.prizes.length > 100) throw err(400, 'Daftar hadiah tidak valid');
      const num = (x, d = null) => (x === null || x === undefined || x === '' || !Number.isFinite(Number(x))) ? d : Number(x);
      const prizes = b.prizes.map(p => ({
        id: num(p.id, 0), nama: String(p.nama || '').slice(0, 120), merk: String(p.merk || '').slice(0, 200), kuota: Math.max(1, num(p.kuota, 1)),
        img: String(p.img || '').slice(0, 300000), min: num(p.min), max: num(p.max), minOp: p.minOp === 'gt' ? 'gt' : 'ge',
        kat: num(p.kat, 3), perm: !!p.perm, bn: Math.min(50, Math.max(1, num(p.bn, 1)))
      })).filter(p => p.id && p.nama);
      if (!prizes.length) throw err(400, 'Daftar hadiah kosong');
      const ts = Date.now();
      try { await sb('settings?on_conflict=key', { method: 'POST', body: { key: 'prizes', value: JSON.stringify({ ts, prizes }) }, prefer: 'resolution=merge-duplicates,return=minimal' }); }
      catch { throw err(500, 'Tabel settings belum ada di Supabase. Jalankan bagian settings di supabase.sql.'); }
      return { ts, n: prizes.length };
    }

    case 'setaccess': {
      needPanitia();
      const mode = ['auto', 'open', 'closed', 'locked'].includes(b.mode) ? b.mode : null;
      if (!mode) throw err(400, 'Mode tidak dikenal');
      try { await sb('settings?on_conflict=key', { method: 'POST', body: { key: 'access', value: JSON.stringify({ mode, msg: String(b.msg || '').slice(0, 200) }) }, prefer: 'resolution=merge-duplicates,return=minimal' }); }
      catch { throw err(500, 'Tabel settings belum ada di Supabase. Jalankan bagian baru di supabase.sql (SQL Editor), lalu coba lagi.'); }
      const x = await access(true);
      return { mode: x.mode, open: await picOpen(), msg: x.msg, ready: true, start: SC.start, end: SC.end };
    }

    case 'reset': {
      needPanitia();
      const clearWin = { won: false, won_at: null, prize_id: null }, clearScan = { scanned: false, scanned_at: null, scanned_by: null };
      const all = 'people?bc=neq.__none__';
      if (b.kind === 'winners') { // reset pemenang TERPILIH saja (status scan tetap)
        const ids = (Array.isArray(b.bcs) ? b.bcs : []).map(x => String(x)).filter(x => SAFE.test(x)).slice(0, 500);
        if (!ids.length) throw err(400, 'Pilih pemenang yang akan di-reset');
        await sb(`people?bc=in.(${ids.join(',')})&won=eq.true`, { method: 'PATCH', body: clearWin, prefer: 'return=minimal' });
        return { ok: true, n: ids.length };
      }
      else if (b.kind === 'win') await sb('people?won=eq.true', { method: 'PATCH', body: clearWin, prefer: 'return=minimal' });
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
  catch (e) { res.status(e.code || 500).json({ error: e.message, closed: e.closed || undefined, locked: e.locked || undefined }); }
};
