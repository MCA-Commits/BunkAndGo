import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPlaces, isRequestCanceled } from '../api/explorerApi';

/**
 * Fetches places for the active explorer filters.
 * Debounces cost range updates by 300ms and aborts stale in-flight requests.
 */
export function usePlaces({ city, category, minCost, maxCost }) {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [debouncedCost, setDebouncedCost] = useState({ minCost, maxCost });
  const [refreshTick, setRefreshTick] = useState(0);
  const activeControllerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCost({ minCost, maxCost });
    }, 300);

    return () => clearTimeout(timer);
  }, [minCost, maxCost]);

  useEffect(() => {
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }

    const controller = new AbortController();
    activeControllerRef.current = controller;

    let isCurrent = true;
    setLoading(true);
    setError(null);

    fetchPlaces(
      {
        city,
        category,
        minCost: debouncedCost.minCost,
        maxCost: debouncedCost.maxCost,
      },
      { signal: controller.signal }
    )
      .then((data) => {
        if (!isCurrent) return;
        setPlaces(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!isCurrent || isRequestCanceled(err)) return;
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Unable to load places right now. Please try again.';
        setError(message);
        setLoading(false);
      });

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [city, category, debouncedCost.minCost, debouncedCost.maxCost, refreshTick]);

  const refetch = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  return { places, loading, error, refetch };
}
