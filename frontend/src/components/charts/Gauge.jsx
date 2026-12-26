/**
 * Gauge.jsx — a radial arc gauge for a 0–1 metric.
 */

export default function Gauge({
  value = 0,
  label,
  size = 150,
  thickness = 12,
  color = "#22d3ee",
}) {
  const v = Math.max(0, Math.min(1, value));
  const startAngle = 135;
  const endAngle = 405; // 270° sweep
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size - thickness) / 2;

  const polar = (angle, r) => {
    const rad = (angle * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };

  const [sx, sy] = polar(startAngle, radius);
  const [ex, ey] = polar(endAngle, radius);
  const largeArc = 1;

  const [vx, vy] = polar(startAngle + (endAngle - startAngle) * v, radius);

  const trackPath = `M ${sx} ${sy} A ${radius} ${radius} 0 ${largeArc} 1 ${ex} ${ey}`;
  const valuePath = `M ${sx} ${sy} A ${radius} ${radius} 0 ${largeArc} 1 ${vx} ${vy}`;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <path
          d={trackPath}
          fill="none"
          stroke="rgba(148,163,184,0.12)"
          strokeWidth={thickness}
          strokeLinecap="round"
        />
        <path
          d={valuePath}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeLinecap="round"
          style={{ transition: "all 0.6s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="-mt-[38%] flex flex-col items-center">
        <span className="text-2xl font-semibold tabular-nums text-white">
          {(v * 100).toFixed(1)}%
        </span>
        {label && (
          <span className="text-[10px] uppercase tracking-wider text-haze">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
