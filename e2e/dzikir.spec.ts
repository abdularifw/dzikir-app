import { expect, test } from "@playwright/test";

test.describe("DZIKIR App End-to-End Flows", () => {
  test("core user journey: first visit, catalog, detail, counter, reload recovery, dashboard, and statistics", async ({
    page,
  }) => {
    // 1. First visit (Home)
    await page.goto("/");
    await expect(page.getByText("Assalamu'alaikum")).toBeVisible();
    await expect(page.getByText("Pencapaian Hari Ini")).toBeVisible();

    // 2. Navigate to Catalog via bottom nav
    await page.getByRole("link", { name: "Dzikir", exact: true }).click();
    await expect(page).toHaveURL(/\/catalog/);
    await expect(page.getByRole("heading", { name: "Kumpulan Dzikir" })).toBeVisible();

    // Search and open Istighfar detail
    await page.getByRole("searchbox", { name: "Cari dzikir" }).fill("Astaghfirullah");
    await page
      .getByRole("link", { name: /Istighfar/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/dhikr\/istighfar/);

    // 3. Verify Dhikr Detail & Dalil tab
    await expect(page.getByText("أَسْتَغْفِرُ اللَّهَ")).toBeVisible();
    await page.getByRole("tab", { name: "Dalil" }).click();
    await expect(page.getByText("QS. Nuh: 10-12")).toBeVisible();

    // 4. Start Counter
    await page.getByRole("link", { name: /Mulai Berdzikir/i }).click();
    await expect(page).toHaveURL(/\/counter\/istighfar/);

    const tapBtn = page.getByRole("button", { name: "Tambah hitungan dzikir" });
    const countEl = page.getByTestId("counter-value");
    await expect(countEl).toHaveText("0");

    // Tap 5 times, then undo 1 -> 4
    for (let i = 0; i < 5; i += 1) {
      await tapBtn.click();
    }
    await expect(countEl).toHaveText("5");

    await page.getByRole("button", { name: /Kurangi satu hitungan/i }).click();
    await page.getByRole("button", { name: "Ya, Kurangi" }).click();
    await expect(countEl).toHaveText("4");
    await expect(countEl).toHaveAttribute("data-syncing", "false");

    // 5. Refresh and verify IndexedDB session recovery
    await page.reload();
    await expect(page.getByTestId("counter-value")).toHaveText("4");

    // 6. Verify Home Dashboard reflects today's progress
    await page.goto("/");
    await expect(page.getByText("Lanjutkan Dzikir")).toBeVisible();
    await expect(page.getByText("4 / 100 kali")).toBeVisible();

    // 7. Verify Statistics & History
    await page.getByRole("link", { name: "Pencapaian", exact: true }).click();
    await expect(page).toHaveURL(/\/statistics/);
    await expect(page.getByTestId("stats-total-count")).toHaveText("4");
    await expect(page.getByText("Riwayat Dzikir")).toBeVisible();
  });

  test("daily goal update and backup/restore JSON round trip", async ({ page }) => {
    // Update daily target to 150
    await page.goto("/settings");
    await page.getByText("Target Harian").click();
    const targetInput = page.getByRole("spinbutton", { name: "Jumlah target harian" });
    await targetInput.fill("150");
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByTestId("settings-daily-target")).toHaveText("150 kali");

    // Export backup JSON
    await page.getByRole("link", { name: /Backup & Restore/i }).click();
    await expect(page).toHaveURL(/\/settings\/backup/);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Ekspor" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^dzikir-backup-\d{4}-\d{2}-\d{2}\.json$/);
    const downloadedPath = await download.path();
    expect(downloadedPath).toBeTruthy();

    // Change daily target to 500
    await page.goto("/settings");
    await page.getByText("Target Harian").click();
    await page.getByRole("spinbutton", { name: "Jumlah target harian" }).fill("500");
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByTestId("settings-daily-target")).toHaveText("500 kali");

    // Restore exported backup with Replace strategy
    await page.goto("/settings/backup");
    await page.setInputFiles('input[type="file"]', downloadedPath!);
    await expect(page.getByText(/Preview Backup:/i)).toBeVisible();

    await page.getByLabel(/Ganti Semua Data \(Replace\)/i).check();
    await page.getByRole("button", { name: "Lanjutkan Restore" }).click();
    await page.getByRole("button", { name: "Ya, Ganti Semua" }).click();
    await expect(page.getByText(/Data berhasil dipulihkan \(Replace\)/i)).toBeVisible();

    // Verify daily target restored back to 150
    await page.goto("/settings");
    await expect(page.getByTestId("settings-daily-target")).toHaveText("150 kali");
  });

  test("PWA manifest, service worker registration, and offline counter persistence", async ({
    page,
    context,
  }) => {
    const manifestResponse = await page.request.get("/manifest.json");
    expect(manifestResponse.status()).toBe(200);
    const manifest = await manifestResponse.json();
    expect(manifest.short_name).toBe("Dzikir");
    expect(manifest.display).toBe("standalone");

    await page.goto("/");
    const swReady = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active);
    });
    expect(swReady).toBe(true);

    // Pre-visit counter while online, then go offline
    await page.goto("/counter/tasbih");
    await expect(page.getByTestId("counter-value")).toHaveText("0");

    await context.setOffline(true);
    const tapBtn = page.getByRole("button", { name: "Tambah hitungan dzikir" });
    await tapBtn.click();
    await tapBtn.click();
    await expect(page.getByTestId("counter-value")).toHaveText("2");

    // Re-enable network before ending test
    await context.setOffline(false);
  });

  test("responsive layout has no horizontal overflow across mobile, tablet, and desktop", async ({
    page,
  }) => {
    const viewports = [
      { name: "small-android", width: 360, height: 740 },
      { name: "iphone", width: 390, height: 844 },
      { name: "tablet", width: 768, height: 1024 },
      { name: "desktop", width: 1280, height: 800 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ["/", "/catalog", "/dhikr/istighfar", "/statistics", "/settings"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.name}`).toBe(false);
      }
    }
  });
});
