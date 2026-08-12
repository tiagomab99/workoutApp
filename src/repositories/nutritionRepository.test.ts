import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import {
  addNutritionEntry,
  deleteNutritionEntry,
  getNutritionGoals,
  listNutritionEntries,
  setNutritionGoals,
} from './nutritionRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('listNutritionEntries returns the full history when no date is given', async () => {
  await listNutritionEntries();

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM nutrition_entries ORDER BY date DESC');
});

test('listNutritionEntries filters to one day when a date is given', async () => {
  await listNutritionEntries('2026-08-12');

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM nutrition_entries WHERE date = ? ORDER BY created_at', [
    '2026-08-12',
  ]);
});

test('addNutritionEntry inserts and returns the new entry', async () => {
  db.runAsync.mockResolvedValue({ lastInsertRowId: 9, changes: 1 });

  const input = { date: '2026-08-12', meal: 'Lunch', calories: 600, protein: 40, carbs: 60, fat: 20 };
  const result = await addNutritionEntry(input);

  expect(db.runAsync).toHaveBeenCalledWith(
    'INSERT INTO nutrition_entries (date, meal, calories, protein, carbs, fat, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ['2026-08-12', 'Lunch', 600, 40, 60, 20, expect.any(String)]
  );
  expect(result).toEqual({ id: 9, created_at: expect.any(String), ...input });
});

test('deleteNutritionEntry removes the row by id', async () => {
  await deleteNutritionEntry(9);

  expect(db.runAsync).toHaveBeenCalledWith('DELETE FROM nutrition_entries WHERE id = ?', [9]);
});

test('getNutritionGoals reads the singleton row', async () => {
  db.getFirstAsync.mockResolvedValue({ id: 1, calories: 2400, protein: 180, carbs: 250 });

  expect(await getNutritionGoals()).toEqual({ id: 1, calories: 2400, protein: 180, carbs: 250 });
});

test('setNutritionGoals upserts the singleton row', async () => {
  await setNutritionGoals({ calories: 2400, protein: 180, carbs: 250 });

  expect(db.runAsync).toHaveBeenCalledWith(
    'INSERT OR REPLACE INTO nutrition_goals (id, calories, protein, carbs) VALUES (1, ?, ?, ?)',
    [2400, 180, 250]
  );
});
