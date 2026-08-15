# SISA Unlearning Studio

SISA Unlearning Studio adalah prototipe web interaktif pendamping Karya Tulis Ilmiah Nasional (LKTIN) mengenai **Machine Unlearning** berbasis metode **SISA (Sharded, Isolated, Sliced, Aggregated)** pada model prediksi diabetes, dalam kerangka pemenuhan **UU Perlindungan Data Pribadi (UU PDP) No. 27 Tahun 2022 Pasal 35 (right to erasure)**.

Prototipe ini dibuat menggunakan **Next.js (App Router) + TypeScript + Tailwind CSS** dengan visualisasi interaktif dari **Recharts** dan **Framer Motion**.

---

## 🚀 Cara Menjalankan Secara Lokal

### 1. Prasyarat
Pastikan Anda sudah menginstal [Node.js](https://nodejs.org/) (versi 18 atau yang lebih baru).

### 2. Instalasi Dependensi
Jalankan perintah berikut di dalam direktori `sisa-studio`:
```bash
npm install
```

### 3. Menjalankan Server Pengembangan (Dev Server)
Jalankan server lokal dengan perintah:
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda untuk melihat aplikasi.

---

## ☁️ Cara Deploy ke Vercel

Aplikasi ini bersifat sepenuhnya *client-side* (statis), sehingga sangat mudah di-deploy ke Vercel secara gratis:

1. **Push ke GitHub/GitLab/Bitbucket:**
   Inisialisasi repositori Git lokal, commit kode Anda, dan push ke akun GitHub Anda.
   ```bash
   git init
   git add .
   git commit -m "Initial commit SISA Unlearning Studio"
   git remote add origin <url-repo-anda>
   git branch -M main
   git push -u origin main
   ```

2. **Hubungkan ke Vercel:**
   - Masuk ke dashboard [Vercel](https://vercel.com).
   - Klik **"Add New"** &rarr; **"Project"**.
   - Impor repositori GitHub yang baru saja Anda push.

3. **Konfigurasi Build (Otomatis):**
   - Vercel akan mendeteksi Next.js secara otomatis.
   - Tidak diperlukan konfigurasi env / backend tambahan.
   - Klik **"Deploy"**. Vercel akan melakukan build (`npm run build`) dan mendistribusikannya secara global dalam waktu kurang dari 2 menit.

---

## 📊 Kebenaran Ilmiah & Disclaimer Angka

> ⚠️ **PENTING UNTUK DIKETAHUI JURI / PENGGUNA:**
>
> 1. **Angka Hasil Eksperimen (Precomputed):** Semua angka akurasi model, AUC-ROC, waktu retraining model BPJS Kesehatan skala besar (Dataset B), MAE/RMSE, dan jaminan konsistensi label 100% adalah **precomputed (statis)** berdasarkan hasil output notebook eksperimen asli. Hal ini dilakukan untuk menjaga keakuratan ilmiah dan mencegah pembulatan acak di sisi browser.
> 2. **Simulasi Mekanisme Live:** Simulasi unlearning yang berjalan secara interaktif di **Ruang 1 (Patient Console)** dan **Ruang 2 (Mechanism Lab)** dihitung secara **live** di browser menggunakan algoritma decision tree (CART) buatan sendiri berbasis TypeScript murni. Angka waktu unlearning yang muncul di layar diukur real-time menggunakan `performance.now()`. Angka live ini ditujukan untuk **mendemonstrasikan mekanisme kerja** SISA (bahwa hanya shard terdampak yang dilatih ulang), bukan untuk mereproduksi performa XGBoost pada paper.

---

## 📁 Struktur Proyek Utama

- `src/app/` — Halaman & Struktur Navigasi (Landing Page, Patient Console, Mechanism Lab, Policy Brief)
- `src/components/` — Komponen visual interaktif (Header, Footer, ShardGrid, RaceTimers, StatCard)
- `src/lib/` — Logika inti (CART Decision Tree, PRNG Dataset Generator, SISA pipeline, data loader)
- `data/` — Data ilmiah eksperimen dalam format JSON
