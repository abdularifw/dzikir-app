"use client";

import { create } from "zustand";
import { createDefaultSettings } from "@/lib/db/defaults";
import type { SettingsPatch } from "@/lib/repositories";
import { settingsService } from "@/lib/services/settings.service";
import type { SettingsRecord } from "@/types/database";

export interface SettingsStoreState {
  settings: SettingsRecord;
  hydrated: boolean;
  loading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  updateSettings: (patch: SettingsPatch) => Promise<void>;
  toggleFavorite: (dhikrId: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  settings: createDefaultSettings(),
  hydrated: false,
  loading: false,
  error: null,

  hydrate: async () => {
    if (get().hydrated || get().loading) return;
    set({ loading: true, error: null });
    try {
      const settings = await settingsService.getSettings();
      set({ settings, hydrated: true, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : "Gagal memuat pengaturan",
      });
    }
  },

  updateSettings: async (patch) => {
    const previous = get().settings;
    set({
      settings: {
        ...previous,
        ...patch,
        updatedAt: new Date().toISOString(),
      },
      error: null,
    });

    try {
      const updated = await settingsService.updateSettings(patch);
      set({ settings: updated, hydrated: true });
    } catch (err) {
      set({
        settings: previous,
        error: err instanceof Error ? err.message : "Gagal menyimpan pengaturan",
      });
    }
  },

  toggleFavorite: async (dhikrId) => {
    const previous = get().settings;
    const isFav = previous.favoriteDhikrIds.includes(dhikrId);
    const optimisticFavorites = isFav
      ? previous.favoriteDhikrIds.filter((id) => id !== dhikrId)
      : [...previous.favoriteDhikrIds, dhikrId];

    set({
      settings: {
        ...previous,
        favoriteDhikrIds: optimisticFavorites,
        updatedAt: new Date().toISOString(),
      },
      error: null,
    });

    try {
      const updated = await settingsService.toggleFavorite(dhikrId);
      set({ settings: updated, hydrated: true });
    } catch (err) {
      set({
        settings: previous,
        error: err instanceof Error ? err.message : "Gagal memperbarui favorit",
      });
    }
  },
}));
