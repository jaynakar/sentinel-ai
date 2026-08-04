import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Settings,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import logo from "../../assets/sentinel-logo-horizontal.png";


const menuItems = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    path: "/",
  },
  {
    icon: BarChart3,
    label: "Analytics",
    path: "/analytics",
  },
  {
    icon: FileText,
    label: "Reports",
    path: "/reports",
  },
  {
    icon: Settings,
    label: "Settings",
    path: "/settings",
  },
];

export default function Sidebar() {
  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="flex justify-center items-center py-6 border-b border-slate-800">

        <div>
            <img
                src={logo}
                alt="Sentinel AI"
                className="w-58 h-auto"
            />
        </div>
      </div>

      <nav className="flex-1 p-5">
        <ul className="space-y-3">
          {menuItems.map(({ icon: Icon, label, path }) => (
            <li key={label}>
              <NavLink
                  to={path}
                  className={({ isActive }) =>
                      `flex w-full items-center gap-3 rounded-xl px-4 py-3 transition-all duration-300 ${
                          isActive
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                              : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`
                  }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}