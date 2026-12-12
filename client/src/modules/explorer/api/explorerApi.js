import axios from 'axios';
import { MOCK_PLACES } from '../data/mockPlaces';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
});

/**
 * Normalizes place records from either backend or mock data so UI components
 * stay insulated from minor schema or casing adjustments.
 */
function normalizePlace(raw) {
  return {
    id: raw.id,
    name: raw.name,
    category: String(raw.category || 'SPOT').toUpperCase(),
    city: raw.city,
    latitude: Number(raw.latitude),
    longitude: Number(raw.longitude),
    costPerPerson: Number(raw.costPerPerson ?? 0),
    rating: Number(raw.rating ?? 0),
    imageUrl: raw.imageUrl || '',
    description: raw.description || '',
  };
}

function createAbortError() {
  const err = new Error('Request canceled');
  err.name = 'CanceledError';
  err.code = 'ERR_CANCELED';
  return err;
}

export function isRequestCanceled(err) {
  return (
    axios.isCancel(err) ||
    err?.name === 'CanceledError' ||
    err?.name === 'AbortError' ||
    err?.code === 'ERR_CANCELED'
  );
}

function delayWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      reject(createAbortError());
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function filterMockPlaces({ city, category, minCost, maxCost }) {
  const targetCity = String(city || '').trim().toLowerCase();
  const targetCategory = String(category || 'ALL').toUpperCase();
  const parsedMin = minCost !== '' && minCost !== null && minCost !== undefined ? Number(minCost) : null;
  const parsedMax = maxCost !== '' && maxCost !== null && maxCost !== undefined ? Number(maxCost) : null;

  return MOCK_PLACES.filter((place) => {
    if (targetCity && place.city.toLowerCase() !== targetCity) return false;
    if (targetCategory && targetCategory !== 'ALL' && place.category !== targetCategory) {
      return false;
    }
    if (parsedMin !== null && !Number.isNaN(parsedMin) && place.costPerPerson < parsedMin) {
      return false;
    }
    if (parsedMax !== null && !Number.isNaN(parsedMax) && place.costPerPerson > parsedMax) {
      return false;
    }
    return true;
  }).map(normalizePlace);
}

/**
 * Fetches filtered places for a destination city.
 * API contract: GET /api/destinations/:city/places?category=SPOT&minCost=0&maxCost=1000
 */
export async function fetchPlaces({ city, category = 'ALL', minCost, maxCost }, { signal } = {}) {
  if (!city) return [];

  if (USE_MOCK) {
    await delayWithAbort(500, signal);
    return filterMockPlaces({ city, category, minCost, maxCost });
  }

  const params = {};
  if (category && category !== 'ALL') {
    params.category = category;
  }
  if (minCost !== '' && minCost !== null && minCost !== undefined) {
    params.minCost = Number(minCost);
  }
  if (maxCost !== '' && maxCost !== null && maxCost !== undefined) {
    params.maxCost = Number(maxCost);
  }

  const response = await apiClient.get(
    `/api/destinations/${encodeURIComponent(city)}/places`,
    { params, signal }
  );

  const list = Array.isArray(response.data)
    ? response.data
    : response.data?.places ?? response.data?.data ?? [];

  return list.map(normalizePlace);
}
