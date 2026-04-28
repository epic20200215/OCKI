import type { SQLiteDatabase } from 'expo-sqlite';

export type WeeklyReportRow = {
  week_start: string;
  tasks_completed: number;
  highlights: string | null;
  suggestion: string | null;
  created_at: string;
};

export async function listWeeklyReports(
  db: SQLiteDatabase,
  limit: number
): Promise<WeeklyReportRow[]> {
  return db.getAllAsync<WeeklyReportRow>(
    `SELECT week_start, tasks_completed, highlights, suggestion, created_at
     FROM weekly_reports
     ORDER BY datetime(week_start) DESC
     LIMIT ?`,
    [limit]
  );
}

export async function upsertWeeklyReport(
  db: SQLiteDatabase,
  row: Omit<WeeklyReportRow, 'created_at'> & { created_at?: string }
): Promise<void> {
  const created = row.created_at ?? new Date().toISOString();
  await db.runAsync(
    `INSERT OR REPLACE INTO weekly_reports (week_start, tasks_completed, highlights, suggestion, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [row.week_start, row.tasks_completed, row.highlights, row.suggestion, created]
  );
}
