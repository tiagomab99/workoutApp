const WARMUP_PERCENTAGES = [0.2, 0.5, 0.75, 0.9];
const WARMUP_REPS = [10, 5, 3, 1];

export type WarmupSet = { weight: number; reps: number };

export function roundToNearest2_5(value: number): number {
  return Math.round(value / 2.5) * 2.5;
}

// Read-only ramp shown above the working sets for strength exercises
// (Plan.md §4.2) — not loggable.
export function warmupSets(workingWeight: number): WarmupSet[] {
  return WARMUP_PERCENTAGES.map((percentage, i) => ({
    weight: roundToNearest2_5(workingWeight * percentage),
    reps: WARMUP_REPS[i],
  }));
}
