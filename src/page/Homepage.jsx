import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bike,
  MapPin,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  ChevronRight,
  Star,
  Shield,
  ArrowRight,
  Info,
  CheckCircle2,
  Camera,
  Compass,
  Zap,
  MessageSquare,
  AlertCircle,
  X,
  ExternalLink,
  Award,
  Check,
  Navigation,
  FileText,
  ShieldCheck,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://rent-backend-pw7s.onrender.com") + "/api";

const resolveImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http://localhost:5000")) {
    return image.replace("http://localhost:5000", "https://rent-backend-pw7s.onrender.com");
  }
  if (image.startsWith("http://rent-backend-pw7s.onrender.com")) {
    return image.replace("http://rent-backend-pw7s.onrender.com", "https://rent-backend-pw7s.onrender.com");
  }
  return image;
};

const fallbackImageForCategory = (category) => {
  const emoji = category === "scooter" ? "🛵" : category === "threewheeler" ? "🛺" : "🚲";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#17233b"/><text x="400" y="280" text-anchor="middle" font-size="150">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

export default function HomePage() {
  const navigate = useNavigate();
  const [bicycles, setBicycles] = useState([]);
  const [bookedVehicleNumbers, setBookedVehicleNumbers] = useState(new Set());
  const [vehicleTab, setVehicleTab] = useState("bicycle");     // 'bicycle' | 'threewheeler' | 'scooter'
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBicycle, setSelectedBicycle] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [bookingSuccessData, setBookingSuccessData] = useState(null);

  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    name: "",
    email: "",
    phone: "",
    startTime: "",
    endTime: "",
    rentalType: "hourly",
  });

  const revealingRefs = useRef([]);

  useEffect(() => {
    fetchBicycles();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          }
        });
      },
      { threshold: 0.05 }
    );

    const currentRefs = revealingRefs.current;
    currentRefs.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  const fetchBicycles = async () => {
    try {
      const res = await fetch(`${API_BASE}/bicycles`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const vehicles = Array.isArray(data) ? data : [];
      setBicycles(vehicles);

      const availabilityResults = await Promise.all(
        vehicles.map(async (bike) => {
          try {
            const availabilityRes = await fetch(API_BASE + "/bicycles/" + bike.bicyclenumber + "/availability");
            if (!availabilityRes.ok) return { bicyclenumber: bike.bicyclenumber, booked: false };
            const slots = await availabilityRes.json();
            return {
              bicyclenumber: bike.bicyclenumber,
              booked: Array.isArray(slots) && slots.length > 0,
            };
          } catch {
            return { bicyclenumber: bike.bicyclenumber, booked: false };
          }
        })
      );

      setBookedVehicleNumbers(
        new Set(
          availabilityResults
            .filter((item) => item.booked)
            .map((item) => item.bicyclenumber)
        )
      );
    } catch (error) {
      console.error("Error fetching bicycles:", error);
      setBicycles([]);
    }
  };

  const fetchAvailability = async (bicyclenumber) => {
    setCheckingAvailability(true);
    try {
      const res = await fetch(`${API_BASE}/bicycles/${bicyclenumber}/availability`);
      if (res.ok) {
        const data = await res.json();
        setBookedSlots(Array.isArray(data) ? data : []);
      } else {
        setBookedSlots([]);
      }
    } catch (err) {
      console.error("Error checking availability:", err);
      setBookedSlots([]);
    } finally {
      setCheckingAvailability(false);
    }
  };

  // Check for date overlaps whenever start/end time or bookedSlots change
  useEffect(() => {
    if (!bookingForm.startTime || !bookingForm.endTime) {
      setAvailabilityError("");
      return;
    }

    const selStart = new Date(bookingForm.startTime);
    const selEnd = new Date(bookingForm.endTime);

    if (selEnd <= selStart) {
      setAvailabilityError("End date & time must be after Start date & time.");
      return;
    }

    const overlap = bookedSlots.some((slot) => {
      const slotStart = new Date(slot.startTime);
      const slotEnd = slot.endTime ? new Date(slot.endTime) : new Date(slotStart.getTime() + 24 * 60 * 60 * 1000);
      return selStart < slotEnd && selEnd > slotStart;
    });

    if (overlap) {
      setAvailabilityError("⚠️ Selected vehicle is ALREADY RESERVED during this time window. Please select another date or vehicle.");
    } else {
      setAvailabilityError("");
    }
  }, [bookingForm.startTime, bookingForm.endTime, bookedSlots]);

  const calculateTotalCost = () => {
    if (!bookingForm.startTime || !bookingForm.endTime || !selectedBicycle) return null;
    const start = new Date(bookingForm.startTime);
    const end = new Date(bookingForm.endTime);
    if (end <= start) return null;

    const durationHours = (end - start) / (1000 * 60 * 60);
    const durationDays = (end - start) / (1000 * 60 * 60 * 24);
    const durationWeeks = (end - start) / (1000 * 60 * 60 * 24 * 7);

    switch (bookingForm.rentalType) {
      case "hourly": {
        const rawHourly = Math.max(1, Math.ceil(durationHours)) * selectedBicycle.pricePerHour;
        const maxDailyCap = Math.max(1, Math.ceil(durationDays)) * selectedBicycle.pricePerDay;
        return Math.min(rawHourly, maxDailyCap);
      }
      case "daily": {
        const rawDaily = Math.max(1, Math.ceil(durationDays)) * selectedBicycle.pricePerDay;
        const maxWeeklyCap = Math.max(1, Math.ceil(durationWeeks)) * selectedBicycle.pricePerWeek;
        return Math.min(rawDaily, maxWeeklyCap);
      }
      case "weekly":
        return Math.max(1, Math.ceil(durationWeeks)) * selectedBicycle.pricePerWeek;
      default:
        return null;
    }
  };

  const openBookingModal = (bike) => {
    const userStored = localStorage.getItem("user");
    const user = userStored ? JSON.parse(userStored) : null;

    if (!user) {
      toast.info("Please login or create an account to book a vehicle.");
      navigate("/login");
      return;
    }

    setSelectedBicycle(bike);
    setBookingForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      startTime: "",
      endTime: "",
      rentalType: "hourly",
    });
    setAvailabilityError("");
    fetchAvailability(bike.bicyclenumber);
    setShowBooking(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingForm.phone.trim()) {
      toast.error("Phone number is required to place an order.");
      return;
    }

    if (!bookingForm.startTime || !bookingForm.endTime) {
      toast.error("Please select both start and end time.");
      return;
    }

    if (availabilityError) {
      toast.error("Cannot complete booking: Date slot unavailable.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userEmail: bookingForm.email,
          name: bookingForm.name,
          phone: bookingForm.phone,
          bicyclenumber: selectedBicycle.bicyclenumber,
          startTime: bookingForm.startTime,
          endTime: bookingForm.endTime,
          rentalType: bookingForm.rentalType,
        }),
      });

      const result = await res.json();
      if (res.ok) {
        toast.success("🎉 Booking Confirmed! See summary details.");
        setBookingSuccessData({
          orderId: result._id || `UDA-${Math.floor(100000 + Math.random() * 900000)}`,
          bikeName: selectedBicycle.name,
          bicyclenumber: selectedBicycle.bicyclenumber,
          startTime: bookingForm.startTime,
          endTime: bookingForm.endTime,
          rentalType: bookingForm.rentalType,
          totalCost: calculateTotalCost(),
          userName: bookingForm.name,
          phone: bookingForm.phone,
        });
        setShowBooking(false);
        setBookedVehicleNumbers((current) => {
          const next = new Set(current);
          next.add(selectedBicycle.bicyclenumber);
          return next;
        });
        fetchBicycles();
      } else {
        toast.error(result.error || "Booking failed.");
      }
    } catch (err) {
      toast.error("Network connection error. Please try again.");
    }
  };

  const getUpcomingAvailability = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      const dayStart = new Date(date);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const booked = bookedSlots.some((slot) => {
        const slotStart = new Date(slot.startTime);
        const slotEnd = slot.endTime
          ? new Date(slot.endTime)
          : new Date(slotStart.getTime() + 24 * 60 * 60 * 1000);
        return slotStart <= dayEnd && slotEnd >= dayStart;
      });

      return { date, booked };
    });
  };

  const selectAvailabilityDay = (date) => {
    const toLocalInput = (value) => {
      const offset = value.getTimezoneOffset() * 60000;
      return new Date(value.getTime() - offset).toISOString().slice(0, 16);
    };
    const start = new Date(date);
    start.setHours(9, 0, 0, 0);
    const end = new Date(date);
    end.setHours(17, 0, 0, 0);

    setBookingForm({
      ...bookingForm,
      startTime: toLocalInput(start),
      endTime: toLocalInput(end),
    });
  };

  const TYPE_FILTERS = {
    bicycle: ["All", "Mountain", "Road", "Hybrid"],
    threewheeler: ["All", "Standard", "Tourist", "AC"],
    scooter: ["All", "Electric", "Petrol", "Other"],
  };

  const getVehicleStatus = (bike) => {
    if (!bike.isAvailable) return "Unavailable";
    if (bike.isBooked || bookedVehicleNumbers.has(bike.bicyclenumber)) return "Booked";
    return "Ready for Rental";
  };

  const filteredBicycles = bicycles
    .filter((b) => (b.vehicleCategory || "bicycle") === vehicleTab)
    .filter((b) => selectedCategory === "All" || b.type?.toLowerCase() === selectedCategory.toLowerCase());

  // Local ISO min string for date pickers
  const nowISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans scroll-smooth selection:bg-emerald-500/30 transition-colors duration-300">
      <Navbar />

      {/* ==================== HERO SECTION ==================== */}
      <section id="hero" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-16 px-4">
        {/* Parallax Background & Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero_bg.png"
            alt="Udawalawe Safari Landscape"
            className="w-full h-full object-cover scale-105 filter brightness-90 dark:brightness-60 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/50 to-slate-50 dark:to-slate-950"></div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto text-center px-4">
          {/* Location Badge */}
          <div className="inline-flex items-center gap-3 mb-6 px-5 py-2.5 bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-md rounded-full shadow-lg shadow-emerald-500/10">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <MapPin size={16} className="text-emerald-400" />
            <span className="text-emerald-300 font-extrabold text-xs uppercase tracking-widest">
              Udawalawe National Park & Lake Trails, Sri Lanka
            </span>
          </div>

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white mb-6 tracking-tight leading-[1.08]">
            Ride Into The <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Wild Heart of Udawalawe
            </span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-slate-200 mb-10 max-w-3xl mx-auto leading-relaxed font-normal">
            Experience Sri Lanka's premier eco-friendly bicycle & three-wheeler rentals. Discover lake views, teak forest paths & wildlife trails.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap justify-center items-center gap-5 mb-14">
            <a
              href="#fleet"
              className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-10 py-5 rounded-2xl font-black text-lg transition-all transform hover:-translate-y-1 shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-3 group active:scale-95"
            >
              <Zap size={22} className="fill-current" />
              Book Now
              <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
            </a>

            <a
              href="https://wa.me/94769131967?text=Hi!%20I%20want%20to%20inquire%20about%20renting%20a%20vehicle%20in%20Udawalawe."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-slate-900/90 hover:bg-slate-800 text-white px-8 py-5 rounded-2xl font-bold text-base transition-all border border-slate-700 flex items-center justify-center gap-3 backdrop-blur-md"
            >
              <MessageSquare size={20} className="text-emerald-400" />
              WhatsApp Instant Chat
            </a>
          </div>

          {/* Key Value Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { icon: ShieldCheck, label: "Safety Helmets Free", sub: "Clean & Certified" },
              { icon: MapPin, label: "Main Gate Location", sub: "2 Mins to Park Gate" },
              { icon: Clock, label: "Flexible Durations", sub: "Hourly, Daily & Weekly" },
              { icon: Star, label: "4.9/5 Rating", sub: "Over 10,000+ Rides" },
            ].map((badge, idx) => (
              <div
                key={idx}
                className="bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 backdrop-blur-md p-4 rounded-2xl shadow-sm text-left flex items-center gap-3"
              >
                <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-500 shrink-0">
                  <badge.icon size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{badge.label}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{badge.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== SAFARI EXPERIENCE VIBE ==================== */}
      <section
        id="experience"
        className="py-24 px-4 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800/80 transition-colors"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div>
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-widest block mb-2">
              The Trail Vibe
            </span>
            <h2 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-6">
              Feel The Nature of <br />
              <span className="text-emerald-500 italic">Udawalawe Reservoir</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
              Udawalawe is famous for its wild elephant sightings, serene lakeside sunsets, and lush teak plantations. Our top-grade mountain bikes and three-wheelers give you complete freedom to explore hidden paths inaccessible by heavy safari jeeps.
            </p>

            <div className="space-y-4">
              {[
                "Lakeside Sunset Rides — Scenic path along Udawalawe tank bund",
                "Teak Forest Trails — Shaded off-road tracks for nature cycling",
                "Local Village Culture — Explore peaceful farmland & countryside",
              ].map((feat, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0">
                    ✓
                  </div>
                  <span className="text-slate-700 dark:text-slate-200 font-bold text-sm">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
            <img
              src="/images/safari_vibe_AI.png"
              alt="Udawalawe Bicycle Trail Experience"
              className="w-full h-[420px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-8">
              <div className="text-white">
                <span className="px-3 py-1 bg-emerald-500 text-slate-950 text-[10px] font-black uppercase rounded-full tracking-wider">
                  Safari Experience
                </span>
                <h3 className="text-2xl font-black mt-2">Udawalawe Lake Bund Ride</h3>
                <p className="text-slate-300 text-xs mt-1">Perfect for couples, solo travelers & families.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== VEHICLE FLEET (CORE RENTAL) ==================== */}
      <section
        id="fleet"
        className="py-24 px-4 bg-slate-50 dark:bg-slate-950 transition-colors"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-6">
            <div>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-widest block mb-2">
                Udawalawe Rental Fleet
              </span>
              <h2 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">
                Choose Your <span className="text-emerald-500">Ride</span>
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg max-w-xl mt-2">
                {vehicleTab === "bicycle"
                  ? "All bicycles are fully inspected, tuned, and equipped with helmets, water bottle holders & safety locks."
                  : vehicleTab === "scooter"
                  ? "All scooters are serviced, safety-checked, and ready for convenient Udawalawe rides."
                  : "All three-wheelers are well-maintained, licensed, and equipped for comfortable village & park trips."}
              </p>
            </div>

            {/* Vehicle Category Tabs */}
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => { setVehicleTab("bicycle"); setSelectedCategory("All"); }}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-sm ${
                    vehicleTab === "bicycle"
                      ? "bg-emerald-500 text-white shadow-emerald-500/20"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <Bike size={18} /> Bicycles
                </button>
                <button
                  onClick={() => { setVehicleTab("threewheeler"); setSelectedCategory("All"); }}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-sm ${
                    vehicleTab === "threewheeler"
                      ? "bg-amber-500 text-white shadow-amber-500/20"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  🛺 Three Wheelers
                </button>
                <button
                  onClick={() => { setVehicleTab("scooter"); setSelectedCategory("All"); }}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-sm ${
                    vehicleTab === "scooter"
                      ? "bg-cyan-500 text-white shadow-cyan-500/20"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  🛵 Scooters
                </button>
              </div>

              {/* Sub-type Filter */}
              <div className="flex flex-wrap gap-2">
                {TYPE_FILTERS[vehicleTab].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                      selectedCategory === cat
                        ? vehicleTab === "threewheeler"
                          ? "bg-amber-500 text-white"
                          : vehicleTab === "scooter"
                          ? "bg-cyan-500 text-white"
                          : "bg-emerald-500 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBicycles.map((bike) => (
              <div
                key={bike._id}
                className="group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 transition-all duration-300 shadow-sm hover:shadow-xl dark:hover:shadow-slate-900/80 flex flex-col justify-between"
              >
                <div>
                  {/* Bike Image */}
                  <div className="h-60 relative overflow-hidden bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center">
                    {bike.image ? (
                      <img
                        src={resolveImageUrl(bike.image)}
                        alt={bike.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = fallbackImageForCategory(bike.vehicleCategory);
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                        {bike.vehicleCategory === "threewheeler"
                          ? <span className="text-7xl">🛺</span>
                          : bike.vehicleCategory === "scooter"
                          ? <span className="text-7xl">🛵</span>
                          : <Bike size={80} className="group-hover:text-emerald-500 transition-colors" />}
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1.5 bg-slate-900/90 text-white rounded-full text-[11px] font-black uppercase tracking-wider shadow-md">
                        {bike.type || "Adventure"}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          getVehicleStatus(bike) === "Unavailable"
                            ? "bg-red-500/20 border border-red-500/40 text-red-700 dark:text-red-400"
                            : getVehicleStatus(bike) === "Booked"
                            ? "bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-400"
                            : "bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {getVehicleStatus(bike)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {bike.name}
                        </h3>
                        <p className="text-slate-400 dark:text-slate-500 font-mono text-xs mt-1">
                          {bike.vehicleCategory === "threewheeler" ? "3W" : bike.vehicleCategory === "scooter" ? "SC" : "Bike"} ID: #{bike.bicyclenumber}
                        </p>
                      </div>
                    </div>

                    {/* Pricing Tiers */}
                    <div className="grid grid-cols-3 gap-3 mb-6">
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-center border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Hourly</p>
                        <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">Rs.{bike.pricePerHour}</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-center border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Daily</p>
                        <p className="text-sm font-black text-slate-900 dark:text-white">Rs.{bike.pricePerDay}</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-center border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Weekly</p>
                        <p className="text-sm font-black text-slate-900 dark:text-white">Rs.{bike.pricePerWeek}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => openBookingModal(bike)}
                    className={`w-full py-4 rounded-2xl font-black text-base transition-all flex items-center justify-center gap-2 active:scale-95 min-h-[48px] shadow-lg text-white ${
                      bike.vehicleCategory === "threewheeler"
                        ? "bg-amber-500 hover:bg-amber-400 shadow-amber-500/20"
                        : bike.vehicleCategory === "scooter"
                        ? "bg-cyan-500 hover:bg-cyan-400 shadow-cyan-500/20"
                        : "bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20"
                    }`}
                  >
                    <Calendar size={18} />
                    {bike.vehicleCategory === "threewheeler" ? "Book This 3-Wheeler" : bike.vehicleCategory === "scooter" ? "Book This Scooter" : "Book This Bike"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredBicycles.length === 0 && (
            <div className="text-center py-16 bg-white dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 mt-8">
              {vehicleTab === "threewheeler"
                ? <span className="text-6xl block mb-4">🛺</span>
                : <Bike size={56} className="mx-auto text-slate-400 dark:text-slate-600 mb-4" />}
              <p className="text-slate-600 dark:text-slate-300 font-bold text-lg">
                {vehicleTab === "threewheeler"
                  ? "No three-wheelers listed yet. Check back soon!"
                  : `No bicycles found for "${selectedCategory}".`}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ==================== ABOUT SECTION ==================== */}
      <section id="about" className="py-24 px-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-widest block mb-2">
              About Udawalawe Rentals
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-6">
              Promoting Eco-Friendly Tourism in Sri Lanka
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-base mb-6">
              Founded by local adventure enthusiasts in Udawalawe, our mission is to provide visitors with safe, eco-conscious, and unforgettable ways to explore the national park surroundings.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-3xl font-black text-emerald-500">10,000+</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1">Happy Cyclists</p>
              </div>
              <div>
                <p className="text-3xl font-black text-emerald-500">100%</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1">Safety Certified</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Rental Includes:</h3>
            <ul className="space-y-3 text-slate-700 dark:text-slate-300 text-sm font-medium">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" /> Safety Helmet & High-Vis Vest
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" /> Heavy-Duty Cable Lock & Key
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" /> Free Offline Trail Map App Recommendation
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" /> 24/7 Roadside Assistance in Udawalawe area
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ==================== REVIEWS SECTION ==================== */}
      <section id="reviews" className="py-24 px-4 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-widest block mb-2">
              Guest Feedback
            </span>
            <h2 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight italic uppercase">
              What Riders <span className="text-emerald-500">Say</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah & Mark",
                location: "United Kingdom 🇬🇧",
                review: "Renting bikes here was the highlight of our Udawalawe trip! Riding along the reservoir at sunset while seeing peacocks was unreal.",
                rating: 5,
                tag: "Lake Safari Ride",
              },
              {
                name: "Julien Dupont",
                location: "France 🇫🇷",
                review: "Top quality mountain bikes with smooth gear switching. The staff gave us a fantastic offline map for village backroads. Highly recommended!",
                rating: 5,
                tag: "Mountain Trail",
              },
              {
                name: "Dilshan & Friends",
                location: "Colombo, Sri Lanka 🇱🇰",
                review: "Super easy online booking system. Bikes were clean and ready when we arrived at Udawalawe main gate. Great price for a full day rental!",
                rating: 5,
                tag: "Full Day Explorer",
              },
            ].map((rev, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex text-amber-400 gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} size={18} className="fill-current" />
                      ))}
                    </div>
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase">
                      {rev.tag}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6 italic">
                    "{rev.review}"
                  </p>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between items-center">
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{rev.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{rev.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CONTACT & MAP ==================== */}
      <section id="contact" className="py-24 px-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-widest block mb-2">
              Location & Contact
            </span>
            <h2 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">
              Find Us In <span className="text-emerald-500">Udawalawe</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 rounded-3xl flex flex-col justify-between">
              <div className="space-y-6">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Udawalawe Rental Hub</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <MapPin size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Address</p>
                      <p className="text-slate-800 dark:text-slate-200 font-semibold text-sm">
                        Main Junction Road, Udawalawe, Sri Lanka (Near Elephant Transit Home)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <Phone size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Hotline</p>
                      <a
                        href="tel:+94769131967"
                        className="text-slate-800 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold text-sm transition-colors"
                      >
                        +94 76 913 1967
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
                      <Clock size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Operating Hours</p>
                      <p className="text-slate-800 dark:text-slate-200 font-semibold text-sm">
                        6:00 AM – 7:00 PM (Monday – Sunday)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <a
                href="https://wa.me/94769131967?text=Hi!%20I%20want%20to%20inquire%20about%20renting%20a%20vehicle%20in%20Udawalawe."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-2xl font-black text-center text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 mt-6"
              >
                <MessageSquare size={18} /> Send Message on WhatsApp
              </a>
            </div>

            {/* Google Map Embed */}
            <div className="lg:col-span-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl overflow-hidden min-h-[380px] shadow-sm relative">
              <iframe
                title="Udawalawe Bicycle Rentals Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3964.6757123986064!2d80.88722!3d6.43583!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae408a28723c345%3A0x6b772c91cf9e3e3b!2sUdawalawe%20National%20Park!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "380px" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== UPGRADED BOOKING MODAL ==================== */}
      {showBooking && selectedBicycle && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-300">
            {/* Modal Header */}
            <div className={`px-8 py-6 flex justify-between items-center text-white bg-gradient-to-r ${
              selectedBicycle.vehicleCategory === "threewheeler"
                ? "from-amber-500 via-orange-500 to-yellow-500"
                : "from-emerald-500 via-teal-500 to-cyan-500"
            }`}>
              <div>
                <span className="font-black text-xs uppercase tracking-widest opacity-90">
                  {selectedBicycle.vehicleCategory === "threewheeler" ? "🛺 Reserve Three-Wheeler" : selectedBicycle.vehicleCategory === "scooter" ? "🛵 Reserve Scooter" : "🚲 Reserve Bicycle"} #{selectedBicycle.bicyclenumber}
                </span>
                <h3 className="text-2xl font-black">
                  {selectedBicycle.name}
                </h3>
              </div>
              <button
                onClick={() => setShowBooking(false)}
                className="bg-black/20 hover:bg-black/40 p-2.5 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleBookingSubmit} className="p-8 space-y-6">
              {/* User Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User size={14} className="text-emerald-500" /> Full Name
                  </label>
                  <input
                    readOnly
                    type="text"
                    className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl py-3 px-4 font-semibold text-sm cursor-not-allowed"
                    value={bookingForm.name}
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail size={14} className="text-emerald-500" /> Email Address
                  </label>
                  <input
                    readOnly
                    type="email"
                    className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl py-3 px-4 font-semibold text-sm cursor-not-allowed"
                    value={bookingForm.email}
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone size={14} className="text-emerald-500" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+94 76 913 1967"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 font-semibold text-sm focus:ring-2 focus:ring-emerald-500/50"
                    value={bookingForm.phone}
                    onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                  />
                </div>
              </div>

              {/* Rental Duration Tier */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Select Rental Tier
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { type: "hourly", label: "Hourly", rate: selectedBicycle.pricePerHour },
                    { type: "daily", label: "Daily", rate: selectedBicycle.pricePerDay },
                    { type: "weekly", label: "Weekly", rate: selectedBicycle.pricePerWeek },
                  ].map((tier) => (
                    <button
                      key={tier.type}
                      type="button"
                      onClick={() => setBookingForm({ ...bookingForm, rentalType: tier.type })}
                      className={`p-3 rounded-2xl border text-center transition-all ${
                        bookingForm.rentalType === tier.type
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black shadow-md"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                      }`}
                    >
                      <p className="text-xs uppercase font-bold">{tier.label}</p>
                      <p className="text-sm font-black mt-0.5">Rs.{tier.rate}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Start & End Date Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar size={14} className="text-emerald-500" /> Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    min={nowISO}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold focus:ring-2 focus:ring-emerald-500/50"
                    value={bookingForm.startTime}
                    onChange={(e) => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock size={14} className="text-emerald-500" /> Return Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    min={bookingForm.startTime || nowISO}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl py-3 px-4 text-sm font-semibold focus:ring-2 focus:ring-emerald-500/50"
                    value={bookingForm.endTime}
                    onChange={(e) => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                  />
                </div>
              </div>

              {/* Upcoming availability */}
              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Available rental days
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {getUpcomingAvailability().map(({ date, booked }) => (
                    <button
                      key={date.toISOString()}
                      type="button"
                      disabled={booked}
                      onClick={() => selectAvailabilityDay(date)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                        booked
                          ? "border-red-200 bg-red-50 text-red-400 dark:border-red-500/20 dark:bg-red-500/10"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-500 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                      }`}
                    >
                      <span className="block font-black">
                        {date.toLocaleDateString(undefined, { weekday: "short" })}
                      </span>
                      <span className="block">
                        {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                      <span className="block mt-1 text-[10px] font-bold uppercase">
                        {booked ? "Booked" : "Available"}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">
                  Select an available day to prefill 9:00 AM–5:00 PM. You can adjust the times below.
                </p>
              </div>

              {/* Overlap Error Warning */}
              {availabilityError && (
                <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-xs font-bold">
                  <AlertCircle size={20} className="shrink-0" />
                  <span>{availabilityError}</span>
                </div>
              )}

              {/* Total Calculation Display */}
              {calculateTotalCost() !== null && !availabilityError && (
                <div className="p-5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                      Calculated Total
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Rate tier: {bookingForm.rentalType.toUpperCase()}
                    </p>
                  </div>
                  <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 italic">
                    LKR {calculateTotalCost()}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={!!availabilityError || checkingAvailability}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/25 active:scale-95 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 text-base"
              >
                <CheckCircle2 size={20} /> Confirm Booking Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== SUCCESS CARD MODAL ==================== */}
      {bookingSuccessData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-emerald-500/40 shadow-2xl p-8 text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/40">
              <CheckCircle2 size={36} />
            </div>

            <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic">
              Booking Confirmed!
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 mb-6">
              Your rental reservation details are listed below:
            </p>

            <div className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-left space-y-3 mb-6">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase">Order ID:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{bookingSuccessData.orderId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase">Vehicle Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{bookingSuccessData.bikeName} (#{bookingSuccessData.bicyclenumber})</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase">Start Time:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{new Date(bookingSuccessData.startTime).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase">End Time:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{new Date(bookingSuccessData.endTime).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-emerald-600 dark:text-emerald-400 font-black uppercase">Total Cost:</span>
                <span className="font-black text-emerald-600 dark:text-emerald-400 text-lg">LKR {bookingSuccessData.totalCost}</span>
              </div>
            </div>

            <button
              onClick={() => setBookingSuccessData(null)}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 rounded-2xl font-black text-sm transition-all hover:opacity-90"
            >
              Done & Return to Homepage
            </button>
          </div>
        </div>
      )}

      {/* ==================== PRIVACY MODAL ==================== */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-8 text-left max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="text-emerald-500" /> Privacy Policy
              </h3>
              <button onClick={() => setShowPrivacyModal(false)} className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>At <strong>Udawalawe Bicycle & Three-Wheeler Rentals</strong>, we respect your personal privacy. Data collected (Name, Email, Phone, Booking Times) is strictly used for managing your rental reservation and emergency contact.</p>
              <p><strong>1. Data Protection:</strong> We do not share or sell customer data to third-party advertisers.</p>
              <p><strong>2. Security:</strong> Encrypted tokens and secure database protocols protect user credentials.</p>
              <p><strong>3. Contact:</strong> For data removal requests, email support@rentserviceudawalawa.lk or call +94 76 913 1967.</p>
            </div>
            <button
              onClick={() => setShowPrivacyModal(false)}
              className="w-full mt-6 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-2xl font-black text-xs uppercase tracking-wider"
            >
              Understand & Close
            </button>
          </div>
        </div>
      )}

      {/* ==================== TERMS MODAL ==================== */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-8 text-left max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="text-emerald-500" /> Rental Terms & Rules
              </h3>
              <button onClick={() => setShowTermsModal(false)} className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p><strong>1. Identification Required:</strong> A valid Passport or National Identity Card (NIC) must be presented upon vehicle pickup at Udawalawe Main Hub.</p>
              <p><strong>2. Safety Gear:</strong> Helmets provided must be worn during bicycle rides along main roads.</p>
              <p><strong>3. Damage Policy:</strong> Riders are responsible for physical damage caused by reckless off-trail riding.</p>
              <p><strong>4. Return Time:</strong> Vehicles returned late without prior notice will incur standard hourly extension charges.</p>
            </div>
            <button
              onClick={() => setShowTermsModal(false)}
              className="w-full mt-6 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-2xl font-black text-xs uppercase tracking-wider"
            >
              Agree & Close
            </button>
          </div>
        </div>
      )}

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 pt-16 pb-8 px-4 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-500 p-2 rounded-2xl">
                <Bike className="text-white" size={24} />
              </div>
              <h4 className="text-xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter">
                Rent <span className="text-emerald-500">Bicycle</span>
              </h4>
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Sri Lanka's leading eco-friendly rental provider in Udawalawe. Discover lakes, national park borders, and local wildlife.
            </p>
          </div>

          <div>
            <h5 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest mb-4">Quick Links</h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#fleet" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Vehicle Fleet</a></li>
              <li><a href="#experience" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Trail Experience</a></li>
              <li><a href="#reviews" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Guest Reviews</a></li>
              <li><a href="#contact" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Location & Map</a></li>
            </ul>
          </div>

          <div>
            <h5 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest mb-4">Legal & Trust</h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setShowPrivacyModal(true)} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-left">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => setShowTermsModal(true)} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-left">
                  Rental Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest mb-4">Udawalawe Office</h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Main Junction, Udawalawe, Sri Lanka.<br />
              Hotline: +94 76 913 1967
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-800 pt-6 text-center text-xs text-slate-400 dark:text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Udawalawe Bicycle Rentals. All rights reserved.</p>
          <p>Designed for Udawalawe Eco-Tourism</p>
        </div>
      </footer>
    </div>
  );
}
