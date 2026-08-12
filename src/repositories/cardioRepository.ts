import { getDb } from '../db/client';
import type { CardioSession, CardioSessionInput } from '../db/types';

// Standalone cardio only (session_id IS NULL) — cardio logged inside an
// active workout is read via sessionRepository as part of that session.
export async function listCardioSessions(limit?: number): Promise<CardioSession[]> {
  const db = await getDb();
  if (limit === undefined) {
    return db.getAllAsync<CardioSession>('SELECT * FROM cardio_sessions WHERE session_id IS NULL ORDER BY date DESC');
  }
  return db.getAllAsync<CardioSession>(
    'SELECT * FROM cardio_sessions WHERE session_id IS NULL ORDER BY date DESC LIMIT ?',
    [limit]
  );
}

export async function addCardioSession(input: CardioSessionInput): Promise<CardioSession> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    'INSERT INTO cardio_sessions (session_id, date, type, duration_min, avg_hr, distance_km, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [input.session_id, input.date, input.type, input.duration_min, input.avg_hr, input.distance_km, now]
  );
  return { id: result.lastInsertRowId, created_at: now, ...input };
}

export async function deleteCardioSession(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM cardio_sessions WHERE id = ?', [id]);
}
