import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../test-utils/svgTree';
import { LineChart } from './LineChart';

test('draws the same trend line as Sparkline for the given values', async () => {
  const { toJSON } = await render(<LineChart values={[10, 20, 30]} width={100} height={50} />);
  const [path] = findSvgNodes(toJSON(), 'RNSVGPath');
  expect(path.props.d).toBe('M0 50 50 25 100 0');
});

test('renders one dot per data point', async () => {
  const { toJSON } = await render(<LineChart values={[10, 20, 30]} width={100} height={50} />);
  const dots = findSvgNodes(toJSON(), 'RNSVGCircle');
  expect(dots).toHaveLength(3);
});

test('renders no dots for an empty series', async () => {
  const { toJSON } = await render(<LineChart values={[]} />);
  expect(findSvgNodes(toJSON(), 'RNSVGCircle')).toHaveLength(0);
});

test('applies the same given color to both the line and the dots', async () => {
  // react-native-svg pre-processes color props into a native payload rather
  // than the raw hex string (unlike Sparkline's Svg-level `stroke`, which
  // testing-library still reports as the literal prop) — compare the two
  // processed values against each other instead of against a literal.
  const { toJSON } = await render(<LineChart values={[1, 2]} color="#ec3013" />);
  const [path] = findSvgNodes(toJSON(), 'RNSVGPath');
  const [dot] = findSvgNodes(toJSON(), 'RNSVGCircle');
  expect(path.props.stroke).toEqual(dot.props.fill);
});
