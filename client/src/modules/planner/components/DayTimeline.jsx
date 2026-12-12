import React, { useMemo, useState } from 'react';

const CATEGORY_STYLES = {
  SPOT: 'bg-rose-100 text-rose-700 border-rose-200',
  RESTAURANT: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  STAY: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  TRANSPORT: 'bg-amber-100 text-amber-700 border-amber-200',
};

const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Night'];

export default function DayTimeline({
  trip,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}) {
  const daysCount = Math.max(1, Number(trip?.days) || 1);
  const [activeDay, setActiveDay] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    title: '',
    category: 'SPOT',
    timeSlot: 'Morning',
    estimatedCost: 200,
    notes: '',
  });

  const dayItems = useMemo(() => {
    const items = trip?.items || [];
    return items
      .filter((item) => Number(item.dayNumber) === activeDay)
      .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  }, [trip?.items, activeDay]);

  const daySpend = useMemo(
    () => dayItems.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0),
    [dayItems]
  );

  const dailyBudgetTarget = Math.round((Number(trip?.totalBudget) || 0) / daysCount);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    await onAddItem?.({
      ...newItem,
      dayNumber: activeDay,
      estimatedCost: Number(newItem.estimatedCost) || 0,
    });
    setNewItem({
      title: '',
      category: 'SPOT',
      timeSlot: 'Morning',
      estimatedCost: 200,
      notes: '',
    });
    setShowAddForm(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Day-by-Day Smart Timeline</h3>
          <p className="text-xs text-slate-500">
            Day {activeDay} estimated spend: ₹{daySpend.toLocaleString('en-IN')} / ₹
            {dailyBudgetTarget.toLocaleString('en-IN')} daily target
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition cursor-pointer"
        >
          {showAddForm ? 'Cancel' : `+ Add to Day ${activeDay}`}
        </button>
      </div>

      {/* Day 1 / Day 2 / Day 3 Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: daysCount }, (_, i) => i + 1).map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setActiveDay(day)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeDay === day
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Day {day}
          </button>
        ))}
      </div>

      {/* Optional Add Item Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <input
            type="text"
            placeholder="Place or activity name"
            value={newItem.title}
            onChange={(e) => setNewItem((p) => ({ ...p, title: e.target.value }))}
            required
            className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          />
          <select
            value={newItem.category}
            onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="SPOT">SPOT</option>
            <option value="RESTAURANT">RESTAURANT</option>
            <option value="STAY">STAY</option>
            <option value="TRANSPORT">TRANSPORT</option>
          </select>
          <select
            value={newItem.timeSlot}
            onChange={(e) => setNewItem((p) => ({ ...p, timeSlot: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              placeholder="₹ Cost"
              value={newItem.estimatedCost}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, estimatedCost: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              Add
            </button>
          </div>
        </form>
      )}

      {/* Timeline List */}
      {dayItems.length === 0 ? (
        <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300">
          <p className="text-sm text-slate-500">
            No activities planned for Day {activeDay} yet.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-indigo-100 space-y-4">
          {dayItems.map((item) => {
            const badgeClass =
              CATEGORY_STYLES[item.category] || 'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <div
                key={item.id}
                className="relative bg-slate-50 hover:bg-slate-100/80 transition rounded-xl p-4 border border-slate-200"
              >
                <span className="absolute -left-[31px] top-5 w-3.5 h-3.5 rounded-full bg-indigo-600 ring-4 ring-white" />

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-indigo-600 uppercase">
                        {item.timeSlot || 'Anytime'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeClass}`}
                      >
                        {item.category}
                      </span>
                      {item.votes > 0 && (
                        <span className="text-[11px] text-slate-500 font-medium">
                          👍 {item.votes} votes
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 text-base">
                      {item.title || item.place?.name}
                    </h4>
                    {item.notes && (
                      <p className="text-xs text-slate-500">{item.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900 text-sm">
                      ₹{(Number(item.estimatedCost) || 0).toLocaleString('en-IN')}
                    </span>

                    <select
                      aria-label="Move to day"
                      value={item.dayNumber}
                      onChange={(e) =>
                        onUpdateItem?.(item.id, { dayNumber: Number(e.target.value) })
                      }
                      className="text-xs rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-700"
                    >
                      {Array.from({ length: daysCount }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={d}>
                          Day {d}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onDeleteItem?.(item.id)}
                      className="text-xs text-rose-600 hover:text-rose-800 font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
