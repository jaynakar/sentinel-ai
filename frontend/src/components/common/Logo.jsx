/**
 * Logo — Sentinel AI brand mark.
 *
 * An original "detection aperture" identity: a precision hexagonal frame
 * enclosing concentric detection rings, a sweeping scan sector and a glowing
 * core node. It evokes surveillance, anomaly detection and neural
 * precision — deliberately avoiding a generic shield icon.
 */

export default function Logo({
  size = 36,
  className = "",
  withWordmark = false,
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Sentinel AI logo"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="sent-sweep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="sent-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="55%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </radialGradient>
          <radialGradient id="sent-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Hexagonal precision frame */}
        <path
          d="M32 4 L55.27 18 L55.27 46 L32 60 L8.73 46 L8.73 18 Z"
          stroke="url(#sent-sweep)"
          strokeWidth="2"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Outer detection ring */}
        <circle
          cx="32"
          cy="32"
          r="20"
          stroke="#22d3ee"
          strokeOpacity="0.35"
          strokeWidth="1"
          fill="none"
        />
        {/* Inner detection ring */}
        <circle
          cx="32"
          cy="32"
          r="12.5"
          stroke="#22d3ee"
          strokeOpacity="0.5"
          strokeWidth="1"
          fill="none"
        />

        {/* Glow halo behind core */}
        <circle cx="32" cy="32" r="16" fill="url(#sent-glow)" />

        {/* Sweeping scan sector */}
        <path
          d="M32 32 L32 14 A18 18 0 0 1 48.18 23 Z"
          fill="url(#sent-sweep)"
          fillOpacity="0.28"
        />

        {/* Core node */}
        <circle cx="32" cy="32" r="5.5" fill="url(#sent-core)" />
        <circle cx="32" cy="32" r="2" fill="#0b1220" />

        {/* Vertex detection ticks */}
        {[
          [32, 4],
          [55.27, 18],
          [55.27, 46],
          [32, 60],
          [8.73, 46],
          [8.73, 18],
        ].map(([x, y], i) => {
          const cx = 32;
          const cy = 32;
          const dx = x - cx;
          const dy = y - cy;
          const len = Math.hypot(dx, dy);
          const nx = (dx / len) * 6;
          const ny = (dy / len) * 6;
          return (
            <line
              key={i}
              x1={x - (dx / len) * 4}
              y1={y - (dy / len) * 4}
              x2={x - nx}
              y2={y - ny}
              stroke="#22d3ee"
              strokeOpacity="0.7"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {withWordmark && (
        <div className="leading-none">
          <span className="block text-[15px] font-semibold tracking-[0.14em] text-white">
            SENTINEL
          </span>
          <span className="block text-[9px] font-medium tracking-[0.42em] text-cyan-400/80">
            AI
          </span>
        </div>
      )}
    </div>
  );
}
