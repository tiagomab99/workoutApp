import type { Mesocycle } from '../db/types';

const HYPERTROPHY_SCHEDULE = [3, 2, 1, 0];
const STRENGTH_SCHEDULE = [4, 3, 2, 1];

export type MesocycleForRir = Pick<Mesocycle, 'week' | 'deload_week' | 'rir_schedule'>;

// The deload week always targets RIR 4 regardless of schedule/progress;
// otherwise the target ramps down (harder) week over week, holding at the
// schedule's last value once the mesocycle runs longer than the schedule.
export function getTargetRIR(mesocycle: MesocycleForRir): number {
  if (mesocycle.week === mesocycle.deload_week) {
    return 4;
  }
  const schedule = mesocycle.rir_schedule === 'strength' ? STRENGTH_SCHEDULE : HYPERTROPHY_SCHEDULE;
  const index = Math.min(mesocycle.week - 1, schedule.length - 1);
  return schedule[index];
}
