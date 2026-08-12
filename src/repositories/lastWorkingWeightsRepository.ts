import { getDb } from '../db/client';
import type { LastWorkingWeight } from '../db/types';

export async function getLastWorkingWeight(exerciseName: string): Promise<number | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<LastWorkingWeight>(
    'SELECT * FROM last_working_weights WHERE exercise_name = ?',
    [exerciseName]
  );
  return row?.weight ?? null;
}

export async function setLastWorkingWeight(exerciseName: string, weight: number): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT OR REPLACE INTO last_working_weights (exercise_name, weight, updated_at) VALUES (?, ?, ?)',
    [exerciseName, weight, now]
  );
}

// Bulk lookup used to pre-fill an entire template's working weights at once
// when an active workout is built from it.
export async function getAllLastWorkingWeights(): Promise<Record<string, number>> {
  const db = await getDb();
  const rows = await db.getAllAsync<LastWorkingWeight>('SELECT * FROM last_working_weights');
  return Object.fromEntries(rows.map((row) => [row.exercise_name, row.weight]));
}
