import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { TabProgressIcon } from './TabProgressIcon';

test('renders the exact trend-line polylines from Plan.md §8', async () => {
  // react-native-svg renders <Polyline points="..."> as a path with "M" + the
  // same space-separated coordinates.
  const { toJSON } = await render(<TabProgressIcon />);
  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M3 17 9 11 13 15 21 7', 'M15 7 21 7 21 13']);
});
