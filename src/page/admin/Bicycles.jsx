// Modified Bicycles.jsx
import { useEffect, useState } from "react";
import BicycleForm from "../../components/BicycleForm";
import { toast } from "react-toastify";
import { Bike, Car, Search, RefreshCw } from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://rent-backend-pw7s.onrender.com") + "/api";

const resolveImageUrl = (image) => {
  if (!image) return "";
  return image
    .replace("http://rent-backend-pw7s.onrender.com", "https://rent-backend-pw7s.onrender.com")
    .replace("http://localhost:5000", "https://rent-backend-pw7s.onrender.com");
};

export default function Bicycles() {
  const [list, setList] = useState([]);
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState(null);
  const [activeTab, setActiveTab] = useState("bicycle");
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [updatingAvailability, setUpdatingAvailability] = useState("");

  const load = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/bicycles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setList(data);
    } catch (error) {
      console.error("Error fetching bicycles:", error);
      toast.error("Failed to fetch bicycles");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (payload) => {
    try {
      let currentPayload = { ...payload };
      
      // If the image is a newly uploaded Base64 file, upload it to server first
      if (currentPayload.image && currentPayload.image.startsWith("data:")) {
        toast.info("Uploading image...", { autoClose: 1000 });
        const token = localStorage.getItem("token");
        const uploadRes = await fetch(`${API_BASE}/upload`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ image: currentPayload.image }),
        });

        if (!uploadRes.ok) {
          throw new Error("Failed to upload image to server");
        }
        
        const uploadData = await uploadRes.json();
        currentPayload.image = uploadData.url;
      }

      let res;
      const token = localStorage.getItem("token");
      if (edit) {
        res = await fetch(`${API_BASE}/bicycles/${currentPayload.bicyclenumber}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(currentPayload),
        });
      } else {
        res = await fetch(`${API_BASE}/bicycles`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(currentPayload),
        });
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      toast.success(edit ? "Updated" : "Added");
      setShow(false);
      setEdit(null);
      load();
    } catch (error) {
      console.error("Error saving bicycle:", error);
      toast.error(error.message || "Error");
    }
  };

  const del = async (num) => {
    if (!window.confirm("Delete?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/bicycles/${num}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      toast.success("Deleted");
      load();
    } catch (error) {
      console.error("Error deleting bicycle:", error);
      toast.error("Failed to delete");
    }
  };

  const filteredList = list
    .filter((b) => (b.vehicleCategory || "bicycle") === activeTab)
    .filter((b) => !search.trim() || [b.name, b.bicyclenumber, b.type].some((value) => value?.toLowerCase().includes(search.trim().toLowerCase())))
    .filter((b) => availabilityFilter === "all" || (availabilityFilter === "available" ? b.isAvailable : !b.isAvailable));

  const toggleAvailability = async (vehicle) => {
    setUpdatingAvailability(vehicle.bicyclenumber);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(API_BASE + "/bicycles/" + vehicle.bicyclenumber, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ isAvailable: !vehicle.isAvailable }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      toast.success(vehicle.isAvailable ? "Vehicle marked unavailable" : "Vehicle marked available");
      await load();
    } catch (error) {
      toast.error("Failed to update availability");
    } finally {
      setUpdatingAvailability("");
    }
  };



  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Fleet Management</h1>
          <p className="text-slate-400 text-sm mt-1">Manage bicycles, scooters and three-wheelers</p>
        </div>
        <button
          onClick={() => {
            setEdit(null);
            setShow(true);
          }}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 flex items-center gap-2"
        >
          + Add Vehicle
        </button>
      </div>

      {/* Vehicle Category Tabs */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setActiveTab("bicycle")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm border-2 transition-all ${
            activeTab === "bicycle"
              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
              : "border-slate-200 text-slate-500 hover:border-slate-300 bg-white"
          }`}
        >
          <Bike size={18} /> Bicycles
          <span className="ml-1 bg-indigo-100 text-indigo-600 text-xs font-bold px-2 py-0.5 rounded-full">
            {list.filter((b) => (b.vehicleCategory || "bicycle") === "bicycle").length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("threewheeler")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm border-2 transition-all ${
            activeTab === "threewheeler"
              ? "border-amber-500 bg-amber-50 text-amber-700"
              : "border-slate-200 text-slate-500 hover:border-slate-300 bg-white"
          }`}
        >
          🛺 Three Wheelers
          <span className="ml-1 bg-amber-100 text-amber-600 text-xs font-bold px-2 py-0.5 rounded-full">
            {list.filter((b) => b.vehicleCategory === "threewheeler").length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("scooter")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm border-2 transition-all ${
            activeTab === "scooter"
              ? "border-cyan-500 bg-cyan-50 text-cyan-700"
              : "border-slate-200 text-slate-500 hover:border-slate-300 bg-white"
          }`}
        >
          🛵 Scooters
          <span className="ml-1 bg-cyan-100 text-cyan-600 text-xs font-bold px-2 py-0.5 rounded-full">
            {list.filter((b) => b.vehicleCategory === "scooter").length}
          </span>
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search vehicle name, ID or type"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>
        <select
          value={availabilityFilter}
          onChange={(event) => setAvailabilityFilter(event.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="all">All availability</option>
          <option value="available">Bookable</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <button onClick={load} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800" title="Refresh fleet">
          <RefreshCw size={17} />
        </button>
      </div>

      {show && (
        <div className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
              {edit ? "Edit" : "Add"} Vehicle
            </h2>
            <BicycleForm
              bicycle={edit}
              onSubmit={save}
              onCancel={() => {
                setShow(false);
                setEdit(null);
              }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredList.map((b) => (
          <div key={b.bicyclenumber} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm dark:shadow-slate-900/50 overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all">
            {/* Card Header Image */}
            <div className="h-44 relative bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center">
              {b.image ? (
                <img
                  src={resolveImageUrl(b.image)}
                  alt={b.name}
                  className="w-full h-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 flex items-center justify-center">
                  {b.vehicleCategory === 'threewheeler'
                    ? <span className="text-5xl">🛺</span>
                    : b.vehicleCategory === 'scooter'
                    ? <span className="text-5xl">🛵</span>
                    : <Bike size={48} className="text-slate-400" />}
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-1.5">
                <span className="px-2.5 py-0.5 bg-slate-900/80 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {b.type}
                </span>
                {b.vehicleCategory === 'threewheeler' && (
                  <span className="px-2.5 py-0.5 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                    🛺 3-Wheeler
                  </span>
                )}
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between text-slate-900 dark:text-white">
              <div>
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-snug">{b.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    b.isAvailable ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {b.isAvailable ? (b.isBooked ? "Booked" : "Available") : "Unavailable"}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-3">ID: #{b.bicyclenumber}</p>
                
                <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-700 mb-4">
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Hour</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">LKR {b.pricePerHour}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Day</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">LKR {b.pricePerDay}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Week</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">LKR {b.pricePerWeek}</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <button
                  onClick={() => {
                    setEdit(b);
                    setShow(true);
                  }}
                  className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-3 py-1.5 rounded text-xs transition-colors"
                >
                  Edit Details
                </button>
                <button
                  onClick={() => toggleAvailability(b)}
                  disabled={updatingAvailability === b.bicyclenumber}
                  className={`flex-1 font-semibold px-3 py-1.5 rounded text-xs transition-colors ${
                    b.isAvailable
                      ? "bg-amber-50 hover:bg-amber-100 text-amber-700"
                      : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {updatingAvailability === b.bicyclenumber ? "Saving..." : b.isAvailable ? "Mark Unavailable" : "Mark Available"}
                </button>
                <button
                  onClick={() => del(b.bicyclenumber)}
                  className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-3 py-1.5 rounded text-xs transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
