import { useAuth } from '../../../components/common/AuthContext';
import { useEffect, useMemo, useRef, useState } from 'react';
import { History, Plus, Sparkles } from 'lucide-react';
import { MOCK_BOOKING_DEALS } from '../data/mockBookingDeals';
import { getUserBookings } from '../api/bookingApi';
import BookingCart from '../components/BookingCart';
import RazorpayCheckoutButton from '../components/RazorpayCheckoutButton';
import QrTripPass from '../components/QrTripPass';
import { useTripCart } from '../../../components/common/TripCartContext';

export default function BookingPage({ initialItems = [] }) {
  const { user } = useAuth();
  const [guest] = useState(() => {
    const id = localStorage.getItem('bookingGuest') || crypto.randomUUID();
    localStorage.setItem('bookingGuest', id);
    return id;
  });
  const userId = user?.id || guest;
  const { updateCartQuantity } = useTripCart();
  const [items, setItems] = useState([]);
  const [bookingDate, setBookingDate] = useState('');
  const [activeTab, setActiveTab] = useState('book');
  const [confirmed, setConfirmed] = useState(null);
  const [pastBookings, setPastBookings] = useState([]);
  const [loadingPast, setLoadingPast] = useState(false);
  const previousExternalIds = useRef(new Set());

  useEffect(() => {
    const externalItems = initialItems.map((item) => ({
      place_id: String(item.id),
      place_name: item.name,
      booking_type:
        item.category === 'STAY'
          ? 'STAY'
          : ['RENTAL', 'TRANSPORT'].includes(item.category)
          ? 'BIKE_RENTAL'
          : item.category === 'RESTAURANT'
          ? 'RESTAURANT_TABLE'
          : 'ACTIVITY_PASS',
      unit_price: Number(item.costPerPerson || 0),
      quantity: Number(item.quantity || 1),
      tags: [item.city, item.category].filter(Boolean),
    }));
    const externalIds = new Set(externalItems.map((item) => item.place_id));
    setItems((current) => {
      const localItems = current.filter((item) => !previousExternalIds.current.has(item.place_id));
      return [...externalItems, ...localItems.filter((item) => !externalIds.has(item.place_id))];
    });
    previousExternalIds.current = externalIds;
  }, [initialItems]);

  useEffect(() => {
    if (activeTab !== 'past') return;
    setLoadingPast(true);
    getUserBookings(userId)
      .then(setPastBookings)
      .finally(() => setLoadingPast(false));
  }, [activeTab, userId]);

  function addDeal(deal) {
    setConfirmed(null);
    setItems((current) => {
      const existing = current.find((item) => item.place_id === deal.place_id);
      if (existing) {
        return current.map((item) => item.place_id === deal.place_id
          ? { ...item, quantity: item.quantity + 1 }
          : item);
      }
      return [...current, { ...deal, quantity: 1 }];
    });
  }

  function changeQuantity(placeId, quantity) {
    if (previousExternalIds.current.has(placeId)) {
      updateCartQuantity(placeId, quantity);
    }
    setItems((current) => quantity < 1
      ? current.filter((item) => item.place_id !== placeId)
      : current.map((item) => item.place_id === placeId ? { ...item, quantity } : item));
  }

  const payload = useMemo(() => ({
    user_id: userId,
    trip_id: null,
    booking_date: bookingDate,
    items: items.map(({ place_id, booking_type, quantity, unit_price }) => ({
      place_id,
      booking_type,
      quantity,
      unit_price,
    })),
  }), [bookingDate, items, userId]);

  return (
    <section className="min-h-screen bg-slate-950 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 py-5">
          <span className="text-xl font-black tracking-tight text-white">Bunk &amp; Go</span>
          <div className="flex rounded-xl border border-white/10 bg-white/10 p-1 backdrop-blur-md" role="tablist" aria-label="Booking sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'book'}
              onClick={() => setActiveTab('book')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold sm:px-4 sm:text-sm ${
                activeTab === 'book'
                  ? 'bg-white text-[#4F46E5] shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Book
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'past'}
              onClick={() => setActiveTab('past')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold sm:px-4 sm:text-sm ${
                activeTab === 'past'
                  ? 'bg-white text-[#4F46E5] shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <History size={15} /> Past bookings
            </button>
          </div>
        </div>

        <header
          className="relative min-h-[280px] overflow-hidden rounded-[2rem] bg-cover bg-center shadow-2xl"
          style={{
            backgroundImage:
              'linear-gradient(100deg, rgba(15,23,42,.96), rgba(49,46,129,.82), rgba(15,23,42,.30)), url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80")',
          }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:36px_36px]" />
          <div className="relative px-6 py-10 text-white sm:px-12 sm:py-14">
            <p className="flex items-center gap-2 text-sm font-bold text-[#FDBA74]">
              <Sparkles size={16} /> Chennai &amp; Tamil Nadu student trips
            </p>
            <h1 className="mt-2 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">
              Build your squad plan
            </h1>
            <p className="mt-3 max-w-lg text-base text-indigo-100 sm:text-lg">
              Add stays, rides, tables and passes, then confirm the whole trip in one checkout.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold backdrop-blur-md">{items.length} deals</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold backdrop-blur-md">
                {items.reduce((sum, item) => sum + Number(item.quantity), 0)} students
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold backdrop-blur-md">
                {bookingDate ? new Date(`${bookingDate}T00:00:00`).toLocaleDateString('en-IN') : 'Date not set'}
              </span>
            </div>
          </div>
        </header>

        {activeTab === 'past' ? (
          <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">Trip history</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">My Past Bookings</h2>
            </div>
            {loadingPast ? (
              <div className="mt-5 grid gap-3 md:grid-cols-2" aria-busy="true">
                {[0, 1].map((item) => (
                  <div key={item} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
                ))}
              </div>
            ) : pastBookings.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
                No bookings yet.
              </p>
            ) : (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {pastBookings.map((booking) => (
                  <article key={booking.id} className="rounded-2xl border border-slate-200 p-4 transition-shadow hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#4F46E5]">
                        {booking.booking_type.replace('_', ' ')}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        booking.payment_status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {booking.payment_status}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-slate-500">
                      {new Date(booking.booking_date).toLocaleDateString('en-IN')}
                    </p>
                    <p className="mt-1 font-black text-slate-900">
                      ₹{Number(booking.total_amount).toLocaleString('en-IN')} · Qty {booking.quantity}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:p-5">
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">Quick add</p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Student deals</h2>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#4F46E5]">
                    {MOCK_BOOKING_DEALS.length} options
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {MOCK_BOOKING_DEALS.map((deal) => (
                    <article
                      key={deal.place_id}
                      className="group rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg"
                    >
                      <span className="inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#4F46E5]">
                        {deal.booking_type.replace('_', ' ')}
                      </span>
                      <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900">{deal.place_name}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{deal.tags.join(' · ')}</p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <div>
                          <span className="text-base font-bold text-slate-900">₹{deal.unit_price}</span>
                          <span className="ml-1 text-xs text-slate-500">/ student</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addDeal(deal)}
                          className="flex items-center gap-1 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
                        >
                          <Plus size={15} /> Add
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <BookingCart
                items={items}
                bookingDate={bookingDate}
                onDateChange={(value) => {
                  setBookingDate(value);
                  setConfirmed(null);
                }}
                onQuantityChange={changeQuantity}
                onRemove={(placeId) => {
                  if (previousExternalIds.current.has(placeId)) {
                    updateCartQuantity(placeId, 0);
                  }
                  setItems((current) =>
                    current.filter((item) => item.place_id !== placeId));
                }}
              />
            </div>

            <aside className="space-y-5 lg:sticky lg:top-4">
              <RazorpayCheckoutButton
                payload={payload}
                disabled={items.length === 0}
                onConfirmed={(booking) => setConfirmed({
                  ...booking,
                  razorpay_order_id: booking.razorpay_order_id,
                })}
              />
              {confirmed && (
                <QrTripPass
                  booking={confirmed}
                  items={items}
                  bookingDate={bookingDate}
                />
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
