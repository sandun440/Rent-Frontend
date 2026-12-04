import { Link, useNavigate } from "react-router-dom";
import { Bike, Menu, X, LogOut, User as UserIcon, Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm dark:shadow-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/25">
              <Bike className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight uppercase leading-none text-slate-900 dark:text-white">
                DAM <span className="text-emerald-500">TOURS</span>
              </h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-[0.16em] mt-0.5">
                Bicycle & Vehicle Rentals
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6">
            {[
              { href: "/", label: "Home" },
              { href: "/#packages", label: "Packages" },
              { href: "/#fleet", label: "Fleet" },
              { href: "/#experience", label: "Why Us" },
              { href: "/#reviews", label: "Reviews" },
              { href: "/#contact", label: "Contact" },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-xs font-bold uppercase tracking-widest"
              >
                {link.label}
              </a>
            ))}

            {user ? (
              <div className="flex items-center gap-3">
                {user.type === "admin" && (
                  <Link
                    to="/admin"
                    className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition font-bold text-xs uppercase"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-xs font-bold"
                >
                  <UserIcon size={14} className="text-emerald-500" />
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-slate-100 dark:bg-slate-800/60 hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-bold text-xs uppercase"
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition font-bold text-xs uppercase tracking-wider px-3 py-2"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-500/25 font-black text-xs uppercase tracking-wider"
                >
                  Book / Join
                </Link>
              </div>
            )}

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark/light mode"
              className={`relative w-14 h-7 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                isDark
                  ? "bg-slate-700 border border-slate-600"
                  : "bg-slate-200 border border-slate-300"
              }`}
            >
              <span
                className={`absolute top-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
                  isDark ? "left-7 bg-emerald-500" : "left-0.5 bg-white"
                }`}
              >
                {isDark
                  ? <Moon size={13} className="text-white" />
                  : <Sun size={13} className="text-amber-500" />}
              </span>
            </button>
          </nav>

          {/* Mobile: theme toggle + hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`p-2.5 rounded-xl border transition-all ${
                isDark
                  ? "bg-slate-800 border-slate-700 text-emerald-400"
                  : "bg-amber-50 border-amber-200 text-amber-500"
              }`}
            >
              {isDark ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition-all"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav className="md:hidden border-t border-slate-200 dark:border-slate-800 flex flex-col space-y-1 px-4 py-5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-300">
            {[
              { href: "/", label: "Home" },
              { href: "/#packages", label: "Tour Packages" },
              { href: "/#fleet", label: "Vehicle Fleet" },
              { href: "/#experience", label: "Why DAM TOURS" },
              { href: "/#reviews", label: "Reviews" },
              { href: "/#contact", label: "Contact" },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-sm font-bold uppercase tracking-widest transition-colors"
              >
                {link.label}
              </a>
            ))}

            {user ? (
              <>
                {user.type === "admin" && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="text-emerald-600 dark:text-emerald-400 py-3 border-b border-slate-100 dark:border-slate-800 text-sm font-bold uppercase"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="text-slate-700 dark:text-slate-200 py-3 border-b border-slate-100 dark:border-slate-800 text-sm font-bold flex items-center gap-2"
                >
                  <UserIcon size={16} className="text-emerald-500" />
                  My Profile ({user.name})
                </Link>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-xs uppercase transition-all mt-4 border border-red-200 dark:border-red-500/20"
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-3 pt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-3.5 text-center rounded-2xl font-bold text-xs uppercase tracking-widest"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 rounded-2xl text-center font-black uppercase text-xs tracking-wider shadow-lg shadow-emerald-500/25"
                >
                  Join DAM TOURS & Book
                </Link>
              </div>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
