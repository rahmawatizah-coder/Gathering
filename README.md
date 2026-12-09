# Gathering Versigent 2026 (versi HTML)

## Cara menjalankan di VS Code
1. Ekstrak zip, lalu di VS Code: File > Open Folder > pilih folder `versigent-html`.
2. Pasang ekstensi **Live Server** (VS Code akan menawarkannya otomatis, atau cari "Live Server" oleh Ritwick Dey di menu Extensions).
3. Klik kanan `index.html` > **Open with Live Server** (atau klik **Go Live** di pojok kanan bawah).
4. Browser terbuka di http://127.0.0.1:5500 (kamera berfungsi di alamat ini).

## Akun bawaan
- Gate PIC: username bebas (isi nama PIC) / password `LeadGV26`
- Gate Panitia: `Committee` / password `Gatver26`
Ubah di bagian PENGATURAN pada `js/app.js`, termasuk jam scan PIC.

## Struktur
- `index.html` : kerangka halaman
- `css/style.css` : tampilan
- `js/app.js` : seluruh logika (login, scan, undian, hasil, export)

Data tersimpan di browser (localStorage), tidak dibagikan antar perangkat.

## Fitur hadiah dan impor data karyawan
- Daftar hadiah awal mengikuti 13 item: No. 01–06 = Kategori 1, No. 07–12 = Kategori 2, No. 13 = Kategori 3. Setiap peserta punya 1 kategori utama (Kategori 1 atau 2 atau 3) untuk hadiah No. 01–12. **Voucher Alfamart (No. 13) terbuka untuk semua karyawan**, masa kerja 0 tahun sampai maksimal, jadi peserta Kategori 1 dan 2 juga ikut undian Kategori 3. Satu orang tetap hanya bisa menang satu kali.
- Pada menu **Hasil & Data**, panitia dapat mengedit nama hadiah, merek/tipe, kuota, syarat masa kerja, serta mengunggah foto ikon hadiah (maksimal 5 MB; gambar akan diperkecil sebelum disimpan).
- Gunakan **Impor Excel Data Karyawan** untuk membaca sheet pertama dari file `.xlsx` atau `.xls` (CSV juga didukung). Kolom yang dikenali antara lain Nama/Nama Karyawan, NIK, ID/Barcode, Masa Kerja (tahun), atau Tanggal Masuk.
- Kolom Nama dan salah satu dari Masa Kerja atau Tanggal Masuk wajib tersedia. Jika ID/Barcode kosong, NIK dipakai sebagai barcode; jika keduanya kosong, sistem membuat kode impor.
- Proses impor mengganti daftar karyawan yang tersimpan setelah konfirmasi. Sistem melewati baris kosong, duplikat, dan data yang tidak memiliki masa kerja valid.
- Pembagian kategori (diatur di `js/app.js`, konstanta `CAT_MODE`):

  | | `CAT_MODE='permanent'` (bawaan) | `CAT_MODE='masakerja'` |
  |---|---|---|
  | Kategori 1 | Category **Permanent / Permanent Salaried** (berapa pun masa kerja) | masa kerja **> 3 tahun** |
  | Kategori 2 | **bukan** Permanent, masa kerja **≥ 1 tahun** | masa kerja **1 s/d 3 tahun** (3,0 termasuk) |
  | Kategori 3 | **bukan** Permanent, masa kerja **< 1 tahun** (kategori utama) | masa kerja **< 1 tahun** (kategori utama) |

  Hadiah Kategori 3 (Voucher No. 13) tidak dibatasi kategori utama: semua karyawan, dari masa kerja 0 tahun sampai maksimal, bisa mendapatkannya.

  Ganti nilai `CAT_MODE` lalu deploy ulang bila aturan perusahaan memakai pembagian kedua. Hadiah No. 01–13 selalu mengikuti kategori di atas; isian masa kerja min/maks hanya berlaku untuk hadiah tambahan yang Anda buat sendiri.
- Kategori kelayakan ditampilkan pada tabel peserta dan dipakai saat proses undian serta pada file Excel hasil undian.
- Slogan halaman utama: **Together We Are Happy**.

## Pembaruan: suara, tombol Kirim, dan hasil scan per perangkat

**Suara pengundian** (dibuat dengan WebAudio, tanpa file audio): suara naik + detak selama 5 detik mengacak, dentuman saat acakan berhenti, "ding" bernada naik tiap digit NIK muncul, lalu fanfare dan tepuk tangan di layar pemenang. Suara scan: bip saat barcode terbaca, nada berhasil, nada peringatan/gagal. Tombol 🔊/🔇 di pojok kanan atas untuk membisukan (pilihan tersimpan di browser). Browser baru memutar suara setelah ada satu klik/sentuhan di halaman, dan tombol **Mulai Pengundian** sudah cukup.

**Scan dengan konfirmasi "Kirim"** (kamera maupun input manual Panitia):
1. Barcode terbaca -> sistem hanya **memeriksa** dan menampilkan nama + NIK + masa kerja (belum disimpan).
2. PIC memastikan datanya benar, lalu menekan **Kirim** (atau **Batal**). Kamera tidak memproses barcode lain selama menunggu.
3. Saat Kirim, server menyimpan secara atomik. Jika perangkat lain sudah menyimpan barcode yang sama lebih dulu, muncul peringatan "Sudah di-scan lebih dulu oleh perangkat lain" dan data tidak ganda. Menekan Kirim dua kali pada perangkat yang sama aman.

**Hasil scan per perangkat:**
- **PIC** hanya melihat riwayat dan jumlah scan miliknya (per login + perangkat), tidak melihat scan PIC lain maupun total peserta. Riwayat tetap ada setelah halaman di-refresh. Dua orang yang kebetulan memakai username sama di perangkat berbeda tetap terpisah, karena tiap perangkat punya ID sendiri.
- **Panitia** melihat **semua** hasil scan dari semua PIC (nama PIC + kode perangkat + jam), diperbarui tiap 5 detik, dan bisa input manual tanpa batas waktu.
- Server menolak PIC yang mencoba memanggil data panitia (daftar peserta, semua scan, statistik).

**Berkas yang berubah:** `api/gv.js` (aksi baru `lookup`, `mine`, `scans`), `js/app.js`, `js/sound.js` (baru), `css/style.css`, `index.html`, `supabase.sql` (indeks opsional).

**Catatan menjalankan lokal:** login dan scan memakai API (`/api/gv`), jadi tidak berfungsi hanya dengan Live Server. Jalankan lewat `npx vercel dev`, atau uji langsung di alamat Vercel setelah deploy.

## Pembaruan: rentang tampilan data & hadiah bisa di-scroll

- **Rentang tampilan** di menu **Hasil & Data**, untuk tabel *Hasil Pengundian* dan tabel *Peserta*: pilih **Rentang** (mis. 1–50, 51–100, ...), atur **Per halaman** (25/50/100/200/500), atau pakai **‹ Sebelumnya / Berikutnya ›**. Keterangan "Menampilkan X–Y dari Z" selalu tampil. Nomor urut tetap berlanjut (halaman 2 mulai dari 51). Saat mengetik di kolom cari, total dan rentang menyesuaikan hasil pencarian. Penyegaran otomatis tidak mengembalikan Anda ke halaman 1. Sebelumnya tabel Peserta hanya menampilkan 100 baris pertama.
- **Hadiah bisa di-scroll ke bawah**: di halaman **Undian**, daftar hadiah kini berupa kisi yang digulir ke bawah (bukan geser samping dengan panah); posisi gulir tetap saat Anda memilih hadiah. Di **Hasil & Data**, daftar hadiah juga dibatasi tinggi dan bisa digulir sehingga form "Tambah hadiah" tetap terlihat.
- Tampilan HP: form tambah hadiah tidak lagi membuat halaman melebar ke samping.

## Pembaruan: pencarian nama & rekap PIC di Excel

**Pencarian nama** (tidak peka huruf besar/kecil, urutan kata bebas, mis. "sri wulan" cocok dengan "Wulan Sri Rahayu"):
- **Scan Peserta (Panitia)**: kolom *"Barcode hilang / rusak? Cari nama peserta"*. Ketik minimal 2 huruf, pilih orangnya, lalu data diperiksa dan disimpan lewat tombol **Kirim** seperti scan biasa. Daftar hasil menampilkan status *Sudah scan / Belum scan* (dan siapa yang men-scan). Maksimal 15 hasil teratas, ketik nama lebih lengkap untuk mempersempit. PIC tidak punya fitur ini (hanya kamera) dan server menolak permintaannya.
- **Hasil & Data -> Hasil Pengundian**: cari menurut nama pemenang, NIK, atau nama hadiah.
- **Hasil & Data -> Peserta**: cari menurut nama, NIK, atau nomor undian.

**Export Excel kini `.xlsx` dengan 4 sheet** (dibuat langsung di browser, tidak butuh internet):
1. **Pemenang**: No, Nama, NIK, Hadiah, Tanggal, Jam.
2. **Rekap PIC**: Peran, Nama, Tanggal, Jumlah Scan (orang), Scan Pertama, Scan Terakhir, plus baris TOTAL.
3. **Scan per PIC**: per blok, nama PIC, **di bawahnya tanggal**, lalu jumlah scan dan daftar orang yang di-scan (No, Nama Peserta, NIK, Jam Scan, Perangkat). Satu PIC yang bekerja di dua tanggal punya dua blok.
4. **Semua Scan**: satu daftar (Peran, Nama PIC, Tanggal, Jam, Nama Peserta, NIK, Perangkat) yang mudah difilter.

Catatan: rekap dibuat dari data scan yang tersimpan. Seorang PIC yang login tetapi belum men-scan siapa pun tidak muncul, karena aplikasi tidak menyimpan catatan login terpisah. Scan oleh akun Panitia diberi peran **Panitia**, bukan PIC. Scan lama yang dibuat sebelum pembaruan ini ditandai Panitia hanya jika namanya `Committee`.

**Berkas yang berubah:** `api/gv.js` (aksi `find`, penanda scan Panitia), `js/app.js`, `js/xlsx-lite.js` (baru), `css/style.css`, `index.html`.

## Ikon web (logo Z)
Logo **Z** (badge emas–oranye, huruf Z ungu miring) dipakai sebagai ikon: ikon tab browser (`favicon.ico` + `icons/favicon.svg`), ikon layar utama iPhone (`icons/apple-touch-icon.png`), ikon Android/PWA (`icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`), dan `site.webmanifest` (nama aplikasi hanya **"Z"**, warna tema ungu tua). Semua sudah ditautkan di `<head>` pada `index.html`.
Untuk mengganti dengan logo resmi: timpa file-file di folder `icons/` dan `favicon.ico` dengan nama yang sama. Jika browser masih menampilkan ikon lama, hapus cache atau buka di jendela penyamaran (ikon di tab di-cache cukup lama).
