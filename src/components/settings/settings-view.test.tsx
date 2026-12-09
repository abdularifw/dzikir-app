import "fake-indexeddb/auto";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultSettings } from "@/lib/db/defaults";
import { useSettingsStore } from "@/stores/settings.store";
import { SettingsView } from "./settings-view";

describe("SettingsView component", () => {
  const updateSettingsMock = vi.fn();

  beforeEach(() => {
    updateSettingsMock.mockReset();
    updateSettingsMock.mockImplementation(async (patch) => {
      const current = useSettingsStore.getState().settings;
      useSettingsStore.setState({
        settings: { ...current, ...patch },
      });
    });

    useSettingsStore.setState({
      settings: createDefaultSettings(),
      hydrated: true,
      loading: false,
      error: null,
      hydrate: vi.fn().mockResolvedValue(undefined),
      updateSettings: updateSettingsMock,
    });
  });

  it("toggles vibration, sound, and theme preferences", () => {
    render(<SettingsView />);

    fireEvent.click(screen.getByRole("switch", { name: "Aktifkan getaran" }));
    expect(updateSettingsMock).toHaveBeenCalledWith({ vibrationEnabled: false });

    fireEvent.click(screen.getByRole("switch", { name: "Aktifkan suara" }));
    expect(updateSettingsMock).toHaveBeenCalledWith({ soundEnabled: false });

    fireEvent.click(screen.getByRole("radio", { name: "Gelap" }));
    expect(updateSettingsMock).toHaveBeenCalledWith({ theme: "dark" });
  });

  it("opens Target Harian dialog with non-judgmental disclaimer and Pengingat dialog", () => {
    render(<SettingsView />);

    fireEvent.click(screen.getByText("Target Harian"));
    expect(
      screen.getByText(/Target pribadi bukan ketentuan agama dan tidak ada penalti/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));

    fireEvent.click(screen.getByText("Pengingat"));
    expect(screen.getByText("Pengingat Dzikir")).toBeInTheDocument();
    expect(screen.getByText("Dzikir Pagi")).toBeInTheDocument();
  });

  it("opens Tentang & Privasi dialog showing local-first privacy commitment", () => {
    render(<SettingsView />);

    fireEvent.click(screen.getByText(/Tentang & Privasi/i));
    expect(screen.getByText("Komitmen Privasi")).toBeInTheDocument();
    expect(screen.getByText(/Tidak memerlukan akun atau login/i)).toBeInTheDocument();
  });
});
