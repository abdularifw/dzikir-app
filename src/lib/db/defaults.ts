import {
  DAILY_GOAL_ID,
  USER_SETTINGS_ID,
  type GoalRecord,
  type SettingsRecord,
} from "@/types/database";

export const DEFAULT_DAILY_TARGET = 300;

export function createDefaultSettings(now: string = new Date().toISOString()): SettingsRecord {
  return {
    id: USER_SETTINGS_ID,
    vibrationEnabled: true,
    soundEnabled: true,
    theme: "light",
    remindersEnabled: false,
    reminders: [
      {
        id: "reminder-morning",
        label: "Dzikir Pagi",
        time: "05:30",
        enabled: true,
        categoryId: "dzikir-pagi",
      },
      {
        id: "reminder-evening",
        label: "Dzikir Petang",
        time: "17:30",
        enabled: true,
        categoryId: "dzikir-petang",
      },
      {
        id: "reminder-daily",
        label: "Dzikir Harian",
        time: "20:00",
        enabled: false,
        categoryId: "dzikir-harian",
      },
    ],
    favoriteDhikrIds: [],
    updatedAt: now,
  };
}

export function createDefaultDailyGoal(now: string = new Date().toISOString()): GoalRecord {
  return {
    id: DAILY_GOAL_ID,
    type: "daily",
    targetCount: DEFAULT_DAILY_TARGET,
    isPersonalTarget: true,
    createdAt: now,
    updatedAt: now,
  };
}
