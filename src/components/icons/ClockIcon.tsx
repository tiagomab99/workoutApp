import Svg, { Circle, Polyline } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

export function ClockIcon({ size = 24, color = colors.textFaint }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={12} r={9} />
      <Polyline points="12 7 12 12 15 14" />
    </Svg>
  );
}
