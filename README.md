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
- Daftar hadiah awal ada 13 item. Aturan kategori **melekat di tiap hadiah** dan bisa diubah di **Hasil & Data > Edit Hadiah** (kategori, batas minimum, masa kerja maksimum, dan opsi karyawan Permanent), jadi tidak lagi terkunci pada nomor hadiah.
- Pada menu **Hasil & Data**, panitia dapat mengedit nama hadiah, merek/tipe, kuota, syarat masa kerja, serta mengunggah foto ikon hadiah (maksimal 5 MB; gambar akan diperkecil sebelum disimpan).
- Gunakan **Impor Excel Data Karyawan** untuk membaca sheet pertama dari file `.xlsx` atau `.xls` (CSV juga didukung). Kolom yang dikenali antara lain Nama/Nama Karyawan, NIK, ID/Barcode, Masa Kerja (tahun), atau Tanggal Masuk.
- Kolom Nama dan salah satu dari Masa Kerja atau Tanggal Masuk wajib tersedia. Jika ID/Barcode kosong, NIK dipakai sebagai barcode; jika keduanya kosong, sistem membuat kode impor.
- Proses impor mengganti daftar karyawan yang tersimpan setelah konfirmasi. Sistem melewati baris kosong, duplikat, dan data yang tidak memiliki masa kerja valid.
- Aturan awal (bisa diubah per hadiah):

  | Kategori | Hadiah | Siapa yang berhak |
  |---|---|---|
  | Kategori 1 | No. 01–06 | Masa kerja **di atas 3 tahun**, ditambah semua karyawan **Permanent** berapa pun masa kerja (termasuk yang kurang dari 3 tahun) |
  | Kategori 2 | No. 07–12 | Masa kerja **minimal 1 tahun** ke atas |
  | Kategori 3 | No. 13 (Voucher) | **Semua karyawan**, masa kerja 0 tahun sampai maksimal |

  Seorang peserta bisa berhak atas lebih dari satu kategori (misalnya Kategori 1, 2, dan 3), tetapi tetap hanya bisa menang satu kali. Untuk membuat kategori saling terpisah, isi **Masa kerja maksimum** pada hadiah Kategori 2 (misalnya 3).
  Hadiah lama yang sudah tersimpan di browser dimigrasi otomatis sekali ke aturan di atas. Nama, merek, kuota, dan foto hasil edit tetap dipakai.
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

## Saklar Akses Web (buka / tutup)

Panitia bisa mengatur akses PIC dari tab **Hasil & Data**, kartu "Akses Web":

| Mode | Efek |
|---|---|
| Otomatis | PIC bisa scan hanya pada jam scan (SCAN_START - SCAN_END) |
| Dibuka | PIC bisa scan kapan saja, jam scan diabaikan |
| Ditutup | PIC tidak bisa login/scan/lihat riwayat; halaman PIC menampilkan pesan tutup. Panitia tetap bisa masuk |

Pesan tutup bisa diisi sendiri. Perubahan berlaku di semua HP dalam sekitar 4-8 detik.

**Wajib:** jalankan ulang bagian paling bawah `supabase.sql` (tabel `settings`) di Supabase SQL Editor. Tanpa tabel ini saklar tetap Otomatis dan tidak bisa disimpan.

## Layar scan di HP
Kamera, hasil scan, dan tombol Kirim muat dalam satu layar tanpa scroll. HP Android bergetar saat scan; iPhone tidak mendukung getar dari web.

## Undi sekaligus (opsional, per hadiah)
Untuk hadiah banyak seperti voucher Alfamart (kuota 300): di **Edit Hadiah** (atau form Tambah Hadiah) isi "Undi sekaligus" dengan jumlah pemenang sekali undi. Nilai 1 = satu per satu (default, tidak berubah). Jika lebih dari 1, halaman Undian menampilkan kotak "Jumlah pemenang sekali undi" yang bisa diubah langsung, dan tombol berubah menjadi "Mulai Pengundian (N orang sekaligus)". Durasi tetap 10 detik (5 detik mengacak, 5 detik pemenang muncul satu per satu). Jumlah otomatis dibatasi sisa kuota dan sisa peserta yang memenuhi syarat. Maksimal 50 orang sekali undi.

## Kunci total (hanya pemilik yang bisa membuka)
Saat web **terkunci**, halaman login tetap tampil tetapi tombol Gate PIC dan Gate Panitia nonaktif (🔒 Terkunci) dan server menolak login semua peran, termasuk Panitia biasa.

**Cara membuka (hanya pemilik):** klik logo **Z** di pojok atas halaman depan 5x berturut-turut (jeda maksimal 2,5 detik), lalu masukkan **kode rahasia**. Kode diperiksa di server dan **wajib**:

1. Di Vercel, Settings, Environment Variables, tambahkan `UNLOCK_CODE` berisi kode yang hanya Anda ketahui, lalu **Redeploy**.
2. Tanpa `UNLOCK_CODE`, tidak ada yang bisa membuka kunci (muncul pesan kesalahan).
3. 5x salah kode memblokir percobaan 1 menit.

Setelah terbuka, web masuk mode Otomatis (PIC hanya 06.00 - 08.00 WIB; pilih **Buka sekarang** untuk di luar jam itu) dan PIC/Panitia login seperti biasa.

- Mengunci lagi: Panitia, tab **Hasil & Data**, kartu Akses Web, **🔐 Kunci total**. Semua sesi langsung keluar. Panitia lain yang tidak tahu kodenya tidak bisa membukanya lagi.
- Kondisi awal terkunci: jalankan bagian paling bawah `supabase.sql` di Supabase SQL Editor.
- Jangan membagikan kode dan cara membuka ini ke panitia lain.

## Kecepatan undian
Animasi mulai langsung saat tombol Mulai Pengundian ditekan; pemilihan pemenang di server berjalan bersamaan dengan animasi (tidak ada jeda tunggu lagi). Durasi sekarang 3 detik mengacak + 5,5 detik menampilkan angka pemenang satu per satu. Untuk mengubahnya, edit dua angka di `js/app.js`: `const SHUF=3000,REVL=5500,PAUSE=2000;` (milidetik; SHUF = lama mengacak, REVL = lama angka muncul satu per satu, PAUSE = jeda sebelum layar Selamat). Gambar hadiah ditampilkan besar saat mengacak dan saat pemenang muncul.

## Export Excel (tab Hasil & Data)
- **Export Data PIC**: sheet pertama "Rekap PIC", lalu **satu sheet untuk setiap PIC** (nama sheet = nama PIC) berisi jumlah scan dan daftar orang yang di-scan (nama, NIK, tanggal, jam, perangkat). Scan oleh Panitia masuk sheet "Panitia - nama".
- **Export Keseluruhan**: sheet "Pemenang" (nama, NIK, hadiah, tanggal, jam), "Rekap PIC", dan "Semua Scan" (seluruh yang sudah scan beserta nama PIC pemindainya).
- Tanggal dan jam dalam WIB.

## Tambah data peserta tanpa menghapus (All Employee + Peserta EmGath)
Tab **Hasil & Data**, tombol **Tambah Data (All Employee + Peserta EmGath)**. Pilih file Excel yang memuat sheet `All Employee` dan `Peserta EmGath`.
- Daftar yang dibaca adalah sheet **Peserta EmGath** (nama, NIK, departemen). Masa kerja diambil dari Join Date / Service Year di sheet itu, atau dari sheet All Employee jika kosong, atau 0 tahun jika tidak ada di keduanya.
- Hanya orang yang **belum ada** di database yang ditambahkan. Data lama, status scan, dan pemenang tidak diubah atau dihapus.
- **Hanya peserta yang punya NIK asli (angka)** yang ditambahkan. Internship, PKL, CS, IT, Klinik, Security, dan baris Family tidak ikut dihitung.
- Setelah selesai, otomatis terunduh `barcode-tambahan-...xlsx` berisi teks barcode (`NIK,Nama`) dan link QR untuk mencetak barcode orang yang baru ditambahkan.

## Cari peserta yang sudah scan & tambah peserta manual (tab Hasil & Data, Panitia)
- **Cari Peserta yang Sudah Scan**: ketik nama atau NIK peserta, atau nama PIC (misalnya `Committee`). Hasil menampilkan siapa yang men-scan (PIC atau Panitia), tanggal, jam, dan apakah peserta itu sudah menang. Daftar ikut ter-update otomatis.
- **Tambah Peserta Manual**: isi nama, NIK (tanpa spasi), masa kerja (tahun), dan category. NIK yang sudah ada ditolak. Setelah berhasil muncul teks barcode (`NIK,Nama`) dan link QR Code untuk dicetak.

## Cari peserta yang sudah scan di halaman scan (PIC dan Panitia)
Di kartu riwayat scan pada halaman scan ada kolom **Cari peserta yang sudah scan**. Ketik minimal 2 huruf nama atau NIK; hasil dicari di database (mencakup scan semua PIC dan Panitia) dan menampilkan siapa yang men-scan beserta tanggal dan jamnya. Kosongkan kolom untuk kembali ke riwayat. PIC hanya melihat nama peserta, NIK, nama pemindai, dan waktu scan.

## Hadiah sama di semua laptop
Sebelumnya daftar hadiah hanya tersimpan di browser tiap laptop, jadi laptop lain hanya menampilkan 13 hadiah bawaan. Sekarang daftar hadiah (nama, kuota, foto ikon, aturan kategori, jumlah undi sekaligus) disimpan di server (tabel `settings`, key `prizes`) dan otomatis diambil oleh akun Panitia di laptop mana pun.
- **Langkah sekali saja**: buka web sebagai **Panitia di laptop yang berisi 16 hadiah**, buka tab **Hasil & Data**, kartu **Hadiah (sinkron antar laptop)**, klik **Simpan hadiah laptop ini ke server**. Setelah itu laptop lain akan menampilkan 16 hadiah (otomatis dalam sekitar 12 detik, atau klik **Ambil hadiah dari server**).
- Setiap perubahan hadiah (tambah, edit, hapus) langsung disimpan ke server. Jika dua laptop mengubah bersamaan, yang terakhir menyimpan yang dipakai.
- Memerlukan tabel `settings` (sudah ada jika bagian akses web di `supabase.sql` sudah dijalankan).

## Pintasan keyboard
Di halaman Undian (Panitia), tekan **Spasi** untuk Mulai Pengundian. Tidak aktif saat Anda sedang mengetik di kolom isian atau saat jendela (edit hadiah, animasi, layar pemenang) terbuka.

## Reset pemenang terpilih
Tombol Reset Pemenang (keseluruhan) diganti **Reset Pemenang Terpilih**: centang pemenang di tabel Hasil Pengundian (kotak di header memilih semua di halaman itu), klik tombolnya, lalu ketik RESET. Hanya pemenang yang dicentang yang dikembalikan ke kuota; status scan mereka tetap sehingga bisa terpilih lagi. Untuk mengosongkan semua pemenang sekaligus, centang kotak di header tabel pada setiap halaman, atau gunakan Hapus Database.

## Halaman pada pencarian peserta yang sudah scan
Kedua tabel pencarian (kartu di tab Hasil & Data dan kolom cari di halaman scan) menampilkan 50 peserta per halaman dengan tombol **Sebelumnya** dan **Berikutnya**.
