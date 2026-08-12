import { getDb } from '../db/client';
import type { LastSessionSet } from '../db/types';

export type LastSessionSetInput = Omit<LastSessionSet, 'exercise_name'>;

export async function getLastSessionSets(exerciseName: string): Promise<LastSessionSet[]> {
  const db = await getDb();
  return db.getAllAsync<LastSessionSet>(
    'SELECT * FROM last_session_sets WHERE exercise_name = ? ORDER BY position',
    [exerciseName]
  );
}

// Fully replaces the "Set History" shown for one exercise (Plan.md §2) —
// called once per exercise on every finishWorkout, not merged with prior sets.
export async function replaceLastSessionSets(exerciseName: string, sets: LastSessionSetInput[]): Promise<void> {
  const db = await getDb();

  await db.runAsync('DELETE FROM last_session_sets WHERE exercise_name = ?', [exerciseName]);
  for (const set of sets) {
    await db.runAsync(
      'INSERT INTO last_session_sets (exercise_name, position, weight, reps, rir) VALUES (?, ?, ?, ?, ?)',
      [exerciseName, set.position, set.weight, set.reps, set.rir]
    );
  }
}
