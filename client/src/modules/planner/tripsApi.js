import axios from 'axios';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const tripsApi = {
  // Destinations (from Member 3's endpoint for dropdown)
  async getDestinations() {
    const res = await api.get('/destinations');
    return res.data?.data ?? res.data ?? [];
  },

  // Smart Itinerary & Trips
  async createTrip(payload) {
    const res = await api.post('/trips', payload);
    return res.data?.data ?? res.data;
  },

  async listTrips() {
    const res = await api.get('/trips');
    return res.data?.data ?? res.data ?? [];
  },

  async getTrip(tripId) {
    const res = await api.get(`/trips/${tripId}`);
    return res.data?.data ?? res.data;
  },

  async getTripByInviteCode(inviteCode) {
    const res = await api.get(`/trips/invite/${encodeURIComponent(inviteCode)}`);
    return res.data?.data ?? res.data;
  },

  // Timeline Items
  async addItineraryItem(tripId, item) {
    const res = await api.post(`/trips/${tripId}/items`, item);
    return res.data?.data ?? res.data;
  },

  async updateItineraryItem(tripId, itemId, updates) {
    const res = await api.patch(`/trips/${tripId}/items/${itemId}`, updates);
    return res.data?.data ?? res.data;
  },

  async deleteItineraryItem(tripId, itemId) {
    const res = await api.delete(`/trips/${tripId}/items/${itemId}`);
    return res.data;
  },

  // Group Room Voting
  async voteItem(tripId, itemId, direction = 'up') {
    const res = await api.post(`/trips/${tripId}/items/${itemId}/vote`, { direction });
    return res.data?.data ?? res.data;
  },

  // Group Bill Splitter ("Who owes whom")
  async getExpenses(tripId, members = []) {
    const query = members.length ? `?members=${encodeURIComponent(members.join(','))}` : '';
    const res = await api.get(`/trips/${tripId}/expenses${query}`);
    return res.data?.data ?? res.data;
  },

  async addExpense(tripId, expense) {
    const res = await api.post(`/trips/${tripId}/expenses`, expense);
    return res.data?.data ?? res.data;
  },

  async deleteExpense(tripId, expenseId) {
    const res = await api.delete(`/trips/${tripId}/expenses/${expenseId}`);
    return res.data?.data ?? res.data;
  },
};

export default tripsApi;
