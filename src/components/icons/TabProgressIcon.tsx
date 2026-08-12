import Svg, { Polyline } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

export function TabProgressIcon({ size = 24, color = colors.textFaint }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="3 17 9 11 13 15 21 7" />
      <Polyline points="15 7 21 7 21 13" />
    </Svg>
  );
}
