"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  ChevronRight,
  HardDriveDownload,
  Info,
  Minus,
  Palette,
  Plus,
  ShieldCheck,
  Target,
  Trash2,
  Vibrate,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { appConfig } from "@/lib/config/env";
import { DEFAULT_DAILY_TARGET } from "@/lib/db/defaults";
import { goalService } from "@/lib/services/goal.service";
import { cn } from "@/lib/utils";
import { generateId } from "@/lib/utils/date";
import { useSettingsStore } from "@/stores/settings.store";
import type { ReminderConfig, ThemePreference } from "@/types/database";

const GOAL_PRESETS = [100, 300, 500, 1000] as const;

const THEME_OPTIONS: readonly { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
  { value: "system", label: "Sistem" },
];

export function SettingsView() {
  const settings = useSettingsStore((s) => s.settings);
  const hydrate = useSettingsStore((s) => s.hydrate);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const [dailyTarget, setDailyTarget] = React.useState<number>(DEFAULT_DAILY_TARGET);
  const [targetDraft, setTargetDraft] = React.useState<number>(DEFAULT_DAILY_TARGET);
  const [goalDialogOpen, setGoalDialogOpen] = React.useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = React.useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  const [newReminderLabel, setNewReminderLabel] = React.useState("");
  const [newReminderTime, setNewReminderTime] = React.useState("06:00");
  const [addingReminder, setAddingReminder] = React.useState(false);

  React.useEffect(() => {
    void hydrate();
    void goalService
      .getDailyGoal()
      .then((g) => {
        setDailyTarget(g.targetCount);
        setTargetDraft(g.targetCount);
      })
      .catch(() => {
        // Gunakan default jika belum tersedia
      });
  }, [hydrate]);

  const showNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleSaveDailyTarget = async () => {
    const safeTarget = Math.min(100000, Math.max(1, Math.floor(targetDraft)));
    const updated = await goalService.updateDailyTarget(safeTarget);
    setDailyTarget(updated.targetCount);
    setTargetDraft(updated.targetCount);
    setGoalDialogOpen(false);
    showNotice(`Target harian pribadi diperbarui menjadi ${updated.targetCount} kali.`);
  };

  const handleToggleMasterReminders = async () => {
    const nextEnabled = !settings.remindersEnabled;
    if (
      nextEnabled &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // Tetap simpan preferensi lokal walaupun izin notifikasi ditolak/tidak didukung
      }
    }
    await updateSettings({ remindersEnabled: nextEnabled });
  };

  const handleToggleReminderItem = async (id: string) => {
    const nextReminders = settings.reminders.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    await updateSettings({ reminders: nextReminders });
  };

  const handleReminderTimeChange = async (id: string, time: string) => {
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) return;
    const nextReminders = settings.reminders.map((r) => (r.id === id ? { ...r, time } : r));
    await updateSettings({ reminders: nextReminders });
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = newReminderLabel.trim();
    if (!label) return;
    const item: ReminderConfig = {
      id: generateId("rem"),
      label,
      time: newReminderTime,
      enabled: true,
    };
    await updateSettings({
      remindersEnabled: true,
      reminders: [...settings.reminders, item],
    });
    setNewReminderLabel("");
    setAddingReminder(false);
  };

  const handleDeleteReminder = async (id: string) => {
    const nextReminders = settings.reminders.filter((r) => r.id !== id);
    await updateSettings({ reminders: nextReminders });
  };

  const activeRemindersCount = settings.remindersEnabled
    ? settings.reminders.filter((r) => r.enabled).length
    : 0;

  return (
    <div className="space-y-4 px-4 py-4">
      {savedNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-secondary text-primary rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          {savedNotice}
        </div>
      ) : null}

      {/* Main Settings Group (Screen 10 ui-app.png) */}
      <Card className="divide-border/80 divide-y overflow-hidden">
        {/* Target Harian */}
        <button
          type="button"
          onClick={() => {
            setTargetDraft(dailyTarget);
            setGoalDialogOpen(true);
          }}
          className="hover:bg-secondary/40 flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Target className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Target Harian</p>
              <p className="text-muted-foreground text-xs">Target pribadi harian (opsional)</p>
            </div>
          </div>
          <div className="text-primary flex items-center gap-1.5 text-sm font-semibold tabular-nums">
            <span data-testid="settings-daily-target">{dailyTarget} kali</span>
            <ChevronRight className="text-muted-foreground h-4 w-4" aria-hidden="true" />
          </div>
        </button>

        {/* Getaran */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Vibrate className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Getaran</p>
              <p className="text-muted-foreground text-xs">Umpan balik getar saat menghitung</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Aktifkan getaran"
            aria-checked={settings.vibrationEnabled}
            onClick={() => void updateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
            className={cn(
              "focus-visible:ring-ring relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none",
              settings.vibrationEnabled ? "bg-primary" : "bg-muted"
            )}
          >
            <span
              className={cn(
                "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform",
                settings.vibrationEnabled ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
        </div>

        {/* Suara */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Suara</p>
              <p className="text-muted-foreground text-xs">Nada ketukan lembut saat berdzikir</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Aktifkan suara"
            aria-checked={settings.soundEnabled}
            onClick={() => void updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={cn(
              "focus-visible:ring-ring relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none",
              settings.soundEnabled ? "bg-primary" : "bg-muted"
            )}
          >
            <span
              className={cn(
                "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform",
                settings.soundEnabled ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
        </div>

        {/* Tema */}
        <div className="space-y-2.5 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Palette className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Tema</p>
              <p className="text-muted-foreground text-xs">Pilih tampilan yang paling nyaman</p>
            </div>
          </div>
          <div
            role="radiogroup"
            aria-label="Pilihan tema"
            className="bg-muted grid grid-cols-3 gap-1.5 rounded-full p-1"
          >
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={settings.theme === opt.value}
                onClick={() => void updateSettings({ theme: opt.value })}
                className={cn(
                  "rounded-full py-1.5 text-xs font-semibold transition-colors",
                  settings.theme === opt.value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pengingat */}
        <button
          type="button"
          onClick={() => setReminderDialogOpen(true)}
          className="hover:bg-secondary/40 flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Pengingat</p>
              <p className="text-muted-foreground text-xs">Pengingat waktu dzikir (opsional)</p>
            </div>
          </div>
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold">
            <span>{activeRemindersCount > 0 ? `${activeRemindersCount} aktif` : "Nonaktif"}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </div>
        </button>
      </Card>

      {/* Data & Info Group */}
      <Card className="divide-border/80 divide-y overflow-hidden">
        <Link
          href="/settings/backup"
          className="hover:bg-secondary/40 flex w-full items-center justify-between gap-3 px-4 py-3.5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <HardDriveDownload className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Backup &amp; Restore</p>
              <p className="text-muted-foreground text-xs">
                Ekspor atau pulihkan data lokal (JSON)
              </p>
            </div>
          </div>
          <ChevronRight className="text-muted-foreground h-4 w-4" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={() => setAboutDialogOpen(true)}
          className="hover:bg-secondary/40 flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Info className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-foreground text-sm font-semibold">Tentang &amp; Privasi</p>
              <p className="text-muted-foreground text-xs">
                Versi {appConfig.version} · Data tersimpan lokal
              </p>
            </div>
          </div>
          <ChevronRight className="text-muted-foreground h-4 w-4" aria-hidden="true" />
        </button>
      </Card>

      {/* Dialog: Target Harian (Screen 07 ui-app.png) */}
      <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Target Harian</DialogTitle>
            <DialogDescription>
              Tentukan target dzikir harian sesuai kemampuan Anda. Target pribadi bukan ketentuan
              agama dan tidak ada penalti jika belum tercapai.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="border-border bg-background flex items-center justify-between gap-3 rounded-2xl border p-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Kurangi target harian"
                onClick={() => setTargetDraft((v) => Math.max(10, v - 10))}
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </Button>

              <div className="flex items-baseline gap-1.5">
                <input
                  type="number"
                  aria-label="Jumlah target harian"
                  min={1}
                  max={100000}
                  value={targetDraft}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) setTargetDraft(parsed);
                  }}
                  className="text-foreground w-24 bg-transparent text-center text-2xl font-bold tabular-nums focus:outline-none"
                />
                <span className="text-muted-foreground text-sm font-medium">kali</span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Tambah target harian"
                onClick={() => setTargetDraft((v) => Math.min(100000, v + 10))}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {GOAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetDraft(preset)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    targetDraft === preset
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-secondary"
                  )}
                >
                  {preset} kali
                </button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setGoalDialogOpen(false)}>
              Batal
            </Button>
            <Button type="button" onClick={() => void handleSaveDailyTarget()}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Pengingat (Screen 08 ui-app.png) */}
      <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pengingat Dzikir</DialogTitle>
            <DialogDescription>
              Atur jadwal pengingat sesuai kenyamanan Anda. Pengingat bersifat opsional dan disimpan
              secara lokal di perangkat.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {/* Master toggle */}
            <div className="bg-secondary/70 flex items-center justify-between rounded-xl px-3.5 py-3">
              <span className="text-foreground text-sm font-bold">Aktifkan Pengingat</span>
              <button
                type="button"
                role="switch"
                aria-label="Aktifkan semua pengingat"
                aria-checked={settings.remindersEnabled}
                onClick={() => void handleToggleMasterReminders()}
                className={cn(
                  "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors",
                  settings.remindersEnabled ? "bg-primary" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform",
                    settings.remindersEnabled ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </div>

            {/* Reminder items */}
            <div className="space-y-2">
              {settings.reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="border-border flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground truncate text-sm font-semibold">{rem.label}</p>
                    <input
                      type="time"
                      aria-label={`Waktu pengingat ${rem.label}`}
                      value={rem.time}
                      onChange={(e) => void handleReminderTimeChange(rem.id, e.target.value)}
                      className="text-muted-foreground mt-0.5 rounded-md bg-transparent text-xs font-medium focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!rem.id.startsWith("reminder-") ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteReminder(rem.id)}
                        aria-label={`Hapus pengingat ${rem.label}`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive flex h-8 w-8 items-center justify-center rounded-full"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      role="switch"
                      aria-label={`Aktifkan pengingat ${rem.label}`}
                      aria-checked={rem.enabled}
                      onClick={() => void handleToggleReminderItem(rem.id)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                        rem.enabled && settings.remindersEnabled ? "bg-primary" : "bg-muted"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform",
                          rem.enabled ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {addingReminder ? (
              <form
                onSubmit={(e) => void handleAddReminder(e)}
                className="border-border bg-background space-y-2.5 rounded-xl border p-3"
              >
                <input
                  type="text"
                  value={newReminderLabel}
                  onChange={(e) => setNewReminderLabel(e.target.value)}
                  placeholder="Nama pengingat (mis. Sebelum Tidur)"
                  required
                  maxLength={80}
                  className="border-input bg-card text-foreground h-9 w-full rounded-lg border px-3 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={newReminderTime}
                    onChange={(e) => setNewReminderTime(e.target.value)}
                    className="border-input bg-card text-foreground h-9 rounded-lg border px-2.5 text-xs"
                  />
                  <Button type="submit" size="sm" className="flex-1">
                    Simpan Pengingat
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setAddingReminder(false)}
                  >
                    Batal
                  </Button>
                </div>
              </form>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setAddingReminder(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah Pengingat
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Tentang Aplikasi & Kebijakan Privasi */}
      <Dialog open={aboutDialogOpen} onOpenChange={setAboutDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="text-primary h-5 w-5" aria-hidden="true" />
              Tentang {appConfig.name} &amp; Privasi
            </DialogTitle>
            <DialogDescription>
              Versi {appConfig.version} — Local-First, Offline-First PWA
            </DialogDescription>
          </DialogHeader>

          <div className="text-muted-foreground space-y-3 text-xs leading-relaxed">
            <p>
              <strong className="text-foreground">Dzikir</strong> dirancang untuk membantu membangun
              kebiasaan berdzikir dengan memahami bacaan, arti, keutamaan, serta dalil yang dapat
              diverifikasi.
            </p>
            <div className="bg-secondary/70 text-foreground/90 rounded-xl p-3">
              <p className="text-primary font-semibold">Komitmen Privasi</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>Tidak memerlukan akun atau login.</li>
                <li>
                  Seluruh catatan ibadah dan preferensi tersimpan lokal di IndexedDB perangkat Anda.
                </li>
                <li>Tidak ada pengiriman data aktivitas dzikir ke server eksternal.</li>
                <li>
                  Anda memiliki kendali penuh untuk mengekspor dan memulihkan data melalui JSON.
                </li>
              </ul>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" onClick={() => setAboutDialogOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
