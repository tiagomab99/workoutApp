import Svg, { Line, Path } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

export function TabNutritionIcon({ size = 24, color = colors.textFaint }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18 8h1a4 4 0 010 8h-1" />
      <Path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4z" />
      <Line x1={6} y1={1} x2={6} y2={4} />
      <Line x1={10} y1={1} x2={10} y2={4} />
      <Line x1={14} y1={1} x2={14} y2={4} />
    </Svg>
  );
}
