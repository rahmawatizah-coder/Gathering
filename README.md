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
- Daftar hadiah awal mengikuti 13 item pada ketentuan doorprize: No. 01–06 untuk masa kerja di atas 3 tahun, No. 07–12 untuk masa kerja minimal 1 tahun, dan No. 13 untuk semua karyawan.
- Pada menu **Hasil & Data**, panitia dapat mengedit nama hadiah, merek/tipe, kuota, syarat masa kerja, serta mengunggah foto ikon hadiah (maksimal 5 MB; gambar akan diperkecil sebelum disimpan).
- Gunakan **Impor Excel Data Karyawan** untuk membaca sheet pertama dari file `.xlsx` atau `.xls` (CSV juga didukung). Kolom yang dikenali antara lain Nama/Nama Karyawan, NIK, ID/Barcode, Masa Kerja (tahun), atau Tanggal Masuk.
- Kolom Nama dan salah satu dari Masa Kerja atau Tanggal Masuk wajib tersedia. Jika ID/Barcode kosong, NIK dipakai sebagai barcode; jika keduanya kosong, sistem membuat kode impor.
- Proses impor mengganti daftar karyawan yang tersimpan setelah konfirmasi. Sistem melewati baris kosong, duplikat, dan data yang tidak memiliki masa kerja valid.
- Kategori kelayakan ditampilkan pada tabel peserta dan dipakai saat proses undian serta pada file Excel hasil undian.
- Slogan halaman utama: **Together We Are Happy**.
