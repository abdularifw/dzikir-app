# Dzikir

**Kenali Dzikirnya, Pahami Keutamaannya, Biasakan Amalannya.**

Aplikasi Progressive Web App (PWA) lokal dan offline-first untuk membantu membangun kebiasaan berdzikir dengan bacaan Arab, transliterasi, terjemahan, keutamaan, serta referensi dalil yang dapat diverifikasi.

## Fitur Utama

- **Beranda**: Sapaan, tanggal lokal, pencapaian harian terhadap target pribadi, shortcut kategori, *Lanjutkan Dzikir*, dan ringkasan konsistensi 7 hari terakhir.
- **Katalog & Detail Dzikir**: 12 kategori (5 kategori waktu & 7 kategori keutamaan edukatif) dan 16 bacaan dzikir terverifikasi dengan tab *Keutamaan*, *Penjelasan*, dan *Dalil* (beserta derajat hadis) serta pemisahan tegas antara **Tuntunan Sunnah** dan **Target Pribadi**.
- **Counter Dzikir**: Tampilan fokus yang tenang, circular progress ring, tombol counter besar ramah ibu jari, Undo (≥ 0), Reset dengan konfirmasi, haptic & suara ketukan opsional, *session recovery* otomatis, dan aman terhadap *rapid tapping*.
- **Statistik & Riwayat**: Filter *Hari Ini*, *Minggu*, *Bulan*, dan *Rentang Kustom*, grafik batang harian, kalender aktivitas bulanan, breakdown per jenis dzikir, serta riwayat harian.
- **Backup & Restore JSON**: Ekspor dan impor data pribadi dalam format JSON berversi schema dengan validasi Zod, preview data, serta strategi *Merge* atau *Replace* secara transaksional.
- **100% Lokal & Offline-First**: Tanpa backend, tanpa akun, dan tanpa pelacakan aktivitas ibadah. Seluruh data tersimpan di IndexedDB perangkat.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript (strict)
- **Styling & UI**: Tailwind CSS v4 + shadcn/ui primitives + Lucide Icons
- **Storage & State**: Dexie.js (IndexedDB) + Zustand + Zod
- **PWA**: Serwist (`@serwist/next`)
- **Testing**: Vitest + Testing Library + `fake-indexeddb` + Playwright E2E

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Skrip Tersedia

```bash
npm run dev          # Jalankan server development
npm run build        # Production build + bundle Service Worker (Serwist)
npm run start        # Jalankan server production
npm run lint         # ESLint check
npm run typecheck    # TypeScript strict check
npm run test         # Unit & IndexedDB integration tests (Vitest)
npm run test:e2e     # End-to-end tests (Playwright)
```
