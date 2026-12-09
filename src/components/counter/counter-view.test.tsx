import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultSettings } from "@/lib/db/defaults";
import { dhikrService } from "@/lib/services/dhikr.service";
import { useCounterStore } from "@/stores/counter.store";
import { useSettingsStore } from "@/stores/settings.store";
import { CounterView } from "./counter-view";

describe("CounterView component", () => {
  const istighfar = dhikrService.getDhikrById("istighfar")!;

  beforeEach(() => {
    useSettingsStore.setState({
      settings: { ...createDefaultSettings(), vibrationEnabled: false, soundEnabled: false },
      hydrated: true,
      loading: false,
      error: null,
      hydrate: vi.fn().mockResolvedValue(undefined),
      updateSettings: vi.fn().mockResolvedValue(undefined),
    });

    useCounterStore.setState({
      session: {
        id: "ses_ui_1",
        dhikrId: istighfar.id,
        date: "2026-12-09",
        count: 0,
        target: 2,
        targetKind: "personal",
        status: "active",
        startedAt: "2026-12-09T06:00:00.000Z",
        updatedAt: "2026-12-09T06:00:00.000Z",
      },
      todayCount: 0,
      loading: false,
      error: null,
      pendingMutations: 0,
      justReachedTarget: false,
      loadSession: vi.fn().mockResolvedValue(undefined),
      increment: vi.fn().mockImplementation(async () => {
        const s = useCounterStore.getState().session!;
        const nextCount = s.count + 1;
        const justReachedTarget = s.count < s.target && nextCount >= s.target;
        useCounterStore.setState({
          session: { ...s, count: nextCount },
          todayCount: useCounterStore.getState().todayCount + 1,
          justReachedTarget,
        });
        return { justReachedTarget };
      }),
      undo: vi.fn().mockImplementation(async () => {
        const s = useCounterStore.getState().session!;
        useCounterStore.setState({
          session: { ...s, count: Math.max(0, s.count - 1) },
        });
      }),
      reset: vi.fn().mockImplementation(async () => {
        const s = useCounterStore.getState().session!;
        useCounterStore.setState({
          session: { ...s, count: 0 },
          justReachedTarget: false,
        });
      }),
      updateTarget: vi.fn().mockResolvedValue(undefined),
    });
  });

  it("increments, shows non-blocking target completion, allows continuing, undoes, and resets with confirmation", async () => {
    render(<CounterView dhikr={istighfar} />);

    expect(screen.getByText("أَسْتَغْفِرُ اللَّهَ")).toBeInTheDocument();
    expect(screen.getByText(/Aku memohon ampun kepada Allah\./i)).toBeInTheDocument();
    expect(screen.getByTestId("counter-value")).toHaveTextContent("0");
    expect(screen.getByText(/Target pribadi: 2 kali/i)).toBeInTheDocument();

    const tapBtn = screen.getByRole("button", { name: "Tambah hitungan dzikir" });
    fireEvent.click(tapBtn);
    expect(screen.getByTestId("counter-value")).toHaveTextContent("1");

    // Reach target 2
    fireEvent.click(tapBtn);
    expect(screen.getByTestId("counter-value")).toHaveTextContent("2");
    expect(screen.getByRole("status")).toHaveTextContent(/Target tercapai/i);

    // Continue past target -> 3
    fireEvent.click(tapBtn);
    expect(screen.getByTestId("counter-value")).toHaveTextContent("3");

    // Undo requires confirmation -> 2
    fireEvent.click(screen.getByRole("button", { name: /Kurangi satu hitungan/i }));
    expect(screen.getByText("Kurangi satu hitungan?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ya, Kurangi" }));
    await waitFor(() => {
      expect(screen.getByTestId("counter-value")).toHaveTextContent("2");
    });

    // Reset requires confirmation
    fireEvent.click(screen.getByRole("button", { name: "Reset hitungan sesi" }));
    expect(screen.getByText("Reset hitungan sesi?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ya, Reset" }));
    await waitFor(() => {
      expect(screen.getByTestId("counter-value")).toHaveTextContent("0");
    });
  });

  it("omits translation on the counter screen for long dhikr like Ayat Kursi", () => {
    const ayatKursi = dhikrService.getDhikrById("ayat-kursi")!;
    render(<CounterView dhikr={ayatKursi} />);

    expect(screen.queryByText(/Kursi-Nya meliputi langit dan bumi/i)).not.toBeInTheDocument();
  });
});
