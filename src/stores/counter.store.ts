"use client";

import { create } from "zustand";
import { counterService } from "@/lib/services/counter.service";
import type { SessionRecord, TargetKind } from "@/types/database";
import type { Dhikr } from "@/types/dhikr";

export interface CounterStoreState {
  session: SessionRecord | null;
  todayCount: number;
  loading: boolean;
  error: string | null;
  pendingMutations: number;
  justReachedTarget: boolean;
  loadSession: (dhikr: Dhikr) => Promise<void>;
  increment: () => Promise<{ justReachedTarget: boolean }>;
  undo: () => Promise<void>;
  reset: () => Promise<void>;
  updateTarget: (target: number, targetKind: TargetKind) => Promise<void>;
  clearCompletionNotice: () => void;
}

export const useCounterStore = create<CounterStoreState>((set, get) => ({
  session: null,
  todayCount: 0,
  loading: false,
  error: null,
  pendingMutations: 0,
  justReachedTarget: false,

  loadSession: async (dhikr) => {
    set({ loading: true, error: null, justReachedTarget: false });
    try {
      const { session, todayActivity } = await counterService.loadOrCreateSession(dhikr);
      set({
        session,
        todayCount: todayActivity?.count ?? 0,
        loading: false,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : "Gagal memuat sesi counter",
      });
    }
  },

  increment: async () => {
    const current = get().session;
    if (!current) return { justReachedTarget: false };

    const optimisticCount = current.count + 1;
    const optimisticReached = current.count < current.target && optimisticCount >= current.target;

    set((state) => ({
      session: state.session
        ? {
            ...state.session,
            count: optimisticCount,
            updatedAt: new Date().toISOString(),
          }
        : null,
      todayCount: state.todayCount + 1,
      pendingMutations: state.pendingMutations + 1,
      justReachedTarget: optimisticReached ? true : state.justReachedTarget,
      error: null,
    }));

    try {
      const result = await counterService.increment(current.id);
      set((state) => {
        const remaining = Math.max(0, state.pendingMutations - 1);
        // Hanya sinkronkan state dari DB ketika antrean mutasi lokal sudah selesai
        // agar rapid tapping tidak mengalami flicker mundur.
        if (remaining === 0) {
          return {
            session: result.session,
            todayCount: result.activity?.count ?? state.todayCount,
            pendingMutations: 0,
          };
        }
        return { pendingMutations: remaining };
      });
      return { justReachedTarget: optimisticReached };
    } catch (err) {
      set((state) => ({
        pendingMutations: Math.max(0, state.pendingMutations - 1),
        error: err instanceof Error ? err.message : "Gagal menyimpan hitungan dzikir",
      }));
      return { justReachedTarget: false };
    }
  },

  undo: async () => {
    const current = get().session;
    if (!current || current.count <= 0) return;

    const optimisticCount = Math.max(0, current.count - 1);
    set((state) => ({
      session: state.session
        ? {
            ...state.session,
            count: optimisticCount,
            updatedAt: new Date().toISOString(),
          }
        : null,
      todayCount: Math.max(0, state.todayCount - 1),
      pendingMutations: state.pendingMutations + 1,
      justReachedTarget: optimisticCount < current.target ? false : state.justReachedTarget,
      error: null,
    }));

    try {
      const result = await counterService.undo(current.id);
      set((state) => {
        const remaining = Math.max(0, state.pendingMutations - 1);
        if (remaining === 0) {
          return {
            session: result.session,
            todayCount: result.activity?.count ?? state.todayCount,
            pendingMutations: 0,
          };
        }
        return { pendingMutations: remaining };
      });
    } catch (err) {
      set((state) => ({
        pendingMutations: Math.max(0, state.pendingMutations - 1),
        error: err instanceof Error ? err.message : "Gagal membatalkan hitungan terakhir",
      }));
    }
  },

  reset: async () => {
    const current = get().session;
    if (!current) return;

    try {
      const freshSession = await counterService.reset(current.id);
      set({
        session: freshSession,
        justReachedTarget: false,
        pendingMutations: 0,
        error: null,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Gagal mereset counter",
      });
    }
  },

  updateTarget: async (target, targetKind) => {
    const current = get().session;
    if (!current) return;

    try {
      const updated = await counterService.updateTarget(current.id, target, targetKind);
      set({
        session: updated,
        justReachedTarget: updated.count >= updated.target,
        error: null,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Gagal memperbarui target",
      });
    }
  },

  clearCompletionNotice: () => set({ justReachedTarget: false }),
}));
