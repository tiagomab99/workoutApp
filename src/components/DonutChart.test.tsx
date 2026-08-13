import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../test-utils/svgTree';
import { DonutChart } from './DonutChart';

test('draws one arc per segment', async () => {
  const { toJSON } = await render(
    <DonutChart
      segments={[
        { value: 50, color: '#ec3013' },
        { value: 30, color: '#ff9783' },
        { value: 20, color: '#ffffff' },
      ]}
    />
  );
  expect(findSvgNodes(toJSON(), 'RNSVGCircle')).toHaveLength(3);
});

test('splits the circumference proportionally to each segment\'s share of the total', async () => {
  const { toJSON } = await render(
    <DonutChart size={100} strokeWidth={10} segments={[{ value: 1, color: '#ec3013' }, { value: 3, color: '#ff9783' }]} />
  );
  const [first, second] = findSvgNodes(toJSON(), 'RNSVGCircle');
  const radius = 50 - 10 / 2;
  const circumference = 2 * Math.PI * radius;

  const firstDash = Number(String(first.props.strokeDasharray).split(',')[0]);
  const secondDash = Number(String(second.props.strokeDasharray).split(',')[0]);

  expect(firstDash).toBeCloseTo(circumference * 0.25);
  expect(secondDash).toBeCloseTo(circumference * 0.75);
});

test('draws a single neutral track ring instead of dividing by zero when every value is 0', async () => {
  const { toJSON } = await render(<DonutChart segments={[{ value: 0, color: '#ec3013' }]} />);
  expect(findSvgNodes(toJSON(), 'RNSVGCircle')).toHaveLength(1);
});
