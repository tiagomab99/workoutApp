export type MacroEntry = { protein: number; carbs: number; fat: number };

export type MacroTotals = {
  calories: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
};

// kcal = protein*4 + carbs*4 + fat*9; percentages are each macro's share of
// that total, for the two-stacked-arc donut (no CSS conic-gradient in RN —
// Plan.md §10).
export function macros(entries: MacroEntry[]): MacroTotals {
  const totals = entries.reduce(
    (acc, entry) => ({
      protein: acc.protein + entry.protein,
      carbs: acc.carbs + entry.carbs,
      fat: acc.fat + entry.fat,
    }),
    { protein: 0, carbs: 0, fat: 0 }
  );

  const proteinCal = totals.protein * 4;
  const carbsCal = totals.carbs * 4;
  const fatCal = totals.fat * 9;
  const calories = proteinCal + carbsCal + fatCal;

  if (calories === 0) {
    return { calories: 0, proteinPct: 0, carbsPct: 0, fatPct: 0 };
  }

  return {
    calories,
    proteinPct: (proteinCal / calories) * 100,
    carbsPct: (carbsCal / calories) * 100,
    fatPct: (fatCal / calories) * 100,
  };
}
