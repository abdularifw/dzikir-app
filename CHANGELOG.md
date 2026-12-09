# CHANGELOG — DZIKIR App

## [1.0.0] — 2026-12-09

### Added — Milestone 9 (E2E QA & Release Readiness)
- Konfigurasi Playwright (`playwright.config.ts`) dan suite E2E lengkap (`e2e/dzikir.spec.ts`): first visit, katalog, detail, counter + refresh recovery, dashboard, statistik, target harian, backup/restore JSON round-trip, PWA manifest & Service Worker offline workflow, serta pengecekan responsif 4 viewport (small Android, iPhone, tablet, desktop).
- Atribut `data-syncing` pada `CounterView` untuk observabilitas antrean tulis IndexedDB.
- Catatan rilis `RELEASE_NOTES.md` untuk versi 1.0.0.

### Added — Milestone 8 (Backup & Restore + PWA Offline)
- `BackupService` (`src/lib/services/backup.service.ts`) dengan ekspor JSON schema v1, `parseBackupJson`, dan restore transaksional atomik (`merge` idempoten & `replace`).
- Halaman Backup & Restore (`/settings/backup` + `BackupRestoreView`) sesuai layar `09` `ui-app.png`.
- Integrasi PWA & Offline via Serwist: `src/app/sw.ts`, `next.config.ts`, `public/manifest.json`, ikon PWA (`public/icons/*`), halaman fallback `/offline`, `src/lib/utils/storage.ts`, dan `PwaManager`.
- Round-trip integration tests (`backup.service.test.ts`).

### Added — Milestone 7 (Statistics, History, Goals & Settings)
- `StatisticsService` (`src/lib/services/statistics.service.ts`) dan `GoalService` (`src/lib/services/goal.service.ts`).
- `ThemeSync` (`src/components/layout/theme-sync.tsx`) untuk sinkronisasi preferensi tema (Terang/Gelap/Sistem).
- Halaman Pencapaian (`/statistics` + `StatisticsView`) dengan filter periode (Hari Ini/Minggu/Bulan/Kustom), grafik batang, kalender aktivitas bulanan, breakdown dzikir, dan riwayat harian.
- Halaman Pengaturan (`/settings` + `SettingsView`) dengan dialog Target Harian Pribadi, Getaran, Suara, Tema, Pengingat, Tentang & Privasi, serta placeholder `/settings/backup`.
- Integration & component tests (`statistics.service.test.ts`, `settings-view.test.tsx`).

### Added — Milestone 6 (Home Dashboard)
- `DashboardService` (`src/lib/services/dashboard.service.ts`) untuk agregasi beranda lokal.
- Halaman Beranda (`/`) dengan komponen `HomeDashboard` (`src/components/home/home-dashboard.tsx`) mengikuti layar `01` `ui-app.png`.
- Integration & component tests (`dashboard.service.test.ts`, `home-dashboard.test.tsx`).

### Added — Milestone 5 (Counter Engine & Activity Tracking)
- `CounterService` (`src/lib/services/counter.service.ts`) dengan serialized write queue, transaksi atomik `sessions` + `activities`, session recovery, daily aggregation, dan session history.
- Utilitas haptic & Web Audio tone (`src/lib/utils/feedback.ts`).
- `useCounterStore` (`src/stores/counter.store.ts`) dengan optimistic UI updates.
- Layar Counter Dzikir (`/counter/[id]` + `src/components/counter/counter-view.tsx`) sesuai layar `04` `ui-app.png`.
- Unit, integration, dan component tests (`counter.service.test.ts`, `counter-view.test.tsx`).

### Added — Milestone 4 (Dhikr Catalog & Detail)
- Service layer (`src/lib/services/dhikr.service.ts`, `src/lib/services/settings.service.ts`) dan Zustand store (`src/stores/settings.store.ts`).
- Halaman Kumpulan Dzikir (`/catalog`) dengan komponen `CatalogView`, `DhikrCard`, `CategoryIcon` (search, tab Kategori Waktu & Keutamaan, filter favorit, navigasi kategori, empty state).
- Halaman Detail Dzikir (`/dhikr/[id]`) dengan komponen `DhikrDetailView` (SSG untuk 16 dzikir, tab Keutamaan/Penjelasan/Dalil, derajat hadis, pemisahan Sunnah vs Target Pribadi, favorit/share, CTA `Mulai Berdzikir`) dan placeholder `/counter/[id]`.
- Component tests (`src/components/catalog/catalog.test.tsx`).

### Added — Milestone 3 (Verified Master Dhikr Content)
- Skema validasi konten agama (`src/lib/validation/dhikr.schema.ts`).
- Dataset statis 12 kategori dzikir (`src/data/categories/categories.json`: 5 kategori waktu, 7 kategori keutamaan).
- Dataset statis 16 dzikir terverifikasi (`src/data/dhikr/dhikr.json`) dengan bacaan Arab berharakat, transliterasi, terjemahan Indonesia, penjelasan, keutamaan, dalil Al-Qur'an/Hadis beserta derajat hadis, dan pemisahan `sunnahRepetition` vs `defaultPersonalTarget`.
- Automated content integrity test suite (`src/data/content.test.ts`).

### Added — Milestone 2 (Local Database & Repository Layer)
- Domain types di `src/types/dhikr.ts` dan `src/types/database.ts`, memisahkan secara eksplisit `SunnahRepetition` dari target pribadi (`GoalRecord` dengan `isPersonalTarget: true`).
- Utilitas tanggal lokal (`src/lib/utils/date.ts`) untuk menghindari bug pergeseran UTC pada batas hari.
- Database layer Dexie.js (`src/lib/db/`): `DzikirDatabase`, `DATABASE_MIGRATIONS`, `createDefaultSettings`, `createDefaultDailyGoal`, dan `initializeDatabase`.
- Repository layer (`src/lib/repositories/`): `DhikrRepository` (master statis), `ActivityRepository`, `SessionRepository`, `SettingsRepository`, `GoalRepository`, dan `runDatabaseTransaction`.
- Validation layer (`src/lib/validation/`): Zod schema untuk `activity`, `session`, `settings`, `goal`, `backup`, `validateBackupIntegrity`, serta `ValidationError` & `RepositoryError`.
- Unit & integration tests (`date.test.ts`, `validation.test.ts`, `database.integration.test.ts` dengan `fake-indexeddb`).

### Added — Milestone 1 (Foundation & Design System)
- Project setup: Next.js 15 App Router, TypeScript strict config, Tailwind CSS v4, ESLint, Prettier, Vitest + Testing Library, `.env.example`, `.gitignore`, dan `components.json`.
- Core libraries terpasang: `zustand`, `dexie`, `zod`, `lucide-react`, `@radix-ui/react-dialog`, `@radix-ui/react-progress`, `@radix-ui/react-slot`.
- Design system tokens di `src/app/globals.css` (light & dark mode, Arabic typography `.font-arabic`, safe-area helpers).
- UI primitives di `src/components/ui/`: `Button`, `Card`, `Progress`, `Dialog`, `ConfirmDialog`, `EmptyState`, `LoadingState`, `ErrorState`.
- Responsive application layout di `src/components/layout/`: `AppShell`, `BottomNav`, `DesktopSidebar`, `PageHeader`, `nav-items`.
- Halaman awal untuk 4 navigasi utama (`/`, `/catalog`, `/statistics`, `/settings`).
- Unit tests untuk `cn`, navigasi (`isNavItemActive`), dan UI primitives.
- Dokumentasi proyek: `PLAN.md`, `PROGRESS.md`, `CHANGELOG.md`.
