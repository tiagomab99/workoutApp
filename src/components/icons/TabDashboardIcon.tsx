import Svg, { Path } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

export function TabDashboardIcon({ size = 24, color = colors.textFaint }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3 10l9-7 9 7" />
      <Path d="M5 10v9a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1v-9" />
    </Svg>
  );
}
