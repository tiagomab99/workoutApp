import { getDb } from '../db/client';
import type { NutritionEntry, NutritionEntryInput, NutritionGoals } from '../db/types';

export type NutritionGoalsInput = Omit<NutritionGoals, 'id'>;

// `date` filters to one day's meal log (the common case, e.g. today's
// Nutrition screen); omit it to read the full history.
export async function listNutritionEntries(date?: string): Promise<NutritionEntry[]> {
  const db = await getDb();
  if (date === undefined) {
    return db.getAllAsync<NutritionEntry>('SELECT * FROM nutrition_entries ORDER BY date DESC');
  }
  return db.getAllAsync<NutritionEntry>('SELECT * FROM nutrition_entries WHERE date = ? ORDER BY created_at', [date]);
}

export async function addNutritionEntry(input: NutritionEntryInput): Promise<NutritionEntry> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    'INSERT INTO nutrition_entries (date, meal, calories, protein, carbs, fat, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [input.date, input.meal, input.calories, input.protein, input.carbs, input.fat, now]
  );
  return { id: result.lastInsertRowId, created_at: now, ...input };
}

export async function deleteNutritionEntry(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM nutrition_entries WHERE id = ?', [id]);
}

export async function getNutritionGoals(): Promise<NutritionGoals | null> {
  const db = await getDb();
  return db.getFirstAsync<NutritionGoals>('SELECT * FROM nutrition_goals WHERE id = 1');
}

export async function setNutritionGoals(goals: NutritionGoalsInput): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO nutrition_goals (id, calories, protein, carbs) VALUES (1, ?, ?, ?)', [
    goals.calories,
    goals.protein,
    goals.carbs,
  ]);
}
