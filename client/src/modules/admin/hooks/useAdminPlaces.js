import { useCallback, useEffect, useState } from 'react';
import {
  createAdminPlace,
  deleteAdminPlace,
  fetchAdminPlaces,
  updateAdminPlace,
} from '../api/adminApi';

export function useAdminPlaces({ city, category, search, availability }) {
  const [places, setPlaces] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    available: 0,
    unavailable: 0,
    citiesCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const timer = setTimeout(() => {
      fetchAdminPlaces({ city, category, search, availability })
        .then((data) => {
          if (!active) return;
          setPlaces(data.places);
          setSummary(data.summary);
          setLoading(false);
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err?.response?.data?.message ||
              err?.message ||
              'Failed to load admin places.'
          );
          setLoading(false);
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [city, category, search, availability, tick]);

  const reload = useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  const createPlace = useCallback(
    async (payload) => {
      const created = await createAdminPlace(payload);
      reload();
      return created;
    },
    [reload]
  );

  const updatePlace = useCallback(
    async (id, payload) => {
      const updated = await updateAdminPlace(id, payload);
      reload();
      return updated;
    },
    [reload]
  );

  const removePlace = useCallback(
    async (id) => {
      await deleteAdminPlace(id);
      reload();
    },
    [reload]
  );

  return {
    places,
    summary,
    loading,
    error,
    reload,
    createPlace,
    updatePlace,
    removePlace,
  };
}
