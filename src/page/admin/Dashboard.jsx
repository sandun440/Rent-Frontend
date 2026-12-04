// Upgraded Dashboard.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Bike, ShoppingBag, Zap, DollarSign, ArrowUpRight, CheckCircle2, Clock, Car } from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://rent-backend-pw7s.onrender.com") + "/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0,
    bicycles: 0,
    threewheelers: 0,
    scooters: 0,
    orders: 0,
    active: 0,
    completed: 0,
    totalRevenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const [usersRes, bicyclesRes, ordersRes] = await Promise.all([
          fetch(`${API_BASE}/users`, { headers }),
          fetch(`${API_BASE}/bicycles`, { headers }),
          fetch(`${API_BASE}/orders`, { headers }),
        ]);

        if (!usersRes.ok || !bicyclesRes.ok || !ordersRes.ok) throw new Error("Fetch failed");

        const [usersData, bicyclesData, ordersData] = await Promise.all([
          usersRes.json(),
          bicyclesRes.json(),
          ordersRes.json(),
        ]);

        const bicyclesCount = bicyclesData.filter((b) => (b.vehicleCategory || "bicycle") === "bicycle").length;
        const threeWheelersCount = bicyclesData.filter((b) => b.vehicleCategory === "threewheeler").length;
        const scootersCount = bicyclesData.filter((b) => b.vehicleCategory === "scooter").length;

        const activeOrders = ordersData.filter((x) => x.status === "active");
        const completedOrders = ordersData.filter((x) => x.status === "completed");

        const totalRevenue = ordersData
          .filter((ord) => ord.status !== "cancelled")
          .reduce((sum, ord) => sum + (ord.totalCost || 0), 0);

        const sortedRecent = [...ordersData]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setStats({
          users: usersData.length,
          bicycles: bicyclesCount,
          threewheelers: threeWheelersCount,
          scooters: scootersCount,
          orders: ordersData.length,
          active: activeOrders.length,
          completed: completedOrders.length,
          totalRevenue,
        });

        setRecentOrders(sortedRecent);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const totalVehicles = stats.bicycles + stats.threewheelers + stats.scooters;
  const utilizationRate = totalVehicles > 0 ? Math.round((stats.active / totalVehicles) * 100) : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Admin Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Real-time business performance & fleet management
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/bicycles"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
          >
            + Add New Vehicle
          </Link>
          <Link
            to="/admin/orders"
            className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            View All Orders
          </Link>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue Card */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-xl shadow-emerald-500/15 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">Total Revenue</p>
              <h3 className="text-3xl font-black mt-1">LKR {stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
          <p className="text-xs text-emerald-100 font-medium mt-4 flex items-center gap-1">
            <ArrowUpRight size={14} /> Total bookings income
          </p>
        </div>

        {/* Active Rentals */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-slate-900/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Active Rentals</p>
              <h3 className="text-3xl font-black text-amber-500 mt-1">{stats.active}</h3>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-2xl border border-amber-200 dark:border-amber-500/20">
              <Zap className="w-6 h-6 text-amber-500" />
            </div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-4">Currently out on safari</p>
        </div>

        {/* Fleet Count */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-slate-900/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total Fleet</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{totalVehicles}</h3>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl border border-emerald-200 dark:border-emerald-500/20">
              <Bike className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-4 flex items-center gap-3">
            <span>🚲 {stats.bicycles} Bikes</span>
            <span>🛺 {stats.threewheelers} Tuk-Tuks</span>
            <span>🛵 {stats.scooters} Scooters</span>
          </div>
        </div>

        {/* Registered Users */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-slate-900/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Customers</p>
              <h3 className="text-3xl font-black text-blue-500 mt-1">{stats.users}</h3>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-2xl border border-blue-200 dark:border-blue-500/20">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-4">Registered user accounts</p>
        </div>
      </div>

      {/* Fleet Utilization Progress & Quick Status */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">Fleet Utilization Rate</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Percentage of vehicles currently rented out</p>
          </div>
          <span className="text-lg font-black text-emerald-500">{utilizationRate}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, utilizationRate)}%` }}
          />
        </div>
      </div>

      {/* Recent Orders Live Stream */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Recent Safari Bookings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Latest customer rental requests</p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            View All →
          </Link>
        </div>

        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-slate-100 dark:border-slate-800 text-xs uppercase text-slate-400 font-bold">
                <tr>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Vehicle #</th>
                  <th className="pb-3">Rental Type</th>
                  <th className="pb-3">Start Date</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 font-bold text-slate-900 dark:text-white">
                      {ord.name}
                      {ord.phone && (
                        <span className="block text-[11px] font-mono text-slate-400 dark:text-slate-500">{ord.phone}</span>
                      )}
                    </td>
                    <td className="py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {ord.bookingKind === "package" && ord.packageName ? ord.packageName : `#${ord.bicyclenumber}`}
                    </td>
                    <td className="py-3.5 uppercase text-xs font-bold text-slate-500 dark:text-slate-400">
                      {ord.rentalType?.replace("_", " ")}
                    </td>
                    <td className="py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(ord.startTime).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 font-black text-slate-900 dark:text-white">
                      LKR {Number(ord.totalCost || 0).toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                        ord.status === "active"
                          ? "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30"
                          : ord.status === "completed"
                          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30"
                          : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/30"
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 text-slate-400 text-sm font-semibold">
            No bookings recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
