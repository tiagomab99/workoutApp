import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { BellIcon } from './BellIcon';

test('renders the exact bell path data from Plan.md §8', async () => {
  const { toJSON } = await render(<BellIcon />);
  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9', 'M13.73 21a2 2 0 01-3.46 0']);
});

test('omits the unread dot by default', async () => {
  const { queryByTestId } = await render(<BellIcon />);
  expect(queryByTestId('bell-unread-dot')).toBeNull();
});

test('renders the unread dot when unread is true', async () => {
  const { getByTestId } = await render(<BellIcon unread />);
  expect(getByTestId('bell-unread-dot')).toBeTruthy();
});
