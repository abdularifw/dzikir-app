"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Download, FileJson, Info, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  backupService,
  parseBackupJson,
  type ParsedBackupResult,
  type RestoreStrategy,
} from "@/lib/services/backup.service";
import { cn } from "@/lib/utils";
import { toLocalDateString } from "@/lib/utils/date";
import { useSettingsStore } from "@/stores/settings.store";

export function BackupRestoreView() {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [exporting, setExporting] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [selectedFileName, setSelectedFileName] = React.useState<string | null>(null);
  const [parsedBackup, setParsedBackup] = React.useState<ParsedBackupResult | null>(null);
  const [strategy, setStrategy] = React.useState<RestoreStrategy>("merge");
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const handleExport = async () => {
    try {
      setExporting(true);
      setStatusMessage(null);
      const payload = await backupService.exportBackup();
      const json = backupService.serializeBackup(payload);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `dzikir-backup-${toLocalDateString()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      setStatusMessage({
        type: "success",
        text: `Backup berhasil diunduh (${payload.data.activities.length} catatan aktivitas, schema v${payload.schemaVersion}).`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengekspor data backup.",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatusMessage(null);
    setSelectedFileName(file.name);

    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      setParsedBackup(parsed);
    } catch {
      setParsedBackup({
        valid: false,
        errors: ["Gagal membaca isi file yang dipilih."],
      });
    } finally {
      // Reset input agar file yang sama bisa dipilih ulang bila diperlukan
      event.target.value = "";
    }
  };

  const handleExecuteRestore = async () => {
    if (!parsedBackup?.valid || !parsedBackup.payload) return;

    try {
      setRestoring(true);
      setStatusMessage(null);
      const result = await backupService.restoreBackup(parsedBackup.payload, strategy);

      // Re-hydrate settings store agar tema/favorit/pengingat langsung sinkron
      useSettingsStore.setState({ hydrated: false });
      await useSettingsStore.getState().hydrate();

      setStatusMessage({
        type: "success",
        text:
          result.strategy === "replace"
            ? `Data berhasil dipulihkan (Replace): ${result.restoredActivities} aktivitas dan ${result.restoredSessions} sesi.`
            : `Data berhasil digabungkan (Merge): ${result.restoredActivities} aktivitas dan ${result.restoredSessions} sesi diproses.`,
      });
      setParsedBackup(null);
      setSelectedFileName(null);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memulihkan data backup.",
      });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-4 px-4 py-4">
      {statusMessage ? (
        <div
          role={statusMessage.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed font-medium",
            statusMessage.type === "success"
              ? "border-primary/25 bg-secondary text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <p>{statusMessage.text}</p>
        </div>
      ) : null}

      {/* Card 1: Backup Data (Screen 09 ui-app.png) */}
      <Card>
        <CardContent className="flex items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="bg-secondary text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
              <Download className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-foreground text-sm font-bold">Backup Data</h2>
              <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                Simpan semua data dzikir, progress, target pribadi, dan pengaturan ke file JSON.
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleExport()}
            disabled={exporting}
            className="shrink-0"
          >
            {exporting ? "Menyiapkan..." : "Ekspor"}
          </Button>
        </CardContent>
      </Card>

      {/* Card 2: Restore Data (Screen 09 ui-app.png) */}
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="bg-secondary text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-foreground text-sm font-bold">Restore Data</h2>
                <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                  Pulihkan data dari file backup JSON sebelumnya dengan validasi otomatis.
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              aria-label="Pilih file backup JSON"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0"
            >
              Pilih File
            </Button>
          </div>

          {/* Validation Error Feedback */}
          {parsedBackup && !parsedBackup.valid ? (
            <div
              role="alert"
              className="border-destructive/30 bg-destructive/5 text-destructive space-y-1.5 rounded-xl border p-3 text-xs"
            >
              <p className="font-bold">File backup ditolak ({selectedFileName})</p>
              <ul className="list-disc space-y-0.5 pl-4">
                {parsedBackup.errors.slice(0, 5).map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
              <p className="text-muted-foreground pt-1 text-[11px]">
                Data Anda yang ada di perangkat tidak diubah.
              </p>
            </div>
          ) : null}

          {/* Valid Backup Preview + Strategy Selection */}
          {parsedBackup?.valid && parsedBackup.summary ? (
            <div className="border-primary/20 bg-secondary/40 space-y-4 rounded-2xl border p-4">
              <div className="text-primary flex items-center gap-2 text-xs font-bold">
                <FileJson className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Preview Backup: {selectedFileName}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div className="bg-card rounded-xl p-2.5 text-center">
                  <p className="text-muted-foreground text-[10px]">Total Hitungan</p>
                  <p className="text-foreground mt-0.5 font-bold tabular-nums">
                    {parsedBackup.summary.totalDhikrCount.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="bg-card rounded-xl p-2.5 text-center">
                  <p className="text-muted-foreground text-[10px]">Catatan Aktivitas</p>
                  <p className="text-foreground mt-0.5 font-bold tabular-nums">
                    {parsedBackup.summary.activitiesCount}
                  </p>
                </div>
                <div className="bg-card rounded-xl p-2.5 text-center">
                  <p className="text-muted-foreground text-[10px]">Sesi</p>
                  <p className="text-foreground mt-0.5 font-bold tabular-nums">
                    {parsedBackup.summary.sessionsCount}
                  </p>
                </div>
                <div className="bg-card rounded-xl p-2.5 text-center">
                  <p className="text-muted-foreground text-[10px]">Schema</p>
                  <p className="text-foreground mt-0.5 font-bold tabular-nums">
                    v{parsedBackup.summary.schemaVersion}
                  </p>
                </div>
              </div>

              {/* Merge vs Replace strategy */}
              <div className="space-y-2" role="radiogroup" aria-label="Strategi restore">
                <p className="text-foreground text-xs font-semibold">Pilih Mode Pemulihan</p>
                <label className="border-border bg-card flex cursor-pointer items-start gap-2.5 rounded-xl border p-3">
                  <input
                    type="radio"
                    name="restore-strategy"
                    value="merge"
                    checked={strategy === "merge"}
                    onChange={() => setStrategy("merge")}
                    className="accent-primary mt-0.5"
                  />
                  <div className="text-xs">
                    <p className="text-foreground font-bold">Gabungkan Data (Merge) — Disarankan</p>
                    <p className="text-muted-foreground mt-0.5">
                      Menggabungkan riwayat backup dengan data saat ini tanpa menghapus catatan
                      lama.
                    </p>
                  </div>
                </label>

                <label className="border-border bg-card flex cursor-pointer items-start gap-2.5 rounded-xl border p-3">
                  <input
                    type="radio"
                    name="restore-strategy"
                    value="replace"
                    checked={strategy === "replace"}
                    onChange={() => setStrategy("replace")}
                    className="accent-destructive mt-0.5"
                  />
                  <div className="text-xs">
                    <p className="text-destructive font-bold">Ganti Semua Data (Replace)</p>
                    <p className="text-muted-foreground mt-0.5">
                      Menghapus seluruh catatan lokal saat ini dan menggantinya dengan isi file
                      backup.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setParsedBackup(null);
                    setSelectedFileName(null);
                  }}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={strategy === "replace" ? "destructive" : "default"}
                  onClick={() => setConfirmOpen(true)}
                  disabled={restoring}
                >
                  {restoring ? "Memulihkan..." : "Lanjutkan Restore"}
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Privacy Notice (Screen 09 ui-app.png) */}
      <Card className="bg-card/80">
        <CardHeader className="pb-1">
          <CardTitle className="text-foreground flex items-center gap-2 text-xs font-semibold">
            <Info className="text-primary h-4 w-4" aria-hidden="true" />
            Privasi Data Lokal
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-xs leading-relaxed">
          Data disimpan di perangkat Anda (privat) dalam format JSON. Konten bacaan dzikir statis
          tidak perlu disertakan karena sudah tersedia di dalam aplikasi.
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={strategy === "replace" ? "Ganti seluruh data lokal?" : "Gabungkan data backup?"}
        description={
          strategy === "replace"
            ? "Seluruh riwayat aktivitas, sesi, target, dan pengaturan saat ini akan diganti dengan isi file backup. Tindakan ini tidak dapat dibatalkan."
            : "Data dari file backup akan digabungkan secara aman dengan data yang sudah ada di perangkat Anda."
        }
        confirmLabel={strategy === "replace" ? "Ya, Ganti Semua" : "Ya, Gabungkan"}
        cancelLabel="Batal"
        variant={strategy === "replace" ? "destructive" : "default"}
        loading={restoring}
        onConfirm={handleExecuteRestore}
      />
    </div>
  );
}
