import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { TabNutritionIcon } from './TabNutritionIcon';

test('renders the exact cup path data from Plan.md §8', async () => {
  const { toJSON } = await render(<TabNutritionIcon />);
  const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
  expect(paths).toEqual(['M18 8h1a4 4 0 010 8h-1', 'M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4z']);
});

test('renders the three steam lines', async () => {
  const { toJSON } = await render(<TabNutritionIcon />);
  const lines = findSvgNodes(toJSON(), 'RNSVGLine').map((n) => ({
    x1: n.props.x1,
    y1: n.props.y1,
    x2: n.props.x2,
    y2: n.props.y2,
  }));
  expect(lines).toEqual([
    { x1: 6, y1: 1, x2: 6, y2: 4 },
    { x1: 10, y1: 1, x2: 10, y2: 4 },
    { x1: 14, y1: 1, x2: 14, y2: 4 },
  ]);
});
