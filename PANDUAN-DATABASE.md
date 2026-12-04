# Panduan Setup Database Online (Supabase + Vercel)

Data peserta, status scan, dan pemenang kini disimpan di database online sehingga semua HP PIC dan laptop Panitia berbagi data yang sama.

## 1. Buat database (Supabase, gratis)
1. Buka supabase.com, login, lalu **New project**. Pilih region **Singapore**, isi nama dan password database (simpan).
2. Setelah proyek siap, buka **SQL Editor > New query**, tempel seluruh isi `supabase.sql`, klik **Run**.
3. Buka **Project Settings > API** (atau **API Keys**). Salin:
   - **Project URL** (mis. `https://abcd1234.supabase.co`)
   - **service_role key** / **secret key** (RAHASIA, jangan dibagikan atau dimasukkan ke kode)

## 2. Isi Environment Variables di Vercel
Vercel > proyek Anda > **Settings > Environment Variables**, tambahkan:

| Nama | Isi | Wajib |
|---|---|---|
| `SUPABASE_URL` | Project URL dari langkah 1 | Ya |
| `SUPABASE_SERVICE_KEY` | service_role / secret key | Ya |
| `PANITIA_PASSWORD` | password Gate Panitia (username: `Committee`) | Disarankan |
| `PIC_PASSWORD` | password Gate PIC | Disarankan |
| `AUTH_SECRET` | teks acak panjang untuk menandatangani sesi login | Disarankan |
| `SCAN_START` / `SCAN_END` | jam scan PIC, mis. `06:00` / `08:00` (WIB) | Opsional |

Jika `PANITIA_PASSWORD` dan `PIC_PASSWORD` tidak diisi, dipakai password lama (`Gatver26` dan `LeadGV26`).

## 3. Upload ke GitHub, lalu Redeploy
Upload/ganti file berikut di repositori (folder `api` harus ada di root, sejajar `index.html`):
- `api/gv.js` (diganti: ada aksi baru `lookup`, `mine`, `scans`)
- `js/app.js`, `js/sound.js` (baru), `css/style.css`, `index.html` (diganti)
- `supabase.sql`: jalankan ulang bagian indeks opsional di bawahnya (aman, tidak menghapus data)

Vercel akan deploy otomatis. Setelah mengisi Environment Variables, buka **Deployments > ... > Redeploy** agar variabel terbaca.

## 4. Pakai
1. Login Panitia > **Hasil & Data** > **Impor Excel Data Karyawan** (sekali saja, dari satu perangkat). Data tersimpan di database.
2. HP PIC login di Gate PIC, scan, periksa data, lalu tekan **Kirim**. Tiap PIC hanya melihat hasil scan perangkatnya sendiri. Panitia melihat riwayat scan semua PIC di menu Scan Peserta (diperbarui tiap 5 detik).
3. **Hapus Riwayat Scan** (Panitia, di halaman Scan Peserta atau Hasil & Data) menghapus status scan semua peserta; pemenang tetap tersimpan.

## Catatan
- Daftar hadiah (nama, kuota, foto) tetap disimpan di browser laptop Panitia yang dipakai mengundi.
- Scan atomik: satu barcode hanya bisa berhasil sekali walau di-scan bersamaan dari beberapa HP; satu peserta hanya bisa menang sekali.
- Jangan upload file Excel karyawan atau key database ke GitHub.
