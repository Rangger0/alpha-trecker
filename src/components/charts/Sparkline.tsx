interface SparklineProps {
  /** Values to plot, in order. */
  values: number[];
  /** Stroke color as any CSS color; defaults to the theme accent. */
  color?: string;
  /** Fill under the line with the theme accent-soft wash. */
  area?: boolean;
  width?: number;
  height?: number;
  strokeWidth?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Tiny dependency-free SVG sparkline. No recharts, no animation library:
 * a plain polyline (+ optional soft area fill) drawn from `values`.
 * Colors come from the theme CSS variables, so it follows the active theme.
 */
export function Sparkline({
  values,
  color = "var(--accent)",
  area = false,
  width = 320,
  height = 48,
  strokeWidth = 2,
  className,
  ariaLabel,
}: SparklineProps) {
  if (!values || values.length === 0) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padX = 4;
  const padY = 4;

  const points = values.map((value, index) => {
    const x =
      values.length === 1
        ? width / 2
        : padX + (index / (values.length - 1)) * (width - padX * 2);
    const y = height - padY - ((value - min) / range) * (height - padY * 2);
    return [x, y] as const;
  });

  const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath =
    points.length > 1
      ? `M ${points[0][0].toFixed(1)},${height} ` +
        points.map(([x, y]) => `L ${x.toFixed(1)},${y.toFixed(1)}`).join(" ") +
        ` L ${points[points.length - 1][0].toFixed(1)},${height} Z`
      : "";
  const [lastX, lastY] = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label={ariaLabel ?? "Trend sparkline"}
    >
      {area && areaPath ? (
        <path d={areaPath} fill="var(--accent-soft)" stroke="none" />
      ) : null}
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r={strokeWidth + 1.5} fill={color} />
    </svg>
  );
}
