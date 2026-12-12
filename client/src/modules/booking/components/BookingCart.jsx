import { Minus, Plus, Trash2, Building2, Bike, Utensils, Ticket } from 'lucide-react';

const categoryIcons = {
  STAY: Building2,
  BIKE_RENTAL: Bike,
  RESTAURANT_TABLE: Utensils,
  ACTIVITY_PASS: Ticket,
};

export default function BookingCart({
  items,
  bookingDate,
  onDateChange,
  onQuantityChange,
  onRemove,
}) {
  const groupSize = items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const total = items.reduce((sum, item) => sum + Number(item.unit_price) * Number(item.quantity), 0);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xl backdrop-blur-md">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Unified cart</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Plan details</h2>
        </div>
        <label className="text-sm font-semibold text-slate-700">
          Booking date
          <input
            type="date"
            value={bookingDate}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(event) => onDateChange(event.target.value)}
            className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
          Add a student deal to start your booking.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const Icon = categoryIcons[item.booking_type] || Ticket;
            return (
              <article key={`${item.place_id}-${item.booking_type}`} className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="rounded-xl bg-indigo-100 p-2 text-indigo-600"><Icon size={20} /></span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-bold text-slate-900">{item.place_name}</h3>
                      <span className="rounded-full bg-orange-100 px-2 py-1 text-[10px] font-bold text-orange-700">
                        {item.booking_type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">₹{Number(item.unit_price).toLocaleString('en-IN')} per student</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white">
                    <button type="button" aria-label={`Decrease ${item.place_name}`} onClick={() => onQuantityChange(item.place_id, item.quantity - 1)} className="p-2 text-slate-600 hover:text-indigo-600"><Minus size={16} /></button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button type="button" aria-label={`Increase ${item.place_name}`} onClick={() => onQuantityChange(item.place_id, item.quantity + 1)} className="p-2 text-slate-600 hover:text-indigo-600"><Plus size={16} /></button>
                  </div>
                  <p className="w-24 text-right font-bold text-slate-900">₹{(item.unit_price * item.quantity).toLocaleString('en-IN')}</p>
                  <button type="button" aria-label={`Remove ${item.place_name}`} onClick={() => onRemove(item.place_id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-indigo-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-indigo-700">Per-Student Split</p>
          <p className="mt-1 text-2xl font-black text-indigo-700">₹{groupSize ? Math.ceil(total / groupSize).toLocaleString('en-IN') : '0'} <span className="text-xs font-semibold">/ student</span></p>
        </div>
        <div className="sm:border-l sm:border-indigo-200 sm:pl-4">
          <p className="text-xs font-semibold text-orange-700">Total Squad Payable</p>
          <p className="mt-1 text-2xl font-black text-slate-900">₹{total.toLocaleString('en-IN')}</p>
        </div>
      </div>
    </section>
  );
}
