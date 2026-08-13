import { getDb } from '../db/client';
import type {
  ExerciseResultHistoryRow,
  SessionExerciseResult,
  SessionExerciseResultInput,
  SessionSet,
  SessionSetInput,
  SessionSetWithDate,
  SessionWithDetails,
  WorkoutSession,
  WorkoutSessionInput,
} from '../db/types';

export async function listRecentSessions(limit: number): Promise<WorkoutSession[]> {
  const db = await getDb();
  return db.getAllAsync<WorkoutSession>('SELECT * FROM workout_sessions ORDER BY date DESC LIMIT ?', [limit]);
}

export async function getSessionWithDetails(sessionId: number): Promise<SessionWithDetails | null> {
  const db = await getDb();
  const session = await db.getFirstAsync<WorkoutSession>('SELECT * FROM workout_sessions WHERE id = ?', [sessionId]);
  if (!session) {
    return null;
  }

  const exerciseResults = await db.getAllAsync<SessionExerciseResult>(
    'SELECT * FROM session_exercise_results WHERE session_id = ? ORDER BY position',
    [sessionId]
  );
  const sets = await db.getAllAsync<SessionSet>('SELECT * FROM session_sets WHERE session_id = ? ORDER BY position', [
    sessionId,
  ]);

  return { session, exerciseResults, sets };
}

// Writes a finished workout as one unit: the session row, its per-exercise
// summaries, and every logged set, each child batch keyed to the session's
// freshly assigned id.
export async function createSession(
  session: WorkoutSessionInput,
  exerciseResults: SessionExerciseResultInput[],
  sets: SessionSetInput[]
): Promise<WorkoutSession> {
  const db = await getDb();
  const now = new Date().toISOString();

  const result = await db.runAsync(
    'INSERT INTO workout_sessions (date, template_id, total_sets, avg_rir, duration_min, auto_reg_delta, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [session.date, session.template_id, session.total_sets, session.avg_rir, session.duration_min, session.auto_reg_delta, now]
  );
  const sessionId = result.lastInsertRowId;

  for (const exerciseResult of exerciseResults) {
    await db.runAsync(
      'INSERT INTO session_exercise_results (session_id, exercise_name, est_1rm, action_text, sets_count, position) VALUES (?, ?, ?, ?, ?, ?)',
      [
        sessionId,
        exerciseResult.exercise_name,
        exerciseResult.est_1rm,
        exerciseResult.action_text,
        exerciseResult.sets_count,
        exerciseResult.position,
      ]
    );
  }

  for (const set of sets) {
    await db.runAsync(
      'INSERT INTO session_sets (session_id, exercise_name, weight, reps, rir, is_extra, position) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [sessionId, set.exercise_name, set.weight, set.reps, set.rir, set.is_extra, set.position]
    );
  }

  return { id: sessionId, created_at: now, ...session };
}

// For weekly-volume derivation (Plan.md §4.3) — session_sets has no date of
// its own, so this joins to workout_sessions to filter by the caller's week
// window. Muscle-group mapping happens in the domain layer, not here.
export async function listSessionSetsInDateRange(startDate: string, endDate: string): Promise<SessionSetWithDate[]> {
  const db = await getDb();
  return db.getAllAsync<SessionSetWithDate>(
    `SELECT ss.*, ws.date FROM session_sets ss
     JOIN workout_sessions ws ON ws.id = ss.session_id
     WHERE ws.date BETWEEN ? AND ?`,
    [startDate, endDate]
  );
}

// For training-streak derivation (Plan.md §4.4).
export async function listSessionDatesDesc(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ date: string }>(
    'SELECT DISTINCT date FROM workout_sessions ORDER BY date DESC'
  );
  return rows.map((row) => row.date);
}

// Every est_1rm ever recorded, oldest first — feeds Progress > Analytics'
// personal-records and per-exercise 1RM-trend derivations (Plan.md §11 phase
// 8). No cap: writes are never capped, only queries (Plan.md §4.8), and this
// is a small per-exercise-per-session row, not per-set.
export async function listExerciseResultsHistory(): Promise<ExerciseResultHistoryRow[]> {
  const db = await getDb();
  return db.getAllAsync<ExerciseResultHistoryRow>(
    `SELECT ser.exercise_name, ser.est_1rm, ws.date FROM session_exercise_results ser
     JOIN workout_sessions ws ON ws.id = ser.session_id
     ORDER BY ws.date ASC`
  );
}
