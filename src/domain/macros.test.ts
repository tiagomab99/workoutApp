import { macros } from './macros';

test('calories = protein*4 + carbs*4 + fat*9', () => {
  const result = macros([{ protein: 150, carbs: 200, fat: 70 }]);
  expect(result.calories).toBe(2030);
});

test('percentages reflect each macro\'s share of total calories', () => {
  const result = macros([{ protein: 150, carbs: 200, fat: 70 }]);
  expect(result.proteinPct).toBeCloseTo(29.5567, 3);
  expect(result.carbsPct).toBeCloseTo(39.4089, 3);
  expect(result.fatPct).toBeCloseTo(31.0345, 3);
  expect(result.proteinPct + result.carbsPct + result.fatPct).toBeCloseTo(100, 6);
});

test('sums across multiple entries (e.g. a full day\'s meals)', () => {
  const result = macros([
    { protein: 40, carbs: 50, fat: 15 },
    { protein: 30, carbs: 60, fat: 20 },
  ]);
  // protein 70*4=280, carbs 110*4=440, fat 35*9=315 -> 1035 kcal
  expect(result.calories).toBe(1035);
});

test('an empty entry list has zero calories and zero percentages', () => {
  expect(macros([])).toEqual({ calories: 0, proteinPct: 0, carbsPct: 0, fatPct: 0 });
});
