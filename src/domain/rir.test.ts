import { getTargetRIR } from './rir';

test('deload week always targets RIR 4, regardless of schedule', () => {
  expect(getTargetRIR({ week: 3, deload_week: 3, rir_schedule: 'hypertrophy' })).toBe(4);
  expect(getTargetRIR({ week: 3, deload_week: 3, rir_schedule: 'strength' })).toBe(4);
});

test('hypertrophy schedule ramps 3,2,1,0 across weeks 1-4', () => {
  expect(getTargetRIR({ week: 1, deload_week: 5, rir_schedule: 'hypertrophy' })).toBe(3);
  expect(getTargetRIR({ week: 2, deload_week: 5, rir_schedule: 'hypertrophy' })).toBe(2);
  expect(getTargetRIR({ week: 3, deload_week: 5, rir_schedule: 'hypertrophy' })).toBe(1);
  expect(getTargetRIR({ week: 4, deload_week: 5, rir_schedule: 'hypertrophy' })).toBe(0);
});

test('strength schedule ramps 4,3,2,1 across weeks 1-4', () => {
  expect(getTargetRIR({ week: 1, deload_week: 5, rir_schedule: 'strength' })).toBe(4);
  expect(getTargetRIR({ week: 2, deload_week: 5, rir_schedule: 'strength' })).toBe(3);
  expect(getTargetRIR({ week: 3, deload_week: 5, rir_schedule: 'strength' })).toBe(2);
  expect(getTargetRIR({ week: 4, deload_week: 5, rir_schedule: 'strength' })).toBe(1);
});

test('holds at the schedule\'s last value once past its length', () => {
  expect(getTargetRIR({ week: 6, deload_week: 10, rir_schedule: 'hypertrophy' })).toBe(0);
  expect(getTargetRIR({ week: 6, deload_week: 10, rir_schedule: 'strength' })).toBe(1);
});
