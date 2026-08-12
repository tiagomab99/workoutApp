import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { TabDashboardIcon } from './TabDashboardIcon';

test('renders the exact house path data from Plan.md §8', async () => {
  const { toJSON } = await render(<TabDashboardIcon color="#ec3013" />);
  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M3 10l9-7 9 7', 'M5 10v9a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1v-9']);
});

test('applies the given color as the stroke', async () => {
  const { toJSON } = await render(<TabDashboardIcon color="#ec3013" />);
  const [svg] = findSvgNodes(toJSON(), 'RNSVGSvgView');
  expect(svg.props.stroke).toBe('#ec3013');
});
