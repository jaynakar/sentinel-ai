import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Database,
  BrainCircuit,
  Gauge,
  Radar,
  FileText,
  Home,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { useApp } from "../../lib/useApp";

const NAV = [
  { to: "/", label: "Overview", icon: Home, end: true },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/dataset", label: "Dataset", icon: Database },
  { to: "/training", label: "Training", icon: BrainCircuit },
  { to: "/performance", label: "Performance", icon: Gauge },
  { to: "/investigation", label: "Investigation", icon: Radar },
  { to: "/reports", label: "Reports", icon: FileText },
];

export default function Sidebar({ open, onClose }) {
  const { status } = useApp();
  const trained = status?.trained;
  const isResearch = status?.active_model === "original_research";
  const statusText = isResearch
    ? "Original research model"
    : trained
    ? "Experimental model"
    : "Model untrained";

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-ink-700/60 bg-ink-900/80 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-6 py-5">
          <NavLink to="/" onClick={onClose}>
            <Logo size={34} withWordmark />
          </NavLink>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-mist hover:bg-ink-800 hover:text-fog lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Status pill */}
        <div className="px-6 pb-4">
          <div className="flex items-center gap-2 rounded-lg border border-ink-700/60 bg-ink-850/60 px-3 py-2">
            <span
              className={`relative flex h-2 w-2 ${
                trained ? "text-ok" : "text-amber"
              }`}
            >
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                  trained ? "bg-ok" : "bg-amber"
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  trained ? "bg-ok" : "bg-amber"
                }`}
              />
            </span>
            <span className="text-[11px] font-medium text-mist">
              {trained ? statusText : "Model untrained"}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-sentinel/10 text-sentinel shadow-[inset_0_0_0_1px] shadow-sentinel/30"
                    : "text-mist hover:bg-ink-800/60 hover:text-fog"
                }`
              }
            >
              <Icon size={18} className="shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-ink-700/60 px-6 py-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-haze">
            Sentinel AI · v2.0
          </p>
          <p className="mt-1 text-[11px] text-haze/70">
            Hybrid · Autoencoder + XGBoost
          </p>
        </div>
      </aside>
    </>
  );
}
