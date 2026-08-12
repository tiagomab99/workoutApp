export type CheckinInput = {
  soreness: number;
  energy: number;
  sleep: number;
  motivation: number;
};

export type AutoRegulationResult = {
  delta: -1 | 0 | 1;
  text: string;
};

// Order matters: the "reduce volume" condition is checked first. The two
// branches are mutually exclusive in practice (soreness>=4 vs <=1, sleep<=2
// vs >=4 can't both hold), but checking in spec order keeps this obviously
// correct rather than relying on that.
export function autoRegulation(checkin: CheckinInput): AutoRegulationResult {
  if (checkin.soreness >= 4 || checkin.energy <= 2 || checkin.sleep <= 2) {
    return { delta: -1, text: 'High soreness or low recovery signals. Consider reducing one working set today.' };
  }
  if (checkin.soreness <= 1 && checkin.energy >= 4 && checkin.sleep >= 4 && checkin.motivation >= 4) {
    return { delta: 1, text: 'Strong recovery across the board. Consider adding one working set today.' };
  }
  return { delta: 0, text: 'Recovery looks typical. Proceed as planned.' };
}
