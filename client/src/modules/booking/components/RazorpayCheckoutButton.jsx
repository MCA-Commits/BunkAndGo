import { useState } from 'react';
import { ShieldCheck, WalletCards } from 'lucide-react';
import { createBookingOrder, verifyBookingPayment } from '../api/bookingApi';

export default function RazorpayCheckoutButton({ payload, onConfirmed, onBusyChange, disabled }) {
  const [sandbox, setSandbox] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function beginPayment() {
    if (!payload?.items?.length || !payload.booking_date) {
      setError('Add at least one deal and choose a booking date.');
      return;
    }
    setLoading(true);
    onBusyChange?.(true);
    setError('');
    try {
      const order = await createBookingOrder(payload);
      let confirmed;

      if (sandbox || order.sandbox) {
        confirmed = await verifyBookingPayment({
          booking_id: order.booking_id,
          booking_ids: order.booking_ids,
          razorpay_order_id: order.razorpay_order_id,
          sandbox: true,
        });
      } else {
        if (!window.Razorpay) throw new Error('Razorpay checkout is unavailable. Enable Demo Sandbox Pay or add the Razorpay script.');
        const checkout = new window.Razorpay({
          key: order.key_id,
          amount: Math.round(order.total_amount * 100),
          currency: order.currency || 'INR',
          name: 'Bunk & Go',
          description: 'Unified squad booking',
          order_id: order.razorpay_order_id,
          prefill: payload.student || {},
          handler: async (response) => {
            try {
              setLoading(true);
              onBusyChange?.(true);
              confirmed = await verifyBookingPayment({
                booking_id: order.booking_id,
                booking_ids: order.booking_ids,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              onConfirmed(confirmed);
            } catch (verifyError) {
              setError(verifyError?.response?.data?.message || verifyError.message || 'Payment verification failed.');
            } finally {
              setLoading(false);
              onBusyChange?.(false);
            }
          },
          theme: { color: '#4F46E5' },
          modal: {
            ondismiss: () => {
              setLoading(false);
              onBusyChange?.(false);
            },
          },
        });
        checkout.on('payment.failed', (response) => {
          setError(response.error?.description || 'Payment failed.');
          setLoading(false);
          onBusyChange?.(false);
        });
        checkout.open();
        setLoading(false);
        return;
      }
      onConfirmed(confirmed);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError.message || 'Could not start checkout.');
    } finally {
      setLoading(false);
      onBusyChange?.(false);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:p-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">Secure checkout</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">Confirm the squad plan</h2>
      </div>
      <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50 p-3">
        <span className="flex items-center gap-2 text-sm font-bold text-indigo-800"><ShieldCheck size={18} /> Demo Sandbox Pay</span>
        <input type="checkbox" checked={sandbox} onChange={(event) => setSandbox(event.target.checked)} className="h-5 w-5 accent-indigo-600" />
      </label>
      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="button" onClick={beginPayment} disabled={disabled || loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
        <WalletCards size={20} />
        {loading ? 'Processing...' : sandbox ? 'Confirm Demo Payment' : 'Pay securely with Razorpay'}
      </button>
    </section>
  );
}
