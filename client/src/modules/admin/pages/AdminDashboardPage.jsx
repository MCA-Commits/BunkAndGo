import { useState } from 'react';
import { useTripCart } from '../../../components/common/TripCartContext';
import { CATEGORIES, CITIES } from '../../explorer/data/mockPlaces';
import AdminStats from '../components/AdminStats';
import PlaceFormModal from '../components/PlaceFormModal';
import PlaceTable from '../components/PlaceTable';
import { useAdminPlaces } from '../hooks/useAdminPlaces';

export default function AdminDashboardPage() {
  const { pushToast } = useTripCart();
  const [city, setCity] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [availability, setAvailability] = useState('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const {
    places,
    summary,
    loading,
    error,
    reload,
    createPlace,
    updatePlace,
    removePlace,
  } = useAdminPlaces({ city, category, search, availability });

  function handleOpenCreate() {
    setEditingPlace(null);
    setModalOpen(true);
  }

  function handleOpenEdit(place) {
    setEditingPlace(place);
    setModalOpen(true);
  }

  async function handleSavePlace(payload) {
    if (editingPlace?.id) {
      await updatePlace(editingPlace.id, payload);
      pushToast(`Updated ${payload.name}.`, 'success');
    } else {
      await createPlace(payload);
      pushToast(`Added ${payload.name} to ${payload.city}.`, 'success');
    }
  }

  async function handleToggleAvailability(place) {
    setBusyId(place.id);
    try {
      const nextState = !place.isAvailable;
      await updatePlace(place.id, { isAvailable: nextState });
      pushToast(
        `${place.name} marked ${nextState ? 'active' : 'paused'}.`,
        'info'
      );
    } catch (err) {
      pushToast(err?.response?.data?.message || 'Failed to update status.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeletePlace(place) {
    const confirmed = window.confirm(
      `Delete "${place.name}" from ${place.city}? This cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(place.id);
    try {
      await removePlace(place.id);
      pushToast(`Deleted ${place.name}.`, 'info');
    } catch (err) {
      pushToast(err?.response?.data?.message || 'Failed to delete place.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
            Admin Place Manager
          </span>
          <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Manage Destinations &amp; Pricing
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Curate student-friendly spots, hostels, eateries, and rides synced with Explorer.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 sm:text-sm"
        >
          + Add New Place
        </button>
      </header>

      <AdminStats summary={summary} />

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Search Places
          </label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, city, or description..."
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Filter City
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          >
            <option value="ALL">All Cities</option>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Availability
          </label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="available">Active Only</option>
            <option value="unavailable">Paused Only</option>
          </select>
        </div>
      </div>

      <PlaceTable
        places={places}
        loading={loading}
        error={error}
        onRetry={reload}
        onEdit={handleOpenEdit}
        onToggleAvailability={handleToggleAvailability}
        onDelete={handleDeletePlace}
        busyId={busyId}
      />

      <PlaceFormModal
        isOpen={modalOpen}
        initialPlace={editingPlace}
        onClose={() => setModalOpen(false)}
        onSave={handleSavePlace}
      />
    </section>
  );
}
