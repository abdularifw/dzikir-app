# PLAN — DZIKIR App Development

## Overview

Pembangunan aplikasi **DZIKIR** (Local-First, Offline-First PWA) menggunakan Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui, Dexie.js, Zustand, Zod, Serwist, Vitest, dan Playwright, mengacu pada `PRD.md`, `TODO.md`, dan desain visual `ui-app.png`.

## Milestone Roadmap

- [x] **M1 — Foundation & Design System** (Phase 1: 1.1, 1.2, 1.3)
- [x] **M2 — Local Database & Repository Layer** (Phase 2: 2.1, 2.2, 2.3)
- [x] **M3 — Verified Master Dhikr Content** (Phase 3: 3.1, 3.2)
- [x] **M4 — Dhikr Catalog & Detail** (Phase 4: 4.1, 4.2)
- [x] **M5 — Counter Engine & Activity Tracking** (Phase 5: 5.1, 5.2, 5.3)
- [x] **M6 — Home Dashboard** (Phase 6)
- [x] **M7 — Statistics, History, Goals & Settings** (Phase 7 & Phase 8)
- [x] **M8 — Backup & Restore + PWA Offline** (Phase 9 & Phase 10)
- [x] **M9 — E2E QA & Release Readiness** (Phase 11 & Phase 12)

---

## Active Milestone: M9 — E2E QA & Release Readiness

### Scope (TODO Phase 11 & Phase 12)
1. **Playwright E2E Setup & Suite (`e2e/dzikir.spec.ts`)**
   - Instalasi `@playwright/test` + Chromium dan konfigurasi `playwright.config.ts` berjalan terhadap production server (`next start`) agar Service Worker Serwist aktif.
   - Alur E2E: first visit, navigasi katalog & filter, detail dzikir & dalil, counter (increment, undo, refresh recovery), dashboard progress, statistik & riwayat, target harian, backup & restore round-trip, simulasi offline workflow (`setOffline(true)`), dan cek layout responsif (small mobile, iPhone, tablet, desktop).
2. **Release Readiness**
   - Pembersihan warning minor pada unit test (`counter-view.test.tsx`).
   - Review akhir konten agama, aksesibilitas, dan ukuran bundle.
   - Penyusunan `RELEASE_NOTES.md` untuk versi 1.0.0.

### Verification Criteria
- `npm run typecheck`, `npm run lint`, `npm run test` (Vitest), `npm run build` (termasuk `public/sw.js`), dan `npm run test:e2e` (Playwright) seluruhnya lulus 100%.
