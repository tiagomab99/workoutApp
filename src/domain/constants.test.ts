import {
  CARDIO_PRESETS,
  DAY_LABELS,
  EXERCISE_PRESETS,
  HIGH_FATIGUE_CARDIO,
  MUSCLE_GROUPS,
  VOLUME_LANDMARKS,
  muscleForExerciseName,
  regionForMuscle,
} from './constants';

test('MUSCLE_GROUPS has 14 unique entries (RP\'s current Hypertrophy App taxonomy)', () => {
  expect(MUSCLE_GROUPS).toHaveLength(14);
  expect(new Set(MUSCLE_GROUPS).size).toBe(14);
});

test('DAY_LABELS has 7 unique entries, Monday first and Sunday last (matches day_index 0..6)', () => {
  expect(DAY_LABELS).toHaveLength(7);
  expect(new Set(DAY_LABELS).size).toBe(7);
  expect(DAY_LABELS[0]).toBe('Monday');
  expect(DAY_LABELS[6]).toBe('Sunday');
});

test('VOLUME_LANDMARKS is the flat 8/16/22 simplification from Plan.md', () => {
  expect(VOLUME_LANDMARKS).toEqual({ mev: 8, mav: 16, mrv: 22 });
});

test('every exercise preset references a real muscle group and a valid type', () => {
  EXERCISE_PRESETS.forEach((exercise) => {
    expect(MUSCLE_GROUPS).toContain(exercise.muscle);
    expect(['compound', 'isolation']).toContain(exercise.type);
  });
});

test('exercise preset names are unique (exercise_name is used as an identifier across tables)', () => {
  const names = EXERCISE_PRESETS.map((exercise) => exercise.name);
  expect(new Set(names).size).toBe(names.length);
});

test('every muscle group has at least one exercise preset', () => {
  const covered = new Set(EXERCISE_PRESETS.map((exercise) => exercise.muscle));
  MUSCLE_GROUPS.forEach((muscle) => {
    expect(covered.has(muscle)).toBe(true);
  });
});

test('regionForMuscle maps Quads/Hamstrings/Glutes/Calves to lower and everything else to upper', () => {
  expect(regionForMuscle('Quads')).toBe('lower');
  expect(regionForMuscle('Hamstrings')).toBe('lower');
  expect(regionForMuscle('Glutes')).toBe('lower');
  expect(regionForMuscle('Calves')).toBe('lower');

  expect(regionForMuscle('Chest')).toBe('upper');
  expect(regionForMuscle('Abs')).toBe('upper');
  expect(regionForMuscle('Traps')).toBe('upper');
});

test('cardio preset names are unique', () => {
  const names = CARDIO_PRESETS.map((preset) => preset.name);
  expect(new Set(names).size).toBe(names.length);
});

test('HIGH_FATIGUE_CARDIO includes Padel even though it is not a CARDIO_PRESETS entry', () => {
  const presetNames = CARDIO_PRESETS.map((preset) => preset.name);
  expect(presetNames).not.toContain('Padel');
  expect(HIGH_FATIGUE_CARDIO).toContain('Padel');
});

test('every other HIGH_FATIGUE_CARDIO entry corresponds to a real cardio preset', () => {
  const presetNames = new Set(CARDIO_PRESETS.map((preset) => preset.name));
  HIGH_FATIGUE_CARDIO.filter((name) => name !== 'Padel').forEach((name) => {
    expect(presetNames.has(name)).toBe(true);
  });
});

test('muscleForExerciseName resolves every preset to its declared muscle', () => {
  EXERCISE_PRESETS.forEach((preset) => {
    expect(muscleForExerciseName(preset.name)).toBe(preset.muscle);
  });
});

test('muscleForExerciseName returns undefined for an unknown exercise', () => {
  expect(muscleForExerciseName('Not A Real Exercise')).toBeUndefined();
});
