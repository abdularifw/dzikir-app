import { getDatabase, initializeDatabase, type DzikirDatabase } from "@/lib/db";
import {
  ActivityRepository,
  GoalRepository,
  runDatabaseTransaction,
  SessionRepository,
} from "@/lib/repositories";
import { generateId, toLocalDateString } from "@/lib/utils/date";
import type {
  ActivityRecord,
  GoalRecord,
  LocalDateString,
  SessionRecord,
  TargetKind,
} from "@/types/database";
import type { Dhikr } from "@/types/dhikr";

export interface TargetProgress {
  count: number;
  target: number;
  percentage: number;
  isTargetReached: boolean;
}

export interface CounterMutationResult {
  session: SessionRecord;
  activity: ActivityRecord | null;
  justReachedTarget: boolean;
}

export interface DailyActivitySummary {
  date: LocalDateString;
  totalCount: number;
  uniqueDhikrCount: number;
  activities: ActivityRecord[];
}

export function calculateTargetProgress(count: number, target: number): TargetProgress {
  const safeCount = Math.max(0, Math.floor(count));
  const safeTarget = Math.max(1, Math.floor(target));
  const rawPct = Math.round((safeCount / safeTarget) * 100);
  return {
    count: safeCount,
    target: safeTarget,
    percentage: Math.min(100, Math.max(0, rawPct)),
    isTargetReached: safeCount >= safeTarget,
  };
}

export function resolveInitialTarget(
  dhikr: Dhikr,
  customGoal?: GoalRecord
): { target: number; targetKind: TargetKind } {
  if (customGoal && customGoal.targetCount >= 1) {
    return { target: customGoal.targetCount, targetKind: "personal" };
  }
  if (dhikr.sunnahRepetition && dhikr.sunnahRepetition.count >= 1) {
    return { target: dhikr.sunnahRepetition.count, targetKind: "sunnah" };
  }
  return { target: Math.max(1, dhikr.defaultPersonalTarget), targetKind: "personal" };
}

export class CounterService {
  private readonly db: DzikirDatabase;
  private readonly activityRepo: ActivityRepository;
  private readonly sessionRepo: SessionRepository;
  private readonly goalRepo: GoalRepository;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
    this.activityRepo = new ActivityRepository(database);
    this.sessionRepo = new SessionRepository(database);
    this.goalRepo = new GoalRepository(database);
  }

  /**
   * Menserialisasi seluruh operasi tulis counter agar rapid repeated clicks
   * diproses berurutan (FIFO) tanpa race condition pada IndexedDB.
   */
  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(task, task);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  /**
   * Memulihkan sesi aktif yang ada (session recovery) atau membuat sesi baru.
   */
  async loadOrCreateSession(
    dhikr: Dhikr,
    nowDate: Date = new Date()
  ): Promise<{ session: SessionRecord; todayActivity: ActivityRecord | undefined }> {
    await initializeDatabase(this.db);

    const today = toLocalDateString(nowDate);
    const active = await this.sessionRepo.getActiveByDhikrId(dhikr.id);
    const todayActivity = await this.activityRepo.getByDateAndDhikr(today, dhikr.id);

    if (active) {
      return { session: active, todayActivity };
    }

    const customGoal = await this.goalRepo.getDhikrGoal(dhikr.id);
    const { target, targetKind } = resolveInitialTarget(dhikr, customGoal);
    const isoNow = nowDate.toISOString();

    const created = await this.sessionRepo.create({
      id: generateId("ses"),
      dhikrId: dhikr.id,
      date: today,
      count: 0,
      target,
      targetKind,
      status: "active",
      startedAt: isoNow,
      updatedAt: isoNow,
    });

    return { session: created, todayActivity };
  }

  increment(sessionId: string, nowDate: Date = new Date()): Promise<CounterMutationResult> {
    return this.enqueue(async () => {
      await initializeDatabase(this.db);
      const today = toLocalDateString(nowDate);
      const isoNow = nowDate.toISOString();

      return runDatabaseTransaction(
        ["sessions", "activities"],
        async () => {
          const current = await this.sessionRepo.getById(sessionId);
          if (!current) {
            throw new Error(`Sesi counter tidak ditemukan: ${sessionId}`);
          }

          const nextCount = current.count + 1;
          const justReachedTarget = current.count < current.target && nextCount >= current.target;

          const updatedSession = await this.sessionRepo.upsert({
            ...current,
            count: nextCount,
            updatedAt: isoNow,
            completedAt: justReachedTarget && !current.completedAt ? isoNow : current.completedAt,
          });

          const activity = await this.activityRepo.adjustCount({
            dhikrId: current.dhikrId,
            date: today,
            delta: 1,
            incrementSession: current.count === 0,
            timestamp: isoNow,
          });

          return {
            session: updatedSession,
            activity,
            justReachedTarget,
          };
        },
        this.db
      );
    });
  }

  undo(sessionId: string, nowDate: Date = new Date()): Promise<CounterMutationResult> {
    return this.enqueue(async () => {
      await initializeDatabase(this.db);
      const today = toLocalDateString(nowDate);
      const isoNow = nowDate.toISOString();

      return runDatabaseTransaction(
        ["sessions", "activities"],
        async () => {
          const current = await this.sessionRepo.getById(sessionId);
          if (!current) {
            throw new Error(`Sesi counter tidak ditemukan: ${sessionId}`);
          }

          if (current.count <= 0) {
            const existingActivity = await this.activityRepo.getByDateAndDhikr(
              today,
              current.dhikrId
            );
            return {
              session: current,
              activity: existingActivity ?? null,
              justReachedTarget: false,
            };
          }

          const nextCount = Math.max(0, current.count - 1);
          const updatedSession = await this.sessionRepo.upsert({
            ...current,
            count: nextCount,
            updatedAt: isoNow,
            completedAt: nextCount < current.target ? undefined : current.completedAt,
          });

          const activity = await this.activityRepo.adjustCount({
            dhikrId: current.dhikrId,
            date: today,
            delta: -1,
            timestamp: isoNow,
          });

          return {
            session: updatedSession,
            activity,
            justReachedTarget: false,
          };
        },
        this.db
      );
    });
  }

  /**
   * Mereset counter sesi saat ini ke 0 dengan aman:
   * - Sesi lama yang memiliki hitungan > 0 diarsipkan (status "completed" atau "reset")
   *   agar riwayat sesi dan catatan aktivitas harian tetap terjaga.
   * - Membuat sesi aktif baru dengan count = 0 dan target yang sama.
   */
  reset(sessionId: string, nowDate: Date = new Date()): Promise<SessionRecord> {
    return this.enqueue(async () => {
      await initializeDatabase(this.db);
      const today = toLocalDateString(nowDate);
      const isoNow = nowDate.toISOString();

      return runDatabaseTransaction(
        ["sessions"],
        async () => {
          const current = await this.sessionRepo.getById(sessionId);
          if (!current) {
            throw new Error(`Sesi counter tidak ditemukan: ${sessionId}`);
          }

          if (current.count === 0) {
            return current;
          }

          await this.sessionRepo.upsert({
            ...current,
            status: current.count >= current.target ? "completed" : "reset",
            updatedAt: isoNow,
            completedAt: current.completedAt ?? isoNow,
          });

          return this.sessionRepo.create({
            id: generateId("ses"),
            dhikrId: current.dhikrId,
            date: today,
            count: 0,
            target: current.target,
            targetKind: current.targetKind,
            status: "active",
            startedAt: isoNow,
            updatedAt: isoNow,
          });
        },
        this.db
      );
    });
  }

  updateTarget(
    sessionId: string,
    target: number,
    targetKind: TargetKind,
    nowDate: Date = new Date()
  ): Promise<SessionRecord> {
    return this.enqueue(async () => {
      await initializeDatabase(this.db);
      const safeTarget = Math.max(1, Math.floor(target));
      const isoNow = nowDate.toISOString();

      return runDatabaseTransaction(
        ["sessions", "goals"],
        async () => {
          const current = await this.sessionRepo.getById(sessionId);
          if (!current) {
            throw new Error(`Sesi counter tidak ditemukan: ${sessionId}`);
          }

          if (targetKind === "personal") {
            await this.goalRepo.setDhikrTarget(current.dhikrId, safeTarget);
          }

          return this.sessionRepo.upsert({
            ...current,
            target: safeTarget,
            targetKind,
            updatedAt: isoNow,
          });
        },
        this.db
      );
    });
  }

  async getDailyActivitySummary(
    date: LocalDateString = toLocalDateString()
  ): Promise<DailyActivitySummary> {
    await initializeDatabase(this.db);
    const activities = await this.activityRepo.getByDate(date);
    const nonZero = activities.filter((a) => a.count > 0);
    const totalCount = nonZero.reduce((sum, item) => sum + item.count, 0);

    return {
      date,
      totalCount,
      uniqueDhikrCount: nonZero.length,
      activities: nonZero.sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt)),
    };
  }

  async getSessionHistory(limit: number = 20): Promise<SessionRecord[]> {
    await initializeDatabase(this.db);
    const sessions = await this.sessionRepo.getRecent(limit);
    return sessions.filter((s) => s.count > 0);
  }
}

export const counterService = new CounterService();
