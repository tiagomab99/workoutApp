import { stepReps, stepRir, stepWeight } from './stepperDeltas';

test('stepWeight moves by 2.5 and clamps at a minimum of 0', () => {
  expect(stepWeight(60, 1)).toBe(62.5);
  expect(stepWeight(60, -1)).toBe(57.5);
  expect(stepWeight(1, -1)).toBe(0);
  expect(stepWeight(0, -1)).toBe(0);
});

test('stepReps moves by 1 and clamps at a minimum of 0', () => {
  expect(stepReps(8, 1)).toBe(9);
  expect(stepReps(8, -1)).toBe(7);
  expect(stepReps(0, -1)).toBe(0);
});

test('stepRir moves by 1 and clamps between 0 and 5', () => {
  expect(stepRir(2, 1)).toBe(3);
  expect(stepRir(2, -1)).toBe(1);
  expect(stepRir(5, 1)).toBe(5);
  expect(stepRir(0, -1)).toBe(0);
});
