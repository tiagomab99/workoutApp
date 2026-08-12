import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { ClockIcon } from './ClockIcon';

test('renders the exact clock-face circle and hands from Plan.md §8', async () => {
  const { toJSON } = await render(<ClockIcon />);
  const [circle] = findSvgNodes(toJSON(), 'RNSVGCircle');
  expect({ cx: circle.props.cx, cy: circle.props.cy, r: circle.props.r }).toEqual({ cx: 12, cy: 12, r: 9 });

  // <Polyline points="..."> renders as a path with "M" + the same coordinates.
  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M12 7 12 12 15 14']);
});
