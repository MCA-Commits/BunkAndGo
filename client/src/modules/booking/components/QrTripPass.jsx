import { Printer, MapPin, Users, CalendarDays } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function QrTripPass({ booking, items, bookingDate }) {
  if (!booking) return null;
  const groupSize = items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const qrCode = booking.qr_ticket_code || 'BUNK&GO-PENDING';

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between bg-[#4F46E5] px-5 py-4 text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">Bunk & Go</p>
          <h2 className="mt-1 text-xl font-black">Squad Trip Pass</h2>
        </div>
        <span className="rounded-full bg-emerald-400 px-3 py-1 text-xs font-black text-emerald-950">PAID</span>
      </div>
      <div className="grid gap-5 p-5 md:grid-cols-[170px_1fr]">
        <div className="flex items-center justify-center rounded-2xl bg-slate-50 p-3">
          <QRCodeSVG value={qrCode} size={150} level="H" includeMargin />
        </div>
        <div>
          <p className="font-mono text-sm font-black tracking-wider text-indigo-700">{qrCode}</p>
          <p className="mt-1 text-xs text-slate-500">Razorpay order: {booking.razorpay_order_id || 'Demo sandbox'}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <p className="flex items-center gap-2 text-slate-600"><CalendarDays size={16} /> {bookingDate || 'Not set'}</p>
            <p className="flex items-center gap-2 text-slate-600"><Users size={16} /> {groupSize} students</p>
          </div>
          <div className="mt-4 space-y-2">
            {items.map((item) => (
              <div key={`${item.place_id}-${item.booking_type}`} className="flex items-start justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span className="flex items-start gap-2 text-sm font-semibold text-slate-700"><MapPin className="mt-0.5 shrink-0 text-orange-500" size={15} /> {item.place_name}</span>
                <span className="ml-3 text-sm font-bold text-slate-900">×{item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <button type="button" onClick={() => window.print()} className="m-5 mt-0 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-50"><Printer size={17} /> Print / Save PDF</button>
    </section>
  );
}
