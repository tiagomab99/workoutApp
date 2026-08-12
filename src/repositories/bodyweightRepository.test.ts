import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import { addBodyweightEntry, deleteBodyweightEntry, listBodyweightEntries } from './bodyweightRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('listBodyweightEntries returns the full history when no limit is given', async () => {
  await listBodyweightEntries();

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM bodyweight_entries ORDER BY date DESC');
});

test('listBodyweightEntries applies a limit when given', async () => {
  await listBodyweightEntries(10);

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM bodyweight_entries ORDER BY date DESC LIMIT ?', [10]);
});

test('addBodyweightEntry inserts and returns the new entry', async () => {
  db.runAsync.mockResolvedValue({ lastInsertRowId: 3, changes: 1 });

  const result = await addBodyweightEntry(82.5, '2026-08-12');

  expect(db.runAsync).toHaveBeenCalledWith('INSERT INTO bodyweight_entries (weight, date, created_at) VALUES (?, ?, ?)', [
    82.5,
    '2026-08-12',
    expect.any(String),
  ]);
  expect(result).toEqual({ id: 3, weight: 82.5, date: '2026-08-12', created_at: expect.any(String) });
});

test('deleteBodyweightEntry removes the row by id', async () => {
  await deleteBodyweightEntry(3);

  expect(db.runAsync).toHaveBeenCalledWith('DELETE FROM bodyweight_entries WHERE id = ?', [3]);
});
