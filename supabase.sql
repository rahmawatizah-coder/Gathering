-- Jalankan sekali di Supabase: SQL Editor > New query > paste > Run
create table if not exists public.people (
  bc                text primary key,           -- isi barcode (default = NIK)
  nama              text not null,
  nik               text not null,
  mk                numeric default 0,          -- masa kerja (tahun)
  join_date         text,
  employment_status text,
  category          text,
  dept              text,
  scanned           boolean not null default false,
  scanned_at        timestamptz,
  scanned_by        text,
  won               boolean not null default false,
  won_at            timestamptz,
  prize_id          bigint
);
create index if not exists people_nik_idx on public.people (nik);

-- Kunci akses: tabel hanya bisa dibuka oleh fungsi server (service key), bukan langsung dari browser.
alter table public.people enable row level security;

-- OPSIONAL (disarankan, aman dijalankan ulang): mempercepat riwayat scan per perangkat & daftar scan terbaru
create index if not exists people_scanned_at_idx on public.people (scanned_at desc);
create index if not exists people_scanned_by_idx on public.people (scanned_by);
-- Tidak ada kolom baru. Pemindai tercatat di kolom scanned_by dengan format "NamaPIC#idperangkat".

-- BARU (saklar buka/tutup akses web): jalankan sekali. Aman dijalankan ulang.
create table if not exists public.settings (
  key   text primary key,
  value text
);
alter table public.settings enable row level security;

-- Mulai dalam keadaan TERKUNCI (buka dengan klik 5x logo Z di halaman depan). Aman dijalankan berulang.
insert into public.settings(key, value) values ('access', '{"mode":"locked","msg":"Web terkunci."}') on conflict (key) do nothing;
