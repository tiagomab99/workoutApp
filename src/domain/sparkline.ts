// Min/max-normalizes `values` into an SVG <polyline points="..."> string of
// `width` x `height`. y is flipped (0 at top) to match SVG's coordinate
// system, so the highest value sits at the top of the sparkline.
export function sparklinePoints(values: number[], width: number, height: number): string {
  if (values.length === 0) {
    return '';
  }
  if (values.length === 1) {
    // A single point has no range to normalize against — draw it as a flat
    // line across the full width instead of a single dot.
    return `0,${height / 2} ${width},${height / 2}`;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const isFlat = min === max; // avoid divide-by-zero when every value is equal
  const stepX = width / (values.length - 1);

  return values
    .map((value, i) => {
      const x = i * stepX;
      const y = isFlat ? height / 2 : height - ((value - min) / (max - min)) * height;
      return `${x},${y}`;
    })
    .join(' ');
}
