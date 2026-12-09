export type LocalDateString = string; // YYYY-MM-DD (device local date)

export interface ActivityRecord {
  id: string;
  dhikrId: string;
  date: LocalDateString;
  count: number;
  sessionCount: number;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export type SessionStatus = "active" | "completed" | "reset";

export type TargetKind = "sunnah" | "personal";

export interface SessionRecord {
  id: string;
  dhikrId: string;
  date: LocalDateString;
  count: number;
  target: number;
  targetKind: TargetKind;
  status: SessionStatus;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type ThemePreference = "light" | "dark" | "system";

export interface ReminderConfig {
  id: string;
  label: string;
  time: string; // HH:mm
  enabled: boolean;
  categoryId?: string;
}

export const USER_SETTINGS_ID = "user-settings" as const;

export interface SettingsRecord {
  id: typeof USER_SETTINGS_ID;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  theme: ThemePreference;
  remindersEnabled: boolean;
  reminders: ReminderConfig[];
  favoriteDhikrIds: string[];
  updatedAt: string;
}

export type GoalType = "daily" | "dhikr";

export const DAILY_GOAL_ID = "daily-goal" as const;

export interface GoalRecord {
  id: string;
  type: GoalType;
  dhikrId?: string;
  targetCount: number;
  isPersonalTarget: true;
  createdAt: string;
  updatedAt: string;
}

export const BACKUP_SCHEMA_VERSION = 1 as const;

export interface BackupData {
  settings: SettingsRecord | null;
  activities: ActivityRecord[];
  sessions: SessionRecord[];
  goals: GoalRecord[];
}

export interface BackupPayload {
  schemaVersion: number;
  appVersion: string;
  exportedAt: string;
  data: BackupData;
}
