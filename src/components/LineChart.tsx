import Svg, { Circle, Polyline } from 'react-native-svg';
import { sparklinePoints } from '../domain/sparkline';
import { colors } from '../theme/tokens';

type LineChartProps = {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
};

const POINT_RADIUS = 3;

// A trend line with a dot per data point, built on the same min/max
// normalization as Sparkline (domain/sparkline.ts) — used wherever a trend
// needs individual points to be readable (Progress > Analytics' 1RM trend,
// Profile > Body Weight's chart, Plan.md §11 phases 8/9), as opposed to
// Sparkline's glance-only line (Dashboard's Recent Progress card).
export function LineChart({ values, width = 280, height = 120, color = colors.accent }: LineChartProps) {
  const points = sparklinePoints(values, width, height);
  const coordinates = points.length === 0 ? [] : points.split(' ').map((point) => point.split(',').map(Number));

  return (
    <Svg width={width} height={height} fill="none">
      <Polyline points={points} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {coordinates.map(([x, y], index) => (
        <Circle key={index} cx={x} cy={y} r={POINT_RADIUS} fill={color} />
      ))}
    </Svg>
  );
}
