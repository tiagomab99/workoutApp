import { createFakeDb, type MockedFakeDb } from '../test-utils/fakeDb';

const mockGetDb = jest.fn();
jest.mock('../db/client', () => ({ getDb: () => mockGetDb() }));

import {
  createTemplate,
  deleteTemplate,
  getTemplateWithExercises,
  listTemplates,
  updateTemplate,
} from './templateRepository';

let db: MockedFakeDb;

beforeEach(() => {
  db = createFakeDb();
  mockGetDb.mockResolvedValue(db);
});

test('listTemplates returns every template, most recent first', async () => {
  db.getAllAsync.mockResolvedValue([{ id: 1, name: 'Push Day A' }]);

  const result = await listTemplates();

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM workout_templates ORDER BY created_at DESC');
  expect(result).toEqual([{ id: 1, name: 'Push Day A' }]);
});

test('getTemplateWithExercises returns null without querying exercises when the template is missing', async () => {
  db.getFirstAsync.mockResolvedValue(null);

  const result = await getTemplateWithExercises(99);

  expect(result).toBeNull();
  expect(db.getAllAsync).not.toHaveBeenCalled();
});

test('getTemplateWithExercises returns the template with its ordered exercises', async () => {
  db.getFirstAsync.mockResolvedValue({ id: 1, name: 'Push Day A' });
  db.getAllAsync.mockResolvedValue([{ id: 10, template_id: 1, exercise_name: 'Bench Press', position: 0 }]);

  const result = await getTemplateWithExercises(1);

  expect(db.getAllAsync).toHaveBeenCalledWith('SELECT * FROM template_exercises WHERE template_id = ? ORDER BY position', [
    1,
  ]);
  expect(result).toEqual({
    template: { id: 1, name: 'Push Day A' },
    exercises: [{ id: 10, template_id: 1, exercise_name: 'Bench Press', position: 0 }],
  });
});

test('createTemplate inserts the template then its exercises under the new id, in order', async () => {
  db.runAsync.mockResolvedValueOnce({ lastInsertRowId: 7, changes: 1 }).mockResolvedValue({
    lastInsertRowId: 0,
    changes: 1,
  });

  const result = await createTemplate('Push Day A', [
    { exercise_name: 'Bench Press', target_sets: 3, rest_seconds: 180, position: 0 },
    { exercise_name: 'Overhead Press', target_sets: 3, rest_seconds: 180, position: 1 },
  ]);

  expect(result).toEqual({ id: 7, name: 'Push Day A', created_at: expect.any(String) });
  expect(db.runAsync).toHaveBeenNthCalledWith(1, 'INSERT INTO workout_templates (name, created_at) VALUES (?, ?)', [
    'Push Day A',
    expect.any(String),
  ]);
  expect(db.runAsync).toHaveBeenNthCalledWith(
    2,
    'INSERT INTO template_exercises (template_id, exercise_name, target_sets, rest_seconds, position) VALUES (?, ?, ?, ?, ?)',
    [7, 'Bench Press', 3, 180, 0]
  );
  expect(db.runAsync).toHaveBeenNthCalledWith(
    3,
    'INSERT INTO template_exercises (template_id, exercise_name, target_sets, rest_seconds, position) VALUES (?, ?, ?, ?, ?)',
    [7, 'Overhead Press', 3, 180, 1]
  );
});

test('updateTemplate replaces the exercise list: update name, delete old, insert new', async () => {
  const calls: unknown[][] = [];
  db.runAsync.mockImplementation(async (...args: unknown[]) => {
    calls.push(args);
    return { lastInsertRowId: 0, changes: 1 };
  });

  await updateTemplate(1, 'Push Day A (v2)', [{ exercise_name: 'Incline Press', target_sets: 4, rest_seconds: 180, position: 0 }]);

  expect(calls[0][0]).toBe('UPDATE workout_templates SET name = ? WHERE id = ?');
  expect(calls[1][0]).toBe('DELETE FROM template_exercises WHERE template_id = ?');
  expect(calls[2][0]).toMatch(/^INSERT INTO template_exercises/);
});

test('deleteTemplate removes the template row (exercises cascade via FK)', async () => {
  await deleteTemplate(1);

  expect(db.runAsync).toHaveBeenCalledWith('DELETE FROM workout_templates WHERE id = ?', [1]);
});
