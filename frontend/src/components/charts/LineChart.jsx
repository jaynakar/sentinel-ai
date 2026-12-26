/**
 * LineChart.jsx — a lightweight, dependency-free SVG line chart with axes,
 * gridlines, optional area fill and a reference marker line.
 */

export default function LineChart({
  series = [],
  xDomain = [0, 1],
  yDomain = [0, 1],
  xLabel,
  yLabel,
  height = 240,
  formatX = (v) => v,
  formatY = (v) => v,
  marker = null,
  markerLabel,
  gridX = 5,
  gridY = 5,
}) {
  const W = 640;
  const H = height;
  const pad = { top: 16, right: 18, bottom: 30, left: 42 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const sx = (x) =>
    pad.left + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * innerW;
  const sy = (y) =>
    pad.top + innerH - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * innerH;

  const xTicks = Array.from({ length: gridX + 1 }, (_, i) =>
    xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / gridX
  );
  const yTicks = Array.from({ length: gridY + 1 }, (_, i) =>
    yDomain[0] + ((yDomain[1] - yDomain[0]) * i) / gridY
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      {/* Grid */}
      {yTicks.map((t, i) => (
        <g key={`y-${i}`}>
          <line
            x1={pad.left}
            y1={sy(t)}
            x2={W - pad.right}
            y2={sy(t)}
            stroke="rgba(148,163,184,0.1)"
            strokeWidth="1"
          />
          <text
            x={pad.left - 8}
            y={sy(t) + 3}
            textAnchor="end"
            fontSize="10"
            fill="#64748b"
          >
            {formatY(t)}
          </text>
        </g>
      ))}
      {xTicks.map((t, i) => (
        <g key={`x-${i}`}>
          <line
            x1={sx(t)}
            y1={pad.top}
            x2={sx(t)}
            y2={H - pad.bottom}
            stroke="rgba(148,163,184,0.07)"
            strokeWidth="1"
          />
          <text
            x={sx(t)}
            y={H - pad.bottom + 16}
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
          >
            {formatX(t)}
          </text>
        </g>
      ))}

      {/* Axes */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={H - pad.bottom}
        stroke="rgba(148,163,184,0.2)"
      />
      <line
        x1={pad.left}
        y1={H - pad.bottom}
        x2={W - pad.right}
        y2={H - pad.bottom}
        stroke="rgba(148,163,184,0.2)"
      />

      {/* Series */}
      {series.map((s, idx) => {
        const pts = s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ");
        const areaPts =
          s.area === false
            ? null
            : `${sx(s.points[0].x)},${sy(yDomain[0])} ` +
              pts +
              ` ${sx(s.points[s.points.length - 1].x)},${sy(yDomain[0])}`;
        return (
          <g key={idx}>
            {areaPts && (
              <polygon
                points={areaPts}
                fill={s.color}
                fillOpacity={s.fillOpacity ?? 0.1}
              />
            )}
            <polyline
              points={pts}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {s.points.map((p, i) => (
              <circle
                key={i}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r="2.4"
                fill={s.color}
              />
            ))}
          </g>
        );
      })}

      {/* Reference marker */}
      {marker != null && marker >= xDomain[0] && marker <= xDomain[1] && (
        <g>
          <line
            x1={sx(marker)}
            y1={pad.top}
            x2={sx(marker)}
            y2={H - pad.bottom}
            stroke="#22d3ee"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          {markerLabel && (
            <text
              x={sx(marker)}
              y={pad.top - 4}
              textAnchor="middle"
              fontSize="10"
              fill="#22d3ee"
              fontWeight="600"
            >
              {markerLabel}
            </text>
          )}
        </g>
      )}

      {/* Axis labels */}
      {xLabel && (
        <text
          x={pad.left + innerW / 2}
          y={H - 4}
          textAnchor="middle"
          fontSize="10"
          fill="#64748b"
        >
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text
          x={12}
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fontSize="10"
          fill="#64748b"
          transform={`rotate(-90 12 ${pad.top + innerH / 2})`}
        >
          {yLabel}
        </text>
      )}
    </svg>
  );
}
