import { weeklyVolume } from './volume';

const muscleMap: Record<string, string> = {
  'Bench Press': 'Chest',
  'Incline Dumbbell Press': 'Chest',
  'Barbell Row': 'Back',
};
const muscleForExercise = (name: string) => muscleMap[name];

test('counts one set per logged set, grouped by muscle', () => {
  const sets = [
    { exercise_name: 'Bench Press' },
    { exercise_name: 'Bench Press' },
    { exercise_name: 'Incline Dumbbell Press' },
    { exercise_name: 'Barbell Row' },
  ];
  expect(weeklyVolume(sets, muscleForExercise)).toEqual({ Chest: 3, Back: 1 });
});

test('ignores sets for exercises with no known muscle mapping', () => {
  const sets = [{ exercise_name: 'Bench Press' }, { exercise_name: 'Unknown Exercise' }];
  expect(weeklyVolume(sets, muscleForExercise)).toEqual({ Chest: 1 });
});

test('an empty set list produces an empty breakdown', () => {
  expect(weeklyVolume([], muscleForExercise)).toEqual({});
});
