import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
});

const MOCK_BOOKINGS = [];

function isOfflineError(error) {
  return !error?.response || error.code === 'ECONNABORTED';
}

export async function createBookingOrder(payload) {
  try {
    const response = await apiClient.post('/api/bookings/create-order', payload);
    return response.data;
  } catch (error) {
    if (!isOfflineError(error) && import.meta.env.VITE_USE_MOCK !== 'true') throw error;
    const totalAmount = Math.round(
      (payload.items || []).reduce(
        (sum, item) => sum + Number(item.unit_price) * Number(item.quantity),
        0,
      ) * 100,
    ) / 100;
    const mockOrder = {
      booking_id: `mock-${Date.now()}`,
      booking_ids: [],
      razorpay_order_id: `demo_order_${Date.now()}`,
      total_amount: totalAmount,
      currency: 'INR',
      key_id: 'demo',
      sandbox: true,
    };
    return mockOrder;
  }
}

export async function verifyBookingPayment(payload) {
  try {
    const response = await apiClient.post('/api/bookings/verify', payload);
    return response.data;
  } catch (error) {
    if (!isOfflineError(error) && import.meta.env.VITE_USE_MOCK !== 'true') throw error;
    const first = Math.random().toString(36).replace(/[^a-z0-9]/gi, '').slice(2, 8).toUpperCase();
    const second = Math.random().toString(36).replace(/[^a-z0-9]/gi, '').slice(2, 6).toUpperCase();
    return {
      ...payload,
      id: payload.booking_id,
      payment_status: 'PAID',
      qr_ticket_code: `BUNK&GO-${first}-${second}`,
      razorpay_order_id: payload.razorpay_order_id,
    };
  }
}

export async function getUserBookings(userId) {
  try {
    const response = await apiClient.get(`/api/bookings/user/${encodeURIComponent(userId)}`);
    return Array.isArray(response.data)
      ? response.data
      : response.data?.bookings ?? response.data?.data ?? [];
  } catch (error) {
    if (!isOfflineError(error) && import.meta.env.VITE_USE_MOCK !== 'true') throw error;
    return MOCK_BOOKINGS;
  }
}
