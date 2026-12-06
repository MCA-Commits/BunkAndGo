import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { CITIES } from '../data/mockPlaces';
import { CATEGORY_STYLE, getCategoryIcon } from '../utils/leafletIcon';

function MapController({ cityMeta, places, loading, isVisible }) {
  const map = useMap();
  const prevCityRef = useRef(cityMeta.name);

  // Recalculate dimensions when container resizes or mobile view toggles to Map.
  useEffect(() => {
    const container = map.getContainer();
    const timer = setTimeout(() => map.invalidateSize(), 80);

    let observer;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(container);
    }

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [map, isVisible]);

  // Smoothly fly to the newly selected city center.
  useEffect(() => {
    if (prevCityRef.current !== cityMeta.name) {
      prevCityRef.current = cityMeta.name;
      map.flyTo([cityMeta.latitude, cityMeta.longitude], cityMeta.zoom, {
        duration: 1.0,
      });
    }
  }, [map, cityMeta]);

  // Fit bounds around all visible filtered pins once loaded (and when mobile Map tab opens).
  useEffect(() => {
    if (loading || places.length === 0) return;

    const validCoords = places
      .filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude))
      .map((p) => [p.latitude, p.longitude]);

    if (validCoords.length === 0) return;

    const fitTimer = setTimeout(() => {
      map.invalidateSize();
      if (validCoords.length === 1) {
        map.flyTo(validCoords[0], 14, { duration: 0.7 });
        return;
      }

      const bounds = L.latLngBounds(validCoords);
      map.fitBounds(bounds, {
        padding: [48, 48],
        maxZoom: 14,
        animate: true,
      });
    }, 60);

    return () => clearTimeout(fitTimer);
  }, [map, places, loading, isVisible]);

  return null;
}

export default function MapView({
  selectedCity,
  places,
  loading,
  isVisible = true,
  hoveredPlaceId,
  selectedPlaceId,
  onSelectPlace,
}) {
  const cityMeta = useMemo(() => {
    return (
      CITIES.find((c) => c.name.toLowerCase() === selectedCity.toLowerCase()) ||
      CITIES[0]
    );
  }, [selectedCity]);

  // Only render pins belonging to the active city so stale markers never flash during city switch.
  const cityPlaces = useMemo(
    () => places.filter((p) => p.city.toLowerCase() === selectedCity.toLowerCase()),
    [places, selectedCity]
  );

  return (
    <div
      className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm md:h-full md:min-h-[480px]"
      aria-label={`Interactive map of ${selectedCity}`}
    >
      <MapContainer
        center={[cityMeta.latitude, cityMeta.longitude]}
        zoom={cityMeta.zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          cityMeta={cityMeta}
          places={cityPlaces}
          loading={loading}
          isVisible={isVisible}
        />

        {cityPlaces.map((place) => {
          const isHighlighted =
            hoveredPlaceId === place.id || selectedPlaceId === place.id;
          const categoryMeta = CATEGORY_STYLE[place.category] || CATEGORY_STYLE.SPOT;
          const priceLabel =
            place.costPerPerson === 0 ? 'Free' : `₹${place.costPerPerson}/person`;

          return (
            <Marker
              key={place.id}
              position={[place.latitude, place.longitude]}
              icon={getCategoryIcon(place.category, isHighlighted)}
              zIndexOffset={isHighlighted ? 1000 : 0}
              eventHandlers={{
                click: () => {
                  onSelectPlace?.(place.id);
                },
              }}
            >
              <Popup>
                <div className="min-w-[160px] space-y-1 text-slate-900">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${categoryMeta.badgeClass}`}
                  >
                    {categoryMeta.label}
                  </span>
                  <p className="text-sm font-semibold leading-tight">{place.name}</p>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">{priceLabel}</span>
                    <span>★ {place.rating.toFixed(1)}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div
        aria-label="Map pin legend"
        className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-sm"
      >
        {Object.entries(CATEGORY_STYLE).map(([key, meta]) => (
          <span key={key} className="inline-flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
            {meta.label}
          </span>
        ))}
      </div>
    </div>
  );
}
