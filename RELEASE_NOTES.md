# Release Notes — DZIKIR v1.0.0

## Ringkasan

**DZIKIR v1.0.0** adalah Progressive Web App (PWA) lokal dan offline-first yang membantu pengguna Muslim membangun kebiasaan berdzikir dengan memahami bacaan Arab, transliterasi, terjemahan, keutamaan, serta landasan dalil yang dapat diverifikasi.

## Fitur Utama v1.0.0

1. **Beranda (Dashboard Harian)**
   - Sapaan, tanggal lokal perangkat, progress pencapaian harian terhadap target pribadi, shortcut kategori cepat, kartu *Lanjutkan Dzikir*, serta ringkasan konsistensi 7 hari terakhir yang non-judgmental.
2. **Katalog & Detail Dzikir Terverifikasi**
   - 12 kategori (5 kategori waktu + 7 kategori keutamaan edukatif) dan 16 bacaan dzikir terverifikasi (Istighfar, Sayyidul Istighfar, Tasbih, Subhanallahi wa Bihamdihi, Tahmid, Takbir, Tahlil, Tahlil Lengkap, Hauqalah, Shalawat Nabi, Dzikir Pagi, Dzikir Petang, Dzikir Perlindungan, Ayat Kursi, Doa Sebelum Tidur, dan Doa Nabi Yunus).
   - Pencarian lintas Arab/transliterasi/terjemahan, filter kategori, dan filter favorit.
   - Halaman detail lengkap dengan tab *Keutamaan*, *Penjelasan*, dan *Dalil* (beserta derajat hadis) serta pemisahan tegas antara **Tuntunan Sunnah** dan **Target Pribadi**.
3. **Counter Engine Lokal & Aman**
   - Layar counter tenang dengan circular progress ring, tombol besar ramah ibu jari, Undo (terjaga ≥ 0), Reset dengan konfirmasi, haptic & suara ketukan opsional, auto-persist, *session recovery* saat refresh/reopen, dan aman terhadap *rapid tapping*.
   - Target tercapai tidak menghentikan counter — pengguna tetap bebas melanjutkan dzikir.
4. **Statistik & Riwayat**
   - Filter periode (*Hari Ini*, *Minggu*, *Bulan*, *Rentang Kustom*), grafik batang aktivitas harian, kalender aktivitas bulanan, breakdown per jenis dzikir, dan riwayat harian berbasis tanggal lokal.
5. **Target Pribadi & Pengaturan**
   - Pengaturan Target Harian Pribadi (opsional, bukan ketentuan agama), Getaran, Suara, Tema (*Terang* / *Gelap* / *Sistem*), Pengingat, serta halaman Tentang & Komitmen Privasi.
6. **Backup & Restore JSON**
   - Ekspor data pribadi dalam format JSON berversi schema (tanpa master content).
   - Impor dengan validasi Zod & integritas data, preview isi backup, pilihan strategi *Merge* (idempoten) atau *Replace*, serta eksekusi transaksional atomik.
7. **PWA & Offline-First (Serwist)**
   - Dapat di-install ke layar utama perangkat, precaching application shell & konten statis, halaman fallback `/offline`, dan permintaan persistent storage.

## Privasi & Arsitektur

- **100% Lokal**: tidak memerlukan akun, login, atau server eksternal.
- Seluruh aktivitas tersimpan di IndexedDB perangkat Anda melalui Dexie.js dengan repository pattern.

## Langkah Deployment Produksi

1. Jalankan `npm run build` dan deploy ke hosting HTTPS (mis. Vercel, Cloudflare Pages, atau server Node.js).
2. Verifikasi HTTPS aktif agar Service Worker (`/sw.js`) dan instalasi PWA berjalan penuh pada Android & iOS.
