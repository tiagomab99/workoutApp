import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../test-utils/svgTree';
import { Sparkline } from './Sparkline';

test('renders a polyline with the normalized points for the given values', async () => {
  const { toJSON } = await render(<Sparkline values={[10, 20, 30]} width={100} height={50} />);
  const [path] = findSvgNodes(toJSON(), 'RNSVGPath');
  // <Polyline points="..."> renders as a path with "M" + the same coordinates,
  // space-separated regardless of the comma-separated input (react-native-svg
  // normalizes the points list on render).
  expect(path.props.d).toBe('M0 50 50 25 100 0');
});

test('applies the given color as the stroke', async () => {
  const { toJSON } = await render(<Sparkline values={[1, 2]} color="#ec3013" />);
  const [svg] = findSvgNodes(toJSON(), 'RNSVGSvgView');
  expect(svg.props.stroke).toBe('#ec3013');
});
