import React, { useMemo, useState } from 'react';

const FALLBACK_DESTINATIONS = [
  { id: 1, name: 'Chennai', state: 'Tamil Nadu' },
  { id: 2, name: 'Pondicherry', state: 'Puducherry' },
  { id: 3, name: 'Ooty', state: 'Tamil Nadu' },
  { id: 4, name: 'Kodaikanal', state: 'Tamil Nadu' },
];

export default function BudgetPlannerForm({
  destinations = [],
  onCreateTrip,
  isSubmitting = false,
}) {
  const destinationList = destinations.length > 0 ? destinations : FALLBACK_DESTINATIONS;

  const [form, setForm] = useState({
    destinationId: destinationList[0]?.id ?? 1,
    title: '',
    totalBudget: 4500,
    days: 3,
    groupSize: 4,
    startDate: '',
  });

  const budgetSplit = useMemo(() => {
    const total = Math.max(0, Number(form.totalBudget) || 0);
    return {
      stay: Math.round(total * 0.35),
      food: Math.round(total * 0.3),
      transport: Math.round(total * 0.2),
      spots: Math.round(total * 0.15),
    };
  }, [form.totalBudget]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === 'totalBudget' || name === 'days' || name === 'groupSize' || name === 'destinationId'
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateTrip?.(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-900">Smart Trip &amp; Budget Planner</h2>
        <p className="text-sm text-slate-500 mt-1">
          Enter your student budget and days — CampusTrail auto-generates a Day 1/2/3 itinerary
          using our 35/30/20/15 split.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Destination
          </label>
          <select
            name="destinationId"
            value={form.destinationId}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {destinationList.map((dest) => (
              <option key={dest.id} value={dest.id}>
                {dest.name} {dest.state ? `(${dest.state})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Trip Name (Optional)
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Sem-End Pondy Squad Trip"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Total Budget per Trip (₹)
          </label>
          <input
            type="number"
            name="totalBudget"
            min={500}
            step={100}
            value={form.totalBudget}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Days
            </label>
            <input
              type="number"
              name="days"
              min={1}
              max={14}
              value={form.days}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Squad Size
            </label>
            <input
              type="number"
              name="groupSize"
              min={1}
              max={30}
              value={form.groupSize}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Start Date (Optional)
          </label>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Live 35% Stay / 30% Food / 20% Transport / 15% Spots Preview */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
          <span>Auto Budget Split Preview</span>
          <span>₹{form.totalBudget.toLocaleString('en-IN')} Total</span>
        </div>

        <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200">
          <div className="bg-indigo-500" style={{ width: '35%' }} title="Stay 35%" />
          <div className="bg-emerald-500" style={{ width: '30%' }} title="Food 30%" />
          <div className="bg-amber-500" style={{ width: '20%' }} title="Transport 20%" />
          <div className="bg-rose-500" style={{ width: '15%' }} title="Spots 15%" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-white rounded-lg p-2.5 border border-slate-200">
            <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 mr-1.5" />
            <span className="text-slate-500">Stay (35%)</span>
            <p className="font-bold text-slate-900 mt-0.5">₹{budgetSplit.stay}</p>
          </div>
          <div className="bg-white rounded-lg p-2.5 border border-slate-200">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
            <span className="text-slate-500">Food (30%)</span>
            <p className="font-bold text-slate-900 mt-0.5">₹{budgetSplit.food}</p>
          </div>
          <div className="bg-white rounded-lg p-2.5 border border-slate-200">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-1.5" />
            <span className="text-slate-500">Transport (20%)</span>
            <p className="font-bold text-slate-900 mt-0.5">₹{budgetSplit.transport}</p>
          </div>
          <div className="bg-white rounded-lg p-2.5 border border-slate-200">
            <span className="inline-block w-2 h-2 rounded-full bg-rose-500 mr-1.5" />
            <span className="text-slate-500">Spots (15%)</span>
            <p className="font-bold text-slate-900 mt-0.5">₹{budgetSplit.spots}</p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
      >
        {isSubmitting ? 'Generating Smart Itinerary...' : 'Generate Smart Itinerary'}
      </button>
    </form>
  );
}
