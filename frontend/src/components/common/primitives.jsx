/**
 * primitives.jsx — reusable surface-level UI building blocks.
 */

export function Card({ children, className = "", raised = false, ...props }) {
  return (
    <div
      className={`surface ${raised ? "surface-raised" : ""} rounded-2xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, subtitle, right }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-sentinel/80">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-semibold tracking-tight text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-mist">{subtitle}</p>
        )}
      </div>
      {right}
    </div>
  );
}

export function Badge({ tone = "default", children, className = "" }) {
  const tones = {
    default: "chip",
    cyan: "chip chip-cyan",
    ok: "chip chip-ok",
    signal: "chip chip-signal",
    amber: "chip chip-amber",
  };
  return <span className={`${tones[tone] || tones.default} ${className}`}>{children}</span>;
}

export function Spinner({ size = 18, className = "" }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ProgressBar({ value = 0, className = "" }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-ink-700/60 ${className}`}>
      <div
        className="progress-fill h-full rounded-full"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {icon && (
        <div className="text-haze opacity-70">{icon}</div>
      )}
      <div>
        <h3 className="text-base font-semibold text-fog">{title}</h3>
        {description && (
          <p className="mt-1 max-w-sm text-sm text-mist">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function StatTile({ label, value, sub, tone = "default", accent }) {
  const accentColor =
    accent ||
    (tone === "signal"
      ? "text-signal"
      : tone === "ok"
      ? "text-ok"
      : tone === "amber"
      ? "text-amber"
      : "text-sentinel");
  return (
    <div className="surface rounded-xl p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-haze">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-semibold tabular-nums ${accentColor}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-mist">{sub}</p>}
    </div>
  );
}

export function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="inline-flex rounded-lg border border-ink-600/50 bg-ink-900/60 p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
            value === opt.value
              ? "bg-sentinel text-ink-950"
              : "text-mist hover:text-fog"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
