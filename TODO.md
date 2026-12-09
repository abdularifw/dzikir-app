# DZIKIR — DEVELOPMENT TODO
**Development Roadmap v1.0**

## PHASE 1 — Project Foundation

### 1.1 Project Setup
- [x] Initialize Next.js project with App Router.
- [x] Configure TypeScript strict mode.
- [x] Configure Tailwind CSS.
- [x] Install shadcn/ui.
- [x] Install Zustand.
- [x] Install Dexie.js.
- [x] Install Zod.
- [x] Configure ESLint.
- [x] Configure Prettier.
- [x] Configure path aliases.
- [x] Configure environment variables.
- [x] Create base folder architecture.

### 1.2 Design System
- [x] Define primary color palette.
- [x] Define typography.
- [x] Configure Arabic typography.
- [x] Define spacing scale.
- [x] Define border radius.
- [x] Create button component.
- [x] Create card component.
- [x] Create progress component.
- [x] Create bottom navigation.
- [x] Create modal and confirmation dialog.
- [x] Create empty state.
- [x] Create loading state.
- [x] Create error state.

### 1.3 Application Layout
- [x] Create mobile application shell.
- [x] Create desktop responsive layout.
- [x] Create bottom navigation.
- [x] Create page header.
- [x] Create safe-area support.
- [x] Configure viewport and mobile behavior.

## PHASE 2 — Local Database

### 2.1 Database Foundation
- [x] Initialize IndexedDB with Dexie.js.
- [x] Define database schema.
- [x] Create activities table.
- [x] Create sessions table.
- [x] Create settings table.
- [x] Create goals table.
- [x] Configure schema versioning.
- [x] Implement database migrations.
- [x] Create database initialization service.

### 2.2 Repository Layer
- [x] Create DhikrRepository.
- [x] Create ActivityRepository.
- [x] Create SessionRepository.
- [x] Create SettingsRepository.
- [x] Create GoalRepository.
- [x] Implement CRUD operations.
- [x] Implement database transactions.
- [x] Implement error handling.

### 2.3 Data Validation
- [x] Define activity Zod schema.
- [x] Define settings Zod schema.
- [x] Define goals Zod schema.
- [x] Define backup schema.
- [x] Define data integrity validation.

## PHASE 3 — Dhikr Content

### 3.1 Master Data
- [x] Define Dhikr interface.
- [x] Define DhikrCategory interface.
- [x] Define Virtue interface.
- [x] Define Reference interface.
- [x] Create static JSON content structure.
- [x] Create category dataset.
- [x] Create initial dzikir dataset.

### 3.2 Content Research
- [x] Collect authentic istighfar references.
- [x] Collect tasbih references.
- [x] Collect tahmid references.
- [x] Collect takbir references.
- [x] Collect tahlil references.
- [x] Collect hauqalah references.
- [x] Collect shalawat references.
- [x] Collect morning adhkar references.
- [x] Collect evening adhkar references.
- [x] Collect post-prayer adhkar references.
- [x] Collect before-sleep adhkar references.
- [x] Verify Arabic text.
- [x] Verify transliteration.
- [x] Verify translation.
- [x] Verify hadith grading and references.
- [x] Review religious content before release.

## PHASE 4 — Dhikr Catalog

### 4.1 Catalog Page
- [x] Build catalog page.
- [x] Display all dhikr.
- [x] Display category filters.
- [x] Implement search.
- [x] Implement category navigation.
- [x] Implement empty search state.
- [x] Implement favorite filter.

### 4.2 Dhikr Detail
- [x] Build dhikr detail page.
- [x] Display Arabic text.
- [x] Display transliteration.
- [x] Display translation.
- [x] Display virtue information.
- [x] Display explanation.
- [x] Display references.
- [x] Display recommended repetitions.
- [x] Distinguish Sunnah repetitions from personal targets.
- [x] Add start counter action.

## PHASE 5 — Counter Engine

### 5.1 Counter UI
- [x] Build counter screen.
- [x] Display current count.
- [x] Display target count.
- [x] Create large increment button.
- [x] Create undo button.
- [x] Create reset action.
- [x] Display progress indicator.
- [x] Add completion feedback.
- [x] Add vibration preference.
- [x] Add optional sound preference.

### 5.2 Counter Business Logic
- [x] Implement increment operation.
- [x] Implement decrement/undo operation.
- [x] Implement reset operation.
- [x] Implement target calculation.
- [x] Implement automatic persistence.
- [x] Implement session recovery.
- [x] Prevent negative counts.
- [x] Handle rapid repeated clicks.
- [x] Handle browser refresh.
- [x] Handle application reopening.
- [x] Test counter data integrity.

### 5.3 Activity Tracking
- [x] Record activity date.
- [x] Record activity timestamp.
- [x] Record dhikr ID.
- [x] Record session information.
- [x] Implement daily activity aggregation.
- [x] Implement session history.

## PHASE 6 — Home Dashboard

- [x] Build home page.
- [x] Display greeting.
- [x] Display current local date.
- [x] Display daily total.
- [x] Display daily target.
- [x] Display progress percentage.
- [x] Display recently used dzikir.
- [x] Display category shortcuts.
- [x] Display daily activity summary.
- [x] Add quick-start action.

## PHASE 7 — Statistics

### 7.1 Daily Statistics
- [x] Calculate today's total.
- [x] Calculate unique dzikir count.
- [x] Calculate target completion.
- [x] Display daily summary.

### 7.2 Historical Statistics
- [x] Calculate weekly totals.
- [x] Calculate monthly totals.
- [x] Build activity chart.
- [x] Build calendar activity view.
- [x] Build dzikir breakdown.
- [x] Build date range filter.
- [x] Build activity history.
- [x] Handle timezone and date boundaries.

## PHASE 8 — Goals and Settings

### 8.1 Goals
- [x] Create daily goal configuration.
- [x] Save daily target.
- [x] Update daily target.
- [x] Display progress.
- [x] Handle target changes.
- [x] Separate personal targets from religious recommendations.

### 8.2 Settings
- [x] Build settings page.
- [x] Configure vibration.
- [x] Configure sound.
- [x] Configure reminders.
- [x] Configure theme.
- [x] Configure user preferences.
- [x] Persist settings locally.

## PHASE 9 — Backup and Restore

### 9.1 Backup
- [x] Define backup JSON format.
- [x] Include schema version.
- [x] Include export timestamp.
- [x] Export user activities.
- [x] Export user settings.
- [x] Export personal goals.
- [x] Implement JSON download.
- [x] Add backup success feedback.

### 9.2 Restore
- [x] Implement JSON file selection.
- [x] Validate JSON structure.
- [x] Validate schema version.
- [x] Validate data integrity.
- [x] Display backup preview.
- [x] Implement merge strategy.
- [x] Implement replace strategy.
- [x] Implement restore confirmation.
- [x] Implement transactional restore.
- [x] Handle corrupted backup.
- [x] Handle unsupported schema version.
- [x] Test backup and restore round trip.

## PHASE 10 — PWA and Offline

- [x] Configure PWA manifest.
- [x] Create application icons.
- [x] Configure service worker.
- [x] Configure offline caching.
- [x] Cache application shell.
- [x] Cache static content.
- [x] Configure offline fallback.
- [x] Configure installability.
- [ ] Test Android installation.
- [ ] Test iOS installation.
- [x] Test offline operation.
- [x] Test application update behavior.
- [x] Handle storage persistence requests.
- [x] Handle storage quota errors.

## PHASE 11 — Testing and Quality Assurance

### Unit Tests
- [x] Test counter logic.
- [x] Test undo logic.
- [x] Test reset logic.
- [x] Test target calculations.
- [x] Test daily aggregation.
- [x] Test statistics calculations.
- [x] Test backup validation.
- [x] Test restore validation.
- [x] Test date handling.

### Integration Tests
- [x] Test repository operations.
- [x] Test IndexedDB persistence.
- [x] Test activity recording.
- [x] Test session recovery.
- [x] Test backup export.
- [x] Test restore import.
- [x] Test database migration.

### E2E Tests
- [x] Test first application visit.
- [x] Test catalog navigation.
- [x] Test dhikr detail.
- [x] Test counter flow.
- [x] Test refresh and recovery.
- [x] Test dashboard progress.
- [x] Test statistics.
- [x] Test backup and restore.
- [x] Test offline workflow.

### Device Testing
- [x] Test small Android screen.
- [x] Test large Android screen.
- [x] Test iPhone screen.
- [x] Test tablet layout.
- [x] Test desktop browser.
- [ ] Test standalone PWA mode.
- [ ] Test safe-area behavior.

## PHASE 12 — Release

- [x] Review all religious content.
- [x] Review UX and accessibility.
- [x] Optimize bundle size.
- [x] Optimize application performance.
- [x] Configure production build.
- [ ] Configure deployment.
- [ ] Verify HTTPS.
- [ ] Verify PWA installation.
- [x] Verify offline behavior.
- [x] Verify backup and restore.
- [x] Prepare release notes.
- [ ] Publish version 1.0.

---

## MVP Definition of Done

MVP dapat dirilis jika:

1. Seluruh fitur P0 pada PRD sudah berjalan.
2. Aplikasi dapat digunakan tanpa internet setelah instalasi awal.
3. Counter menyimpan hitungan secara otomatis.
4. Riwayat aktivitas tersimpan di IndexedDB.
5. Dashboard menampilkan pencapaian harian.
6. Pengguna dapat melihat detail dan referensi dzikir.
7. Backup dan restore berhasil.
8. Tidak ada critical bug.
9. Seluruh alur utama sudah melewati testing.
10. Konten agama telah diverifikasi.

**Development Priority:** Foundation → Database → Content → Catalog → Counter → Dashboard → Statistics → Backup → PWA → Testing → Release.