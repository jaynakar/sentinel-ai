import { Menu, Activity, Cpu, FlaskConical } from "lucide-react";
import { useApp } from "../../lib/useApp";

export default function Topbar({ title, subtitle, onMenu }) {
  const { status } = useApp();

  const isResearch = status?.active_model === "original_research";
  const modelLabel = isResearch
    ? "Original Research Model"
    : status?.experimental_trained
    ? "Experimental Model"
    : "No model";

  return (
    <header className="sticky top-0 z-30 border-b border-ink-700/50 bg-ink-950/70 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          onClick={onMenu}
          className="rounded-md p-2 text-mist hover:bg-ink-800 hover:text-fog lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs text-mist">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-lg border border-ink-700/60 bg-ink-850/60 px-3 py-1.5 sm:flex">
            <Cpu size={14} className="text-sentinel/80" />
            <span className="text-[11px] font-medium text-mist">
              {status?.trained ? `${status.feature_count} features` : "No model"}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-ink-700/60 bg-ink-850/60 px-3 py-1.5">
            {isResearch ? (
              <FlaskConical size={14} className="text-sentinel/80" />
            ) : (
              <Cpu size={14} className="text-sentinel/80" />
            )}
            <span className="text-[11px] font-medium text-fog">{modelLabel}</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-ink-700/60 bg-ink-850/60 px-3 py-1.5">
            <Activity
              size={14}
              className={status?.trained ? "text-ok" : "text-amber"}
            />
            <span
              className={`text-[11px] font-medium ${
                status?.trained ? "text-ok" : "text-amber"
              }`}
            >
              {status?.trained ? "Online" : "Idle"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
