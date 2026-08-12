import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { TabTrainIcon } from './TabTrainIcon';

test('renders the exact barbell rects from Plan.md §8', async () => {
  const { toJSON } = await render(<TabTrainIcon color="#ec3013" />);
  const rects = findSvgNodes(toJSON(), 'RNSVGRect').map((n) => ({
    x: n.props.x,
    y: n.props.y,
    width: n.props.width,
    height: n.props.height,
    rx: n.props.rx,
  }));
  expect(rects).toEqual([
    { x: 1.5, y: 9, width: 3, height: 6, rx: 1 },
    { x: 19.5, y: 9, width: 3, height: 6, rx: 1 },
    { x: 5.5, y: 7, width: 2, height: 10, rx: 1 },
    { x: 16.5, y: 7, width: 2, height: 10, rx: 1 },
    { x: 7.5, y: 11, width: 9, height: 2, rx: undefined },
  ]);
});

test('is filled, not stroked, with the given color', async () => {
  const { toJSON } = await render(<TabTrainIcon color="#ec3013" />);
  const [svg] = findSvgNodes(toJSON(), 'RNSVGSvgView');
  expect(svg.props.fill).toBe('#ec3013');
});
