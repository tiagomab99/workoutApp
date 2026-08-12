import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import {
  advanceWeek,
  createMesocycle,
  getDayPrograms,
  getMesocycle,
  setDayProgram,
  updateMesocycle,
} from './mesocycleRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('getMesocycle reads the singleton row', async () => {
  db.getFirstAsync.mockResolvedValue({ id: 1, name: 'Hypertrophy Block' });

  const result = await getMesocycle();

  expect(db.getFirstAsync).toHaveBeenCalledWith('SELECT * FROM mesocycle WHERE id = 1');
  expect(result).toEqual({ id: 1, name: 'Hypertrophy Block' });
});

test('createMesocycle clears stale day programs before inserting the new mesocycle', async () => {
  const calls: string[] = [];
  db.execAsync.mockImplementation(async (sql: string) => {
    calls.push(`exec:${sql}`);
  });
  db.runAsync.mockImplementation(async (sql: string) => {
    calls.push(`run:${sql}`);
    return { lastInsertRowId: 0, changes: 1 };
  });

  await createMesocycle({
    name: 'Hypertrophy Block',
    goal: 'Grow',
    total_weeks: 4,
    deload_week: 4,
    rir_schedule: 'hypertrophy',
  });

  expect(calls[0]).toBe('exec:DELETE FROM mesocycle_day_programs');
  expect(calls[1]).toMatch(/^run:INSERT OR REPLACE INTO mesocycle/);
});

test('createMesocycle always starts the new mesocycle at week 1', async () => {
  const result = await createMesocycle({
    name: 'Hypertrophy Block',
    goal: 'Grow',
    total_weeks: 4,
    deload_week: 4,
    rir_schedule: 'hypertrophy',
  });

  expect(result.week).toBe(1);
  expect(db.runAsync).toHaveBeenCalledWith(expect.stringContaining('VALUES (1, ?, ?, 1, ?, ?, ?, ?, ?)'), [
    'Hypertrophy Block',
    'Grow',
    4,
    4,
    'hypertrophy',
    expect.any(String),
    expect.any(String),
  ]);
});

test('updateMesocycle edits fields without touching day programs', async () => {
  await updateMesocycle({
    name: 'Strength Block',
    goal: 'Get strong',
    total_weeks: 6,
    deload_week: 6,
    rir_schedule: 'strength',
  });

  expect(db.execAsync).not.toHaveBeenCalled();
  expect(db.runAsync).toHaveBeenCalledWith(expect.stringContaining('UPDATE mesocycle SET'), [
    'Strength Block',
    'Get strong',
    6,
    6,
    'strength',
    expect.any(String),
  ]);
});

test('advanceWeek updates only the week and timestamp', async () => {
  await advanceWeek(3);

  expect(db.runAsync).toHaveBeenCalledWith('UPDATE mesocycle SET week = ?, updated_at = ? WHERE id = 1', [
    3,
    expect.any(String),
  ]);
});

test('getDayPrograms queries by week', async () => {
  await getDayPrograms(2);

  expect(db.getAllAsync).toHaveBeenCalledWith(
    'SELECT * FROM mesocycle_day_programs WHERE week = ? ORDER BY day_index',
    [2]
  );
});

test('setDayProgram upserts a single day assignment', async () => {
  await setDayProgram(2, 0, 5);

  expect(db.runAsync).toHaveBeenCalledWith(
    'INSERT OR REPLACE INTO mesocycle_day_programs (week, day_index, template_id) VALUES (?, ?, ?)',
    [2, 0, 5]
  );
});
