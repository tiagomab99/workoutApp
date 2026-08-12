import Svg, { Polyline } from 'react-native-svg';
import { sparklinePoints } from '../domain/sparkline';
import { colors } from '../theme/tokens';

type SparklineProps = {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
};

export function Sparkline({ values, width = 120, height = 40, color = colors.accent }: SparklineProps) {
  return (
    <Svg width={width} height={height} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Polyline points={sparklinePoints(values, width, height)} />
    </Svg>
  );
}
