import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import { getAllLastWorkingWeights, getLastWorkingWeight, setLastWorkingWeight } from './lastWorkingWeightsRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('getLastWorkingWeight returns the stored weight', async () => {
  db.getFirstAsync.mockResolvedValue({ exercise_name: 'Bench Press', weight: 60 });

  expect(await getLastWorkingWeight('Bench Press')).toBe(60);
});

test('getLastWorkingWeight returns null when no row exists', async () => {
  db.getFirstAsync.mockResolvedValue(null);

  expect(await getLastWorkingWeight('Bench Press')).toBeNull();
});

test('setLastWorkingWeight upserts by exercise name', async () => {
  await setLastWorkingWeight('Bench Press', 62.5);

  expect(db.runAsync).toHaveBeenCalledWith(
    'INSERT OR REPLACE INTO last_working_weights (exercise_name, weight, updated_at) VALUES (?, ?, ?)',
    ['Bench Press', 62.5, expect.any(String)]
  );
});

test('getAllLastWorkingWeights maps rows into an exercise-name-keyed record', async () => {
  db.getAllAsync.mockResolvedValue([
    { exercise_name: 'Bench Press', weight: 60 },
    { exercise_name: 'Squat', weight: 100 },
  ]);

  expect(await getAllLastWorkingWeights()).toEqual({ 'Bench Press': 60, Squat: 100 });
});
