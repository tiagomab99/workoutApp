import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { CheckIcon } from './CheckIcon';

test('renders the exact checkmark path data from Plan.md §8', async () => {
  const { toJSON } = await render(<CheckIcon />);
  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M20 6 9 17 4 12']);
});

test('uses a 2.5 stroke width, thicker than the other line icons', async () => {
  const { toJSON } = await render(<CheckIcon />);
  const [svg] = findSvgNodes(toJSON(), 'RNSVGSvgView');
  expect(svg.props.strokeWidth).toBe(2.5);
});
