# PRD — DZIKIR
**Product Requirements Document**

| Informasi | Detail |
|---|---|
| Product Name | Dzikir |
| Version | 1.0 |
| Document Status | Initial Draft |
| Platform | Progressive Web App |
| Framework | Next.js + TypeScript |
| Primary Experience | Mobile First |
| Architecture | Local-First, Offline-First |
| Storage | IndexedDB |
| Target | Pengguna Muslim yang ingin membangun kebiasaan berdzikir |

---

## 1. Product Overview

### 1.1 Background

Dzikir merupakan salah satu bentuk ibadah yang penting dalam kehidupan seorang Muslim. Namun, sebagian orang mengalami kesulitan untuk membangun kebiasaan berdzikir secara konsisten.

Aplikasi penghitung dzikir yang tersedia sering kali hanya berfokus pada jumlah hitungan, tanpa memberikan pemahaman yang cukup mengenai arti, keutamaan, manfaat, serta landasan dalil dari dzikir tersebut.

DZIKIR hadir untuk membantu pengguna membiasakan diri berdzikir melalui pengalaman yang sederhana, informatif, dan terukur.

Aplikasi tidak hanya berfungsi sebagai tasbih digital, tetapi juga sebagai media pembelajaran mengenai dzikir berdasarkan Al-Qur'an dan Sunnah.

### 1.2 Product Vision

Membantu setiap Muslim membangun kebiasaan berdzikir dengan memahami apa yang dibaca, mengapa dianjurkan, dan bagaimana mengamalkannya secara konsisten.

### 1.3 Product Principles

1. Authenticity: konten harus memiliki referensi yang dapat dipertanggungjawabkan.
2. Simplicity: pengalaman berdzikir harus sederhana dan tidak mengganggu kekhusyukan.
3. Consistency: membantu pengguna membangun kebiasaan, bukan mengejar angka.
4. Privacy: data aktivitas pengguna disimpan secara lokal.
5. Accessibility: aplikasi dapat digunakan tanpa koneksi internet.
6. Non-judgmental: tidak menyalahkan pengguna ketika melewatkan target.

---

## 2. Product Goals

### Primary Goals

- Memudahkan pengguna menemukan berbagai macam dzikir.
- Memberikan pemahaman tentang arti dan keutamaan setiap dzikir.
- Membantu pengguna menghitung dzikir melalui tombol counter.
- Mencatat aktivitas dzikir secara otomatis.
- Menampilkan pencapaian harian, mingguan, dan bulanan.
- Membantu pengguna membangun kebiasaan berdzikir.

### Secondary Goals

- Menyediakan backup dan restore data.
- Menyediakan pengalaman offline.
- Memberikan pengingat waktu berdzikir.
- Menyediakan target pribadi yang dapat disesuaikan.

### Non-Goals for MVP

- Social networking.
- Leaderboard atau kompetisi jumlah dzikir.
- Fitur komunitas.
- AI religious assistant.
- Cloud synchronization.
- Authentication dan user account.
- Monetization.

---

## 3. Target Users

### Primary Persona

Muslim yang ingin membiasakan diri berdzikir setiap hari.

Karakteristik:
- Ingin memulai kebiasaan berdzikir.
- Belum hafal semua bacaan dzikir.
- Membutuhkan transliterasi dan terjemahan.
- Ingin mengetahui keutamaan dzikir.
- Ingin memantau konsistensi ibadah.
- Membutuhkan aplikasi sederhana dan praktis.

### User Needs

1. Mengetahui dzikir apa yang bisa diamalkan.
2. Memahami arti bacaan dzikir.
3. Mengetahui keutamaan berdasarkan dalil.
4. Menghitung dzikir dengan mudah.
5. Mengetahui pencapaian hari ini.
6. Menyimpan aktivitas tanpa harus login.

---

## 4. Application Structure

Aplikasi memiliki empat navigasi utama.

### 4.1 Home

Berisi:
- Greeting.
- Tanggal hari ini.
- Total hitungan dzikir hari ini.
- Target harian.
- Progress harian.
- Dzikir terakhir yang dilakukan.
- Shortcut kategori dzikir.
- Ringkasan konsistensi.

### 4.2 Katalog Dzikir

Menampilkan seluruh koleksi dzikir.

Kategori berdasarkan waktu:
- Dzikir pagi.
- Dzikir petang.
- Dzikir setelah salat.
- Dzikir sebelum tidur.
- Dzikir harian.

Kategori berdasarkan keutamaan:
- Istighfar dan memohon ampunan.
- Dzikir untuk mengingat Allah.
- Dzikir untuk memohon perlindungan.
- Dzikir berkaitan dengan rezeki dan keberkahan.
- Dzikir penghapus dosa.
- Dzikir untuk ketenangan hati.
- Dzikir ketika menghadapi kesulitan.

Catatan: kategori keutamaan merupakan pengelompokan edukatif, bukan jaminan bahwa membaca dzikir tertentu akan menghasilkan manfaat duniawi secara otomatis.

Fitur:
- Search dzikir.
- Filter kategori.
- Detail dzikir.
- Informasi keutamaan.
- Referensi dalil.
- Mulai menghitung.

### 4.3 Statistics

Menampilkan:
- Total dzikir hari ini.
- Total dzikir minggu ini.
- Total dzikir bulan ini.
- Grafik aktivitas harian.
- Aktivitas berdasarkan jenis dzikir.
- Target harian.
- Kalender aktivitas.
- Riwayat dzikir.

### 4.4 Settings

Menampilkan:
- Target harian.
- Pengaturan getaran.
- Pengaturan suara.
- Pengaturan reminder.
- Backup data.
- Restore data.
- Informasi aplikasi.
- Kebijakan privasi.

---

## 5. Functional Requirements

### FR-001: Dhikr Catalog

Pengguna dapat melihat koleksi dzikir.

Setiap item memiliki:
- ID.
- Nama.
- Bacaan Arab.
- Transliterasi.
- Terjemahan.
- Kategori.
- Jumlah pengulangan yang dianjurkan jika ada dalil.
- Penjelasan keutamaan.
- Referensi Al-Qur'an atau hadis.

Acceptance Criteria:
- Pengguna dapat melihat daftar dzikir.
- Pengguna dapat mencari berdasarkan nama.
- Pengguna dapat melakukan filter kategori.
- Katalog tersedia tanpa internet.

### FR-002: Dhikr Detail

Pengguna dapat membuka detail setiap dzikir.

Informasi:
1. Nama dzikir.
2. Tulisan Arab.
3. Transliterasi.
4. Terjemahan.
5. Penjelasan.
6. Keutamaan.
7. Dalil.
8. Sumber referensi.
9. Jumlah pengulangan jika memiliki tuntunan khusus.

Acceptance Criteria:
- Semua konten memiliki sumber.
- Status dan kualitas hadis dicantumkan jika relevan.
- Tidak membuat klaim manfaat tanpa landasan.
- Pengguna dapat memulai counter dari halaman detail.

### FR-003: Dhikr Counter

Pengguna dapat menghitung dzikir dengan tombol.

Fitur:
- Increment count.
- Undo last count.
- Reset dengan konfirmasi.
- Menampilkan jumlah saat ini.
- Menampilkan target.
- Menampilkan progress.
- Haptic feedback opsional.
- Menyimpan perubahan secara otomatis.

Acceptance Criteria:
- Hitungan bertambah satu setiap tombol ditekan.
- Hitungan tidak hilang ketika halaman ditutup.
- Hitungan dapat dilanjutkan.
- Undo tidak mengurangi di bawah nol.
- Target yang tercapai tidak otomatis menghentikan counter.
- Pengguna tetap bebas melanjutkan dzikir.

### FR-004: Daily Activity

Sistem mencatat aktivitas berdasarkan tanggal lokal pengguna.

Informasi:
- Dhikr ID.
- Total count.
- Tanggal.
- Waktu aktivitas.
- Session information.

Acceptance Criteria:
- Aktivitas tercatat otomatis.
- Aktivitas hari berbeda dipisahkan.
- Pengguna dapat melihat riwayat.
- Perubahan tanggal tidak merusak catatan sebelumnya.

### FR-005: Daily Goal

Pengguna dapat menentukan target pribadi.

Contoh:
- 100 kali dzikir.
- 300 kali dzikir.
- 500 kali dzikir.

Acceptance Criteria:
- Target dapat diubah.
- Progress diperbarui otomatis.
- Target adalah preferensi pribadi, bukan ketentuan agama.
- Tidak ada penalti jika target tidak tercapai.

### FR-006: Statistics

Menampilkan laporan aktivitas.

Periode:
- Hari ini.
- 7 hari.
- 30 hari.
- Custom date range.

Metrik:
- Total hitungan.
- Jumlah jenis dzikir.
- Jumlah hari aktif.
- Rata-rata aktivitas.
- Progress target.

Acceptance Criteria:
- Data statistik dihitung dari IndexedDB.
- Tidak membutuhkan backend.
- Data sesuai dengan riwayat aktivitas.

### FR-007: Backup

Pengguna dapat mengekspor data pribadi.

Format:
JSON.

Isi:
- Schema version.
- Export timestamp.
- User settings.
- Dhikr activities.
- Custom goals.
- User preferences.

Acceptance Criteria:
- File dapat diunduh.
- File memiliki versi schema.
- Master content tidak perlu disertakan.
- Backup dapat diproses kembali oleh aplikasi.

### FR-008: Restore

Pengguna dapat mengimpor file backup.

Fitur:
- File validation.
- Schema validation.
- Preview data.
- Merge atau replace.
- Confirmation.
- Error handling.

Acceptance Criteria:
- File invalid ditolak.
- Restore tidak menghapus data sebelum validasi berhasil.
- Pengguna mengetahui konsekuensi replace.
- Proses restore dilakukan secara aman.

### FR-009: PWA

Aplikasi dapat di-install ke perangkat.

Acceptance Criteria:
- Web manifest tersedia.
- Service worker aktif.
- Offline application shell tersedia.
- Static assets di-cache.
- Konten dzikir tersedia offline.
- Aplikasi dapat dibuka dari home screen.

### FR-010: Reminder

Pengguna dapat mengaktifkan pengingat.

Contoh:
- Pengingat dzikir pagi.
- Pengingat dzikir petang.
- Pengingat dzikir harian.

Acceptance Criteria:
- Reminder dapat diaktifkan dan dinonaktifkan.
- Pengguna dapat mengatur waktu.
- Reminder tidak wajib digunakan.

---

## 6. Content Specification

Konten merupakan bagian paling penting dalam aplikasi.

### Content Principles

Setiap dzikir harus memiliki:
- Bacaan asli.
- Transliterasi.
- Terjemahan.
- Penjelasan.
- Keutamaan.
- Referensi.
- Kualitas hadis jika menggunakan hadis.

### Content Source Priority

1. Al-Qur'an.
2. Hadis dalam kitab-kitab hadis yang dapat diverifikasi.
3. Penjelasan ulama yang memiliki referensi jelas.

### Important Rules

- Jangan menetapkan jumlah pengulangan tanpa dasar.
- Bedakan jumlah sunnah dengan target pribadi.
- Jangan menyatakan manfaat pasti dari suatu hitungan tanpa dalil.
- Bedakan janji dalam dalil dengan penjelasan atau interpretasi.
- Konten harus melalui proses review sebelum dipublikasikan.

### Initial Content Categories

1. Istighfar.
2. Tasbih.
3. Tahmid.
4. Takbir.
5. Tahlil.
6. Hauqalah.
7. Shalawat.
8. Dzikir pagi.
9. Dzikir petang.
10. Dzikir setelah salat.
11. Dzikir sebelum tidur.

---

## 7. Technical Architecture

### Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Local Database | IndexedDB |
| Database Wrapper | Dexie.js |
| State Management | Zustand |
| Validation | Zod |
| PWA | Serwist |
| Testing | Vitest |
| E2E Testing | Playwright |

### Architecture Principles

Local-first architecture.

Tidak ada backend pada MVP.

Semua aktivitas pengguna disimpan pada IndexedDB.

Static content disimpan sebagai data JSON yang menjadi bagian dari source code aplikasi.

### Data Flow

User Interaction → Zustand State → Service Layer → Dexie Repository → IndexedDB.

UI tidak boleh mengakses IndexedDB secara langsung.

Gunakan repository pattern agar implementasi database dapat diganti tanpa mengubah business logic.

### Suggested Project Structure

src/
- app/
  - page.tsx
  - catalog/
  - dhikr/[id]/
  - counter/[id]/
  - statistics/
  - settings/
- components/
  - layout/
  - home/
  - catalog/
  - counter/
  - statistics/
  - settings/
- features/
  - dhikr/
  - activity/
  - goals/
  - backup/
  - statistics/
- lib/
  - db/
  - repositories/
  - services/
  - validation/
  - utils/
- data/
  - dhikr/
  - categories/
- stores/
- types/
- hooks/

public/
- icons/
- manifest.json

### Database Tables

1. activities
2. sessions
3. settings
4. goals

Master dhikr dan categories disimpan sebagai bundled static content.

### Data Integrity

- Gunakan transaction untuk perubahan data terkait.
- Gunakan unique IDs.
- Simpan timestamp.
- Gunakan schema migration.
- Validasi seluruh backup.
- Hindari kehilangan data akibat race condition pada counter.

---

## 8. UX/UI Requirements

### Design Direction

Modern Islamic minimalism.

Karakteristik:
- Clean.
- Calm.
- Minimal.
- Mobile first.
- Readable Arabic typography.
- Comfortable spacing.
- Focus on readability.

### Color Direction

Primary:
Deep Forest Green.

Secondary:
Warm Off-White.

Accent:
Soft Sage Green.

Text:
Dark Charcoal.

### Interaction

- Tombol counter besar dan mudah dijangkau ibu jari.
- Tidak ada elemen yang mengganggu saat berdzikir.
- Animasi sederhana.
- Getaran opsional.
- Transisi halaman ringan.
- Navigasi bawah.
- Responsif pada tablet dan desktop.

---

## 9. Non-Functional Requirements

### Performance
- Fast initial loading.
- Minimal JavaScript.
- Efficient local database queries.
- Avoid unnecessary rerenders during counting.

### Offline
- Core features available offline.
- Local content bundled.
- Service worker caches application assets.

### Privacy
- No account required.
- No analytics containing personal religious activity by default.
- No transmission of user activity to external servers.
- Data remains on device unless exported by user.

### Reliability
- Counter persists automatically.
- Backup is validated.
- Database migrations are safe.
- Restore supports error recovery.

### Accessibility
- Semantic HTML.
- Keyboard support.
- Accessible color contrast.
- Readable Arabic font.
- Screen reader labels.

---

## 10. MVP Acceptance Criteria

MVP dinyatakan selesai ketika:

1. Aplikasi dapat di-install sebagai PWA.
2. Aplikasi dapat berjalan offline setelah initial installation.
3. Pengguna dapat menjelajahi katalog dzikir.
4. Pengguna dapat membaca detail dan keutamaan dzikir.
5. Pengguna dapat melakukan counter.
6. Hitungan tersimpan secara lokal.
7. Pengguna dapat melihat pencapaian harian.
8. Pengguna dapat melihat statistik.
9. Pengguna dapat mengatur target pribadi.
10. Pengguna dapat melakukan backup JSON.
11. Pengguna dapat melakukan restore JSON.
12. Seluruh fitur utama dapat digunakan tanpa akun.
13. Tidak ada kehilangan data pada skenario normal penggunaan.
14. Konten agama memiliki referensi yang dapat diverifikasi.

---

## 11. Future Roadmap

### Version 1.1
- Reminder lebih lengkap.
- Kalender aktivitas.
- Custom dhikr.
- Custom category.

### Version 1.2
- Audio bacaan.
- Favorite dzikir.
- Widget atau shortcut.

### Version 2.0
- Optional cloud backup.
- Cross-device synchronization.
- User account.
- Conflict resolution.

Cloud sync harus bersifat opsional dan tidak menghilangkan kemampuan aplikasi untuk bekerja secara lokal.

---

## 12. Product Success Metrics

Metrik keberhasilan aplikasi:

- Pengguna berhasil menyelesaikan sesi dzikir.
- Pengguna kembali menggunakan aplikasi.
- Pengguna memiliki aktivitas pada beberapa hari berbeda.
- Pengguna memanfaatkan katalog dan informasi keutamaan.
- Backup dan restore berhasil tanpa kehilangan data.

Tidak menggunakan jumlah dzikir sebagai ukuran kualitas keimanan seseorang.