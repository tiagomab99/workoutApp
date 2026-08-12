import { Animated } from 'react-native';
import { render } from '@testing-library/react-native';
import { findSvgNodes } from '../../test-utils/svgTree';
import { ChevronExpandIcon } from './ChevronExpandIcon';

// The animated mount takes noticeably longer than the default 5s test
// timeout in this environment (~5s just to settle Animated.View), not a hang.
const TIMEOUT = 20000;

test(
  'renders the exact chevron path data from Plan.md §8',
  async () => {
    const rotation = new Animated.Value(0);
    const { toJSON } = await render(<ChevronExpandIcon rotation={rotation} />);
    const paths = findSvgNodes(toJSON(), 'RNSVGPath').map((n) => n.props.d);
    expect(paths).toEqual(['M6 9 12 15 18 9']);
  },
  TIMEOUT
);

test(
  'renders the rotation the caller drives, without owning any animation state itself',
  async () => {
    const rotation = new Animated.Value(1);
    const { toJSON } = await render(<ChevronExpandIcon rotation={rotation} />);
    const tree = toJSON();
    expect(tree?.props.style.transform).toEqual([{ rotate: '180deg' }]);
  },
  TIMEOUT
);
