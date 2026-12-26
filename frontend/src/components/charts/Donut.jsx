/**
 * Donut.jsx — a minimal SVG donut chart with a centre label.
 */

export default function Donut({
  segments = [],
  size = 160,
  thickness = 18,
  centerLabel,
  centerSub,
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * radius;

  const arcs = segments.map((s, i) => {
    const fraction = s.value / total;
    const dash = fraction * circ;
    // Cumulative offset of all preceding segments (immutable computation).
    const prevSum = segments
      .slice(0, i)
      .reduce((sum, x) => sum + x.value, 0);
    const dashoffset = -(prevSum / total) * circ;
    return (
      <circle
        key={i}
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={s.color}
        strokeWidth={thickness}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={dashoffset}
        strokeLinecap="butt"
        transform={`rotate(-90 ${cx} ${cy})`}
      />
    );
  });

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.1)"
          strokeWidth={thickness}
        />
        {arcs}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums text-white">
          {centerLabel}
        </span>
        {centerSub && (
          <span className="text-[10px] uppercase tracking-wider text-haze">
            {centerSub}
          </span>
        )}
      </div>
    </div>
  );
}
