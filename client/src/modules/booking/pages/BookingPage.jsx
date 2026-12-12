import { useEffect, useMemo, useState } from 'react';
import { Plus, History, Sparkles } from 'lucide-react';
import { MOCK_BOOKING_DEALS } from '../data/mockBookingDeals';
import { getUserBookings } from '../api/bookingApi';
import BookingCart from '../components/BookingCart';
import RazorpayCheckoutButton from '../components/RazorpayCheckoutButton';
import QrTripPass from '../components/QrTripPass';

export default function BookingPage() {
  const [items, setItems] = useState([]);
  const [bookingDate, setBookingDate] = useState('');
  const [activeTab, setActiveTab] = useState('book');
  const [confirmed, setConfirmed] = useState(null);
  const [pastBookings, setPastBookings] = useState([]);
  const [loadingPast, setLoadingPast] = useState(false);

  useEffect(() => {
    if (activeTab !== 'past') return;
    setLoadingPast(true);
    getUserBookings('1')
      .then(setPastBookings)
      .finally(() => setLoadingPast(false));
  }, [activeTab]);

  function addDeal(deal) {
    setConfirmed(null);
    setItems((current) => {
      const existing = current.find((item) => item.place_id === deal.place_id);
      if (existing) {
        return current.map((item) => item.place_id === deal.place_id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...current, { ...deal, quantity: 1 }];
    });
  }

  function changeQuantity(placeId, quantity) {
    if (quantity < 1) {
      setItems((current) => current.filter((item) => item.place_id !== placeId));
      return;
    }
    setItems((current) => current.map((item) => item.place_id === placeId ? { ...item, quantity } : item));
  }

  const payload = useMemo(() => ({
    user_id: '1',
    trip_id: null,
    booking_date: bookingDate,
    items: items.map(({ place_id, booking_type, quantity, unit_price }) => ({
      place_id,
      booking_type,
      quantity,
      unit_price,
    })),
  }), [bookingDate, items]);

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-orange-500"><Sparkles size={16} /> Chennai & Tamil Nadu student trips</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Build your squad plan</h1>
          </div>
          <div className="flex rounded-xl bg-white p-1 shadow-sm">
            <button type="button" onClick={() => setActiveTab('book')} className={`rounded-lg px-4 py-2 text-sm font-bold ${activeTab === 'book' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>Book</button>
            <button type="button" onClick={() => setActiveTab('past')} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold ${activeTab === 'past' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}><History size={16} /> Past bookings</button>
          </div>
        </header>

        {activeTab === 'past' ? (
          <section className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold">My Past Bookings</h2>
            {loadingPast ? <p className="mt-4 text-sm text-slate-500">Loading bookings...</p> : pastBookings.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 py-10 text-center text-sm text-slate-500">No bookings yet.</p>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {pastBookings.map((booking) => (
                  <article key={booking.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex justify-between"><span className="text-sm font-bold">{booking.booking_type}</span><span className={`text-xs font-black ${booking.payment_status === 'PAID' ? 'text-emerald-600' : 'text-orange-600'}`}>{booking.payment_status}</span></div>
                    <p className="mt-2 text-sm text-slate-500">{booking.booking_date}</p>
                    <p className="mt-1 font-black">₹{Number(booking.total_amount).toLocaleString('en-IN')} · Qty {booking.quantity}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-orange-500">Quick add</p><h2 className="mt-1 text-xl font-bold">Student deals</h2></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {MOCK_BOOKING_DEALS.map((deal) => (
                    <article key={deal.place_id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <span className="text-[10px] font-black text-indigo-600">{deal.booking_type.replace('_', ' ')}</span>
                      <h3 className="mt-1 font-bold">{deal.place_name}</h3>
                      <p className="mt-1 text-xs text-slate-500">{deal.tags.join(' · ')}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-black text-slate-900">₹{deal.unit_price}<small className="font-semibold text-slate-500"> / student</small></span>
                        <button type="button" onClick={() => addDeal(deal)} className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700"><Plus size={15} /> Add</button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
              <BookingCart items={items} bookingDate={bookingDate} onDateChange={(value) => { setBookingDate(value); setConfirmed(null); }} onQuantityChange={changeQuantity} onRemove={(placeId) => setItems((current) => current.filter((item) => item.place_id !== placeId))} />
            </div>
            <aside className="space-y-6">
              <RazorpayCheckoutButton payload={payload} disabled={items.length === 0} onConfirmed={(booking) => setConfirmed({ ...booking, razorpay_order_id: booking.razorpay_order_id || payload.razorpay_order_id })} />
              {confirmed && <QrTripPass booking={confirmed} items={items} bookingDate={bookingDate} />}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
