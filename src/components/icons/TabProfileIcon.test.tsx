import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { TabProfileIcon } from './TabProfileIcon';

test('renders the exact head circle and shoulders path from Plan.md §8', async () => {
  const { toJSON } = await render(<TabProfileIcon />);
  const [circle] = findSvgNodes(toJSON(), 'RNSVGCircle');
  expect({ cx: circle.props.cx, cy: circle.props.cy, r: circle.props.r }).toEqual({ cx: 12, cy: 8, r: 4 });

  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M4 20c0-4 4-6 8-6s8 2 8 6']);
});
