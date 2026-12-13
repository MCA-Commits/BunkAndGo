import { authHttpClient, getStoredToken, isBackendUnavailable } from '../../../components/common/authApi';
import { MOCK_PLACES } from '../../explorer/data/mockPlaces';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const MOCK_PLACES_STORAGE_KEY = 'bunkandgo_admin_mock_places';

function shouldUseLocalPlaces() {
  return USE_MOCK || getStoredToken().startsWith('mock-jwt.');
}

function normalizeAdminPlace(raw) {
  return {
    id: raw.id,
    name: raw.name,
    category: String(raw.category || 'SPOT').toUpperCase(),
    city: raw.city,
    latitude: Number(raw.latitude),
    longitude: Number(raw.longitude),
    costPerPerson: Number(raw.costPerPerson ?? 0),
    rating: Number(raw.rating ?? 4.5),
    imageUrl: raw.imageUrl || '',
    description: raw.description || '',
    isAvailable: raw.isAvailable !== false,
  };
}

function readMockPlaces() {
  try {
    const raw = localStorage.getItem(MOCK_PLACES_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw).map(normalizeAdminPlace);
    }
  } catch {
    // Ignore storage read errors.
  }
  return MOCK_PLACES.map((p) => normalizeAdminPlace({ ...p, isAvailable: true }));
}

function writeMockPlaces(places) {
  try {
    localStorage.setItem(MOCK_PLACES_STORAGE_KEY, JSON.stringify(places));
  } catch {
    // Ignore storage write errors.
  }
}

function buildSummary(places) {
  const cities = new Set(places.map((p) => p.city));
  const available = places.filter((p) => p.isAvailable !== false).length;
  return {
    total: places.length,
    available,
    unavailable: places.length - available,
    citiesCount: cities.size,
  };
}

export async function fetchAdminPlaces({ city = 'ALL', category = 'ALL', search = '', availability = 'all' } = {}) {
  function filterLocalPlaces() {
    const all = readMockPlaces();
    const filtered = all.filter((place) => {
      if (city !== 'ALL' && place.city.toLowerCase() !== city.toLowerCase()) return false;
      if (category !== 'ALL' && place.category !== category) return false;
      if (availability === 'available' && !place.isAvailable) return false;
      if (availability === 'unavailable' && place.isAvailable) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !place.name.toLowerCase().includes(q) &&
          !place.city.toLowerCase().includes(q) &&
          !place.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
    return { places: filtered, summary: buildSummary(all) };
  }

  if (shouldUseLocalPlaces()) {
    return filterLocalPlaces();
  }

  const params = {};
  if (city && city !== 'ALL') params.city = city;
  if (category && category !== 'ALL') params.category = category;
  if (search.trim()) params.search = search.trim();
  if (availability && availability !== 'all') params.availability = availability;

  try {
    const response = await authHttpClient.get('/api/admin/places', { params });
    const places = (response.data?.places || []).map(normalizeAdminPlace);
    return {
      places,
      summary: response.data?.summary || buildSummary(places),
    };
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return filterLocalPlaces();
    }
    throw error;
  }
}

export async function createAdminPlace(payload) {
  function createLocalPlace() {
    const all = readMockPlaces();
    const created = normalizeAdminPlace({
      ...payload,
      id: `plc-${Date.now().toString(36)}`,
    });
    const next = [created, ...all];
    writeMockPlaces(next);
    return created;
  }

  if (shouldUseLocalPlaces()) {
    return createLocalPlace();
  }

  try {
    const response = await authHttpClient.post('/api/admin/places', payload);
    return normalizeAdminPlace(response.data.place);
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return createLocalPlace();
    }
    throw error;
  }
}

export async function updateAdminPlace(id, payload) {
  function updateLocalPlace() {
    const all = readMockPlaces();
    let updatedPlace = null;
    const next = all.map((p) => {
      if (p.id !== id) return p;
      updatedPlace = normalizeAdminPlace({ ...p, ...payload });
      return updatedPlace;
    });
    if (!updatedPlace) throw new Error('Place not found.');
    writeMockPlaces(next);
    return updatedPlace;
  }

  if (shouldUseLocalPlaces()) {
    return updateLocalPlace();
  }

  try {
    const response = await authHttpClient.put(`/api/admin/places/${encodeURIComponent(id)}`, payload);
    return normalizeAdminPlace(response.data.place);
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return updateLocalPlace();
    }
    throw error;
  }
}

export async function deleteAdminPlace(id) {
  function deleteLocalPlace() {
    const all = readMockPlaces();
    const next = all.filter((p) => p.id !== id);
    writeMockPlaces(next);
    return { id };
  }

  if (shouldUseLocalPlaces()) {
    return deleteLocalPlace();
  }

  try {
    const response = await authHttpClient.delete(`/api/admin/places/${encodeURIComponent(id)}`);
    return response.data;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return deleteLocalPlace();
    }
    throw error;
  }
}
