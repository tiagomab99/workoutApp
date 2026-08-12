import { restSeconds } from './restSeconds';

test('compound exercises rest 180 seconds', () => {
  expect(restSeconds('compound')).toBe(180);
});

test('isolation exercises rest 105 seconds', () => {
  expect(restSeconds('isolation')).toBe(105);
});
