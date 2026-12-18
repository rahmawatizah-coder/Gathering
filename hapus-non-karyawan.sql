-- Hapus peserta Internship, PKL, Magang, CS, IT, Security, Klinik dari database.
-- Jalankan di Supabase: SQL Editor > New query > paste > Run.
-- Pola NIK contoh: INTERNSHIP-30, PKL-2, MAGANG-5, CS-6, IT-1, SECURITY-3, KLINIK-4

-- LANGKAH 1: PRATINJAU (jalankan ini dulu, cek daftar yang akan terhapus)
select bc, nama, nik, category, scanned, won
from public.people
where nik ~* '^(internship|pkl|magang|cs|it|security|klinik)([-_ ]?[0-9]+)?$'
order by nik;

-- LANGKAH 2: HAPUS (hapus tanda komentar --, lalu Run)
-- delete from public.people
-- where nik ~* '^(internship|pkl|magang|cs|it|security|klinik)([-_ ]?[0-9]+)?$';
