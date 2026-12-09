"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Pointer,
  RotateCcw,
  Settings2,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { calculateTargetProgress } from "@/lib/services/counter.service";
import { cn } from "@/lib/utils";
import { playCounterTone, triggerHaptic } from "@/lib/utils/feedback";
import { useCounterStore } from "@/stores/counter.store";
import { useSettingsStore } from "@/stores/settings.store";
import type { Dhikr } from "@/types/dhikr";

export interface CounterViewProps {
  dhikr: Dhikr;
}

const RING_RADIUS = 88;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const PERSONAL_PRESETS = [33, 50, 100, 300] as const;
const SHORT_DHIKR_MAX_ARABIC_LENGTH = 80;
const SHORT_DHIKR_MAX_TRANSLATION_LENGTH = 120;

export function isShortDhikr(dhikr: Dhikr): boolean {
  return (
    dhikr.arabic.length <= SHORT_DHIKR_MAX_ARABIC_LENGTH &&
    dhikr.translation.length <= SHORT_DHIKR_MAX_TRANSLATION_LENGTH
  );
}

export function CounterView({ dhikr }: CounterViewProps) {
  const [undoDialogOpen, setUndoDialogOpen] = React.useState(false);
  const [resetDialogOpen, setResetDialogOpen] = React.useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = React.useState(false);
  const [customTargetInput, setCustomTargetInput] = React.useState(
    String(dhikr.sunnahRepetition?.count ?? dhikr.defaultPersonalTarget)
  );

  const session = useCounterStore((s) => s.session);
  const todayCount = useCounterStore((s) => s.todayCount);
  const loading = useCounterStore((s) => s.loading);
  const error = useCounterStore((s) => s.error);
  const pendingMutations = useCounterStore((s) => s.pendingMutations);
  const loadSession = useCounterStore((s) => s.loadSession);
  const increment = useCounterStore((s) => s.increment);
  const undo = useCounterStore((s) => s.undo);
  const reset = useCounterStore((s) => s.reset);
  const updateTarget = useCounterStore((s) => s.updateTarget);

  const settings = useSettingsStore((s) => s.settings);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  React.useEffect(() => {
    void hydrateSettings();
    void loadSession(dhikr);
  }, [dhikr, hydrateSettings, loadSession]);

  React.useEffect(() => {
    if (session) {
      setCustomTargetInput(String(session.target));
    }
  }, [session]);

  const handleTap = async () => {
    const { justReachedTarget } = await increment();
    const feedbackKind = justReachedTarget ? "complete" : "tap";
    if (settings.vibrationEnabled) {
      triggerHaptic(feedbackKind);
    }
    if (settings.soundEnabled) {
      playCounterTone(feedbackKind);
    }
  };

  const handleSaveCustomTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(customTargetInput, 10);
    if (Number.isNaN(parsed) || parsed < 1) return;
    await updateTarget(Math.min(100000, parsed), "personal");
    setSettingsDialogOpen(false);
  };

  if (loading && !session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-[#0d3322] via-[#134630] to-[#0a261a] text-white">
        <LoadingState
          label="Menyiapkan sesi dzikir..."
          className="[&_p]:text-white/80 [&_svg]:text-emerald-300"
        />
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-[#0d3322] via-[#134630] to-[#0a261a] px-4">
        <ErrorState
          title="Sesi tidak dapat dimuat"
          description={error}
          onRetry={() => void loadSession(dhikr)}
        />
      </div>
    );
  }

  const currentCount = session?.count ?? 0;
  const currentTarget =
    session?.target ?? dhikr.sunnahRepetition?.count ?? dhikr.defaultPersonalTarget;
  const targetKind = session?.targetKind ?? (dhikr.sunnahRepetition ? "sunnah" : "personal");
  const progress = calculateTargetProgress(currentCount, currentTarget);
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress.percentage / 100);

  return (
    <div className="pt-safe pb-safe flex min-h-dvh flex-col justify-between bg-gradient-to-b from-[#0d3322] via-[#144b33] to-[#0a261a] text-white select-none">
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-lg items-center justify-between px-4 pt-3 pb-2">
        <Link
          href={`/dhikr/${dhikr.id}`}
          aria-label="Kembali ke detail dzikir"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>

        <div className="min-w-0 px-2 text-center">
          <h1 className="truncate text-base font-bold tracking-tight text-white">{dhikr.name}</h1>
          <p className="text-[11px] text-emerald-200/80">Hari ini: {todayCount} kali</p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void updateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-label={settings.soundEnabled ? "Matikan suara ketukan" : "Aktifkan suara ketukan"}
            aria-pressed={settings.soundEnabled}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
          >
            {settings.soundEnabled ? (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5 text-white/50" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsDialogOpen(true)}
            aria-label="Pengaturan counter dan target"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
          >
            <Settings2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Center Content: Reading + Circular Progress Ring */}
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-6 px-5 py-4 text-center">
        <div className="space-y-1.5">
          <p className="font-arabic line-clamp-3 text-3xl text-white sm:text-4xl">{dhikr.arabic}</p>
          <p className="line-clamp-2 text-sm font-medium text-emerald-100/90 sm:text-base">
            {dhikr.transliteration}
          </p>
          {isShortDhikr(dhikr) ? (
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-emerald-100/75 sm:text-sm">
              &ldquo;{dhikr.translation}&rdquo;
            </p>
          ) : null}
        </div>

        {/* Circular Progress Ring */}
        <div
          className="relative flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56"
          role="progressbar"
          aria-label="Progress sesi dzikir"
          aria-valuemin={0}
          aria-valuemax={currentTarget}
          aria-valuenow={Math.min(currentCount, currentTarget)}
        >
          <svg
            className="h-full w-full -rotate-90 drop-shadow-[0_0_24px_rgba(124,196,150,0.2)]"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r={RING_RADIUS}
              fill="rgba(10, 38, 26, 0.5)"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r={RING_RADIUS}
              fill="none"
              stroke={progress.isTargetReached ? "#e0b65c" : "#7cc496"}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset,stroke] duration-200 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              data-testid="counter-value"
              data-syncing={pendingMutations > 0 ? "true" : "false"}
              className="text-5xl font-bold tracking-tight text-white tabular-nums sm:text-6xl"
            >
              {currentCount}
            </span>
            <span className="mt-1 text-base font-medium text-emerald-100/75 tabular-nums">
              / {currentTarget}
            </span>
          </div>
        </div>

        {/* Non-blocking completion feedback */}
        <div className="min-h-8">
          {progress.isTargetReached ? (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-300/30"
            >
              <CheckCircle2 className="text-gold h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Target tercapai — Anda tetap bebas melanjutkan dzikir</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Controls: Undo | Big Tap Button | Reset */}
      <footer className="mx-auto w-full max-w-lg space-y-5 px-6 pb-6">
        <div className="flex items-center justify-center gap-6 sm:gap-8">
          {/* Undo Button */}
          <button
            type="button"
            onClick={() => setUndoDialogOpen(true)}
            disabled={currentCount <= 0}
            aria-label="Kurangi satu hitungan (Undo)"
            className="text-primary-deep flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 shadow-md transition-transform hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-6 w-6" aria-hidden="true" />
          </button>

          {/* Primary Thumb-Friendly Tap Button */}
          <button
            type="button"
            onClick={() => void handleTap()}
            aria-label="Tambah hitungan dzikir"
            className={cn(
              "flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/80 bg-gradient-to-b from-[#6ab487] to-[#2e7d53] text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-transform focus-visible:ring-4 focus-visible:ring-emerald-300/60 focus-visible:outline-none active:scale-95 sm:h-28 sm:w-28"
            )}
          >
            <Pointer className="h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          </button>

          {/* Reset Button */}
          <button
            type="button"
            onClick={() => setResetDialogOpen(true)}
            disabled={currentCount <= 0}
            aria-label="Reset hitungan sesi"
            className="text-primary-deep flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 shadow-md transition-transform hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* Target Attribution Label */}
        <p className="text-center text-xs font-medium text-emerald-100/80">
          {targetKind === "sunnah"
            ? `Tuntunan Sunnah: ${currentTarget} kali`
            : `Target pribadi: ${currentTarget} kali (opsional)`}
        </p>
      </footer>

      {/* Undo Confirmation Dialog */}
      <ConfirmDialog
        open={undoDialogOpen}
        onOpenChange={setUndoDialogOpen}
        title="Kurangi satu hitungan?"
        description={`Hitungan sesi saat ini akan dikurangi dari ${currentCount} menjadi ${Math.max(0, currentCount - 1)}.`}
        confirmLabel="Ya, Kurangi"
        cancelLabel="Batal"
        onConfirm={async () => {
          await undo();
        }}
      />

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        title="Reset hitungan sesi?"
        description="Hitungan pada layar counter akan diatur ulang ke 0. Riwayat aktivitas harian Anda tetap tersimpan dengan aman."
        confirmLabel="Ya, Reset"
        cancelLabel="Batal"
        variant="destructive"
        onConfirm={async () => {
          await reset();
        }}
      />

      {/* Counter Quick Settings Dialog (Vibration, Sound, Target) */}
      <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pengaturan Counter</DialogTitle>
            <DialogDescription>
              Atur preferensi umpan balik dan target sesi untuk {dhikr.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Vibration & Sound toggles */}
            <div className="space-y-2">
              <button
                type="button"
                role="switch"
                aria-checked={settings.vibrationEnabled}
                onClick={() =>
                  void updateSettings({ vibrationEnabled: !settings.vibrationEnabled })
                }
                className="border-border flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium"
              >
                <span className="flex items-center gap-2.5">
                  <Vibrate className="text-primary h-4 w-4" aria-hidden="true" />
                  Getaran (Haptic)
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    settings.vibrationEnabled
                      ? "bg-secondary text-primary"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {settings.vibrationEnabled ? "Aktif" : "Nonaktif"}
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                onClick={() => void updateSettings({ soundEnabled: !settings.soundEnabled })}
                className="border-border flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium"
              >
                <span className="flex items-center gap-2.5">
                  <Volume2 className="text-primary h-4 w-4" aria-hidden="true" />
                  Suara Ketukan
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    settings.soundEnabled
                      ? "bg-secondary text-primary"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {settings.soundEnabled ? "Aktif" : "Nonaktif"}
                </span>
              </button>
            </div>

            {/* Sunnah preset option if available */}
            {dhikr.sunnahRepetition ? (
              <div className="bg-secondary/70 rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-primary text-xs font-bold">
                      Tuntunan Sunnah ({dhikr.sunnahRepetition.count} kali)
                    </p>
                    <p className="text-muted-foreground text-[11px]">
                      {dhikr.sunnahRepetition.referenceCitation}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={targetKind === "sunnah" ? "default" : "outline"}
                    onClick={() => {
                      void updateTarget(dhikr.sunnahRepetition!.count, "sunnah");
                      setSettingsDialogOpen(false);
                    }}
                  >
                    Gunakan
                  </Button>
                </div>
              </div>
            ) : null}

            {/* Personal Target Form */}
            <form onSubmit={(e) => void handleSaveCustomTarget(e)} className="space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="personal-target-input"
                  className="text-foreground text-xs font-semibold"
                >
                  Target Pribadi (Opsional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PERSONAL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomTargetInput(String(preset))}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                        customTargetInput === String(preset)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:bg-secondary"
                      )}
                    >
                      {preset}x
                    </button>
                  ))}
                </div>
                <input
                  id="personal-target-input"
                  type="number"
                  min={1}
                  max={100000}
                  value={customTargetInput}
                  onChange={(e) => setCustomTargetInput(e.target.value)}
                  className="border-input bg-background focus:border-primary focus:ring-ring/25 mt-1 h-10 w-full rounded-xl border px-3 text-sm font-semibold tabular-nums focus:ring-2 focus:outline-none"
                />
                <p className="text-muted-foreground text-[11px]">
                  Target pribadi hanyalah alat bantu konsistensi, bukan ketentuan agama.
                </p>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSettingsDialogOpen(false)}
                >
                  Tutup
                </Button>
                <Button type="submit">Simpan Target Pribadi</Button>
              </DialogFooter>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
