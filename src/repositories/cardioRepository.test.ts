import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import { addCardioSession, deleteCardioSession, listCardioSessions } from './cardioRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('listCardioSessions only returns standalone sessions (session_id IS NULL)', async () => {
  await listCardioSessions();

  expect(db.getAllAsync).toHaveBeenCalledWith(
    'SELECT * FROM cardio_sessions WHERE session_id IS NULL ORDER BY date DESC'
  );
});

test('listCardioSessions applies a limit when given', async () => {
  await listCardioSessions(5);

  expect(db.getAllAsync).toHaveBeenCalledWith(
    'SELECT * FROM cardio_sessions WHERE session_id IS NULL ORDER BY date DESC LIMIT ?',
    [5]
  );
});

test('addCardioSession inserts and returns the new session', async () => {
  db.runAsync.mockResolvedValue({ lastInsertRowId: 4, changes: 1 });

  const input = { session_id: null, date: '2026-08-12', type: 'Running', duration_min: 30, avg_hr: 140, distance_km: 5 };
  const result = await addCardioSession(input);

  expect(db.runAsync).toHaveBeenCalledWith(
    'INSERT INTO cardio_sessions (session_id, date, type, duration_min, avg_hr, distance_km, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [null, '2026-08-12', 'Running', 30, 140, 5, expect.any(String)]
  );
  expect(result).toEqual({ id: 4, created_at: expect.any(String), ...input });
});

test('deleteCardioSession removes the row by id', async () => {
  await deleteCardioSession(4);

  expect(db.runAsync).toHaveBeenCalledWith('DELETE FROM cardio_sessions WHERE id = ?', [4]);
});
