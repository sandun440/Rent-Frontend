import { useState } from 'react';

const VEHICLE_CATEGORIES = [
  { value: 'bicycle', label: '🚲 Bicycle' },
  { value: 'threewheeler', label: '🛺 Three Wheeler' },
  { value: 'scooter', label: '🛵 Scooter' },
];

const TYPE_OPTIONS = {
  bicycle: ['Mountain', 'Road', 'Hybrid', 'Other'],
  threewheeler: ['Standard', 'Tourist', 'AC'],
  scooter: ['Electric', 'Petrol', 'Other'],
};

const PRESETS = {
  bicycle: [
    { name: 'Mountain', url: '/images/mountain_bike_preset.png' },
    { name: 'Road', url: '/images/road_bike_preset.png' },
    { name: 'Hybrid', url: '/images/hybrid_bike_preset.png' },
  ],
  threewheeler: [
    { name: 'Standard', url: '/images/threewheeler_standard.png' },
    { name: 'Tourist', url: '/images/threewheeler_tourist.png' },
  ],
  scooter: [],
};

const inputStyle = "w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all";

export default function BicycleForm({ bicycle, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    bicyclenumber: bicycle?.bicyclenumber || '',
    name: bicycle?.name || '',
    vehicleCategory: bicycle?.vehicleCategory || 'bicycle',
    type: bicycle?.type || 'Mountain',
    pricePerHour: bicycle?.pricePerHour || '',
    pricePerDay: bicycle?.pricePerDay || '',
    pricePerWeek: bicycle?.pricePerWeek || '',
    image: bicycle?.image || '',
    description: bicycle?.description || '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCategoryChange = (catValue) => {
    const firstType = TYPE_OPTIONS[catValue][0];
    setForm({ ...form, vehicleCategory: catValue, type: firstType, image: '' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size should be less than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setForm({ ...form, image: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const currentPresets = PRESETS[form.vehicleCategory] || PRESETS.bicycle;
  const currentTypes = TYPE_OPTIONS[form.vehicleCategory] || TYPE_OPTIONS.bicycle;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
      {/* Vehicle Category Selector */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
          Vehicle Category
        </label>
        <div className="grid grid-cols-2 gap-2">
          {VEHICLE_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              disabled={!!bicycle}
              onClick={() => handleCategoryChange(cat.value)}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                form.vehicleCategory === cat.value
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-extrabold shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
              } ${bicycle ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Vehicle Number
        </label>
        <input
          name="bicyclenumber"
          value={form.bicyclenumber}
          onChange={handleChange}
          placeholder={form.vehicleCategory === 'threewheeler' ? 'e.g. TW-001' : form.vehicleCategory === 'scooter' ? 'e.g. SC-001' : 'e.g. BK-001'}
          className={inputStyle}
          required
          disabled={!!bicycle}
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Vehicle Name
        </label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder={form.vehicleCategory === 'threewheeler' ? 'Tuk-Tuk Safari Spec' : form.vehicleCategory === 'scooter' ? 'Udawalawe Scooter' : 'Mountain Explorer X'}
          className={inputStyle}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Type / Variant
        </label>
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className={inputStyle}
        >
          {currentTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Photo Section */}
      <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 space-y-3 bg-slate-50 dark:bg-slate-800/60">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Vehicle Photo
        </label>

        {form.image && (
          <div className="relative h-28 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 shadow bg-slate-200 dark:bg-slate-900 flex items-center justify-center">
            <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setForm({ ...form, image: '' })}
              className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs px-2 py-0.5 font-bold shadow"
            >
              Clear
            </button>
          </div>
        )}

        <div className="space-y-1">
          <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium">Select Preset Image:</span>
          <div className="grid grid-cols-3 gap-2">
            {currentPresets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setForm({ ...form, image: p.url })}
                className={`group relative h-14 rounded-lg overflow-hidden border-2 transition-all ${
                  form.image === p.url ? 'border-emerald-500 scale-95 shadow' : 'border-transparent hover:border-slate-300'
                }`}
              >
                <img src={p.url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] font-bold py-0.5 text-center">
                  {p.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-700">
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium mb-1">Upload Photo File:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-xs text-slate-500 dark:text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 dark:file:bg-emerald-500/10 file:text-emerald-700 dark:file:text-emerald-400 hover:file:bg-emerald-100 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium mb-1">Or Paste Image URL:</label>
            <input
              name="image"
              value={form.image.startsWith('data:') ? '' : form.image}
              onChange={handleChange}
              placeholder="https://example.com/photo.jpg"
              className={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Pricing Rates */}
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-0.5">HR RATE (LKR)</label>
          <input name="pricePerHour" type="number" value={form.pricePerHour} onChange={handleChange} placeholder="500" className={inputStyle} required />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-0.5">DAY RATE (LKR)</label>
          <input name="pricePerDay" type="number" value={form.pricePerDay} onChange={handleChange} placeholder="2500" className={inputStyle} required />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-0.5">WK RATE (LKR)</label>
          <input name="pricePerWeek" type="number" value={form.pricePerWeek} onChange={handleChange} placeholder="12000" className={inputStyle} required />
        </div>
      </div>

      <div className="flex space-x-2 pt-2">
        <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2.5 px-4 rounded-xl flex-1 transition-all shadow-md text-sm">
          {bicycle ? 'Update Vehicle' : 'Add Vehicle'}
        </button>
        <button type="button" onClick={onCancel} className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 font-bold py-2.5 px-4 rounded-xl transition-all text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}