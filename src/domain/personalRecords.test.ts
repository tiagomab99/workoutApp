import { personalRecords } from './personalRecords';

test('returns an empty list for no history', () => {
  expect(personalRecords([])).toEqual([]);
});

test('picks the best est_1rm per exercise, sorted highest-first', () => {
  const result = personalRecords([
    { exercise_name: 'Barbell Bench Press', est_1rm: 80, date: '2026-07-01' },
    { exercise_name: 'Barbell Back Squat', est_1rm: 120, date: '2026-07-02' },
    { exercise_name: 'Barbell Bench Press', est_1rm: 85, date: '2026-07-15' },
  ]);

  expect(result).toEqual([
    { exerciseName: 'Barbell Back Squat', best1RM: 120, date: '2026-07-02' },
    { exerciseName: 'Barbell Bench Press', best1RM: 85, date: '2026-07-15' },
  ]);
});

test('a later equal est_1rm does not overwrite the date it was first achieved', () => {
  const result = personalRecords([
    { exercise_name: 'Deadlift', est_1rm: 150, date: '2026-07-01' },
    { exercise_name: 'Deadlift', est_1rm: 150, date: '2026-07-20' },
  ]);

  expect(result).toEqual([{ exerciseName: 'Deadlift', best1RM: 150, date: '2026-07-01' }]);
});

test('skips exercises with no logged sets that session (est_1rm null)', () => {
  const result = personalRecords([{ exercise_name: 'Barbell Row', est_1rm: null, date: '2026-07-01' }]);
  expect(result).toEqual([]);
});
