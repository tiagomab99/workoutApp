import { getDb } from '../db/client';
import type { Mesocycle, MesocycleDayProgram, MesocycleInput } from '../db/types';

export async function getMesocycle(): Promise<Mesocycle | null> {
  const db = await getDb();
  return db.getFirstAsync<Mesocycle>('SELECT * FROM mesocycle WHERE id = 1');
}

// Creates a brand-new mesocycle, replacing any existing one. Clears
// mesocycle_day_programs first — the table isn't foreign-keyed to a
// mesocycle id (Plan.md §2), so a previous mesocycle's day assignments
// would otherwise silently reappear under the new one.
export async function createMesocycle(input: MesocycleInput): Promise<Mesocycle> {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.execAsync('DELETE FROM mesocycle_day_programs');
  await db.runAsync(
    `INSERT OR REPLACE INTO mesocycle (id, name, goal, week, total_weeks, deload_week, rir_schedule, created_at, updated_at)
     VALUES (1, ?, ?, 1, ?, ?, ?, ?, ?)`,
    [input.name, input.goal, input.total_weeks, input.deload_week, input.rir_schedule, now, now]
  );

  return { id: 1, week: 1, created_at: now, updated_at: now, ...input };
}

// Edits the existing mesocycle's settings without touching its current week
// or day-program schedule.
export async function updateMesocycle(input: MesocycleInput): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE mesocycle SET name = ?, goal = ?, total_weeks = ?, deload_week = ?, rir_schedule = ?, updated_at = ?
     WHERE id = 1`,
    [input.name, input.goal, input.total_weeks, input.deload_week, input.rir_schedule, now]
  );
}

export async function advanceWeek(nextWeek: number): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync('UPDATE mesocycle SET week = ?, updated_at = ? WHERE id = 1', [nextWeek, now]);
}

export async function getDayPrograms(week: number): Promise<MesocycleDayProgram[]> {
  const db = await getDb();
  return db.getAllAsync<MesocycleDayProgram>(
    'SELECT * FROM mesocycle_day_programs WHERE week = ? ORDER BY day_index',
    [week]
  );
}

export async function setDayProgram(week: number, dayIndex: number, templateId: number | null): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO mesocycle_day_programs (week, day_index, template_id) VALUES (?, ?, ?)',
    [week, dayIndex, templateId]
  );
}
