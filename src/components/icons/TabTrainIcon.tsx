import Svg, { Rect } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

// Filled, not stroked — the only tab icon that is (Plan.md §8).
export function TabTrainIcon({ size = 24, color = colors.textFaint }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Rect x={1.5} y={9} width={3} height={6} rx={1} />
      <Rect x={19.5} y={9} width={3} height={6} rx={1} />
      <Rect x={5.5} y={7} width={2} height={10} rx={1} />
      <Rect x={16.5} y={7} width={2} height={10} rx={1} />
      <Rect x={7.5} y={11} width={9} height={2} />
    </Svg>
  );
}
