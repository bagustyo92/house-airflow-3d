# Sirkulasi Udara & Panas Rumah 3D

Visualisasi 3D interaktif untuk menganalisis kenapa udara panas terperangkap di dalam rumah 2 lantai (lebar 5,5 m x panjang 11,2 m, hadap Utara) dan membandingkan 3 tingkat perbaikan sirkulasi udara.

Aplikasi ini berjalan langsung di browser memakai Three.js (tanpa proses build) dan dirancang agar nyaman dibuka dari ponsel, tablet, maupun desktop.

## Apa yang Divisualisasikan

Model 3D memetakan struktur aktual rumah beserta lingkungan sekitarnya: sisi Timur menempel rumah tetangga 1 lantai, sisi Barat menghadap lahan kosong tanpa naungan, sisi belakang terbuka ke pekarangan tetangga, atap depan memakai lembaran genteng metal tipis tanpa insulasi foil di atas plafon gypsum, sedangkan atap belakang memakai genteng tanah liat dan dak beton toren.

Empat skenario dapat dibandingkan secara langsung:

1. **Kondisi Sekarang (Masalah)**: Menunjukkan efek ruang buntu karena bukaan hanya di sisi Utara, kantong panas di atas kusen pintu sliding (drop ceiling), radiasi dari atap metal depan ke Kamar Tidur Depan Lt 2, dan paparan matahari Barat/Selatan.
2. **Solusi Lv 1 (Kipas Push-Pull)**: Tanpa bobok bangunan. Kipas pendorong di pintu Kamar Depan dan kipas pembuang di bagian atas pintu sliding balkon untuk menguras udara panas saat sore hingga malam.
3. **Solusi Lv 2 (Exhaust Plafon, Ducting, dan Insulasi)**: Insulasi aluminium foil di bawah atap metal depan, exhaust plafon dengan pipa ducting menuju dak belakang, turbin ventilator atap, serta cat pelapis tolak panas di dinding Barat dan belakang. Sisi Barat tetap tertutup sehingga aman jika lahan sebelah kelak dibangun.
4. **Solusi Lv 3 (Ganti Atap Depan dan Cerobong Stack Vent)**: Mengganti atap metal depan ke genteng tanah liat atau UPVC berinsulasi, serta membuka cerobong stack effect (jack roof / vented skylight) di atas area tangga belakang untuk sirkulasi pasif.

## Kontrol yang Tersedia

- **Putar dan Zoom**: Geser dengan 1 jari atau klik-tahan mouse untuk memutar, cubit 2 jari atau gulir mouse untuk zoom.
- **Sudut Kamera**: Pilihan cepat ke `Tampak 3D`, `Kamar Depan & Atap`, `Lt 2 & Drop Ceiling`, dan `Potongan Samping` (otomatis mengaktifkan Mode X-Ray).
- **Waktu Matahari**: Beralih antara `Pagi`, `Siang`, dan `Sore` untuk melihat arah radiasi matahari pada atap dan dinding.
- **Lapisan Bangunan & Mode X-Ray**: Sembunyikan atau tampilkan Atap, Plafon, Lantai 2, Lantai 1, Lingkungan, dan Label 3D secara terpisah.
- **Tema Terang / Gelap**: Sakelar tema di pojok kanan atas yang menyinkronkan antarmuka dan pencahayaan studio 3D.
- **Pintasan Keyboard (Desktop)**: `1` sampai `4` untuk mengganti skenario, `P` untuk jeda atau putar animasi, `X` untuk Mode X-Ray, dan `Escape` untuk menutup panel geser di layar kecil.

## Menjalankan Secara Lokal

Karena aplikasi memakai ES Modules dan Import Map, buka lewat server HTTP lokal (bukan langsung lewat `file://`):

```bash
cd house-airflow-3d
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

## Deploy ke GitHub Pages

Proyek ini tidak membutuhkan npm build atau bundler (Three.js 0.170.0 dimuat lewat Import Map di `index.html`).

1. Push seluruh isi folder proyek ke repository GitHub (branch `main`).
2. Buka **Settings > Pages** pada repository tersebut.
3. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
4. Simpan pengaturan. Setelah GitHub Pages selesai memublikasikan, aplikasi dapat diakses langsung lewat URL `https://<username>.github.io/<nama-repo>/`.

## Struktur File

- `index.html`: Dokumen utama, import map Three.js, dan struktur semantik antarmuka.
- `styles.css`: Tata letak responsif 3 tahap (ponsel, tablet, desktop) serta tema terang dan gelap.
- `src/main.js`: Integrasi scene Three.js, kamera, kontrol UI, aksesibilitas keyboard, dan fallback WebGL.
- `src/scenarios.js`: Data 4 skenario, preset kamera, dan posisi matahari.
- `src/houseModel.js`: Geometri 3D arsitektur rumah 2 lantai, atap, lingkungan, dan mode X-Ray.
- `src/simulation.js`: Partikel aliran udara, gelombang radiasi panas, perangkat ventilasi, dan indikator matahari.
