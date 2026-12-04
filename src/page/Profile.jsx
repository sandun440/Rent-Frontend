import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { User, Mail, Phone, Shield, Save, Loader2, ArrowLeft, Bike, Calendar, Lock } from "lucide-react";
import Navbar from "../components/Navbar";

const inputClass = "w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        const token = localStorage.getItem("token");
        if (!storedUser || !token) { navigate("/login"); return; }

        const [userRes, ordersRes] = await Promise.all([
          axios.get(`/api/users/${storedUser.email}`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`/api/orders/user/${storedUser.email}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        setUserData(userRes.data);
        setName(userRes.data.name || "");
        setPhone(userRes.data.phone || "");
        const sorted = ordersRes.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(sorted);
      } catch (err) {
        toast.error("Failed to load profile");
        if (err.response?.status === 401) navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const token = localStorage.getItem("token");
      const payload = { name, phone };
      if (newPassword) payload.password = newPassword;
      if (!userData?.email) throw new Error("User email not found");

      const res = await axios.put(`/api/users/${userData.email}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedUser = {
        ...JSON.parse(localStorage.getItem("user")),
        name: res.data.user.name,
        phone: res.data.user.phone,
        type: res.data.user.type || JSON.parse(localStorage.getItem("user"))?.type,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setNewPassword("");
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors mb-8 group font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-slate-900/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.04] text-slate-900 dark:text-white">
            <User size={200} />
          </div>

          <div className="relative z-10">
            {/* Profile Header */}
            <div className="flex items-center gap-6 mb-10">
              <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
                <User className="text-white w-10 h-10" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">
                  {userData?.name}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-sm">
                  <Mail size={14} className="text-emerald-500" /> {userData?.email}
                </p>
                {phone && (
                  <p className="text-slate-500 dark:text-slate-400 flex items-center gap-2 text-xs mt-1">
                    <Phone size={13} className="text-emerald-500" /> {phone}
                  </p>
                )}
              </div>
            </div>

            {/* Edit Form */}
            <form onSubmit={handleUpdate} className="space-y-5 max-w-lg">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                  <input type="text" required className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
                  Phone Number <span className="text-emerald-600 dark:text-emerald-400 font-semibold">(Auto-filled during bookings)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                  <input
                    type="tel"
                    placeholder="+94 76 913 1967"
                    className={inputClass}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">New Password <span className="normal-case text-slate-400 dark:text-slate-500">(blank = no change)</span></label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                  <input type="password" className={inputClass} placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </div>
              </div>

              {/* Account Type (readonly) */}
              <div className="space-y-1.5 opacity-80">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Account Type</label>
                <div className="relative">
                  <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-4 h-4" />
                  <input
                    type="text"
                    disabled
                    className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold rounded-2xl py-4 pl-12 pr-4 cursor-not-allowed text-sm"
                    value={
                      (userData?.type === "admin" || JSON.parse(localStorage.getItem("user"))?.type === "admin")
                        ? "Administrator 🛡️"
                        : "Customer 👤"
                    }
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 px-8 rounded-2xl flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-emerald-500/20"
              >
                {updating
                  ? <Loader2 className="w-5 h-5 animate-spin" />
                  : <><Save className="w-5 h-5" /> Save Changes</>
                }
              </button>
            </form>
          </div>
        </div>

        {/* Booking History */}
        <div className="mt-12">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3 italic uppercase">
            Rental <span className="text-emerald-500">History</span>
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {orders.length > 0 ? (
              orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all shadow-sm"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex gap-4 items-center">
                      <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0">
                        <Bike className="text-emerald-500" size={22} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <h4 className="text-base font-black text-slate-900 dark:text-white uppercase italic">
                            {order.bookingKind === "package" && order.packageName
                              ? order.packageName
                              : `#${order.bicyclenumber}`}
                          </h4>
                          <span className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                            order.status === "active"
                              ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30"
                              : order.status === "completed"
                              ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30"
                              : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/30"
                          }`}>
                            {order.status}
                          </span>
                          {order.paymentMethod && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              {order.paymentMethod === "card" ? "Card" : "Cash"}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-500 dark:text-slate-500 text-sm flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar size={13} /> {new Date(order.startTime).toLocaleDateString()}
                          </span>
                          {order.phone && (
                            <span className="flex items-center gap-1 text-slate-400 text-xs">
                              <Phone size={12} /> {order.phone}
                            </span>
                          )}
                          <span className="uppercase tracking-widest text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400">
                            {order.rentalType?.replace("_", " ")}
                          </span>
                          {order.timeSlot && (
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                              {order.timeSlot}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">Total Cost</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white italic tracking-tighter">LKR {order.totalCost}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-white dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                <Bike className="mx-auto text-slate-300 dark:text-slate-600 mb-4" size={48} />
                <p className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-sm">No adventures logged yet.</p>
                <button
                  onClick={() => navigate("/")}
                  className="mt-4 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-black uppercase text-xs flex items-center gap-2 mx-auto hover:underline underline-offset-4"
                >
                  Start Your First Safari <ArrowLeft className="rotate-180" size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
