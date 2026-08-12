import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import { getLastSessionSets, replaceLastSessionSets } from './lastSessionSetsRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('getLastSessionSets queries by exercise name in position order', async () => {
  await getLastSessionSets('Bench Press');

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM last_session_sets WHERE exercise_name = ? ORDER BY position', [
    'Bench Press',
  ]);
});

test('replaceLastSessionSets deletes the old rows before inserting the new ones, in order', async () => {
  const calls: unknown[][] = [];
  db.runAsync.mockImplementation(async (...args: unknown[]) => {
    calls.push(args);
    return { lastInsertRowId: 0, changes: 1 };
  });

  await replaceLastSessionSets('Bench Press', [
    { position: 0, weight: 60, reps: 8, rir: 2 },
    { position: 1, weight: 60, reps: 7, rir: 1 },
  ]);

  expect(calls[0]).toEqual(['DELETE FROM last_session_sets WHERE exercise_name = ?', ['Bench Press']]);
  expect(calls[1]).toEqual([
    'INSERT INTO last_session_sets (exercise_name, position, weight, reps, rir) VALUES (?, ?, ?, ?, ?)',
    ['Bench Press', 0, 60, 8, 2],
  ]);
  expect(calls[2]).toEqual([
    'INSERT INTO last_session_sets (exercise_name, position, weight, reps, rir) VALUES (?, ?, ?, ?, ?)',
    ['Bench Press', 1, 60, 7, 1],
  ]);
});
