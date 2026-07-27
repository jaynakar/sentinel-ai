import useAnimatedCounter from "../../hooks/useAnimatedCounter";


export default function SummaryCard({
  title,
  value,
  subtitle,
  icon,
}) {
  const animatedValue = useAnimatedCounter(value, 1600);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-400">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {typeof value === "number"
            ? typeof animatedValue === "number"
              ? Number.isInteger(value)
                ? animatedValue.toFixed(0)
                : animatedValue.toFixed(1)
              : value
            : value}

            {(title === "Highest Risk Score" ||
              title === "Model Confidence") && "%"}
          </h2>

        <p className="mt-2 text-sm text-slate-500">
            {subtitle}
        </p>
        </div>

        <div>
          {icon}
        </div>
      </div>
    </div>
  );
}
