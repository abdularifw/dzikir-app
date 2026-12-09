import { getDatabase, initializeDatabase, type DzikirDatabase } from "@/lib/db";
import { GoalRepository } from "@/lib/repositories";
import type { GoalRecord } from "@/types/database";

export class GoalService {
  private readonly db: DzikirDatabase;
  private readonly repo: GoalRepository;

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
    this.repo = new GoalRepository(database);
  }

  async getDailyGoal(): Promise<GoalRecord> {
    await initializeDatabase(this.db);
    return this.repo.getDailyGoal();
  }

  async updateDailyTarget(targetCount: number): Promise<GoalRecord> {
    await initializeDatabase(this.db);
    return this.repo.setDailyTarget(targetCount);
  }

  async getDhikrGoal(dhikrId: string): Promise<GoalRecord | undefined> {
    await initializeDatabase(this.db);
    return this.repo.getDhikrGoal(dhikrId);
  }

  async setDhikrTarget(dhikrId: string, targetCount: number): Promise<GoalRecord> {
    await initializeDatabase(this.db);
    return this.repo.setDhikrTarget(dhikrId, targetCount);
  }
}

export const goalService = new GoalService();
