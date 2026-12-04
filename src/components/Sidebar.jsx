import { NavLink, Link } from "react-router-dom";
import { LayoutDashboard, Bike, Users, ShoppingBag, ArrowLeft, Radio } from "lucide-react";

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/bicycles", label: "Fleet", icon: Bike },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800/80 h-screen p-5 hidden lg:flex flex-col shadow-sm justify-between select-none">
      <div>
        <div className="mb-6 px-3 pt-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <h2 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
              DAM TOURS Admin
            </h2>
          </div>
          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            Live
          </span>
        </div>

        <ul className="space-y-1.5">
          {items.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/admin"}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/15 via-emerald-500/10 to-transparent text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shadow-sm shadow-emerald-500/10 font-extrabold translate-x-1"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:translate-x-1"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-emerald-500 rounded-r-full shadow-sm shadow-emerald-500/80" />
                    )}
                    <Icon
                      className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                        isActive ? "text-emerald-500" : "text-slate-400 dark:text-slate-500 group-hover:text-emerald-500"
                      }`}
                    />
                    <span className="tracking-tight">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-all duration-200 group"
        >
          <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Website</span>
        </Link>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Radio size={14} className="text-emerald-500 animate-pulse" />
            <div>
              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">DAM TOURS Hub</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Udawalawe 70190</p>
            </div>
          </div>
          <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500"></span>
        </div>
      </div>
    </aside>
  );
}
