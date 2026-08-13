import Svg, { Circle, G } from 'react-native-svg';
import { colors } from '../theme/tokens';

export type DonutSegment = { value: number; color: string };

type DonutChartProps = {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
};

// Renders `segments` as stacked SVG arc strokes around a shared circle
// (Plan.md §10's macros() donut — "two stacked SVG arc strokes", generalized
// here to however many segments the caller passes, since macros() computes
// three percentages (protein/carbs/fat), not two; there's no CSS
// conic-gradient in RN). An all-zero total (no entries logged) draws a
// single neutral track ring instead of dividing by zero.
export function DonutChart({ segments, size = 120, strokeWidth = 14 }: DonutChartProps) {
  const center = size / 2;
  const radius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  let drawnSoFar = 0;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Arcs are drawn starting at 3 o'clock by default; rotating the group
          -90deg around the center starts them at 12 o'clock instead. */}
      <G rotation={-90} originX={center} originY={center}>
        {total === 0 ? (
          <Circle cx={center} cy={center} r={radius} stroke={colors.trackBg} strokeWidth={strokeWidth} fill="none" />
        ) : (
          segments.map((segment, index) => {
            const dashLength = (segment.value / total) * circumference;
            const dashOffset = -drawnSoFar;
            drawnSoFar += dashLength;
            return (
              <Circle
                key={index}
                cx={center}
                cy={center}
                r={radius}
                stroke={segment.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                strokeDashoffset={dashOffset}
              />
            );
          })
        )}
      </G>
    </Svg>
  );
}
