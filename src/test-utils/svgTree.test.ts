import type { JsonElement } from 'test-renderer';
import { findSvgNodes } from './svgTree';

// Cast used because the real JsonElement type carries an internal $$typeof
// symbol from react-test-renderer's JSON format, irrelevant to this fixture.
const tree = {
  type: 'RNSVGSvgView',
  props: {},
  children: [
    {
      type: 'RNSVGGroup',
      props: {},
      children: [
        { type: 'RNSVGPath', props: { d: 'M1 1' }, children: [] },
        { type: 'RNSVGPath', props: { d: 'M2 2' }, children: [] },
        { type: 'RNSVGCircle', props: { cx: 1, cy: 1, r: 1 }, children: [] },
      ],
    },
  ],
} as unknown as JsonElement;

test('collects nodes matching the given type at any depth', () => {
  expect(findSvgNodes(tree, 'RNSVGPath').map((n) => n.props.d)).toEqual(['M1 1', 'M2 2']);
});

test('returns an empty array when no node matches', () => {
  expect(findSvgNodes(tree, 'RNSVGRect')).toEqual([]);
});

test('handles a null tree', () => {
  expect(findSvgNodes(null, 'RNSVGPath')).toEqual([]);
});
