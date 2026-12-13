import React, { useEffect, useState } from 'react';
import { useAuth } from '../../components/common/AuthContext';
import { useTripCart } from '../../components/common/TripCartContext';
import tripsApi from './tripsApi';
import BudgetPlannerForm from './components/BudgetPlannerForm';
import DayTimeline from './components/DayTimeline';
import GroupVoteRoom from './components/GroupVoteRoom';
import BillSplitter from './components/BillSplitter';

const TABS = [
  { id: 'timeline', label: '1. Day Timeline' },
  { id: 'vote', label: '2. Group Vote Room' },
  { id: 'split', label: '3. Bill Splitter (Who Owes Whom)' },
];

export default function PlannerPage() {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { tripPlaces, removeFromTrip, pushToast } = useTripCart();
  const [destinations, setDestinations] = useState([]);
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [expenseData, setExpenseData] = useState({
    expenses: [],
    balances: [],
    settlements: [],
    totalSpent: 0,
  });
  const [activeTab, setActiveTab] = useState('timeline');
  const [showCreateForm, setShowCreateForm] = useState(true);
  const [inviteInput, setInviteInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const [dests, userTrips] = await Promise.allSettled([
          tripsApi.getDestinations(),
          tripsApi.listTrips(),
        ]);
        if (dests.status === 'fulfilled') setDestinations(dests.value || []);
        if (userTrips.status === 'fulfilled') setTrips(userTrips.value || []);

        const params = new URLSearchParams(window.location.search);
        const inviteCode = params.get('invite');
        if (inviteCode) {
          await loadTripByInvite(inviteCode);
        }
      } catch {
        // Non-blocking initial fetch
      }
    };
    init();
  }, []);

  const loadExpenses = async (tripId) => {
    try {
      const data = await tripsApi.getExpenses(tripId);
      setExpenseData(data);
    } catch {
      // Ignore if offline/unseeded
    }
  };

  const loadTrip = async (tripId) => {
    setLoading(true);
    setError('');
    try {
      const trip = await tripsApi.getTrip(tripId);
      setActiveTrip(trip);
      setShowCreateForm(false);
      await loadExpenses(trip.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load trip');
    } finally {
      setLoading(false);
    }
  };

  const loadTripByInvite = async (code) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const trip = await tripsApi.getTripByInviteCode(clean);
      setActiveTrip(trip);
      setShowCreateForm(false);
      setActiveTab('vote');
      await loadExpenses(trip.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid invite code');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrip = async (formPayload) => {
    setLoading(true);
    setError('');
    try {
      const created = await tripsApi.createTrip(formPayload);
      setActiveTrip(created);
      setTrips((prev) => [created, ...prev]);
      setShowCreateForm(false);
      setActiveTab('timeline');
      await loadExpenses(created.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate smart itinerary');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async (itemPayload) => {
    if (!activeTrip) return;
    try {
      const createdItem = await tripsApi.addItineraryItem(activeTrip.id, itemPayload);
      setActiveTrip((prev) => ({
        ...prev,
        items: [...(prev.items || []), createdItem],
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add item');
    }
  };

  const handleUpdateItem = async (itemId, updates) => {
    if (!activeTrip) return;
    try {
      const updated = await tripsApi.updateItineraryItem(
        activeTrip.id,
        itemId,
        updates
      );
      setActiveTrip((prev) => ({
        ...prev,
        items: (prev.items || []).map((it) => (it.id === itemId ? updated : it)),
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!activeTrip) return;
    try {
      await tripsApi.deleteItineraryItem(activeTrip.id, itemId);
      setActiveTrip((prev) => ({
        ...prev,
        items: (prev.items || []).filter((it) => it.id !== itemId),
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item');
    }
  };

  const handleVoteItem = async (itemId, direction) => {
    if (!activeTrip) return;
    try {
      const updated = await tripsApi.voteItem(activeTrip.id, itemId, direction);
      setActiveTrip((prev) => ({
        ...prev,
        items: (prev.items || []).map((it) => (it.id === itemId ? updated : it)),
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register vote');
    }
  };

  const handleAddExpense = async (expensePayload) => {
    if (!activeTrip) return;
    try {
      const updatedSummary = await tripsApi.addExpense(activeTrip.id, expensePayload);
      setExpenseData(updatedSummary);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!activeTrip) return;
    try {
      const updatedSummary = await tripsApi.deleteExpense(activeTrip.id, expenseId);
      setExpenseData(updatedSummary);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete expense');
    }
  };

  const handleAddSavedPlaceToTrip = async (place) => {
    if (!activeTrip) {
      pushToast('Create or open a trip first to add this spot to the timeline.', 'info');
      return;
    }
    await handleAddItem({
      placeId: place.id,
      dayNumber: 1,
      timeSlot: 'Afternoon',
      title: place.name,
      category: place.category || 'SPOT',
      estimatedCost: Number(place.costPerPerson || 0),
      notes: `Added from Explorer (${place.city})`,
    });
    pushToast(`Added ${place.name} to ${activeTrip.title}.`, 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Top Header & Join Room Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Bunk &amp; Go Smart Planner
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Auto-build Day 1/2/3 itineraries, vote with your squad, and split bills cleanly.
            {isAuthenticated && user?.name ? ` · Signed in as ${user.name}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadTripByInvite(inviteInput);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value)}
              placeholder="Invite code (e.g. CT-8F3A9C)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm bg-white"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Join Room
            </button>
          </form>

          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {showCreateForm && activeTrip ? 'Back to Active Trip' : '+ New Smart Trip'}
          </button>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3">
          <p className="text-xs font-medium text-indigo-900">
            Sign in with your college account to save trips under your profile.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Student Sign In
          </button>
        </div>
      )}

      {tripPlaces.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
              Saved from Explorer ({tripPlaces.length})
            </span>
            <span className="text-[11px] text-slate-500">
              {activeTrip ? `Click "+ Add to Trip" to insert into ${activeTrip.title}` : 'Generate or pick a trip below to add these spots'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {tripPlaces.map((place) => (
              <div
                key={place.id}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              >
                <span className="font-semibold text-slate-800">{place.name}</span>
                <span className="text-slate-500">({place.city} · ₹{place.costPerPerson || 0})</span>
                {activeTrip && (
                  <button
                    type="button"
                    onClick={() => handleAddSavedPlaceToTrip(place)}
                    className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                  >
                    + Add to Trip
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeFromTrip(place.id)}
                  aria-label={`Remove ${place.name}`}
                  className="rounded px-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="font-bold text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Saved Trips Quick Switcher */}
      {trips.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-semibold text-slate-500 shrink-0">
            Your Trips:
          </span>
          {trips.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => loadTrip(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                activeTrip?.id === t.id && !showCreateForm
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.title} ({t.days}D • ₹{Number(t.totalBudget).toLocaleString('en-IN')})
            </button>
          ))}
        </div>
      )}

      {/* Create Form OR Active Trip Workspace */}
      {showCreateForm || !activeTrip ? (
        <BudgetPlannerForm key={destinations[0]?.id}
          destinations={destinations}
          onCreateTrip={handleCreateTrip}
          isSubmitting={loading}
        />
      ) : (
        <div className="space-y-6">
          {/* Active Trip Summary Banner */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{activeTrip.title}</h2>
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {activeTrip.inviteCode}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {activeTrip.destination?.name || 'Destination'} • {activeTrip.days} Days •{' '}
                {activeTrip.groupSize} Students • Budget: ₹
                {Number(activeTrip.totalBudget).toLocaleString('en-IN')}
              </p>
            </div>

            {/* Sub-navigation Tabs */}
            <div className="flex flex-wrap gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'timeline' && (
            <DayTimeline
              trip={activeTrip}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
            />
          )}

          {activeTab === 'vote' && (
            <GroupVoteRoom
              trip={activeTrip}
              onVoteItem={handleVoteItem}
              onProposeSpot={handleAddItem}
            />
          )}

          {activeTab === 'split' && (
            <BillSplitter
              expenseData={expenseData}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}
        </div>
      )}
    </div>
  );
}
