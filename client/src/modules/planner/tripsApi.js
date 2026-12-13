import { authHttpClient as api } from '../../components/common/authApi';

export const tripsApi = {
  // Destinations (from Member 3's endpoint for dropdown)
  async getDestinations() {
    const res = await api.get('/api/destinations');
    return res.data.destinations ?? [];
  },

  // Smart Itinerary & Trips
  async createTrip(payload) {
    const res = await api.post('/api/trips', payload);
    return res.data?.data ?? res.data;
  },

  async listTrips() {
    const res = await api.get('/api/trips');
    return res.data?.data ?? res.data ?? [];
  },

  async getTrip(tripId) {
    const res = await api.get(`/api/trips/${tripId}`);
    return res.data?.data ?? res.data;
  },

  async getTripByInviteCode(inviteCode) {
    const res = await api.get(`/api/trips/invite/${encodeURIComponent(inviteCode)}`);
    return res.data?.data ?? res.data;
  },

  // Timeline Items
  async addItineraryItem(tripId, item) {
    const res = await api.post(`/api/trips/${tripId}/items`, item);
    return res.data?.data ?? res.data;
  },

  async updateItineraryItem(tripId, itemId, updates) {
    const res = await api.patch(`/api/trips/${tripId}/items/${itemId}`, updates);
    return res.data?.data ?? res.data;
  },

  async deleteItineraryItem(tripId, itemId) {
    const res = await api.delete(`/api/trips/${tripId}/items/${itemId}`);
    return res.data;
  },

  // Group Room Voting
  async voteItem(tripId, itemId, direction = 'up') {
    const res = await api.post(`/api/trips/${tripId}/items/${itemId}/vote`, { direction });
    return res.data?.data ?? res.data;
  },

  // Group Bill Splitter ("Who owes whom")
  async getExpenses(tripId, members = []) {
    const query = members.length ? `?members=${encodeURIComponent(members.join(','))}` : '';
    const res = await api.get(`/api/trips/${tripId}/expenses${query}`);
    return res.data?.data ?? res.data;
  },

  async addExpense(tripId, expense) {
    const res = await api.post(`/api/trips/${tripId}/expenses`, expense);
    return res.data?.data ?? res.data;
  },

  async deleteExpense(tripId, expenseId) {
    const res = await api.delete(`/api/trips/${tripId}/expenses/${expenseId}`);
    return res.data?.data ?? res.data;
  },
};

export default tripsApi;
