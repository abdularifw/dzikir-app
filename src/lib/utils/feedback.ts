/**
 * Haptic & Web Audio feedback opsional untuk Counter Dzikir.
 * Aman dijalankan di browser tanpa audio eksternal (100% offline).
 */

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioContext) {
    audioContext = new Ctx();
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

export function triggerHaptic(kind: "tap" | "complete" = "tap"): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    if (kind === "complete") {
      navigator.vibrate([25, 45, 30]);
    } else {
      navigator.vibrate(12);
    }
  } catch {
    // Abaikan jika browser menolak vibrasi
  }
}

export function playCounterTone(kind: "tap" | "complete" = "tap"): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    if (kind === "complete") {
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(523.25, now); // C5
      oscillator.frequency.exponentialRampToValueAtTime(659.25, now + 0.14); // E5
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      oscillator.start(now);
      oscillator.stop(now + 0.29);
    } else {
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      oscillator.start(now);
      oscillator.stop(now + 0.06);
    }
  } catch {
    // Abaikan jika audio diblokir kebijakan autoplay
  }
}
