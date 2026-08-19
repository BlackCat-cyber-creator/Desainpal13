# Dokumen & Visualisasi 3D: Pondok Kebun & Masterplan Kawasan 75 × 18 m (Pal 13 Pontianak)

Aplikasi presentasi arsitektur interaktif berbasis WebGL (Three.js), Gambar Kerja 2D (CAD Blueprints), dan Rencana Anggaran Biaya (RAB) Standar AHSP untuk kawasan terpadu 75 × 18 m (1.350 m²) di **Pal 13 Pontianak, Kalimantan Barat**.

---

## 📌 Ringkasan Zonasi Kawasan

1. **Area Belakang (25.0 × 18.0 m = 450 m²) — Target Mulai: Desember 2026**:
   - **Pondok Kebun 2 Lantai (5.0 × 6.0 m)**:
     - **Lantai 1**: Dapur bentuk U dengan **Dual-Sink System** (cuci piring stainless + wastafel keramik dalam khusus daging/ikan kotor & sayur bertanah), 1 kamar karyawan, 1 WC luar, 1 gudang alat (1.8 × 1.0 m), 1 gudang stok (1.2 × 1.0 m), meja makan semi-terbuka, tangga luar struktur baja/ulin.
     - **Lantai 2**: Kamar Tidur Utama (3.5 × 4.0 m), Kamar Mandi / WC Indoor (*Ensuite*), teras balkon depan, serta **Kursi Cantilever Menjorok (1.5 × 0.8 m)** di tepi kiri balkon.
   - **Greenhouse Modular (4.0 × 6.0 m)**: Rangka galvanis dengan plastik UV 14% dan insect net 50 mesh.
   - **Kolam Ikan Terpal Bioflok (3.0 × 4.0 m)**: Integrasi air kurasan bernutrisi untuk pupuk kebun.
   - **10 Unit Raised Bed Sayur Modular (1.0 × 4.0 m)** & **Trellis Rambat Vertikal 20 m** (tomat, kacang panjang, timun).
   - **Sarana Utilitas**: Menara tandon 2.000 L, Komposter 3 bak aerobik, dan Tungku Pembakaran Sampah Siklon Bebas Asap (*Smokeless Incinerator*).

2. **Area Tengah (30.0 × 18.0 m = 540 m²)**:
   - Kebun Buah Produktif (Mangga Harum Manis, Jambu Kristal, Jeruk Siam Pontianak, Alpukat Miki) sebagai *green buffer* alami dengan jalur setapak rabat beton 1.2 m.

3. **Area Depan (20.0 × 18.0 m = 360 m²)**:
   - Villa Resort Tropis Mewah, Private Swimming Pool (8.0 × 4.0 m), Sunken Lounge, Deck Kayu Ulin, dan Carport menghadap jalan utama.

---

## 💰 Rekapitulasi RAB (Target Desember 2026)

- **Subtotal A (Pondok Kebun 5 × 6 m, 2 Lantai)**: Rp 288.100.000
- **Subtotal B (Kawasan Kebun & Utilitas Agro)**: Rp 152.500.000
- **Biaya Langsung Konstruksi**: Rp 440.600.000
- **Jasa Perencanaan & Pengawasan (3%)**: Rp 13.218.000
- **Cadangan Tak Terduga / Contingency (7%)**: Rp 30.842.000
- **Total Estimasi Anggaran**: **Rp 484.660.000**

---

## 🚀 Cara Menjalankan

Buka file `index.html` secara langsung di browser modern atau jalankan local server:

```bash
# Menggunakan Python
python -m http.server 8080

# Buka di browser
http://localhost:8080
```

---

## 🛠️ Teknologi
- **Three.js (r128)** & **OrbitControls** — Pemodelan 3D interaktif, pencahayaan *architectural daylight*, dan Catmull-Rom drone walkthrough.
- **HTML5 / Vanilla CSS3 / SVG** — Tata letak responsif, Blueprint CAD sheet berstandar Kop Gambar resmi.
- **FontAwesome 6** & **Google Fonts (Inter / Plus Jakarta Sans)**.
