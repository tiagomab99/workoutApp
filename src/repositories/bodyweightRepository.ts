import { getDb } from '../db/client';
import type { BodyweightEntry } from '../db/types';

// `limit` is optional — the bodyweight-stats formulas (7-day avg, "vs 7 days
// ago") need the full history, while the chart only needs a recent window.
export async function listBodyweightEntries(limit?: number): Promise<BodyweightEntry[]> {
  const db = await getDb();
  if (limit === undefined) {
    return db.getAllAsync<BodyweightEntry>('SELECT * FROM bodyweight_entries ORDER BY date DESC');
  }
  return db.getAllAsync<BodyweightEntry>('SELECT * FROM bodyweight_entries ORDER BY date DESC LIMIT ?', [limit]);
}

export async function addBodyweightEntry(weight: number, date: string): Promise<BodyweightEntry> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.runAsync('INSERT INTO bodyweight_entries (weight, date, created_at) VALUES (?, ?, ?)', [
    weight,
    date,
    now,
  ]);
  return { id: result.lastInsertRowId, weight, date, created_at: now };
}

export async function deleteBodyweightEntry(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM bodyweight_entries WHERE id = ?', [id]);
}
