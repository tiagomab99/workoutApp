import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import {
  createSession,
  getSessionWithDetails,
  listExerciseResultsHistory,
  listRecentSessions,
  listSessionDatesDesc,
  listSessionSetsInDateRange,
} from './sessionRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('listRecentSessions applies the given limit', async () => {
  await listRecentSessions(12);

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM workout_sessions ORDER BY date DESC LIMIT ?', [12]);
});

test('getSessionWithDetails returns null without querying children when missing', async () => {
  db.getFirstAsync.mockResolvedValue(null);

  const result = await getSessionWithDetails(99);

  expect(result).toBeNull();
  expect(db.getAllAsync).not.toHaveBeenCalled();
});

test('getSessionWithDetails combines the session with its exercise results and sets', async () => {
  db.getFirstAsync.mockResolvedValue({ id: 1, date: '2026-08-10' });
  db.getAllAsync.mockResolvedValueOnce([{ exercise_name: 'Bench Press' }]).mockResolvedValueOnce([{ weight: 60, reps: 8 }]);

  const result = await getSessionWithDetails(1);

  expect(result).toEqual({
    session: { id: 1, date: '2026-08-10' },
    exerciseResults: [{ exercise_name: 'Bench Press' }],
    sets: [{ weight: 60, reps: 8 }],
  });
});

test('createSession inserts the session then its exercise results then its sets, all keyed to the new session id', async () => {
  const calls: unknown[][] = [];
  db.runAsync.mockImplementation(async (...args: unknown[]) => {
    calls.push(args);
    return { lastInsertRowId: 42, changes: 1 };
  });

  await createSession(
    { date: '2026-08-12', template_id: 1, total_sets: 1, avg_rir: 2, duration_min: 45, auto_reg_delta: 0 },
    [{ exercise_name: 'Bench Press', est_1rm: 80, action_text: 'same weight', sets_count: 1, position: 0 }],
    [{ exercise_name: 'Bench Press', weight: 60, reps: 8, rir: 2, is_extra: 0, position: 0 }]
  );

  expect(calls[0][0]).toMatch(/^INSERT INTO workout_sessions/);
  expect(calls[1]).toEqual([
    'INSERT INTO session_exercise_results (session_id, exercise_name, est_1rm, action_text, sets_count, position) VALUES (?, ?, ?, ?, ?, ?)',
    [42, 'Bench Press', 80, 'same weight', 1, 0],
  ]);
  expect(calls[2]).toEqual([
    'INSERT INTO session_sets (session_id, exercise_name, weight, reps, rir, is_extra, position) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [42, 'Bench Press', 60, 8, 2, 0, 0],
  ]);
});

test('listSessionSetsInDateRange joins to workout_sessions and filters by the date window', async () => {
  await listSessionSetsInDateRange('2026-08-10', '2026-08-16');

  const [sql, params] = db.getAllAsync.mock.calls[0];
  expect(sql).toMatch(/JOIN workout_sessions/);
  expect(sql).toMatch(/BETWEEN \? AND \?/);
  expect(params).toEqual(['2026-08-10', '2026-08-16']);
});

test('listSessionDatesDesc unwraps the row objects into plain date strings', async () => {
  db.getAllAsync.mockResolvedValue([{ date: '2026-08-12' }, { date: '2026-08-10' }]);

  const result = await listSessionDatesDesc();

  expect(result).toEqual(['2026-08-12', '2026-08-10']);
});

test('listExerciseResultsHistory joins to workout_sessions ordered oldest-first, uncapped', async () => {
  await listExerciseResultsHistory();

  const [sql, params] = db.getAllAsync.mock.calls[0];
  expect(sql).toMatch(/JOIN workout_sessions/);
  expect(sql).toMatch(/ORDER BY ws\.date ASC/);
  expect(params).toBeUndefined();
});
