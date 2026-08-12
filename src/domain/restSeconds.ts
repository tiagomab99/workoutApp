export type ExerciseType = 'compound' | 'isolation';

export function restSeconds(type: ExerciseType): number {
  return type === 'compound' ? 180 : 105;
}
