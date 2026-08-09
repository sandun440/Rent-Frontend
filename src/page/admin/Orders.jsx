// Modified Orders.jsx
import { useEffect, useState } from "react";
import OrderRow from "../../components/OrderRow";
import { toast } from "react-toastify";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "") + "/api";

export default function Orders() {
  const [orders, setOrders] = useState([]);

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

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Orders</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage all rental orders</p>
      </div>
      <div className="space-y-3">
        {orders.map((o) => (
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
