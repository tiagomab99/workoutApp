import { autoRegulation } from './autoRegulation';

test('high soreness reduces volume', () => {
  expect(autoRegulation({ soreness: 4, energy: 3, sleep: 3, motivation: 3 })).toEqual({
    delta: -1,
    text: 'High soreness or low recovery signals. Consider reducing one working set today.',
  });
});

test('low energy reduces volume', () => {
  expect(autoRegulation({ soreness: 2, energy: 2, sleep: 3, motivation: 3 })).toEqual({
    delta: -1,
    text: 'High soreness or low recovery signals. Consider reducing one working set today.',
  });
});

test('low sleep reduces volume', () => {
  expect(autoRegulation({ soreness: 2, energy: 3, sleep: 2, motivation: 3 })).toEqual({
    delta: -1,
    text: 'High soreness or low recovery signals. Consider reducing one working set today.',
  });
});

test('strong recovery across the board increases volume', () => {
  expect(autoRegulation({ soreness: 1, energy: 4, sleep: 4, motivation: 4 })).toEqual({
    delta: 1,
    text: 'Strong recovery across the board. Consider adding one working set today.',
  });
});

test('typical recovery changes nothing', () => {
  expect(autoRegulation({ soreness: 2, energy: 3, sleep: 3, motivation: 3 })).toEqual({
    delta: 0,
    text: 'Recovery looks typical. Proceed as planned.',
  });
});

test('a partial "strong recovery" match (motivation too low) falls through to typical', () => {
  expect(autoRegulation({ soreness: 1, energy: 4, sleep: 4, motivation: 3 })).toEqual({
    delta: 0,
    text: 'Recovery looks typical. Proceed as planned.',
  });
});
