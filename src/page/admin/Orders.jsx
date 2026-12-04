// Modified Orders.jsx
import { useEffect, useState } from "react";
import OrderRow from "../../components/OrderRow";
import { toast } from "react-toastify";
import { RefreshCw, Search } from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://rent-backend-pw7s.onrender.com") + "/api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(sorted);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to fetch orders");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/orders/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      toast.success(`Order ${status}`);
      load();
    } catch (error) {
      console.error("Error updating order:", error);
      toast.error("Failed to update order");
    }
  };

  const cancel = async (id) => {
    if (!window.confirm("Cancel order?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/orders/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      toast.success("Cancelled");
      load();
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order");
    }
  };

  const visibleOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [order.name, order.userEmail, order.phone, order.bicyclenumber, order.packageName].some((value) => value?.toLowerCase().includes(query));
    return matchesSearch && (statusFilter === "all" || order.status === statusFilter);
  });

  const statusCounts = orders.reduce((counts, order) => {
    counts[order.status] = (counts[order.status] || 0) + 1;
    return counts;
  }, {});

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Orders</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage all rental orders</p>
        </div>
        <button onClick={load} className="self-start px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
          <RefreshCw size={16} />
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {["all", "active", "completed", "cancelled"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`rounded-xl border p-3 text-left ${statusFilter === status ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-800"}`}
          >
            <span className="block text-[10px] uppercase font-bold text-slate-500">{status}</span>
            <span className="text-xl font-black text-slate-900 dark:text-white">{status === "all" ? orders.length : statusCounts[status] || 0}</span>
          </button>
        ))}
      </div>
      <div className="relative mb-5">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customer, email, phone or vehicle ID"
          className="w-full pl-9 pr-3 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        />
      </div>
      <div className="space-y-3">
        {visibleOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-10 text-center text-slate-400">No matching orders.</div>
        ) : visibleOrders.map((o) => (
          <OrderRow
            key={o._id}
            order={o}
            onStatusChange={change}
            onCancel={cancel}
          />
        ))}
      </div>
    </div>
  );
}
