import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const TripCartContext = createContext(null);

const TRIP_STORAGE_KEY = 'bunkandgo_trip_places';
const CART_STORAGE_KEY = 'bunkandgo_booking_cart';
const TRANSPORT_STORAGE_KEY = 'bunkandgo_transport_mode';

function readStoredList(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStoredList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Shared integration bridge connecting Explorer actions (Add to Trip, Book Now),
 * Planner Trip Room, Booking Cart, and Navbar badges/toasts.
 */
export function TripCartProvider({ children }) {
  const [tripPlaces, setTripPlaces] = useState(() => readStoredList(TRIP_STORAGE_KEY));
  const [bookingCart, setBookingCart] = useState(() => readStoredList(CART_STORAGE_KEY));
  const [transportMode, setTransportModeState] = useState(() => {
    try {
      const saved = localStorage.getItem(TRANSPORT_STORAGE_KEY);
      return saved === 'CAR' ? 'CAR' : 'BUS';
    } catch {
      return 'BUS';
    }
  });
  const [toasts, setToasts] = useState([]);

  const setTransportMode = useCallback((mode) => {
    const nextMode = mode === 'CAR' ? 'CAR' : 'BUS';
    setTransportModeState(nextMode);
    try {
      localStorage.setItem(TRANSPORT_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const pushToast = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToTrip = useCallback(
    (place) => {
      if (!place?.id) return;
      setTripPlaces((prev) => {
        if (prev.some((item) => item.id === place.id)) {
          pushToast(`${place.name} is already in your Trip Room.`, 'info');
          return prev;
        }
        const next = [...prev, place];
        writeStoredList(TRIP_STORAGE_KEY, next);
        pushToast(`Added ${place.name} to your Trip Room.`, 'success');
        return next;
      });
    },
    [pushToast]
  );

  const removeFromTrip = useCallback((placeId) => {
    setTripPlaces((prev) => {
      const next = prev.filter((item) => item.id !== placeId);
      writeStoredList(TRIP_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const addToBookingCart = useCallback(
    (place) => {
      if (!place?.id) return;
      setBookingCart((prev) => {
        const existing = prev.find((item) => item.id === place.id);
        let next;
        if (existing) {
          next = prev.map((item) =>
            item.id === place.id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
          );
        } else {
          next = [...prev, { ...place, quantity: 1 }];
        }
        writeStoredList(CART_STORAGE_KEY, next);
        pushToast(`Added ${place.name} to Booking Cart.`, 'success');
        return next;
      });
    },
    [pushToast]
  );

  const updateCartQuantity = useCallback((placeId, quantity) => {
    setBookingCart((prev) => {
      const next =
        quantity <= 0
          ? prev.filter((item) => item.id !== placeId)
          : prev.map((item) => (item.id === placeId ? { ...item, quantity } : item));
      writeStoredList(CART_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const clearBookingCart = useCallback(() => {
    setBookingCart([]);
    writeStoredList(CART_STORAGE_KEY, []);
  }, []);

  const value = useMemo(
    () => ({
      tripPlaces,
      bookingCart,
      transportMode,
      setTransportMode,
      toasts,
      pushToast,
      dismissToast,
      addToTrip,
      removeFromTrip,
      addToBookingCart,
      updateCartQuantity,
      clearBookingCart,
    }),
    [
      tripPlaces,
      bookingCart,
      transportMode,
      setTransportMode,
      toasts,
      pushToast,
      dismissToast,
      addToTrip,
      removeFromTrip,
      addToBookingCart,
      updateCartQuantity,
      clearBookingCart,
    ]
  );

  return <TripCartContext.Provider value={value}>{children}</TripCartContext.Provider>;
}

export function useTripCart() {
  const context = useContext(TripCartContext);
  if (!context) {
    throw new Error('useTripCart must be used inside a TripCartProvider');
  }
  return context;
}
