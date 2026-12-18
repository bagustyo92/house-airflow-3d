# Sirkulasi Udara & Panas Rumah 3D

Visualisasi 3D interaktif untuk menganalisis kenapa udara panas terperangkap di dalam rumah 2 lantai (lebar 5,5 m x panjang 11,2 m, hadap Utara) dan membandingkan 5 tingkat perbaikan sirkulasi dan insulasi (termasuk opsi aman bocor tanpa melubangi atap, foil atas plafon hemat, beserta estimasi biaya pasar Jabodetabek).

Aplikasi ini berjalan langsung di browser memakai Three.js (tanpa proses build) dan dirancang agar nyaman dibuka dari ponsel, tablet, maupun desktop.

## Dua Rumah dalam Satu Aplikasi

Pilih rumah lewat switcher `Klender | Bekasi` di header, atau buka langsung lewat link:

- `https://bagustyo92.github.io/house-airflow-3d/` atau `?rumah=klender`: **Rumah Klender** (sudah jadi, 6 skenario di bawah).
- `https://bagustyo92.github.io/house-airflow-3d/?rumah=bekasi`: **Rumah Bekasi Kaliabang** (sedang dibangun, lahan 6 x 21,85 m hadap Timur). Prediksi titik panas sesuai RAB dan denah 2D terbaru, lalu 4 level mitigasi yang bisa disisipkan selama pembangunan (`As-Is RAB`, `Lv 1: Desain`, `Lv 2: Foil & Exhaust`, `Lv 3: Tropis` (saran), `Lv 4: All-In`) lengkap dengan estimasi biaya, plus toggle cat eksterior `3D Gelap` vs `Saran Adem`.

Bagian di bawah ini menjelaskan Rumah Klender.

## Apa yang Divisualisasikan

Model 3D memetakan struktur aktual rumah beserta lingkungan sekitarnya: sisi Timur menempel rumah tetangga 1 lantai, sisi Barat menghadap lahan kosong tanpa naungan, sisi belakang terbuka ke pekarangan tetangga, atap depan memakai lembaran genteng metal tipis tanpa insulasi foil di atas plafon gypsum, sedangkan atap belakang memakai genteng tanah liat dan dak beton toren.

Lima skenario dapat dibandingkan secara langsung, lengkap dengan rincian estimasi biaya material, jasa tukang, dan operasional:

1. **Kondisi Sekarang (Masalah)**: Menunjukkan efek ruang buntu karena bukaan hanya di sisi Utara, kantong panas di atas kusen pintu sliding (drop ceiling), radiasi dari atap metal depan ke Kamar Tidur Depan Lt 2, dan paparan matahari Barat/Selatan (`Rp0`, kondisi eksisting).
2. **Solusi Lv 1 (Kipas Push-Pull)**: Tanpa bobok bangunan (`Rp0 - Rp700 rb`). Kipas pendorong di pintu Kamar Depan dan kipas pembuang di bagian atas pintu sliding balkon untuk menguras udara panas saat sore hingga malam.
3. **Solusi Lv 2 (Exhaust Plafon, Ducting, Foil Atap & Turbin)**: Modifikasi ringan (`Rp5 jt - Rp8,5 jt`) dengan insulasi aluminium foil di bawah genteng metal depan, exhaust plafon dan pipa ducting menuju dak belakang, serta turbin ventilator 0 Watt di bubungan atap (perlu ketelitian flashing dan waterproofing).
4. **Solusi Lv 3 (Ganti Atap Depan & Cerobong Stack Vent)**: Renovasi struktural pasif 24 jam (`Rp9 jt - Rp22 jt+`). Mengganti atap metal depan ke genteng tanah liat atau UPVC rongga ganda (dengan pengecekan rangka baja ringan) serta membuka cerobong stack effect (jack roof) di atas area tangga belakang.
5. **Solusi Lv 4 (Aman Bocor: Ducting Tembok Belakang & Foil Atas Plafon - Saran Baru)**: Alternatif 0 lubang atap (`Rp2,5 jt - Rp6,5 jt`) yang dirancang khusus untuk rumah dengan riwayat rembes talang. Bidang genteng metal dan talang kiri-kanan tidak disentuh sama sekali: insulasi PE foam / bubble foil digelar di atas rangka plafon gypsum lewat manhole, sementara exhaust plafon sirocco dan ventilasi ruang atap (sopi-sopi) membuang panas menembus tembok vertikal belakang ke arah dak toren dengan tudung anti-hujan.
6. **Solusi Lv 5 (Insulasi Foil Atas Plafon Saja - Hemat & 0 Bobok)**: Opsi paling ekonomis (`Rp1 jt - Rp1,8 jt`, 0 listrik) hanya menggelar PE foam / bubble foil double-side 8-10mm di atas plafon gypsum lewat manhole. Memutus panggangan radiasi atap metal agar AC kamar depan jauh lebih ringan tanpa bongkar atap maupun bobok tembok, dengan catatan jujur bahwa aliran udara ruang tetap buntu jika tanpa exhaust.

## Kontrol yang Tersedia

- **Putar dan Zoom**: Geser dengan 1 jari atau klik-tahan mouse untuk memutar, cubit 2 jari atau gulir mouse untuk zoom.
- **Sudut Kamera**: Pilihan cepat ke `Tampak 3D`, `Kamar Depan`, `Drop Ceiling`, `Tembok Belakang`, dan `Potongan Samping` (otomatis mengaktifkan Mode X-Ray jika sedang dimatikan).
- **Waktu Matahari**: Beralih antara `Pagi`, `Siang`, dan `Sore` untuk melihat arah radiasi matahari pada atap dan dinding.
- **Lapisan Bangunan & Mode X-Ray**: Mode X-Ray aktif secara default agar aliran ruang dalam langsung terbaca; sembunyikan atau tampilkan Atap, Plafon, Lantai 2, Lantai 1, Lingkungan, dan Label 3D secara terpisah.
- **Tema Terang / Gelap**: Sakelar tema di pojok kanan atas yang menyinkronkan antarmuka dan pencahayaan studio 3D.
- **Pintasan Keyboard (Desktop)**: `1` sampai `5` untuk mengganti skenario, `P` untuk jeda atau putar animasi, `X` untuk Mode X-Ray, dan `Escape` untuk menutup panel geser di layar kecil.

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
- `src/main.js`: Integrasi scene Three.js, switcher rumah (`?rumah=`), kamera, kontrol UI, aksesibilitas keyboard, dan fallback WebGL.
- `src/houses/registry.js`: Metadata tiap rumah (datum, kompas, legenda, konfigurasi scene) dan loader modulnya.
- `src/houses/<klender|bekasi>/scenarios.js`: Data skenario (termasuk estimasi biaya pasar Jabodetabek), 5 preset kamera, dan posisi matahari.
- `src/houses/<klender|bekasi>/houseModel.js`: Geometri 3D arsitektur rumah 2 lantai, atap, lingkungan, dan mode X-Ray.
- `src/houses/<klender|bekasi>/simulation.js`: Partikel aliran udara, gelombang radiasi panas, perangkat ventilasi, dan indikator matahari.
