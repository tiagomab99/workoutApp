export type StepDirection = 1 | -1;

export function stepWeight(current: number, direction: StepDirection): number {
  return Math.max(0, current + direction * 2.5);
}

export function stepReps(current: number, direction: StepDirection): number {
  return Math.max(0, current + direction * 1);
}

export function stepRir(current: number, direction: StepDirection): number {
  return Math.min(5, Math.max(0, current + direction * 1));
}
